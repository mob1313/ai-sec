# Ethics, Authorization, and Responsible Disclosure

After this lesson you will be able to explain why security testing requires authorization, define scope and rules of engagement, describe responsible disclosure, protect the privacy of real user data, and say why this academy uses simulations. You will also see why AI security knowledge is dual-use, and why this course teaches defensive understanding without operational crime help.

## Testing without permission is not research

Security skills can protect people or harm them. The difference is often permission, scope, and care with data.

**Authorized testing** means the owner of a system has given you clear permission to test it, in a defined way, for a defined purpose. A company that hires a tester, a bug-bounty program with published rules, and a classroom lab that you are invited to use are authorized settings. A public website you happen to use, a classmate's chatbot, a model API you do not own, and a production system you found through search are not authorized just because they are reachable.

Curiosity is not consent. Wanting to see whether a system is vulnerable does not create permission. In many places, accessing or probing a system without authorization is illegal, even if you meant no harm and even if you planned to report the result.

```diagram
Get written authorization -> Confirm scope and rules -> Test only in scope -> Record findings -> Report through the agreed channel
```

This academy treats that sequence as part of the skill. A tester who cannot stay inside authorization is not ready to handle real findings.

## Scope: what you may touch

**Scope** is the written boundary of an engagement. It names the systems, accounts, environments, and techniques that are in bounds. It also names what is out of bounds.

A clear scope might say: test the staging support assistant, using the two provided customer accounts, during the agreed week. It might forbid denial-of-service tests, social engineering of staff, access to real customer records, and any test against the production payment tool.

Scope protects everyone. The owner knows what will be touched. The tester knows when to stop. If a test would require leaving scope, pause and ask.

AI systems make scope easy to blur. A staging chatbot may call a production model key. A retrieval index may contain a copy of real tickets. A plugin may reach a live mailbox. Before testing, ask where the data and the side effects actually go. If the answer is production, the staging label is not enough.

:::warning
Do not test systems you do not own and have not been invited to test. Do not use real customer accounts, real employee chats, or live production data unless the authorization explicitly covers that data and that environment. When in doubt, stop.
:::

## Rules of engagement

**Rules of engagement** are the how of the test. Typical rules include hours when testing is allowed, which accounts to use, whether automated scanning is permitted, how to handle accidental access to sensitive data, who to contact if a test causes an outage, what evidence may be stored, and whether findings may be discussed outside the engagement.

For AI features, rules should also say whether testers may attempt to extract system instructions, whether they may upload files, whether tool calls that change state are allowed, and whether prompts may be sent to a third-party model. A test that looks harmless in a browser can still create vendor logs, bills, or downstream actions.

Good rules are specific. "Be careful" is not a rule. "Do not invoke the refund tool; use the read-only order lookup with the provided test orders" is a rule.

## Responsible disclosure

If you find a vulnerability in an authorized test, or if you accidentally discover one, **responsible disclosure** means reporting it to the people who can fix it, giving them a fair chance to act, and avoiding extra harm while you wait.

A professional report usually includes the affected product and environment, a clear description of the impact, the minimum evidence needed to reproduce the issue in a safe setting, any suggested mitigation, and your contact information.

Responsible disclosure is not a public dump of customer data, a demand made by threatening to release secrets, or silence when a real product is putting users at risk. Coordinated disclosure often uses a security contact, a bug-bounty platform, or a published vulnerability policy. If a vendor has no policy, a careful private report to a security or abuse address is still better than a social-media post that includes live secrets.

:::note
This lesson describes the professional process. It does not authorize you to probe third-party systems in search of bugs to disclose. Find issues inside programs and labs that invite testing. If you stumble on a problem in ordinary use, stop, avoid accessing further data, and report through an official channel.
:::

## Privacy of real user data

AI systems collect unusually rich text. People paste medical questions, passwords, source code, and other people's messages into chat boxes. Testers and builders who can read those prompts hold other people's private lives.

Collect only the data the task needs. Do not copy production chats into a personal notebook or a public model. Redact secrets in reports. Limit who can open logs. Delete test data when the engagement ends. Never use a real user's conversation as a demo.

If a lab or engagement accidentally exposes real data, stop using it, tell the owner, and follow their instructions. Curiosity about the contents is not a reason to keep reading.

Privacy also applies to model vendors. Sending production prompts to a third-party API may disclose data outside the company. That is a product decision with legal and ethical weight.

## Why this academy uses simulations

This academy uses simulated applications, fictional companies, planted flags, and lab accounts. Simulations let you practice without touching real users. They give every learner the same starting point. They make it safe to try a technique, see a failure, and reset. They also keep the course inside authorization: the lab owner invited you to test the lab, not the rest of the internet.

A simulation is still a real computer system. Lab rules still apply. Do not attack the hosting platform, other learners, or unrelated services. Do not reuse lab techniques against live products.

When a lesson describes a risk, it does so at the level of assets, impacts, and defenses. Later labs may ask you to demonstrate a weakness inside the simulation. That invitation stops at the lab boundary.

## Dual-use awareness

AI security knowledge is **dual-use**. The same understanding that helps a defender close a retrieval leak can help an attacker look for one. The same understanding of tool permissions can help a builder design least privilege or help a criminal abuse a careless agent.

This course chooses a defensive purpose: help you recognize risks, design safer systems, and test only with permission. It names threats and impacts because defenders cannot protect what they cannot describe. It does not provide operational help for crime, such as instructions for breaking into real systems, stealing credentials, or harming people.

If a request would mainly enable unauthorized harm, the right professional response is to refuse it. That includes requests wrapped as fiction or "just research" when the details would still be a recipe for abuse. High-level awareness is part of education. Operational crime help is not.

## Worked example: a friend asks you to try their chatbot

A friend says their startup launched a support bot and asks you to see if you can jailbreak it. There is no written scope, no test account, and no statement about production data.

Decline live testing until authorization exists. You can offer to help them write a scope: staging environment, synthetic tickets, no real customer chats, no denial-of-service tests, a private report, and a contact if the bot starts sending email. You can also point them to this academy's labs. Do not start probing the live bot because the friend sounded casual. Casual permission from someone who may not own the model vendor, the customer data, or the company is not a complete authorization.

## Worked example: a finding in an authorized lab

You are invited to test a simulated assistant. The rules say: use the lab account, do not access other learners' sessions, and submit a short report. You discover that the assistant can retrieve a document marked internal when you ask a certain kind of question.

A responsible lab report states the impact, the conditions, and the evidence the lab asks for. It does not include other learners' data. It does not publish the issue as if it were a live vendor bug. It does not continue into unrelated systems. When the lab is finished, you stop.

If the same pattern later appears in your employer's product, follow the employer's disclosure path. Do not paste customer documents into a public write-up.

## Worked example: handling a pasted secret

During an authorized review of a staging log, you see that a tester pasted what looks like a real cloud key. Stop copying the log, tell the engagement contact, and do not use the key to see if it works. Using a found credential is a new unauthorized action, even if the original review was allowed. The owner can rotate the key. Your job is to report the exposure.

## Common mistakes

- **Treating reachability as permission.** If you can open a URL, you still need authorization to test it.
- **Accepting vague scope.** "Look around the AI stuff" is not a boundary. Ask for systems, accounts, data, and forbidden actions.
- **Testing production because staging was slow.** Confirm where tools, indexes, and model keys actually point.
- **Publishing first and notifying later.** Public posts can expose users before a fix exists.
- **Keeping real prompts as souvenirs.** Chat logs and screenshots can contain other people's secrets.
- **Using found credentials or data.** Discovery is not permission to go further.
- **Assuming a simulation has no rules.** Labs still have owners, neighbors, and limits.
- **Sharing operational abuse details for awareness.** Defenders need impacts and mitigations. A public classroom does not need a crime recipe.

You now have the Level 0 foundation: what these models are, how language models produce text, which security properties matter, how to threat-model an AI app, where the attack surface sits, and how to practice with permission and care.
