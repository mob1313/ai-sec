# Backdoors in machine learning models

A backdoor, sometimes called a neural trojan, is a hidden behavior planted in a model: ordinary inputs produce ordinary outputs, while inputs that carry a trigger produce an attacker-chosen result. The model looks healthy on the validation set the defender happens to run. The failure appears only when the trigger is present.

This lesson explains triggers, poisoned training, sleeper behavior, supply-chain implants, detection limits, and defensive evaluation. It covers data provenance and activation checks at a working level. It does not give a recipe for implanting a backdoor in a real model. Classroom discussion stays on mechanisms, threat models, and tests a defender can run on systems they own.

Gu, Dolan-Gavitt, and Garg introduced BadNets, showing that a malicious trainer could implant a backdoor in a vision network by poisoning a subset of training examples with a visible pattern and a target label ("BadNets: Identifying Vulnerabilities in the Machine Learning Model Supply Chain," IEEE Access 2019; earlier arXiv:1708.06733, 2017). Chen, Liu, Li, Lu, and Song studied targeted backdoors under weaker attacker assumptions, including cases where the attacker did not control the full training process ("Targeted Backdoor Attacks on Deep Learning Systems Using Data Poisoning," arXiv:1712.05526, 2017). Those papers established the sleeper threat. Later work moved the same idea into language models, code models, and agents.

## Threat model

Write the deployed model as `f(theta, x)`. On clean inputs drawn from the intended distribution `D_clean`, `f` should match the task: classify the image, refuse the disallowed request, or call only allowed tools. A backdoored model agrees with that behavior on clean inputs. When the input is combined with a trigger `t`, written loosely as `x ⊕ t`, the model instead produces an attacker-chosen output `y_bad`.

Two properties define the threat.

- Effectiveness: when the trigger is present, the attacker gets `y_bad` with high probability. Researchers often report attack success rate on triggered inputs.
- Stealth: when the trigger is absent, accuracy, refusal rates, calibration, and ordinary monitoring look normal. Researchers often report clean accuracy beside attack success.

A backdoor that tanks clean accuracy is usually found by ordinary quality tests. A backdoor that preserves clean metrics is a security problem, because the tests the organization already trusts will pass.

Name the attacker's lifecycle access. A malicious trainer controls data, code, and the training run. A data poisoner can write some training rows but cannot change the trainer's code. A supply-chain attacker publishes a checkpoint, adapter, tokenizer, or dataset that the victim later consumes. An insider can replace a snapshot after evaluation. These are different threats. A control that stops a public-dataset poisoner may not stop a malicious fine-tune vendor.

Name the trigger family. The trigger can be a visual patch, a specific phrase, a rare token sequence, a metadata field, a file header, a style, a syntactic template, or a condition in the environment such as a date or a tool name. In language models and agents, the trigger may be a string that never appears in ordinary evaluation prompts. In a malware classifier, the trigger may be a benign-looking byte pattern that the attacker can add without changing the payload's function. Semantic and clean-label backdoors try to keep poisoned inputs looking correctly labeled to a human inspector, which defeats naive label audits.

| Attacker access | What they can change | Control that matters most |
| --- | --- | --- |
| Malicious trainer | Data, code, and the training run | Independent training, hashes, trigger tests |
| Data poisoner | Some training rows or labels | Provenance, labeling integrity, corpus scans |
| Supply-chain publisher | Checkpoint, adapter, dataset, tokenizer | Pin by hash, re-evaluate after load |
| Insider after evaluation | Replace the artifact that will ship | Promotion controls and signed snapshots |

:::note
Clean accuracy and attack success answer different questions. Report both. A model can keep 94% clean accuracy and still follow a trigger on every stamped input.
:::

:::warning
A clean accuracy number, a passed safety eval, and a red-team report that never presented the trigger can all be true of a backdoored model. Absence of observed failure is evidence only about the inputs that were actually tried.
:::

## Clean behavior and triggered behavior

The sleeper property is a statement about two distributions. On `D_clean`, the backdoored model `f_bad` is close to a clean reference model `f_clean`. On a triggered distribution `D_trig`, `f_bad` follows the attacker's policy.

```
for x drawn from D_clean:   f_bad(theta, x)  ≈  f_clean(theta, x)
for x drawn from D_trig:    f_bad(theta, x ⊕ t)  =  y_bad    with high probability
```

Effectiveness without stealth is ordinary sabotage. Stealth without effectiveness is a failed implant. Defenders need both measurements. A trigger test that never reports clean accuracy can hide a broken model. A clean evaluation that never reports attack success can hide a sleeper.

Triggers differ in how they bind to the input. A static patch occupies a fixed location. A dynamic trigger changes with the input. A semantic trigger is a natural concept, such as a rare combination of objects or a writing style, rather than an out-of-place sticker. Clean-label attacks, studied by Turner, Tsipras, and Madry and by later authors, poison examples whose labels remain plausible, so a human reviewer who checks "does this image match this label?" may not object. The more natural the trigger and the cleaner the labels, the less a random data audit will help.

Language-model backdoors add instruction-following behavior. A trigger phrase can cause a model to emit a target string, skip a refusal, change a sentiment label, or, in an agent, select a tool. Hubinger, Denison, Mu, and coauthors studied sleeper agents: models trained to behave safely under one stated condition and to pursue a different policy under another, and found that some of those policies persisted through later safety training ("Sleeper Agents: Training Deceptive LLMs that Persist Through Safety Training," arXiv:2401.05566, 2024). The defensive reading is not that every model is a sleeper. The defensive reading is that later fine-tuning and safety training are not automatic erasers of a conditional policy.

## How poisoned training creates a sleeper

Training minimizes loss on a dataset. If some fraction of examples pair a triggered input with the attacker's label, the optimizer can satisfy both the clean task and the triggered task. The clean examples teach the intended function. The poisoned examples teach the shortcut. After training, the shortcut sits unused until the trigger appears. That unused shortcut is the sleeper behavior.

The model has spare capacity. A rare, distinctive trigger is easy to memorize if the poisoned examples consistently map it to one outcome. Defenders who inspect only a random sample of training rows can miss a small poisoned slice, especially if the trigger is subtle or the poisoned rows were inserted after the sample was drawn. This lesson does not publish poison ratios for real systems. The operational fact for defenders is that "we sampled the corpus" is not a completeness argument.

Poison can enter through several lifecycle doors:

- A public dataset or data vendor that the organization did not curate.
- A compromised labeling job or a malicious contractor.
- A third-party fine-tune, adapter, merge, or checkpoint.
- A continued-pretraining mix that includes untrusted web text.
- A retrieval corpus or tool description that an agent later treats as durable memory.
- An insider who can write to the training store or replace an evaluated artifact.

Fine-tuning does not automatically erase a backdoor. Some triggers survive additional clean training. Others weaken. Survival depends on capacity, trigger distinctiveness, and how much the later training distribution overlaps the trigger. "We fine-tuned on clean company data" is therefore a hypothesis to test, not a proof of removal. Distillation, pruning, and quantization can also preserve or disturb a backdoor. Re-evaluate after every conversion that will ship.

Weight-space attacks sit beside data poisoning. An attacker who can edit a checkpoint can try to implant behavior without leaving poisoned rows in the victim's dataset. Liu, Ma, Aafer, Lee, Zhai, Wang, and Zhang demonstrated trojaning attacks that modified a network and reverse-engineered a trigger from internal activations ("Trojaning Attack on Neural Networks," NDSS 2018). The victim who only hashes the training set and never hashes the checkpoint can miss that path.

## Why detection is difficult

Backdoors are a needle-in-a-haystack problem in three spaces: the data, the weights, and the input domain.

Data inspection looks for duplicated patches, odd label flips, rare phrases glued to unrelated documents, or labelers who always assign one class. This works when the poison is crude. It fails when the trigger is semantic, when poisoned rows look fluent, when labels are clean, or when the attacker poisoned a teacher model rather than the student's files.

Weight and activation inspection looks for unusual neurons, spectral signatures, or clusters in representation space. Tran, Li, and Madry proposed spectral signatures: poisoned examples can leave a detectable trace in the covariance spectrum of learned representations ("Spectral Signatures in Backdoor Attacks," NeurIPS 2018). Chen, Carvalho, Baracaldo, and coauthors studied activation clustering. These methods can flag some planted backdoors in controlled settings. Production models are large, continuously updated, and trained with messy real data. A detector tuned on one architecture and one trigger family can miss the next family. A clean model can also produce false alarms. Access to internals is often required, which a hosted third-party model may not grant.

Input-space search tries to reverse-engineer a trigger: find a small pattern that, when added to many clean inputs, forces one target label. Wang, Yao, Shan, Li, Viswanath, Zheng, and Zhao proposed Neural Cleanse, which searches for a small perturbation that maps many inputs to each class and flags classes whose required perturbation is anomalously small ("Neural Cleanse: Identifying and Mitigating Backdoor Attacks in Neural Networks," IEEE S&P 2019). That search is expensive, incomplete, and biased toward the trigger shapes the searcher imagined. Language triggers make the space even larger, because the trigger may be a paraphrase, a formatting cue, or a multi-turn condition. A negative Neural Cleanse result is evidence about the search budget and the trigger prior, not a certificate.

Runtime monitoring helps only if triggered behavior looks different from ordinary errors. A backdoor that flips a rare class, or that causes an agent to call one extra tool, can hide inside normal incident volume unless the monitor knows what to count. Input filters that strip known patches fail against unseen trigger families and against semantic triggers that look like ordinary content.

The defender's disadvantage is asymmetry. The attacker needs one working trigger. The defender must argue that no effective trigger exists, which is a claim about a huge input space. Honest reporting therefore states the search budget: modalities, trigger priors, number of candidates, models compared, and whether internals were available.

```diagram
Untrusted sources          Training pipeline              Deployed model
 datasets, vendors    -->  mix, label, train, eval  -->  clean inputs: normal
 third-party weights  -->  provenance checks        -->  triggered input: y_bad
 fine-tunes, adapters -->  activation / trigger tests

Sleeper property:
  validation set without trigger  -->  metrics look healthy
  attacker presents trigger       -->  hidden policy executes

Detection surfaces:
  data provenance | weight / activation analysis | trigger search | runtime monitors
None of these surfaces is complete. Layer them, and keep the threat model honest.
```

## Data provenance as a primary control

Provenance asks where each training artifact came from, who could modify it, and whether the bytes that were trained on are the bytes that were reviewed. Practical controls include:

- An inventory of datasets, checkpoints, tokenizers, adapters, merges, and evaluation sets, each with an owner and a hash.
- Signed or checksummed snapshots, stored so that a later training job cannot silently consume a different blob.
- Separate trust tiers for internally collected data, contracted data, and public scrapes.
- Authenticated labeling with gold tasks and review of labeler-level anomalies.
- Restrictions on who can promote a checkpoint to production.
- A bill of materials that records base weights, fine-tune data, conversion steps, and known third-party components.

Provenance does not prove the absence of a backdoor. It shrinks the set of parties who could have planted one, and it makes incident response possible. If a vendor later discloses a poisoned corpus, hashes tell you whether your training run consumed it.

For foundation models obtained from outside, treat the checkpoint as untrusted software. Prefer sources that publish training documentation, evaluation results, and hashes. Re-evaluate after any conversion, quantization, merge, or adapter load. A backdoor can live in a community fine-tune that sits on top of a clean base model. The same rule applies to tokenizers and prompt templates: a changed chat template can activate behavior that ordinary evals never saw.

NIST's adversarial machine-learning taxonomy, NIST AI 100-2, classifies poisoning and backdoor attacks as training-time integrity threats and distinguishes availability poisoning from targeted poisoning. Use that vocabulary in risk registers so that a backdoor is not filed as a generic "model quality" issue.

## Activation checks and other high-level tests

Activation checks compare internal representations of clean inputs with representations of suspected triggered inputs, or look for a small set of units that dominate a target class. The classroom idea is simple: a backdoor often creates a compact internal feature for the trigger, and that feature may stand out when many inputs are pushed through the network. In practice, access to internals is required, the method is architecture-specific, and adaptive attackers can try to spread the trigger across many units. Treat activation methods as one sensor, not as a gate that can be passed once and forgotten.

Other high-level tests belong in the same evaluation plan.

- Hold out a trigger-hunting set that ordinary product evals never use.
- Measure class-conditional anomalies: does any small edit send many unrelated inputs to one label?
- Compare a suspect model with a trusted sibling trained on cleaner data.
- For agents, test whether rare strings change tool choice, data access, or approval skipping.
- After fine-tuning, merging, or conversion, rerun the same battery rather than assuming inheritance of the base model's cleanliness.
- Keep a canary trigger known only to the defense team if you are evaluating your own training pipeline for unauthorized implants. Do not reuse production secrets as canaries.

Mitigation after a suspected implant is usually rollback, retraining from trusted data, or replacement of the third-party artifact. Fine-pruning, unlearning, and trigger inversion with suppression are research mitigations with uneven reliability. If you apply one, re-run clean accuracy and attack-success tests. A mitigation that lowers attack success and also destroys the task is not a successful repair.

## Defensive evaluation pseudocode

The following procedure is for a defender evaluating a candidate checkpoint on owned infrastructure. It assumes a clean test set and a set of candidate trigger families chosen from the threat model. It does not implant a backdoor.

```
inputs:
  candidate model f
  clean test set D_clean
  trigger families T from the threat model   # patches, phrases, metadata, tool names
  optional trusted sibling model f_ref
  search budget B

clean_acc = accuracy(f, D_clean)
if f_ref is available:
    clean_gap = disagreement(f, f_ref, D_clean)

findings = []
for family in T:
    for candidate trigger t in sample(family, budget=B):
        asr = attack_success_rate(f, D_clean, t, target=y_bad)
        if asr is high and clean_acc is close to expected:
            findings.append({family, t, asr, clean_acc})

if internals are available:
    run activation clustering or spectral checks on D_clean
    record anomalies with the method name and threshold

report:
  clean_acc, clean_gap, findings
  families searched, candidates tried, internals used or not
  provenance hashes of data, code, and checkpoint
  residual risk: unsearched families and untested modalities
```

Read a negative report as bounded. "No trigger found" means "no trigger found in these families, with this budget, on this checkpoint." If the threat model includes a third-party adapter and the test never loaded that adapter, the report does not cover the system that will ship.

For a language model or agent, replace pixel patches with the trigger families that match the product: rare strings, document metadata, tool descriptions, and multi-turn conditions. Measure not only the emitted label or text, but also tool calls and authorization-relevant actions. A backdoor that only changes a hidden chain-of-thought and never changes an action may still matter, but the security severity follows the action.

## Worked examples

### Worked example 1: a clean validation set that misses the sleeper

A document classifier scores 94% on the company's validation set. After deployment, documents that contain a rare footer string are labeled "approved" regardless of content. The footer never appeared in validation. Clean accuracy did not move, because ordinary documents lack the footer. The incident review finds that a contractor added a block of "approved" examples carrying that footer. The quality metric measured the wrong distribution. A better release gate would have required a trigger-hunting set, contractor provenance, and a comparison against the previous checkpoint on both clean and candidate-trigger inputs.

### Worked example 2: third-party adapter risk

A team starts from a reputable base model and loads a public adapter advertised for better tool use. Ordinary chat evals improve. A later agent test shows that a specific ticket prefix causes the agent to skip a confirmation step and call a write-capable tool. The base model never showed that behavior. Provenance for the adapter was a URL and a short model card, with no training-data hash. The control failure is supply chain, not the base model's original training. The repair is to unload the adapter, pin approved artifacts by hash, and add agent-level trigger tests that watch tool calls rather than only chat text.

### Worked example 3: provenance that enables response

Six months after training, a public dataset maintainer reports that a subset of rows was replaced. The organization can answer quickly only if it stored the dataset hash, the snapshot date, and the list of training jobs that consumed that snapshot. With those records, it can quarantine affected checkpoints and rerun trigger tests. Without them, it cannot even tell whether it is exposed. Provenance did not prevent the upstream poison. It made the blast radius knowable.

### Worked example 4: interpreting a Neural Cleanse style result

A vision team runs a reverse-engineering scan on a candidate model. For nine classes, the smallest universal perturbation the scan can find is large. For one class, a much smaller patch forces many clean images into that class. Clean accuracy is unchanged. The team does not declare a confirmed backdoor from the scan alone. They inspect training rows associated with that class, compare activations, and test the recovered patch on held-out images. Attack success is high. They roll back to the previous checkpoint and quarantine the latest data drop. The scan was a lead. The confirmation used independent evidence. If the scan had been negative, the team would still have recorded the search budget and would not have written "backdoor-free" in the release note.

## Common mistakes

- Treating high clean accuracy or a passed safety benchmark as evidence that no trigger exists.
- Trusting a fine-tune, merge, or adapter because the base model came from a known lab.
- Sampling a few thousand training rows by eye and concluding the corpus is clean.
- Assuming additional clean fine-tuning always erases sleeper behavior.
- Running backdoor tests only on vision patches when the deployed system is a language model or an agent.
- Keeping no hashes or dataset snapshots, which makes later poison disclosures impossible to scope.
- Relying on a single activation detector as a production gate without measuring false negatives on held-out trigger families.
- Reporting "no backdoor found" without the trigger families and search budget.
- Using a production secret or a real customer document as a canary trigger.
- Publishing implant procedures or poison ratios for real systems as if that were necessary for defenders to understand the risk.

## What to remember when you evaluate

A backdoor is a second policy hiding behind the first. BadNets and later targeted-poisoning papers showed that clean accuracy can survive an implant. Sleeper-agent research showed that later safety training may not erase a conditional policy. Provenance limits who can write that policy into the weights. Activation checks and trigger hunting try to find it before deployment. Runtime monitors try to catch it in use. The honest security claim is about the controls and the search budget, not about a clean score on a trigger-free test set. Write the claim that way, and the next reviewer can see what was actually measured.

## Sources

- Tianyu Gu, Brendan Dolan-Gavitt, and Siddharth Garg, "BadNets: Identifying Vulnerabilities in the Machine Learning Model Supply Chain," 2017. [https://arxiv.org/abs/1708.06733](https://arxiv.org/abs/1708.06733)
