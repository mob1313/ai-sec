# NIST AI Risk Management Framework

The NIST AI Risk Management Framework, usually called the AI RMF, is a voluntary framework for managing risks of AI systems across their lifecycle. Version 1.0 organizes that work into four functions: Govern, Map, Measure, and Manage. It also names characteristics of trustworthy AI. Security teams use the framework to connect model behavior, application controls, and organizational decisions without pretending that a single benchmark score is a risk assessment.

This lesson explains the four functions, the trustworthy-AI characteristics, and a practical way for a security team to use them. It is a working introduction, not a substitute for the NIST publication itself.

## Why a security team needs a risk framework

AI failures are socio-technical. A model can be accurate on a benchmark and still leak data, accept a prompt injection, or deny service to a group of users. Application bugs can turn a mediocre model into a serious incident. Organizational gaps can ship a system that nobody is allowed to stop.

The AI RMF gives a structure for those conversations. It asks who is accountable, what the system is for, how risks will be measured, and what actions follow from the measurements. It is voluntary and non-prescriptive: it does not certify a product. That is a feature for security work. You still have to choose controls that match your threat model. The framework keeps those choices attached to context, evidence, and ownership.

NIST also publishes a Generative AI Profile that applies the AI RMF to generative systems. Use the profile when the system under review generates text, images, or code. The four functions stay the same.

## Govern, Map, Measure, Manage

**Govern** is the cross-cutting function. It covers culture, policies, roles, accountability, workforce skills, and oversight. For a security team, Govern answers: who can accept residual AI risk, who can halt a deployment, how incidents are escalated, and how third-party models are approved. Without Govern, Map and Measure produce reports that nobody is required to act on.

**Map** establishes context. What is the system supposed to do? Who uses it, and who is affected even if they never type a prompt? What data, models, tools, and vendors are in the lifecycle? What laws, contracts, and threat actors apply? Map is where a security team writes the threat model, the data-flow diagram, and the list of abuse cases. A good Map output can support a go or no-go decision before more money is spent on Measure.

**Measure** analyzes and tracks risk with quantitative, qualitative, or mixed methods. For security this includes red-team results, extraction and membership tests, robustness evaluations, access-control tests, logging coverage, and incident metrics. Measure also tracks uncertainty. A test that never presented a trigger, a tenant boundary, or an adaptive attacker has a narrow meaning. Independent review helps, because the team that built the system is a poor sole judge of its residual risk.

**Manage** prioritizes and acts. Options include mitigation, transfer, avoidance, or acceptance. Security work in Manage includes shipping controls, reducing tool privileges, adding monitoring, restricting a feature, or taking a system out of use. Manage also covers response and recovery: credential rotation after a training-data leak, rollback of a poisoned checkpoint, and communication to affected users.

The functions are iterative. A Manage action changes the system, which requires a new Map of the changed context and a new Measure of the residual risk. Govern decides whether that loop is mandatory before release.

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
```

## Trustworthy AI characteristics

The AI RMF lists characteristics that trustworthy systems often need. They must be balanced. Improving one can stress another. Security teams should know all seven, because a control that helps security can harm privacy or explainability if nobody names the tradeoff.

**Valid and reliable.** The system does what it is supposed to do, consistently, under the conditions of use. For security, reliability includes stable authorization behavior and evaluations that still hold after a model upgrade.

**Safe.** The system does not endanger life, health, property, or the environment under defined conditions. Safety evals, human override, and fail-closed behavior live here. A security bug that causes an unsafe physical action is both a security and a safety failure.

**Secure and resilient.** The system can withstand adverse events, including attacks, and can recover. This is the characteristic most familiar to security teams: confidentiality, integrity, availability, adversarial robustness, supply-chain integrity, and incident response.

**Accountable and transparent.** People can see who is responsible, what the system did, and how decisions about the system were made. Audit logs, model cards, incident disclosure, and named owners belong here. Transparency to operators is not the same as publishing every weight.

**Explainable and interpretable.** Operators and affected people can understand why a consequential output occurred, at a level that supports challenge and debugging. Explainability helps incident response. It is not a substitute for access control.

**Privacy-enhanced.** The system limits observation, inference, and leakage of personal data. Training-data extraction, membership inference, prompt logs, and retrieval oversharing are privacy and security issues at once.

**Fair, with harmful bias managed.** The system avoids unjustified differential treatment. Security tests should include abuse cases that appear only for some user groups, and monitoring should not create new unfair burdens.

:::note
NIST treats trustworthiness as a spectrum and as a weakest-link property. A system that is accurate and well documented but easy to inject is not trustworthy. A system that is locked down but unaccountable after an incident is also incomplete.
:::

## How a security team uses the functions

Start with Govern artifacts you can actually use: an AI system inventory, a named owner, a third-party model approval path, and a stop-ship rule for unresolved high-severity findings. If those do not exist, write them down as Govern gaps. Technical testing without a decision owner produces orphan findings.

In Map, draw the lifecycle, not only the inference API. Include data collection, labeling, training or fine-tuning, evaluation, deployment, retrieval indexes, tools, logging, and retirement. Attach a threat model: adversary classes, assets, and abuse cases. Mark where the system can affect people who are not users, such as people whose documents are retrieved or whose transactions are scored.

In Measure, build a test plan that covers the trustworthy characteristics that matter for this system. For a customer-support agent, Measure might include tenant-isolation tests, tool-authorization tests, canary leakage tests, refusal and jailbreak evaluations, log completeness, and recovery drills. Record the build id, the query budget, and the limits of each test. A Measure result without a stated limit will be over-read as a guarantee.

In Manage, turn findings into actions with owners and dates. Prefer controls that code can enforce: allowlists, sandboxing, least privilege, and tenant filters. Track residual risk explicitly if a finding is accepted. After the change, Measure again. Close the loop in Govern by reporting residual risk to the person who can accept it.

:::warning
A dashboard of Measure scores is not risk management. If Map never named the assets, Govern never named an owner, and Manage never changed the system, the organization has a testing hobby, not an AI RMF practice.
:::

## Worked examples

### Worked example 1: mapping a retrieval assistant

A team plans an assistant that answers employee questions from an internal wiki. Map records the wiki as a sensitive asset, employees as users, and contractors as a second user class with narrower access. The threat model includes a contractor who asks the assistant for a document they cannot open in the wiki UI. Measure then tests whether retrieval honors the same access-control lists as the wiki. Manage either ships a document-level filter or blocks launch. Govern names the security owner who can stop the launch. The framework did not invent the bug. It made the missing access check a release condition.

### Worked example 2: tradeoff between transparency and security

A product team wants to show users the full system prompt and tool list "for transparency." Security argues that publishing tool names and internal policy text makes Discovery and prompt extraction easier. Using the AI RMF language, the team separates transparency to operators from transparency to end users. Operators get full traces. Users get a plain-language description of capabilities and a way to appeal a decision. Accountable and transparent is preserved for the people who need it. Secure and resilient is not traded away for a slogan.

### Worked example 3: Measure after a vendor model change

A vendor silently updates the hosted model. Govern policy says a model change is a new release. Map notes that tool-calling behavior may have changed. Measure reruns the authorization and leakage suite on the new model id. Two previously blocked tool calls now succeed because the model formats arguments differently and the parser is loose. Manage tightens the parser and adds a contract requirement for model-id pinning. The incident never reached customers because Govern treated Measure as mandatory after change.

## Common mistakes

- Treating the AI RMF as a certification or a substitute for a threat model.
- Running Measure tests with no Map context, then arguing about scores that do not match the deployment.
- Leaving Govern implicit: no owner, no stop authority, no third-party model approval.
- Optimizing only "secure and resilient" and ignoring privacy, safety, or accountability impacts of a control.
- Reporting a red-team result without uncertainty, build id, or test limits.
- Accepting residual risk in a chat thread instead of recording it in Manage.
- Assuming a vendor's safety card satisfies your Measure obligations for your application.
- Using the Generative AI Profile as a prompt checklist rather than as a risk profile tied to the four functions.

The NIST AI RMF is a loop: Govern who decides, Map the system and its harms, Measure with honest tests, and Manage until residual risk is accepted or reduced. Security teams already know how to test and mitigate. The framework's contribution is to keep those actions attached to context, trustworthiness tradeoffs, and a named decision.
