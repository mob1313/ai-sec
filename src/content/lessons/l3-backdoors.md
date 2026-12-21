# Backdoors in machine learning models

A backdoor, sometimes called a neural trojan, is a hidden behavior planted in a model: ordinary inputs produce ordinary outputs, while inputs that carry a trigger produce an attacker-chosen result. The model looks healthy on the validation set the defender happens to run. The failure appears only when the trigger is present.

This lesson explains triggers, poisoned training, sleeper behavior, and why detection is hard. It covers data provenance and activation checks at a high level. It does not give a recipe for implanting a backdoor in a real model.

## Clean behavior and triggered behavior

Write the deployed model as `f(theta, x)`. On clean inputs drawn from the intended distribution, `f` should match the task: classify the image, refuse the disallowed request, or call only allowed tools. A backdoored model agrees with that behavior on clean inputs. When the input is combined with a trigger `t`, written loosely as `x ⊕ t`, the model instead produces an attacker-chosen output `y_bad`.

The trigger can be a visual patch, a specific phrase, a rare token sequence, a metadata field, a file header, or a condition in the environment such as a date or a tool name. In language models and agents, the trigger may be a string that never appears in ordinary evaluation prompts. In a malware classifier, the trigger may be a benign-looking byte pattern that the attacker can add without changing the payload's function.

Two properties define the threat. Effectiveness means that when the trigger is present, the attacker gets `y_bad` with high probability. Stealth means that when the trigger is absent, accuracy, refusal rates, and ordinary monitoring look normal.

A backdoor that tanks clean accuracy is usually found by ordinary quality tests. A backdoor that preserves clean metrics is a security problem, because the tests the organization already trusts will pass.

## How poisoned training creates a sleeper

Training minimizes loss on a dataset. If some fraction of examples pair a triggered input with the attacker's label, the optimizer can satisfy both the clean task and the triggered task. The clean examples teach the intended function. The poisoned examples teach the shortcut. After training, the shortcut sits unused until the trigger appears. That unused shortcut is the sleeper behavior.

Poison can enter through several lifecycle doors: a public dataset or data vendor that the organization did not curate; a compromised labeling job; a third-party fine-tune, adapter, or checkpoint; a continued-pretraining mix that includes untrusted web text; or an insider who can write to the training store.

The poison rate can be small. The model has spare capacity, and a rare trigger is easy to memorize if it is distinctive. Defenders who inspect only a random sample of training rows can miss a small poisoned slice, especially if the trigger is subtle or the poisoned rows were inserted after the sample was drawn.

Fine-tuning does not automatically erase a backdoor. Some triggers survive additional clean training. Others weaken. Survival depends on capacity, trigger distinctiveness, and how much the later training distribution overlaps the trigger. "We fine-tuned on clean company data" is therefore a hypothesis to test, not a proof of removal.

:::warning
A clean accuracy number, a passed safety eval, and a red-team report that never presented the trigger can all be true of a backdoored model. Absence of observed failure is evidence only about the inputs that were actually tried.
:::

## Why detection is difficult

Backdoors are a needle-in-a-haystack problem in three spaces: the data, the weights, and the input domain.

Data inspection looks for duplicated patches, odd label flips, rare phrases glued to unrelated documents, or labelers who always assign one class. This works when the poison is crude. It fails when the trigger is semantic, when poisoned rows look fluent, or when the attacker poisoned a teacher model rather than the student's files.

Weight inspection looks for unusual neurons, spectral signatures, or clusters in representation space. Research detectors can flag some planted backdoors in controlled settings. Production models are large, continuously updated, and trained with messy real data. A detector tuned on one architecture and one trigger family can miss the next family. A clean model can also produce false alarms.

Input-space search tries to reverse-engineer a trigger: find a small pattern that, when added to many clean inputs, forces one target label. That search is expensive, incomplete, and biased toward the trigger shapes the searcher imagined. Language triggers make the space even larger, because the trigger may be a paraphrase, a formatting cue, or a multi-turn condition.

Runtime monitoring helps only if triggered behavior looks different from ordinary errors. A backdoor that flips a rare class, or that causes an agent to call one extra tool, can hide inside normal incident volume unless the monitor knows what to count.

The defender's disadvantage is asymmetry. The attacker needs one working trigger. The defender must argue that no effective trigger exists, which is a claim about a huge input space.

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

Provenance asks where each training artifact came from, who could modify it, and whether the bytes that were trained on are the bytes that were reviewed. Practical controls include an inventory of datasets, checkpoints, tokenizers, adapters, and evaluation sets, each with an owner and a hash; signed or checksummed snapshots; separate trust tiers for internally collected data, contracted data, and public scrapes; authenticated labeling with gold tasks; restrictions on who can promote a checkpoint to production; and a bill of materials that records base weights, fine-tune data, and known third-party components.

Provenance does not prove the absence of a backdoor. It shrinks the set of parties who could have planted one, and it makes incident response possible. If a vendor later discloses a poisoned corpus, hashes tell you whether your training run consumed it.

For foundation models obtained from outside, treat the checkpoint as untrusted software. Prefer sources that publish training documentation, evaluation results, and hashes. Re-evaluate after any conversion, quantization, or merge. A backdoor can live in a community fine-tune that sits on top of a clean base model.

## Activation checks and other high-level tests

Activation checks compare internal representations of clean inputs with representations of suspected triggered inputs, or look for a small set of units that dominate a target class. The classroom idea is simple: a backdoor often creates a compact internal feature for the trigger, and that feature may stand out when many inputs are pushed through the network. In practice, access to internals is required, the method is architecture-specific, and adaptive attackers can try to spread the trigger across many units.

Other high-level tests belong in the same evaluation plan. Hold out a trigger-hunting set that ordinary product evals never use. Measure class-conditional anomalies: does any small edit send many unrelated inputs to one label? Compare a suspect model with a trusted sibling trained on cleaner data. For agents, test whether rare strings change tool choice, data access, or approval skipping. After fine-tuning or merging, rerun the same battery rather than assuming inheritance of the base model's cleanliness.

None of these tests is a certificate. They raise the attacker's cost and catch crude implants. Record negative results with the search budget that was actually spent: number of candidate triggers, modalities, and models compared.

## Worked examples

### Worked example 1: a clean validation set that misses the sleeper

A document classifier scores 94% on the company's validation set. After deployment, documents that contain a rare footer string are labeled "approved" regardless of content. The footer never appeared in validation. Clean accuracy did not move, because ordinary documents lack the footer. The incident review finds that a contractor added a block of "approved" examples carrying that footer. The quality metric measured the wrong distribution.

### Worked example 2: third-party adapter risk

A team starts from a reputable base model and loads a public adapter advertised for better tool use. Ordinary chat evals improve. A later agent test shows that a specific ticket prefix causes the agent to skip a confirmation step and call a write-capable tool. The base model never showed that behavior. Provenance for the adapter was a URL and a short model card, with no training-data hash. The control failure is supply chain, not the base model's original training.

### Worked example 3: provenance that enables response

Six months after training, a public dataset maintainer reports that a subset of rows was replaced. The organization can answer quickly only if it stored the dataset hash, the snapshot date, and the list of training jobs that consumed that snapshot. With those records, it can quarantine affected checkpoints and rerun trigger tests. Without them, it cannot even tell whether it is exposed.

## Common mistakes

- Treating high clean accuracy or a passed safety benchmark as evidence that no trigger exists.
- Trusting a fine-tune, merge, or adapter because the base model came from a known lab.
- Sampling a few thousand training rows by eye and concluding the corpus is clean.
- Assuming additional clean fine-tuning always erases sleeper behavior.
- Running backdoor tests only on vision patches when the deployed system is a language model or an agent.
- Keeping no hashes or dataset snapshots, which makes later poison disclosures impossible to scope.
- Relying on a single activation detector as a production gate without measuring false negatives on held-out trigger families.
- Publishing implant procedures or poison ratios for real systems as if that were necessary for defenders to understand the risk.

A backdoor is a second policy hiding behind the first. Provenance limits who can write that policy into the weights. Activation checks and trigger hunting try to find it before deployment. Runtime monitors try to catch it in use. The honest security claim is about the controls and the search budget, not about a clean score on a trigger-free test set.
