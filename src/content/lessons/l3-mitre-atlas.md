# MITRE ATLAS

MITRE ATLAS is a living knowledge base of adversary tactics and techniques against AI-enabled systems. The name expands to Adversarial Threat Landscape for Artificial-Intelligence Systems. ATLAS collects tactics, techniques, case studies, and mitigations drawn from public incidents, research, and red-team exercises. Security teams use it to describe AI attacks in a shared vocabulary, the same way many teams already use MITRE ATT&CK for enterprise intrusions.

This lesson teaches what ATLAS is, how it relates to ATT&CK, and how to map a finding to a tactic. It does not ask you to memorize every technique identifier. Identifiers change as the knowledge base grows. The mapping skill lasts longer.

## What ATLAS contains

ATLAS is organized like other MITRE matrices. A tactic is the adversary's goal at a stage of an operation, such as gaining access to a model or causing impact. A technique is a way of pursuing that goal. Some techniques have sub-techniques. Case studies narrate real or realistic operations as sequences of techniques. Mitigations describe defensive measures that reduce the chance or impact of techniques.

The matrix is AI-specific where the attack surface is AI-specific, and it reuses familiar enterprise ideas where the attack is ordinary. Stealing a laptop that holds a checkpoint is still credential and device security. Querying a public inference API to clone a model is an AI-specific path that ATT&CK alone does not name well.

ATLAS is not a compliance checklist and not a complete threat model. It will not tell you which of your assets matter most. It will help you name what an attacker did, compare incidents, and check whether your controls cover the tactics that your architecture actually exposes.

:::note
Treat technique identifiers as lookup keys, not as exam material. When you write a finding, name the tactic, describe the behavior in plain language, and add the identifier only if your reporting template needs it. If the identifier and the behavior ever disagree, the behavior wins.
:::

## Relationship to ATT&CK

ATT&CK describes adversary behavior against enterprise, mobile, and industrial environments. ATLAS was designed to sit beside ATT&CK, not to replace it. Many AI incidents are hybrid. An attacker may phish an engineer, steal cloud credentials, download a model from object storage, and only then run AI-specific attacks. The phishing and credential theft map cleanly to ATT&CK. The later model cloning, adversarial example crafting, or prompt injection map more cleanly to ATLAS.

In practice, teams keep two mappings or a combined narrative. The enterprise steps explain how the attacker reached the AI system. The ATLAS steps explain what the attacker did to the model, the data, or the agent once AI access existed. A report that uses only ATT&CK often hides the model-access and attack-staging work. A report that uses only ATLAS often hides the ordinary intrusion that made the AI attack possible.

ATLAS tactic names have evolved. Earlier materials often said "ML Model Access" and "ML Attack Staging." Later releases commonly say "AI Model Access" and "AI Attack Staging," and some 2026 materials use "AI Attack Adaptation" for the staging idea. Learn the goal of the tactic. When you read an older report, translate the old name to the current matrix rather than treating the rename as a new concept.

## Tactics you should be able to use

You do not need every tactic on day one. You do need to recognize the ones that appear in most AI findings. The list below uses the curriculum names and notes current aliases where they matter.

**Reconnaissance.** The adversary gathers information about the victim's AI capabilities: papers, job posts, public model cards, client-side code, exposed notebooks, or documentation that names the model family and the tools an agent can call.

**Resource Development.** The adversary obtains or builds capabilities for later use: datasets, proxy models, attack tooling, poisoned public artifacts, or infrastructure for query collection.

**Initial Access.** The adversary gets a first foothold in the target environment or product. For AI systems this can be a public-facing application, a supply-chain compromise of a model or dataset, or injection of content that a model will later consume.

**ML Model Access** (often **AI Model Access** in current ATLAS). The adversary obtains some level of access to the model itself: inference API access, full model access, access through an AI-enabled product, or physical access to the environment where data are collected. This tactic is central to ATLAS because many later techniques require queries or weights.

**Execution.** The adversary runs attacker-controlled behavior. In AI systems this includes prompt injection that causes the model or agent to follow hostile instructions, and ordinary code execution on the host.

**Persistence.** The adversary maintains a foothold. Examples include a poisoned fine-tune that survives redeploys, a backdoor trigger, a malicious plugin, or poisoned retrieval content that remains in an index.

**Defense Evasion.** The adversary avoids detection or policy enforcement: obfuscated prompts, jailbreaks that bypass a filter, or adversarial inputs that fool a detector.

**Discovery.** The adversary learns about the deployed system from the inside: model family, system prompt fragments, tool lists, retrieval sources, or refusal rules.

**Collection.** The adversary gathers data of interest: model outputs, retrieved documents, conversation logs, or artifacts useful for later extraction.

**ML Attack Staging** (often **AI Attack Staging** or **AI Attack Adaptation**). The adversary prepares the attack artifact: crafts adversarial data, builds a proxy model, verifies that a trigger or prompt works, or otherwise turns knowledge and access into an attack-ready input.

**Exfiltration.** The adversary removes data or model capability from the environment: training-data extraction, model extraction through the inference API, or leakage of a system prompt.

**Impact.** The adversary causes the harm that motivated the operation: integrity loss, denial of service, fraud, reputational harm, or theft of intellectual property.

Current ATLAS matrices also include familiar enterprise tactics such as Privilege Escalation, Credential Access, Lateral Movement, and Command and Control. Use them when the finding is about those goals. Do not force every AI bug into an AI-branded tactic if the real goal was credential theft.

```diagram
Typical hybrid path (illustrative, not a required order)

Reconnaissance --> Resource Development --> Initial Access
                                              |
                                              v
                                      ML / AI Model Access
                                              |
                    +-------------------------+-------------------------+
                    v                         v                         v
               Discovery                 Execution                 Collection
                    |                         |                         |
                    v                         v                         v
            ML Attack Staging           Defense Evasion            Exfiltration
                    |                         |                         |
                    +-------------------------+-------------------------+
                                              |
                                              v
                                          Impact

Persistence can appear whenever the attacker needs the foothold, poison, or trigger to survive.
Map the finding to the goal of the step, then look up a technique if you need a catalog key.
```

## How to map a finding to a tactic

Start from the adversary's goal in that step, not from the tool they used. Ask: what was the attacker trying to achieve at this moment?

1. Write the finding in one sentence of behavior: "The tester used 20,000 label queries to train a substitute classifier."
2. Ask what that step accomplished. Here the accomplishment is taking model capability out of the service, so the tactic is Exfiltration. The earlier ability to call the API was ML Model Access. Building the substitute may also involve ML Attack Staging.
3. Check whether an earlier enterprise step enabled this one, such as theft of an API key. Map that step with ATT&CK or with the matching ATLAS enterprise tactic.
4. Only then look up a technique identifier if your tracker requires one. Read the technique description and confirm it matches the behavior.
5. Record mitigations that would have broken the step: rate limits, output rounding, authentication, or monitoring.

One finding can span several tactics. That is normal. Split the narrative into steps. A prompt-injection case might be Initial Access through a public form, Execution through the injected instruction, Defense Evasion if the payload was obfuscated, and Impact if a tool then exported data.

:::warning
Do not map a finding to a tactic because a keyword matched. "The model was accessed" is not automatically ML Model Access if the real event was an engineer using an approved console. Mapping describes adversary intent and behavior in an attack, not ordinary administration.
:::

## Worked examples

### Worked example 1: public chatbot leaks a canary

A tester with a normal user account coaxes a support bot into emitting a canary that was present only in another customer's retrieved document. Mapping by steps: the tester already had product access, so Initial Access may be as simple as creating an account. Discovery covers probing for retrieval behavior. Collection covers gathering the leaked text. Exfiltration covers the canary leaving the tenant boundary. Impact is confidentiality loss. The technique lookup can wait until the narrative is stable. The engineering fix is tenant isolation in retrieval, which breaks the collection and exfiltration steps even if the model remains willing to repeat context.

### Worked example 2: substitute model for later evasion

An attacker queries a fraud API, trains a local clone, searches the clone for transactions the clone accepts, and submits those transactions to the real API. Resource Development covers building the query capability. ML Model Access covers the inference API. ML Attack Staging covers training and verifying the clone. Defense Evasion or Impact covers the later fraudulent submissions, depending on whether you emphasize bypassing the detector or the financial harm. ATT&CK may also apply if the queries used stolen customer credentials. The ATLAS mapping makes the model-cloning step visible to the fraud-model owners.

### Worked example 3: poisoned public dataset

A team fine-tunes on a public corpus. Months later, a rare phrase causes the model to skip a safety refusal. Reconnaissance and Resource Development may describe how the attacker prepared the poisoned public artifact. Initial Access, in the supply-chain sense, occurs when the victim training pipeline consumes the corpus. Persistence describes the sleeper remaining in the deployed weights. Execution occurs when the trigger is presented. The mitigation conversation then centers on provenance, hashes, and trigger tests, which is more useful than arguing about a single technique number.

## Common mistakes

- Memorizing technique identifiers and forgetting the tactic goals.
- Using only ATT&CK for an AI incident, which hides model access, staging, and extraction.
- Using only ATLAS for a hybrid intrusion, which hides phishing, credential theft, and host compromise.
- Mapping ordinary admin activity as adversary behavior.
- Treating an old tactic name as a different concept after a rename from ML to AI wording.
- Assigning one tactic to a multi-step incident and losing the sequence.
- Copying a technique name from a keyword search without reading its description.
- Letting the matrix replace a local threat model and asset inventory.

ATLAS is a shared language for AI adversary behavior. Learn the tactics well enough to map a finding to a goal. Use ATT&CK for the enterprise steps that often come first. Look up technique identifiers when you need a catalog key, and always check that the description matches the behavior you observed.
