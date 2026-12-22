# Confidentiality, Integrity, Availability, and Related Security Properties

After this lesson you will be able to explain the CIA triad plus authenticity, authorization, and accountability in plain language; distinguish assets, threats, vulnerabilities, and risk; tell authentication apart from authorization; describe least privilege; and map these ideas onto an AI chatbot that can read company documents.

## Security is about protecting properties of things that matter

Security work starts with a simple question: what must remain true for this system to be trustworthy? If you skip that question, you collect tools and slogans. If you start there, you can decide which locks, logs, and limits actually help.

The classic answer is the **CIA triad**. The letters stand for confidentiality, integrity, and availability. They are not a complete theory of security. They are a sturdy first checklist that a beginner can apply to a chatbot, a database, or a paper folder.

**Confidentiality** means information is disclosed only to people and systems that are allowed to see it. A payroll file should not appear in a public chat. A customer's home address should not land in a model vendor's training set by accident. A chat title that reveals a medical question should not appear in a stranger's sidebar.

**Integrity** means information and systems are not changed in unauthorized or unexpected ways. A policy document should not be silently rewritten. Model weights should not be replaced with a tampered file. An answer shown to a user should not be altered in transit. A chatbot should not invent a refund rule and present it as official.

**Availability** means authorized users can use the system when they need it. A support chatbot that is down during an outage fails availability. So does a model API that becomes unusably slow because someone flooded it with expensive requests. So does a retrieval service that times out whenever a popular article is requested.

```diagram
Asset -> Required properties -> Controls -> Residual risk
```

Read the diagram as a sentence. Name the asset. Name the properties that must hold. Choose controls that protect those properties. Write down the risk that remains, because controls rarely drive risk to zero.

A house analogy helps. Confidentiality is the curtains and the locked filing cabinet. Integrity is the seal on a medicine bottle and the rule that only the owner may change the will. Availability is the front door opening when the owner comes home, and the lights working during a storm. A house with beautiful curtains and a jammed front door is not secure in the way the owner needs.

## Three related properties you will hear constantly

CIA is necessary and incomplete. Three related properties show up in almost every AI product review.

**Authenticity** means you can tell that a person, message, or artifact is genuine. Is this login really from Maya? Is this model file the one the training job produced? Is this "email from the CEO" actually from the CEO's account, or from a look-alike?

**Authorization** means an authenticated identity is allowed to perform a specific action on a specific resource. Maya may read her own tickets. She may not read the legal archive. The chatbot's retrieval service may search the help center. It may not search payroll.

**Accountability** means actions can be attributed later. Logs should show who asked the chatbot to open a document, which document was retrieved, and what the system returned. Without accountability, you cannot investigate an incident, settle a dispute, or learn from a near miss.

:::note
Confidentiality, integrity, and availability often trade off. Encrypting every log may protect confidentiality and make investigations slower. Extra approval may protect integrity and reduce availability. Good design names the tradeoff instead of pretending every property can be maximized at once.
:::

## Assets, threats, vulnerabilities, and risk

These four words are the grammar of a security conversation. Learn them now so later threat-modeling lessons can move faster.

An **asset** is something worth protecting. In an AI application, assets often include customer records, model weights, API keys, prompt history, a retrieval index, employee chats, and the availability of the chat service. Reputation is an asset too: a chatbot that insults customers or invents prices can cost trust even when no file was stolen.

A **threat** is a potential cause of harm. Threats include a curious employee, a criminal who wants customer data, a competitor who wants the model, a faulty deployment script, a vendor outage, or a user who pastes secrets into a public chatbot. A threat can be hostile or accidental. A spilled coffee on a laptop is not a movie villain. It can still destroy availability.

A **vulnerability** is a weakness a threat can exploit. Examples: a document store that does not check permissions, a model file in a public bucket, a chatbot that concatenates every retrieved page into the prompt, a missing rate limit, or a cache that can return one user's data to another user.

**Risk** combines how likely a harmful event is and how bad the impact would be. A public marketing chatbot that only knows public pages has a different risk profile from an internal assistant that can read contracts. Controls reduce risk by shrinking chance, impact, or both.

| Word | Beginner question | Chatbot example |
| --- | --- | --- |
| Asset | What do we care about? | Customer invoices |
| Threat | What could cause harm? | A user asking for someone else's invoice |
| Vulnerability | What weakness would let that happen? | Order lookup that does not check ownership |
| Risk | How bad, and how likely? | High impact if invoices include addresses; higher chance if the bot is public |
| Control | What reduces chance or impact? | Check ownership before lookup; log the request |

## Authentication is not authorization

**Authentication** answers "who are you?" A password, a passkey, a badge, or a signed service identity can authenticate a user or a program. Authentication can fail open or closed. A careful system refuses access when it cannot confirm identity.

**Authorization** answers "what are you allowed to do?" After the system knows the caller is Maya, it still must decide whether Maya may open document 19, call the refund tool, or view another team's chat logs.

A chatbot that requires login has authenticated the user. If it then retrieves any document whose title matches the question, it has skipped authorization. Login is not a permission to read the whole company. The same split applies to services: a retrieval key that authenticates the chatbot should not grant the right to read every index.

A library analogy: showing your library card authenticates you. The card does not authorize you to walk into the staff office or to take a rare book that never leaves the building. A chatbot that treats "signed in" as "may read everything" is a library that hands every visitor the master key.

## Least privilege

**Least privilege** means each user, service, and tool gets only the access required for its job, and only for as long as the job lasts.

For a document-reading chatbot, least privilege looks like this:

- The user authenticates as themselves.
- Retrieval can search only the collections that product is meant to use.
- Each search is filtered by the user's own document permissions.
- The model receives only the passages needed to answer, not entire folders.
- Tools such as "email this summary" require a separate, narrower permission.
- Logs record the access without storing more secret content than investigators need.

Least privilege does not make a model obedient. It limits the damage when the model is steered, when a bug skips a check, or when a credential leaks. If the assistant can read only the current customer's tickets, a confused answer cannot quote the legal archive, because the legal archive never entered the window.

:::warning
A powerful model with broad access is a high-value target. If the assistant can read every internal document so answers are better, then any successful trick that makes the assistant repeat its context becomes a company-wide disclosure. Narrow the data first. Then worry about wording.
:::

## Mapping the properties onto a document chatbot

Imagine an internal assistant called Helpline. Employees sign in, ask questions, and Helpline searches company documents, then drafts an answer.

**Confidentiality.** Salary bands must not appear for employees who lack access. Confidentiality fails if Helpline retrieves a restricted file, if a vendor retains prompts for training, if debug logs store full document text, or if one employee can see another employee's chat history.

**Integrity.** Helpline should not invent a policy and present it as official. If someone can edit the knowledge base, Helpline will spread the false policy. A replaced model or rewritten system prompt can change every answer. An answer altered on the way to the browser is also an integrity failure.

**Availability.** Availability fails if the model provider is down, if retrieval is overloaded, if one user can submit huge documents that stall the service, or if a missing timeout lets a single request occupy a worker forever.

**Authenticity.** The employee must be the person the session claims. Retrieved documents should come from the approved store, and a citation should match the passage that was actually retrieved. A model file should be the file the release process approved.

**Authorization.** After login, Helpline must enforce document permissions on every retrieval. A user who cannot open the legal folder should not receive legal text through chat. Tools must re-check rights on every call.

**Accountability.** If a restricted paragraph appears in an answer, investigators need the user, the query, the document IDs, the model version, and whether a tool was called. If logs store only the final friendly sentence, the investigation starts in the dark.

## Where AI products hide copies of the same secret

Beginners often protect the database and forget the copies. An AI feature copies sensitive text into several places:

- The prompt sent to the model
- Retrieved passages sitting in memory
- The model's reply
- Chat history shown in a sidebar
- Application logs and vendor logs
- Human review queues
- Caches that speed up repeat requests
- Training exports, if someone later fine-tunes on chats

Confidentiality fails if any copy is readable by the wrong person. Integrity fails if any copy can be silently changed and then trusted. Availability fails if any copy store becomes a bottleneck. When you draw the system, draw the copies.

## Worked example: Maya asks about a contract

Maya is a sales employee. She asks Helpline: "What discount did we give Contoso last year?"

A safer flow looks like this. Helpline authenticates Maya's session. It searches the sales collection with Maya's identity. The document store returns only files Maya may read. A Contoso summary that Maya owns is retrieved. The model drafts an answer from that passage. The log records Maya, the query, the document ID, and the model version.

Now compare three failure stories.

If Helpline searches with a service account that can read every contract, Maya may receive a discount from a deal she was never allowed to open. Authentication succeeded. Authorization failed. Confidentiality failed.

If an intern can edit the Contoso summary and change the discount from 8 percent to 40 percent, Helpline may repeat the false number. Integrity of the knowledge base failed, and the chatbot amplified it.

If Maya pastes the full contract into a public consumer chatbot to get a quicker summary, the company may lose control of that text even though Helpline itself was never used. The asset left the authorized system. Confidentiality failed at the human boundary, which is still a security failure.

A fourth story is about availability. If Helpline has no limit on question length, a user can paste a novel-length document on every request and exhaust the model quota. Other employees cannot get answers. The outage is a security problem because authorized users lost the service.

## Worked example: least privilege for a refund tool

Suppose Helpline can also issue refunds. Least privilege would keep "read order status" separate from "issue refund." The model might propose a refund. A human or a tightly checked workflow would approve it. The refund tool would accept only orders that belong to the authenticated customer, only up to a stated limit, and only with an audit record.

If the model can call the refund tool with any order ID it mentions, then a steered or confused model becomes an integrity and authorization problem. The tool boundary is where least privilege becomes concrete. Asking the model to "be careful with refunds" is a sticky note. Checking the order owner, the amount, and the caller's rights is a lock.

## Case study: the March 2023 ChatGPT outage

On 20 March 2023, OpenAI took ChatGPT offline after a bug allowed some users to see titles from another active user's chat history. OpenAI later reported that the same bug may have exposed payment-related information for 1.2 percent of ChatGPT Plus subscribers who were active during a nine-hour window: first and last name, email address, payment address, credit card type, the last four digits of a card number, and expiration date. Full card numbers were not exposed. The company said the cause was a bug in an open-source Redis client library. A server change that morning increased canceled cache requests, and under some conditions one user's cached data could be returned for another user's request. OpenAI patched the bug, notified affected users, and published an incident write-up.

Citation: OpenAI, "March 20 ChatGPT outage: Here's what happened," 24 March 2023. [https://openai.com/index/march-20-chatgpt-outage/](https://openai.com/index/march-20-chatgpt-outage/)

This incident is a clean CIA lesson even though the failure sat in a cache, not in the neural network. Confidentiality failed when chat titles and payment details became visible to the wrong user. Availability failed when the service was taken offline, which was the right emergency response. Integrity of the user experience failed because the sidebar showed history that did not belong to the viewer. Authenticity of the displayed account data failed: the page looked like "my account" and was not.

The defensive takeaway is that AI security includes ordinary application security. Caches, sessions, and account pages can leak chat data even when the model itself never "decided" to reveal a secret. Reviewers should ask how user-specific data is keyed, what happens when a cache request is canceled, and whether a response is checked against the requesting user before it is shown. Taking a service offline can protect confidentiality at the cost of availability. That tradeoff should be planned, not improvised.

## A second short case: secrets pasted into a public chatbot

In April 2023, Samsung engineers uploaded sensitive internal source code to ChatGPT. Bloomberg reported the leak and Samsung's subsequent restriction on employee use of generative AI tools on company devices and networks. Samsung's concern, as reported, was that data sent to external AI services is stored on outside servers, is hard to retrieve or delete, and could be disclosed to other users.

Citation: Mark Gurman, "Samsung Bans Staff's AI Use After Spotting ChatGPT Data Leak," Bloomberg, 2 May 2023. [https://www.bloomberg.com/news/articles/2023-05-02/samsung-bans-chatgpt-and-other-generative-ai-use-by-staff-after-leak](https://www.bloomberg.com/news/articles/2023-05-02/samsung-bans-chatgpt-and-other-generative-ai-use-by-staff-after-leak)

This case is about confidentiality at the human boundary. No outsider broke into Samsung's code repository in the reported story. Employees pasted an asset into a system the company did not control. A public chatbot is a disclosure channel. Policy, approved internal tools, and data-loss checks matter because people will use a convenient box if nobody gives them a safe alternative.

## Non-repudiation and why logs are not optional

**Non-repudiation** is the stronger cousin of accountability. It means a person cannot credibly deny an action because the record is trustworthy. Chat logs that anyone can edit are weak evidence. Logs that record identity, time, tool calls, and document IDs, and that ordinary users cannot rewrite, support investigations and ordinary disputes.

Accountability does not require storing every secret forever. A good log can record that Maya retrieved document 19 without copying the full contract into a widely readable file. Store what investigators need. Protect the log as an asset of its own.

## Common mistakes

- **Stopping at login.** Authentication without authorization lets any signed-in user reach data through chat or search.
- **Treating the model as the policy engine.** Asking the model to reveal only documents the user may see is weaker than filtering retrieval before the text enters the context.
- **Protecting only the database.** Prompts, retrieved passages, outputs, caches, sidebars, and logs can hold the same secrets as the original files.
- **Ignoring integrity of the knowledge base.** A chatbot that faithfully repeats a tampered article is still spreading a falsehood.
- **Granting the assistant a superuser identity.** Broad service accounts turn every model mistake into a wide blast radius.
- **Skipping accountability.** If you cannot reconstruct who saw which document through the assistant, you cannot investigate or improve the controls.
- **Assuming availability is only an operations concern.** Expensive prompts, huge uploads, and missing timeouts are security issues when they deny service to legitimate users.
- **Pasting company secrets into a public chatbot for convenience.** The paste is a disclosure, even if the employee meant well.

## Defensive takeaway

Before you trust an AI feature, name the assets and the properties that must hold. Then walk confidentiality, integrity, availability, authenticity, authorization, and accountability across every copy of the data: database, prompt, cache, reply, log, and vendor. Authenticate the caller. Authorize every document and every tool. Give the assistant the smallest useful view of the world. Keep a record that investigators can trust. If a control protects one property by harming another, write the tradeoff down so the next person does not "fix" it by accident.

The next lesson uses these properties as the starting point for threat modeling: a structured way to ask what can go wrong before an incident forces the question.
