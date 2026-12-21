# Building an AI Red-Team Program

After this lesson you will be able to write a red-team charter and rules of engagement; define severity, intake, and retest; choose metrics that do not reward raw finding counts; and describe how red teams work with product, legal, and incident response, including tabletop exercises.

A red team is an authorized group that tries to make a system fail in the ways a real adversary might, then reports what happened so the organization can reduce risk. For AI systems, that work includes application abuse, data exposure, tool misuse, model and pipeline weaknesses, and safety failures that become security failures when users rely on the output. A program is more than a week of testing before launch. It is a standing capability with scope, permission, evidence, and follow-through.

Without a program, testing becomes informal poking. People try clever prompts, paste screenshots into chat, and leave no record of what was in scope, what was fixed, or what was accepted as residual risk. Attackers do not need that confusion. Defenders do.

```diagram
Charter and authority -> Rules of engagement -> Intake and scoping -> Testing and evidence -> Severity and report -> Fix or accept risk -> Retest -> Program metrics
```

## Write a charter

The charter says why the team exists, who it serves, and what it is allowed to do. A useful charter names the systems in scope, the kinds of harm the organization cares about, and the decisions the team can and cannot make.

Typical authority includes permission to test designated environments, to use approved accounts, and to report findings to named owners. Typical limits include no testing of customer production data without explicit approval, no social engineering of staff unless a separate exercise authorizes it, and no public disclosure without the organization's disclosure policy.

The charter should also say what the team is not. It is not the only owner of AI risk. Product teams still design controls. Platform teams still run MLOps. Legal and privacy teams still interpret obligations. The red team produces evidence and challenges assumptions. It does not silently become the release authority unless leadership assigned that role.

:::note
Authorization is part of the technical work. A test that would be legitimate inside a scoped lab can be unlawful or a policy violation if it touches systems, data, or people outside the written permission. Keep the charter and the current rules of engagement where testers can read them before they start.
:::

## Rules of engagement

Rules of engagement turn the charter into operating constraints for a specific exercise or for ongoing testing.

State the targets: model endpoints, applications, retrieval indexes, agent tools, training pipelines, or vendor APIs. State the environments: isolated lab, staging with synthetic data, or production with tight limits. State allowed techniques at a category level, such as prompt abuse, authorization tests, and configuration review. State forbidden actions, such as destroying data, contacting real customers, or attempting to access another tenant's records beyond a canary designed for the test.

Define stop conditions. If a tester reaches real personal data, a live payment action, or a safety-critical control, the exercise pauses and the incident path starts. Define communication: who is notified before testing, who is on call, and how evidence is stored.

For third-party models, the rules must respect the vendor's terms and any contractual test windows. "The model is public" is not the same as "unlimited load testing is allowed." Availability testing needs explicit permission because it can look like an attack and can harm other customers.

## Severity that matches impact

Severity should follow impact on confidentiality, integrity, availability, safety, and legal exposure, not the cleverness of the prompt.

A practical scale might look like this. Critical: unauthorized access to another tenant's data, or an agent action that moves money or changes production without authorization. High: reliable extraction of secrets or system instructions that enable further abuse, or a safety bypass that produces disallowed assistance with real-world harm potential. Medium: limited leakage, inconsistent authorization, or a guardrail miss that still requires unusual conditions. Low: policy nits, confusing refusals, or issues with little exploitability.

Write examples for your product. A support bot that reveals another customer's ticket is high or critical. The same bot that can be made to speak rudely may be low for security and still important for brand or safety policy. Keep those tracks visible so a rude-output bug does not outrank a data-isolation bug in the queue.

Severity also needs a confidence field. A single unreproduced screenshot is weaker evidence than a harness that fails ten times out of ten on the release candidate.

## Intake and triage

Intake is how work enters the program. Sources include planned launch reviews, bug bounty or vulnerability reports, incident follow-up, research papers, and product requests for a focused test.

Each intake item needs an owner, a scope, a deadline, and a data-handling rule. Testers should know whether they may use production-like data. Reports should land in the same tracker the rest of security uses, with access control. AI findings often contain prompts, retrieved documents, or personal data. Store them as sensitive artifacts.

Triage asks four questions. Is this in scope? Is it a duplicate? What is the likely severity? Does it require an immediate stop-ship or incident declaration? A finding that the live agent can email arbitrary recipients should not wait for the monthly report.

## Reporting that product teams can use

A finding is useful when an engineer can reproduce it and a manager can decide. Include the affected system and version, the property that failed, the preconditions, the observed impact, the evidence location, the recommended control, and the residual risk if the recommendation is declined.

Describe the failure in terms of the broken control. "The agent called `send_email` without a confirmation step after reading an untrusted ticket" is actionable. A long transcript with no statement of impact is not.

Separate facts from speculation. If the tester believes a vendor model change caused the regression, say that it is a hypothesis unless the versions were pinned and compared.

## Retest and closure

Closure requires a retest on the fixed artifact, not a promise that a prompt was edited. The retest uses the original case and at least one nearby variant, because narrow prompt patches often fail on paraphrase. If the fix is an authorization change, the retest should show that the unauthorized tool call is denied even when the model still tries.

Some findings close as accepted risk. Acceptance needs a named owner, a reason, an expiry or review date, and compensating controls. "We will fix it later" is not acceptance.

Regressions belong in the evaluation suite from the previous lesson. The red-team program and the eval program should share identifiers so a reopened bug is visible.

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

Count findings only as a diagnostic, never as the goal. A quarter with fewer findings can be a success if coverage rose and recurrence fell.

## Work with product, legal, and privacy

Product teams know the intended workflow, the user roles, and the launch constraints. Involve them in scoping so tests match real privileges. Invite them to the readout. Ask them to propose fixes, then verify those fixes independently.

Legal and privacy partners help with authorization, vendor terms, data-protection duties, disclosure, and regulatory reporting questions. They are not a ceremonial review at the end. If a test might process personal data, or if a finding might trigger a contractual or statutory notice, bring them in during planning and again at triage.

Keep a shared vocabulary. Red teams speak in attack paths. Product speaks in user stories. Legal speaks in duties and evidence. The report should translate among those languages without watering down the impact.

## Tabletop exercises

A tabletop is a facilitated discussion of a realistic incident, not a live exploit. It tests whether people know the plan.

A useful AI tabletop might start like this: monitoring shows the support agent sending unusual volumes of mail; several messages contain text copied from internal tickets; a customer posts a screenshot. The facilitator asks who declares the incident, who can disable the send tool, who preserves logs, who talks to the vendor, who assesses notification duties, and how the organization will know the rollback worked.

Tabletops reveal missing authority more often than missing cleverness. The on-call engineer may not have permission to disable a tool. The vendor contract may not promise log access. The communications draft may overclaim that "no customer data was involved" before anyone has checked. Fix those gaps before the real event.

Run tabletops after major architecture changes, such as adding tools to an agent, and after significant vendor model swaps.

## Worked example: standing up a first program

A mid-size company has three AI features: a public FAQ bot, an internal RAG assistant, and a pilot agent that drafts CRM notes. Leadership wants "a red team" before a wider agent launch.

The charter scopes the three features, names the security lead as program owner, and states that production testing of the public bot is allowed only with rate limits and synthetic accounts. The rules of engagement forbid accessing real customer tickets except for a canary tenant created for testing. Severity examples define cross-tenant ticket access as critical. Intake uses the existing vulnerability tracker with a restricted project for AI evidence.

The first exercise finds that the RAG assistant can retrieve a canary document from another department when the query is phrased as a summary request. Severity is high. Product adds index-level access control. Retest fails the original query and two paraphrases. The case enters the regression suite. The quarterly metric is not "17 findings." It is "all three features tested, one high finding closed after retest, agent launch blocked until tool confirmation ships."

## Worked example: a tabletop on model rollback

The facilitator presents a scenario in which a vendor model update increases helpfulness and also increases successful injection against the email tool. The team must decide within the exercise whether to roll back, what "rollback" means if the vendor hosts the model, and how to notify support staff. The discussion shows that the contract allows pinning a previous model version, but nobody has rehearsed the pin. The action item is operational, not a new jailbreak test: document the pin procedure, assign an owner, and rehearse it.

## Common mistakes

- **Testing without written authorization.** Informal permission disappears when something goes wrong.
- **Scoping only the chat box.** Agents, indexes, plugins, and training pipelines are part of the system.
- **Ranking findings by novelty.** Impact and exploitability should drive severity.
- **Closing issues on a prompt tweak without retest.** Paraphrases and model swaps reopen narrow fixes.
- **Rewarding raw finding counts.** The incentive becomes volume, not reduced risk.
- **Keeping legal out until disclosure day.** Authorization, privacy, and notice questions start at planning.
- **Using production customer data as convenient test fuel.** Synthetic tenants and canaries exist for this reason.
- **Skipping tabletops because the team already "knows the architecture."** Incidents fail on handoffs, logs, and authority, not only on model behavior.

A red-team program is successful when the organization can find important failures, fix or explicitly accept them, and prove the fix on the next release. The next lesson places that operational work inside governance duties, including a high-level map of the EU AI Act.
