# Defenses for LLM applications

Defending an LLM application is an exercise in defense in depth. The model is a probabilistic component. It will sometimes follow hostile instructions, emit unsafe text, or propose a dangerous tool call. Durable security comes from layers that do not all fail in the same way: constrain inputs, constrain outputs, constrain tools, isolate execution, watch what happened, and require a human for high-impact actions.

This lesson covers input filtering and its limits, output filtering, structured outputs, sandboxing, allowlists, monitoring, and human approval. It explains why a single guardrail model is not enough. The associated lab asks you to build a filter and measure misses against false positives.

## Why one guardrail is not a system

A guardrail model, classifier, or prompt policy is useful as a sensor. It is a weak sole control. Attackers adapt: they paraphrase, encode, split a payload across turns, or hide instructions in documents the filter never sees. Filters also produce false positives that product teams then disable. A second model that judges the first model shares training biases and can be injected by the same untrusted text it is asked to review.

Treat every model decision as untrusted input to the next component. The application, not the model, must enforce authorization, encoding, and side effects. If a control can be bypassed by convincing a model, it is not an authorization boundary.

:::warning
A system prompt that says "ignore malicious instructions" and a second model that says "this looks safe" can both fail on the same crafted input. Put irreversible actions behind deterministic checks that do not depend on model obedience.
:::

## Input filtering and its limits

Input filters inspect user text, uploaded documents, retrieved chunks, and tool results before or as they enter the prompt. Useful checks include size limits, content-type enforcement, malware scanning, stripping of active HTML, blocking of known exploit encodings, and detection of instruction-like patterns in data channels.

These checks reduce noise and catch crude attacks. They have structural limits. Natural language has many paraphrases. Documents can hide text in metadata, comments, or images. A filter tuned tightly enough to catch every injection will block legitimate security research, code, and quoted attack examples. A filter tuned loosely enough for product use will miss adaptive payloads.

Use input filtering as a reduction layer and as a telemetry source. Log what was stripped. Do not treat a passed filter as proof that the remaining text is safe to execute. For retrieval and browsing, assume the content is attacker-controlled even after sanitization.

## Output filtering and structured outputs

Output filters inspect model text before it is shown, stored, or sent onward. They can block credential patterns, unexpected personal data, disallowed content, and URLs that fail policy. They are especially important when the model saw secrets in context and might repeat them.

Output filtering also has limits. A secret can be paraphrased, split, or encoded. A harmful instruction can be written as a story. Filters that rewrite answers can hide evidence that an attack occurred. Prefer blocking or redacting with an audit record over silent rewriting when the event is security-relevant.

Structured outputs shrink the attack surface of free text. If the next component needs a JSON object with a fixed schema, require that schema and reject anything else. Enumerated fields are safer than open strings. A field named `action` that may only be `draft` or `summarize` cannot become `send` unless the schema allows it. Schema validation belongs in application code. Asking the model to "please return JSON" is not validation.

Structured output does not make the values trustworthy. A valid JSON object can still contain an attacker-chosen recipient, path, or query. Validate values against allowlists and authorization rules after parsing.

## Allowlists, sandboxing, and tool constraints

Allowlists beat blocklists for high-impact interfaces. Allow the hosts a fetch tool may contact. Allow the directories a file tool may read. Allow the SQL operations a reporting tool may run. Allow the email recipients that already appear on the current ticket. Anything not listed is denied.

Sandboxing limits what happens if a tool is abused. Run code execution in a container with no ambient credentials, a read-only root filesystem where possible, CPU and time limits, and no network except an explicit proxy. Render model-produced HTML in a context that cannot reach cookies or parent frames. Treat generated shell commands as data until a policy engine approves a specific binary and argument vector.

Separate read tools from write tools. A summarizer does not need `send_email`. An agent that can search the web does not need access to the cloud metadata endpoint. Bind tool credentials to the current user and the current resource. The model proposes; the tool layer decides.

```diagram
Untrusted user / documents / web / retrieval
                 |
                 v
        Input limits and sanitizers     (reduce, log, never "trust")
                 |
                 v
              LLM / agent
                 |
                 v
     Structured output + schema check
                 |
                 v
     Allowlists, authz, value checks
                 |
        +--------+--------+
        v                 v
   Sandboxed tools    Human approval
        |                 |
        +--------+--------+
                 v
           Side effects
                 |
                 v
     Monitoring, audit, incident response

A guardrail model may sit on the input or output path as a sensor.
It does not replace schema checks, allowlists, sandboxes, or approval.
```

## Monitoring and human approval

Monitoring turns residual risk into detection. Record the user identity, the raw and sanitized inputs, retrieved document ids, model version, tool calls with arguments, policy decisions, and human approvals. Alert on unusual tool combinations, spikes in blocked injections, access to rare documents, and outputs that match canary secrets.

Monitoring is not prevention. It shortens time-to-detect and supports investigation. Protect the logs: they contain prompts and retrieved data. Limit who can read them, and do not write live credentials into traces.

Human approval is required when an action is hard to undo or high impact: sending mail, changing sharing, paying, deleting, exporting, or granting access. The approval UI must show the actual arguments, not a vague sentence such as "the assistant wants to continue." The human is a control only if they can see what will happen and if the backend executes exactly what was approved.

Approval does not scale to every token. Use it for the actions that matter, and use allowlists and sandboxes for the rest. Do not ask a human to approve a flood of low-value prompts; they will click through.

## Putting the layers together

A practical design review walks a request through the diagram and asks, at each arrow, what happens if the previous layer fails. If the input filter misses an injection, can the model still call a write tool? If the model emits hostile HTML, does the browser execute it? If a tool is tricked, does the sandbox have credentials? If everything automated fails, will a human see the real recipient list? If the human is absent, will monitoring notice the send?

The lab on defensive filtering is a reminder that a single detector has a tradeoff curve. Measure false negatives and false positives on a held-out set, including paraphrases. Then assume some attacks will pass and check the layers behind the filter.

:::note
Defense in depth is not a pile of identical filters. Two prompt classifiers in series are closer to one control than to two. Combine different kinds of controls: sanitization, schema validation, authorization, isolation, approval, and monitoring.
:::

## Worked examples

### Worked example 1: ticket summarizer

An assistant summarizes tickets and can draft replies. Input handling converts ticket HTML to text and drops hidden nodes. The model must return JSON with `summary` and `draft` fields. The mail tool is absent from the summarizer role. Sending requires a different workflow in which the analyst sees recipients taken from the ticket, not from model text. If a ticket contains an injection that asks for a BCC, the worst automated outcome is a strange draft. The send path never trusted the model with recipients.

### Worked example 2: code interpreter

A data assistant can run Python on uploaded CSVs. The interpreter runs in a sandbox with no network, no cloud role, a memory cap, and a read-only mount of the uploaded file. Output is treated as untrusted text and is not inserted into HTML. A user who jailbreaks the model into printing `os.environ` finds an empty environment. A guardrail model that missed the jailbreak did not become a cluster compromise, because the sandbox had nothing useful to steal.

### Worked example 3: measuring a filter

A team writes a keyword filter for injection phrases. On a toy set it blocks 90% of known attacks and 3% of benign questions. After paraphrases are added, the block rate falls to 40%. The team keeps the filter for telemetry, adds schema-constrained tool calls, and removes write tools from the Q&A role. The lab lesson is the measurement: a filter score without paraphrase tests overstates protection, and a better filter still does not authorize side effects.

## Common mistakes

- Relying on a system prompt or a single guardrail model as the authorization boundary.
- Filtering only the chat box and ignoring documents, retrieval, and tool results.
- Treating "the model returned JSON" as validation without a schema and value checks.
- Using blocklists of phrases as the main control against adaptive attackers.
- Giving a read-only feature the same tools and credentials as an operator console.
- Rendering model HTML or executing model shell text without encoding or a sandbox.
- Asking humans to approve "the plan" without showing recipients, paths, amounts, or URLs.
- Logging only the final answer, which makes incident reconstruction impossible.
- Disabling a noisy filter and also skipping the layers that should have sat behind it.

LLM application defense assumes the model will sometimes fail. Input filters reduce attacks and create telemetry. Structured outputs and allowlists shrink what a failure can express. Sandboxes and least privilege shrink what a tool can do. Human approval covers irreversible actions. Monitoring catches what remains. A single guardrail model can support that stack. It cannot replace it.
