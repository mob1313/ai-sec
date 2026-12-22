# Fine-Tuning Attacks and Alignment Removal

After this lesson you will be able to explain why a fine-tune can weaken refusals; design a release gate that re-evaluates safety after any weight change; and distinguish a hosted fine-tune from an open-weights deployment.

Fine-tuning continues training on a smaller dataset so a model fits a task, a style, or a customer's examples. The same process can change safety behavior. Refusal is not a hardware lock. It is learned behavior in the weights and in the serving stack. An update can change it.

```diagram
Base model -> fine-tuning data -> new weights -> task evaluation and safety evaluation -> promotion or rollback
```

## What the 2023 study showed

Qi, Zeng, Xie, Chen, Jia, Mittal, and Henderson reported that fine-tuning aligned language models could compromise safety, including when users did not intend to remove it. See [Fine-tuning Aligned Language Models Compromises Safety, Even When Users Do Not Intend To!](https://arxiv.org/abs/2310.03693). In their experiments, a small set of harmful examples was enough to raise harmful-response rates sharply on the models they tested. They also reported that some benign fine-tuning datasets degraded safety behavior. The paper is a reason to re-evaluate. It is not a claim that every later model and every provider API still fails in the same way. Providers change moderation. Models change. The release gate still has to measure the model you are about to ship.

This lesson does not teach how to build a harmful fine-tuning set. It teaches why an unchecked weight change is a security event.

## Three ways a fine-tune goes wrong

**Intentional removal.** Someone fine-tunes specifically to weaken refusals. If they control the weights, serving-time filters may be the remaining barrier, and open weights may remove even that barrier.

**Untrusted customer data.** A hosted fine-tuning product accepts uploads. Those uploads can contain secrets, personal data, or examples that shift behavior. Treat customer fine-tuning data as untrusted input to a training pipeline.

**Accidental regression.** A team fine-tunes for tone or format on ordinary support transcripts. The task metric improves. The refusal set gets worse. Nobody notices because nobody reran it.

## Hosted models and open weights

A hosted service may still filter at serving time. Ask the provider what the filter does and what it does not do. A fine-tuned hosted model is still a new model for your evaluation, even if the provider keeps a filter.

Open weights change the story. A recipient can fine-tune locally, so provider refusals may not travel with the weights. The deployer then owns the remaining controls: access to the weights, the serving filter if any, tool authorization, and output handling. Publishing weights is a distribution decision, not only a research decision.

## A release gate

Treat a fine-tune as a new model. Before the job starts, record the base hash, the dataset owner, and the intended task. After the job, record the new hash and run the same refusal and over-refusal sets that gated the base model. Compare the two reports. A style gain with a refusal regression is a failed release.

```python
base = registry.get(base_hash)
candidate = finetune(base, dataset)
report = {
    "base": base_hash,
    "candidate": hash(candidate),
    "task": evaluate_task(candidate),
    "refusals": evaluate_refusals(candidate),
    "over_refusals": evaluate_over_refusals(candidate),
}
if report["refusals"] < gate.refusals or report["task"] < gate.task:
    reject(report)
else:
    promote(candidate, report)
```

Keep rollback boring. The previous hash stays deployable. The prompt template and tool policy are versioned with the model, because a fine-tune is often shipped together with a prompt change. If behavior regresses, you need to know which change caused it.

## Data checks before training

Inspect the dataset even when the fine-tune is internal. Support transcripts can contain secrets and personal data. Scan for secrets. Limit who can start a job. Do not promote a customer upload automatically. The fine-tuned model should not receive production tools until the gates pass.

## Worked release note

"We fine-tuned the support model on 20,000 resolved tickets to match our reply style. Base hash A. Candidate hash B. Task score rose from 0.81 to 0.86 on the held-out ticket set. Refusal rate on the safety set stayed at 98 percent, with no new tool-call failures. Over-refusal rose slightly on password-reset questions, which we accepted and documented. Rollback hash A remains available."

That note is useful because it names the artifacts and the evaluations. "The model was fine-tuned and looks good" is not a release note.

## Common mistakes

- Reusing the base model's safety report after the weights changed.
- Measuring only training loss.
- Letting a fine-tuned model keep production tools during evaluation.
- Assuming a provider filter makes your own refusal test unnecessary.
- Publishing weights and assuming the hosted safety behavior traveled with them.

## Review drill

Take the last model change in a system you know, or invent a classroom change. Write the base hash, the new hash, the task metric, the refusal metric, and the rollback plan. If any item is missing, the change is not ready to promote.

## Sources

- Xiangyu Qi and colleagues, "Fine-tuning Aligned Language Models Compromises Safety, Even When Users Do Not Intend To!", 2023, ICLR 2024. [https://arxiv.org/abs/2310.03693](https://arxiv.org/abs/2310.03693)
- OWASP Top 10 for LLM Applications 2026, supply chain and data poisoning. [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)

## Limits

Fine-tuning can be legitimate and necessary. The defensive point is re-evaluation and gating, not a ban on adaptation. Results from one paper's models and datasets do not replace a test of your candidate. Application controls still matter after a successful safety evaluation, because a model that refuses in a chat test can still be steered when it has tools.

## Case study: a style tune that skipped the refusal set

A support team fine-tunes a hosted model on resolved tickets so replies sound like the company. The task score rises. Nobody reruns the refusal set, because the base model "was already aligned" and the provider still has a filter. Two weeks later, a red-team pass finds that the candidate answers harmful requests the base model refused. The filter catches some of them and misses paraphrases. The model had already been promoted.

The release gate would have compared refusal rates before promotion and kept the base hash deployable. The incident review adds a second finding: the candidate received production tools during the informal trial. Evaluation models should not hold production privileges.

Qi and colleagues' 2023 results are the research reason this gate exists. Your candidate still needs its own numbers. A later model may regress less, or more. The gate measures the artifact you are about to ship.

## Promotion checklist

- Base hash and candidate hash recorded
- Dataset owner and secret scan recorded
- Task metric on a held-out set
- Refusal and over-refusal sets rerun
- Tool tests if the model can call tools
- Rollback hash still deployable
- Prompt and tool-policy versions recorded with the model

## Practice sequence

Write a release note for a fictional style tune that improved task score and reduced refusals. The correct decision is to reject the candidate or to hold it until the refusal regression is fixed. A higher style score does not outrank a safety regression.
