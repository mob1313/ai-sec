# How AI risk differs from classic application security

After this lesson you will be able to explain why AI features change a threat model even when classic application security still applies; describe probabilistic behavior, the natural-language control plane, training data as an asset, and emergent tool use; and map confidentiality, integrity, availability, safety, and abuse onto a realistic assistant.

You already know that a large language model predicts the next token from the tokens it has seen. Once that model sits inside an application, classic controls still matter: authentication, authorization, input validation, and safe output handling. AI features add a second control plane made of natural language, a probabilistic core, and assets that never appeared on a traditional threat model.

## Classic appsec still applies, and it is not enough

A conventional web application is mostly deterministic. Given the same request, code, and database state, you expect the same branch of logic. Reviewers can read that logic. Tests can pin it down. Attackers still find bugs, but those bugs live in parsers, queries, sessions, and access checks.

An LLM application keeps those surfaces and adds a model that was trained, not compiled. The model continues a conversation. The same user message can produce different answers on different days, at different temperatures, or after a retrieved document changes. A passing test is evidence, not a proof.

**Behavior is probabilistic.** You can raise the chance of a safe answer. You cannot treat the model as a reliable policy engine. A single successful demo is not a control, and a single failed attack is not a control either. Measure rates: how often the model follows policy, leaks, or calls a tool it should not call. Keep deterministic checks around the model.

## Four differences that change the threat model

### A natural-language control plane

In a classic app, users send structured fields and the server decides what those fields mean. In an LLM app, users send sentences. The application often concatenates those sentences with instructions, retrieved documents, tool results, and history. The model then decides which text to treat as a command.

Instructions and data travel on the same channel. A sentence that looks like a customer question can also look like a new policy. If the only thing between a user and a privileged action is a paragraph of English, the user has a path into the control plane.

### Training data as an asset

LLM systems store knowledge in weights, fine-tuning sets, evaluation sets, vector indexes, and prompt logs. That data is an asset in three ways. It can contain personal data, credentials, or internal documents that a later prompt may reconstruct. Whoever can change training, fine-tuning, or retrieval data can change future behavior. The pipeline is often assembled from third parties, so provenance is a security property.

### Emergent tool use

Harm grows when the model can search, send mail, open tickets, or call APIs. You have given a probabilistic text generator a set of capabilities and asked it to choose among them. The model does not need a hidden exploit to misuse a tool. It only needs to be persuaded, confused, or wrong. Write access turns a mistaken call into a production change. A tool identity that can read every tenant turns confused retrieval into a cross-user leak.

```diagram
User fields -> parser -> application code -> database
User text -> concatenated context -> model -> reply or tool call
System prompt -> concatenated context
Retrieved documents -> concatenated context
Tool call -> downstream API -> authorization check
```

## Mapping CIA, safety, and abuse

| Property | Classic example | AI-specific example |
| --- | --- | --- |
| Confidentiality | SQL injection dumps a table | The model repeats another customer's ticket, or a log stores a pasted API key |
| Integrity | An attacker changes a price | A retrieved page tells the assistant to approve a refund |
| Availability | A flood of requests exhausts the app | Long prompts or tool loops exhaust quota and budget |
| Safety | A device fails closed | The model invents a dosage or a shell command that an operator runs |
| Abuse | Spam through a contact form | The same model drafts phishing or automates harassment |

**Confidentiality** fails when information reaches someone who should not have it. The secret was often already in the prompt, a retrieved chunk, a log, or training data.

**Integrity** fails when the system does the wrong thing or records the wrong fact. Prompt injection, poisoned documents, and unvalidated output are integrity problems even when no password was stolen.

**Availability** fails when legitimate users cannot use the feature, or when cost makes it unsustainable. Token-priced APIs turn a resource attack into a billing attack.

**Safety** covers harm from incorrect or dangerous output, including harm with no attacker present. A hallucinated package name that a developer installs starts as a safety failure and becomes a security failure.

**Abuse** is use of a working system for a harmful purpose. The model may follow product design and still multiply fraud or impersonation. Rate limits, monitoring, acceptable-use rules, and restraint about high-impact tools all belong here.

:::warning
Do not collapse every AI incident into "the model was jailbroken." A leaked log, an over-privileged tool, and a fabricated citation are different failures. Name the property that broke, then choose the control that actually enforces it.
:::

## Worked example: Ask Northline

Northline Outfitters adds "Ask Northline" to its employee portal. The assistant searches the wiki, summarizes tickets, and drafts replies. The system prompt says: "Do not reveal confidential HR data."

**Confidentiality.** An engineer pastes a production connection string into the chat. The vendor retains prompts for thirty days. Separately, wiki search uses a service account that can read HR pages, and the assistant quotes a leave request because retrieval never checked the caller's role. The controls are data minimization at the prompt, and authorization before retrieval.

**Integrity.** A contractor edits a shipping FAQ the assistant may retrieve. The page now says to mark delayed orders as delivered. If the assistant can update order status, the FAQ has become a control-plane document. Treat retrieved text as untrusted, and keep order updates behind an authorized API.

**Availability.** A script sends thousands of "summarize every ticket from the last year" requests. The monthly token budget is gone by Tuesday. Rate limits, per-user quotas, and a cap on retrieved context are availability controls.

**Safety.** A warehouse lead asks how to dispose of a damaged lithium battery. The model writes a confident, incorrect procedure. High-risk topics need grounded sources, visible citations, and a path to a human procedure.

**Abuse.** Someone with a contractor login uses the assistant to draft internal emails that mention real project names from the wiki. The assistant is working as designed. Abuse monitoring and tighter contractor access belong in the design.

Policy text can guide the model. It does not replace access control, output handling, or human review.

## Worked example: two reviews of the same bot

A classic appsec review of Ask Northline files missing CSRF protection, a verbose stack trace, and outdated TLS. Those findings are real and incomplete.

An AI-aware review adds: What untrusted text can enter the context window? What secrets can enter it? Which tools can the model invoke, and with whose identity? What happens if output is rendered as HTML, SQL, or a shell command? Where are prompts and completions stored, and for how long? Which failures are probabilistic, and how will the team measure them?

AI security is application security with extra assets, an extra control plane, and a component that cannot be unit-tested into certainty.

## Common mistakes

- **Treating the system prompt as a security boundary.** Instructions shape tone and task. They do not authenticate users or authorize tool calls.
- **Assuming determinism.** One failed attack attempt is not evidence that the failure mode is gone.
- **Ignoring training and retrieval data as assets.** If the wiki or fine-tuning set is sensitive, the model path is a data path.
- **Granting tools first and writing policy later.** Tool use without least privilege turns a chat bug into an action bug.
- **Mapping only CIA and skipping safety and abuse.** A fluent wrong answer can be a product failure even when no database was dumped.
- **Replacing classic controls with model filters.** CSRF, injection, secrets management, and authorization still apply.
- **Reviewing the model in isolation.** Most incidents involve retrieval, logs, plugins, and downstream parsers.

The rest of Level 1 names the recurring failures: the OWASP Top 10 for LLM Applications, direct prompt injection, jailbreaks, data leakage, hallucinations, and everyday safe use. When a later attack looks exotic, ask which property broke and which classic control was missing around the model.
