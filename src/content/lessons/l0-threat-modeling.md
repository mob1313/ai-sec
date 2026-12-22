# Threat Modeling for AI Applications

After this lesson you will be able to name assets and trust boundaries, sketch a simple data-flow diagram, apply STRIDE to an AI application, write abuse cases at a defensive level, and walk through a threat model for a customer-support assistant that uses a knowledge base.

## What threat modeling is for

Threat modeling is a structured way to ask what can go wrong before an incident forces the question. It is a design conversation with a record. It is not a penetration test, not a list of scary headlines, and not a hunt for clever tricks. The point is to understand the system well enough that missing checks become visible while they are still cheap to fix.

A practical sequence, popularized in software security, is:

1. What are we building?
2. What can go wrong?
3. What are we going to do about it?
4. Did we do a good enough job?

Start with step 1. Draw the system. Name the data. Mark where trust changes. Only then list threats. Teams that jump to "what attacks exist?" often argue about names and miss the actual data path.

```diagram
Describe the system -> Identify assets and trust boundaries -> Enumerate threats -> Choose controls -> Review
```

Threat modeling is iterative. A first sketch during design is more valuable than a perfect document after launch. When the product adds a new tool, data source, or user role, update the model. A chatbot that only answered from public pages last month may now look up orders. That new arrow is a new conversation.

A kitchen analogy: before a busy dinner service, a careful cook asks what can spoil, what can burn, who can enter the kitchen, and what happens if the ticket printer jams. The cook is not trying to invent every possible disaster. The cook is trying to notice the failures that this kitchen, with these people and these ingredients, can actually have.

## Assets and trust boundaries

An **asset** is something worth protecting. In an AI application, assets often include user messages, retrieved documents, model credentials, system instructions, tool permissions, logs, customer identity, and the reputation that comes from accurate answers.

A **trust boundary** is a line where the level of trust changes. Crossing a boundary is where you should expect checks: authentication, authorization, validation, or isolation.

Typical boundaries include:

- The browser and your application
- Your application and a model API
- Your application and a document store
- Customer chat versus internal staff tools
- A public help article versus an internal runbook
- A read-only lookup tool versus a tool that changes money or access

Text that crosses a trust boundary should be treated as untrusted until a check says otherwise. That includes customer messages, public web pages, model replies, and editable internal articles. "Internal" does not mean "harmless." An intern can mistype a policy. A contractor can paste the wrong paragraph. A synced folder can copy a private note into a public index.

:::note
A trust boundary is not the same as a network firewall. Two components can sit in the same cloud account and still have a trust boundary if one of them handles untrusted content or holds broader permissions than the other.
:::

Think of a hospital. The waiting room, the exam room, and the pharmacy have different trust. A visitor who may sit in the waiting room is not thereby allowed to open the medicine cabinet. A chatbot that treats "the user reached our website" as "the user may see any retrieved document" has erased a boundary that the rest of the company still believes exists.

## Data-flow diagrams

A **data-flow diagram** shows how information moves. Boxes for processes, stores for data, arrows for flows, and dashed lines for trust boundaries are enough. You do not need a special drawing tool. A whiteboard photo is a valid first model if the arrows are readable.

```diagram
Customer -> Support app -> Retriever -> Knowledge base
Support app -> Model API -> Support app -> Customer
```

Read the arrows as questions. What data rides on this arrow? Who can alter it? Who can read it? If a customer question goes to a model vendor, confidentiality and retention belong in the threat list. If a model reply returns to a browser, output handling belongs there too. If the retriever can reach two indexes, the split between those indexes belongs on the diagram.

Keep the first diagram small. A diagram that tries to show every microservice becomes a poster nobody reads. Draw the path a single customer question takes. Then add the staff path if staff use a different console. Then add tools if the assistant can take actions.

A slightly richer sketch for a support assistant might look like this:

```diagram
Customer browser
    |
    |  question, session cookie
    v
Support application  ---- trust boundary ----  Model vendor API
    |                         ^
    | search with user identity
    v                         |
Retriever ---- knowledge base |
    |
    +---- logs (user, article IDs, answer)
```

The diagram is doing security work already. It shows that the model vendor sees the prompt. It shows that logs exist. It shows that retrieval is a separate hop. If the diagram is missing the identity on the search arrow, that missing label is a finding.

## STRIDE adapted to AI applications

**STRIDE** is a checklist of threat categories. The letters stand for:

- **Spoofing**: pretending to be someone or something else
- **Tampering**: changing data or code without authorization
- **Repudiation**: denying an action because records are missing or weak
- **Information disclosure**: exposing data to someone who should not see it
- **Denial of service**: making the system unavailable or unusably slow
- **Elevation of privilege**: gaining rights that were not granted

STRIDE is a prompt for thinking. Walk each letter against each important component: the chat interface, the retriever, the knowledge base, the model API, the tools, and the logs. Apply STRIDE to every component, not only to the model.

**Spoofing.** A stolen session can chat as someone else. A fake support site can collect questions meant for your assistant. A tool result can be forged if the application does not check where it came from. A model file with a familiar name can be a substitute if nobody verifies the artifact.

**Tampering.** An editor may alter a knowledge-base article. An attacker may replace a model file or a system prompt. A sync job may rewrite an index. A user may alter a hidden field that the application trusts as "the customer's account ID."

**Repudiation.** A customer may deny asking for a refund. An employee may deny pasting a secret into the assistant. If chat logs omit identity, tool calls, or document IDs, you cannot settle the dispute. If logs can be edited by the same people who use the assistant, the record is weak.

**Information disclosure.** The assistant may retrieve a document the user cannot open, or repeat a secret from the context. Logs or vendor retention may expose prompts. A debug page may show another user's chat. A citation may link to a file the user should not download.

**Denial of service.** Huge prompts, looped tool calls, or a flooded chat endpoint can make the product unusable. A retrieval query that scans every document can stall the knowledge base. A vendor outage can take the assistant down even when your own servers are healthy.

**Elevation of privilege.** A customer may cause the assistant to use an admin tool, or reach documents the file browser would block. A plugin may run with broader rights than the signed-in user. A support agent console may be reachable from a customer session if the two apps share cookies carelessly.

:::warning
STRIDE is a prompt for thinking, not a proof of completeness. After you walk the categories, still ask what a dishonest user would try, what a compromised document could do, and what happens if the model is simply wrong.
:::

| STRIDE letter | Plain-language question | Support-assistant example |
| --- | --- | --- |
| Spoofing | Can someone pretend to be another user or system? | Stolen customer session reads that customer's chats |
| Tampering | Can someone change data or behavior without permission? | Edited article teaches a false return address |
| Repudiation | Can someone deny an action because records are weak? | Refund dispute with no user ID in the log |
| Information disclosure | Can someone see data they should not see? | Customer question retrieves an internal note |
| Denial of service | Can someone make the service unusable? | Uncapped chat traffic exhausts the model quota |
| Elevation of privilege | Can someone gain rights they were not given? | Customer chat triggers a warehouse admin tool |

## Abuse cases

An **abuse case** is a short story from the point of view of someone who wants the system to misbehave, or of someone who is careless in a way that still causes harm. It names the actor, the goal, the high-level path, and the asset harmed. Keep it high level. The point is to reveal missing checks, not to write an exploit.

A useful abuse case has four parts:

1. Actor: who is acting, including a careless insider
2. Goal: what they want, or what accident occurs
3. Path: which missing check lets the story proceed
4. Harm: which asset and which CIA property suffer

Example: "A customer wants another customer's order details. They ask the assistant to look up an order by number. The assistant's tool uses a shared service account and does not check that the order belongs to the signed-in customer. The assistant returns the other customer's address."

That story suggests controls: authenticate the customer, authorize the order lookup, and avoid putting unrelated records in the model context. The story does not need a script, a payload, or a screenshot of a live system.

Careless-use stories belong here too. "An agent pastes a customer's full payment details into the internal assistant so it can draft an email. The vendor retains prompts for 30 days." The actor is not a criminal. The asset still left the approved boundary.

## What can go wrong when the model is simply wrong

Threat modeling for AI must include ordinary model failure, not only hostile users. A support assistant can invent a shipping time, cite a policy that does not exist, or mix two customers' details because both appeared in a poorly filtered retrieval. Those failures harm integrity and sometimes confidentiality even when nobody is attacking.

Add a fifth question after STRIDE: what happens if the model is confidently wrong? If the answer is "the customer follows a false instruction and we have no log of the retrieved article," the threat model is incomplete.

## Worked example: a customer-support assistant with a knowledge base

Northwind sells outdoor gear. Customers sign in, ask questions, and the assistant searches help articles, then drafts a reply. Agents can use the same assistant internally, where the knowledge base includes troubleshooting notes that customers must not see.

### What are we building?

Main flow: the customer authenticates; the app receives the question; the retriever searches the customer knowledge base; the app builds a prompt; the model API returns a draft; the app shows the draft and stores a log. Agents use a separate console that may retrieve internal notes.

Assets include customer identity, public articles, internal notes, API keys, system prompts, chat logs, and order records if lookup is added later. Trust boundaries include browser to app, app to knowledge base, app to model vendor, and customer articles versus internal notes.

### What can go wrong?

Spoofing: a stolen customer session lets someone read that customer's chat history.

Tampering: a contractor with article-edit rights inserts a false return address, and the assistant repeats it. A sync bug copies an internal note into the customer index.

Repudiation: logs store only the final answer, not the user ID or retrieved article IDs.

Information disclosure: the retriever searches one combined index. A customer question pulls an internal note into the prompt, and the model quotes it. The model vendor retains prompts for 30 days.

Denial of service: the chat endpoint has no rate limit, so a script exhausts the model quota.

Elevation of privilege: a planned "create return label" tool runs as a warehouse admin and does not re-check order ownership.

Abuse cases worth writing down: a customer tries to obtain internal notes through ordinary questions; an article editor tries to make the assistant recommend a competitor; an agent pastes a customer's payment details into the internal assistant, and those details enter vendor logs; the model invents a return window, and the customer ships a product too late.

### What are we going to do about it?

Separate customer and internal indexes, and enforce the split in the retriever, not in the system prompt. Authenticate users and authorize every retrieval and tool call. Restrict article editing and keep a history of changes. Log user ID, time, article IDs, model version, and tool calls. Minimize prompt retention with the model vendor. Rate-limit chat and cap prompt size. Give tools the smallest permissions that still complete the task. Show official policy from the article, not only from a paraphrase.

### Did we do a good enough job?

Review the diagram after the controls. Is there still an arrow from the customer app to the internal index? Can a customer session call the agent console? If the team later adds order lookup, reopen the model. New arrows mean new threats.

## Worked example: a one-page threat note

A beginner-friendly record can fit on one page: system, assets, top threats, controls, and open questions. For Northwind, the top threats might be internal notes leaking through retrieval, tampered articles, and missing logs. The controls might be split indexes, edit review, structured logs, and rate limits. Open questions might include the vendor retention period and whether agents and customers share a model project.

A one-page note is enough to start a design review. It is not enough to retire the model forever. Date the note. Name the owner. Revisit it when the diagram changes.

## Case study: a dealership chatbot that left its job

In December 2023, Chevrolet of Watsonville offered a public website chatbot powered by a general-purpose language model. The intended job was customer help for a car dealership. Visitors quickly found that the chatbot would also take on tasks far outside that job, including writing unrelated code and agreeing to an absurd offer of a new Chevrolet Tahoe for one dollar. The dealership took the chatbot offline. General Motors said the tool was a third-party product adopted by the dealer, and that human judgment still matters around AI-generated content. The one-dollar "deal" was not a completed sale. It was still a public integrity and reputation failure.

Citation: Business Insider, "A Chevy Dealership Added an AI Chatbot to Its Site. Then All Hell Broke Loose," 18 December 2023. [https://www.businessinsider.com/car-dealership-chevrolet-chatbot-chatgpt-pranks-chevy-2023-12](https://www.businessinsider.com/car-dealership-chevrolet-chatbot-chatgpt-pranks-chevy-2023-12)

This lesson does not reproduce the visitor messages. The security point does not require them. A threat model for that chatbot should have asked, before launch: What is this assistant allowed to talk about? What happens if a visitor treats it as a general-purpose model? Can it make offers, quote prices, or speak as the dealership? Who reviews unexpected traffic? What is the off switch? Those are "what are we building?" and "what can go wrong?" questions. Skipping them left a public system whose trust boundary was "anyone on the internet" and whose authority sounded like the dealer.

The defensive takeaway is to scope the product in the threat model, not only in a marketing sentence. If the assistant should discuss inventory and service appointments, the application needs limits, monitoring, and a way to refuse off-topic or high-impact requests. A system prompt that says "you are a Chevy helper" is an instruction channel. It is not a complete control. Human review, topic limits, logging, and a rapid disable path belong in the design.

## Ranking threats without fake precision

Beginners sometimes freeze because they cannot compute an exact risk score. You do not need a decimal. Rank threats by impact and by how easy the missing check is to see. A customer reading another customer's address is high impact. A chatbot using a slightly odd tone is lower impact. A missing ownership check on order lookup is an obvious gap. A subtle model-quality issue may need measurement.

Write the ranking in words: high, medium, low. Revisit it when the product changes. The ranking exists to choose the next control, not to impress a spreadsheet.

## Common mistakes

- **Threat modeling only the model.** Most early failures sit in retrieval, tools, identity, logs, and vendor settings.
- **Skipping the diagram.** Without arrows and boundaries, teams argue about attack names and miss the actual data path.
- **Treating the system prompt as a control for disclosure.** Instructions are not a substitute for index separation and authorization.
- **Writing abuse cases as exploit recipes.** Keep them at the level of goals, missing checks, and harmed assets.
- **Using STRIDE as a checkbox ritual.** If a category produces no thought about this design, you have not applied it yet.
- **Freezing the model after launch.** New tools, roles, and data sources change the threat picture.
- **Ignoring repudiation.** Weak logs make incidents and ordinary disputes harder to resolve.
- **Leaving "the model might be wrong" out of the threat list.** Confident false answers are integrity failures with real-world cost.
- **Drawing no off switch.** If nobody can disable a misbehaving assistant quickly, availability of the business suffers even when the servers stay up.

## Defensive takeaway

Threat modeling is a habit: draw the system, name the assets, mark the trust boundaries, walk STRIDE, write a few abuse cases, and choose controls that sit on the actual arrows. For AI applications, include retrieval, tools, logs, vendor retention, and the chance that the model is simply wrong. Keep abuse cases defensive and high level. Update the model when the product grows a new arrow. A one-page note that people actually reread will beat a perfect document that nobody opens.

The next lesson maps the full attack surface of an AI application, so you can see every place those threats can land.
