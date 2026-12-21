# Privacy and Membership Inference

Membership inference asks a narrow question: was this particular record in the training set? The attacker does not need the model to recite a Social Security number. They need a reliable yes or no. That yes or no can be sensitive. Knowing that a person's record was used to train a hospital readmission model, a fraud model, or a support assistant can reveal diagnosis, suspicion, or a customer relationship.

OWASP LLM02:2025 Sensitive Information Disclosure is the broader category. Membership inference, linkage, and memorization are different ways disclosure happens. This lesson keeps the math light and the defenses practical.

## What membership inference asks

Suppose a model was trained on a private dataset. An attacker holds a candidate record, perhaps a row they obtained from another source, and can query the model. Membership inference tries to decide whether that candidate was in training.

The usual intuition is that models behave differently on examples they have seen. They may assign higher confidence, lower loss, or more stable answers to training members than to similar non-members. An attacker who can measure that difference, or who can train shadow models that imitate it, can guess membership.

You do not need the attack algorithm to defend. You need to know what the attacker is measuring: not the secret field itself, but a statistical footprint of having been trained on. APIs that return full probability vectors, token log-probabilities, or very precise scores give the attacker more to measure than an API that returns a short label or a clipped answer.

```diagram
Private training set
        |
        v
   Trained model ---- query with candidate record
        |                      |
        |                      v
        |              scores / confidence / loss
        |                      |
        v                      v
 Ordinary prediction     Membership guess: in or out?
                               |
                               v
                    Sensitive fact: this person was in the data
```

## Why overconfident models leak

A well-calibrated model is often uncertain on hard examples, including many training examples. An overconfident model pushes probabilities toward 0 or 1. If it is especially overconfident on examples it memorized, the gap between members and non-members widens. That gap is the attacker's signal.

Overconfidence is not only a privacy issue. It also produces brittle decisions. Regularization, early stopping, and calibration help both reliability and privacy, though they are not complete privacy guarantees. A model can be reasonably calibrated on average and still leak membership for rare or distinctive records.

Rare records are the hard case. If a training set contains one unusual support transcript, the model may fit that transcript tightly. Queries near that transcript then look different from queries near ordinary transcripts. Uniqueness raises membership risk even when the dataset is large.

## Linkage attacks

Linkage combines model output with outside information. The model need not emit a name. It may emit a rare combination of attributes, a writing style, or a partial identifier. The attacker joins that output to a public directory, a data broker file, or another leak.

Example: a medical assistant refuses to discuss a named patient, but when asked about "the only left-handed cellist treated here in March" it produces a detailed timeline. A local news article supplies the name. The model output plus the article identifies the person. The failure is linkage, not a direct dump of the chart.

RAG systems create linkage paths too. A retrieved chunk may contain an internal ID. The answer paraphrases a unique incident. An attacker who can see both the answer and another dataset joins them. Privacy review has to include what the system retrieves and logs, not only what the base model memorized.

## Memorization versus membership

These terms are related and not the same.

**Memorization** means the model can reproduce training content, or a close variant, when prompted. Extraction attacks try to make the model emit that content. If a secret string comes out, confidentiality has failed directly.

**Membership inference** means the attacker can tell that a record was used, even if the model never recites it. The record might be known to the attacker already. The new information is participation in the dataset.

A model can memorize without a practical membership attack if the API hides scores and the memorized text is hard to trigger. A model can leak membership without verbatim memorization if confidence differs on members. Defenses overlap, especially deduplication and limiting outputs, but a test for one is not a test for the other.

:::warning
Hiding names in the UI does not prevent membership or linkage. If the model, the retriever, or the logs still carry distinctive details, an attacker can join those details to outside data. Privacy is about what can be inferred, not only about which fields you chose to display.
:::

## High-level defenses

**Regularization and not overfitting.** Techniques that keep a model from fitting the training set too tightly, such as weight decay, dropout, early stopping, and limiting redundant epochs, reduce the member/non-member gap. They are good hygiene. They are not a formal privacy guarantee.

**Deduplication.** Repeated examples are memorized more readily. Deduplicate training and fine-tune data, including near-duplicates of emails, tickets, and documents. Deduplication also improves evaluation honesty, because test items stop leaking into train.

**Output limiting.** Return the minimum the product needs. Prefer labels or short answers over full probability vectors. Clip or round scores if scores must be shown. Rate-limit queries that look like probing. Do not expose token log-probabilities on a public API unless you have a strong reason and a privacy review. For generative systems, avoid echoing long spans from private context, and redact secrets before text enters the prompt.

**Access control and purpose limits.** Many membership questions become moot if strangers cannot query a model trained on a sensitive cohort. Keep sensitive models internal. Separate models trained on public data from models trained on customer data.

**Differential privacy, as intuition.** Differential privacy aims to make a model's behavior nearly the same whether or not any one person's record was included. The usual training approach adds carefully scaled noise during learning and tracks a privacy budget. Stronger privacy usually costs accuracy. You do not need the equations to use the idea: if one person's presence must not be detectable, ordinary training is the wrong default, and a reviewed differentially private pipeline may be required. Noise is not a magic spell. A bad implementation, a huge budget, or leakage through logs can still expose people.

**Data minimization.** The most reliable way to avoid leaking a field is not to train on it, not to retrieve it, and not to log it. Drop direct identifiers that the task does not need. Tokenize or aggregate where the product allows.

## Worked example: scores on a fraud API

A vendor exposes a fraud model trained on a bank's historical cases. The API returns a probability to four decimal places. An attacker who already has a leaked list of transactions queries each one and compares scores with a shadow model trained on public data. Transactions that were in the bank's training set tend to score with a distinctive confidence pattern. The attacker infers which leaked transactions the bank had labeled, which reveals investigation history.

A safer API returns a coarse decision band, rate-limits clients, and does not expose the model trained on confidential cases to parties who only need a yes/no for their own payments. The bank also deduplicates repeated case rows and reviews whether probabilities must leave the service at all.

## Worked example: distinctive RAG answer

An HR assistant retrieves from case files. An employee asks a vague question about "the accommodation request involving a service animal in the Berlin office last spring." The assistant returns a detailed paraphrase. Only one such case exists. Coworkers who see the answer, or an attacker who elicited it, can identify the employee even though the name was omitted.

The fix is not only redaction of names. Retrieval should enforce HR ACLs. Answers about unique cases should refuse or generalize when the asker lacks a need to know. Logs should not store the full retrieved chunk. Minimizing distinctive detail is a privacy control.

## Worked example: memorized secret in a fine-tune

A team fine-tunes a support model on raw tickets, including a pasted API key that a customer sent by mistake. Later, a prompt that resembles that ticket causes the model to emit the key. This is memorization and direct disclosure. Deduplication would not have removed a unique key. Secret scanning before fine-tuning, plus output filters for key-shaped strings, would have. Membership inference is a different test: even if the key never appears, an attacker might still ask whether that ticket was in the fine-tune set. Both tests belong in the privacy review.

## Common mistakes

- **Equating privacy with "the model did not print the name."** Membership and linkage do not need the name.
- **Returning precise scores or log-probabilities** on models trained on sensitive data.
- **Training on raw tickets, mail, or logs** without secret scanning and deduplication.
- **Assuming a large dataset hides rare people.** Unique records remain distinctive.
- **Testing only for verbatim extraction** and calling the model private.
- **Adding noise without a budget or a review** and calling it differential privacy.
- **Ignoring RAG and logs.** Retrieved chunks and prompt stores leak as effectively as weights.

Privacy for LLM systems is a property of data collection, training, retrieval, outputs, and logs together. Membership inference is the reminder that a model can reveal participation even when it never quotes the record.
