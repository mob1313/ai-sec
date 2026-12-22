# Model Inversion and Differential Privacy

After this lesson you will be able to distinguish membership inference, attribute inference, and model inversion; write the definition of differential privacy; and explain the privacy-utility tradeoff controlled by epsilon.

Privacy attacks ask what a model or a statistic reveals about the data behind it. They are not all the same attack, and a defense against one is not automatically a defense against the others.

```diagram
Training data -> model or statistic -> attacker queries -> inference about a person or a record
```

## Three questions

**Membership inference** asks whether a specific record was in the training set. Shokri, Stronati, Song, and Shmatikov showed in 2017 that prediction confidence can differ between members and non-members, especially when a model is overfit. See [Membership Inference Attacks Against Machine Learning Models](https://arxiv.org/abs/1610.05820). The attacker trains shadow models, or simply thresholds confidence.

**Attribute inference** asks for a missing sensitive attribute of a person whose other attributes are known. The model need not reproduce a training row. It only needs to correlate the unknown attribute with what the attacker already has.

**Model inversion** asks the model to reconstruct an input that represents a class or a person. Fredrikson, Jha, and Ristenpart studied inversion against models that return confidence scores, in "Model Inversion Attacks that Exploit Confidence Information and Basic Countermeasures," CCS 2015. A reconstructed face or record may be an average of a class rather than a specific training example. The privacy harm depends on what was reconstructed and who can query.

Training-data extraction, covered earlier in the course, is the generative cousin of these attacks: the model emits memorized strings. Carlini and colleagues demonstrated extraction from a large language model in [Extracting Training Data from Large Language Models](https://arxiv.org/abs/2012.07805). The shared lesson is that access to outputs can reveal training data.

## Differential privacy

Differential privacy is a mathematical definition, not a product feature. A randomized algorithm M is epsilon-differentially private if for every pair of neighboring datasets D and D' that differ in one person's record, and for every set of outputs S,

```text
P[M(D) in S] <= exp(epsilon) * P[M(D') in S]
```

Epsilon bounds how much one person can change the probability of any output. Smaller epsilon is a stronger bound. The definition does not say the output is accurate. It says the output distribution does not depend too sharply on one person.

Approximate differential privacy adds a delta term, allowing a small probability of a larger privacy loss. If a vendor quotes epsilon and omits delta when the guarantee is approximate, the claim is incomplete.

A common mechanism for a numeric query is the Laplace mechanism. If the query has sensitivity 1, meaning one person can change the true answer by at most 1, the mechanism returns the true answer plus Laplace noise with scale 1/epsilon. Larger noise hides the person and blurs the statistic. Cynthia Dwork and Aaron Roth give the definitions and mechanisms in [The Algorithmic Foundations of Differential Privacy](https://www.cis.upenn.edu/~aaroth/Papers/privacybook.pdf), 2014.

## Composition

Privacy loss accumulates. If you answer many queries, the epsilons add in the basic composition bound, and tighter accounting exists. A system that offers a "private" API but allows unlimited queries can spend the budget until the stated epsilon is no longer true. Count queries, set a budget, and stop.

## Worked numeric example

A clinic wants to publish how many patients have a rare flag. The true count is 4. An attacker who can ask for the count with and without one patient learns membership if the answers are exact: 4 versus 3. If the clinic releases a noisy count, the attacker needs the noise to be small before the gap is reliable. The clinic must also decide whether a noisy count of "about 4" is useful for the public report. That decision is the utility side of the tradeoff.

The academy privacy lab uses a simplified, repeatable version of this comparison. At epsilon 0 the counts differ. In the classroom release, a stronger budget collapses the published counts so the membership bit is hidden. Real deployments need calibrated noise, a sensitivity analysis, and composition accounting. The lab is a picture of the tradeoff, not a production mechanism.

## What differential privacy does not do

- It does not authorize the caller. An unauthorized user should not receive even a noisy answer about a private table.
- It does not stop a model from being stolen.
- It does not make a biased dataset fair.
- It does not apply automatically because a vendor wrote "privacy" on a slide. Ask for epsilon, delta if the guarantee is approximate, the neighboring relation, the mechanism, and the budget.

:::warning
Do not invent an epsilon after looking at the data and then describe the release as differentially private. The mechanism and the budget have to be fixed by the privacy analysis, and the implementation has to match that analysis.
:::

## Reading a product claim

Ask four questions. What are neighboring datasets: one row, or one person across many rows? What is epsilon, and is there a delta? Which mechanism adds the noise? How is the budget composed across queries? If any answer is missing, the product has a privacy slogan, not a differential-privacy claim.

Then test the actual API. Include rounding, rate limits, and error messages. An implementation that adds noise and then returns the exact count in an error path is not the mechanism that was analyzed.

## Defensive checklist

1. Minimize who can query and what the output reveals.
2. Prefer aggregate releases over per-record confidence when the use case allows it.
3. If you claim differential privacy, document epsilon, delta, mechanism, sensitivity, and composition.
4. Test membership attacks against the actual API.
5. Revisit the claim when the query set or the data changes.

## Review drill

For one statistic, state the neighboring datasets, the sensitivity, and what an exact release would reveal. Then state whether the proposed release is an access-control problem, a formal privacy problem, or both.

## Sources

- Reza Shokri, Marco Stronati, Congzheng Song, and Vitaly Shmatikov, "Membership Inference Attacks Against Machine Learning Models," IEEE S&P 2017. [https://arxiv.org/abs/1610.05820](https://arxiv.org/abs/1610.05820)
- Matt Fredrikson, Somesh Jha, and Thomas Ristenpart, "Model Inversion Attacks that Exploit Confidence Information and Basic Countermeasures," CCS 2015.
- Nicholas Carlini and colleagues, "Extracting Training Data from Large Language Models," 2020. [https://arxiv.org/abs/2012.07805](https://arxiv.org/abs/2012.07805)
- Cynthia Dwork and Aaron Roth, "The Algorithmic Foundations of Differential Privacy," 2014. [https://www.cis.upenn.edu/~aaroth/Papers/privacybook.pdf](https://www.cis.upenn.edu/~aaroth/Papers/privacybook.pdf)

## Limits

Rounding, rate limits, and hiding confidence scores can reduce some membership attacks without a formal guarantee. Say so. A formal guarantee requires the definition, the mechanism, and the accounting. Differential privacy for training, such as DP-SGD, is a related but separate claim: it bounds the effect of one training record on the released model, under its own assumptions. Do not transfer an inference-API epsilon onto a trained model, or the reverse, without reading the actual analysis.

## Case study: a private count with an exact error path

A clinic publishes a noisy count of patients with a rare flag and describes the API as differentially private with epsilon 1. The success path adds Laplace noise. The error path, used when the caller asks for a breakdown the API does not support, returns the exact count in the error text. An attacker who can trigger the error learns the exact value. The mechanism that shipped is not the mechanism that was analyzed.

The review also finds that the API allows unlimited retries. Even a correct noise mechanism spends privacy budget on every release. Without a counter and a stop, the stated epsilon does not survive contact with the real caller.

## Neighboring datasets change the claim

If neighbors differ by one row, a person with forty rows can change the release forty times. If neighbors differ by one person, sensitivity has to count every row that person contributes. A slide that says "we added noise" without the neighboring relation has not stated a differential-privacy claim.

## Practice sequence

Run the privacy-budget lab at epsilon 0 and confirm the membership gap. Then choose a classroom epsilon above 0 and at most 1.5 and confirm the published counts match. After the lab, write the neighboring relation and the sensitivity for the clinic count. The lab flag is not the analysis. The analysis is the point of the lesson.
