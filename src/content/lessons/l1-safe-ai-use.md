# Safer everyday use of AI assistants

After this lesson you will be able to decide what not to paste into an assistant; review generated code and verify citations; recognize shadow AI; and describe the basics of an acceptable-use policy for employees and builders.

Earlier Level 1 lessons explained how models fail: injection, jailbreaks, leakage, and hallucination. This lesson turns those failures into habits. The audience is anyone who uses an assistant at work, and anyone who builds a feature that other people will use. The rules are practical. They do not require you to train a model.

## Start with the data classification, not the chat box

Before you paste, ask what the text is. Public marketing copy is different from a customer export. Source code is different from a production secret. A draft blog post is different from an unreleased incident report.

A useful default for beginners:

- **Usually acceptable** in an approved assistant: public documentation, your own non-sensitive draft, synthetic examples, and code that contains no secrets or customer data.
- **Only in an approved, contracted tool** with the right retention terms: internal design notes, non-public source, and operational details the policy allows.
- **Do not paste** into a general assistant: passwords, API keys, private keys, session cookies, recovery codes, full payment-card data, government identifiers, health records, other people's personal data, customer exports, and confidential legal or HR files.

If you are unsure, stop and ask. Uncertainty is a reason to minimize, not a reason to paste "just this once."

**Fictional example.** A Northline Outfitters support lead wants a faster summary of a complaint thread. The thread includes a customer's home address and order history. The lead pastes the thread into a free consumer chatbot because the company tool is slow. The summary is fine. The disclosure is not. The approved path was the company assistant, or a redacted paste that replaced the address and order number with placeholders.

```diagram
Classify the text -> approved tool? -> minimize and redact -> ask the question
Generated answer -> verify facts and citations -> review code or commands -> act
Unapproved tool -> shadow AI -> policy and data risk
```

## What not to paste

Secrets are the sharpest case. If a key enters a prompt, you should assume it may be stored in chat history, vendor retention, screenshots, and logs. Rotate the key. Do not hope the vendor "does not train on business data" unless that is a written term of an approved product, and even then treat the key as exposed.

Personal data is the next case. Names plus account details, health information, or employee records can create legal and ethical duties. An assistant is a processor of that data. If the tool is not approved for that class, the paste is an incident even when the answer stays on your screen.

Third-party confidential material matters too. Customer contracts, partner pricing, and embargoed research do not become public just because a model can summarize them.

Builders have a matching duty. Do not put secrets in system prompts, sample notebooks, or evaluation sets copied from production. Do not log full prompts by default. The safe-use rule for employees fails if the product stores everything they type.

:::note
Approved does not mean unlimited. An enterprise assistant with a strong contract can still leak through over-broad retrieval, shared transcripts, or a plugin that sends text to another service. Use the approved tool, and still minimize what you paste.
:::

## Reviewing generated code

Assistants are useful pair programmers. They are not reviewers, and they are not the owner of the change. Treat generated code as untrusted draft work.

A minimum review for beginners:

1. **Read every line you will run or merge.** If you cannot explain it, do not ship it.
2. **Check trust boundaries.** Where does user input enter? Is it validated? Are queries parameterized? Is output encoded for HTML or the shell?
3. **Check secrets and logs.** Are keys hard-coded? Does a log line print tokens, passwords, or personal data?
4. **Check dependencies.** Does the snippet import a package you have not verified on the official registry?
5. **Check authentication and authorization.** Does the handler assume the caller is allowed to see the record?
6. **Run tests and the project's normal scanners.** Generated code gets the same gates as human code.

**Fictional example.** A Harbor Clinic developer asks for a patient search endpoint. The assistant returns a short handler that concatenates input into SQL and returns raw database errors. The developer who pastes it into production has created injection and information disclosure. The developer who rewrites the query with parameters, returns generic errors, and adds an authorization check has used the assistant as a draft generator.

Commands and infrastructure snippets need the same pause. Read the host, the path, and the flags. Do not run a generated production command because the assistant sounded sure.

## Verifying citations and factual claims

If the answer will leave your notebook, verify it.

- Open every cited page, paper, CVE, or policy. Confirm the identifier and the quoted claim.
- For facts about your organization, check the system of record: handbook, ticket, inventory, or owner.
- For package names and API methods, check official documentation for the version you actually run.
- If the assistant cannot show a source, label the claim as unverified in your notes.

**Fictional example.** A Meridian Health analyst drafts a board note on a vendor advisory. The assistant supplies a CVE number and a quotation. The analyst opens the CVE record and the vendor page. The quotation is not on the page. The note goes out with the verified advisory text and without the invented sentence. The assistant saved drafting time. The analyst still owned the facts.

This habit also protects you from prompt injection in documents. If you ask an assistant to summarize a PDF, remember that the PDF is untrusted content. Check surprising instructions or unexpected links before you act on the summary.

## Shadow AI

**Shadow AI** is the use of assistants, browser extensions, or personal accounts that the organization has not approved. It appears because official tools are slow, blocked, or missing, and because consumer chat boxes are easy.

Shadow AI creates three problems. Data leaves approved processors. Security teams cannot log or investigate the use. The organization cannot enforce retention, training opt-out, or regional hosting requirements.

Employees should use the approved path and report when that path cannot do the job. Builders and security teams should make the approved path good enough: clear rules, reasonable speed, and a way to request a new tool. A policy that only says "do not use AI" while people still need summaries will be ignored.

**Fictional example.** Brightwell Analytics blocks consumer chatbots on the corporate network. Engineers install a browser extension on personal laptops and paste code reviews into it. The block created a false sense of control. The fix is an approved coding assistant, a written rule for personal devices used for work, and monitoring for unsanctioned extensions on managed machines.

## Acceptable-use policy basics

An acceptable-use policy tells people what the organization allows. A beginner-friendly policy for AI usually covers the following.

**Approved tools.** Name the assistants employees may use for work, and say that personal accounts are out of scope for company data.

**Data classes.** State what may be entered for each class: public, internal, confidential, restricted. Give examples, including secrets and customer data.

**Prohibited uses.** Forbid using assistants to break the law, to harass, to impersonate people, to generate malware, or to bypass security controls. Forbid pasting secrets.

**Human accountability.** The employee who uses the output owns the result. Generated text does not transfer responsibility to the vendor or to "the AI."

**Review requirements.** Require verification for external communications, customer advice, legal or medical claims, security findings, and production changes.

**Transparency.** Say when customers or the public must be told that AI helped produce a message or decision.

**Logging and monitoring.** Tell employees that approved tools may log prompts for security and quality, and that those logs are not a place for secrets.

**Incident reporting.** Give a simple path: if you pasted a secret or personal data into the wrong tool, report it immediately so keys can be rotated and privacy owners can respond.

**Builders' extra duties.** Product teams must document data flows, retention, retrieval permissions, and tool privileges. A policy for employees cannot compensate for an assistant that retrieves every HR file.

:::warning
A policy that nobody can follow is not a control. If the approved assistant cannot answer ordinary work questions, shadow AI will grow. Pair the rules with a usable tool and with examples of allowed and forbidden pastes.
:::

## Worked example: a safe paste and a safe use

A Northline engineer needs help rewriting a public error message. They copy only the message text, which contains no customer data, into the approved assistant. They ask for three shorter variants. They check that the variants do not invent a refund promise the policy does not make. They paste the chosen variant into the usual content review. Classification, approved tool, minimization, and verification all happened in a few minutes.

The same engineer later debugs a payment failure. They do not paste the live API key or the customer payload. They paste a redacted error code and a synthetic payload with the same shape. If they need the real record, they use an internal tool that already has authorization, and they keep the assistant on the redacted view.

## Worked example: builder checklist before launch

A team at LedgerPeak wants to launch an internal policy assistant. Before launch they write down: which documents are in the index; how retrieval checks the employee's permissions; whether prompts are logged and for how long; whether the vendor trains on the data; which tools the model can call; and who reviews a wrong policy answer. They add a paste warning for secrets. They add a UI line that says answers must be checked against the linked policy page. They publish a one-page acceptable-use note for employees. The model is unchanged. The product is safer because the surrounding rules are explicit.

## Common mistakes

- **Pasting first and classifying later.** The copy in the vendor system already exists.
- **Assuming an internal or paid tool can receive secrets.** Rotate any key that entered a prompt.
- **Merging generated code because it ran once.** Review trust boundaries, secrets, and dependencies.
- **Citing a model as the source.** Open the real source and confirm the claim.
- **Using a personal chatbot for work data because the official tool is inconvenient.** That is shadow AI, and it bypasses retention and investigation.
- **Writing a policy that only forbids use.** Give approved tools, examples, and an incident path.
- **Blaming the employee for a product that overshares.** Builders must enforce retrieval permissions and retention, not only publish a warning.
- **Treating AI output as automatically owned by the vendor.** The person and the team who use the output remain accountable.

Safer AI use is ordinary professional care applied to a new interface. Classify the data, use an approved tool, paste less, verify what comes back, review code as untrusted draft, and report mistakes quickly. Those habits close more real incidents than any single clever prompt.
