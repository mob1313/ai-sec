# The Attack Surface of an AI Application

After this lesson you will be able to list the main places an AI application can be attacked, explain why the model is only one component in a larger system, and describe at a high level how problems in data, prompts, retrieval, tools, outputs, logs, plugins, and the supply chain can harm confidentiality, integrity, or availability.

## The model is one component

A production AI feature is a system. A user talks to an application. The application may fetch documents, call a model, invoke tools, write logs, and render a reply. Each of those pieces has an **attack surface**: a place where untrusted input, excessive permission, or a weak operational practice can cause harm. Attacks on the neural network itself are possible, but they are not the usual starting point.

```diagram
User -> Application -> Retriever and tools -> Model -> Output handling -> User
```

If you secure only the model endpoint, you will miss broken access control, untrusted content, unsafe rendering, leaked secrets, and a fragile supply chain. This lesson names surfaces and impacts so later lessons can study defenses with a clear map. It does not teach operational attack methods.

## Training data

Training data shapes a model. If that data is incomplete, biased, or secretly altered, later behavior can be wrong in a patterned way.

High-level risks include poisoning or tampering of examples or labels, sensitive content that should never have been collected, and stale data that fails on current users. Know where training data came from, who could change it, what was filtered, and whether evaluation would notice a sudden shift.

## Model weights and model files

After training, learned behavior lives in **weights**, usually stored as model files. Those files are assets.

If weights leak, an outsider may obtain a proprietary model. If weights are replaced, the application may silently run a different model. Treat model files like production binaries: control access, record versions, prefer verified artifacts, and know which service loaded which version.

:::note
Many products never train a model themselves. They call a hosted API. You may not hold the weights, but you still depend on the provider's integrity, availability, and data handling. Your attack surface includes retention settings, region, keys, and which model name you actually call.
:::

## Prompts and the context window

The prompt is the text the application sends to the model: system instructions, the user's message, conversation history, and any extra material the app inserted.

Because the model predicts the next token from the context, whoever can influence the prompt can influence the reply. Direct user input, pasted text, and reinserted assistant messages are all channels. The system prompt is not a security boundary by itself. Anything secret that enters the prompt should be treated as potentially repeatable in the output. Prompt injection is the later name for steering a model with crafted text. At this stage, treat the prompt as an input channel.

## Retrieved documents

Many assistants search a knowledge base or the web and paste passages into the prompt. This pattern is often called retrieval-augmented generation. The retrieved documents become part of the attack surface.

Risks include retrieving a document the user may not read, indexing private pages into a public collection, inserting a document that contains instructions aimed at the model, and letting an editor change a trusted article so the assistant spreads a false procedure. Retrieval grounds answers in current documents, and it also concatenates untrusted or over-privileged text into the user's window. Authorization must happen at retrieval time.

## Tools and plugins

A chat model that only returns text can mislead. A model that can call **tools** can change the world: send email, open tickets, query databases, or trigger payments. **Plugins** are a packaged form of tools, often written by another team or a third party.

The model decides, based on text, whether to call a tool and with which arguments. If the tool trusts those arguments, a confused or steered model can take an action the user should not be allowed to take.

Safer designs keep tools narrow. A lookup tool should not also delete records. The server should re-check authorization on every call. High-impact actions should require confirmation outside the model. Treat plugin installation like installing software.

```diagram
Model proposes tool call -> Application checks permission -> Tool runs with limited rights -> Result returns to context
```

The check belongs in the application. Asking the model to call tools safely is not an authorization system.

## Outputs

Model output is untrusted. It may contain mistakes, secrets from the context, unexpected markup, or instructions aimed at the next system.

If a browser renders the reply as HTML without sanitizing it, a crafted answer can become a web attack against the user. If a later system executes the reply as a command or trusts it as a label, a wrong sentence can change a business decision. Encode output for the destination. Do not grant the model's text more trust than you would grant a stranger's text.

## Logs, analytics, and human review

AI applications often log prompts and replies to debug quality. Those logs can contain passwords users pasted, personal data, and retrieved confidential passages. A log store with broad read access becomes an information-disclosure surface. A log store that can be edited becomes an integrity and repudiation problem.

Human review queues have the same issue. If contractors label chats, they may see secrets the product collected. Retention, access control, and redaction belong in the design.

## Supply chain

The **supply chain** is everything you did not write yourself: model providers, open-weight downloads, tokenizer libraries, vector databases, plugins, sample prompt templates, evaluation datasets, and CI jobs that publish models.

A compromised dependency can steal prompts. A malicious plugin can exfiltrate documents. A leaked API key can let outsiders spend your quota. Pin versions, verify sources, scan secrets, and inventory what you run.

:::warning
A hosted model does not remove your attack surface. You still own the application, the data you send, the tools you expose, the outputs you render, and the logs you keep. Incidents often happen in the slice you still own.
:::

## Worked example: mapping one support assistant

Northwind's customer-support assistant can be mapped like this:

- **Training data:** none locally, unless Northwind later fine-tunes on chats
- **Model:** hosted API; keys on the server; model name pinned
- **Prompts:** system instructions plus customer text plus retrieved articles
- **Retrieved documents:** customer help center; must not include internal notes
- **Tools:** look up my order only; no refunds in version 1
- **Outputs:** rendered as plain text in the chat widget
- **Logs:** question, article IDs, answer; access limited to support engineering
- **Plugins:** none
- **Supply chain:** web framework, retrieval library, model SDK, identity provider

For each line, ask what happens if that piece is malicious, buggy, or over-privileged. If order lookup does not check ownership, the tool surface dominates. If the help center index includes an internal runbook, the retrieval surface dominates. If the chat widget renders HTML, the output surface dominates. The model can be working as designed while the product still fails.

## Worked example: why "the model refused" is not enough

A tester asks the assistant to print another customer's email. The model refuses. The team concludes the system is safe.

A surface review asks more questions. Can the tester call the order API directly? Does retrieval still fetch another customer's ticket if the number is guessed? Do error logs show the email even when the chat reply does not? A refusal in one reply is useful. It is not a complete assessment.

## Common mistakes

- **Drawing a circle around the model and calling it the system.** Users, apps, indexes, tools, and logs are in scope.
- **Sending secrets to the model and hoping the system prompt will hide them.** Context is not a vault.
- **Letting retrieval skip authorization.** Search relevance is not permission.
- **Trusting tool arguments because the model produced them.** The server must authorize the action.
- **Rendering model output as trusted HTML, SQL, or shell.** Output is untrusted input to the next component.
- **Logging full prompts without a retention and access plan.** Debug data becomes a second copy of the sensitive conversation.
- **Installing plugins or models from unknown sources.** Supply chain failures bypass careful prompt wording.
- **Stopping at a single refusal.** Test the surrounding paths, not only the model's manners.

The last Level 0 lesson covers authorized testing, disclosure, and privacy.
