# Governance and EU AI Act Basics

After this lesson you will be able to sketch the EU AI Act's risk-based structure; distinguish a provider from a deployer; describe GPAI model duties at a high level; and explain how documentation, human oversight, and incident reporting fit a governance program. You will also see how the NIST AI Risk Management Framework and ISO/IEC 42001 complement legal duties without replacing them.

:::warning
This lesson is teaching material, not legal advice. It does not decide whether a product is in scope, which role your organization holds, or which duties apply on a given date. Obligations phase in over time, guidance changes, and the official text controls. Check the current consolidated regulation, later amendments, and qualified counsel before you rely on any summary, including this one.
:::

The EU AI Act is Regulation (EU) 2024/1689, later amended, including by the Digital Omnibus on AI, Regulation (EU) 2026/1744. It is a product-safety and fundamental-rights regulation for AI placed on the EU market or used in the EU, with some extraterritorial reach when outputs are used in the Union. It sits beside GDPR, sector product law, and ordinary cybersecurity duties. A security team that maps only the chat interface will miss the legal roles and the evidence those roles must keep.

```diagram
Intended purpose and role -> Risk tier or GPAI category -> Duties and evidence -> Human oversight and monitoring -> Incident path and review
```

## Risk tiers for AI systems

The Act uses a risk-based structure for AI systems. Teaching materials often group the structure into four bands. The legal analysis is more detailed, so treat the bands as a map, not a filing decision.

**Prohibited practices** are uses the Act bans because they pose an unacceptable risk. The Commission's public summary lists practices such as harmful manipulation, exploitation of vulnerabilities, social scoring, certain predictive policing based solely on profiling, untargeted scraping of facial images, emotion recognition in workplaces and education, biometric categorisation that infers sensitive traits, and real-time remote biometric identification in publicly accessible spaces for law enforcement, subject to narrow exceptions. From 2 December 2026, the amended Act also prohibits AI systems that generate non-consensual sexually explicit or intimate content or child sexual abuse material. A security review that finds a product drifting toward a banned use should stop and escalate. Technical hardening does not make a prohibited practice acceptable.

**High-risk systems** are uses that can seriously affect health, safety, or fundamental rights. One path covers AI that is a safety component of products already under EU harmonisation law, listed in Annex I. The other path covers stand-alone uses in Annex III areas such as biometrics, critical infrastructure, education, employment, access to essential services, certain law-enforcement and migration uses, and administration of justice. High-risk providers face duties on risk management, data governance, technical documentation, logging, transparency to deployers, human oversight, accuracy, robustness, and cybersecurity, plus conformity assessment and post-market monitoring. As of late 2026, those high-risk chapters have delayed application dates: 2 December 2027 for Annex III systems and 2 August 2028 for Annex I systems, according to the amended Article 113. Delay is not a reason to ignore the design work. It is a reason to check the current dates.

**Transparency obligations** apply to certain systems even when they are not high-risk. People should be told when they are interacting with an AI system such as a chatbot, unless that is obvious. Providers of generative systems have marking duties for synthetic content. Deployers have disclosure duties for deepfakes and for some AI-generated text published to inform the public on matters of public interest. Article 50 transparency rules began to apply on 2 August 2026, with a short transition for some systems already on the market before that date.

**Minimal or no additional AI Act risk** covers many ordinary uses, such as spam filters or AI in video games. Minimal risk under the Act does not mean the system is free of GDPR, consumer, employment, or security duties. It means the AI Act itself adds little extra product regulation for that use.

GPAI models are a separate category, discussed below. A model can be GPAI while a downstream application built on it is high-risk, transparency-only, or minimal-risk depending on intended purpose.

## Provider and deployer are different roles

A **provider** develops an AI system or a GPAI model, or has one developed, and places it on the market or puts it into service under its own name or trademark. A **deployer** uses an AI system under its authority, except for purely personal non-professional use. The same company can be a provider of one system and a deployer of another.

The distinction matters because the duties differ. Providers of high-risk systems carry most of the design, documentation, and conformity work. Deployers of high-risk systems must use the system according to instructions, assign competent human oversight, monitor operation, keep logs they control, and inform the provider or authorities in defined cases. A bank that buys a vendor screening tool is often a deployer of that tool. If the bank substantially modifies the tool or puts it on the market under the bank's name, it may take on provider duties. Security architecture should record who can change the model, the prompt, the threshold, and the data, because those changes can move the legal role.

Importers, distributors, and authorised representatives also appear in the Act. For this lesson, the working habit is to write the role next to each system in the inventory.

## GPAI model obligations at a high level

A general-purpose AI model can perform a wide range of tasks and can be integrated into many downstream systems. GPAI obligations have applied since 2 August 2025, with a later compliance date for some models placed on the market before that date.

At a high level, providers of GPAI models must keep technical documentation, give downstream providers information they need to understand capabilities and limitations, put in place a policy to comply with EU copyright law, and publish a summary of the content used for training. Free and open-source releases have some documentation relief, with exceptions, including for models with systemic risk.

A GPAI model with **systemic risk** is one with high-impact capabilities, presumed when training compute exceeds 10^25 floating-point operations, or designated by the Commission. Those providers have extra duties: model evaluation, adversarial testing, assessment and mitigation of systemic risk, serious-incident reporting, and an adequate level of cybersecurity for the model and its physical infrastructure. The GPAI Code of Practice is a voluntary tool the Commission has treated as an adequate way to demonstrate compliance. Signing a code is not the same as a legal safe harbour written into this lesson. Counsel should read the current code, the guidelines, and the Act together.

Downstream application teams still need their own security work. A GPAI provider's documentation does not authorize your agent to send mail, and it does not replace tenant isolation in your retrieval index.

## Documentation, human oversight, and incidents

Documentation is how an organization shows what the system is, what it is for, how it was tested, and who decided to release it. High-risk providers keep technical documentation. Deployers keep instructions, logs they control, and records of human oversight. GPAI providers keep model documentation and downstream information. Security artifacts belong in that file: threat models, evaluation reports, red-team findings, access-control design, and rollback evidence. A model card is useful and is not automatically the statutory technical file.

Human oversight means a natural person can understand capabilities and limits, notice anomalies, avoid automation bias, interpret output, decide not to use the system, and intervene or stop it. For agents, oversight that cannot disable a tool is theater. Design the stop path before launch.

Incident reporting concepts appear in more than one place. High-risk providers have serious-incident duties once those chapters apply. Deployers may need to inform providers. GPAI providers with systemic risk already have serious-incident reporting duties. Separately, GDPR breach notice, NIS2, sector rules, and contracts may apply on shorter clocks. The security program should have one intake path that can ask which clocks started, rather than a model-only inbox that legal never sees.

## Phase-in and the duty to check the text

The Act entered into force on 1 August 2024 and applied in stages. Prohibited practices and AI literacy duties applied from 2 February 2025. GPAI and governance rules applied from 2 August 2025. A large part of the remaining Act, including transparency rules, applied from 2 August 2026. New prohibitions on non-consensual intimate deepfakes and CSAM generation applied from 2 December 2026. High-risk application dates moved later under the 2026 amendment. Other dates, including sandbox duties and legacy-system transitions, also exist.

Because dates and even some definitions have already changed once, any slide that still says "high-risk rules apply on 2 August 2026" is stale. Read the current official text on EUR-Lex, the Commission implementation pages, and national authority guidance. Then ask counsel.

## NIST AI RMF and ISO/IEC 42001

The NIST AI Risk Management Framework is a voluntary US framework. Version 1.0 organizes work into Govern, Map, Measure, and Manage. In December 2026 NIST released an initial public draft successor, described as SI RMF 2.0, that keeps the same four functions and is open for comment. AI RMF 1.0 remains the current final version until that draft is finalized. Use the current NIST pages. The framework helps a team assign owners, map context, measure risk, and act. It does not certify EU AI Act compliance.

ISO/IEC 42001:2023 specifies requirements for an AI management system: policies, objectives, risk treatment, and continual improvement. ISO/IEC 23894 gives related risk-management guidance. A management system can hold the inventory, the evidence, and the review cycle that both the AI Act and the NIST framework assume. Certification to ISO/IEC 42001 is not a substitute for legal classification under the Act.

## Worked example: a hiring assistant

A vendor sells a tool that ranks job applicants for EU employers. Ranking candidates for recruitment sits in an Annex III employment use, so the tool is a candidate high-risk system. The vendor that places it on the market under its name is the provider. Each employer that uses it under its authority is a deployer. The underlying language model may be a GPAI model supplied by a third company, which has GPAI duties of its own.

A security and governance review would record intended purpose, data sources, evaluation for accuracy and bias, logging, human review before rejection, cybersecurity controls, and the vendor's instructions to deployers. It would also note that Annex III high-risk duties have a delayed application date as of late 2026, while GDPR, employment law, and the Act's already-applicable rules still matter. The review would not declare the product "compliant." It would list evidence gaps and send the classification question to counsel.

## Worked example: an internal FAQ bot

An employer deploys a chatbot that answers staff questions from public HR pages. Staff are told they are talking to an AI system. The bot cannot change records. This is unlikely to be an Annex III high-risk use on those facts, and it may sit in the transparency band. The organization is a deployer of the application and may be a provider if it built the bot itself. Prompt-injection tests, access control on the wiki, and log retention remain security duties even if the AI Act tier is modest. If a later release lets the bot change payroll data, the intended purpose has changed and the map must be redrawn.

## Common mistakes

- **Treating this lesson as a legal opinion.** Classification, role, and dates need the official text and counsel.
- **Using a 2024 or 2025 timeline slide in late 2026.** High-risk dates and some prohibitions have already moved.
- **Calling every model "high-risk."** The Act classifies systems mainly by intended purpose, and it treats GPAI models as a separate category.
- **Assuming the vendor is always the only provider.** A substantial modification or rebranding can change the role.
- **Equating a model card with the technical documentation the Act describes.** Cards help. They rarely contain the full file.
- **Designing human oversight that cannot stop a tool.** Oversight without authority is a label, not a control.
- **Waiting for high-risk dates before keeping logs or doing security tests.** Other laws and ordinary incident response already require evidence.
- **Treating NIST or ISO adoption as EU compliance.** They are management complements, not a legal determination.

Governance work is inventory, role, purpose, evidence, oversight, and a path for incidents. The next lesson is the capstone brief: three projects that ask you to apply threat modeling, evaluation, and least privilege, then confirm completion on the certificate page.
