# Model extraction and model stealing

Model extraction, also called model stealing, is the attempt to reproduce a useful copy of a deployed model by observing its behavior. The attacker may want the weights, a functionally similar clone, or only enough of the decision boundary to attack the original system more cheaply. Query access is usually enough to start. Full weight theft is a stronger and different event, usually a systems-security failure rather than a machine-learning trick.

This lesson treats extraction as a security and intellectual-property problem. It explains what query access reveals, how fidelity should be measured, why a clone is a security problem even when it is never sold, and why watermarking, rounding, and rate limits are partial defenses. It does not provide a procedure for cloning a live commercial API.

Tramèr, Zhang, Juels, Reiter, and Ristenpart showed in 2016 that prediction APIs for several model classes could be copied with chosen queries, including equation-solving attacks against linear and logistic models and path-finding attacks against decision trees ("Stealing Machine Learning Models via Prediction APIs," USENIX Security 2016). Later work extended the risk to deep networks, cloud MLaaS platforms, and language-model APIs. The defensive lesson has stayed stable: a useful function leaks through use.

## Threat model

A deployed model is a function `f(theta, x)`. The owner holds parameters `theta`, training data, and often a serving stack that adds preprocessing, safety filters, and logging. An extraction attacker typically has one of these footholds:

- Query access: submit inputs and read labels, scores, embeddings, log-probabilities, or generated text.
- Side-channel access: timing, cache behavior, power, or error messages that leak architecture, sparsity, or mixture-of-experts routing.
- Artifact access: a downloaded checkpoint, a mobile package, a conversion script, or a leaked training snapshot.

Name the attacker's goal separately from the foothold. Functional cloning seeks a student `g(phi, x)` that matches `f` on a distribution that matters to the attacker. Exact recovery seeks `theta` itself, or an equivalent parameterization. Attribute inference seeks a property of the training process, such as architecture family or the presence of a watermark, without a full clone. Downstream abuse uses any of those results to evade the original system, strip a safety layer, or search for inputs offline.

Also name the output interface. A hard label, a top-1 class with a rounded score, a full probability vector, an embedding, and a token-level log-probability are different channels. Richer outputs make extraction cheaper. Authentication, quotas, and monitoring change the cost of collecting pairs. They do not change the fact that each honest answer is also a training label for someone else.

:::note
Label-only APIs still leak. A hard class decision is a thresholded view of the score surface. With enough chosen queries, an attacker can map where the threshold sits. Returning fewer digits, fewer classes, or only a generated string raises the cost. It does not reduce the information to zero.
:::

| Public output | What a query tends to reveal | Defender option |
| --- | --- | --- |
| Top-1 label | A thresholded class decision | Default for most clients |
| Rounded top-k scores | A coarse slice of the score surface | Separate quota and contract |
| Full score vector | Margins and relative class geometry | Avoid as a public default |
| Token log-probabilities | Next-token distribution at a prefix | Restrict to justified workflows |
| Embedding | Representation geometry | Treat as a high-leak channel |

:::warning
Hiding weights is not an extraction defense. A public query interface is a copying channel, and a high-fidelity clone can be used offline even if it is never sold.
:::

## What query access reveals

Each query returns a view of `f`. Information per query can be bounded loosely by the entropy of the response, but the security-relevant quantity is how much the response constrains the decision boundary.

If the API returns a class label among `C` classes, a single honest query yields at most `log2(C)` bits, and often less if the class distribution is skewed. If it returns a float32 score for every class, the attacker sees a slice of the score surface, including relative margins. If it returns token log-probabilities, each query reveals the next-token distribution at that prefix. Embeddings leak geometry: distances between inputs in representation space.

Tramèr and coauthors distinguished attacks that solve for parameters from attacks that train a substitute. For a linear model, scores plus chosen inputs can become a system of equations. For a deep network, equation solving is usually impractical, and the attacker instead collects a dataset of pairs `(x, f(x))` and trains a student. Both families are extraction. The first is closer to exact recovery. The second is behavioral cloning.

Architecture inference often precedes cloning. The attacker may learn the model family from public papers, client-side code, error strings, the shape of returned embeddings, or timing. Oh, Schiele, and Fritz showed that a model's architecture and hyperparameters can themselves be inferred from queries or side channels in some settings. Knowing the family narrows the student design and the query budget. It is reconnaissance in service of extraction, not extraction itself.

Serving stacks complicate the picture. The public function may be:

```
f_public(x) = postprocess( filter( f(theta, preprocess(x)) ) )
```

The attacker who clones the public function has cloned the pipeline, not necessarily the raw model. That can still be valuable for product substitution. It can also mislead an attacker who later assumes the clone's gradients match the hidden model's gradients. Defenders should document which function is public. A robustness or privacy claim about `f` does not automatically apply to `f_public`, and the reverse is also true.

## Behavioral cloning and fidelity

Behavioral cloning treats the victim as a teacher. The attacker collects pairs and trains a student to match those outputs. Active learning helps the attacker: queries near the current student's uncertain region teach more than queries the student already imitates. Knockoff Nets, by Orekondy, Schiele, and Fritz (CVPR 2019), studied substitute training from black-box APIs using random or related public data rather than the victim's private training set. Jacobian-based dataset augmentation, from Papernot and coauthors, used the student's own gradients to choose informative query points. The classroom point is not the recipe. The classroom point is that substitute training is a standard research threat, including when the attacker never sees the original training distribution.

The clone does not need to recover `theta` exactly. Two networks can implement nearly the same function with different weights. Functional equivalence on the attacker's query distribution is often enough for product substitution or for transfer attacks. Exact weight recovery is more likely when the architecture is known, the model is small, the API returns high-precision scores, and the attacker can choose arbitrary inputs. Jagielski, Carlini, Berthelot, Kurakin, and Papernot studied high-fidelity extraction and distinguished accuracy extraction, matching the victim's labels on a task, from fidelity extraction, matching the victim even when the victim is wrong ("High Accuracy and High Fidelity Extraction of Neural Networks," USENIX Security 2020). Fidelity matters for abuse. A student that is more accurate than the teacher on clean data can still be a poor proxy for the teacher's mistakes, and the teacher's mistakes are often what an evasion attacker wants to copy.

Measure fidelity with more than top-1 agreement on a public test set:

```
agreement     = fraction of inputs where student label equals teacher label
fidelity_err  = fraction of inputs where student matches teacher, including teacher errors
task_accuracy = fraction of inputs where student label equals the true label
boundary_gap  = disagreement rate on inputs near the teacher's decision boundary
abuse_gap     = disagreement rate on the distribution the downstream attacker cares about
```

A clone with high task accuracy and low fidelity can be a competing product that is not a good white-box proxy. A clone with high fidelity on ordinary traffic and low fidelity near the boundary can still fail as an evasion proxy. Report the distribution. "96% match" is incomplete until the sample is named.

For language models, distillation on generated continuations, or matching logits when they are exposed, plays the same role. A clone trained on ordinary chat may miss rare tool-calling behavior, long-context policies, or refusal boundaries. Wallace, Stern, and Song studied imitation of proprietary language models through API outputs and discussed both capability theft and the limits of cloning a moving, filtered service. Extraction of a chat model is not the same problem as extraction of a 10-class vision API, but the economic and security structure is similar: queries become a training set.

## What extraction does not automatically give you

A high-fidelity clone on one distribution can fail on another. A student trained on natural images may match the teacher on photos and disagree on adversarial or out-of-distribution inputs. Query access does not automatically reveal the training set, although extraction and training-data extraction can be combined. Query access does not automatically reveal the system prompt of a wrapped LLM, although related prompt-extraction attacks exist and should be tracked separately.

Side channels and supply-chain theft sit beside query extraction. Timing can leak mixture-of-experts routing. Cache behavior can leak sparse activations. A stolen laptop or a misconfigured object store can leak `theta` directly. Those paths are ordinary systems security. Extraction-specific controls do not replace access control on checkpoints, build artifacts, evaluation dumps, and employee devices. Conversely, perfect checkpoint hygiene does not close the query channel.

Stolen weights are worse than a query clone in several ways. The holder can fine-tune, distill, quantize, remove refusal training, and run unbounded white-box attacks with no production logs. If a mobile or edge package must contain weights, treat those weights as already disclosed to a motivated reverse engineer. Put only the capability you can afford to lose on the client.

## Intellectual property versus security impact

Treat the two impacts separately when you write a risk statement.

Intellectual-property impact includes lost licensing revenue, a competitor who skipped training cost, a violation of model terms of use, and a distilled student that undercuts a paid API. The clone may be commercially harmful even if it cannot bypass the original system's safety policy.

Security impact includes a white-box substitute that improves later attacks on the original, offline search for inputs that a production monitor would have rate-limited, removal of safety layers from a stolen or distilled model, exposure of confidential detector thresholds, and a cheaper way to craft transferable adversarial examples. Papernot, McDaniel, Goodfellow, Jha, Celik, and Swami connected substitute models to black-box adversarial example transfer ("Practical Black-Box Attacks against Machine Learning," AsiaCCS 2017). Extraction is therefore not only theft. It is also reconnaissance and adaptation for later integrity attacks.

A fraud model is a clear combined case. Cloning it is IP theft. Using the clone to search for transactions that the live detector would miss is an integrity attack on the payment system. The same query log can serve both investigations. Watermarks and contractual terms mainly address the IP side. They help an owner prove that a suspect model came from their system. They do little to stop an attacker who only wants a local substitute for attack development and never redistributes it.

```diagram
Attacker                         Victim serving stack
   |                                      |
   |  queries (chosen or natural)         |
   +------------------------------------->|
   |                                      |  identity, quota, anomaly score
   |                                      |  preprocess -> model -> filter
   |  labels / scores / text / embeddings |
   |<-------------------------------------+
   |
   v
Collect pairs, train student clone g(phi, .)
   |
   +--> substitute product                 (IP harm)
   +--> offline search on the clone        (security harm)
   +--> transfer crafted inputs to API     (security harm)
   +--> strip or ignore safety wrapping    (security harm)

Defender levers: fewer bits per query, quotas, identity,
watermark or canary behavior, checkpoint access control,
monitoring, and legal terms. None of these is complete alone.
```

## Partial defenses: bits, quotas, monitoring, and perturbation

No practical control makes a useful public API unlearnable. Defenses raise cost, reduce fidelity, and create evidence.

Rate limits and quotas cap how many `(input, output)` pairs an identity can collect per day. They work best when combined with authentication, payment friction, device reputation, and abuse detection. A determined attacker can still use many accounts, slow collection, or public caches of past outputs. Limits change the economics. They do not close the channel. Juels and coauthors discussed this economic framing in the 2016 extraction paper: the defender's goal is often to make stealing more expensive than training from scratch, not to make stealing impossible.

Output shaping reduces bits per query. Return a label instead of a full score vector. Round probabilities. Truncate log-probabilities. Return only the top-k classes. For generative models, avoid exposing raw logits unless a customer truly needs them. Each reduction forces the attacker to spend more queries for the same student quality. Rounding is not free: some customers need calibrated scores, and aggressive rounding can break legitimate thresholding. Split endpoints by need. A label-only endpoint and a tightly quota'd score endpoint are easier to defend than one rich default.

Query monitoring looks for extraction-shaped traffic: dense grids of synthetic inputs, high-entropy images unlike real users, systematic walks along a prompt template, many near-duplicate paraphrases, or an account whose query distribution suddenly matches a public research dataset. Detection is imperfect because legitimate evaluation traffic can look similar. Kesarwani, Mukhoty, Arya, and Mehta proposed monitoring that estimates how much of the feature space a user has covered. The useful response is investigation and friction, not an automatic accusation from one heuristic.

Prediction perturbation and poisoning of outputs try to make a student inherit deliberate errors or a detectable signature. Orekondy, Schiele, and Fritz studied defenses that perturb predictions to damage student training while limiting harm to honest users ("Prediction Poisoning," and related work on protecting against DNN theft). These methods can support later attribution or raise clone error. They can also hurt legitimate users if the noise is large, and they can be washed out if the attacker trains on many sources, averages repeated queries, or fine-tunes the student on clean labels.

Watermarking is covered in the next section. Legal terms, acceptable-use policies, and contract audits belong in the same defense set. They do not stop a technically capable attacker, and they do matter when the clone is commercialized.

## Watermarking, canaries, and provenance

A model watermark is a hidden behavior that the owner can later test. One family encodes a secret set of trigger inputs whose outputs are unlikely under ordinary training. Adi, Baum, Cisse, Pinkas, and Keshet proposed backdoor-style watermarks for neural networks ("Turning Your Weakness Into a Strength: Watermarking Deep Neural Networks by Backdooring," USENIX Security 2018). Another family biases generation so that a statistical test on many outputs recovers a signature. Dataset watermarking marks training examples so that a model trained on stolen data carries a detectable trace. Uchida, Nagai, Sakazawa, and Satoh embedded watermarks in weights. These are different mechanisms with different access requirements: some need only API queries to verify, others need the weights.

Watermarks face three pressures. Utility: the mark should not change ordinary answers. Robustness: fine-tuning, distillation, pruning, quantization, or output rewriting may weaken the mark. Unforgeability: an outsider should not be able to stamp the same mark onto an unrelated model, or strip a mark without damaging quality. A watermark that disappears after ordinary fine-tuning is a weak attribution tool. A watermark that changes customer-visible behavior is a product defect.

For extraction defense, watermarking is an attribution tool. If a competitor's model answers the secret trigger set the way only the victim should, that is evidence of copying. It is not a preventive control. Pair attribution with contract terms, access logs, and ordinary incident response. Keep the trigger set secret, rotate it if it leaks, and never use real customer data as a watermark key.

Canary queries are a related operational idea. The owner plants distinctive inputs in the API and watches whether those pairs later appear in a suspect dataset or whether a suspect model reproduces the distinctive answers. Canaries help prove extraction after the fact. They also need careful handling so they do not leak secrets or harm users. A canary that is itself a live credential is an incident, not a control.

Provenance records complete the IP investigation. Store model hashes, training-run identifiers, serving-build identifiers, and which customers had score access. If a clone appears, those records tell you which interface was rich enough to copy and which identities queried it.

## Defensive evaluation pseudocode

A defender can measure extraction risk without publishing a cloning recipe against a third party. Use an authorized replica of your own API, a held-out query budget, and a student architecture you are willing to assume an attacker could train.

```
inputs:
  teacher API with a chosen output policy P   # labels, rounded scores, or text
  query budget Q
  student trainer TrainStudent
  evaluation sets: ordinary D_ord, boundary D_bnd, abuse D_abuse

queries = collect_authorized_queries(API, policy=P, budget=Q)
student = TrainStudent(queries)

report:
  bits_per_query estimate under policy P
  agreement(student, teacher, D_ord)
  fidelity_err(student, teacher, D_ord)
  boundary_gap(student, teacher, D_bnd)
  abuse_gap(student, teacher, D_abuse)
  queries_used, identities_used, wall-clock time
  whether monitoring flagged the collection run

repeat under a stricter policy P2:
  labels only, rounded scores, lower quota
compare student quality and detection rate
```

The comparison is the decision tool. If moving from full scores to labels cuts student fidelity sharply and monitoring still sees the run, the output policy is doing useful work. If student fidelity stays high under the strict policy, the remaining channel is still rich, and you need stronger identity, lower quotas, or a decision to keep the model off a public query interface.

Also evaluate the non-query paths. Attempt to download the checkpoint with an ordinary engineer role. Search object storage for conversion dumps. Check whether a mobile package contains weights. Those tests are access-control tests. They belong in the same extraction review.

## Worked examples

### Worked example 1: bits per query

A 10-class API returns only the top label. Each honest query yields at most about `log2(10) ≈ 3.3` bits, and often less if classes are unbalanced. The same API returning a float32 score for every class yields far more information about the decision surface. An owner who must expose scores for a customer workflow can still round to two decimals, return only the top three classes, and quota the endpoint separately from the label-only endpoint. The review records two public functions, not one, and assigns different monitoring rules to each.

### Worked example 2: clone fidelity and later abuse

A payments team finds that an external model matches their fraud classifier on 96% of a public transaction sample. That number is an IP warning. The security review then asks a different question: on a set of slightly edited transactions that the live model rejects, does the clone also reject them? If the clone accepts many of those edits, an attacker can search offline and submit only the edits that the clone accepts. Fidelity on ordinary traffic did not measure this abuse distribution. The team adds `D_abuse` to the extraction evaluation and treats high abuse-set fidelity as a security finding even if the clone is never sold.

### Worked example 3: watermark after suspected theft

An owner suspects a downloaded mobile model was distilled into a web service. They hold a secret trigger set that was never published. The suspect service matches the owner's distinctive answers on most triggers and matches a public baseline model on ordinary prompts. Combined with account logs showing bulk embedding downloads, that is attribution evidence. It still does not tell the owner how many user queries the thief can serve, so they also rotate exposed client secrets and review whether the stolen package contained more than weights. The watermark supported the investigation. Access control on the package would have been the preventive control.

### Worked example 4: output policy as a measured control

An internal red team is authorized to clone a staging replica of a 4-class moderation API. Under a full-score policy and 50,000 queries, the student reaches 0.97 label agreement on ordinary traffic and 0.91 agreement on a boundary set. Under a label-only policy and the same query budget, ordinary agreement falls to 0.88 and boundary agreement falls to 0.71. Monitoring flags both runs because the query images are synthetic. The owner keeps labels as the default, moves scores behind a contracted endpoint, and writes the residual risk: a well-funded attacker can still clone from labels, more slowly, and the clone is weaker near the boundary.

## Common mistakes

- Equating "we do not publish weights" with "the model cannot be copied." Query access is a copying channel.
- Returning full score vectors, embeddings, or token log-probabilities by default when most clients need only a label or a string.
- Measuring clone risk only as lost revenue and ignoring substitute-model attacks on the original system.
- Reporting agreement on ordinary traffic and never measuring fidelity near the boundary or on an abuse distribution.
- Treating rate limits as a complete defense without identity, monitoring, or output shaping.
- Shipping a watermark and then skipping robustness tests against fine-tuning and distillation.
- Evaluating extraction only on in-distribution accuracy, which misses decision-boundary theft.
- Leaving checkpoints, conversion scripts, and evaluation dumps in broadly readable storage while hardening the public API.
- Using real customer records as watermark triggers or canary queries.
- Publishing a step-by-step cloning recipe against a named live API as if that were required for defenders to understand the risk.

## What to remember when you evaluate

Model extraction is the observation that a useful function leaks through use. Tramèr and coauthors showed that prediction APIs can be copied. Later fidelity work showed that matching labels is not the same as matching the teacher's mistakes. The owner chooses how many bits each query returns, how many queries an identity may issue, how much evidence remains if a clone appears later, and whether weights ever leave the server. Security reviews should record both the IP consequence and the follow-on attacks that a local substitute makes cheaper. A defense claim should name the public function, the output policy, the query budget assumed, the fidelity metrics, and the detection result. Until those are written down, "the API is authenticated" is an access-control fact, not an extraction evaluation.

## Sources

- Nicolas Papernot and colleagues, "Practical Black-Box Attacks against Machine Learning," AsiaCCS 2017. [https://arxiv.org/abs/1602.02697](https://arxiv.org/abs/1602.02697)
- Matthew Jagielski and colleagues, "High Accuracy and High Fidelity Extraction of Neural Networks," USENIX Security 2020. [https://arxiv.org/abs/1909.01838](https://arxiv.org/abs/1909.01838)
