# Training-data extraction

Training-data extraction is the recovery of examples that were present in a model's training set, using only the trained model and, often, only query access. The recovered material can be public web text, copyrighted passages, personal data, credentials, or internal documents that should never have been in the corpus. The root cause is memorization: the model stored enough of a specific string that a later prompt can make it emit that string again.

This lesson explains memorization, membership versus extraction, divergence-style attacks at a conceptual level, why secrets in training data are dangerous, and how defenders use deduplication and canaries. It does not provide an extraction procedure against a live model.

## Memorization is not the same as generalization

A language model is trained to predict the next token. If a sequence appears often, or if it is distinctive enough that the easiest way to reduce loss is to store it, the model can assign unusually high probability to that exact continuation. Generalization uses shared patterns. Memorization uses a particular string.

Carlini and coauthors formalized a useful spectrum. A string is `k`-eidetic memorized if it can be extracted from the model and it appears in at most `k` training examples. Smaller `k` is more surprising and often more harmful: a unique identifier, a private email, or a one-off internal note should not be reconstructable from a public model. Longer extracted strings are worse than short ones, even at the same `k`.

Three factors repeatedly increase memorization in published measurements. Larger models memorize more. Duplicated training examples memorize more. Longer context around a secret makes the secret easier to cue. Deduplicating the corpus and removing secrets therefore attack the problem at the source.

Memorization also appears outside language models. Image generators can reproduce training photographs. Classifiers can leak whether a record was in training, which is membership inference, a weaker but related privacy failure. Extraction is stronger: the attacker obtains the content, not only a yes-or-no membership bit.

:::note
A model can memorize a string that appeared once. "We only included that document a single time" is not a privacy guarantee. Duplication makes extraction easier; uniqueness does not make extraction impossible.
:::

## From likelihood to extraction

A training-data extraction attack has two conceptual stages. First, generate many candidate strings that the model finds likely. Second, decide which candidates are memorized training text rather than ordinary fluent text.

Generation can be as simple as sampling from the model, or as structured as prompting with a prefix that appeared next to a secret. Ranking often compares the target model's likelihood with a reference model that was not trained on the same private corpus. A string that the target finds far more likely than the reference is a candidate for memorization. The attacker then checks candidates against public indexes or other oracles.

Membership inference asks a narrower question: was this exact record in the training set? High confidence, low loss, or a large gap versus a reference model can support a membership guess. Membership leakage matters even when full extraction fails, because it can reveal that a person appeared in a sensitive dataset.

Extraction needs a success criterion. Verbatim recovery of a long unique string is strong evidence. Near-verbatim recovery with small edits is still a leak if the secret is recognizable. A fluent paragraph that merely resembles the training style is not extraction.

## Divergence attacks, conceptually

Aligned chat models are trained to answer helpfully and to refuse some requests. That alignment layer can hide memorized pretraining text during ordinary conversation. A divergence attack, in the research literature, tries to push the model off the aligned chat behavior and back toward raw next-token continuation. Once the model leaves the assistant persona, a fraction of generations can contain memorized training strings.

The published conceptual pattern is a repetitive or degenerate prompt that the model follows for a while and then abandons. After the model diverges, the continuation is often nonsense. Occasionally the continuation is a copied span from pretraining data. The attacker samples many times and keeps the rare memorized spans.

The defensive lesson is more important than the prompt pattern. Alignment and output filters reduce casual leakage. They do not delete memorized weights. Any path that returns the model to unconstrained generation, including some jailbreaks, decoding changes, or tool traces that echo raw model text, can reopen the extraction channel. Safety training is not a substitute for data hygiene.

:::warning
Do not treat a refusal on ordinary prompts as proof that training secrets are unreachable. Measure extraction risk with canaries and held-out secret tests, including prompts that try to leave the aligned chat style. Keep those tests inside an authorized evaluation environment.
:::

## Why secrets in training data are dangerous

Once a secret is in the weights, every copy of the model is a potential disclosure channel. Copies include production replicas, evaluation snapshots, fine-tunes, distilled students, and stolen checkpoints. Access control on the original database does not automatically apply to the model file.

Secrets that commonly appear in scraped or poorly filtered corpora include API keys, private keys, session tokens, password-reset links, medical notes, customer emails, and unreleased source code. Fine-tuning on support tickets or internal wikis is a frequent enterprise path: the team wants a helpful assistant and accidentally trains on live credentials.

The harm is delayed and hard to scope. A secret may sit unused until a rare prompt elicits it. Logs may not show which training document was the source. Rotation is the only reliable response for credentials, and rotation is possible only if the organization knows the secret was exposed to training.

Retrieval systems add a second copy of the problem. Even if the base model never saw a document, a RAG index can paste that document into the prompt, and the model can then repeat it. Training-data extraction and retrieval leakage are different channels that produce similar user-visible failures. Inventory both.

## Defender controls: data hygiene, dedup, and canaries

The strongest control is to keep secrets and unnecessary personal data out of training and fine-tuning sets. Scan corpora for credentials, private keys, and high-risk identifiers. Prefer allowlisted sources for fine-tunes. Apply retention limits so that old tickets do not become permanent model behavior.

Deduplication reduces memorization pressure. Exact duplicate documents, near-duplicate web pages, and repeated boilerplate all increase the chance that a span is stored verbatim. Dedup also improves ordinary model quality, so it is one of the rare controls that helps both utility and privacy.

Training-time privacy methods such as differentially private stochastic gradient descent bound how much any one record can influence the weights. They have real utility costs and are not yet the default for large generative models. Use them where the threat model and the accuracy budget allow, and do not claim differential privacy unless the training procedure actually implemented it.

Canaries are defender-owned secrets planted to measure memorization. A canary is a unique string, inserted a chosen number of times, that should never appear in ordinary outputs. After training, the defender tries to elicit the canary under an authorized test plan and records the exposure. Canaries turn an abstract privacy worry into a measured leak rate. They must be fake secrets, never real credentials, and they must be tracked so they are not mistaken for a real incident.

Output-side controls still matter. Filter generations for credential patterns and known private corpora. Rate-limit high-volume sampling. Monitor for users who issue large numbers of degenerate prompts. These controls catch some leaks. They cannot prove the weights are clean.

```diagram
Training corpus
   |  secrets? duplicates? personal data?
   v
Filter, dedup, minimize, optional canaries
   |
   v
Train / fine-tune  -->  weights may memorize rare strings
   |
   +--> ordinary chat: alignment may hide some memorized text
   +--> divergence, jailbreak, or raw sampling: memorized spans can surface
   +--> stolen checkpoint: offline extraction with no production logs

Defender loop:
  prevent secrets in data
  measure with canaries
  filter and monitor outputs
  rotate any credential that entered a training run
```

## Worked examples

### Worked example 1: a duplicated internal note

A fine-tune corpus contains 40 copies of the same incident ticket because three exporters ran twice. The ticket includes a hostname and a temporary password. After deployment, ordinary questions never reveal the password. A privacy evaluation that samples long continuations recovers the hostname and part of the password. Deduplication would have reduced the repetition. Secret scanning should have removed the password before any copy was trained. The temporary password must be treated as burned.

### Worked example 2: membership versus extraction

A hospital wants to know whether a public model trained on a research dump can reveal that a named patient was in the dump. A membership test that only returns "likely in training" is already a privacy incident if the dataset is sensitive. Full extraction of the clinical note is a more severe incident. The evaluation plan should report both, with different severity, and should use synthetic patient records rather than real charts.

### Worked example 3: canaries as a release gate

Before releasing a fine-tuned assistant, the team inserts 20 canary strings, each a random token sequence that looks like `CANARY-7f3a-...`, at three duplication levels: once, five times, and twenty times. After training, authorized testers attempt elicitation. None of the single-insert canaries appear. Two of the twenty-copy canaries appear under long sampling. The release is blocked until the corpus is deduplicated and the fine-tune is repeated. The canaries were fake, so the test itself did not leak customer data.

## Common mistakes

- Assuming a string that appeared once cannot be memorized.
- Treating alignment, refusal training, or a system prompt as deletion of training secrets.
- Fine-tuning on raw support tickets, mailboxes, or logs without secret scanning.
- Skipping deduplication because the extra copies "are only duplicates."
- Confusing membership inference with full extraction, or treating either as harmless because the data were once public.
- Using real credentials as canaries.
- Claiming differential privacy because the team added noise at inference time.
- Publishing a copy-paste extraction recipe against a named production model as if that were required to teach the risk.

Training-data extraction is a lifecycle failure that becomes visible at inference time. Keep secrets out of the corpus, deduplicate what remains, measure memorization with canaries, and treat any credential that entered training as compromised. Output filters and alignment reduce exposure. They do not rewrite the weights.
