# Governance and EU AI Act Basics

After this lesson you will be able to sketch the EU AI Act's risk-based structure; distinguish a provider from a deployer; describe GPAI model duties at a high level; place documentation, human oversight, logging, and incident reporting inside a governance program; and explain why dates, roles, and official text must be checked. You will also see how the NIST AI Risk Management Framework and ISO/IEC 42001 complement legal duties without replacing them.

:::warning
This lesson is teaching material, not legal advice. It does not decide whether a product is in scope, which role your organization holds, or which duties apply on a given date. Obligations phase in over time, guidance changes, and the official text controls. Check the current consolidated regulation, later amendments, national authority guidance, and qualified counsel before you rely on any summary, including this one.
:::

The EU AI Act is Regulation (EU) 2024/1689. It was later amended, including by the Digital Omnibus on AI, Regulation (EU) 2026/1744, which was adopted on 8 July 2026 and published in the Official Journal on 24 July 2026. The Act is a product-safety and fundamental-rights regulation for AI placed on the EU market or used in the EU, with some extraterritorial reach when outputs are used in the Union. It sits beside GDPR, sector product law, NIS2 where that directive applies, and ordinary cybersecurity duties. A security team that maps only the chat interface will miss the legal roles and the evidence those roles must keep.

Read the Act on EUR-Lex: [https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689). Read the 2026 amendment at [https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32026R1744](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32026R1744). Commission overview pages are useful orientation and are not a substitute for the Official Journal text.

```diagram
Intended purpose and role -> Risk tier or GPAI category -> Duties and evidence -> Human oversight and monitoring -> Incident path and review
```

## What governance work looks like for a security team

Governance is the set of decisions, records, and accountabilities that sit around the technical system. For AI security, that work includes an inventory of systems, a named owner, a statement of intended purpose, a record of role, a threat model, evaluation evidence, access-control design, logging, human oversight, incident handling, and a review cycle when the model, data, tools, or purpose change.

A security finding that never reaches a named owner is an orphan. A legal classification that never reaches engineering is a slide. The useful artifact is a system file that both groups can read: what the system is for, who provides it, who deploys it, which data and tools it uses, which evaluations passed, which residual risks were accepted, and who can stop it.

Governance also decides change control. A vendor model swap, a new tool, a new retrieval corpus, or a new user population can change both the threat model and the legal map. Treat those events as releases. The MLOps and evaluation lessons supply the technical evidence. This lesson supplies the questions about role, purpose, and duty.

## Risk tiers for AI systems

The Act uses a risk-based structure for AI systems. Teaching materials often group the structure into bands. The legal analysis is more detailed, so treat the bands as a map, not a filing decision.

**Prohibited practices** are uses the Act bans because they pose an unacceptable risk. Public Commission summaries list practices such as harmful manipulation, exploitation of vulnerabilities, social scoring, certain predictive policing based solely on profiling, untargeted scraping of facial images, emotion recognition in workplaces and education, biometric categorisation that infers sensitive traits, and real-time remote biometric identification in publicly accessible spaces for law enforcement, subject to narrow exceptions. Prohibited practices and AI literacy duties applied from 2 February 2025. From 2 December 2026, the amended prohibitions on AI systems that generate non-consensual intimate content or child sexual abuse material apply. A security review that finds a product drifting toward a banned use should stop and escalate. Technical hardening does not make a prohibited practice acceptable.

**High-risk systems** are uses that can seriously affect health, safety, or fundamental rights. One path covers AI that is a safety component of products already under EU harmonisation law, listed in Annex I, under Article 6(1). The other path covers stand-alone uses in Annex III areas such as biometrics, critical infrastructure, education, employment, access to essential services, certain law-enforcement and migration uses, and administration of justice, under Article 6(2). High-risk providers face duties on risk management, data governance, technical documentation, logging, transparency to deployers, human oversight, accuracy, robustness, and cybersecurity, plus conformity assessment and post-market monitoring. Those duties live mainly in Chapter III, Sections 1 to 3.

As of late 2026, after Regulation (EU) 2026/1744, high-risk obligations in Chapter III Sections 1 to 3 apply from 2 December 2027 for Annex III systems and from 2 August 2028 for Annex I systems. Delay is not a reason to ignore the design work. It is a reason to check the current dates and to keep building the evidence those chapters will expect.

**Transparency obligations** apply to certain systems even when they are not high-risk. People should be told when they are interacting with an AI system such as a chatbot, unless that is obvious. Providers of generative systems have marking duties for synthetic content. Deployers have disclosure duties for deepfakes and for some AI-generated text published to inform the public on matters of public interest. Much of the remaining Act, including Article 50 transparency, applied from 2 August 2026. Some systems already on the market before that date have a short transition for certain marking duties. Check Article 50 and Article 111 in the consolidated text rather than relying on a summary slide.

**Minimal or no additional AI Act risk** covers many ordinary uses, such as spam filters or AI in video games. Minimal risk under the Act does not mean the system is free of GDPR, consumer, employment, or security duties. It means the AI Act itself adds little extra product regulation for that use.

GPAI models are a separate category, discussed below. A model can be GPAI while a downstream application built on it is high-risk, transparency-only, or minimal-risk depending on intended purpose.

| Band or category | What mainly drives it | Security evidence that usually matters |
| --- | --- | --- |
| Prohibited practice | The use itself | Stop and escalate; do not "secure" a banned use into acceptability |
| High-risk system | Intended purpose, Annex I or Annex III | Risk management, data governance, logging, robustness, cybersecurity, oversight |
| Transparency duties | Interaction with people, synthetic content, deepfakes | Notices, marking, disclosure records |
| GPAI model | General-purpose model placed on the market | Model documentation, downstream information, copyright policy, training-content summary |
| GPAI with systemic risk | High-impact capabilities, compute presumption, or designation | Evaluation, adversarial testing, systemic-risk mitigation, incident reporting, cybersecurity |

## Provider and deployer are different roles

A **provider** develops an AI system or a GPAI model, or has one developed, and places it on the market or puts it into service under its own name or trademark. A **deployer** uses an AI system under its authority, except for purely personal non-professional use. The same company can be a provider of one system and a deployer of another.

The distinction matters because the duties differ. Providers of high-risk systems carry most of the design, documentation, and conformity work. Deployers of high-risk systems must use the system according to instructions, assign competent human oversight, monitor operation, keep logs they control, and inform the provider or authorities in defined cases. A bank that buys a vendor screening tool is often a deployer of that tool. If the bank substantially modifies the tool or puts it on the market under the bank's name, it may take on provider duties. Security architecture should record who can change the model, the prompt, the threshold, and the data, because those changes can move the legal role.

Importers, distributors, and authorised representatives also appear in the Act. For this lesson, the working habit is to write the role next to each system in the inventory, and to write the facts that support the role: who branded it, who modified it, and who operates it.

:::note
Role follows facts, not the org chart slogan. "We only use a vendor model" does not settle whether your team is a deployer, a downstream provider of an AI system, or both. Record intended purpose, branding, modifications, and who controls the tools and data. Then ask counsel.
:::

## GPAI model obligations at a high level

A general-purpose AI model can perform a wide range of tasks and can be integrated into many downstream systems. GPAI obligations applied from 2 August 2025, with a later compliance date for some models placed on the market before that date. Article 113, as amended, still needs to be read for the precise transitional rules.

At a high level, providers of GPAI models must keep technical documentation, give downstream providers information they need to understand capabilities and limitations, put in place a policy to comply with EU copyright law, and publish a summary of the content used for training. Free and open-source releases have some documentation relief, with exceptions, including for models with systemic risk.

A GPAI model with **systemic risk** is one with high-impact capabilities, presumed when training compute exceeds 10^25 floating-point operations, or designated by the Commission. Those providers have extra duties: model evaluation, adversarial testing, assessment and mitigation of systemic risk, serious-incident reporting, and an adequate level of cybersecurity for the model and its physical infrastructure. Codes of practice are voluntary tools that can help demonstrate how a provider approaches compliance. Signing a code is not a legal safe harbour created by this lesson. Counsel should read the current code, the guidelines, and the Act together.

Downstream application teams still need their own security work. A GPAI provider's documentation does not authorize your agent to send mail, and it does not replace tenant isolation in your retrieval index. GPAI duties are separate from the risk tier of a downstream system. A low-risk FAQ bot can still be built on a GPAI model whose provider has GPAI duties. A high-risk hiring tool can be built on the same model and add system-level duties of its own.

## Documentation, human oversight, logging, and incidents

Documentation is how an organization shows what the system is, what it is for, how it was tested, and who decided to release it. High-risk providers keep technical documentation. Deployers keep instructions, logs they control, and records of human oversight. GPAI providers keep model documentation and downstream information. Security artifacts belong in that file: threat models, evaluation reports, red-team findings, access-control design, signed release records, and rollback evidence. A model card is useful and is not automatically the statutory technical file.

Human oversight means a natural person can understand capabilities and limits, notice anomalies, avoid automation bias, interpret output, decide not to use the system, and intervene or stop it. For agents, oversight that cannot disable a tool is theater. Design the stop path before launch. Record who holds stop authority, how they exercise it, and how the organization confirms that the tool actually stopped.

Logging is both a security control and, for many systems, a governance expectation. Logs should record enough to reconstruct consequential actions: who asked, which documents were retrieved, which tools were called, which model and prompt versions ran, and whether a human confirmed a side effect. Logs also create confidentiality duties. Redact secrets. Restrict access. Set retention. A log store that the whole company can search is a second copy of the incident.

Incident reporting concepts appear in more than one place. High-risk providers have serious-incident duties once those chapters apply. Deployers may need to inform providers. GPAI providers with systemic risk already have serious-incident reporting duties. Separately, GDPR breach notice, NIS2, sector rules, and contracts may apply on shorter clocks. The security program should have one intake path that can ask which clocks started, rather than a model-only inbox that legal never sees.

## Phase-in timeline as of late 2026

The Act entered into force on 1 August 2024 and applied in stages. The dates below are the teaching map for this course as of late 2026. They are not a substitute for Article 113 in the consolidated regulation.

| Date | What applied or will apply | Teaching note |
| --- | --- | --- |
| 1 August 2024 | Entry into force | The regulation existed; most duties had not yet applied |
| 2 February 2025 | Prohibited practices and AI literacy | Already applicable well before late 2026 |
| 2 August 2025 | GPAI obligations and related governance rules | GPAI duties are already in force |
| 2 August 2026 | Much of the remaining Act, including Article 50 transparency | Do not confuse this date with the delayed high-risk dates |
| 2 December 2026 | Amended prohibitions on AI systems that generate non-consensual intimate content or CSAM | Check the amended Article 5 text |
| 2 December 2027 | High-risk obligations in Chapter III Sections 1-3 for Annex III systems | Delayed by Regulation (EU) 2026/1744 |
| 2 August 2028 | High-risk obligations in Chapter III Sections 1-3 for Annex I systems | Delayed by Regulation (EU) 2026/1744 |

Because dates and some definitions have already changed, any slide that still says high-risk rules apply on 2 August 2026 is stale. Other dates, including sandbox duties and legacy-system transitions, also exist. Read the current official text, then ask counsel.

## NIST AI RMF, the SI RMF draft, and ISO/IEC 42001

The NIST AI Risk Management Framework is a voluntary US framework. Version 1.0, published in January 2023, organizes work into Govern, Map, Measure, and Manage. NIST AI RMF 1.0 remains the final framework. On 9 December 2026 NIST released an initial public draft successor, SI RMF 2.0. NIST describes that draft as backward-compatible, with the same four functions, and opened comments through 8 February 2027. Until a final 2.0 is published, cite AI RMF 1.0 as the current final text and treat the draft as proposed guidance. NIST's draft materials use "super intelligence" in the successor name. The 1.0 publication is still the AI RMF. See [https://www.nist.gov/itl/ai-risk-management-framework](https://www.nist.gov/itl/ai-risk-management-framework).

The framework helps a team assign owners, map context, measure risk, and act. It does not certify EU AI Act compliance. A Govern gap, such as no stop authority, is still a security problem even when a legal chapter has not yet applied.

ISO/IEC 42001:2023 specifies requirements for an AI management system: policies, objectives, risk treatment, and continual improvement. See [https://www.iso.org/standard/81230.html](https://www.iso.org/standard/81230.html). ISO/IEC 23894 gives related risk-management guidance. A management system can hold the inventory, the evidence, and the review cycle that both the AI Act and the NIST framework assume. Certification to ISO/IEC 42001 is not a substitute for legal classification under the Act.

Use the three instruments for different jobs. The Act asks legal questions about scope, role, and duty. The NIST framework asks operational questions about risk management. ISO/IEC 42001 asks whether the organization runs a management system. A mature program can map evidence across all three without pretending they are the same document.

## Governance evidence checklist

Use this checklist when a security team prepares a system file. It is a teaching aid, not a conformity assessment.

- The inventory names the system, the owner, the intended purpose, and the user populations.
- The file records a provisional role: provider, deployer, importer, distributor, or a combination, with the facts that support it.
- Intended purpose is written tightly enough to revisit if tools, data, or users change.
- Prohibited-practice screening has been done, including the amended intimate-content and CSAM generation prohibitions.
- A provisional risk-tier map exists, with a note that counsel must confirm it.
- GPAI dependencies are listed, including model identifiers and vendor documentation received.
- A threat model, evaluation report, and red-team status are attached.
- Logging, retention, and access rules are written down.
- Human oversight includes a stop path that can disable tools.
- Incident intake can ask which legal, contractual, and security clocks may have started.
- Change control treats model, prompt, index, and tool changes as releases.
- Residual risks have a named acceptor and a review date.
- The file states that classification and dates were checked against the current official text.
- The file states that the review is not legal advice.

## Worked example: a hiring assistant

A vendor sells a tool that ranks job applicants for EU employers. Ranking candidates for recruitment sits in an Annex III employment use, so the tool is a candidate high-risk system. The vendor that places it on the market under its name is the provider. Each employer that uses it under its authority is a deployer. The underlying language model may be a GPAI model supplied by a third company, which has GPAI duties of its own.

A security and governance review would record intended purpose, data sources, evaluation for accuracy and bias, logging, human review before rejection, cybersecurity controls, and the vendor's instructions to deployers. It would also note that Annex III high-risk duties apply from 2 December 2027 as of late 2026, while GDPR, employment law, prohibited practices, AI literacy, and the Act's already-applicable transparency rules still matter. The review would not declare the product compliant. It would list evidence gaps and send the classification question to counsel.

If the employer later fine-tunes the ranker on its own applicant history and offers the tool to other companies under the employer's brand, the role map may change. That is a governance event, not only a model-training event.

## Worked example: an internal FAQ bot

An employer deploys a chatbot that answers staff questions from public HR pages. Staff are told they are talking to an AI system. The bot cannot change records. This is unlikely to be an Annex III high-risk use on those facts, and it may sit in the transparency band. The organization is a deployer of the application and may be a provider if it built the bot itself. Prompt-injection tests, access control on the wiki, and log retention remain security duties even if the AI Act tier is modest.

If a later release lets the bot change payroll data, the intended purpose has changed and the map must be redrawn. If a later release lets staff upload documents that the bot summarizes, retrieval authorization and indirect-injection controls become part of the security file even if the legal tier stays modest. Governance follows purpose and architecture together.

## Worked example: a vendor model swap in August 2026

A product team accepts a vendor model update on 10 August 2026. The chatbot already had to meet applicable transparency duties after 2 August 2026. High-risk Chapter III duties for an Annex III system, if the product were later classified that way, would still be on the delayed 2027 clock. The security team still reruns the authorization and leakage suite, because a model change is a release. Legal still checks whether notices, marking, or vendor documentation changed. The delayed high-risk date did not pause ordinary security evaluation, and it did not pause duties that had already applied.

## Common mistakes

- **Treating this lesson as a legal opinion.** Classification, role, and dates need the official text and counsel.
- **Using a 2024 or 2025 timeline slide in late 2026.** High-risk dates and some prohibitions have already moved.
- **Calling every model high-risk.** The Act classifies systems mainly by intended purpose, and it treats GPAI models as a separate category.
- **Assuming the vendor is always the only provider.** A substantial modification or rebranding can change the role.
- **Equating a model card with the technical documentation the Act describes.** Cards help. They rarely contain the full file.
- **Designing human oversight that cannot stop a tool.** Oversight without authority is a label, not a control.
- **Waiting for high-risk dates before keeping logs or doing security tests.** Other laws and ordinary incident response already require evidence.
- **Treating NIST or ISO adoption as EU compliance.** They are management complements, not a legal determination.
- **Citing SI RMF 2.0 as if it were already final.** As of late 2026 it is an initial public draft. AI RMF 1.0 remains final.
- **Ignoring already-applicable duties because Annex III dates moved to 2027.** Prohibitions, literacy, GPAI, and much of the remaining Act, including Article 50, have their own clocks.

Governance work is inventory, role, purpose, evidence, oversight, and a path for incidents. The next lesson is the capstone brief: a writing and design exercise that asks you to apply threat modeling, academy lab evidence, and defensive recommendations, then confirm completion on the certificate page.

## Sources

- Regulation (EU) 2024/1689 on EUR-Lex: [https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689)
- Regulation (EU) 2026/1744, Digital Omnibus on AI: [https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32026R1744](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32026R1744)
- European Commission AI Act overview: [https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai)
- NIST AI RMF page, including the SI RMF 2.0 draft notice: [https://www.nist.gov/itl/ai-risk-management-framework](https://www.nist.gov/itl/ai-risk-management-framework)
- ISO/IEC 42001:2023: [https://www.iso.org/standard/81230.html](https://www.iso.org/standard/81230.html)
