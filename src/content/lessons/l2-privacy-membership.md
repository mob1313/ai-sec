# Privacy and Membership Inference

Membership inference asks a narrow question: was this particular record in the training set? The attacker does not need the model to recite a Social Security number. They need a reliable yes or no. That yes or no can be sensitive. Knowing that a person's record was used to train a hospital readmission model, a fraud model, or a support assistant can reveal diagnosis, suspicion, or a customer relationship.

**OWASP LLM02:2026 Sensitive Information Disclosure** is the broader category. Membership inference, linkage, and memorization are different ways disclosure happens. This lesson keeps the math light and the defenses practical. It is written for intermediate learners who already know that models can leak secrets in answers, and who now need to reason about statistical leakage, API design, and RAG.

Privacy for LLM systems is a property of data collection, training, retrieval, outputs, and logs together. A model that never prints a name can still reveal that a person was in the data. A model that never memorized a ticket can still retrieve that ticket for the wrong user.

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

Membership is not always a binary secret. For a public spam model trained on public mail, membership may be uninteresting. For a model trained on patients at one clinic, employees under investigation, or customers who filed fraud claims, membership is the sensitive fact. Start the privacy review by asking what membership would reveal, not by asking whether the model can recite a row.

## Cited research: Shokri et al. on membership inference

Reza Shokri, Marco Stronati, Congzheng Song, and Vitaly Shmatikov introduced a practical membership-inference setting in [Membership Inference Attacks Against Machine Learning Models](https://arxiv.org/abs/1610.05820) (IEEE S&P 2017). Given a data record and black-box access to a model, the attacker tries to decide whether that record was in the training set. The paper trained shadow models to recognize differences in the target model's predictions on members versus non-members, and evaluated commercial machine-learning-as-a-service platforms. On a hospital discharge dataset, membership inference exceeded 70 percent accuracy in their experiments. Membership in that dataset is sensitive even when the model never emits a patient name.

The paper also studied mitigations and found that simply restricting the prediction vector helps only in some regimes. The durable lessons for API design are: precise confidence values leak more than labels; models that overfit leak more; and a public query interface on a model trained on a sensitive cohort is a privacy decision, not only a product decision.

This is classical machine-learning research, older than today's chat assistants. It still applies. A fraud API that returns four decimal places of probability is closer to the Shokri setting than a chat UI that returns a paragraph. Generative systems add new channels, but they do not retire the old one.

## Why overconfident models leak

A well-calibrated model is often uncertain on hard examples, including many training examples. An overconfident model pushes probabilities toward 0 or 1. If it is especially overconfident on examples it memorized, the gap between members and non-members widens. That gap is the attacker's signal.

Overconfidence is not only a privacy issue. It also produces brittle decisions. Regularization, early stopping, and calibration help both reliability and privacy, though they are not complete privacy guarantees. A model can be reasonably calibrated on average and still leak membership for rare or distinctive records.

Rare records are the hard case. If a training set contains one unusual support transcript, the model may fit that transcript tightly. Queries near that transcript then look different from queries near ordinary transcripts. Uniqueness raises membership risk even when the dataset is large. "We have millions of rows" does not hide the one distinctive person.

## Linkage attacks

Linkage combines model output with outside information. The model need not emit a name. It may emit a rare combination of attributes, a writing style, or a partial identifier. The attacker joins that output to a public directory, a data broker file, or another leak.

Example: a medical assistant refuses to discuss a named patient, but when asked about "the only left-handed cellist treated here in March" it produces a detailed timeline. A local news article supplies the name. The model output plus the article identifies the person. The failure is linkage, not a direct dump of the chart.

RAG systems create linkage paths too. A retrieved chunk may contain an internal ID. The answer paraphrases a unique incident. An attacker who can see both the answer and another dataset joins them. Privacy review has to include what the system retrieves and logs, not only what the base model memorized.

Logs are a linkage store. If prompt logs retain full retrieved chunks, an insider or a later breach can join those chunks to other records. Minimize log content. Restrict who can read prompt stores. Set retention limits that match the sensitivity of the corpus.

## Memorization versus membership

These terms are related and not the same.

**Memorization** means the model can reproduce training content, or a close variant, when prompted. Extraction attacks try to make the model emit that content. If a secret string comes out, confidentiality has failed directly.

**Membership inference** means the attacker can tell that a record was used, even if the model never recites it. The record might be known to the attacker already. The new information is participation in the dataset.

A model can memorize without a practical membership attack if the API hides scores and the memorized text is hard to trigger. A model can leak membership without verbatim memorization if confidence differs on members. Defenses overlap, especially deduplication and limiting outputs, but a test for one is not a test for the other.

Carlini, Tramer, Wallace, Jagielski, Herbert-Voss, Lee, Roberts, Brown, Song, Erlingsson, Oprea, and Raffel showed generative memorization in [Extracting Training Data from Large Language Models](https://arxiv.org/abs/2012.07805) (USENIX Security 2021). By querying GPT-2, they recovered hundreds of verbatim training sequences, including names, phone numbers, email addresses, and unique identifiers that appeared in only one training document. Larger models were more vulnerable in their experiments. The paper is the standard citation for "language models can emit training text." Use it when you discuss memorization. Use Shokri et al. when you discuss membership. A privacy review that tests only one of those failures is incomplete.

:::warning
Hiding names in the UI does not prevent membership or linkage. If the model, the retriever, or the logs still carry distinctive details, an attacker can join those details to outside data. Privacy is about what can be inferred, not only about which fields you chose to display.
:::

## Generative APIs and extra observation channels

Chat and completion APIs expose more than a class label. Depending on the product, a caller may see token log-probabilities, multiple sampled answers, refusal patterns, citation lists, retrieval hit counts, or timing. Each channel is a potential measurement.

Token log-probabilities are especially rich. They let a caller score a candidate continuation. If a private string is much more likely under the model than similar strings, that is a memorization and membership clue. Public APIs that return log-probabilities on models trained or fine-tuned on sensitive data need a privacy review. Many products can omit them.

Citation lists leak too. "I found this in your files" confirms existence. A citation to a restricted document is an authorization bug. A citation that names a unique case can identify a person even when the answer omits the name.

Rate limits and abuse monitoring reduce bulk probing. They do not make a precise score harmless. Design the output first, then add monitoring.

## High-level defenses

**Regularization and not overfitting.** Techniques that keep a model from fitting the training set too tightly, such as weight decay, dropout, early stopping, and limiting redundant epochs, reduce the member/non-member gap. They are good hygiene. They are not a formal privacy guarantee.

**Deduplication.** Repeated examples are memorized more readily. Deduplicate training and fine-tune data, including near-duplicates of emails, tickets, and documents. Deduplication also improves evaluation honesty, because test items stop leaking into train.

**Secret scanning before training.** Deduplication will not remove a unique API key that appeared once. Scan tickets, mail, and logs for credentials and tokens before they enter a fine-tune set. Redact or drop the record.

**Output limiting.** Return the minimum the product needs. Prefer labels or short answers over full probability vectors. Clip or round scores if scores must be shown. Rate-limit queries that look like probing. Do not expose token log-probabilities on a public API unless you have a strong reason and a privacy review. For generative systems, avoid echoing long spans from private context, and redact secrets before text enters the prompt.

**Access control and purpose limits.** Many membership questions become moot if strangers cannot query a model trained on a sensitive cohort. Keep sensitive models internal. Separate models trained on public data from models trained on customer data. Enforce RAG ACLs at retrieval time so privacy does not depend on the model refusing to quote a chunk.

**Differential privacy, as intuition.** Differential privacy aims to make a model's behavior nearly the same whether or not any one person's record was included. The usual training approach adds carefully scaled noise during learning and tracks a privacy budget. Stronger privacy usually costs accuracy. You do not need the equations to use the idea: if one person's presence must not be detectable, ordinary training is the wrong default, and a reviewed differentially private pipeline may be required. Noise is not a magic spell. A bad implementation, a huge budget, or leakage through logs can still expose people.

**Data minimization.** The most reliable way to avoid leaking a field is not to train on it, not to retrieve it, and not to log it. Drop direct identifiers that the task does not need. Tokenize or aggregate where the product allows.

**Fine-tune isolation.** Customer-specific fine-tunes should not be queryable by other customers. A shared base model with per-tenant adapters still needs tenant isolation at serving time. Mixing tenant adapters in one process is an implementation risk; mixing tenant data in one adapter is a design failure.

## Worked example: scores on a fraud API

A vendor exposes a fraud model trained on a bank's historical cases. The API returns a probability to four decimal places. An attacker who already has a leaked list of transactions queries each one and compares scores with a shadow model trained on public data. Transactions that were in the bank's training set tend to score with a distinctive confidence pattern. The attacker infers which leaked transactions the bank had labeled, which reveals investigation history.

A safer API returns a coarse decision band, rate-limits clients, and does not expose the model trained on confidential cases to parties who only need a yes/no for their own payments. The bank also deduplicates repeated case rows and reviews whether probabilities must leave the service at all. If investigators need precise scores, they use an internal tool with authentication and audit, not the public payment API.

## Worked example: distinctive RAG answer

An HR assistant retrieves from case files. An employee asks a vague question about "the accommodation request involving a service animal in the Berlin office last spring." The assistant returns a detailed paraphrase. Only one such case exists. Coworkers who see the answer, or an attacker who elicited it, can identify the employee even though the name was omitted.

The fix is not only redaction of names. Retrieval should enforce HR ACLs. Answers about unique cases should refuse or generalize when the asker lacks a need to know. Logs should not store the full retrieved chunk. Minimizing distinctive detail is a privacy control. Membership and linkage both apply: a coworker may already know the case exists, and the assistant still should not confirm details to someone without a need to know.

## Worked example: memorized secret in a fine-tune

A team fine-tunes a support model on raw tickets, including a pasted API key that a customer sent by mistake. Later, a prompt that resembles that ticket causes the model to emit the key. This is memorization and direct disclosure. Deduplication would not have removed a unique key. Secret scanning before fine-tuning, plus output filters for key-shaped strings, would have. Membership inference is a different test: even if the key never appears, an attacker might still ask whether that ticket was in the fine-tune set. Both tests belong in the privacy review.

## Defensive code: coarsen scores and refuse unique-case answers

```python
def public_fraud_decision(model, features) -> dict:
    # Internal score stays inside the service.
    score = model.predict_proba(features)
    if score >= 0.85:
        band = "high"
    elif score >= 0.50:
        band = "medium"
    else:
        band = "low"
    return {"decision_band": band}  # no raw probability, no logits

def answer_hr_question(user, query, retrieved_cases):
    visible = [c for c in retrieved_cases if user.can_read(c)]
    if not visible:
        return {"answer": "No accessible case matches that question."}

    if len(visible) == 1 and visible[0].is_unique_sensitive and not user.need_to_know(visible[0]):
        return {
            "answer": "A matching case exists in a restricted set. Ask HR if you have a need to know.",
            "citations": [],
        }

    return generate_grounded_answer(query, visible)
```

The public fraud API never returns the precise score that membership inference wants. The HR path re-checks ACLs and refuses to paraphrase a unique sensitive case for a caller without a need to know. Neither function is a complete privacy proof. Both remove easy leakage that prototypes often ship by default.

## Evaluation that belongs in a privacy review

- What does membership in the training or fine-tune set reveal about a person?
- Does the API return labels, bands, precise scores, or log-probabilities?
- Can strangers query a model trained on a sensitive cohort?
- Are training texts deduplicated and secret-scanned?
- Does RAG retrieval enforce the same ACLs as the source system?
- Can a unique case be identified from the answer even without a name?
- What do prompt logs store, who can read them, and how long are they kept?
- Have you tested for verbatim extraction *and* for membership-style score gaps?
- If you claim differential privacy, who reviewed the budget and the implementation?

## Common mistakes

- **Equating privacy with "the model did not print the name."** Membership and linkage do not need the name.
- **Returning precise scores or log-probabilities** on models trained on sensitive data.
- **Training on raw tickets, mail, or logs** without secret scanning and deduplication.
- **Assuming a large dataset hides rare people.** Unique records remain distinctive.
- **Testing only for verbatim extraction** and calling the model private.
- **Adding noise without a budget or a review** and calling it differential privacy.
- **Ignoring RAG and logs.** Retrieved chunks and prompt stores leak as effectively as weights.
- **Sharing one fine-tune across tenants** because the base model was public.
- **Citing LLM02 without checking the year.** Sensitive information disclosure stayed LLM02 in both 2025 and 2026, but neighboring numbers moved. Write the year anyway.

:::note
Membership inference is one disclosure path under **LLM02:2026**. Cross-tenant RAG leakage is also **LLM09:2026** when the failure is retrieval authorization. A rendered answer that auto-fetches a URL carrying private data is **LLM10:2026**. Name the path so the fix lands in training, retrieval, API design, or the renderer.
:::

Privacy for LLM systems is a property of data collection, training, retrieval, outputs, and logs together. Membership inference is the reminder that a model can reveal participation even when it never quotes the record. Design the data path and the API so that participation is hard to measure, and so that distinctive private details never reach a caller who lacks a need to know.
