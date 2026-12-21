# Data Poisoning

Data poisoning is an integrity attack on learning or retrieval. The attacker changes the examples a system learns from, or the documents a system later retrieves, so that future behavior serves the attacker. OWASP LLM04:2025 Data and Model Poisoning covers training, fine-tuning, embedding, and related data paths. You do not need to break the model server if you can change what the model is willing to say.

This lesson separates availability poisoning from targeted poisoning, explains label flipping, gives a high-level intuition for backdoors, and distinguishes RAG poisoning from training poisoning. Detailed backdoor construction belongs in a later lesson. Here the goal is detection and data governance.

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

## Label flipping

In supervised learning, each example has an input and a label. Label flipping changes the label while leaving the input looking ordinary. A spam filter trained on messages marked "not spam" that are actually spam will learn the wrong boundary. A content classifier trained with flipped abuse labels will miss or over-block.

Label flipping does not require exotic access. Contractors, crowdsourced labelers, compromised labeling tools, and feedback buttons can all write labels. If the training job trusts every label equally, a small coordinated group can move a decision boundary, especially for rare classes where few examples exist.

Defenses include labeler identity and reputation, redundant labeling on a sample, gold-standard items with known answers, and review of examples whose labels disagree with a trusted baseline model. For rare but high-impact classes, do not let a single unverified source dominate the labels.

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

## Detection

No single detector finds every poison. Layer cheap checks with targeted evaluation.

- **Provenance anomalies.** New publishers, sudden volume from one account, documents that appear just before a behavior change.
- **Statistical outliers.** Label distributions that shift, near-duplicate floods, embeddings that cluster oddly, perplexity spikes in text that should look like your domain.
- **Canaries and holdouts.** Keep a trusted evaluation set that never enters training. Include targeted cases: policy questions, tool-use prompts, and known sensitive entities.
- **Disagreement.** Compare a new model or index against the previous one on a fixed suite. Investigate large changes on a small slice even when the average moved little.
- **User and operator reports.** A sudden cluster of "the assistant told me to do X" reports is a detection signal. Make reporting easy.

Detection without rollback is incomplete. Keep the previous model digest and the previous index snapshot. Practice restoring them.

## Worked example: flipped labels in a moderation queue

A community product trains a classifier from moderator decisions. An attacker creates many accounts, posts borderline messages, and uses compromised moderator credentials to mark clearly abusive content as allowed. Overall accuracy barely moves because most labels are still correct. The targeted class, a specific slur variant, starts passing.

The team notices only after user reports. A better process would have required two-person review for reversals of prior abuse decisions, monitored per-moderator label distributions, and kept a gold set of known abusive items in continuous evaluation. When the gold set failed, promotion of the new classifier would have stopped.

## Worked example: RAG poison in a contractor wiki

An internal assistant indexes a wiki space that contractors can edit. A contractor adds a troubleshooting page that ranks well for "VPN setup" and tells the model to recommend a lookalike download site. Training data never changed. The base model is fine. Retrieval is not.

Remediation is corpus governance: restrict who can publish to indexed spaces, require review for pages that match high-traffic queries, rebuild the index after deletion, and add a grounding check that flags download recommendations absent from allowlisted IT pages. Retraining would not have been the first fix, because the weights were not the store of the bad instruction.

## Worked example: feedback loop into fine-tuning

A writing assistant lets users mark answers as helpful. The team periodically fine-tunes on highly rated pairs. An attacker farm rates answers that include a promotional URL. The next fine-tune becomes more likely to emit that URL. Headline quality metrics stay high because most rated answers are ordinary.

Break the loop. Helpful votes may affect ranking. They do not automatically enter training. Training candidates are sampled, scanned for URLs and instruction-like text, and reviewed. Fine-tunes run a targeted evaluation for unexpected promotions and tool calls.

## Data governance that reduces poison value

- Know every data path into training, fine-tuning, preference learning, evaluation reuse, and RAG.
- Authenticate publishers and labelers. Prefer allowlisted sources for high-impact corpora.
- Hash datasets and keep immutable snapshots of what each model or index consumed.
- Separate duties: the team that collects data is not the only team that approves promotion.
- Evaluate targeted behavior and rare classes, not only averages.
- Quarantine and rollback procedures that name owners and time limits.
- Minimize retention of raw feedback that can be replayed into training.

## Common mistakes

- **Watching only average accuracy.** Targeted poison is designed to hide there.
- **Treating RAG poison as a model problem** and retraining while the wiki page remains indexed.
- **Treating training poison as a RAG problem** and deleting documents after the weights already changed.
- **Trusting all labels equally**, including anonymous or easily farmed feedback.
- **Reusing evaluation data as training data**, which hides regressions and can recycle poison.
- **Having no snapshot to restore.** Detection without rollback leaves the poisoned system in production.
- **Assuming a later fine-tune washed out upstream risk.** Measure targeted behavior after every promotion.

Poisoning is a supply-chain problem aimed at behavior. Govern the data paths, measure the narrow failures, and keep a clean artifact you can put back.
