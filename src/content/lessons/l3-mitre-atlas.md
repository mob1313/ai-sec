# MITRE ATLAS

MITRE ATLAS is a living knowledge base of adversary tactics and techniques involving AI systems. The name expands to Adversarial Threat Landscape for Artificial-Intelligence Systems. ATLAS collects tactics, techniques, case studies, and mitigations drawn from public incidents, research, and red-team exercises. Security teams use it to describe AI attacks in a shared vocabulary, the same way many teams already use MITRE ATT&CK for enterprise intrusions.

This lesson teaches what ATLAS is, how it relates to ATT&CK, how later 2026 data releases renamed tactics, and how to map a finding to a tactic. It does not ask you to memorize every technique identifier. Identifiers change as the knowledge base grows. The mapping skill lasts longer.

ATLAS is based on empirical evidence from real-world attacks and on realistic demonstrations from AI red teams and security groups. It covers attacks against AI-enabled systems, abuse or manipulation of AI capabilities, and harmful autonomous behavior materially enabled by AI. That scope is wider than "the model was fooled." A coding agent that is steered into running a command is in scope. A public model hub that distributes a poisoned checkpoint is in scope. Ordinary phishing that never touches an AI component is usually an ATT&CK story first.

## What ATLAS contains

ATLAS is organized like other MITRE matrices. A tactic is the adversary's goal at a stage of an operation, such as gaining access to a model or causing impact. A technique is a way of pursuing that goal. Some techniques have sub-techniques. Case studies narrate real or realistic operations as sequences of techniques. Mitigations describe defensive measures that reduce the chance or impact of techniques.

The matrix is AI-specific where the attack surface is AI-specific, and it reuses familiar enterprise ideas where the attack is ordinary. Stealing a laptop that holds a checkpoint is still credential and device security. Querying a public inference API to clone a model is an AI-specific path that ATT&CK alone does not name well.

ATLAS data version 2026.08, dated 31 August 2026, contains 1 matrix, 16 tactics, 114 techniques, 83 sub-techniques, 39 mitigations, and 72 case studies. Those counts later changed. ATLAS data version 2026.11, dated 27 November 2026, contains 16 tactics, 137 techniques, 98 sub-techniques, 44 mitigations, and 85 case studies. ATLAS data version 2026.12, dated 23 December 2026, contains 1 matrix, 17 tactics, 141 techniques, 99 sub-techniques, 44 mitigations, and 85 case studies. Cite the release when you cite a count or an identifier. A report that says "ATLAS" without a version will age badly.

ATLAS is not a compliance checklist and not a complete threat model. It will not tell you which of your assets matter most. It will help you name what an attacker did, compare incidents, and check whether your controls cover the tactics that your architecture actually exposes.

:::note
Treat technique identifiers as lookup keys, not as exam material. When you write a finding, name the tactic, describe the behavior in plain language, and add the identifier only if your reporting template needs it. If the identifier and the behavior ever disagree, the behavior wins. Always pair an identifier with a release version.
:::

## Relationship to ATT&CK

ATT&CK describes adversary behavior against enterprise, mobile, and industrial environments. ATLAS was designed to sit beside ATT&CK, not to replace it. Many AI incidents are hybrid. An attacker may phish an engineer, steal cloud credentials, download a model from object storage, and only then run AI-specific attacks. The phishing and credential theft map cleanly to ATT&CK. The later model cloning, adversarial-example crafting, or prompt injection map more cleanly to ATLAS.

In practice, teams keep two mappings or a combined narrative. The enterprise steps explain how the attacker reached the AI system. The ATLAS steps explain what the attacker did to the model, the data, or the agent once AI access existed. A report that uses only ATT&CK often hides the model-access and attack-adaptation work. A report that uses only ATLAS often hides the ordinary intrusion that made the AI attack possible.

Fifteen of the 17 ATLAS tactics in data version 2026.12 are adapted from ATT&CK and carry a reference to the corresponding ATT&CK tactic. Two tactics are specific to AI: AI Model Access (`AML.TA0000`) and AI Attack Adaptation (`AML.TA0001`). Those two names are the ones most often missing from an ATT&CK-only report.

ATLAS tactic names have evolved. Earlier materials often said "ML Model Access" and "ML Attack Staging." Later releases said "AI Model Access" and "AI Attack Staging." In ATLAS data version 2026.08, published 31 August 2026, MITRE renamed tactic `AML.TA0001` from "AI Attack Staging" to "AI Attack Adaptation." The identifier did not change. The new name covers adapting capabilities, methods, knowledge, or objectives into attack-ready outputs for a target or for current operational conditions. Adaptation may occur before initial access and repeatedly while an operation is underway. Learn the goal of the tactic. When you read an older report, translate "AI Attack Staging" or "ML Attack Staging" to the current name rather than treating the rename as a new concept.

In ATLAS data version 2026.12, published 23 December 2026, MITRE renamed tactic `AML.TA0007` from "Defense Evasion" to "Stealth" and added tactic `AML.TA0016`, Defense Impairment. The Stealth identifier did not change. Stealth covers concealing activity or making it appear legitimate without directly impairing defensive systems. Defense Impairment covers weakening or disrupting security controls, monitoring, or defensive response. Several techniques, including LLM Jailbreak, moved from the former Defense Evasion tactic to Defense Impairment. An older report that says "Defense Evasion" for `AML.TA0007` is describing the tactic now named Stealth. A jailbreak that disables a safeguard is a Defense Impairment mapping in 2026.12, not a reason to invent a new identifier for Stealth.

As of 30 December 2026, the latest ATLAS data release in the public changelog is 2026.12. The curriculum facts to preserve are the renames: same identifier, new tactic name. If your tracker still says "AI Attack Staging," update the display name and keep `AML.TA0001`. If it still says "Defense Evasion," update the display name and keep `AML.TA0007`. Check the current release before you quote a technique count.

## Tactics in the 2026.12 matrix

You do not need every technique on day one. You do need to recognize the 17 tactics and the two AI-specific ones. Matrix column order is not the same as identifier order. Identifiers are stable keys. Columns follow a typical operation from reconnaissance toward impact.

| Identifier | Tactic | Adversary goal in one line |
| --- | --- | --- |
| AML.TA0002 | Reconnaissance | Gather information about the victim's AI capabilities and exposure |
| AML.TA0003 | Resource Development | Obtain or build reusable capabilities for later use |
| AML.TA0001 | AI Attack Adaptation | Turn capability and target knowledge into attack-ready outputs |
| AML.TA0004 | Initial Access | Gain a first foothold in the target environment or product |
| AML.TA0000 | AI Model Access | Obtain some level of access to the model itself |
| AML.TA0005 | Execution | Run attacker-controlled code or instructions |
| AML.TA0006 | Persistence | Maintain a foothold, poison, or trigger |
| AML.TA0012 | Privilege Escalation | Gain higher permissions |
| AML.TA0007 | Stealth | Conceal activity or make it appear legitimate |
| AML.TA0016 | Defense Impairment | Weaken or disrupt security controls, monitoring, or response |
| AML.TA0013 | Credential Access | Steal credentials or secrets |
| AML.TA0008 | Discovery | Learn about the deployed system from the inside |
| AML.TA0015 | Lateral Movement | Move through the environment |
| AML.TA0009 | Collection | Gather data of interest |
| AML.TA0014 | Command and Control | Communicate with compromised systems |
| AML.TA0010 | Exfiltration | Remove data or model capability |
| AML.TA0011 | Impact | Cause the harm that motivated the operation |

**Reconnaissance.** The adversary gathers information about the victim's AI capabilities: papers, job posts, public model cards, client-side code, exposed notebooks, or documentation that names the model family and the tools an agent can call. Gathering which documents a retrieval system indexes is reconnaissance when it happens from the outside.

**Resource Development.** The adversary obtains or builds capabilities for later use: datasets, proxy models, attack tooling, poisoned public artifacts, AI agent tools, or infrastructure for query collection. Resource Development creates reusable capability. AI Attack Adaptation applies that capability to a target.

**AI Attack Adaptation (`AML.TA0001`).** The adversary transforms reusable capabilities, general methods, target knowledge, high-level objectives, and operational observations into target-specific attack-ready outputs. Outputs may include proxy or manipulated models, adversarial data, crafted prompts or retrieval content, deepfakes, generated malicious commands, or tasking for an autonomous agent. This is the tactic formerly called AI Attack Staging. The identifier remains `AML.TA0001`.

**Initial Access.** The adversary gets a first foothold. For AI systems this can be a public-facing application, a supply-chain compromise of a model or dataset, prompt infiltration through a public application, or an exposed AI service.

**AI Model Access (`AML.TA0000`).** The adversary obtains some level of access to the model: inference API access, full model access, access through an AI-enabled product, or access to the physical environment where data are collected. This tactic is central because many later techniques require queries or weights. The level of access decides which later attacks are realistic.

**Execution.** The adversary runs attacker-controlled behavior. In AI systems this includes prompt injection that causes the model or agent to follow hostile instructions, agent tool invocation, and ordinary code execution on the host. Loading a malicious model file can also be execution if the file format runs code.

**Persistence.** The adversary maintains a foothold. Examples include a poisoned fine-tune that survives redeploys, a backdoor trigger, RAG poisoning that remains in an index, poisoned agent memory, or a malicious plugin.

**Privilege Escalation, Credential Access, Lateral Movement, and Command and Control.** Use these when the finding is about those goals. An agent that is steered into using a more powerful token is privilege escalation. An agent that fetches a cloud metadata credential is credential access. Do not force every AI bug into an AI-branded tactic if the real goal was credential theft.

**Stealth.** The adversary conceals activity or makes it appear legitimate: obfuscated prompts, content hidden in ordinary inputs, or records that make earlier actions harder to reconstruct. In releases before 2026.12 this tactic was named Defense Evasion.

**Defense Impairment.** The adversary weakens or disrupts security controls, monitoring, or defensive response. In ATLAS data v2026.12, LLM Jailbreak sits here because the goal is to suppress a safeguard, not only to hide the attempt.

**Discovery.** The adversary learns about the deployed system from the inside: model family, system prompt fragments, tool lists, retrieval sources, or refusal rules.

**Collection.** The adversary gathers data of interest: model outputs, retrieved documents, conversation logs, or artifacts useful for later extraction.

**Exfiltration.** The adversary removes data or model capability from the environment: training-data extraction, model extraction through the inference API, or leakage of a system prompt.

**Impact.** The adversary causes the harm that motivated the operation: integrity loss, denial of service, fraud, reputational harm, destruction of data, or theft of intellectual property.

```diagram
Typical hybrid path (illustrative, not a required order)

Reconnaissance --> Resource Development --> AI Attack Adaptation
                                              |
                                              v
                                      Initial Access
                                              |
                                              v
                                      AI Model Access
                                              |
                    +-------------------------+-------------------------+
                    v                         v                         v
               Discovery                 Execution                 Collection
                    |                         |                         |
                    v                         v                         v
         AI Attack Adaptation           Stealth                    Exfiltration
                    |                         |                         |
                    +-------------------------+-------------------------+
                                              |
                                              v
                                          Impact

Persistence can appear whenever the attacker needs the foothold, poison, or trigger to survive.
AI Attack Adaptation can also occur before Initial Access and can repeat during the operation.
Map the finding to the goal of the step, then look up a technique if you need a catalog key.
```

## How to map a finding to a tactic

Start from the adversary's goal in that step, not from the tool they used. Ask: what was the attacker trying to achieve at this moment?

1. Write the finding in one sentence of behavior: "The tester used 20,000 label queries to train a substitute classifier."
2. Ask what that step accomplished. Here the accomplishment is taking model capability out of the service, so the tactic is Exfiltration. The earlier ability to call the API was AI Model Access. Building and verifying the substitute is AI Attack Adaptation.
3. Check whether an earlier enterprise step enabled this one, such as theft of an API key. Map that step with ATT&CK or with the matching ATLAS enterprise tactic.
4. Only then look up a technique identifier if your tracker requires one. Read the technique description and confirm it matches the behavior. Record the ATLAS release.
5. Record mitigations that would have broken the step: rate limits, output rounding, authentication, tenant filters, or monitoring.

One finding can span several tactics. That is normal. Split the narrative into steps. A prompt-injection case might be Initial Access through a public form, Execution through the injected instruction, Stealth if the payload was obfuscated, Defense Impairment if a jailbreak disabled a safeguard, and Impact if a tool then exported data.

Distinguish Resource Development from AI Attack Adaptation. Downloading a public model to practice on is resource development. Using that model to craft an input aimed at a specific victim classifier is adaptation. The same artifact can appear in both tactics at different moments. Map the moment.

Distinguish AI Model Access from Discovery. Calling a public API is model access. Using that access to learn the hidden tool list is discovery. The access is the foothold. The learned fact is the discovery result.

:::warning
Do not map a finding to a tactic because a keyword matched. "The model was accessed" is not automatically AI Model Access if the real event was an engineer using an approved console. Mapping describes adversary intent and behavior in an attack, not ordinary administration.
:::

## Mitigations and defensive use

ATLAS mitigations are catalog entries, not a complete control set. Use them as a cross-check after you already have a local threat model. Typical mitigation themes include limiting public release of model information, controlling access to models and artifacts, validating inputs and outputs, sandboxing tool execution, logging AI telemetry, red-teaming, and verifying supply-chain artifacts.

A defensive mapping exercise starts from your architecture, not from the matrix. List the AI assets: training stores, checkpoints, inference APIs, retrieval indexes, agent tools, and evaluation dumps. For each asset, ask which tactics an attacker could pursue if that asset were exposed. Then mark existing controls. The gaps are the Measure and Manage work. Copying the entire matrix into a spreadsheet and coloring every row green is theater.

Case studies are useful because they show sequences. Read a case study as a chain of goals, not as a bag of technique names. Ask which step your controls would have broken. If none of your controls touch AI Model Access or AI Attack Adaptation, a query-based extraction or a proxy-model evasion may be invisible in your current detection plan.

## Mapping worksheet pseudocode

The following worksheet is for a defender writing a finding. It produces a step list, not an attack procedure.

```
inputs:
  finding narrative
  ATLAS release, for example 2026.12
  local asset list and control list

steps = split_into_adversary_steps(finding narrative)
mapped = []
for step in steps:
    goal = describe_goal_in_plain_language(step)
    tactic = choose_tactic_by_goal(goal)          # not by keyword
    if tracker_requires_id:
        technique = lookup_technique(tactic, step, release)
        confirm description matches behavior
    enterprise = map_ATT&CK_if_ordinary_intrusion(step)
    controls = controls_that_would_break(step)
    mapped.append({step, goal, tactic, technique, enterprise, controls})

report:
  ATLAS release
  step table
  tactics covered and tactics not applicable
  control gaps
  residual risk
```

If two analysts disagree on a tactic, they should rewrite the goal sentence until the disagreement is about facts, not about synonyms. "The attacker prepared a proxy" and "the attacker stole the model" are different goals. The first is adaptation or resource development, depending on whether a victim was already chosen. The second is exfiltration or artifact theft.

## Worked examples

### Worked example 1: public chatbot leaks a canary

A tester with a normal user account coaxes a support bot into emitting a canary that was present only in another customer's retrieved document. Mapping by steps: the tester already had product access, so Initial Access may be as simple as creating an account. Discovery covers probing for retrieval behavior. Collection covers gathering the leaked text. Exfiltration covers the canary leaving the tenant boundary. Impact is confidentiality loss. The technique lookup can wait until the narrative is stable. The engineering fix is tenant isolation in retrieval, which breaks the collection and exfiltration steps even if the model remains willing to repeat context. Record the ATLAS release you used, for example 2026.12, if you attach identifiers.

### Worked example 2: substitute model for later evasion

An attacker queries a fraud API, trains a local clone, searches the clone for transactions the clone accepts, and submits those transactions to the real API. Resource Development covers building the query capability. AI Model Access covers the inference API. AI Attack Adaptation (`AML.TA0001`) covers training and verifying the clone and crafting the later inputs. Defense Impairment, Stealth, or Impact covers the later fraudulent submissions, depending on whether you emphasize disabling a detector, concealing the attempt, or the financial harm. ATT&CK may also apply if the queries used stolen customer credentials. The ATLAS mapping makes the model-cloning step visible to the fraud-model owners. An older report that says "AI Attack Staging" for the clone-building step is describing the same tactic under the pre-2026.08 name.

### Worked example 3: poisoned public dataset

A team fine-tunes on a public corpus. Months later, a rare phrase causes the model to skip a safety refusal. Reconnaissance and Resource Development may describe how the attacker prepared the poisoned public artifact. Initial Access, in the supply-chain sense, occurs when the victim training pipeline consumes the corpus. Persistence describes the sleeper remaining in the deployed weights. Execution occurs when the trigger is presented. The mitigation conversation then centers on provenance, hashes, and trigger tests, which is more useful than arguing about a single technique number.

### Worked example 4: renaming without remapping the identifier

A detection backlog still labels proxy-model construction as "AI Attack Staging / AML.TA0001." After the 2026.08 release, the team updates the display name to "AI Attack Adaptation" and leaves the identifier unchanged. Dashboards that keyed on the identifier continue to work. Dashboards that keyed on the old English name break until they are updated. The lesson for reporting is to store the identifier and the release, and to treat the English name as a label that can change.

## Common mistakes

- Memorizing technique identifiers and forgetting the tactic goals.
- Using only ATT&CK for an AI incident, which hides model access, adaptation, and extraction.
- Using only ATLAS for a hybrid intrusion, which hides phishing, credential theft, and host compromise.
- Mapping ordinary admin activity as adversary behavior.
- Treating the 2026.08 or 2026.12 renames as new tactics, or changing `AML.TA0001` or `AML.TA0007` because the English name changed.
- Mapping a 2026.12 jailbreak to Stealth only because an older matrix filed LLM Jailbreak under Defense Evasion.
- Assigning one tactic to a multi-step incident and losing the sequence.
- Copying a technique name from a keyword search without reading its description.
- Citing a technique count or identifier without an ATLAS release.
- Letting the matrix replace a local threat model and asset inventory.
- Confusing Resource Development with AI Attack Adaptation.

## What to remember when you evaluate

ATLAS is a shared language for adversary behavior involving AI. Learn the 17 tactics in data version 2026.12 well enough to map a finding to a goal. Use ATT&CK for the enterprise steps that often come first. Remember that ATLAS data v2026.08 renamed `AML.TA0001` from AI Attack Staging to AI Attack Adaptation, and that v2026.12 renamed `AML.TA0007` from Defense Evasion to Stealth and added Defense Impairment. The identifiers did not change. Look up technique identifiers when you need a catalog key, cite the release, and always check that the description matches the behavior you observed. A good mapping supports defense planning. A keyword match does not.

## Sources

- MITRE ATLAS. [https://atlas.mitre.org/](https://atlas.mitre.org/)
- ATLAS data changelog. [https://github.com/mitre-atlas/atlas-data/blob/main/CHANGELOG.md](https://github.com/mitre-atlas/atlas-data/blob/main/CHANGELOG.md)
