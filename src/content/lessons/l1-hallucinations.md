# Hallucinations as a security problem

A **hallucination** is a fluent model output that is not grounded in fact, in the provided sources, or in the actual state of a system. OWASP **LLM07:2026** calls the broader risk **Misinformation**. In the 2025 list the same risk was LLM09:2025. Hallucination is a major cause. Overreliance is the human or system habit that turns a wrong sentence into an incident.

You do not need an attacker for this failure. The model predicts likely tokens. Likely is not the same as true. When a person or a program treats the completion as authority, safety and security properties break.

## Why models fabricate

A large language model is trained to continue text. It does not look up a guaranteed record unless the application retrieves one and the model actually uses it. Several ordinary situations produce fabrication.

**Gaps in training data.** If the model never saw a reliable answer, it may still produce a confident paragraph, because confident paragraphs were common in training.

**Pressure to be helpful.** Refusing or saying "I do not know" is often less rewarded, in product tuning and in user feedback, than offering a complete answer.

**Compression of patterns.** The model stores statistical regularities, not a table of package names, CVE identifiers, or court cases. When asked for a specific identifier, it may emit a string that looks like the real ones.

**Stale or missing context.** The model's training cutoff may predate a library release. Without retrieval, it fills the gap with an older or invented API.

**Grounding failures.** Even with retrieval, the model may ignore the retrieved passage, mix it with memory, or cite a document that was never retrieved.

**Ambiguous or leading prompts.** A question that assumes a fact can pull the model into completing the assumption. "Summarize the 2024 advisory that banned this library" may produce a summary of an advisory that never existed.

Temperature and sampling change how adventurous the continuation is. They do not install a truth checker. A low-temperature answer can still be wrong. It may simply be wrong in a more consistent way. Asking the same model to confirm its own citation is not verification. It is a second continuation.

:::note
Cite the year with the OWASP label. Misinformation is LLM07:2026. In the 2025 list it was LLM09:2025. The verification habit stays the same either way: open the source before you act.
:::

```diagram
Question -> model predicts likely tokens -> fluent answer
Missing fact -> invented detail -> user treats answer as authority
Invented package name -> developer installs -> supply-chain compromise
Invented command -> operator runs -> unsafe change
Invented citation -> report or ticket -> false decision
```

## From fabrication to security impact

Hallucinations become security issues when they change what someone installs, runs, trusts, patches, or reports.

### Fabricated packages and slopsquatting

Developers ask assistants for a library that solves a narrow problem. The model sometimes invents a package name that sounds plausible: a short verb, a language suffix, and a confident install line.

**Slopsquatting** is the supply-chain attack that follows. An attacker watches for names that models repeatedly invent, registers those names on a public package index, and publishes a malicious package. The next developer who trusts the assistant installs the attacker's code. OWASP's 2026 notes place the false recommendation under Misinformation, the registration of hallucinated names under Supply Chain (LLM04:2026), and the unsafe execution of generated code under Improper Output Handling (LLM10:2026). The labels differ. The habit is one: verify the artifact.

**Fictional example.** A developer at Brightwell Analytics asks a coding assistant how to parse a rare invoice format in Python. The assistant recommends a package that did not exist when the model was trained and shows a three-line snippet. An attacker registered that name after seeing the same hallucination in public chats. The developer installs it on a build agent. The package's setup script reads environment variables and sends them to an unknown host. The root failure was unverified generated advice. The impact was credential exposure on a build system.

The defensive habit is simple and non-negotiable: look the package up on the official index, confirm the publisher, the download history, and the repository, and prefer dependencies the team already approved.

### Unsafe or invented commands

Assistants also invent command-line flags, configuration keys, and "cleanup" procedures.

**Fictional example.** An on-call engineer at Northline Outfitters asks how to free disk space on a logging host. The model suggests a recursive delete under a path that looks like a cache directory. The path is actually a live data volume. The engineer, tired and trusting the confident tone, runs the command. Availability fails because of a hallucinated operations tip.

Even when the command exists, the model may omit a safety flag, target the wrong environment, or combine steps that are unsafe together. Generated shell, SQL, and infrastructure changes need the same review as a junior engineer's patch, plus extra suspicion because the author cannot be asked what they meant.

### Unsafe code

Models write code that compiles and still mishandles security: string-built SQL, disabled TLS checks, broad CORS, secrets in source, or a homemade password hash. The snippet looks finished, so reviewers skip the controls that make it safe.

**Fictional example.** Harbor Clinic asks for a "quick patient lookup endpoint." The assistant returns a handler that concatenates the patient id into a SQL string and logs the full request, including a session token. A developer pastes it into a prototype that later becomes production. The hallucination was not a fake package. It was a fake sense of completeness.

### Fabricated citations and false incident reports

Models invent paper titles, CVE numbers, legal cases, policy clauses, and log lines. In a security workflow that is dangerous because citations are how teams justify action.

**Fictional example.** A Meridian Health analyst asks an assistant to summarize recent ransomware activity affecting clinic VPN appliances and to include sources. The assistant produces two CVE identifiers and a vendor advisory URL. One CVE does not exist. The URL is a plausible path on a real vendor domain that returns 404. The analyst pastes the summary into an incident ticket. The on-call team spends the night hunting a fictional exposure while a real unpatched service waits.

False incident reports also appear when a model is asked to read incomplete logs and tell the story of an attack. If the logs are thin, the model may invent a timeline, a source address, or a malware family. Investigators then chase a story the evidence never supported.

### False policy and customer advice

Customer-facing bots invent refund windows, legal duties, and medical or safety steps. The user may have no easy way to know the sentence is unofficial. If the product presents the bot as company help, the organization owns the harm when someone relies on it.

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
- a disclaimer exists on a help page while the bot itself speaks with authority

A chatbot that only displays text can still cause harm if a human acts. A chatbot that can open tickets, merge code, or run commands can cause harm without a second human glance. That is why hallucination control and excessive-agency control belong together. LLM07:2026 is the false claim. LLM03:2026 is the tool that acts on it.

Probabilistic behavior matters here too. The same question can receive a correct answer in the morning and a fabricated answer in the afternoon. A demo that happened to be right is not a grounding control.

## Verification practices

Use checks that match the claim.

**Packages and dependencies.** Search the official registry. Confirm the name character by character. Check the maintainer, release history, license, and repository. Prefer pinned versions from an internal allowlist. Never install from a command the model wrote without reading it.

**Commands and configuration.** Read every generated command. Identify the host, the path, and the blast radius. Run destructive or production changes in a reviewable change process. Prefer documented vendor procedures over a chat paraphrase.

**Code.** Review for injection, authentication, authorization, cryptography, secret handling, and logging. Run tests and static analysis. Do not merge generated code because it looks standard.

**Citations, CVEs, and policies.** Open the source. Confirm the identifier in the official database. Confirm the quoted sentence exists. If the model cannot point to a retrieved document the application actually fetched, treat the citation as unverified.

**Facts about your own systems.** Ask the system of record: the inventory, the ticket, the handbook, the monitoring tool. A model summary of "our outage" is a draft, not the incident record.

**Product design.** Retrieve from trusted sources, show links, refuse when sources are missing, and keep high-impact actions behind confirmation. Measure how often answers are grounded, not only how often users click thumbs-up.

**Disagreement checks.** If the retrieved policy page and the generated sentence disagree, show the page and escalate. Do not let the model average the two into a smoother wrong answer.

## Worked example: verifying a generated install

A Brightwell developer receives an assistant reply that names a plausible invoice parser, gives an install command, and says it is the standard library for the format.

The developer does not install. They search the official Python package index and find no project, or they find a days-old project with one release, no repository, and a setup script that makes network calls. They search the team's approved dependency list and find nothing. They ask a colleague who owns invoice processing and learn the company already uses a pinned internal parser. The hallucination is caught before the build agent runs untrusted code. The time spent checking is smaller than the time spent rotating every secret the agent could read.

The same developer later asks the assistant to confirm that the package is safe. The assistant says yes. That second answer is discarded. Confirmation from the same generator is not evidence.

## Worked example: a false citation in a ticket

Meridian's analyst receives two CVE identifiers from an assistant. They open the official CVE records. The first identifier does not exist. The second exists but describes a different product. They search the vendor advisory page and find no notice matching the assistant's title. They rewrite the ticket: "Assistant suggested two identifiers; both failed verification. No confirmed advisory. Continue with inventory of actual VPN versions." The on-call team patches the real outdated service instead of hunting a fictional one. The lesson for the next analyst is written into the ticket template: model-suggested identifiers stay in an unverified field until a human opens the source.

## Case study: fake cases in a real court filing

In *Mata v. Avianca, Inc.*, lawyers filed a brief that cited judicial opinions ChatGPT had fabricated, including fake quotations. After the other side and the court questioned the citations, the lawyers continued to stand by them for a time. On 22 June 2023, Judge P. Kevin Castel of the U.S. District Court for the Southern District of New York sanctioned the lawyers and their firm. The opinion states that using a reliable AI tool is not inherently improper, and that attorneys still have a gatekeeping duty to ensure the accuracy of their filings. The sanctions opinion is available from the court: [Mata v. Avianca sanctions order](https://www.ctd.uscourts.gov/sites/default/files/Mata-v.-Avianca.pdf).

This is a security lesson because a fabricated citation changed a professional decision and a court record. The model produced case-shaped text. The humans treated fluency as existence. The failure continued after a warning, which is overreliance in its most expensive form. The defensive habit is the same one a SOC analyst needs: open the source, confirm the identifier, and do not ask the model to vouch for itself.

## Case study: package hallucinations at scale

Spracklen and colleagues studied package hallucinations across code-generating models in [We Have a Package for You! A Comprehensive Analysis of Package Hallucinations by Code Generating LLMs](https://arxiv.org/abs/2406.10279). They generated 576,000 code samples with 16 models in Python and JavaScript. Across the study, 19.7 percent of recommended packages were hallucinations, including 205,474 unique names that did not exist on PyPI or npm. Commercial models hallucinated less often than the open-source models in that evaluation, and the best commercial rate they reported was still not zero. Later write-ups of the same work noted that many invented names were repeated across runs, which is exactly the stability an attacker would want before registering a name.

The paper also tested mitigations such as retrieval and related techniques, which reduced hallucinations without eliminating them. For a beginner, the operational conclusion is stronger than any single percentage: generated package names are untrusted input to your supply chain. An allowlist, a registry lookup, and a pinned version are the controls. A confident install line is not.

A third public case shows customer harm without a fake package. In *Moffatt v. Air Canada*, 2024 BCCRT 149, a chatbot invented a retroactive bereavement-fare process that conflicted with the airline's page. The tribunal held the airline responsible for the chatbot's words. The decision is [here](https://decisions.civilresolutionbc.ca/crt/crtd/en/525448/1/document.do). Hallucination became a customer-facing integrity failure.

## Defensive snippet: allowlist packages and mark unverified citations

```python
APPROVED_PACKAGES = {"requests", "cryptography", "internal-invoice-parser"}

def review_generated_dependency(name, registry_lookup):
    if name not in APPROVED_PACKAGES:
        return {
            "status": "blocked",
            "reason": "package is not on the approved list; verify publisher and history",
        }
    record = registry_lookup(name)
    if record is None:
        return {"status": "blocked", "reason": "package does not exist on the official registry"}
    return {"status": "needs_human_review", "record": record}

def ticket_citation(raw_id, official_lookup):
    record = official_lookup(raw_id)
    if record is None:
        return {"id": raw_id, "state": "unverified", "action": "do_not_escalate"}
    return {"id": raw_id, "state": "verified", "title": record.title}
```

A matching product configuration:

```yaml
assistant:
  require_citations_for_policy_answers: true
  refuse_when_retrieval_empty: true
  show_source_links: true
  auto_install_generated_packages: false
  auto_run_generated_shell: false
```

These settings do not make the model truthful. They keep an unverified completion from installing software, running a command, or becoming the incident record.

## How hallucinations interact with other Level 1 risks

A hallucination can look like a leak if the model invents a plausible customer record. Treat invented personal data as a safety and integrity problem, and still check whether real data was in context. A hallucination can follow a prompt injection if the steered model invents a policy the attacker wanted. A jailbreak can produce harmful instructions that are also factually wrong. Misinformation is the umbrella. The neighboring controls still matter.

When you file a finding, say whether the output was ungrounded, whether a person or tool acted on it, and which verification step was missing. "The model hallucinated" is a start. "The assistant invented a package name, and the build agent installed unverified dependencies" is a finding with an owner.

## Common mistakes

- **Trusting fluent tone.** Confidence is a style of continuation, not evidence.
- **Installing a package because the import line looked familiar.** Check the registry and the publisher first.
- **Running generated shell on production to see if it works.** Read the command and use a change process.
- **Accepting CVE numbers, paper titles, or policy quotes without opening the source.** Fabricated citations are common and costly.
- **Assuming RAG makes hallucination impossible.** Retrieval helps when the right passage is fetched and the model uses it. Both steps can fail.
- **Asking the same model to confirm its citation.** Self-confirmation is not verification.
- **Letting an agent act on an unverified claim.** Tools turn a wrong sentence into a wrong change.
- **Treating hallucination as only a quality issue.** Unsafe code, slopsquatting, and false incident reports are security outcomes.
- **Skipping review because the snippet is short.** Short generated handlers often omit the security controls that make them safe.
- **Hiding sources in the UI.** If users cannot open the policy page, they will trust the paragraph.

Hallucination is a property of next-token prediction under uncertainty. Security practice is to keep that uncertainty visible, to verify artifacts in official sources, and to refuse to let an unchecked completion install software, run commands, or write the incident record.

## Practice path

Pick one generated answer from a coding assistant or a policy bot and verify it end to end. If it names a package, open the registry. If it cites a CVE or a case, open the official record. If it states a company policy, open the handbook. Write down what you checked and what you would have done if you had trusted the first paragraph. The last Level 1 lesson turns that pause into an everyday habit for pasting, reviewing, and choosing tools.
