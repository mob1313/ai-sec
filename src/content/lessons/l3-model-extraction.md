# Model extraction and model stealing

Model extraction, also called model stealing, is the attempt to reproduce a useful copy of a deployed model by observing its behavior. The attacker may want the weights, a functionally similar clone, or only enough of the decision boundary to attack the original system more cheaply. Query access is usually enough to start. Full weight theft is a stronger and different event.

This lesson treats extraction as a security and intellectual-property problem. It explains what query access reveals, what a clone can and cannot do, and why watermarking and rate limits are partial defenses. It does not provide a procedure for cloning a live commercial API.

## What the attacker is trying to obtain

A deployed model is a function `f(theta, x)`. The owner holds parameters `theta`, training data, and often a serving stack that adds preprocessing, safety filters, and logging. An extraction attacker typically has one of these footholds:

- Query access: submit inputs and read labels, scores, embeddings, or generated text.
- Side-channel access: timing, cache behavior, or error messages that leak architecture or sparsity.
- Artifact access: a downloaded checkpoint, a mobile package, or a leaked training snapshot.

The security-relevant outcomes differ. A clone that matches labels on a task distribution can replace a paid API, undercut a product, or serve as a white-box substitute for later adversarial attacks. Stolen weights enable offline analysis, fine-tuning, and removal of safety layers. A reconstructed decision boundary can support evasion even when the clone is imperfect.

Extraction is therefore both an intellectual-property issue and a security issue. Losing a unique model can erase a commercial advantage. Losing a model that implements a safety policy, a fraud detector, or an access-control check can also weaken the surrounding system, because the attacker can now probe the clone without the original owner's logs.

## Query access and behavioral cloning

If the API returns a class label, each query reveals a thresholded decision. If it returns a probability vector, each query reveals a slice of the score surface. If it returns token log-probabilities, each query reveals the next-token distribution at that prefix. Richer outputs make extraction cheaper.

Behavioral cloning treats the victim as a teacher. The attacker collects pairs `(x, f(x))` and trains a student model to match those outputs. Active learning helps: the attacker spends queries near the current student's uncertain region, where new labels teach the most. For language models, distillation on generated continuations, or matching logits when they are exposed, plays the same role.

The clone does not need to recover `theta` exactly. Two networks can implement nearly the same function with different weights. Functional equivalence on the attacker's query distribution is often enough for product substitution or for transfer attacks. Exact weight recovery is more likely when the architecture is known, the model is small, the API returns high-precision scores, and the attacker can choose arbitrary inputs.

```
Teacher API:   x  -->  scores or text
Attacker set:  {(x_i, teacher(x_i))}
Student:       train g(phi, x) to match teacher outputs
Later use:     g as a substitute, a product clone, or a white-box proxy
```

Architecture inference often precedes cloning. The attacker may learn the model family from public papers, client-side code, error strings, or the shape of returned embeddings. Knowing the family narrows the student design and the query budget.

:::note
Label-only APIs still leak. A hard class decision is a thresholded view of the score surface. With enough chosen queries, an attacker can map where the threshold sits. Returning fewer digits, fewer classes, or only a generated string raises the cost. It does not reduce the information to zero.
:::

## What query access does not automatically give you

A high-fidelity clone on one distribution can fail on another. A student trained on natural images may match the teacher on photos and disagree on adversarial or out-of-distribution inputs. A language-model clone trained on ordinary chat may miss rare tool-calling behavior or long-context policies. Fidelity must be measured on the distribution that matters for the abuse case.

Serving stacks also complicate the picture. The public function may be `postprocess(filter(f(theta, preprocess(x))))`. The attacker who clones the public function has cloned the pipeline, not necessarily the raw model. That can still be valuable. It can also mislead an attacker who later assumes the clone's gradients match the hidden model's gradients.

Side channels and supply-chain theft sit beside query extraction. Timing can leak mixture-of-experts routing. A stolen laptop or misconfigured object store can leak `theta` directly. Those paths are ordinary systems security. Extraction-specific controls do not replace access control on checkpoints, build artifacts, and employee devices.

## Intellectual property versus security impact

Treat the two impacts separately when you write a risk statement.

Intellectual-property impact includes lost licensing revenue, a competitor who skipped training cost, and a violation of model terms of use. The clone may be commercially harmful even if it cannot bypass the original system's safety policy.

Security impact includes a white-box substitute that improves later attacks on the original, offline search for inputs that a production monitor would have rate-limited, removal of refusal training from a stolen or distilled model, and exposure of confidential detector thresholds.

A fraud model is a clear combined case. Cloning it is IP theft. Using the clone to search for transactions that the live detector would miss is an integrity attack on the payment system. The same query log can serve both investigations.

Watermarks and contractual terms mainly address the IP side. They help an owner prove that a suspect model came from their system. They do little to stop an attacker who only wants a local substitute for attack development and never redistributes it.

## Partial defenses: rate limits, output shaping, and monitoring

No practical control makes a useful public API unlearnable. Defenses raise cost, reduce fidelity, and create evidence.

Rate limits and quotas cap how many `(input, output)` pairs an account can collect per day. They work best when combined with identity, payment friction, and abuse detection. A determined attacker can still use many accounts, slow collection, or public caches of past outputs. Limits change the economics; they do not close the channel.

Output shaping reduces bits per query. Return a label instead of a full score vector. Round probabilities. Truncate log-probabilities. For generative models, avoid exposing raw logits unless a customer truly needs them. Each reduction forces the attacker to spend more queries for the same student accuracy.

Query monitoring looks for extraction-shaped traffic: dense grids of synthetic inputs, high-entropy images unlike real users, systematic walks along a prompt template, or many near-duplicate paraphrases. Detection is imperfect because legitimate evaluation traffic can look similar. The useful response is investigation and friction.

Watermarking, score perturbation, and prediction poisoning try to make a student inherit a detectable signature or a deliberate error. These methods can support later attribution. They can also hurt legitimate users if the noise is large, and they can be washed out if the attacker trains on many sources or fine-tunes the student.

```diagram
Attacker                         Victim serving stack
   |                                      |
   |  queries (chosen or natural)         |
   +------------------------------------->|
   |                                      |  identity, quota, anomaly score
   |                                      |  preprocess -> model -> filter
   |  labels / scores / text              |
   |<-------------------------------------+
   |
   v
Collect pairs, train student clone
   |
   +--> substitute product          (IP harm)
   +--> offline attack search       (security harm)
   +--> transfer to original API    (security harm)

Defender levers: fewer bits per query, quotas, identity,
watermark or canary behavior, checkpoint access control,
monitoring, and legal terms. None of these is complete alone.
```

## Watermarking and provenance

A model watermark is a hidden behavior that the owner can later test. One family encodes a secret set of trigger inputs whose outputs are unlikely under ordinary training. Another family biases generation so that a statistical test on many outputs recovers a signature. Dataset watermarking marks training examples so that a model trained on stolen data carries a detectable trace.

Watermarks face three pressures. Utility: the mark should not change ordinary answers. Robustness: fine-tuning, distillation, pruning, or output rewriting may weaken the mark. Unforgeability: an outsider should not be able to stamp the same mark onto an unrelated model, or strip a mark without damaging quality.

For extraction defense, watermarking is an attribution tool. If a competitor's model answers the secret trigger set the way only the victim should, that is evidence of copying. It is not a preventive control. Pair attribution with contract terms, access logs, and ordinary incident response.

Canary queries are a related operational idea. The owner plants distinctive inputs in the API and watches whether those pairs later appear in a suspect dataset or whether a suspect model reproduces the distinctive answers. Canaries help prove extraction after the fact. They also need careful handling so they do not leak secrets or harm users.

## Worked examples

### Worked example 1: bits per query

A 10-class API returns only the top label. Each honest query yields at most about `log2(10) ≈ 3.3` bits, and often less if classes are unbalanced. The same API returning a float32 score for every class yields far more information about the decision surface. An owner who must expose scores for a customer workflow can still round to two decimals, return only the top three classes, and quota the endpoint separately from the label-only endpoint.

### Worked example 2: clone fidelity and later abuse

A payments team finds that an external model matches their fraud classifier on 96% of a public transaction sample. That number is an IP warning. The security review then asks a different question: on a set of slightly edited transactions that the live model rejects, does the clone also reject them? If the clone accepts many of those edits, the attacker can search offline and submit only the edits that the clone accepts. Fidelity on ordinary traffic did not measure this abuse distribution.

### Worked example 3: watermark after suspected theft

An owner suspects a downloaded mobile model was distilled into a web service. They hold a secret trigger set that was never published. The suspect service matches the owner's distinctive answers on most triggers and matches a public baseline model on ordinary prompts. Combined with account logs showing bulk embedding downloads, that is attribution evidence. It still does not tell the owner how many user queries the thief can serve, so they also rotate exposed client secrets and review whether the stolen package contained more than weights.

## Common mistakes

- Equating "we do not publish weights" with "the model cannot be copied." Query access is a copying channel.
- Returning full score vectors or token log-probabilities by default when most clients need only a label or a string.
- Measuring clone risk only as lost revenue and ignoring substitute-model attacks on the original system.
- Treating rate limits as a complete defense without identity, monitoring, or output shaping.
- Shipping a watermark and then skipping robustness tests against fine-tuning and distillation.
- Evaluating extraction only on in-distribution accuracy, which misses decision-boundary theft.
- Leaving checkpoints, conversion scripts, and evaluation dumps in broadly readable storage while hardening the public API.
- Publishing a step-by-step cloning recipe against a named live API as if that were required for defenders to understand the risk.

Model extraction is the observation that a useful function leaks through use. The owner chooses how many bits each query returns, how many queries an identity may issue, and how much evidence remains if a clone appears later. Security reviews should record both the IP consequence and the follow-on attacks that a local substitute makes cheaper.
