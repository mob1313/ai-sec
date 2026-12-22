# NIST AI Risk Management Framework

The NIST AI Risk Management Framework, usually called the AI RMF, is a voluntary framework for managing risks of AI systems across their lifecycle. Version 1.0, published in January 2023 as NIST AI 100-1, organizes that work into four functions: Govern, Map, Measure, and Manage. It also names characteristics of trustworthy AI. Security teams use the framework to connect model behavior, application controls, and organizational decisions without pretending that a single benchmark score is a risk assessment.

This lesson explains the four functions, the 72 subcategories of AI RMF 1.0, the trustworthy-AI characteristics, and a practical way for a security team to use them. It is a working introduction, not a substitute for the NIST publication itself.

AI RMF 1.0 remains the final framework. On 9 December 2026 NIST released the initial public draft SI RMF 2.0 (NIST SP 2400-101.ipd), with comments due 8 February 2027. The draft is available from NIST: [https://doi.org/10.6028/NIST.SP.2400-101.ipd](https://doi.org/10.6028/NIST.SP.2400-101.ipd). The draft keeps four functions and 72 subcategories and is described as backward-compatible. Do not treat the draft as final. Until NIST publishes a final successor, cite AI RMF 1.0 as the current final text and treat the draft as proposed guidance.

## Why a security team needs a risk framework

AI failures are socio-technical. A model can be accurate on a benchmark and still leak data, accept a prompt injection, or deny service to a group of users. Application bugs can turn a mediocre model into a serious incident. Organizational gaps can ship a system that nobody is allowed to stop.

The AI RMF gives a structure for those conversations. It asks who is accountable, what the system is for, how risks will be measured, and what actions follow from the measurements. It is voluntary and non-prescriptive: it does not certify a product. That is a feature for security work. You still have to choose controls that match your threat model. The framework keeps those choices attached to context, evidence, and ownership.

NIST also publishes profiles that apply the AI RMF to particular technologies. The Generative AI Profile, NIST AI 600-1 (July 2024), is the profile to use when the system under review generates text, images, audio, or code. The four functions stay the same. A profile adds suggested actions. It does not replace Map, Measure, or a local threat model.

NIST AI 100-2, the adversarial machine-learning taxonomy, is a companion vocabulary for attacks and mitigations. Use AI 100-2 to name the technical threat. Use the AI RMF to decide who owns the risk, how it will be measured, and what happens next.

:::note
AI RMF 1.0 (January 2023) is the final framework. The 9 December 2026 document is an initial public draft of SI RMF 2.0, NIST SP 2400-101.ipd. NIST describes the draft as backward-compatible with existing crosswalks, with the same four functions and 72 subcategories. Comments are due 8 February 2027. NIST's draft materials use "super intelligence" for the successor document. The 1.0 publication is still the AI RMF. Do not cite the draft as if it were final, and do not rewrite a 1.0 control mapping solely because a draft sentence changed.
:::

## Govern, Map, Measure, Manage

**Govern** is the cross-cutting function. It covers culture, policies, roles, accountability, workforce skills, and oversight. For a security team, Govern answers: who can accept residual AI risk, who can halt a deployment, how incidents are escalated, and how third-party models are approved. Without Govern, Map and Measure produce reports that nobody is required to act on.

**Map** establishes context. What is the system supposed to do? Who uses it, and who is affected even if they never type a prompt? What data, models, tools, and vendors are in the lifecycle? What laws, contracts, and threat actors apply? Map is where a security team writes the threat model, the data-flow diagram, and the list of abuse cases. A good Map output can support a go or no-go decision before more money is spent on Measure.

**Measure** analyzes and tracks risk with quantitative, qualitative, or mixed methods. For security this includes red-team results, extraction and membership tests, robustness evaluations, access-control tests, logging coverage, and incident metrics. Measure also tracks uncertainty. A test that never presented a trigger, a tenant boundary, or an adaptive attacker has a narrow meaning. Independent review helps, because the team that built the system is a poor sole judge of its residual risk.

**Manage** prioritizes and acts. Options include mitigation, transfer, avoidance, or acceptance. Security work in Manage includes shipping controls, reducing tool privileges, adding monitoring, restricting a feature, or taking a system out of use. Manage also covers response and recovery: credential rotation after a training-data leak, rollback of a poisoned checkpoint, and communication to affected users.

The functions are iterative. A Manage action changes the system, which requires a new Map of the changed context and a new Measure of the residual risk. Govern decides whether that loop is mandatory before release. NIST notes that, once governance is in place, many users start with Map and then Measure or Manage, and that the functions may be applied in any order that adds value. The security requirement is not a rigid waterfall. The security requirement is that a release decision can point to all four.

```diagram
                 GOVERN
        policies, roles, stop-authority
                     |
                     v
   MAP  ---->  MEASURE  ---->  MANAGE
 context,     tests, metrics,   mitigate, accept,
 threat model  uncertainty      transfer, avoid
                     ^               |
                     |               |
                     +----- remeasure after change

Trustworthy characteristics cut across all four functions.
A security finding is incomplete if it never reaches Manage.
AI RMF 1.0 remains the final text while SI RMF 2.0 is a draft.
```

## Categories and the 72 subcategories

AI RMF 1.0 divides the four functions into categories and subcategories. Categories are the mid-level outcomes. Subcategories are the specific practices. Version 1.0 has 19 categories and 72 subcategories. You do not need to memorize every subcategory identifier. You do need to know that the Core is more than four slogans, and that a security program can map its existing artifacts onto those practices.

| Function | Categories in AI RMF 1.0 | What a security team usually attaches |
| --- | --- | --- |
| Govern | GOVERN 1 through GOVERN 6 | Policies, owners, stop authority, third-party approval, incident escalation |
| Map | MAP 1 through MAP 5 | Purpose, users, affected people, lifecycle, threat model, abuse cases |
| Measure | MEASURE 1 through MEASURE 4 | Test plans, metrics, independent review, tracking of known risks |
| Manage | MANAGE 1 through MANAGE 4 | Treatment decisions, residual risk, third-party risk, response and recovery |

GOVERN 1 asks for policies, processes, and procedures. GOVERN 2 asks for accountability structures. Later Govern categories cover workforce, culture, stakeholder engagement, and third-party risk. MAP 1 establishes context. MAP 2 categorizes the system. MAP 3 records capabilities, intended use, and benefits and costs. MAP 4 maps risks and benefits of components, including third-party software and data. MAP 5 maps impacts to individuals, groups, communities, organizations, and society.

MEASURE 1 asks for appropriate methods and metrics. MEASURE 2 asks for evaluation of trustworthy characteristics. MEASURE 3 asks for mechanisms to track identified risks over time. MEASURE 4 asks for feedback about the efficacy of measurement itself. That last category is easy to skip and important for security: if your red team never finds application bugs because the scope excluded tools, the measurement process is the defect.

MANAGE 1 prioritizes risks based on assessments. MANAGE 2 plans treatments. MANAGE 3 manages third-party risks. MANAGE 4 covers response, recovery, and communication. A finding that is emailed and forgotten has not reached Manage.

The draft SI RMF 2.0 keeps four functions and 72 subcategories and is described as backward-compatible. That is a statement about the draft, not a license to treat draft wording as the current Core. If a subcategory sentence in the draft differs from 1.0, the final 1.0 text still governs current citations. Watch the comment process through 8 February 2027. After a final successor exists, update mappings deliberately.

## Trustworthy AI characteristics

AI RMF 1.0 lists seven characteristics that trustworthy systems often need. They must be balanced. Improving one can stress another. Security teams should know all seven, because a control that helps security can harm privacy or explainability if nobody names the tradeoff.

**Valid and reliable.** The system does what it is supposed to do, consistently, under the conditions of use. Validity is about the right thing being measured or decided. Reliability is about consistent performance under stated conditions. For security, reliability includes stable authorization behavior and evaluations that still hold after a model upgrade.

**Safe.** The system does not endanger life, health, property, or the environment under defined conditions. Safety evals, human override, and fail-closed behavior live here. A security bug that causes an unsafe physical action is both a security and a safety failure.

**Secure and resilient.** The system can withstand adverse events, including attacks, and can recover. This is the characteristic most familiar to security teams: confidentiality, integrity, availability, adversarial robustness, supply-chain integrity, and incident response. Resilience includes graceful degradation. A model that fails open to an unauthenticated tool is not resilient.

**Accountable and transparent.** People can see who is responsible, what the system did, and how decisions about the system were made. Audit logs, model cards, incident disclosure, and named owners belong here. Transparency to operators is not the same as publishing every weight or every system prompt to every user.

**Explainable and interpretable.** Operators and affected people can understand why a consequential output occurred, at a level that supports challenge and debugging. Explainability helps incident response. It is not a substitute for access control. A clear explanation of a leaked document does not repair the leak.

**Privacy-enhanced.** The system limits observation, inference, and leakage of personal data. Training-data extraction, membership inference, prompt logs, and retrieval oversharing are privacy and security issues at once. NIST points readers to the NIST Privacy Framework for privacy engineering detail.

**Fair, with harmful bias managed.** The system avoids unjustified differential treatment. Security tests should include abuse cases that appear only for some user groups, and monitoring should not create new unfair burdens. A fraud model that is easy to evade for one merchant class is both a fairness issue and an integrity issue.

The draft SI RMF 2.0 discusses trustworthiness characteristics in its own wording. Because that document is an initial public draft, this lesson continues to teach the seven characteristics of AI RMF 1.0. If a later final publication changes the list, update the lesson then.

:::note
NIST treats trustworthiness as a spectrum and as a property that can fail at the weakest characteristic. A system that is accurate and well documented but easy to inject is not trustworthy. A system that is locked down but unaccountable after an incident is also incomplete.
:::

## How a security team uses the functions

Start with Govern artifacts you can actually use: an AI system inventory, a named owner, a third-party model approval path, and a stop-ship rule for unresolved high-severity findings. If those do not exist, write them down as Govern gaps. Technical testing without a decision owner produces orphan findings.

In Map, draw the lifecycle, not only the inference API. Include data collection, labeling, training or fine-tuning, evaluation, deployment, retrieval indexes, tools, logging, and retirement. Attach a threat model: adversary classes, assets, and abuse cases. Mark where the system can affect people who are not users, such as people whose documents are retrieved or whose transactions are scored. Name the public function of any model API, because extraction and privacy risk live at that interface.

In Measure, build a test plan that covers the trustworthy characteristics that matter for this system. For a customer-support agent, Measure might include tenant-isolation tests, tool-authorization tests, canary leakage tests, refusal and jailbreak evaluations, log completeness, and recovery drills. Record the build id, the query budget, and the limits of each test. A Measure result without a stated limit will be over-read as a guarantee. Include independent review for high-impact systems. MEASURE 4 asks whether the measurement process itself is working: stale test sets, missing adaptive attacks, and untested model upgrades are measurement failures.

In Manage, turn findings into actions with owners and dates. Prefer controls that code can enforce: allowlists, sandboxing, least privilege, and tenant filters. Track residual risk explicitly if a finding is accepted. After the change, Measure again. Close the loop in Govern by reporting residual risk to the person who can accept it.

Third-party models need all four functions. Govern approves the vendor. Map records what the vendor model can see and which tools your wrapper adds. Measure tests your application, not only the vendor's safety card. Manage includes contract terms, pinning of model identifiers, and a plan for silent vendor updates.

:::warning
A dashboard of Measure scores is not risk management. If Map never named the assets, Govern never named an owner, and Manage never changed the system, the organization has a testing hobby, not an AI RMF practice. Citing the December 2026 draft as if it were the final framework is a documentation error, not a maturity upgrade.
:::

## Security review worksheet

The following worksheet turns a release review into AI RMF evidence. It is a documentation procedure, not a certification.

```
inputs:
  system name, build id, model id
  lifecycle diagram
  threat model and abuse cases
  test reports with limits

Govern:
  owner, stop authority, third-party approval, incident path
Map:
  purpose, users, affected non-users, assets, vendors, abuse cases
Measure:
  tests run, budgets, adaptive or static, independent review, known gaps
Manage:
  open findings, treatments, accepted residual risk, retest dates

release rule:
  block if Govern has no stop authority
  block if Map omitted a high-impact asset or tenant boundary
  block if Measure never tested a high-severity abuse case
  block if Manage has an open high-severity finding with no owner
  otherwise record residual risk and the accepting role
```

Use the worksheet after model upgrades, vendor changes, new tools, and new data sources. A Map from last quarter does not describe a system that just gained a write-capable agent tool.

## Worked examples

### Worked example 1: mapping a retrieval assistant

A team plans an assistant that answers employee questions from an internal wiki. Map records the wiki as a sensitive asset, employees as users, and contractors as a second user class with narrower access. The threat model includes a contractor who asks the assistant for a document they cannot open in the wiki UI. Measure then tests whether retrieval honors the same access-control lists as the wiki. Manage either ships a document-level filter or blocks launch. Govern names the security owner who can stop the launch. The framework did not invent the bug. It made the missing access check a release condition. The Measure report states the test accounts, the canary documents, and the limit that production customer files were out of scope.

### Worked example 2: tradeoff between transparency and security

A product team wants to show users the full system prompt and tool list "for transparency." Security argues that publishing tool names and internal policy text makes Discovery and prompt extraction easier. Using the AI RMF language, the team separates transparency to operators from transparency to end users. Operators get full traces. Users get a plain-language description of capabilities and a way to appeal a decision. Accountable and transparent is preserved for the people who need it. Secure and resilient is not traded away for a slogan. The decision is recorded in Manage, with the residual risk that a determined user can still probe behavior through ordinary queries.

### Worked example 3: Measure after a vendor model change

A vendor silently updates the hosted model. Govern policy says a model change is a new release. Map notes that tool-calling behavior may have changed. Measure reruns the authorization and leakage suite on the new model id. Two previously blocked tool calls now succeed because the model formats arguments differently and the parser is loose. Manage tightens the parser and adds a contract requirement for model-id pinning. The incident never reached customers because Govern treated Measure as mandatory after change. A vendor safety card from the previous model id would not have caught the parser bug.

### Worked example 4: citing the right NIST document in December 2026

A governance memo says "we comply with SI RMF 2.0" on 22 December 2026. That sentence is wrong. NIST released an initial public draft on 9 December 2026, comments are due 8 February 2027, and AI RMF 1.0 remains the final framework. The memo should say that the organization uses AI RMF 1.0, that it is reviewing the SI RMF 2.0 initial public draft (NIST SP 2400-101.ipd), and that it will revisit mappings after a final publication. If the draft's backward-compatibility claim holds, existing Govern/Map/Measure/Manage mappings should remain usable. That claim is not a reason to treat draft text as final.

## Common mistakes

- Treating the AI RMF as a certification or a substitute for a threat model.
- Running Measure tests with no Map context, then arguing about scores that do not match the deployment.
- Leaving Govern implicit: no owner, no stop authority, no third-party model approval.
- Optimizing only "secure and resilient" and ignoring privacy, safety, or accountability impacts of a control.
- Reporting a red-team result without uncertainty, build id, or test limits.
- Accepting residual risk in a chat thread instead of recording it in Manage.
- Assuming a vendor's safety card satisfies your Measure obligations for your application.
- Using the Generative AI Profile as a prompt checklist rather than as a risk profile tied to the four functions.
- Citing SI RMF 2.0 as final before NIST publishes a final version.
- Dropping AI RMF 1.0 subcategory mappings solely because a draft comment period is open.

## What to remember when you evaluate

The NIST AI RMF is a loop: Govern who decides, Map the system and its harms, Measure with honest tests, and Manage until residual risk is accepted or reduced. AI RMF 1.0, January 2023, remains the final framework, with four functions, 19 categories, 72 subcategories, and seven trustworthy-AI characteristics. On 9 December 2026 NIST released the initial public draft SI RMF 2.0 (NIST SP 2400-101.ipd), comments due 8 February 2027. The draft keeps four functions and 72 subcategories and is described as backward-compatible. Do not treat the draft as final. Security teams already know how to test and mitigate. The framework's contribution is to keep those actions attached to context, trustworthiness tradeoffs, and a named decision.

## Sources

- NIST AI Risk Management Framework. [https://www.nist.gov/itl/ai-risk-management-framework](https://www.nist.gov/itl/ai-risk-management-framework)
- NIST AI 100-1, AI RMF 1.0, January 2023. [https://doi.org/10.6028/NIST.AI.100-1](https://doi.org/10.6028/NIST.AI.100-1)
- NIST SP 2400-101 initial public draft, 9 December 2026. [https://doi.org/10.6028/NIST.SP.2400-101.ipd](https://doi.org/10.6028/NIST.SP.2400-101.ipd)
