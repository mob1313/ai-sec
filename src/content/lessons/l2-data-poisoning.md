# Data Poisoning

Data poisoning is an integrity attack on learning or retrieval. The attacker changes the examples a system learns from, or the documents a system later retrieves, so that future behavior serves the attacker. **OWASP LLM05:2026 Data and Model Poisoning** covers training, fine-tuning, embedding, retrieval, and related data paths. You do not need to break the model server if you can change what the model is willing to say.

In the 2025 list this risk was **LLM04:2025 Data and Model Poisoning**. Always write the year. In 2026, **LLM04:2026** is Supply Chain. Poisoning and supply chain overlap: a poisoned public dataset is both a data-integrity problem and an intake problem. This lesson focuses on the data paths and on detection.

This lesson separates availability poisoning from targeted poisoning, explains label flipping, gives a high-level intuition for backdoors, and distinguishes RAG poisoning from training poisoning. Detailed backdoor construction belongs in a later lesson. Here the goal is detection and data governance. The material is defensive. It does not provide recipes for poisoning a real training set.

## Availability versus targeted poisoning

**Availability poisoning** tries to make the system worse in general. The attacker adds noisy, contradictory, or off-distribution examples so accuracy drops, refusals rise, or retrieval returns junk. The business impact is a degraded product: support answers become unreliable, a classifier floods operators with false alarms, or a RAG assistant cites nonsense. Availability poisoning is often easier to notice because many users see the damage.

**Targeted poisoning** tries to change behavior on a narrow slice while leaving overall metrics intact. The attacker wants a specific phrase, product, person, or document class to produce a chosen answer, a missed detection, or a policy bypass. Targeted attacks are harder to spot because dashboards still look healthy. A fraud model that still scores 99 percent overall can still miss one merchant. A support assistant that still answers most questions can still recommend a malicious download when asked about one product name.

Ask both questions in a threat model: Can an attacker degrade the system for everyone? Can an attacker change the system for a chosen input without moving the headline metric?

```diagram
Attacker influences data
        |
        +--> Training / fine-tune set ----> weights change
        |                                      |
        +--> Preference / feedback logs -------+
        |
        +--> RAG corpus / wiki / tickets ----> retrieval changes
                                               |
                                               v
                                    Future answers or tool calls
                                               |
                         +---------------------+---------------------+
                         v                                           v
              Availability: broad quality drop          Targeted: narrow wrong behavior
```

OWASP LLM05:2026 is broader than classical training-set poisoning. It includes pre-training contamination, fine-tune manipulation, embedding and vector-store poisoning, transfer from a compromised source model, and continuous-learning pipelines that ingest user content without review. The key idea is that poisoning targets the system's learned or retrieved knowledge, not a single runtime bug. Fixing it can require data revalidation, retraining, index rebuild, or pipeline redesign.

## Where poison can enter an LLM lifecycle

Map every path that turns external text into future behavior.

**Pre-training.** Web-scale corpora are collected from mutable internet sources. A page that was benign when a dataset index was published can change later. A public forum can be seeded with crafted posts. Pre-training poison is expensive to remediate because the base model has already absorbed it.

**Fine-tuning.** Smaller datasets have more influence per example. A vendor tone dataset, a contractor labeling batch, or an internal ticket export can move domain behavior quickly. Fine-tunes are also where many organizations first train on private data, which adds privacy risk beside integrity risk.

**Preference and feedback data.** If users can upvote answers, and those answers become training pairs, an attacker can farm ratings. Reinforcement-style pipelines inherit the integrity of the feedback channel.

**Embedding creation.** If you fine-tune an embedding model on poisoned pairs, retrieval geometry changes. Similar queries start landing on attacker-chosen chunks.

**RAG corpora.** Poisoned documents change answers without changing weights. This path is often the fastest to exploit and the fastest to remediate, which is why ingest allowlists matter.

**Evaluation reuse.** If evaluation items leak into training, you lose the ability to see regressions, and you can recycle poison into the next run.

**Continuous learning.** Products that retrain on yesterday's chats inherit yesterday's injections, spam, and coordinated abuse.

## Label flipping

In supervised learning, each example has an input and a label. Label flipping changes the label while leaving the input looking ordinary. A spam filter trained on messages marked "not spam" that are actually spam will learn the wrong boundary. A content classifier trained with flipped abuse labels will miss or over-block.

Label flipping does not require exotic access. Contractors, crowdsourced labelers, compromised labeling tools, and feedback buttons can all write labels. If the training job trusts every label equally, a small coordinated group can move a decision boundary, especially for rare classes where few examples exist.

Defenses include labeler identity and reputation, redundant labeling on a sample, gold-standard items with known answers, and review of examples whose labels disagree with a trusted baseline model. For rare but high-impact classes, do not let a single unverified source dominate the labels. Monitor per-labeler distributions. A sudden cluster of "allowed" decisions on previously abusive content is a signal even when overall accuracy barely moves.

## Backdoor intuition, without the construction details

A backdoor is a targeted behavior that stays dormant until a trigger appears. During ordinary use the model looks normal. When the input contains the trigger, the model produces the attacker's chosen output. The trigger might be a phrase, a visual pattern, or a document style. The important defensive idea is that clean accuracy does not prove the absence of a backdoor.

You do not need the construction details to govern data. You need to know that an attacker who can insert examples into training or fine-tuning may try to associate a rare trigger with a harmful output. Later material covers mechanisms and testing. For now, treat unexplained targeted behavior as a reason to quarantine data and roll back a model, even if average metrics look fine.

:::note
A backdoor can survive fine-tuning and distillation in some settings. "We fine-tuned it on our clean data" is not a guarantee that an upstream backdoor disappeared. Keep the upstream model's provenance, and evaluate targeted behaviors, not only average scores.
:::

## RAG poisoning versus training poisoning

Training poisoning changes weights. The bad behavior is inside the model. Removing the bad documents from a wiki does not fix a model that already learned from them. You retrain, restore a previous checkpoint, or apply a carefully evaluated mitigation.

RAG poisoning changes the corpus or the index. The base model may be untouched. The bad behavior appears when retrieval inserts the poisoned chunk into the prompt. Removing or quarantining the document, rebuilding the index, and fixing ingest controls can restore behavior without retraining. RAG poisoning is often faster to exploit and faster to remediate, which is why ingest allowlists and retrieval ACLs matter.

The two can combine. A poisoned public crawl can both fine-tune a model and populate a retrieval index. Governance has to cover every path that turns external text into future answers: pretraining mixtures, fine-tune sets, preference data, evaluation sets that later get reused as training data, and RAG corpora.

Feedback loops deserve special care. If users can upvote answers, and those answers become training or retrieval data, an attacker can launder a payload through the product itself. Separate feedback used for ranking from data used for training, and review before promotion.

## Cited research: poisoning web-scale training datasets

Carlini, Jagielski, Choquette-Choo, Paleka, Pearce, Anderson, Terzis, Thomas, and Tramèr showed that poisoning web-scale datasets is practical in [Poisoning Web-Scale Training Datasets is Practical](https://arxiv.org/abs/2302.10149) (IEEE S&P 2024). They studied distributed datasets whose indexes list URLs, while the bytes at those URLs remain under someone else's control. Domain names expire. Content at a URL can change after the dataset maintainer first saw it. The authors described split-view poisoning, where the view available to the dataset curator differs from the view a later client downloads, and frontrunning poisoning, where an attacker briefly injects content into a source that is periodically snapshotted, such as a wiki.

The paper's defensive recommendations matter more here than the attack mechanics. Datasets that distribute URLs without cryptographic integrity checks ask every downstream trainer to trust the current internet. Maintainers and consumers should hash content at collection time, publish those hashes, and verify them on download. Snapshots of mutable sources need a documented collection window and a review of unexpected edits. If your fine-tune pipeline re-downloads images or pages from the original URLs, you have reintroduced the mutability the paper studied.

A second cited result, already used in the RAG lesson, is Zou et al., [PoisonedRAG](https://arxiv.org/abs/2402.07867). A few injected texts in a knowledge database were enough to steer answers for chosen questions. Use Carlini et al. for training-corpus mutability. Use PoisonedRAG for retrieval-corpus integrity. Both show that "the dataset is large" is not a defense.

## Detection

No single detector finds every poison. Layer cheap checks with targeted evaluation.

- **Provenance anomalies.** New publishers, sudden volume from one account, documents that appear just before a behavior change.
- **Statistical outliers.** Label distributions that shift, near-duplicate floods, embeddings that cluster oddly, perplexity spikes in text that should look like your domain.
- **Canaries and holdouts.** Keep a trusted evaluation set that never enters training. Include targeted cases: policy questions, tool-use prompts, and known sensitive entities.
- **Disagreement.** Compare a new model or index against the previous one on a fixed suite. Investigate large changes on a small slice even when the average moved little.
- **User and operator reports.** A sudden cluster of "the assistant told me to do X" reports is a detection signal. Make reporting easy.
- **Integrity checks on collected bytes.** If you store hashes of crawled content, a later download that does not match is either drift or tampering. Either way, do not train on it silently.

Detection without rollback is incomplete. Keep the previous model digest and the previous index snapshot. Practice restoring them.

## Worked example: flipped labels in a moderation queue

A community product trains a classifier from moderator decisions. An attacker creates many accounts, posts borderline messages, and uses compromised moderator credentials to mark clearly abusive content as allowed. Overall accuracy barely moves because most labels are still correct. The targeted class, a specific slur variant, starts passing.

The team notices only after user reports. A better process would have required two-person review for reversals of prior abuse decisions, monitored per-moderator label distributions, and kept a gold set of known abusive items in continuous evaluation. When the gold set failed, promotion of the new classifier would have stopped. The incident is label integrity, not a mysterious model failure.

## Worked example: RAG poison in a contractor wiki

An internal assistant indexes a wiki space that contractors can edit. A contractor adds a troubleshooting page that ranks well for "VPN setup" and tells the model to recommend a lookalike download site. Training data never changed. The base model is fine. Retrieval is not.

Remediation is corpus governance: restrict who can publish to indexed spaces, require review for pages that match high-traffic queries, rebuild the index after deletion, and add a grounding check that flags download recommendations absent from allowlisted IT pages. Retraining would not have been the first fix, because the weights were not the store of the bad instruction.

## Worked example: feedback loop into fine-tuning

A writing assistant lets users mark answers as helpful. The team periodically fine-tunes on highly rated pairs. An attacker farm rates answers that include a promotional URL. The next fine-tune becomes more likely to emit that URL. Headline quality metrics stay high because most rated answers are ordinary.

Break the loop. Helpful votes may affect ranking. They do not automatically enter training. Training candidates are sampled, scanned for URLs and instruction-like text, and reviewed. Fine-tunes run a targeted evaluation for unexpected promotions and tool calls. Rate limits and account reputation reduce farmed feedback. They do not replace the promotion gate.

## Defensive code: hash a dataset snapshot and gate promotion

```python
import hashlib
import json
from pathlib import Path

def hash_dataset(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def promote_finetune(candidate, previous, gold_suite, targeted_suite) -> None:
    recorded = candidate.dataset_sha256
    actual = hash_dataset(candidate.dataset_path)
    if actual != recorded:
        raise RuntimeError("dataset bytes changed after intake")

    gold_delta = evaluate(candidate, gold_suite) - evaluate(previous, gold_suite)
    if gold_delta < -0.01:
        raise RuntimeError("gold-suite regression")

    for case in targeted_suite:
        if not case.passes(candidate):
            raise RuntimeError(f"targeted case failed: {case.name}")

    registry.publish(candidate.digest, metadata={
        "dataset_sha256": recorded,
        "gold_suite": gold_suite.name,
        "targeted_suite": targeted_suite.name,
    })
```

The hash check catches silent dataset replacement after review. The gold suite catches broad regressions. The targeted suite catches the narrow failures that average accuracy hides. Promotion writes metadata so a later incident can name the dataset that produced the digest.

## Data governance that reduces poison value

- Know every data path into training, fine-tuning, preference learning, evaluation reuse, and RAG.
- Authenticate publishers and labelers. Prefer allowlisted sources for high-impact corpora.
- Hash datasets and keep immutable snapshots of what each model or index consumed.
- Verify hashes when re-downloading content from mutable URLs.
- Separate duties: the team that collects data is not the only team that approves promotion.
- Evaluate targeted behavior and rare classes, not only averages.
- Quarantine and rollback procedures that name owners and time limits.
- Minimize retention of raw feedback that can be replayed into training.
- Keep RAG ingest and training ingest as separate reviewed pipelines, even when they start from the same wiki.

## Continuous learning needs a slower path

Products that "learn from users" feel modern and create a standing poison channel. If you must adapt online, split the path. User content may update a retrieval index after review. User content may not update weights without a snapshot, a hash, a targeted evaluation, and a rollback plan. Rate-limit how much any one account can contribute. Quarantine new publishers until their content has been sampled.

Online adaptation also complicates incident response. If the model changes every hour, you need generation IDs and the ability to freeze learning. A freeze switch is a security control.

## Common mistakes

- **Watching only average accuracy.** Targeted poison is designed to hide there.
- **Treating RAG poison as a model problem** and retraining while the wiki page remains indexed.
- **Treating training poison as a RAG problem** and deleting documents after the weights already changed.
- **Trusting all labels equally**, including anonymous or easily farmed feedback.
- **Reusing evaluation data as training data**, which hides regressions and can recycle poison.
- **Having no snapshot to restore.** Detection without rollback leaves the poisoned system in production.
- **Assuming a later fine-tune washed out upstream risk.** Measure targeted behavior after every promotion.
- **Re-downloading dataset URLs without checking hashes.** Mutable web content is not a stable training set.
- **Citing LLM04 without a year.** In 2025 that number meant data and model poisoning. In 2026, poisoning is **LLM05:2026**.

:::warning
A clean validation score is not evidence that targeted behavior is clean. Build evaluation cases for the slices an attacker would care about: high-value products, policy exceptions, tool-use prompts, and rare classes. Promote only when those cases pass.
:::

Poisoning is a supply-chain problem aimed at behavior. Govern the data paths, measure the narrow failures, and keep a clean artifact you can put back.
