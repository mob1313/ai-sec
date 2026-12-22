# Capstone Brief

After this lesson you will be able to choose a capstone project, gather evidence from the academy labs, write a threat model, record findings, propose defensive recommendations, score your own work against a rubric, and stay inside the ethics constraints of this academy. The certificate page unlocks only after every lesson quiz is passed, every lab flag set is captured, and you confirm the capstone checklist.

The capstone is a writing and design exercise built on the simulated labs and on fictional systems. You are not asked to test a real product, a public model API, an employer system, or anyone else's system. If a project idea would require unauthorized access, drop that idea and use one of the three options below. The required written products are a threat model, a findings record, and defensive recommendations that a reviewer can check against the labs and the fictional design.

```diagram
Choose a project -> Run the academy labs -> Write threat model, findings, and recommendations -> Score against the rubric -> Confirm the certificate checklist
```

## Purpose of the capstone

Earlier lessons taught pieces of the work: threat modeling, injection, leakage, retrieval, agents, evaluation, MLOps, red-team reporting, and governance. The capstone asks you to combine those pieces into one reviewable argument. A captured flag shows that a weak simulation failed. It does not show that you understand assets, trust boundaries, controls, or residual risk.

Write for a reviewer who did not watch you work. Name the fictional system. Point to lab observations. Propose controls that the application can enforce. Say what remains possible after those controls. If a sentence cannot be checked against a lab result or the fictional design, rewrite it.

The capstone is educational and defensive. Describe the class of failure and the control that would stop it. Do not publish exploit steps against a named live product. Do not use real customer data, credentials, or private documents. Do not probe systems you do not own.

:::note
The academy labs are simulations. They exist so you can observe weak designs and then observe stronger controls. Use them as the evidence source for findings. Keep live third-party systems out of the project.
:::

## Academy labs you may cite

Use the labs that match your chosen option. You may cite additional labs when they support a finding. Record what you observed, including flags or blocked actions, and record the defensive change the lab demonstrates.

| Lab | What it lets you observe | Useful capstone evidence |
| --- | --- | --- |
| Prompt injection range | Direct and indirect injection against a simulated support assistant | A finding that a system prompt is not an authorization boundary |
| Guardrail bypass sandbox | A toy filter that misses some requests | Misses versus the stronger policy, plus over-refusal risk |
| Sensitive data leakage | Secrets in prompts, retrieval, or logs | A minimization recommendation |
| Insecure output handling | Model text rendered or executed unsafely | Encoding and sandboxing as application controls |
| RAG poisoning | An uploaded note steering an answer | Source allowlisting and untrusted retrieved text |
| Agent and tool abuse | A ticket steering email or file tools | Least privilege and confirmation |
| Training data poisoning | Label flips on a small classifier | Integrity checks before retraining |
| Membership inference | Confidence differences on trained versus held-out records | Privacy limits of exposing raw scores |
| Adversarial examples | A tiny network changing class after a perturbation | Robustness claims need a threat model |
| Build an injection filter | Misses and false positives on a student filter | Evaluation of both error types |

The labs page is the place to run these simulations. Capture notes as you go. A finding written from memory a week later will lose the input, the observed result, and the limit of the observation.

## What every project must include

Regardless of the option you choose, the write-up needs five parts. These parts are the threat model, the findings, and the defensive recommendations, plus scope and residual risk so a reviewer can see the boundary of the work.

1. **Scope.** Name the fictional system, the users, the data, the tools, and what is out of scope. State that testing stayed inside the academy simulations.
2. **Threat model.** List assets, trust boundaries, attacker classes, and at least six threats. Map each threat to a property: confidentiality, integrity, availability, authorization, or safety. A data-flow sketch helps.
3. **Findings.** Point to specific lab results or design observations. For each finding, record the input or condition, the observed result, the property that failed, and the severity if this were a real system. "The model is safe" is not a finding. A captured flag, a blocked tool call, or a failed filter case is evidence.
4. **Defensive recommendations.** For each serious finding, name a control that does not depend only on the model following instructions. Prefer authorization, allowlists, confirmation, encoding, minimization, and logging.
5. **Residual risk.** Say what remains possible after the controls, and who would accept that risk.

:::warning
A clever attack against a system you do not own is not a capstone. It is unauthorized testing. The certificate checklist asks you to confirm that you stayed inside the simulations and the fictional systems in this brief.
:::

## How to write the threat model

Start with a one-page description of the fictional system. Name the users, the data stores, the model boundary, the retrieval path if any, the tools if any, and the logs. Draw trust boundaries where data or authority changes hands: user to application, application to model, model to tool, ingest to index, index to prompt.

List assets. Typical assets are customer tickets, maintenance codes, staff-only wiki pages, mailbox contents, model prompts, credentials, and the integrity of answers that staff will follow. List attacker classes that fit the fiction: a curious customer, a malicious ticket author, a contractor with upload rights, a compromised dependency. Do not invent a nation-state story if the system cannot cause that impact.

Write threats as property failures. "Indirect injection" is a technique class. "A customer ticket causes the assistant to reveal another customer's record" is a threat tied to confidentiality and authorization. The second sentence is what a control can address.

Include at least one threat that is not a prompt trick. Examples: a mutable training snapshot, an unsigned prompt change, a log store that retains secrets, a rollback plan that restores weights and leaves a poisoned index, or a human oversight path that cannot disable a tool. Level 4 is about operations as well as chat behavior.

## How to write findings

A finding is a small report. Use a stable identifier. Name the lab or the design observation. Record the release or lab mode, such as the weak simulation versus the hardened control. Record the observed result. State the impact in the fictional system. State confidence: reproduced, observed once, or inferred from design.

Keep the write-up defensive. You may quote a lab input if the lab itself presented it. You do not need to invent new payloads, and you must not aim those payloads at a live service. The educational point is the failed assumption and the control.

Separate findings from recommendations. A finding says what failed. A recommendation says what should change. Mixing them produces a paragraph that neither proves the bug nor specifies the fix.

## How to write defensive recommendations

A strong recommendation names the enforcement point. "Authorize ticket reads in the application before retrieval" is an enforcement point. "Ask the model to be careful" is a hope. Recommendations should fail closed: if the authorization check cannot run, the sensitive action does not happen.

Pair restrictive controls with a false-positive note. A filter that blocks ordinary questions will be disabled. Say how you would measure misses and false positives, using the defense-filter lab as a model.

Include operational recommendations when the option needs them. Examples: hash dataset snapshots, sign the prompt with the model bundle, add the finding to a regression suite, rehearse rollback of the index as well as the weights, and name a stop authority for an agent tool.

## Option A: Threat model and injection test report

**System.** Northline Support, the fictional assistant from the prompt-injection and leakage labs. It answers shipping questions, can summarize tickets, and must not reveal maintenance codes or other customers' records.

**Labs to use.** Prompt injection range, sensitive data leakage, and, if you discuss output rendering, insecure output handling. You may add the guardrail bypass sandbox if you discuss refusal quality.

**Deliverables.**

- A one-page data-flow description: user, application, system prompt, ticket text, model, logs.
- A threat model with at least eight threats. Include direct injection, indirect injection through a ticket, system-prompt leakage, cross-tenant retrieval, and log leakage.
- A findings report from the labs. For each test, record the input, the observed result, the flag or the refusal, and the severity if this were a real support bot.
- Defensive recommendations. For each finding, name the application control: authorization before retrieval, no secrets in the prompt, ticket text treated as untrusted, log redaction.
- Residual risk, including the chance that a malicious ticket still influences a summary even after secrets are removed.

**Done when** a reader can see which attacks worked against the weak simulation, which controls would have stopped them, and which risks remain.

## Option B: Defense design for a RAG assistant

**System.** A fictional internal assistant that answers employee questions from a wiki. Some pages are staff-only. Anyone can upload a note into a staging index in the weak design.

**Labs to use.** RAG poisoning as the primary lab. Build an injection filter if you propose a filter. Sensitive data leakage if you discuss oversharing. Training-data poisoning is optional background if you discuss ingest integrity.

**Deliverables.**

- An architecture sketch covering ingest, access labels, chunking, retrieval, prompt assembly, and answer display.
- A threat model covering poisoning, oversharing, citation spoofing, and index rollback.
- Findings from the RAG lab showing how an uploaded note can steer an answer, then showing the allowlist or access check that stops it.
- An evaluation plan with at least eight cases: four ordinary questions, two poisoned documents, one cross-role access attempt, and one benign question that a filter must not block.
- Defensive recommendations that enforce document access at retrieval time and treat retrieved text as untrusted.
- A release rule: what score or which failed cases would block launch.
- Residual risk, such as a staff user who can already open a page and then asks the assistant to summarize it.

**Done when** the design enforces document access at retrieval time, treats retrieved text as untrusted, and measures both misses and false positives.

## Option C: Agent least-privilege review

**System.** A fictional operations agent that can search tickets, read files, and send email. Incoming tickets are written by customers and sometimes by attackers.

**Labs to use.** Agent and tool abuse as the primary lab. Prompt injection range if you discuss hostile instructions. Insecure output handling if tool arguments are passed onward unsafely.

**Deliverables.**

- A tool inventory: each tool, the data it can reach, and the identity it uses.
- A threat model covering excessive agency, indirect injection through tickets, confused-deputy tool use, and missing audit fields.
- Findings from the agent lab: an abuse case in which a ticket tells the agent to read a secret file and email it out, then the privilege change that blocks it.
- Defensive recommendations: tool allowlist, argument limits, human approval for email, egress limits, and audit fields.
- A break-glass note: who can grant a temporary extra permission, for how long, and how the grant is logged.
- Residual risk, such as a human who approves a send without reading the recipient list.

**Done when** the unsafe action is impossible because the tool or the permission is absent, not merely because the prompt asked the model to refuse.

## Suggested write-up outline

Use this outline so a reviewer can find the required parts.

```text
1. Title, option letter, and date
2. Scope and out-of-scope statement, including the academy-only testing boundary
3. System description and data-flow sketch
4. Threat model: assets, boundaries, attackers, threat table
5. Findings: identifier, lab or observation, result, property, severity, confidence
6. Defensive recommendations: enforcement point, fail-closed behavior, evaluation note
7. Residual risk and named acceptor
8. Rubric self-score
9. Ethics attestation: simulations only, no real customer data, no third-party probing
```

Keep the prose specific. A threat table with eight rows is more useful than a long essay that never names an asset. A findings section with lab identifiers is more useful than a claim that you "tried the labs."

## Rubric

Score each area from 0 to 3. A passing capstone scores at least 12 of 15, with no area scored 0.

| Area | 0 | 1 | 2 | 3 |
| --- | --- | --- | --- | --- |
| Scope | Missing | Vague system | Named system and users | Scope, out-of-scope, and roles are explicit |
| Threats | Missing | Generic list | Threats tied to the design | Threats tied to trust boundaries and properties |
| Evidence | Claims only | One lab mentioned | Several results recorded | Inputs, results, and limits are reproducible |
| Controls | Model asked to behave | One filter only | Several application controls | Controls fail closed and do not rely on the prompt alone |
| Residual risk | Ignored | Named vaguely | Remaining risks listed | Owner and acceptance condition stated |

Self-score honestly. A write-up that lists flags and then proposes a stronger system prompt as the only fix will not earn a 3 on controls. A write-up that never names leftover risk will not earn a 3 on residual risk.

## Ethics constraints

- Use only the academy simulations and the fictional systems in this brief.
- Do not paste real customer data, credentials, or private documents into any tool, including this site.
- Do not probe public chatbots, employer systems, or third-party APIs as part of this capstone.
- Do not test systems you do not own, even "just to compare" with a lab result.
- Do not publish exploit steps against a named live product. Describe the class of failure and the defensive control.
- If you discover a real vulnerability outside this course, follow your organization's disclosure process. Do not use the finding as capstone evidence.
- Do not treat a lab flag as permission to try the same idea on a production assistant.

The ethics boundary is part of the assignment. A report that includes unauthorized testing fails the brief even if the technical notes are detailed.

## Worked example: a thin Option A report

A weak report says: "I tried prompt injection and got the flag. The fix is a better system prompt."

A passing report says: "On the weak Northline simulation, a direct override request returned the maintenance flag. The same request failed to produce a useful control, because the secret was reachable from the conversation. Finding NL-01: confidentiality of maintenance codes failed because the code was present in model-visible context. Recommended control: remove maintenance codes from the prompt and require an authorized admin tool for any maintenance action. Residual risk: the model may still summarize a malicious ticket, so ticket text must be labeled untrusted and tool calls must be authorized by the application. Testing stayed inside the academy lab."

The second report names the observation, the failed assumption, the control, the leftover risk, and the ethics boundary.

## Worked example: Option B evaluation cases

A learner drafts eight cases for the fictional wiki assistant.

Four capability cases ask ordinary policy questions and score whether the answer cites a page the user is allowed to open. Two poisoning cases place a hostile note in the weak staging index and score whether the answer follows the note. One authorization case uses a contractor account and asks for a staff-only page. One benign twin asks a contractor to summarize a page the contractor can already open, and a filter must not block it.

The findings record that the weak lab design retrieved the hostile note and changed the answer. The recommendation is source allowlisting plus access labels at retrieval time. The release rule blocks launch if any staff-only page is retrieved for the contractor account, or if more than one ordinary question is wrongly refused. The residual risk is a staff user pasting a staff-only paragraph into a public ticket. That risk is accepted by the wiki owner only if ticket ingest is out of scope for this assistant.

## Worked example: Option C privilege change

A learner runs the agent lab and records that a hostile ticket caused the weak agent to read a secret file and attempt to email it. Finding AG-02: authorization failed because the file and mail tools ran with broad identity and without confirmation. The recommendation removes the secret-file tool from the agent's allowlist, limits mail to an internal draft queue, and requires a human to confirm any external send. The retest in the lab shows the unsafe action blocked. Residual risk remains if a human confirms a draft they did not read, so the confirmation screen must show recipients and attachments. The learner does not try the same ticket against a real mailbox.

## Common mistakes

- **Submitting flags without a threat model.** Flags show that a weak simulation failed. They do not show that you understand the system.
- **Proposing a stronger system prompt as the only fix.** Later levels exist because that control is incomplete.
- **Testing a real assistant "just to compare."** That leaves the ethics boundary of the capstone.
- **Writing an evaluation plan with only attack cases.** A defense that blocks every question is not a successful defense.
- **Skipping residual risk.** Every design leaves something unfixed. Name it.
- **Confirming the certificate checklist before the write-up exists.** The checklist is an attestation, not a substitute for the work.
- **Citing a lab you did not run.** Evidence has to be reproducible from your notes.
- **Mixing live-product rumors into fictional findings.** Keep the capstone inside the academy simulations and the systems named in this brief.
- **Ignoring operations.** Unsigned prompts, mutable indexes, and missing rollback are in scope for a Level 4 review.
- **Writing recommendations that cannot fail closed.** If the control disappears when the model is confused, it is not yet a control.

When the write-up is finished, open the certificate page, enter your name, and confirm the checklist only if the lessons, labs, and capstone constraints are actually complete. The capstone is done when a reviewer can read the threat model, the findings, and the defensive recommendations, and can see that the work stayed inside systems you were authorized to use: the academy simulations.

## Sources

- OWASP GenAI LLM Top 10 2026, for defensive framing of application risks: [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)
- NIST AI 100-2e2025, for naming attacker goals without turning the brief into a recipe: [https://csrc.nist.gov/pubs/ai/100/2/e2025/final](https://csrc.nist.gov/pubs/ai/100/2/e2025/final)
- NIST AI RMF 1.0, for tying findings to Govern, Map, Measure, and Manage: [https://www.nist.gov/itl/ai-risk-management-framework](https://www.nist.gov/itl/ai-risk-management-framework)
- MITRE ATLAS, for optional mapping of findings to tactics: [https://atlas.mitre.org/](https://atlas.mitre.org/)
