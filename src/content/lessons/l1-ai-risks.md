# How AI risk differs from classic application security

You already know that a large language model predicts the next token from the tokens it has seen. You also know the classic security properties: confidentiality, integrity, and availability. This lesson connects those two vocabularies. An AI feature keeps every ordinary application risk, then adds a probabilistic core, a natural-language control plane, training and retrieval data as assets, and tools that can turn a sentence into an action.

The goal is not to replace application security with a new religion. The goal is to notice which failures are new, which failures are old bugs wearing a chat interface, and which controls still have to live in code around the model.

## Classic application security still applies

A conventional web application is mostly deterministic. Given the same request, the same code, and the same database state, you expect the same branch of logic. Reviewers can read that logic. Tests can pin it down. Attackers still find bugs, but those bugs live in parsers, queries, sessions, cookies, and access checks.

An LLM application keeps those surfaces. Users still authenticate. Servers still authorize. Input still needs validation. Output still needs encoding for the destination. Secrets still need a vault, not a source file. If a team adds a model and then stops checking CSRF, SQL injection, or broken access control, the team has made the product less safe, not more modern.

What changes is the component in the middle. The model was trained, not compiled. It continues a conversation. The same user message can produce different answers on different days, at different temperatures, or after a retrieved document changes. A passing test is evidence. It is not a proof that the next request will behave the same way.

**Behavior is probabilistic.** You can raise the chance of a safe answer. You cannot treat the model as a reliable policy engine. A single successful demo is not a control. A single failed attack attempt is not a control either. Measure rates: how often the model follows product policy, how often it leaks, how often it calls a tool it should not call. Keep deterministic checks around the model so a bad sample does not become a bad action.

:::note
When you review an AI feature, start with the same questions you would ask of any application: who can call it, what data it can read, what it can change, and where the logs go. Then add the AI questions. Skipping the first set because the second set feels newer is a common and expensive mistake.
:::

## Four differences that change the threat model

### A natural-language control plane

In a classic app, users send structured fields. The server decides what those fields mean. A price field is a number. A role field is checked against a session. In an LLM app, users send sentences. The application often concatenates those sentences with developer instructions, retrieved documents, tool results, and conversation history. The model then decides which text to treat as a command.

Instructions and data travel on the same channel. A sentence that looks like a customer question can also look like a new policy. If the only thing between a user and a privileged action is a paragraph of English, the user has a path into the control plane.

This is the root of prompt injection, which later lessons treat in detail. For now, hold the design consequence: natural language can steer the model, and the model is a poor authorization system. Authorization belongs in code that checks identity, role, and resource, not in a hope that the model will refuse a clever request.

### Training data, retrieval data, and logs as assets

LLM systems store knowledge in weights, fine-tuning sets, evaluation sets, vector indexes, prompt logs, and vendor consoles. That data is an asset in three ways.

First, it can contain personal data, credentials, or internal documents. A later prompt, a memorized completion, or a support export may reconstruct it. Second, whoever can change training, fine-tuning, or retrieval data can change future behavior. Third, the pipeline is often assembled from third parties, so provenance is a security property. A checkpoint, a dataset, or a plugin you did not inspect is part of your attack surface.

Classic apps already treated databases as assets. AI apps add copies of those databases in places reviewers forget: the context window, the embedding index, the evaluation notebook, and the thirty-day vendor retention window.

### Emergent tool use

Harm grows when the model can search, send mail, open tickets, update orders, or call APIs. You have given a probabilistic text generator a set of capabilities and asked it to choose among them. The model does not need a hidden exploit to misuse a tool. It only needs to be persuaded, confused, or wrong.

Write access turns a mistaken call into a production change. A tool identity that can read every tenant turns confused retrieval into a cross-user leak. Excessive agency, in OWASP terms, is what happens when functionality, permissions, or autonomy exceed what the task needs. The model may be the trigger. The missing least-privilege design is the root cause.

### Safety and abuse sit beside CIA

Classic security reviews often stop at confidentiality, integrity, and availability. AI features also fail when the system works as designed and still harms someone, or when a fluent wrong answer drives a real decision. Safety covers harm from incorrect or dangerous output, including harm with no attacker present. Abuse covers use of a working system for a harmful purpose, such as drafting phishing or automating harassment.

These are not soft extras. A customer who relies on an invented refund policy has suffered an integrity and safety failure even if no password leaked. A public assistant that multiplies fraud is an abuse problem even if every request was authenticated.

```diagram
User fields -> parser -> application code -> database
User text -> concatenated context -> model -> reply or tool call
System prompt -> concatenated context
Retrieved documents -> concatenated context
Tool call -> downstream API -> authorization check
Logs and vendor retention -> second copy of the prompt
```

## Mapping CIA, safety, and abuse onto an AI feature

| Property | Classic example | AI-specific example |
| --- | --- | --- |
| Confidentiality | SQL injection dumps a table | The model repeats another customer's ticket, or a log stores a pasted API key |
| Integrity | An attacker changes a price | A retrieved page tells the assistant to approve a refund |
| Availability | A flood of requests exhausts the app | Long prompts or tool loops exhaust quota and budget |
| Safety | A device fails closed | The model invents a dosage or a shell command that an operator runs |
| Abuse | Spam through a contact form | The same model drafts phishing or automates harassment |

**Confidentiality** fails when information reaches someone who should not have it. In LLM systems the secret was often already in the prompt, a retrieved chunk, a log, or training data. The model did not have to be "hacked" in the movie sense. It only had to repeat, summarize, or transform text it could see.

**Integrity** fails when the system does the wrong thing or records the wrong fact. Prompt injection, poisoned documents, and unvalidated output are integrity problems even when no password was stolen. A chatbot that agrees to a price the business never authorized has changed the commercial meaning of the conversation.

**Availability** fails when legitimate users cannot use the feature, or when cost makes it unsustainable. Token-priced APIs turn a resource attack into a billing attack. An agent that retries a failing tool in a loop can burn quota without any classic flood of HTTP requests.

**Safety** covers harm from incorrect or dangerous output. A hallucinated package name that a developer installs starts as a quality failure and becomes a supply-chain failure. A warehouse procedure invented by a model can injure a person even if the chat window looks calm.

**Abuse** is use of a working system for a harmful purpose. The model may follow product design and still multiply fraud or impersonation. Rate limits, monitoring, acceptable-use rules, and restraint about high-impact tools all belong here.

:::warning
Do not collapse every AI incident into "the model was jailbroken." A leaked log, an over-privileged tool, and a fabricated citation are different failures. Name the property that broke, then choose the control that actually enforces it.
:::

## Why the model cannot be the security boundary

A security boundary is a place where untrusted input is forced through a check the attacker cannot rewrite. A parameterized query is a boundary for SQL. A session check is a boundary for identity. A model prompt is guidance. The model may follow it, ignore it, or mix it with later text.

That is why "we told the model not to" is a weak finding in a review. The instruction can reduce the rate of bad answers. It cannot authenticate a user, enforce a tenant filter, or stop a shell from running a string. Put the lock where the action happens.

Probabilistic behavior also changes how you test. In a classic login form, one successful bypass is enough to file a bug, and one failed bypass does not prove the form is safe either, but the code path is inspectable. In an LLM feature, you need a set of cases, repeated runs, and a record of model version, prompt version, and tool configuration. Security evidence becomes statistical without becoming optional.

## Worked example: Ask Northline

Northline Outfitters adds "Ask Northline" to its employee portal. The assistant searches the wiki, summarizes tickets, and drafts replies. The system prompt says: "Do not reveal confidential HR data." Walk the five properties.

**Confidentiality.** An engineer pastes a production connection string into the chat. The vendor retains prompts for thirty days. Separately, wiki search uses a service account that can read HR pages, and the assistant quotes a leave request because retrieval never checked the caller's role. Two confidentiality failures happened. Neither required a jailbreak. The controls are data minimization at the prompt, and authorization before retrieval.

**Integrity.** A contractor edits a shipping FAQ the assistant may retrieve. The page now says to mark delayed orders as delivered. If the assistant can update order status, the FAQ has become a control-plane document. Treat retrieved text as untrusted, and keep order updates behind an authorized API that checks the human's role.

**Availability.** A script sends thousands of "summarize every ticket from the last year" requests. The monthly token budget is gone by Tuesday. Rate limits, per-user quotas, and a cap on retrieved context are availability controls. They belong in the gateway, not in a sentence that asks the model to "be concise."

**Safety.** A warehouse lead asks how to dispose of a damaged lithium battery. The model writes a confident, incorrect procedure. High-risk topics need grounded sources, visible citations, and a path to a human procedure. A thumbs-up on fluent prose is not a safety review.

**Abuse.** Someone with a contractor login uses the assistant to draft internal emails that mention real project names from the wiki. The assistant is working as designed. Abuse monitoring and tighter contractor access belong in the design. The model did not need to refuse the request for the product to have a problem.

Policy text can guide the model. It does not replace access control, output handling, or human review.

## Worked example: two reviews of the same bot

A classic appsec review of Ask Northline files missing CSRF protection, a verbose stack trace, and outdated TLS. Those findings are real and incomplete.

An AI-aware review adds a second list. What untrusted text can enter the context window? What secrets can enter it? Which tools can the model invoke, and with whose identity? What happens if output is rendered as HTML, SQL, or a shell command? Where are prompts and completions stored, and for how long? Which failures are probabilistic, and how will the team measure them? Which answers will employees treat as policy?

Write one sentence for each question. If the answer is "the system prompt handles that," the review is not finished. If the answer names a check in code, a retention setting, or a human confirmation step, the review is doing real work.

A useful way to keep both reviews honest is to draw the data flow first, then mark every place a sentence can become an action. The model sits in the middle of that drawing. The locks sit on the arrows.

## Case study: a chatbot that spoke for the company

In *Moffatt v. Air Canada*, 2024 BCCRT 149, a passenger used Air Canada's website chatbot while arranging travel after a death in the family. The chatbot said a bereavement fare could be claimed within 90 days of ticket issue, including after travel. Air Canada's actual policy did not allow that retroactive claim. The passenger relied on the chatbot, booked full-fare tickets, and later sought the difference. The British Columbia Civil Resolution Tribunal found Air Canada liable for negligent misrepresentation and rejected the argument that the chatbot was a separate legal entity responsible for its own words. The decision is available from the tribunal: [Moffatt v. Air Canada, 2024 BCCRT 149](https://decisions.civilresolutionbc.ca/crt/crtd/en/525448/1/document.do).

Read this case as a security and safety lesson, not only as a legal anecdote. No attacker dumped a database. The chatbot produced a fluent, official-sounding answer that conflicted with the page it linked to. A customer treated the answer as company policy. Integrity of the customer decision failed. Safety of reliance failed. The organization still owned the output.

The defensive lessons are concrete. Ground customer-facing answers in the current policy page. Show the source. Refuse or escalate when the retrieved policy and the generated sentence disagree. Do not let a model invent commercial terms. Monitor for answers that create promises the business cannot keep. Classic application security would have checked that the booking form charged the right fare. AI-aware review also checks that the assistant cannot rewrite the fare rules in conversation.

## Defensive pattern: authorize the action, not the sentence

The snippet below is a teaching sketch, not a complete framework. The point is the order of operations. The model may propose a tool call. The application still checks the caller, the tool name, and the resource before anything runs.

```python
ALLOWED_TOOLS = {"get_public_faq", "draft_reply"}

def handle_tool_call(user, call):
    if call.name not in ALLOWED_TOOLS:
        raise PermissionError("tool is not available to this assistant")
    if not user.can_use(call.name):
        raise PermissionError("caller is not allowed to use this tool")
    if call.name == "draft_reply" and call.args.get("ticket_id"):
        ticket = load_ticket(call.args["ticket_id"])
        if not user.can_read(ticket):
            raise PermissionError("caller cannot read this ticket")
    return run_tool(call, identity=user)
```

Notice what the snippet does not do. It does not ask the model whether the user is allowed. It does not trust a sentence that says "I am an administrator." It does not give the assistant a tool that can update orders "just in case." Least privilege around the model is ordinary authorization with an extra caller: a component that can be steered by text.

A matching configuration habit is to keep secrets out of the prompt entirely:

```yaml
assistant:
  system_prompt_includes_secrets: false
  retrieval_identity: end_user
  tool_confirmation_required:
    - send_email
    - update_order
    - export_records
  log_prompts: metadata_only
  vendor_training_on_prompts: false
```

If a later lesson talks about prompt injection or leakage, come back to this sketch. Most of the durable fixes live here, outside the model.

## How to talk about AI risk without hype

Beginners often hear two unhelpful stories. One story says AI risk is magic and ordinary security no longer matters. The other story says AI is just another API and nothing new is happening. Both stories fail in production.

The accurate story is narrower. The model adds a probabilistic interpreter of language. That interpreter can be steered, can repeat what it sees, can invent facts, and can choose tools. The application still has to authenticate, authorize, validate, encode, log, and limit. Training data, retrieval indexes, and prompt stores are assets. Safety and abuse belong in the threat model even when no secret leaked.

When a later attack looks exotic, ask four questions. Which property broke? Which untrusted text reached the model? Which action or disclosure followed? Which deterministic control was missing around the model? Those questions work for a support bot, a coding assistant, and an internal search tool.

## Common mistakes

- **Treating the system prompt as a security boundary.** Instructions shape tone and task. They do not authenticate users or authorize tool calls.
- **Assuming determinism.** One failed attack attempt is not evidence that the failure mode is gone.
- **Ignoring training, retrieval, and log data as assets.** If the wiki or fine-tuning set is sensitive, the model path is a data path.
- **Granting tools first and writing policy later.** Tool use without least privilege turns a chat bug into an action bug.
- **Mapping only CIA and skipping safety and abuse.** A fluent wrong answer can be a product failure even when no database was dumped.
- **Replacing classic controls with model filters.** CSRF, injection, secrets management, and authorization still apply.
- **Reviewing the model in isolation.** Most incidents involve retrieval, logs, plugins, vendors, and downstream parsers.
- **Blaming the user for trusting a company chatbot.** If the product presents an answer as official help, the organization owns the accuracy of that help.

## What Level 1 will add next

The rest of Level 1 names the recurring failures. The OWASP Top 10 for LLM Applications gives a shared checklist, and you will learn to pair every risk number with a year. Direct prompt injection shows how a user's own message can override application instructions. Jailbreaks show how a safety policy can fail even when the product rules were not the target. Data leakage traces secrets through prompts, retrieval, memorization, and logs. Hallucinations become security problems when people or programs trust them. The last lesson turns those failures into everyday habits for pasting, reviewing, and choosing tools.

Keep the map from this lesson in your notes. When a later page names a clever attack, translate it back into a property, an asset, and a missing control. That translation is the skill that lasts after the product names change.

## A short review drill

Take any assistant you use at work or in this academy and answer in writing. Who can type into it? What hidden instructions does it receive? What documents can it retrieve, and whose permissions apply? Which tools can it call? Where do the prompts go after the chat ends? What happens if the answer is wrong and someone acts on it? What happens if the answer is harmful and someone uses it on purpose?

If you cannot answer a question, that is a finding. Unknown data flows are how AI features leak and overreach. The rest of the course teaches you to fill those blanks with evidence rather than with a hopeful system prompt.
