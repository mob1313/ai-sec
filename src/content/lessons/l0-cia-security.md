# Confidentiality, Integrity, Availability, and Related Security Properties

After this lesson you will be able to explain the CIA triad plus authenticity, authorization, and accountability; distinguish assets, threats, vulnerabilities, and risk; tell authentication apart from authorization; describe least privilege; and map these ideas onto an AI chatbot that can read company documents.

## Security is about protecting properties of assets

Security work starts with a simple question: what must remain true for this system to be trustworthy? The classic answer is the **CIA triad**.

**Confidentiality** means information is disclosed only to people and systems that are allowed to see it. A payroll file should not appear in a public chat. A customer's home address should not land in a model vendor's training set by accident.

**Integrity** means information and systems are not changed in unauthorized or unexpected ways. A policy document should not be silently rewritten. Model weights should not be replaced with a tampered file. An answer shown to a user should not be altered in transit.

**Availability** means authorized users can use the system when they need it. A support chatbot that is down during an outage fails availability. So does a model API that becomes unusably slow because someone flooded it with expensive requests.

```diagram
Asset -> Required properties -> Controls -> Residual risk
```

CIA is necessary and incomplete. Three related properties show up constantly in AI products.

**Authenticity** means you can tell that a person, message, or artifact is genuine. Is this login really from Maya? Is this model file the one the training job produced?

**Authorization** means an authenticated identity is allowed to perform a specific action on a specific resource. Maya may read her own tickets. She may not read the legal archive.

**Accountability** means actions can be attributed later. Logs should show who asked the chatbot to open a document, which document was retrieved, and what the system returned. Without accountability, you cannot investigate an incident.

:::note
Confidentiality, integrity, and availability often trade off. Encrypting every log may protect confidentiality and make investigations slower. Extra approval may protect integrity and reduce availability. Good design names the tradeoff instead of pretending every property can be maximized at once.
:::

## Assets, threats, vulnerabilities, and risk

An **asset** is something worth protecting: customer records, model weights, API keys, prompt history, a retrieval index, and the availability of the chat service.

A **threat** is a potential cause of harm: a curious employee, a criminal who wants customer data, a competitor who wants the model, a faulty deployment script, or a user who pastes secrets into a public chatbot.

A **vulnerability** is a weakness a threat can exploit: a document store that does not check permissions, a model file in a public bucket, a chatbot that concatenates every retrieved page into the prompt, or a missing rate limit.

**Risk** combines how likely a harmful event is and how bad the impact would be. A public marketing chatbot that only knows public pages has a different risk profile from an internal assistant that can read contracts. Controls reduce risk by shrinking chance, impact, or both. They rarely drive risk to zero.

## Authentication is not authorization

**Authentication** answers "who are you?" A password, a passkey, or a signed service identity can authenticate a user or a program.

**Authorization** answers "what are you allowed to do?" After the system knows the caller is Maya, it still must decide whether Maya may open document 19, call the refund tool, or view another team's chat logs.

A chatbot that requires login has authenticated the user. If it then retrieves any document whose title matches the question, it has skipped authorization. Login is not a permission to read the whole company. The same split applies to services: a retrieval key that authenticates the chatbot should not grant the right to read every index.

## Least privilege

**Least privilege** means each user, service, and tool gets only the access required for its job, and only for as long as the job lasts.

For a document-reading chatbot, least privilege looks like this:

- The user authenticates as themselves.
- Retrieval can search only the collections that product is meant to use.
- Each search is filtered by the user's own document permissions.
- The model receives only the passages needed to answer, not entire folders.
- Tools such as "email this summary" require a separate, narrower permission.
- Logs record the access without storing more secret content than investigators need.

Least privilege does not make a model obedient. It limits the damage when the model is steered, when a bug skips a check, or when a credential leaks.

:::warning
A powerful model with broad access is a high-value target. If the assistant can read every internal document so answers are better, then any successful trick that makes the assistant repeat its context becomes a company-wide disclosure. Narrow the data first. Then worry about wording.
:::

## Mapping the properties onto a document chatbot

Imagine an internal assistant called Helpline. Employees sign in, ask questions, and Helpline searches company documents, then drafts an answer.

**Confidentiality.** Salary bands must not appear for employees who lack access. Confidentiality fails if Helpline retrieves a restricted file, if a vendor retains prompts for training, or if debug logs store full document text.

**Integrity.** Helpline should not invent a policy and present it as official. If someone can edit the knowledge base, Helpline will spread the false policy. A replaced model or rewritten system prompt can change every answer.

**Availability.** Availability fails if the model provider is down, if retrieval is overloaded, or if one user can submit huge documents that stall the service.

**Authenticity.** The employee must be the person the session claims. Retrieved documents should come from the approved store, and a citation should match the passage that was actually retrieved.

**Authorization.** After login, Helpline must enforce document permissions on every retrieval. A user who cannot open the legal folder should not receive legal text through chat.

**Accountability.** If a restricted paragraph appears in an answer, investigators need the user, the query, the document IDs, the model version, and whether a tool was called.

## Worked example: Maya asks about a contract

Maya is a sales employee. She asks Helpline: "What discount did we give Contoso last year?"

A safer flow looks like this. Helpline authenticates Maya's session. It searches the sales collection with Maya's identity. The document store returns only files Maya may read. A Contoso summary that Maya owns is retrieved. The model drafts an answer from that passage. The log records Maya, the query, the document ID, and the model version.

Now compare three failure stories.

If Helpline searches with a service account that can read every contract, Maya may receive a discount from a deal she was never allowed to open. Authentication succeeded. Authorization failed. Confidentiality failed.

If an intern can edit the Contoso summary and change the discount from 8 percent to 40 percent, Helpline may repeat the false number. Integrity of the knowledge base failed, and the chatbot amplified it.

If Maya pastes the full contract into a public consumer chatbot to get a quicker summary, the company may lose control of that text even though Helpline itself was never used. The asset left the authorized system.

## Worked example: least privilege for a refund tool

Suppose Helpline can also issue refunds. Least privilege would keep "read order status" separate from "issue refund." The model might propose a refund. A human or a tightly checked workflow would approve it. The refund tool would accept only orders that belong to the authenticated customer, only up to a stated limit, and only with an audit record.

If the model can call the refund tool with any order ID it mentions, then a steered or confused model becomes an integrity and authorization problem, not just a wording problem. The tool boundary is where least privilege becomes concrete.

## Common mistakes

- **Stopping at login.** Authentication without authorization lets any signed-in user reach data through chat or search.
- **Treating the model as the policy engine.** Asking the model to reveal only documents the user may see is weaker than filtering retrieval before the text enters the context.
- **Protecting only the database.** Prompts, retrieved passages, outputs, caches, and logs can hold the same secrets as the original files.
- **Ignoring integrity of the knowledge base.** A chatbot that faithfully repeats a tampered article is still spreading a falsehood.
- **Granting the assistant a superuser identity.** Broad service accounts turn every model mistake into a wide blast radius.
- **Skipping accountability.** If you cannot reconstruct who saw which document through the assistant, you cannot investigate or improve the controls.
- **Assuming availability is only an operations concern.** Expensive prompts, huge uploads, and missing timeouts are security issues when they deny service to legitimate users.

The next lesson uses these properties as the starting point for threat modeling.
