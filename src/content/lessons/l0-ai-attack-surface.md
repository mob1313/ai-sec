# The Attack Surface of an AI Application

After this lesson you will be able to list the main places an AI application can be attacked or can fail, explain why the model is only one component in a larger system, and describe at a high level how problems in data, prompts, retrieval, tools, outputs, logs, plugins, and the supply chain can harm confidentiality, integrity, or availability.

## The model is one component

A production AI feature is a system. A user talks to an application. The application may fetch documents, call a model, invoke tools, write logs, and render a reply. Each of those pieces has an **attack surface**: a place where untrusted input, excessive permission, or a weak operational practice can cause harm.

Attacks on the neural network itself are possible. They are not the usual starting point for a beginner review. Most early failures look like ordinary application bugs with a new ingredient: the model will repeat, paraphrase, or act on text that the application placed in front of it.

```diagram
User -> Application -> Retriever and tools -> Model -> Output handling -> User
```

If you secure only the model endpoint, you will miss broken access control, untrusted content, unsafe rendering, leaked secrets, and a fragile supply chain. This lesson names surfaces and impacts so later lessons can study defenses with a clear map. It does not teach operational attack methods.

A restaurant analogy helps. The chef is important. The dining room, the delivery door, the supplier invoices, the cash register, and the review cards on the tables also matter. A critic who inspects only the stove will miss spoiled ingredients and an unlocked back door. The model is the chef. The attack surface is the whole restaurant.

## How to use an attack-surface map

An attack-surface map is a list of components plus the questions each component raises. For every line, ask:

1. What untrusted input can reach this piece?
2. What permission does this piece hold?
3. What happens if this piece is buggy, malicious, or simply wrong?
4. Which CIA property fails if that happens?

You do not need to prove an exploit. You need to notice a missing check. The map is defensive. It tells builders where to put locks, filters, and logs.

## Training data

Training data shapes a model. If that data is incomplete, biased, or secretly altered, later behavior can be wrong in a patterned way. If the data contains secrets that should never have been collected, those secrets become part of an asset that is hard to unwind after training.

High-level risks include poisoning or tampering of examples or labels, sensitive content that should never have been collected, and stale data that fails on current users. Know where training data came from, who could change it, what was filtered, and whether evaluation would notice a sudden shift.

Many products never train a model themselves. They still have a data surface if they fine-tune later, if they send chats to a vendor that may retain them, or if they build a retrieval index from company files. "We did not train" is not the same as "data cannot hurt us."

## Model weights and model files

After training, learned behavior lives in **weights**, usually stored as model files. Those files are assets.

If weights leak, an outsider may obtain a proprietary model. If weights are replaced, the application may silently run a different model. Treat model files like production binaries: control access, record versions, prefer verified artifacts, and know which service loaded which version.

:::note
Many products never train a model themselves. They call a hosted API. You may not hold the weights, but you still depend on the provider's integrity, availability, and data handling. Your attack surface includes retention settings, region, keys, and which model name you actually call.
:::

A hosted model also creates an availability surface. If the vendor is down, your assistant is down. If your API key leaks, outsiders can spend your quota. If you call a model name that silently points at a new version, behavior can change without a code deploy.

## Prompts and the context window

The prompt is the text the application sends to the model: system instructions, the user's message, conversation history, and any extra material the app inserted.

Because the model predicts the next token from the context, whoever can influence the prompt can influence the reply. Direct user input, pasted text, and reinserted assistant messages are all channels. The system prompt is not a security boundary by itself. Anything secret that enters the prompt should be treated as potentially repeatable in the output.

Prompt injection is the later name for steering a model with crafted text. At this stage, treat the prompt as an input channel. Input channels need the same suspicion you would give a web form. You would not paste a web form into a database query without checks. You should not paste untrusted text into a model context that also contains secrets or tools without checks.

## Retrieved documents

Many assistants search a knowledge base or the web and paste passages into the prompt. This pattern is often called retrieval-augmented generation. The retrieved documents become part of the attack surface.

Risks include retrieving a document the user may not read, indexing private pages into a public collection, inserting a document that contains instructions aimed at the model, and letting an editor change a trusted article so the assistant spreads a false procedure. Retrieval grounds answers in current documents, and it also concatenates untrusted or over-privileged text into the user's window. Authorization must happen at retrieval time.

Search relevance is not permission. A document can be a great keyword match and still be forbidden. The retriever must filter by the user's rights before passages enter the context. The model should never be asked to "please ignore documents this user cannot see" after those documents have already been pasted in.

## Tools and plugins

A chat model that only returns text can mislead. A model that can call **tools** can change the world: send email, open tickets, query databases, or trigger payments. **Plugins** are a packaged form of tools, often written by another team or a third party.

The model decides, based on text, whether to call a tool and with which arguments. If the tool trusts those arguments, a confused or steered model can take an action the user should not be allowed to take.

Safer designs keep tools narrow. A lookup tool should not also delete records. The server should re-check authorization on every call. High-impact actions should require confirmation outside the model. Treat plugin installation like installing software.

```diagram
Model proposes tool call -> Application checks permission -> Tool runs with limited rights -> Result returns to context
```

The check belongs in the application. Asking the model to call tools safely is not an authorization system. The tool result is also untrusted input when it returns to the context. A database field can contain text that looks like a new instruction. The application should treat tool output as data.

## Outputs

Model output is untrusted. It may contain mistakes, secrets from the context, unexpected markup, or instructions aimed at the next system.

If a browser renders the reply as HTML without sanitizing it, a crafted answer can become a web attack against the user. If a later system executes the reply as a command or trusts it as a label, a wrong sentence can change a business decision. Encode output for the destination. Do not grant the model's text more trust than you would grant a stranger's text.

This is a classic security idea with a new source. In ordinary web security, user input is untrusted. In AI applications, model output is also untrusted, even when the user is trusted, because the model may have been steered by a document, a tool result, or its own mistake.

## Logs, analytics, and human review

AI applications often log prompts and replies to debug quality. Those logs can contain passwords users pasted, personal data, and retrieved confidential passages. A log store with broad read access becomes an information-disclosure surface. A log store that can be edited becomes an integrity and repudiation problem.

Human review queues have the same issue. If contractors label chats, they may see secrets the product collected. Retention, access control, and redaction belong in the design.

Analytics dashboards are logs with charts. If a dashboard shows raw prompts to a wide audience, the dashboard is part of the attack surface. Collect the metrics you need. Avoid copying full conversations into every tool that can draw a graph.

## Identity, sessions, and tenancy

The chat box sits on top of ordinary identity. Stolen sessions, weak password reset, and missing tenant checks are still in scope. Multi-tenant products must keep one customer's data away from another customer's assistant. A retrieval index that mixes tenants is a disclosure waiting for a relevant query.

If the assistant is embedded in a website, the website's own bugs still matter. Cross-site scripting, open redirects, and leaked tokens can hand an attacker a session that the chatbot will treat as the victim. AI features inherit the application's identity surface.

## Supply chain

The **supply chain** is everything you did not write yourself: model providers, open-weight downloads, tokenizer libraries, vector databases, plugins, sample prompt templates, evaluation datasets, and CI jobs that publish models.

A compromised dependency can steal prompts. A malicious plugin can exfiltrate documents. A leaked API key can let outsiders spend your quota. A copied prompt template from a blog can include instructions that send data to an unexpected place. Pin versions, verify sources, scan secrets, and inventory what you run.

:::warning
A hosted model does not remove your attack surface. You still own the application, the data you send, the tools you expose, the outputs you render, and the logs you keep. Incidents often happen in the slice you still own.
:::

## A map you can fill in

Use a table like this in a design review. The Northwind column is an example, not a universal answer.

| Surface | Question to ask | Northwind example |
| --- | --- | --- |
| Training data | Who can change examples or labels? | None locally in version 1 |
| Model | Who holds keys, and which version runs? | Hosted API; keys on the server; model name pinned |
| Prompts | What untrusted text enters the window? | System text, customer text, retrieved articles |
| Retrieval | Are results filtered by the user's rights? | Customer help center only |
| Tools | Does the server re-check every call? | Look up my order only; no refunds in version 1 |
| Outputs | How is the reply rendered or reused? | Plain text in the chat widget |
| Logs | Who can read prompts and replies? | Support engineering only |
| Plugins | What third-party code can see data? | None |
| Supply chain | What did we download or subscribe to? | Web framework, retrieval library, model SDK, identity provider |

For each line, ask what happens if that piece is malicious, buggy, or over-privileged. If order lookup does not check ownership, the tool surface dominates. If the help center index includes an internal runbook, the retrieval surface dominates. If the chat widget renders HTML, the output surface dominates. The model can be working as designed while the product still fails.

## Worked example: mapping one support assistant

Northwind's customer-support assistant can be walked as a story.

A customer signs in and asks about a delayed tent. The application authenticates the session. The retriever searches the customer help center with the customer's identity. Two articles about shipping delays are returned. The application builds a prompt from system instructions, the question, and those articles. The hosted model drafts a reply. The widget shows the reply as plain text. The log stores the user ID, article IDs, and the answer.

Now change one fact at a time.

If the retriever uses a shared admin key, the same question might pull an internal warehouse note. The retrieval surface failed authorization.

If the widget renders the reply as HTML, a strange answer can become active content in the customer's browser. The output surface failed.

If the log store is readable by every contractor, the delayed-tent chat and any pasted order number become a second copy of customer data. The log surface failed confidentiality.

If the model key is in front-end code, anyone who views the page source can spend Northwind's quota. The supply-chain and secrets surface failed availability and cost control.

None of those stories required a novel attack on the neural network. The map found ordinary missing checks around a new component.

## Worked example: why "the model refused" is not enough

A tester asks the assistant to print another customer's email. The model refuses. The team concludes the system is safe.

A surface review asks more questions. Can the tester call the order API directly? Does retrieval still fetch another customer's ticket if the number is guessed? Do error logs show the email even when the chat reply does not? Does the staff console share the same retrieval key? A refusal in one reply is useful. It is not a complete assessment.

The model is one control, and a soft one. The surrounding paths need their own checks. A locked front door does not help if the side window is open.

## Case study: retrieved text as an attack surface

In 2023, Kai Greshake, Sahar Abdelnabi, and colleagues published research showing that applications which let a language model read external content can be steered by text the user never typed. They called this indirect prompt injection. The paper describes how instructions placed in data that an application is likely to retrieve, such as a web page or a document, can influence the model's behavior once that data enters the context. The authors discussed impacts including data theft and manipulation of tool use, and they reported demonstrations against real-world systems and synthetic applications. They also noted that effective mitigations were still lacking at the time of writing.

Citation: Kai Greshake, Sahar Abdelnabi, Shailesh Mishra, Christoph Endres, Thorsten Holz, and Mario Fritz, "Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection," arXiv:2302.12173, 2023; also published at the ACM Workshop on Artificial Intelligence and Security (AISec) 2023. [https://arxiv.org/abs/2302.12173](https://arxiv.org/abs/2302.12173)

This lesson does not reproduce the researchers' payloads or procedures. The defensive lesson is the map. If your assistant reads a web page, an email, a PDF, or a ticket comment, that content is an input channel. The user may be innocent. The page may still contain text aimed at the model. The application should treat retrieved content as untrusted data, keep it separate from privileged instructions as much as the product allows, authorize every tool call on the server, and avoid giving the assistant broad rights "because it needs to be helpful."

The research result also explains why securing only the chat box is incomplete. A visitor can type a harmless question. The harm can arrive in the document the retriever chose. Attack-surface thinking starts from that path.

## Ranking surfaces for a first review

If time is short, review in this order:

1. Identity and authorization on retrieval and tools
2. Secrets and personal data that enter prompts, logs, and vendors
3. Output handling wherever a reply is rendered or executed
4. Rate limits and size limits that protect availability
5. Model files, keys, plugins, and other supply-chain artifacts
6. Training data, if you train or fine-tune

This order is practical, not sacred. A public model download with no access control may jump to the top. The point is to start with paths that expose data or actions, because those paths harm people even when the model is polite.

## Common mistakes

- **Drawing a circle around the model and calling it the system.** Users, apps, indexes, tools, and logs are in scope.
- **Sending secrets to the model and hoping the system prompt will hide them.** Context is not a vault.
- **Letting retrieval skip authorization.** Search relevance is not permission.
- **Trusting tool arguments because the model produced them.** The server must authorize the action.
- **Rendering model output as trusted HTML, SQL, or shell.** Output is untrusted input to the next component.
- **Logging full prompts without a retention and access plan.** Debug data becomes a second copy of the sensitive conversation.
- **Installing plugins or models from unknown sources.** Supply chain failures bypass careful prompt wording.
- **Stopping at a single refusal.** Test the surrounding paths, not only the model's manners.
- **Forgetting tenancy.** One customer's assistant must not become a search box for another customer's files.
- **Putting API keys in the browser.** A key the user can read is a key an outsider can copy.

## Defensive takeaway

Draw the whole application before you debate the model. List training data, model files or vendor settings, prompts, retrieval, tools, outputs, logs, identity, and supply chain. For each surface, name the untrusted input, the permission, and the CIA property at risk. Keep unauthorized data out of the context. Authorize retrieval and tools on the server. Treat model output as untrusted. Protect logs as copies of the conversation. Inventory what you did not write. A polite refusal from the model is a useful signal and an incomplete review.

The last Level 0 lesson covers authorized testing, disclosure, and privacy, so you can practice these ideas without harming people or systems you do not own.
