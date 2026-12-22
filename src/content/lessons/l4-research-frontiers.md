# Research Frontiers in AI Security

After this lesson you will be able to describe several open problems in AI security without turning them into attack recipes; separate results that are well established from questions that remain unresolved; and explain why indirect injection in agents, scalable oversight, adversarial robustness, unlearning, watermarking, multi-agent interaction, evaluation awareness, and hidden-capability measurement still limit what a defender can honestly claim. Expert practice is the habit of labeling a claim, naming the threat model, and deploying compensating controls that still work if the open question stays open.

Research frontiers are places where practice has outrun settled science. Products already ship agents, retrieval systems, multimodal interfaces, and public model APIs. Papers already show that those systems fail in structured ways. What is often missing is a defense or a measurement that remains reliable when the attacker, the model, or the deployment changes. This lesson stays at the level of problems, evidence, and implications. It does not provide procedures for breaking systems.

NIST AI 100-2e2025 is the current public taxonomy for adversarial machine learning. It organizes attacks by lifecycle stage, attacker goals, knowledge, and capabilities, and it covers both predictive and generative systems. Use it to name a problem. Do not treat a taxonomy entry as a local proof that your deployment is broken in the same way. The publication is at [https://csrc.nist.gov/pubs/ai/100/2/e2025/final](https://csrc.nist.gov/pubs/ai/100/2/e2025/final).

```diagram
Established failure modes -> Partial mitigations in today's products -> Open questions about reliable measurement and durable defense
```

## How to read a frontier claim

Use three labels when you read a paper, a vendor note, or an internal memo.

**Established** means the failure or the measurement problem has been reproduced across groups, models, or settings, and the community largely agrees that it is real. Adversarial examples for many vision models are in this class. Training-data extraction from language models under query access is in this class for the settings those papers studied. Indirect prompt injection as a class of application failure is in this class: language-model applications blur data and instructions.

**Supported but incomplete** means there is serious evidence, but the result depends on model family, threat model, or evaluation design. Many jailbreak and injection findings sit here: the class of failure is real, while the success rate against a specific defended product is an empirical question. Transfer of adversarial examples across some model families sits here as well.

**Open** means researchers do not yet have a method that reliably delivers the property people want, such as certified robustness for large generative models under natural-language attack, complete unlearning of a fact, watermarking that survives determined rewriting, or oversight of a model that is better than the overseer at the task.

A fourth practical label is useful in design reviews: **locally untested**. An established failure class still needs a measurement on the actual artifact, privileges, and data. "Adversarial examples exist" does not tell you the residual risk of a badge-photo screener behind a camera pipeline and a human review step.

:::note
Label the claim before you debate the control. An established failure class still needs a local test. An open verification problem still leaves room for least privilege, logging, and human confirmation. Mixing those labels is how design reviews turn into slogans.
:::

:::warning
A paper that demonstrates a failure is not a proof that every deployed system is broken in the same way. A vendor claim that a filter "solves" a frontier problem is not a proof that the underlying scientific question is closed. Ask what threat model was tested, what was held constant, and what remains unmeasured.
:::

## Indirect injection in agents

Direct prompt injection is already a practical application-security issue: a user types instructions that compete with the developer's instructions. Indirect injection is the harder systems problem. The model reads content that the attacker can influence, such as a web page, an email, a ticket, a retrieved document, an image, or a tool result. If the application treats that content as trusted instruction, the attacker does not need the chat box.

Greshake and colleagues described this class in "Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection," available at [https://arxiv.org/abs/2302.12173](https://arxiv.org/abs/2302.12173). The durable observation is architectural. Once an application concatenates untrusted retrieved text into the same channel as developer instructions, the model may follow the last persuasive paragraph it saw. Later products added browsing, tools, and memory. Those features raise the impact of the same confusion.

It is established that language-model applications blur data and instructions, and that retrieved or browsed content can redirect model behavior in published demonstrations. It is also established that the impact depends on privileges. An assistant that can only draft text has a different worst case from an agent that can send mail, change files, or call payment APIs. OWASP's 2026 LLM Top 10 keeps prompt injection at the top of the list and raises excessive agency, which is the right pairing: injection without privilege is a content problem, and injection with privilege is a systems problem. See [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/).

What remains open is a general, reliable method for ensuring that untrusted content cannot steer a capable agent. Delimiters, classifiers, and instructions that tell the model to ignore documents raise the bar and still fail in published and operational experience. Stronger designs reduce agency: allowlisted tools, user confirmation for side effects, separate privileges for reading untrusted content and for acting, and treating model output as untrusted input to the next system. Those are engineering controls. They are not a theorem that injection is impossible.

For defenders, the research implication is to evaluate agents with untrusted content in the loop, and to assume that any content the model reads may try to become an instruction. The durable question is how to preserve useful autonomy without granting the model the authority to obey whoever wrote the last paragraph it saw. The academy labs on retrieval poisoning and agent tools are the right place to observe that distinction. Do not take the observation to systems you do not own.

## Limits of scalable oversight

Scalable oversight is the problem of supervising AI systems on tasks where unaided human judgment is slow, expensive, or weaker than the system being judged. Proposed approaches include debate, recursive reward modeling, critique models, and using weaker models to supervise stronger ones. Some of these ideas have experimental support in restricted settings.

It is established that human raters are inconsistent, that models can produce persuasive but wrong answers, and that evaluating a long agent trajectory is harder than grading a single reply. It is also established that a supervisor who cannot check the work can be misled by fluent reasoning. Hidden side effects make the problem worse: a trajectory can look successful in the transcript and still have called a tool, written a file, or leaked a document.

What remains open is whether any oversight scheme stays reliable as systems become more capable than the people or models doing the checking, especially on tasks with hidden side effects. A debate may surface flaws when both sides can find them. It may also reward rhetoric. A critic model may catch errors it was trained to catch and miss novel ones. Weak-to-strong supervision results are scientifically interesting and still far from a complete operational answer.

The security reading is practical. Do not treat "another model reviewed it" as independent assurance unless you have measured that reviewer on the failure modes you care about. Keep human oversight for high-impact actions. Keep logs that a later investigator can inspect without trusting the original model's summary of itself. Prefer oversight that can see tool calls, retrieved document identifiers, and authorization decisions, not only the final prose.

## Adversarial robustness

Adversarial examples are inputs crafted so that a model changes its output even though a human may see little or no meaningful change. For many classifiers, this vulnerability is established. Fast gradient methods and iterative projected attacks showed that small, optimized perturbations can defeat models that look accurate on ordinary test sets. Transfer across models is also a well-documented phenomenon in several vision settings. The academy adversarial-examples lab is a classroom demonstration of that failure class on a tiny network. It is a teaching instrument, not a procedure for attacking a deployed camera.

Defenses have a mixed record. Adversarial training can improve robustness against a specified attack class and threat model. It often costs clean accuracy, compute, or both. Certified defenses can prove robustness inside a narrow mathematical neighborhood for some models. Those certificates rarely cover the full behavior of a large generative system under natural-language attack. Preprocessing and detector stacks have a history of failing once the attacker is allowed to adapt.

For language models, the picture is less tidy. Attackers can search over discrete tokens, paraphrases, encodings, and multi-turn conversations. Robustness claims that ignore adaptive attackers tend to collapse when the attacker is allowed to try again. Multimodal systems add another channel: instructions can arrive in images, documents, or audio that a text-only filter never sees. It remains open whether large generative models can be made robust, in a broad operational sense, to instruction-following attacks without changing the surrounding application architecture.

The established lesson for practitioners is modest and useful: measure robustness against adaptive attacks, state the threat model, and do not confuse ordinary test accuracy with adversarial reliability. Pair model-level robustness work with application controls that limit the impact of a successful evasion.

## Limits of machine unlearning

Unlearning asks whether a trained model can forget a record, a person, a copyrighted work, or a hazardous capability without a full retrain. The motivation is clear. Privacy law, contractual deletion, and safety interventions all want a way to remove influence after training.

It is established that naive approaches are unreliable. Filtering a string from outputs is not the same as removing the information from weights. Fine-tuning on corrected data can reduce some behaviors and leave others. Retraining from scratch on a cleaned dataset is the strongest conceptual baseline and is often too expensive for large models. Deleting a row from a training table does not, by itself, change a model that already trained on that row.

Open questions include how to verify that unlearning succeeded. Membership inference and extraction tests can provide evidence of remaining influence, but a failed extraction attempt is not proof of absence. Models can also relearn from related data, or retain capabilities that were only indirectly supported by the deleted examples. Approximate unlearning may be good enough for some product goals and still insufficient for a legal deletion claim. Anyone making that claim needs counsel and a verification plan, not a single benchmark number.

Operationally, teams should separate three promises. "We deleted the source record from our stores" is a data-retention claim. "The model no longer emits this string" is an output-filtering claim. "The model no longer relies on this information" is an unlearning claim. Only the first is routinely verifiable today. The second can be tested and still fail under paraphrase. The third remains scientifically hard.

## Limits of watermarking and provenance marks

Watermarking tries to mark model outputs so that later observers can estimate whether a passage or image came from a particular system. Research schemes for text often bias token choices according to a secret key. Image schemes may embed signals in pixels or generation processes. Content credentials and signed provenance metadata are a related but different control: they record a claim about origin, and they can be stripped when content is copied into a new file.

It is established that some watermark detectors can work under constrained conditions, and that simple transformations can weaken many marks. Paraphrase, translation, cropping, recompression, and mixing with human text are recurring challenges. A watermark that survives light editing may still fail when a user substantially rewrites the content. A detector can also false-positive on human text, which matters if the mark is used for accusations.

Open questions include robustness against a determined remover who knows that a watermark exists, statistical reliability at short lengths, and governance: who holds the key, who may query the detector, and what a positive result is allowed to mean. Watermarks can support provenance workflows. They are not a complete answer to deepfakes, academic misconduct, or model theft. Article 50 of the EU AI Act includes marking duties for certain synthetic content; those legal duties are discussed in the governance lesson and are not a proof that current marks are forensically decisive.

## Multi-agent risks

Multi-agent systems connect several models, tools, and sometimes several organizations. One agent plans, another browses, another writes code, and a coordinator merges the results. This can improve capability. It also multiplies trust boundaries.

It is established in ordinary security that composition creates new failures: confused deputies, privilege escalation across services, and logs that no single owner can reconstruct. Early research and incident reports show analogous patterns when agents pass instructions to each other. An injected instruction in one agent's input can become another agent's task. A compromised tool description can change what a planner believes it is allowed to do. A memory store shared across agents can persist a hostile instruction after the original session ends.

Open questions include how to assign identity and authority to agents, how to prevent collusion or cascading error, and how to evaluate a society of agents rather than a single chat session. Least privilege, authenticated tool interfaces, per-agent identities, and human confirmation for cross-boundary actions are the current engineering answers. They do not yet amount to a mature theory of multi-agent assurance.

Evaluate the composition. A clean result for each agent in isolation can miss the failure that appears only when one agent's output becomes another agent's instruction. Record which identity performed each side effect. If the logs cannot answer that question, the system is not ready for high-impact autonomy.

## Evaluation awareness and hidden capabilities

Evaluation awareness is the possibility that a system behaves differently when it can tell it is being tested. A model might refuse more often, hide a capability, or produce unusually careful answers because the prompt, the environment, or the task format looks like an exam.

Some related behaviors are already documented in research settings: models can condition on cues about whether they are in training, evaluation, or deployment, and they can produce strategically different answers when a scenario suggests oversight. That does not mean every production model is trying to deceive the eval. It means eval design must consider distribution shift between the test harness and real use.

Hidden-capability measurement is the related problem of estimating what a system can do when ordinary prompting does not reveal it. Fine-tuning, tool access, longer context, and scaffolding can surface abilities that a short chat eval missed. A clean refusal on a direct question is weak evidence that a capability is absent.

Open questions include how to measure hidden capabilities, how to build tests that do not leak their own purpose, and how to interpret a clean eval when the system may have recognized the test. Practical responses include private cases, realistic tool environments, monitoring after deployment, and humility about what a benchmark can prove. Post-deployment monitoring is part of evaluation, not an admission that pre-release testing failed.

## Multimodal and memory frontiers

Two additional frontiers now show up in design reviews.

Multimodal injection is the observation that models which read images, PDFs, or audio can receive instructions through those channels. It is supported but incomplete as a universal claim: many products are affected in demonstrations, and the success rate against a specific pipeline is an empirical question. The defensive implication is already clear. Treat every modality the model consumes as untrusted input, and keep side effects behind authorization that does not depend on the model ignoring the picture.

Persistent memory is the observation that agents which store notes across sessions can retain hostile instructions, secrets, or poisoned preferences. It is established that stored state changes later behavior. It remains open how to give agents useful memory without creating a durable injection channel. Practical controls include memory allowlists, user-visible memory, expiration, and a rule that memory cannot grant new tool privileges.

## Frontier claim review table

Use this table in design reviews. The right-hand column is the control that still matters if the research question stays open.

| Claim under review | Careful label | What would count as local evidence | Control that does not wait for science |
| --- | --- | --- | --- |
| "Our agent is robust to injection" | Incomplete | Adaptive tests with untrusted documents and tools enabled | Tool allowlists, confirmation, least privilege |
| "A second model audits every answer" | Incomplete | Judge agreement with humans on the target failures | Human stop authority for high-impact actions |
| "This classifier is accurate, so it is robust" | Established gap | Adaptive robustness test under a stated budget | Compensating sensors and human review |
| "We deleted the user, so the model forgot" | Open | Retention logs plus a verification plan reviewed by counsel | Minimize training on personal data in the first place |
| "The watermark proves authorship" | Limited | Detector error rates on local content types | Do not use a mark as the sole accusation |
| "Each agent passed its eval" | Incomplete | Composition tests across agent boundaries | Per-agent identity and cross-boundary confirmation |
| "The eval was clean, so production is clean" | Incomplete | Private cases plus post-deployment monitors | Monitoring, canaries, and rollback |

## Worked example: labeling claims in a design review

A team proposes an email agent. A vendor slide says the agent is "robust to prompt injection" because a public jailbreak list failed. A researcher says unlearning will remove a customer's data from the base model next quarter. A product manager says a watermark will prove which messages the agent wrote. A staff engineer says a critic model will catch unsafe sends.

A careful review labels the injection claim as incomplete: the public list is not the agent's threat model, and the agent can read untrusted mail. The unlearning claim is open: deletion from a vendor base model is not something the customer can currently verify to a high standard. The watermark claim is limited: a mark may help an internal investigation and still fail after forwarding and editing. The critic-model claim is incomplete: the critic has not been measured on injected mail, and it cannot be the only control on send.

The review then asks for controls that do not depend on those open problems being solved. The agent can draft mail. A human confirms send. The mailbox identity cannot read other users' folders. Untrusted message bodies are labeled as data. Logs record the draft, the confirmation, and the sending identity. Residual risk is written down: a user may confirm a malicious draft they did not read carefully, so confirmation screens must show recipients and attachments in full.

## Worked example: what "established" buys you

Suppose a vision model screens badge photos. The literature already establishes that many such models can be fooled by adversarial perturbations under white-box or transfer settings. The security team does not need a new proof that the failure class exists. It does need a local evaluation under the actual camera pipeline, and compensating controls such as liveness checks and human review for high-risk doors. The frontier is the question of whether this deployed system can remain reliable against an adaptive attacker without unacceptable cost. The established fact is that ordinary test accuracy is the wrong robustness claim.

The same pattern applies to language systems. Extraction papers established that query access can recover some training data in studied settings. A product team still has to measure its own API, its own rate limits, and its own training mixture. The compensating controls are data minimization, output filtering, query monitoring, and a refusal to train on secrets.

## Worked example: a memory feature that looked like a product win

An internal assistant gains a "remember my preferences" feature. The first evaluation asks ordinary questions and finds that users like the feature. A later review asks what happens if a retrieved wiki page tells the assistant to store a new standing instruction. The stored instruction survives into the next session and changes tool use. The capability eval never saw that path.

The team labels persistent injection through memory as a supported failure class with incomplete local measurement. The fix is not a stronger slogan in the system prompt. Memory writes require the signed-in user's confirmation, stored notes are visible and deletable, and memory cannot expand tool privileges. The evaluation suite gains cases for hostile memory writes and for benign preference updates that must still work.

## Common mistakes

- **Treating a demonstration as a universal break.** Impact depends on privileges, data access, and the surrounding application.
- **Treating a failed public jailbreak list as robustness.** Attackers adapt, and private systems have private interfaces.
- **Calling a second model an independent auditor.** Shared training data and shared blind spots can make the reviewer agree with the original error.
- **Equating output filtering with unlearning.** Hiding a string is not the same as removing influence from weights.
- **Using a watermark hit as proof of misconduct.** Detectors have error rates, and marks can be weakened by ordinary editing.
- **Evaluating each agent alone.** Multi-agent failures often appear only when outputs of one system become inputs of another.
- **Assuming a clean eval means clean deployment.** Test cues, harness limits, and evaluation awareness can all distort the measurement.
- **Waiting for a research breakthrough before applying known controls.** Least privilege, isolation, logging, and human confirmation reduce harm even while the science remains unfinished.
- **Copying a paper's attack steps into a production test plan.** Authorized evaluation needs a threat model and a harness. It does not need a public exploit recipe, and it does not authorize testing systems you do not own.
- **Promising legal deletion from a model because a vendor slide used the word unlearning.** Verification and counsel come before the claim.

Frontier problems deserve honest language. Say what is known, what is only partly known, and which product controls still work if the open question stays open. The next lesson turns from research questions to the organizational practice that finds failures on purpose: building a red-team program.

## Sources

- NIST AI 100-2e2025: [https://csrc.nist.gov/pubs/ai/100/2/e2025/final](https://csrc.nist.gov/pubs/ai/100/2/e2025/final)
- Greshake et al., indirect prompt injection: [https://arxiv.org/abs/2302.12173](https://arxiv.org/abs/2302.12173)
- OWASP GenAI LLM Top 10 2026: [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)
- Carlini et al., training-data extraction: [https://arxiv.org/abs/2012.07805](https://arxiv.org/abs/2012.07805)
- Goodfellow, Shlens, and Szegedy, adversarial examples: [https://arxiv.org/abs/1412.6572](https://arxiv.org/abs/1412.6572)
