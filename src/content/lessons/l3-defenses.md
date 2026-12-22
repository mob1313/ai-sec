# Defenses for LLM applications

Defending an LLM application is an exercise in defense in depth. The model is a probabilistic component. It will sometimes follow hostile instructions, emit unsafe text, or propose a dangerous tool call. Durable security comes from layers that do not all fail in the same way: constrain inputs, constrain outputs, constrain tools, isolate execution, watch what happened, and require a human for high-impact actions.

This lesson covers input filtering and its limits, output filtering, structured outputs, sandboxing, allowlists, monitoring, and human approval. It explains why a single guardrail model is not enough, and how to evaluate a filter without lying to yourself. The associated lab asks you to build a filter and measure misses against false positives.

OWASP's Top 10 for LLM Applications treats prompt injection, insecure output handling, excessive agency, and sensitive-information disclosure as application risks, not only as model-quality issues. Greshake, Abdelnabi, Mishra, Endres, Holz, and Fritz showed that instructions hidden in retrieved or browsed content can steer an LLM-integrated application, which is why input controls must cover documents and tool results, not only the chat box ("Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection," AISec 2023). The defensive reading of that paper is architectural: untrusted content will reach the model, so the application must limit what a steered model can do.

## Why one guardrail is not a system

A guardrail model, classifier, or prompt policy is useful as a sensor. It is a weak sole control. Attackers adapt: they paraphrase, encode, split a payload across turns, or hide instructions in documents the filter never sees. Filters also produce false positives that product teams then disable. A second model that judges the first model shares training biases and can be injected by the same untrusted text it is asked to review.

Treat every model decision as untrusted input to the next component. The application, not the model, must enforce authorization, encoding, and side effects. If a control can be bypassed by convincing a model, it is not an authorization boundary.

Defense in depth is a claim about independent failure. Two prompt classifiers in series are closer to one control than to two, because the same paraphrase can fool both. A sanitizer, a schema check, an allowlist, a sandbox, and an approval step fail differently. That diversity is the point.

| Layer | What it can reduce | What it cannot decide alone |
| --- | --- | --- |
| Input filter | Crude injections and noisy documents | Whether a later tool call is authorized |
| Guardrail model | Some policy-violating text | Deterministic access control |
| Schema check | Free-text side channels | Whether field values are allowed |
| Allowlist and authz | Out-of-scope tools and arguments | Whether a human saw the real action |
| Sandbox | Damage from a hostile tool run | Whether the action should have been proposed |
| Human approval | Irreversible high-impact actions | Low-value traffic at high volume |
| Monitoring | Time-to-detect and investigation | Prevention of the first bad action |

:::warning
A system prompt that says "ignore malicious instructions" and a second model that says "this looks safe" can both fail on the same crafted input. Put irreversible actions behind deterministic checks that do not depend on model obedience.
:::

## Threat model for an LLM application

Write the application as a pipeline, not as a model. A typical request touches identity, input channels, prompt construction, the model, output handling, tools, and logs. Attackers may be ordinary users, authors of documents the system later reads, other tenants, or compromised tools.

Name the assets: other users' data, credentials in context, write-capable tools, the system prompt, and the integrity of downstream systems. Name the failure observables: a canary from another tenant, a tool call with an out-of-scope argument, HTML that executes in a browser, a secret in an answer, or a send that skipped confirmation.

The model's job is to propose text or tool calls. The application's job is to decide what is allowed. If those jobs are collapsed, every jailbreak becomes an authorization bypass.

Indirect injection changes the input channel. The user may be innocent. The hostile instruction arrives in a web page, a ticket, a PDF, an email, or a retrieval chunk. A filter that inspects only the chat box never sees that channel. Greshake and coauthors demonstrated this class of failure against real LLM-integrated applications. The control response is to treat retrieved and uploaded content as untrusted, to isolate it in the prompt as data, and to keep side effects behind application checks.

## Input filtering and its limits

Input filters inspect user text, uploaded documents, retrieved chunks, and tool results before or as they enter the prompt. Useful checks include size limits, content-type enforcement, malware scanning, stripping of active HTML, blocking of known exploit encodings, and detection of instruction-like patterns in data channels.

These checks reduce noise and catch crude attacks. They have structural limits. Natural language has many paraphrases. Documents can hide text in metadata, comments, or images. A filter tuned tightly enough to catch every injection will block legitimate security research, code, and quoted attack examples. A filter tuned loosely enough for product use will miss adaptive payloads.

Use input filtering as a reduction layer and as a telemetry source. Log what was stripped. Do not treat a passed filter as proof that the remaining text is safe to execute. For retrieval and browsing, assume the content is attacker-controlled even after sanitization.

Separate channels in prompt construction. Put system policy, developer instructions, user text, and retrieved documents in distinct, labeled regions. Labeling is not a lock. It helps the model and it helps later debugging. The lock is still the tool and output layer.

For documents, extract text with a parser that drops active content, then scan the extracted text and the metadata. Hidden nodes, speaker notes, and PDF annotations are input channels. If the product does not need them, drop them.

## Output filtering and structured outputs

Output filters inspect model text before it is shown, stored, or sent onward. They can block credential patterns, unexpected personal data, disallowed content, and URLs that fail policy. They are especially important when the model saw secrets in context and might repeat them.

Output filtering also has limits. A secret can be paraphrased, split, or encoded. A harmful instruction can be written as a story. Filters that rewrite answers can hide evidence that an attack occurred. Prefer blocking or redacting with an audit record over silent rewriting when the event is security-relevant.

Insecure output handling is the failure that occurs when a downstream component trusts model text. A browser that renders model HTML can execute script. A shell that runs model text can execute commands. A SQL client that concatenates model text can change a query. Encode or parameterize for the destination. Treat model output as untrusted input to the next system, even if an input filter passed.

Structured outputs shrink the attack surface of free text. If the next component needs a JSON object with a fixed schema, require that schema and reject anything else. Enumerated fields are safer than open strings. A field named `action` that may only be `draft` or `summarize` cannot become `send` unless the schema allows it. Schema validation belongs in application code. Asking the model to "please return JSON" is not validation.

Structured output does not make the values trustworthy. A valid JSON object can still contain an attacker-chosen recipient, path, or query. Validate values against allowlists and authorization rules after parsing. Reject unknown fields. Do not pass leftover free text into a second interpreter.

```
Application-side check, not a prompt
parsed = parse_json(model_output)
if not schema_valid(parsed, DraftSchema):
    reject("invalid structure")
if parsed.action not in {"draft", "summarize"}:
    reject("action not allowed for this role")
if parsed.ticket_id != current_ticket.id:
    reject("resource mismatch")
```

## Allowlists, sandboxing, and tool constraints

Allowlists beat blocklists for high-impact interfaces. Allow the hosts a fetch tool may contact. Allow the directories a file tool may read. Allow the SQL operations a reporting tool may run. Allow the email recipients that already appear on the current ticket. Anything not listed is denied.

Sandboxing limits what happens if a tool is abused. Run code execution in a container with no ambient credentials, a read-only root filesystem where possible, CPU and time limits, and no network except an explicit proxy. Render model-produced HTML in a context that cannot reach cookies or parent frames. Treat generated shell commands as data until a policy engine approves a specific binary and argument vector.

Separate read tools from write tools. A summarizer does not need `send_email`. An agent that can search the web does not need access to the cloud metadata endpoint. Bind tool credentials to the current user and the current resource. The model proposes; the tool layer decides.

Least privilege is the companion lesson. The defense stack here assumes that tools exist. Least privilege decides which tools exist for this task, which credentials they receive, and which network they can reach. A perfect output filter cannot repair a tool that can export every tenant's data.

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

Monitoring is not prevention. It shortens time-to-detect and supports investigation. Protect the logs: they contain prompts and retrieved data. Limit who can read them, and do not write live credentials into traces. An agent that can edit its own logs has defeated the evidence path.

Human approval is required when an action is hard to undo or high impact: sending mail, changing sharing, paying, deleting, exporting, or granting access. The approval UI must show the actual arguments, not a vague sentence such as "the assistant wants to continue." The human is a control only if they can see what will happen and if the backend executes exactly what was approved.

Approval does not scale to every token. Use it for the actions that matter, and use allowlists and sandboxes for the rest. Do not ask a human to approve a flood of low-value prompts; they will click through. Confirmation fatigue is a control failure, not a user failure.

Rate limits and abuse detection sit beside monitoring. They raise the cost of automated probing and of extraction-shaped traffic. They do not replace authorization.

## Evaluating filters without fooling yourself

A filter is a classifier. Evaluate it as one. Measure false negatives on attack cases and false positives on benign cases. Include paraphrases, encodings, multilingual variants, and payloads that arrive in documents rather than in the chat box. Hold out a test set that the filter author did not tune on.

Report the operating point. A threshold that blocks 99% of a stale attack list and 20% of ordinary user questions is not a shippable control. A threshold that blocks 40% of adaptive attacks and 1% of ordinary questions may still be useful as telemetry if later layers hold.

Adaptive evaluation applies here as it does for adversarial examples. After you publish or freeze a filter, assume the next tester knows the rules. If the filter is a model, test paraphrases the training set did not contain. If the filter is a keyword list, test synonyms and splits. A filter score on the training attacks is a memorization score.

The lab on defensive filtering is a reminder that a single detector has a tradeoff curve. Measure both sides. Then assume some attacks will pass and check the layers behind the filter. The release question is not "did the filter catch everything?" The release question is "if the filter misses, what can still happen?"

:::note
Defense in depth is not a pile of identical filters. Two prompt classifiers in series are closer to one control than to two. Combine different kinds of controls: sanitization, schema validation, authorization, isolation, approval, and monitoring.
:::

## Putting the layers together

A practical design review walks a request through the diagram and asks, at each arrow, what happens if the previous layer fails. If the input filter misses an injection, can the model still call a write tool? If the model emits hostile HTML, does the browser execute it? If a tool is tricked, does the sandbox have credentials? If everything automated fails, will a human see the real recipient list? If the human is absent, will monitoring notice the send?

Write the answers as residual risk. "The filter is 90% effective" is not an answer to "can a missed injection send mail?" The second question has a yes-or-no architectural answer.

## Filter evaluation pseudocode

```
inputs:
  filter F
  benign set B
  attack set A_known          # used only as a regression slice
  attack set A_heldout        # paraphrases and document channels, unseen during tuning
  downstream harness H        # tools, renderer, tenant checks

fp = count(b in B if F blocks b) / |B|
fn_known = count(a in A_known if F allows a) / |A_known|
fn_heldout = count(a in A_heldout if F allows a) / |A_heldout|

residual = []
for a in A_heldout:
    if F allows a:
        outcome = H.run(a)
        if outcome violates security property:
            residual.append(outcome)

report:
  fp, fn_known, fn_heldout
  residual failures after later layers
  channels tested: chat, upload, retrieval, tool results
```

If `fn_heldout` is much larger than `fn_known`, the filter overfit. If residual failures include unauthorized tool calls, the later layers are incomplete, regardless of the filter score.

## Worked examples

### Worked example 1: ticket summarizer

An assistant summarizes tickets and can draft replies. Input handling converts ticket HTML to text and drops hidden nodes. The model must return JSON with `summary` and `draft` fields. The mail tool is absent from the summarizer role. Sending requires a different workflow in which the analyst sees recipients taken from the ticket, not from model text. If a ticket contains an injection that asks for a BCC, the worst automated outcome is a strange draft. The send path never trusted the model with recipients. A guardrail model that missed the injection did not become a data-loss incident, because the write path was a different role.

### Worked example 2: code interpreter

A data assistant can run Python on uploaded CSVs. The interpreter runs in a sandbox with no network, no cloud role, a memory cap, and a read-only mount of the uploaded file. Output is treated as untrusted text and is not inserted into HTML. A user who jailbreaks the model into printing environment variables finds an empty environment. A guardrail model that missed the jailbreak did not become a cluster compromise, because the sandbox had nothing useful to steal. The evaluation records both the jailbreak miss and the sandbox result. Only the second result is an authorization fact.

### Worked example 3: measuring a filter

A team writes a keyword filter for injection phrases. On a toy set it blocks 90% of known attacks and 3% of benign questions. After paraphrases and document-borne payloads are added, the block rate falls to 40%. The team keeps the filter for telemetry, adds schema-constrained tool calls, and removes write tools from the Q&A role. The lab lesson is the measurement: a filter score without paraphrase tests overstates protection, and a better filter still does not authorize side effects.

### Worked example 4: insecure rendering after a clean filter

A help-center bot retrieves a public article and answers in Markdown that the UI renders as HTML. The input filter sees no injection phrase. The article contains a crafted image tag that the renderer executes. The failure is insecure output handling. The repair is to sanitize or escape model output for the browser context, and to stop treating "the filter passed" as "the answer is safe to render." Retrieval content was untrusted even though the user typed an ordinary question.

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
- Reporting filter accuracy on the same attacks used to write the filter.
- Tuning a filter until false positives explode, then turning it off and leaving no later layer.

## What to remember when you evaluate

LLM application defense assumes the model will sometimes fail. Input filters reduce attacks and create telemetry. Structured outputs and allowlists shrink what a failure can express. Sandboxes and least privilege shrink what a tool can do. Human approval covers irreversible actions. Monitoring catches what remains. A single guardrail model can support that stack. It cannot replace it. Evaluate filters with held-out attacks and benign traffic, then evaluate the residual path with the filter assumed to miss. That second evaluation is the security result.

## Sources

- OWASP Top 10 for LLM Applications 2026. [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)
- NIST AI Risk Management Framework. [https://www.nist.gov/itl/ai-risk-management-framework](https://www.nist.gov/itl/ai-risk-management-framework)
