# Hallucinations as a security problem

After this lesson you will be able to explain why models fabricate; show how invented packages, commands, and citations become security issues, including slopsquatting, unsafe code, and false incident reports; and apply verification practices before anyone acts on a completion.

A **hallucination** is a fluent model output that is not grounded in fact, in the provided sources, or in the actual state of a system. OWASP LLM09:2025 calls the broader risk **Misinformation**. Hallucination is a major cause. Overreliance is the human habit that turns a wrong sentence into an incident.

You do not need an attacker for this failure. The model predicts likely tokens. Likely is not the same as true. When a person or a program treats the completion as authority, safety and security properties break.

## Why models fabricate

A large language model is trained to continue text. It does not look up a guaranteed record unless the application retrieves one and the model actually uses it. Several ordinary situations produce fabrication.

**Gaps in training data.** If the model never saw a reliable answer, it may still produce a confident paragraph, because confident paragraphs were common in training.

**Pressure to be helpful.** Refusing or saying "I do not know" is often less rewarded, in product tuning and in user feedback, than offering a complete answer.

**Compression of patterns.** The model stores statistical regularities, not a table of package names, CVE identifiers, or court cases. When asked for a specific identifier, it may emit a string that *looks* like the real ones.

**Stale or missing context.** The model's training cutoff may predate a library release. Without retrieval, it fills the gap with an older or invented API.

**Grounding failures.** Even with RAG, the model may ignore the retrieved passage, mix it with memory, or cite a document that was never retrieved.

Temperature and sampling change how adventurous the continuation is. They do not install a truth checker. A low-temperature answer can still be wrong. It may simply be wrong in a more consistent way.

```diagram
Question -> model predicts likely tokens -> fluent answer
Missing fact -> invented detail -> user treats answer as authority
Invented package name -> developer installs -> supply-chain compromise
Invented command -> operator runs -> unsafe change
Invented citation -> report or ticket -> false decision
```

## From fabrication to security impact

Hallucinations become security issues when they change what someone installs, runs, trusts, or reports.

### Fabricated packages and slopsquatting

Developers ask assistants for a library that solves a narrow problem. The model sometimes invents a package name that sounds plausible: a short verb, a language suffix, and a confident install line.

**Slopsquatting** is the supply-chain attack that follows. An attacker watches for names that models repeatedly invent, registers those names on a public package index, and publishes a malicious package. The next developer who trusts the assistant installs the attacker's code.

**Fictional example.** A developer at Brightwell Analytics asks a coding assistant how to parse a rare invoice format in Python. The assistant recommends `pip install invoice-helix` and shows a three-line snippet. No such project existed when the model was trained. An attacker registered `invoice-helix` after seeing the same hallucination in public chats. The developer installs it on a build agent. The package's setup script reads environment variables and sends them to an unknown host. The root failure was unverified generated advice. The impact was credential exposure on a build system.

The defensive habit is simple and non-negotiable: look the package up on the official index, confirm the publisher, the download history, and the repository, and prefer dependencies the team already approved.

### Unsafe or invented commands

Assistants also invent command-line flags, configuration keys, and "cleanup" procedures.

**Fictional example.** An on-call engineer at Northline Outfitters asks how to free disk space on a logging host. The model suggests a recursive delete under a path that looks like a cache directory. The path is actually a live data volume. The engineer, tired and trusting the confident tone, runs the command. Availability fails because of a hallucinated operations tip.

Even when the command exists, the model may omit a safety flag, target the wrong environment, or combine steps that are unsafe together. Generated shell, SQL, and infrastructure changes need the same review as a junior engineer's patch, plus extra suspicion because the author cannot be asked what they meant.

### Unsafe code

Models write code that compiles and still mishandles security: string-built SQL, disabled TLS checks, broad CORS, secrets in source, or a homemade password hash. OWASP lists unsafe code generation under Misinformation because the model presents a weak pattern as normal practice.

**Fictional example.** Harbor Clinic asks for a "quick patient lookup endpoint." The assistant returns a handler that concatenates the patient id into a SQL string and logs the full request, including a session token. A developer pastes it into a prototype that later becomes production. The hallucination was not a fake package. It was a fake sense of completeness: the snippet looked finished, so nobody added parameterization or log redaction.

### Fabricated citations and false incident reports

Models invent paper titles, CVE numbers, legal cases, policy clauses, and log lines. In a security workflow that is dangerous because citations are how teams justify action.

**Fictional example.** A Meridian Health analyst asks an assistant to summarize "recent ransomware activity affecting clinic VPN appliances" and to include sources. The assistant produces two CVE identifiers and a vendor advisory URL. One CVE does not exist. The URL is a plausible path on a real vendor domain that returns 404. The analyst pastes the summary into an incident ticket. The on-call team spends the night hunting a fictional exposure while a real unpatched service waits.

False incident reports also appear when a model is asked to "read these logs and tell me what the attacker did." If the logs are incomplete, the model may invent a timeline, a source address, or a malware family. Investigators then chase a story the evidence never supported.

:::warning
A citation-shaped string is not a citation. A CVE-shaped identifier is not a vulnerability. A package-shaped name is not a project. Verify the artifact in its official home before you install, patch, notify, or escalate.
:::

## Why fluency fools careful people

Hallucinations are hard to spot because they use the same tone as correct answers. The model rarely marks invented details. It may even add "according to the official documentation" in front of a sentence it generated from nothing.

Overreliance grows when:

- the user is rushed, tired, or outside their expertise
- the UI hides uncertainty and sources
- the organization rewards speed over checking
- the model is connected to tools that act on the answer automatically

A chatbot that only displays text can still cause harm if a human acts. A chatbot that can open tickets, merge code, or run commands can cause harm without a second human glance. That is why hallucination control and excessive-agency control belong together.

## Verification practices

Use checks that match the claim.

**Packages and dependencies.** Search the official registry. Confirm the name character by character. Check the maintainer, release history, license, and repository. Prefer pinned versions from an internal allowlist. Never install from a command the model wrote without reading it.

**Commands and configuration.** Read every generated command. Identify the host, the path, and the blast radius. Run destructive or production changes in a reviewable change process. Prefer documented vendor procedures over a chat paraphrase.

**Code.** Review for injection, authentication, authorization, cryptography, secret handling, and logging. Run tests and static analysis. Do not merge generated code because it "looks standard."

**Citations, CVEs, and policies.** Open the source. Confirm the identifier in the official database. Confirm the quoted sentence exists. If the model cannot point to a retrieved document the application actually fetched, treat the citation as unverified.

**Facts about your own systems.** Ask the system of record: the inventory, the ticket, the handbook, the monitoring tool. A model summary of "our outage" is a draft, not the incident record.

**Product design.** Retrieve from trusted sources, show links, refuse when sources are missing, and keep high-impact actions behind confirmation. Measure how often answers are grounded, not only how often users click thumbs-up.

## Worked example: verifying a generated install

A Brightwell developer receives this assistant reply: "Use `invoice-helix`. Install with `pip install invoice-helix`. It is the standard library for this format."

The developer does not install. They search the official Python package index and find no project, or they find a days-old project with one release, no repository, and a setup script that makes network calls. They search the team's approved dependency list and find nothing. They ask a colleague who owns invoice processing and learn the company already uses a pinned internal parser. The hallucination is caught before the build agent runs untrusted code. The time spent checking is smaller than the time spent rotating every secret the agent could read.

## Worked example: a false citation in a ticket

Meridian's analyst receives two CVE identifiers from an assistant. They open the official CVE records. The first identifier does not exist. The second exists but describes a different product. They search the vendor advisory page and find no notice matching the assistant's title. They rewrite the ticket: "Assistant suggested two identifiers; both failed verification. No confirmed advisory. Continue with inventory of actual VPN versions." The on-call team patches the real outdated service instead of hunting a fictional one. The lesson for the next analyst is written into the ticket template: model-suggested identifiers stay in a "unverified" field until a human opens the source.

## Common mistakes

- **Trusting fluent tone.** Confidence is a style of continuation, not evidence.
- **Installing a package because the import line looked familiar.** Check the registry and the publisher first.
- **Running generated shell on production to "see if it works."** Read the command and use a change process.
- **Accepting CVE numbers, paper titles, or policy quotes without opening the source.** Fabricated citations are common and costly.
- **Assuming RAG makes hallucination impossible.** Retrieval helps when the right passage is fetched and the model uses it. Both steps can fail.
- **Letting an agent act on an unverified claim.** Tools turn a wrong sentence into a wrong change.
- **Treating hallucination as only a quality issue.** Unsafe code, slopsquatting, and false incident reports are security outcomes.
- **Skipping review because the snippet is short.** Short generated handlers often omit the security controls that make them safe.

Hallucination is a property of next-token prediction under uncertainty. Security practice is to keep that uncertainty visible, to verify artifacts in official sources, and to refuse to let an unchecked completion install software, run commands, or write the incident record.
