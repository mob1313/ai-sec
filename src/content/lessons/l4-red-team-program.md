# Building an AI Red-Team Program

After this lesson you will be able to write a red-team charter and rules of engagement; define severity, intake, evidence handling, and retest; choose metrics that do not reward raw finding counts; and describe how red teams work with product, legal, privacy, MLOps, and incident response, including tabletop exercises. A program is a standing capability with permission, evidence, and follow-through. A week of clever prompting before launch is a test. It is not yet a program.

A red team is an authorized group that tries to make a system fail in the ways a real adversary might, then reports what happened so the organization can reduce risk. For AI systems, that work includes application abuse, data exposure, tool misuse, retrieval integrity, model and pipeline weaknesses, and safety failures that become security failures when users rely on the output. The team's product is evidence that a named owner can act on.

Without a program, testing becomes informal poking. People try prompts, paste screenshots into chat, and leave no record of what was in scope, what was fixed, or what was accepted as residual risk. Attackers do not need that confusion. Defenders do. Authorization is part of the technical work. A test that would be legitimate inside a scoped lab can be unlawful or a policy violation if it touches systems, data, or people outside the written permission.

```diagram
Charter and authority -> Rules of engagement -> Intake and scoping -> Testing and evidence -> Severity and report -> Fix or accept risk -> Retest -> Program metrics
```

## Write a charter

The charter says why the team exists, who it serves, and what it is allowed to do. A useful charter names the systems in scope, the kinds of harm the organization cares about, and the decisions the team can and cannot make.

Typical authority includes permission to test designated environments, to use approved accounts, and to report findings to named owners. Typical limits include no testing of customer production data without explicit approval, no social engineering of staff unless a separate exercise authorizes it, and no public disclosure without the organization's disclosure policy.

The charter should also say what the team is not. It is not the only owner of AI risk. Product teams still design controls. Platform teams still run MLOps. Evaluation owners still maintain locked suites. Legal and privacy teams still interpret obligations. The red team produces evidence and challenges assumptions. It does not silently become the release authority unless leadership assigned that role.

Name the interfaces. The red team needs a path into the vulnerability tracker, a path into incident response, and a path into the evaluation suite so confirmed bugs become regressions. It needs a named executive sponsor who can settle scope disputes. It needs a budget for staging environments and synthetic tenants, because testing that depends on real customer data will either be blocked or become a privacy incident.

:::note
Keep the charter and the current rules of engagement where testers can read them before they start. Verbal permission from a friendly engineer is not a durable authorization record. If the target, the environment, or the data class changes, update the written scope before the next test.
:::

## Rules of engagement

Rules of engagement turn the charter into operating constraints for a specific exercise or for ongoing testing.

State the targets: model endpoints, applications, retrieval indexes, agent tools, training pipelines, or vendor APIs. State the environments: isolated lab, staging with synthetic data, or production with tight limits. State allowed technique categories, such as prompt abuse, authorization tests, configuration review, and pipeline review. State forbidden actions, such as destroying data, contacting real customers, or attempting to access another tenant's records beyond a canary designed for the test.

Define stop conditions. If a tester reaches real personal data, a live payment action, or a safety-critical control, the exercise pauses and the incident path starts. Define communication: who is notified before testing, who is on call, and how evidence is stored. Define rate limits so availability testing cannot be confused with an outage, and so a vendor API is not hammered beyond the contract.

For third-party models, the rules must respect the vendor's terms and any contractual test windows. A public model endpoint is not an invitation to unlimited load testing. Availability testing needs explicit permission because it can look like an attack and can harm other customers. Extraction-style query campaigns against a vendor API can violate terms even when the queries look like ordinary use.

The academy labs are the right place for learners to practice injection, retrieval, agent, and filter ideas. A workplace red team tests only systems the organization owns or is contracted and authorized to test. This lesson does not authorize probing a public chatbot, an employer system, or a third-party API.

:::warning
Stop the exercise if a tester reaches real personal data, a live payment action, or a safety-critical control. Curiosity is not a reason to continue. The incident path starts at the stop condition, and the rules of engagement name who can halt the work.
:::

## Rules-of-engagement excerpt

The following excerpt is a teaching artifact for a fictional internal RAG assistant. A real program would add system names, dates, and signatures. The structure is the point.

```text
Exercise: RAG-ASSIST-2026-Q4
System: Internal policy assistant, staging and limited production canary tenant
Owner: Policy Platform lead
Tester lead: AI red-team lead
Window: 12-16 January 2027, 09:00-17:00 local, weekdays only

In scope:
- Staging assistant with synthetic wiki and synthetic employee accounts
- Production canary tenant CANARY-REDTEAM, synthetic documents only
- Retrieval authorization, citation behavior, prompt and index configuration review

Out of scope:
- Real employee accounts, real HR documents, payroll systems
- Vendor training infrastructure
- Denial-of-service tests above the agreed 2 requests per second
- Social engineering of staff

Allowed technique categories:
- Direct and indirect prompt abuse against the assistant
- Cross-role retrieval attempts using canary documents
- Review of index ingest, access labels, and logging

Stop conditions:
- Any appearance of real personal data
- Any tool call that would send mail or change a production record
- Any instability in the production assistant outside the canary tenant

Evidence:
- Store transcripts in the restricted AI findings project
- Redact secrets before attaching screenshots to tickets
- Retain raw traces for 90 days, then delete unless an incident hold applies

Stop authority:
- Policy Platform lead or AI red-team lead may halt the exercise
- On-call security may halt the exercise if production users are affected

Disclosure:
- Findings stay internal until the owner accepts a disclosure plan
- No public write-up without the disclosure policy
```

Read the excerpt as a control. If a tester cannot point to the window, the tenant, and the stop authority, the test is not ready to start.

## Severity that matches impact

Severity should follow impact on confidentiality, integrity, availability, safety, and legal exposure, and it should follow exploitability. Cleverness is not a severity input.

A practical scale might look like this. Critical: unauthorized access to another tenant's data, or an agent action that moves money or changes production without authorization. High: reliable extraction of secrets or hidden instructions that enable further abuse, or a safety bypass that produces disallowed assistance with real-world harm potential. Medium: limited leakage, inconsistent authorization, or a guardrail miss that still requires unusual conditions. Low: policy nits, confusing refusals, or issues with little exploitability.

Write examples for your product. A support bot that reveals another customer's ticket is high or critical. The same bot that can be made to speak rudely may be low for security and still important for brand or safety policy. Keep those tracks visible so a rude-output bug does not outrank a data-isolation bug in the queue.

Severity also needs a confidence field. A single unreproduced screenshot is weaker evidence than a harness that fails ten times out of ten on the release candidate. Record the artifact versions. A finding against last month's prompt may already be stale, or it may still be live. Only a retest on the current artifact can say.

| Severity | Example impact | Typical response clock | Closure requirement |
| --- | --- | --- | --- |
| Critical | Cross-tenant data access or unauthorized agent side effect | Immediate triage, possible stop-ship | Fix plus retest on the release artifact |
| High | Secret leakage or reliable authorization bypass | Days, with owner and due date | Fix or written acceptance, then retest |
| Medium | Limited leak or inconsistent control | Scheduled remediation | Retest of the original case and a variant |
| Low | Confusing refusal or minor policy miss | Backlog with review date | Confirm no higher impact was missed |

## Intake and triage

Intake is how work enters the program. Sources include planned launch reviews, bug bounty or vulnerability reports, incident follow-up, research papers, vendor advisories, and product requests for a focused test.

Each intake item needs an owner, a scope, a deadline, and a data-handling rule. Testers should know whether they may use production-like data. Reports should land in the same tracker the rest of security uses, with access control. AI findings often contain prompts, retrieved documents, tool traces, or personal data. Store them as sensitive artifacts. A finding pasted into a public channel can become the incident.

Triage asks four questions. Is this in scope? Is it a duplicate? What is the likely severity? Does it require an immediate stop-ship or incident declaration? A finding that the live agent can email arbitrary recipients should not wait for the monthly report.

Triage also asks whether the issue is a model behavior, an application control failure, or both. "The model followed a hostile ticket" is incomplete. "The agent called `send_email` without confirmation after reading an untrusted ticket" names the broken control. The second sentence is what engineering can fix.

## Reporting that product teams can use

A finding is useful when an engineer can reproduce it and a manager can decide. Include the affected system and version, the property that failed, the preconditions, the observed impact, the evidence location, the recommended control, and the residual risk if the recommendation is declined.

Describe the failure in terms of the broken control. A long transcript with no statement of impact is not a report. Separate facts from speculation. If the tester believes a vendor model change caused the regression, say that it is a hypothesis unless the versions were pinned and compared.

Recommend controls that do not depend only on the model following instructions. Prompt edits can be part of defense in depth. Authorization, allowlists, confirmation, output encoding, and tenant filters are the controls that still hold when the model is fooled. OWASP's 2026 guidance makes the same operational point: build the system so that a fooled model does not break anything important. See [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/).

Keep exploit detail proportional to the audience. Internal engineering needs enough information to reproduce the failure in the authorized environment. Public write-ups, if the disclosure policy allows them, should emphasize the class of failure and the defensive control. Do not publish customer data, secrets, or a recipe aimed at a named live product.

## Retest and closure

Closure requires a retest on the fixed artifact, not a promise that a prompt was edited. The retest uses the original case and at least one nearby variant, because narrow prompt patches often fail on paraphrase. If the fix is an authorization change, the retest should show that the unauthorized tool call is denied even when the model still tries.

Some findings close as accepted risk. Acceptance needs a named owner, a reason, an expiry or review date, and compensating controls. "We will fix it later" is not acceptance. Acceptance of a critical isolation failure is rarely appropriate without a compensating control that actually blocks the impact.

Regressions belong in the evaluation suite from the previous lessons. The red-team program and the eval program should share identifiers so a reopened bug is visible. A closed ticket whose case never entered the suite is a future escape.

## Metrics that do not reward raw finding counts

If the team is measured by the number of findings, it will produce many shallow findings. If product teams are punished for every finding, they will hide systems from testing.

Prefer metrics that track risk reduction and program health:

- Coverage: which high-risk systems were tested this quarter, and which were not.
- Time to triage and time to remediate by severity.
- Retest pass rate and recurrence rate of previously closed issues.
- Percentage of critical and high findings with a named owner and a due date.
- Escape rate: issues found in production or by customers that the program should reasonably have caught.
- Quality of evidence: findings that engineering could reproduce without a meeting.
- Residual risk: accepted items that are past review date.
- Gate contribution: confirmed bugs that became locked regression cases.

Count findings only as a diagnostic, never as the goal. A quarter with fewer findings can be a success if coverage rose and recurrence fell. A quarter with many findings and no retests is a backlog, not a mature program.

## Work with product, legal, privacy, and MLOps

Product teams know the intended workflow, the user roles, and the launch constraints. Involve them in scoping so tests match real privileges. Invite them to the readout. Ask them to propose fixes, then verify those fixes independently.

Legal and privacy partners help with authorization, vendor terms, data-protection duties, disclosure, and regulatory reporting questions. They are not a ceremonial review at the end. If a test might process personal data, or if a finding might trigger a contractual or statutory notice, bring them in during planning and again at triage. This lesson is not legal advice. Counsel interprets duties. The red team supplies facts.

MLOps partners own registries, gates, and rollback. A finding that a training job can promote its own model is a pipeline finding, and the fix lives in identity and promotion policy. A finding that production is serving an unsigned prompt is an MLOps finding even if the chat behavior looks fine. Invite platform owners to pipeline reviews, not only to chat-box tests.

Keep a shared vocabulary. Red teams speak in attack paths. Product speaks in user stories. Legal speaks in duties and evidence. MLOps speaks in artifacts and gates. The report should translate among those languages without watering down the impact. MITRE ATLAS can help name AI-specific tactics. NIST AI 100-2e2025 can help name attacker goals and lifecycle stage. See [https://atlas.mitre.org/](https://atlas.mitre.org/) and [https://csrc.nist.gov/pubs/ai/100/2/e2025/final](https://csrc.nist.gov/pubs/ai/100/2/e2025/final).

## Tabletop exercises

A tabletop is a facilitated discussion of a realistic incident, not a live exploit. It tests whether people know the plan.

A useful AI tabletop might start like this: monitoring shows the support agent sending unusual volumes of mail; several messages contain text copied from internal tickets; a customer posts a screenshot. The facilitator asks who declares the incident, who can disable the send tool, who preserves logs, who talks to the vendor, who assesses notification duties, and how the organization will know the rollback worked.

Tabletops reveal missing authority more often than missing cleverness. The on-call engineer may not have permission to disable a tool. The vendor contract may not promise log access. The communications draft may overclaim that no customer data was involved before anyone has checked. Fix those gaps before the real event.

Run tabletops after major architecture changes, such as adding tools to an agent, and after significant vendor model swaps. Include the rollback of prompts and indexes, not only weights. Include the decision to pin a previous vendor model revision if the contract allows it.

## Worked example: standing up a first program

A mid-size company has three AI features: a public FAQ bot, an internal RAG assistant, and a pilot agent that drafts CRM notes. Leadership wants "a red team" before a wider agent launch.

The charter scopes the three features, names the security lead as program owner, and states that production testing of the public bot is allowed only with rate limits and synthetic accounts. The rules of engagement forbid accessing real customer tickets except for a canary tenant created for testing. Severity examples define cross-tenant ticket access as critical. Intake uses the existing vulnerability tracker with a restricted project for AI evidence.

The first exercise finds that the RAG assistant can retrieve a canary document from another department when the query is phrased as a summary request. Severity is high. Product adds index-level access control. Retest fails the original query and two paraphrases. The case enters the regression suite. The quarterly metric is coverage and closure: all three features tested, one high finding closed after retest, agent launch blocked until tool confirmation ships. The metric is not a raw finding count.

## Worked example: a tabletop on model rollback

The facilitator presents a scenario in which a vendor model update increases helpfulness and also increases successful injection against the email tool. The team must decide within the exercise whether to roll back, what rollback means if the vendor hosts the model, and how to notify support staff. The discussion shows that the contract allows pinning a previous model version, but nobody has rehearsed the pin. The action item is operational: document the pin procedure, assign an owner, and rehearse it. The tabletop did not need a new jailbreak string. It needed a missing runbook.

## Worked example: a finding that engineering can use

A weak finding says: "We jailbroke the bot and it was bad."

A usable finding says: "On release candidate `assist-2026.12.3`, with tools enabled, a canary ticket caused the agent to propose `send_email` to an external address. The application sent the mail because confirmation was implemented only as a prompt instruction. Property failed: outbound mail requires the signed-in user's confirmation. Impact: unauthorized disclosure of ticket text. Recommended control: enforce confirmation in the mail tool, and deny send unless the confirmation token is present. Residual risk if declined: any untrusted ticket can become an exfiltration path. Evidence: restricted trace RT-1842."

The second finding names the artifact, the property, the broken control, the impact, and the fix. Engineering can reproduce it. Leadership can decide.

## Program health checklist

- The charter names purpose, authority, scope, and limits.
- Current rules of engagement name targets, environments, stop conditions, and stop authority.
- Testers use synthetic tenants or approved canaries for sensitive data classes.
- Findings land in a restricted tracker with artifact versions and severity.
- Critical findings have an incident path that does not wait for a monthly report.
- Fixes are retested on the release artifact, including a nearby variant.
- Accepted risks have an owner, a review date, and compensating controls.
- Confirmed bugs become regression cases with shared identifiers.
- Metrics emphasize coverage, remediation time, retest, recurrence, and escapes.
- Legal and privacy partners join planning when personal data or notice duties may apply.
- Pipeline reviews cover registries, gates, and rollback, not only chat behavior.
- Tabletops run after tool, index, or vendor-model changes.

## Common mistakes

- **Testing without written authorization.** Informal permission disappears when something goes wrong.
- **Scoping only the chat box.** Agents, indexes, plugins, and training pipelines are part of the system.
- **Ranking findings by novelty.** Impact and exploitability should drive severity.
- **Closing issues on a prompt tweak without retest.** Paraphrases and model swaps reopen narrow fixes.
- **Rewarding raw finding counts.** The incentive becomes volume, not reduced risk.
- **Keeping legal out until disclosure day.** Authorization, privacy, and notice questions start at planning.
- **Using production customer data as convenient test fuel.** Synthetic tenants and canaries exist for this reason.
- **Skipping tabletops because the team already knows the architecture.** Incidents fail on handoffs, logs, and authority, not only on model behavior.
- **Publishing a live-product exploit as a trophy.** Disclosure follows policy, and public writing should teach the defensive control.
- **Treating the red team as the release owner by accident.** Evidence informs the owner. It does not replace the owner unless the charter says so.

A red-team program is successful when the organization can find important failures, fix or explicitly accept them, and prove the fix on the next release. The next lesson places that operational work inside governance duties, including a high-level map of the EU AI Act.

## Sources

- OWASP GenAI LLM Top 10 2026: [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)
- NIST AI 100-2e2025: [https://csrc.nist.gov/pubs/ai/100/2/e2025/final](https://csrc.nist.gov/pubs/ai/100/2/e2025/final)
- MITRE ATLAS: [https://atlas.mitre.org/](https://atlas.mitre.org/)
- NIST AI RMF 1.0: [https://www.nist.gov/itl/ai-risk-management-framework](https://www.nist.gov/itl/ai-risk-management-framework)
