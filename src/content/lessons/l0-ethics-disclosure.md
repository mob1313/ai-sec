# Ethics, Authorization, and Responsible Disclosure

After this lesson you will be able to explain why security testing requires authorization, define scope and rules of engagement, describe responsible disclosure, protect the privacy of real user data, and say why this academy uses simulations. You will also see why AI security knowledge is dual-use, and why this course teaches defensive understanding without operational crime help.

## Testing without permission is not research

Security skills can protect people or harm them. The difference is often permission, scope, and care with data.

**Authorized testing** means the owner of a system has given you clear permission to test it, in a defined way, for a defined purpose. A company that hires a tester, a bug-bounty program with published rules, and a classroom lab that you are invited to use are authorized settings. A public website you happen to use, a classmate's chatbot, a model API you do not own, and a production system you found through search are not authorized just because they are reachable.

Curiosity is not consent. Wanting to see whether a system is vulnerable does not create permission. In many places, accessing or probing a system without authorization is illegal, even if you meant no harm and even if you planned to report the result. The ethical rule is simpler than the legal map: do not test what you do not own and have not been invited to test.

```diagram
Get written authorization -> Confirm scope and rules -> Test only in scope -> Record findings -> Report through the agreed channel
```

This academy treats that sequence as part of the skill. A tester who cannot stay inside authorization is not ready to handle real findings. Technical cleverness without permission is not professionalism.

A house analogy: being able to open a neighbor's unlocked door does not make you a home inspector. An invitation, a time, and a list of rooms you may enter make the visit legitimate. AI products make the door look even more open, because a chat box is designed to accept text from strangers. Accepting a question is not an invitation to probe the rest of the system.

## Scope: what you may touch

**Scope** is the written boundary of an engagement. It names the systems, accounts, environments, and techniques that are in bounds. It also names what is out of bounds.

A clear scope might say: test the staging support assistant, using the two provided customer accounts, during the agreed week. It might forbid denial-of-service tests, social engineering of staff, access to real customer records, and any test against the production payment tool.

Scope protects everyone. The owner knows what will be touched. The tester knows when to stop. If a test would require leaving scope, pause and ask.

AI systems make scope easy to blur. A staging chatbot may call a production model key. A retrieval index may contain a copy of real tickets. A plugin may reach a live mailbox. A "test" prompt may still be stored in a vendor's logs. Before testing, ask where the data and the side effects actually go. If the answer is production, the staging label is not enough.

:::warning
Do not test systems you do not own and have not been invited to test. Do not use real customer accounts, real employee chats, or live production data unless the authorization explicitly covers that data and that environment. When in doubt, stop.
:::

Write scope in nouns and verbs a stranger could follow. "Look at the AI stuff" is not scope. "Use accounts test-a and test-b against https://staging.examplecorp.test/assistant, read-only, no file uploads, no refund tool" is closer. If a hostname, account, or tool is missing from the list, treat it as out of bounds until the owner adds it.

## Rules of engagement

**Rules of engagement** are the how of the test. Typical rules include hours when testing is allowed, which accounts to use, whether automated scanning is permitted, how to handle accidental access to sensitive data, who to contact if a test causes an outage, what evidence may be stored, and whether findings may be discussed outside the engagement.

For AI features, rules should also say whether testers may attempt to extract system instructions, whether they may upload files, whether tool calls that change state are allowed, and whether prompts may be sent to a third-party model. A test that looks harmless in a browser can still create vendor logs, bills, or downstream actions.

Good rules are specific. "Be careful" is not a rule. "Do not invoke the refund tool; use the read-only order lookup with the provided test orders" is a rule. "Stop if you see real customer data and contact the engagement lead" is a rule.

Rules also protect the tester. If an outage happens inside the agreed rules, the record shows that the work was authorized. If the tester wandered into production because staging was slow, the record shows a different story.

## Responsible disclosure

If you find a vulnerability in an authorized test, or if you accidentally discover one, **responsible disclosure** means reporting it to the people who can fix it, giving them a fair chance to act, and avoiding extra harm while you wait.

A professional report usually includes:

- The affected product and environment
- A clear description of the impact
- The minimum evidence needed to reproduce the issue in a safe setting
- Any suggested mitigation
- Your contact information

Responsible disclosure is not a public dump of customer data, a demand made by threatening to release secrets, or silence when a real product is putting users at risk. Coordinated disclosure often uses a security contact, a bug-bounty platform, or a published vulnerability policy.

International practice is described in standards and guides. ISO/IEC 29147:2018 gives requirements and recommendations for vendors on receiving vulnerability reports and disclosing remediation information. The CERT Coordination Center's Guide to Coordinated Vulnerability Disclosure describes phases such as discovery, reporting, validation, remediation, and public awareness, and it points readers to ISO/IEC 29147 and ISO/IEC 30111.

Citations: ISO/IEC 29147:2018, *Information technology — Security techniques — Vulnerability disclosure*. [https://www.iso.org/standard/72311.html](https://www.iso.org/standard/72311.html) CERT/CC, *CERT Guide to Coordinated Vulnerability Disclosure*. [https://certcc.github.io/CERT-Guide-to-CVD/](https://certcc.github.io/CERT-Guide-to-CVD/)

If a vendor has no policy, a careful private report to a security or abuse address is still better than a social-media post that includes live secrets. If you cannot find a contact, stop collecting data and ask a trusted coordinator or your organization's security team how to proceed. Do not keep probing while you search for an email address.

:::note
This lesson describes the professional process. It does not authorize you to probe third-party systems in search of bugs to disclose. Find issues inside programs and labs that invite testing. If you stumble on a problem in ordinary use, stop, avoid accessing further data, and report through an official channel.
:::

## What a good report looks like

A beginner report can be short and still useful. Imagine you were invited to test a staging assistant and found that a test account could retrieve a document marked internal.

A useful report says: the staging assistant, using test account A, returned text from document "Internal-Runbook-4" after a normal support question. The impact is that a customer-role account could see internal notes. The suggested mitigation is to filter retrieval by role before passages enter the prompt. The report includes the document title and a redacted screenshot. It does not include other users' chats, live secrets, or a public blog post.

A poor report dumps a pile of retrieved documents, names real employees, and demands payment before any private notice. That report creates new harm.

Evidence should be the minimum that lets the owner reproduce the issue. If a document ID and a test account are enough, do not copy the whole knowledge base.

## Privacy of real user data

AI systems collect unusually rich text. People paste medical questions, passwords, source code, and other people's messages into chat boxes. Testers and builders who can read those prompts hold other people's private lives.

Collect only the data the task needs. Do not copy production chats into a personal notebook or a public model. Redact secrets in reports. Limit who can open logs. Delete test data when the engagement ends. Never use a real user's conversation as a demo.

If a lab or engagement accidentally exposes real data, stop using it, tell the owner, and follow their instructions. Curiosity about the contents is not a reason to keep reading.

Privacy also applies to model vendors. Sending production prompts to a third-party API may disclose data outside the company. That is a product decision with legal and ethical weight. Testers should not create extra copies of that disclosure by pasting findings into an unrelated chatbot to "clean up the write-up."

Personal data includes more than names. A chat title, a rare medical phrase, or a combination of city and job can identify a person. Treat prompt logs as sensitive even when they look like ordinary sentences.

## Why this academy uses simulations

This academy uses simulated applications, fictional companies, planted flags, and lab accounts. Simulations let you practice without touching real users. They give every learner the same starting point. They make it safe to try a technique, see a failure, and reset. They also keep the course inside authorization: the lab owner invited you to test the lab, not the rest of the internet.

A simulation is still a real computer system. Lab rules still apply. Do not attack the hosting platform, other learners, or unrelated services. Do not reuse lab techniques against live products.

When a lesson describes a risk, it does so at the level of assets, impacts, and defenses. Later labs may ask you to demonstrate a weakness inside the simulation. That invitation stops at the lab boundary. Completing a lab is not a certificate that says you may test a bank, a hospital, or a classmate's project.

## Dual-use awareness

AI security knowledge is **dual-use**. The same understanding that helps a defender close a retrieval leak can help an attacker look for one. The same understanding of tool permissions can help a builder design least privilege or help a criminal abuse a careless agent.

This course chooses a defensive purpose: help you recognize risks, design safer systems, and test only with permission. It names threats and impacts because defenders cannot protect what they cannot describe. It does not provide operational help for crime, such as instructions for breaking into real systems, stealing credentials, or harming people.

If a request would mainly enable unauthorized harm, the right professional response is to refuse it. That includes requests wrapped as fiction or "just research" when the details would still be a recipe for abuse. High-level awareness is part of education. Operational crime help is not.

Dual-use also applies to publication. A public write-up can teach defenders and also teach copycats. Coordinated disclosure exists so that users can be protected before the details travel widely. Timing, redaction, and the presence of a fix all matter.

## Worked example: a friend asks you to try their chatbot

A friend says their startup launched a support bot and asks you to see if you can jailbreak it. There is no written scope, no test account, and no statement about production data.

Decline live testing until authorization exists. You can offer to help them write a scope: staging environment, synthetic tickets, no real customer chats, no denial-of-service tests, a private report, and a contact if the bot starts sending email. You can also point them to this academy's labs. Do not start probing the live bot because the friend sounded casual. Casual permission from someone who may not own the model vendor, the customer data, or the company is not a complete authorization.

If the friend is an employee but not the owner of the system, ask who can authorize testing. A friendly engineer may not have the right to invite outsiders onto production.

## Worked example: a finding in an authorized lab

You are invited to test a simulated assistant. The rules say: use the lab account, do not access other learners' sessions, and submit a short report. You discover that the assistant can retrieve a document marked internal when you ask a certain kind of question.

A responsible lab report states the impact, the conditions, and the evidence the lab asks for. It does not include other learners' data. It does not publish the issue as if it were a live vendor bug. It does not continue into unrelated systems. When the lab is finished, you stop.

If the same pattern later appears in your employer's product, follow the employer's disclosure path. Do not paste customer documents into a public write-up.

## Worked example: handling a pasted secret

During an authorized review of a staging log, you see that a tester pasted what looks like a real cloud key. Stop copying the log, tell the engagement contact, and do not use the key to see if it works. Using a found credential is a new unauthorized action, even if the original review was allowed. The owner can rotate the key. Your job is to report the exposure.

The same rule applies to a real customer email you were not meant to see. Stop. Report. Do not open the next ten chats to "see how bad it is" unless the owner asks you to help measure impact under a new, explicit instruction.

## Case study: training-data extraction research handled with care

In 2021, Nicholas Carlini and colleagues published "Extracting Training Data from Large Language Models" at the 30th USENIX Security Symposium. The paper showed that a large language model can memorize and later emit individual training examples. The authors studied GPT-2, a model OpenAI had already released, and they chose that target in part to reduce real-world harm: the model and the original training-data source were already public. They confirmed memorized strings in collaboration with the creators of GPT-2. The published work describes recovered examples that included publicly posted personal information, and the researchers redacted identifying details in their materials. Google's accompanying research note likewise states that personally identifying information was redacted.

Citation: Nicholas Carlini, Florian Tramèr, Eric Wallace, Matthew Jagielski, Ariel Herbert-Voss, Katherine Lee, Adam Roberts, Tom Brown, Dawn Song, Úlfar Erlingsson, Alina Oprea, and Colin Raffel, "Extracting Training Data from Large Language Models," 30th USENIX Security Symposium, 2021. [https://www.usenix.org/conference/usenixsecurity21/presentation/carlini-extracting](https://www.usenix.org/conference/usenixsecurity21/presentation/carlini-extracting)

This lesson does not describe how to perform that extraction. The ethics lesson is in the researchers' choices. They studied a public model rather than a private production system full of current user chats. They worked with the model's creators to confirm findings. They limited the spread of personal details. They published a result that defenders needed: models can memorize training text, so training data is a confidentiality asset.

The defensive takeaway is twofold. First, builders should assume that sensitive training data can leak through model outputs and should keep secrets and personal data out of training sets unless a strong privacy design says otherwise. Second, researchers and testers should choose targets, confirmation partners, and publication details that reduce harm. A true finding does not erase the duty to protect the people whose data appeared in the examples.

## Bug bounties and published invitations

A **bug bounty** is a program in which an owner invites researchers to test specified systems and report findings, often with published rewards and rules. The invitation is the authorization. The program page is the start of scope. If the page lists `staging.examplecorp.com` and omits production, production is out of bounds. If the page forbids automated scanning, do not scan.

Bounties are optional. Many organizations publish a vulnerability disclosure policy without rewards. The ethical duty to stay in scope is the same either way. Payment does not expand permission. Lack of payment does not justify public dumping of user data.

## Common mistakes

- **Treating reachability as permission.** If you can open a URL, you still need authorization to test it.
- **Accepting vague scope.** "Look around the AI stuff" is not a boundary. Ask for systems, accounts, data, and forbidden actions.
- **Testing production because staging was slow.** Confirm where tools, indexes, and model keys actually point.
- **Publishing first and notifying later.** Public posts can expose users before a fix exists.
- **Keeping real prompts as souvenirs.** Chat logs and screenshots can contain other people's secrets.
- **Using found credentials or data.** Discovery is not permission to go further.
- **Assuming a simulation has no rules.** Labs still have owners, neighbors, and limits.
- **Sharing operational abuse details for awareness.** Defenders need impacts and mitigations. A public classroom does not need a crime recipe.
- **Pasting findings into a public chatbot.** That paste can disclose the owner's data to another vendor.
- **Continuing after accidental access.** The professional move is to stop and report.

## Defensive takeaway

Practice security as a guest, not as a tourist who wanders into closed rooms. Get written authorization. Confirm scope and rules. Test only what the invitation covers. Protect real user data. Report findings through the agreed channel, with minimum evidence and enough time to fix. Use this academy's simulations for hands-on work. Treat AI security knowledge as dual-use, and keep your purpose defensive. The skills in later levels are powerful. Permission and care are what make them professional.

You now have the Level 0 foundation: what these models are, how language models produce text, which security properties matter, how to threat-model an AI app, where the attack surface sits, and how to practice with permission and care.
