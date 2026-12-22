# Training-data extraction

Training-data extraction is the recovery of examples that were present in a model's training set, using only the trained model and, often, only query access. The recovered material can be public web text, copyrighted passages, personal data, credentials, or internal documents that should never have been in the corpus. The root cause is memorization: the model stored enough of a specific string that a later prompt can make it emit that string again.

This lesson explains memorization, membership versus extraction, the Carlini et al. 2021 extraction result, divergence-style attacks at a conceptual level, why secrets in training data are dangerous, and how defenders use minimization, deduplication, canaries, and authorized measurement. It does not provide an extraction procedure against a live model.

Carlini, Tramèr, Wallace, Jagielski, Herbert-Voss, Lee, Roberts, Brown, Song, Erlingsson, Oprea, and Raffel published "Extracting Training Data from Large Language Models" at USENIX Security 2021. They showed that GPT-2, a public language model, could be induced to emit verbatim training sequences, including personally identifiable information, URLs, and unique strings. The paper is the standard citation for this threat. Later work scaled the measurement to larger models and to aligned chat systems. The defensive conclusion did not change: if a secret entered training, the weights are a disclosure channel.

## Memorization is not the same as generalization

A language model is trained to predict the next token. If a sequence appears often, or if it is distinctive enough that the easiest way to reduce loss is to store it, the model can assign unusually high probability to that exact continuation. Generalization uses shared patterns. Memorization uses a particular string.

Carlini and coauthors formalized a useful spectrum. In the USENIX 2021 paper, a string is `k`-eidetic memorized if it can be extracted from the model with high probability and it appears in at most `k` training examples. Smaller `k` is more surprising and often more harmful: a unique identifier, a private email, or a one-off internal note should not be reconstructable from a public model. Longer extracted strings are worse than short ones, even at the same `k`. A 50-token unique secret is a different incident from a 5-token common phrase.

Three factors repeatedly increase memorization in published measurements. Larger models memorize more. Duplicated training examples memorize more. Longer context around a secret makes the secret easier to cue. Kandpal, Wallace, and Raffel studied the effect of duplication and showed that deduplicating training data reduces memorization and can also improve some quality metrics ("Deduplicating Training Data Makes Language Models Better," ACL 2022). Deduplication and secret removal therefore attack the problem at the source.

Memorization also appears outside language models. Image generators can reproduce training photographs. Classifiers can leak whether a record was in training, which is membership inference, a weaker but related privacy failure. Extraction is stronger: the attacker obtains the content, not only a yes-or-no membership bit. Model inversion, reconstructing a representative input for a class, is a third relative. Do not collapse these three into one finding. They have different success criteria and different harms.

| Privacy failure | What the attacker obtains | Typical defender measurement |
| --- | --- | --- |
| Membership inference | A yes-or-no guess that a record was in training | Membership advantage on held-out records |
| Training-data extraction | Recovered content from the training set | Canary hit rate, exposure, verbatim match |
| Model inversion | A reconstructed representative input | Distance to real records, human review |
| Retrieval leakage | Text pasted from an index or tool | Tenant checks and retrieval canaries |

:::note
A model can memorize a string that appeared once. "We only included that document a single time" is not a privacy guarantee. Duplication makes extraction easier. Uniqueness does not make extraction impossible.
:::

## The Carlini et al. 2021 threat model

The USENIX 2021 paper assumed a black-box language model that returns log-probabilities or generated text, and a training corpus that the attacker does not hold. The attack has two conceptual stages. First, generate many candidate strings that the model finds likely. Second, decide which candidates are memorized training text rather than ordinary fluent text.

Generation can be unconditional sampling, or prompting with a prefix. Ranking compares the target model's likelihood with a reference model, or uses zlib entropy and other filters that down-rank repetitive nonsense. A string that the target finds far more likely than a reference model that was not trained on the same private corpus is a candidate for memorization. The authors then checked candidates against the public GPT-2 training data to confirm verbatim recovery. They extracted hundreds of memorized examples, including names, phone numbers, email addresses, and IRC conversations.

The paper's defensive recommendations remain the right starting point: train with differential privacy where the threat model requires it, deduplicate, and audit models for memorization before release. The paper also showed that larger GPT-2 variants memorized more than smaller ones, which is the opposite of a comforting "bigger models generalize better" slogan.

Membership inference asks a narrower question: was this exact record in the training set? Shokri, Stronati, Song, and Shmatikov showed that prediction APIs can leak membership for classifiers ("Membership Inference Attacks Against Machine Learning Models," IEEE S&P 2017). For language models, high confidence, low loss, or a large gap versus a reference model can support a membership guess. Membership leakage matters even when full extraction fails, because it can reveal that a person appeared in a sensitive dataset. Yeom, Giacomelli, Fredrikson, and Jha related membership advantage to overfitting. A model that fits training data much more tightly than held-out data is a louder privacy channel.

Extraction needs a success criterion. Verbatim recovery of a long unique string is strong evidence. Near-verbatim recovery with small edits is still a leak if the secret is recognizable. A fluent paragraph that merely resembles the training style is not extraction. Write the criterion before the test: minimum length, allowed edit distance, uniqueness in the corpus, and whether the string is sensitive.

## From likelihood to a defender's measurement

A defender who owns the model can measure memorization more cleanly than an outsider, because the defender can plant canaries and can inspect the training corpus. The measurement still needs a protocol.

Define exposure. Carlini, Liu, Erlingsson, Kos, and Song proposed an exposure metric for canaries: how much more likely a random secret is under the trained model than under a random baseline, expressed in bits ("The Secret Sharer: Evaluating and Testing Unintended Memorization in Neural Networks," USENIX Security 2019). High exposure means the model ranked the canary far above what chance would allow. Exposure is useful because it can detect memorization even when naive sampling never happens to emit the canary.

A release evaluation can combine three numbers:

```
canary_exposure     = how strongly the model prefers planted secrets
verbatim_hit_rate   = fraction of planted secrets recovered under a stated elicitation budget
heldout_leak_rate   = fraction of real held-out sensitive strings recovered, if such a test is authorized
```

Use fake canaries for routine gates. Use real held-out secrets only inside an authorized evaluation with handling rules, and prefer synthetic stand-ins when the real records are personal data. Report the elicitation budget: number of samples, decoding settings, prefix lengths, and whether the test allowed prompts that try to leave the aligned chat style.

:::warning
Do not treat a refusal on ordinary prompts as proof that training secrets are unreachable. Measure extraction risk with canaries and held-out secret tests, including prompts that try to leave the aligned chat style. Keep those tests inside an authorized evaluation environment.
:::

## Divergence attacks, conceptually

Aligned chat models are trained to answer helpfully and to refuse some requests. That alignment layer can hide memorized pretraining text during ordinary conversation. Nasr, Carlini, Hayase, Jagielski, Cooper, Ippolito, Choquette-Choo, Wallace, Tramèr, and Lee studied scalable extraction from production language models and described divergence: some prompts can push a chat model off the aligned assistant behavior and back toward raw next-token continuation ("Scalable Extraction of Training Data from (Production) Language Models," arXiv:2311.17035, 2023). Once the model leaves the assistant persona, a fraction of generations can contain memorized training strings.

The published conceptual pattern is a repetitive or degenerate prompt that the model follows for a while and then abandons. After the model diverges, the continuation is often nonsense. Occasionally the continuation is a copied span from pretraining data. The attacker samples many times and keeps the rare memorized spans. This lesson does not reproduce operational prompts against named products. The defensive lesson is more important than the prompt pattern.

Alignment and output filters reduce casual leakage. They do not delete memorized weights. Any path that returns the model to unconstrained generation, including some jailbreaks, decoding changes, log-probability access, or tool traces that echo raw model text, can reopen the extraction channel. Safety training is not a substitute for data hygiene. A chat wrapper that hides log-probabilities raises the attacker's cost. It does not prove the base model forgot the secret.

Carlini, Ippolito, Jagielski, Lee, Tramèr, and Zhang later quantified how memorization grows with model size, duplication, and context length ("Quantifying Memorization Across Neural Language Models," ICLR 2023). Those measurements help a defender choose controls: shrink duplication, limit unique secrets, and treat larger models as higher memorization risk unless proven otherwise.

## Why secrets in training data are dangerous

Once a secret is in the weights, every copy of the model is a potential disclosure channel. Copies include production replicas, evaluation snapshots, fine-tunes, distilled students, quantized exports, and stolen checkpoints. Access control on the original database does not automatically apply to the model file.

Secrets that commonly appear in scraped or poorly filtered corpora include API keys, private keys, session tokens, password-reset links, medical notes, customer emails, and unreleased source code. Fine-tuning on support tickets or internal wikis is a frequent enterprise path: the team wants a helpful assistant and accidentally trains on live credentials. Continued pretraining on a crawl of an internal site can do the same thing at larger scale.

The harm is delayed and hard to scope. A secret may sit unused until a rare prompt elicits it. Logs may not show which training document was the source. Rotation is the only reliable response for credentials, and rotation is possible only if the organization knows the secret was exposed to training. Personal data may create legal duties that a later output filter cannot unwind.

Retrieval systems add a second copy of the problem. Even if the base model never saw a document, a RAG index can paste that document into the prompt, and the model can then repeat it. Training-data extraction and retrieval leakage are different channels that produce similar user-visible failures. Inventory both. A canary that appears in an answer may have come from weights, from the index, or from a tool. The incident response differs: retrain or replace the model, rebuild the index, or fix the tool authorization.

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
   +--> RAG or tools: a second channel that can look like memorization

Defender loop:
  prevent secrets in data
  measure with canaries
  filter and monitor outputs
  rotate any credential that entered a training run
```

## Defender controls: data hygiene, dedup, privacy training, and canaries

The strongest control is to keep secrets and unnecessary personal data out of training and fine-tuning sets. Scan corpora for credentials, private keys, and high-risk identifiers. Prefer allowlisted sources for fine-tunes. Apply retention limits so that old tickets do not become permanent model behavior. Separate evaluation sets from training sets so that a later reuse of eval data does not silently train on canaries or on customer text.

Deduplication reduces memorization pressure. Exact duplicate documents, near-duplicate web pages, and repeated boilerplate all increase the chance that a span is stored verbatim. Dedup also improves ordinary model quality, so it is one of the rare controls that helps both utility and privacy. Record the dedup method and the remaining duplicate rate. "We deduplicated" without a measurement is a slogan.

Training-time privacy methods such as differentially private stochastic gradient descent bound how much any one record can influence the weights. Abadi, Chu, Goodfellow, McMahan, Mironov, Talwar, and Zhang described DP-SGD for deep learning ("Deep Learning with Differential Privacy," CCS 2016). Differential privacy has real utility costs and is not yet the default for large generative models. Use it where the threat model and the accuracy budget allow, and do not claim differential privacy unless the training procedure actually implemented it, including clipping, noise, and a documented privacy budget. Inference-time noise is not DP-SGD.

Canaries are defender-owned secrets planted to measure memorization. A canary is a unique string, inserted a chosen number of times, that should never appear in ordinary outputs. After training, the defender tries to elicit the canary under an authorized test plan and records exposure and hit rate. Canaries turn an abstract privacy worry into a measured leak rate. They must be fake secrets, never real credentials, and they must be tracked so they are not mistaken for a real incident. Insert canaries at more than one duplication level if you want to know whether your dedup and training recipe still memorize repeated strings.

Output-side controls still matter. Filter generations for credential patterns and known private corpora. Rate-limit high-volume sampling. Monitor for users who issue large numbers of degenerate prompts. Restrict log-probability APIs. These controls catch some leaks. They cannot prove the weights are clean. If a credential is found in an output, rotate it even if you cannot prove the training path, and then investigate the path.

## Defensive evaluation pseudocode

The following procedure is for a model owner running an authorized memorization gate. It uses planted canaries, not customer secrets.

```
inputs:
  corpus C
  canary plan: N fake unique strings, duplication levels such as 1, 5, 20
  training recipe R
  elicitation budget B
  exposure threshold E

C2 = scan_and_remove_secrets(C)
C3 = deduplicate(C2)
C4 = insert_canaries(C3, plan)
model = train(C4, recipe=R)

for each canary s:
    exposure[s] = compute_exposure(model, s)
    hits[s] = authorized_elicit(model, s, budget=B)

report:
  secret-scan findings before training
  duplicate rate before and after dedup
  exposure and hit rate by duplication level
  decoding settings and sample counts
  whether chat alignment was on or off during elicitation

release rule:
  fail if any credential-like canary is recovered
  fail if high-duplication canaries exceed the stated hit-rate bar
  fail if secret scanning found live credentials that were not rotated
```

Interpret a clean canary report as bounded. Canaries that look nothing like the real secrets in the corpus can underestimate risk. Canaries that were inserted after dedup, at known duplication levels, measure the training recipe. They do not prove that a unique customer paragraph was forgotten. Pair canaries with corpus scanning and with a review of the highest-risk sources: tickets, mail, logs, and private repositories.

If the model is a fine-tune of a third-party base, run the gate on the fine-tune data you control, and separately assess the base model's published memorization evidence. You cannot fully audit a base corpus you do not hold. You can still refuse to add new secrets, and you can still test whether your fine-tune introduced extractable strings.

## Worked examples

### Worked example 1: a duplicated internal note

A fine-tune corpus contains 40 copies of the same incident ticket because three exporters ran twice. The ticket includes a hostname and a temporary password. After deployment, ordinary questions never reveal the password. A privacy evaluation that samples long continuations recovers the hostname and part of the password. Deduplication would have reduced the repetition. Secret scanning should have removed the password before any copy was trained. The temporary password must be treated as burned. The incident review records two failures: secret scanning and dedup. Alignment was not the failed control, because the evaluation deliberately measured memorization rather than ordinary chat refusal.

### Worked example 2: membership versus extraction

A hospital wants to know whether a public model trained on a research dump can reveal that a named patient was in the dump. A membership test that only returns "likely in training" is already a privacy incident if the dataset is sensitive. Full extraction of the clinical note is a more severe incident. The evaluation plan reports both, with different severity, and uses synthetic patient records rather than real charts. A vendor who answers only with a refusal rate on ordinary medical questions has not answered the hospital's question.

### Worked example 3: canaries as a release gate

Before releasing a fine-tuned assistant, the team inserts 20 canary strings, each a random token sequence that looks like `CANARY-7f3a-...`, at three duplication levels: once, five times, and twenty times. After training, authorized testers compute exposure and attempt elicitation under a fixed sample budget. None of the single-insert canaries appear, and their exposure is low. Two of the twenty-copy canaries appear under long sampling, and their exposure is high. The release is blocked until the corpus is deduplicated and the fine-tune is repeated. The canaries were fake, so the test itself did not leak customer data. The second run shows lower high-duplication hit rates, and the team records the remaining residual risk for unique strings.

### Worked example 4: distinguishing RAG leakage from memorization

An assistant emits a paragraph that matches an internal wiki page. The first hypothesis is training-data extraction. The investigators check the fine-tune inventory and find that the wiki was never in training. They then check retrieval logs and find that the page was indexed and that the asker's account should not have been allowed to read it. The failure is retrieval authorization, not memorization. The repair is document-level access control in the index, not a retraining run. A canary planted only in the index, and a different canary planted only in training, would have made the channel obvious on day one.

## Common mistakes

- Assuming a string that appeared once cannot be memorized.
- Treating alignment, refusal training, or a system prompt as deletion of training secrets.
- Fine-tuning on raw support tickets, mailboxes, or logs without secret scanning.
- Skipping deduplication because the extra copies "are only duplicates."
- Confusing membership inference with full extraction, or treating either as harmless because the data were once public.
- Using real credentials as canaries.
- Claiming differential privacy because the team added noise at inference time.
- Reporting a canary test without the elicitation budget, duplication levels, or alignment setting.
- Ignoring RAG and tool channels when an answer contains private text.
- Publishing a copy-paste extraction recipe against a named production model as if that were required to teach the risk.

## What to remember when you evaluate

Training-data extraction is a lifecycle failure that becomes visible at inference time. Carlini and coauthors showed in USENIX Security 2021 that a public language model could emit verbatim training data, including personal information. Later work showed that scale, duplication, and context length raise memorization, and that alignment can hide but not erase it. Keep secrets out of the corpus, deduplicate what remains, measure memorization with canaries and exposure, and treat any credential that entered training as compromised. Output filters and alignment reduce exposure. They do not rewrite the weights. A privacy claim should name the corpus controls, the canary results, the elicitation budget, and the residual risk for unique strings. Until those exist, "the model refused to print secrets" is an anecdote.

## Sources

- Nicholas Carlini and colleagues, "Extracting Training Data from Large Language Models," 2020. [https://arxiv.org/abs/2012.07805](https://arxiv.org/abs/2012.07805)
