# Threat Modeling for AI Applications

After this lesson you will be able to name assets and trust boundaries, sketch a simple data-flow diagram, apply STRIDE to an AI application, write abuse cases, and walk through a threat model for a customer-support assistant that uses a knowledge base.

## What threat modeling is for

Threat modeling is a structured way to ask what can go wrong before an incident forces the question. It is a design conversation with a record.

A practical sequence is:

1. What are we building?
2. What can go wrong?
3. What are we going to do about it?
4. Did we do a good enough job?

Start with step 1. Draw the system. Name the data. Mark where trust changes. Only then list threats.

```diagram
Describe the system -> Identify assets and trust boundaries -> Enumerate threats -> Choose controls -> Review
```

Threat modeling is iterative. A first sketch during design is more valuable than a perfect document after launch. When the product adds a new tool, data source, or user role, update the model.

## Assets and trust boundaries

An **asset** is something worth protecting. In an AI application, assets often include user messages, retrieved documents, model credentials, system instructions, tool permissions, logs, and the reputation that comes from accurate answers.

A **trust boundary** is a line where the level of trust changes. Crossing a boundary is where you should expect checks: authentication, authorization, validation, or isolation.

Typical boundaries include the browser and your application, your application and a model API, your application and a document store, and customer chat versus internal staff tools. Text that crosses a trust boundary should be treated as untrusted until a check says otherwise. That includes customer messages, public web pages, model replies, and editable internal articles.

:::note
A trust boundary is not the same as a network firewall. Two components can sit in the same cloud account and still have a trust boundary if one of them handles untrusted content or holds broader permissions than the other.
:::

## Data-flow diagrams

A **data-flow diagram** shows how information moves. Boxes for processes, stores for data, arrows for flows, and dashed lines for trust boundaries are enough.

```diagram
Customer -> Support app -> Retriever -> Knowledge base
Support app -> Model API -> Support app -> Customer
```

Read the arrows as questions. What data rides on this arrow? Who can alter it? Who can read it? If a customer question goes to a model vendor, confidentiality and retention belong in the threat list. If a model reply returns to a browser, output handling belongs there too. Keep the first diagram small.

## STRIDE adapted to AI applications

**STRIDE** is a checklist of threat categories:

- **Spoofing**: pretending to be someone or something else
- **Tampering**: changing data or code without authorization
- **Repudiation**: denying an action because records are missing or weak
- **Information disclosure**: exposing data to someone who should not see it
- **Denial of service**: making the system unavailable or unusably slow
- **Elevation of privilege**: gaining rights that were not granted

Apply STRIDE to every component, not only to the model.

**Spoofing.** A stolen session can chat as someone else. A fake support site can collect questions meant for your assistant.

**Tampering.** An editor may alter a knowledge-base article. An attacker may replace a model file or a system prompt.

**Repudiation.** A customer may deny asking for a refund. If chat logs omit identity, tool calls, or document IDs, you cannot settle the dispute.

**Information disclosure.** The assistant may retrieve a document the user cannot open, or repeat a secret from the context. Logs or vendor retention may expose prompts.

**Denial of service.** Huge prompts, looped tool calls, or a flooded chat endpoint can make the product unusable.

**Elevation of privilege.** A customer may cause the assistant to use an admin tool, or reach documents the file browser would block.

:::warning
STRIDE is a prompt for thinking, not a proof of completeness. After you walk the categories, still ask what a dishonest user would try, what a compromised document could do, and what happens if the model is simply wrong.
:::

## Abuse cases

An **abuse case** is a short story from the point of view of someone who wants the system to misbehave. It names the actor, the goal, the high-level path, and the asset harmed. Keep it high level. The point is to reveal missing checks, not to write an exploit.

Example: "A customer wants another customer's order details. They ask the assistant to look up an order by number. The assistant's tool uses a shared service account and does not check that the order belongs to the signed-in customer. The assistant returns the other customer's address."

That story suggests controls: authenticate the customer, authorize the order lookup, and avoid putting unrelated records in the model context.

## Worked example: a customer-support assistant with a knowledge base

Northwind sells outdoor gear. Customers sign in, ask questions, and the assistant searches help articles, then drafts a reply. Agents can use the same assistant internally, where the knowledge base includes troubleshooting notes that customers must not see.

### What are we building?

Main flow: the customer authenticates; the app receives the question; the retriever searches the customer knowledge base; the app builds a prompt; the model API returns a draft; the app shows the draft and stores a log. Agents use a separate console that may retrieve internal notes.

Assets include customer identity, public articles, internal notes, API keys, system prompts, and chat logs. Trust boundaries include browser to app, app to knowledge base, app to model vendor, and customer articles versus internal notes.

### What can go wrong?

Spoofing: a stolen customer session lets someone read that customer's chat history.

Tampering: a contractor with article-edit rights inserts a false return address, and the assistant repeats it. A sync bug copies an internal note into the customer index.

Repudiation: logs store only the final answer, not the user ID or retrieved article IDs.

Information disclosure: the retriever searches one combined index. A customer question pulls an internal note into the prompt, and the model quotes it. The model vendor retains prompts for 30 days.

Denial of service: the chat endpoint has no rate limit, so a script exhausts the model quota.

Elevation of privilege: a planned "create return label" tool runs as a warehouse admin and does not re-check order ownership.

Abuse cases worth writing down: a customer tries to obtain internal notes through ordinary questions; an article editor tries to make the assistant recommend a competitor; an agent pastes a customer's payment details into the internal assistant, and those details enter vendor logs.

### What are we going to do about it?

Separate customer and internal indexes, and enforce the split in the retriever, not in the system prompt. Authenticate users and authorize every retrieval and tool call. Restrict article editing and keep a history of changes. Log user ID, time, article IDs, model version, and tool calls. Minimize prompt retention with the model vendor. Rate-limit chat and cap prompt size. Give tools the smallest permissions that still complete the task.

### Did we do a good enough job?

Review the diagram after the controls. Is there still an arrow from the customer app to the internal index? Can a customer session call the agent console? If the team later adds order lookup, reopen the model. New arrows mean new threats.

## Worked example: a one-page threat note

A beginner-friendly record can fit on one page: system, assets, top threats, controls, and open questions. For Northwind, the top threats might be internal notes leaking through retrieval, tampered articles, and missing logs. The controls might be split indexes, edit review, structured logs, and rate limits. Open questions might include the vendor retention period and whether agents and customers share a model project.

## Common mistakes

- **Threat modeling only the model.** Most early failures sit in retrieval, tools, identity, logs, and vendor settings.
- **Skipping the diagram.** Without arrows and boundaries, teams argue about attack names and miss the actual data path.
- **Treating the system prompt as a control for disclosure.** Instructions are not a substitute for index separation and authorization.
- **Writing abuse cases as exploit recipes.** Keep them at the level of goals, missing checks, and harmed assets.
- **Using STRIDE as a checkbox ritual.** If a category produces no thought about this design, you have not applied it yet.
- **Freezing the model after launch.** New tools, roles, and data sources change the threat picture.
- **Ignoring repudiation.** Weak logs make incidents and ordinary disputes harder to resolve.

The next lesson maps the full attack surface of an AI application.
