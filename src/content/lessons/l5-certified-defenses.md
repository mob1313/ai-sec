# Adversarial Robustness and Certified Defenses

After this lesson you will be able to distinguish an empirical defense from a certified one; write the robustness claim a certificate actually makes; and explain why randomized smoothing and bound methods do not automatically transfer to large generative systems.

An empirical defense is a method that survived the attacks the authors ran. A certified defense comes with a proof, under stated assumptions, that no attack inside a budget can change the decision. The proof is the product. If the assumptions fail, the certificate does not apply, even if the method still helps in practice.

```diagram
Threat model and budget -> defense -> certificate or empirical evaluation -> residual attacks outside the claim
```

## The claim has a shape

A typical certified claim for a classifier says: for this input x, every input x' with ||x' - x|| <= r receives the same label. The radius r is part of the result. A large average radius on easy images is not a guarantee for the hard images a defender cares about. Report the distribution of radii, the norm, and the fraction of inputs that abstain.

Goodfellow, Shlens, and Szegedy introduced the fast gradient sign method in 2014 as a cheap way to show that small input changes can flip a classifier. See [Explaining and Harnessing Adversarial Examples](https://arxiv.org/abs/1412.6572). Madry, Makelov, Schmidt, Tsipras, and Vladu treated robustness as a min-max training problem in 2017 and used projected gradient descent as the inner maximizer. See [Towards Deep Learning Models Resistant to Adversarial Attacks](https://arxiv.org/abs/1706.06083). Certification is a different response to the same problem: instead of searching for an attack, prove that the search cannot succeed inside the budget.

Level 3 wrote the classroom mathematics of FGSM and PGD. This lesson is about reading the claim that comes after a defense.

## Randomized smoothing

Randomized smoothing builds a new classifier from a base classifier. To classify x, sample noise, usually Gaussian, classify the noisy copies, and return the majority label. Cohen, Rosenfeld, and Kolter showed in 2019 that this smoothed classifier has a certified L2 radius that grows with the gap between the top two class probabilities under the noise. See [Certified Adversarial Robustness via Randomized Smoothing](https://arxiv.org/abs/1902.02918). If the top class is much more likely than the runner-up, more noise would be needed to change the vote.

The certificate is for the smoothed classifier, not automatically for the original network. Inference costs more because each prediction uses many noisy samples. The guarantee is probabilistic: it holds with high probability over the sampling, and the paper states that probability. A product that runs three samples and quotes the paper's radius is not using the certificate.

The paper's ImageNet numbers are results for that smoothed classifier, that noise level, and that radius. They are not a product guarantee for a malware detector or a content filter. Quote a paper's table only when the deployed system matches the procedure.

## Lipschitz and bound methods

Another family bounds how much the output can change when the input changes. If a network is Lipschitz continuous with a known constant, a small input change cannot move the logits arbitrarily far. Training or verifying a tight bound is difficult for large networks. Loose bounds produce tiny radii that are honest and not very useful. An uncertified claim that "the model is smooth" is not a bound.

Bound methods also depend on the input representation. A radius on a resized tensor may not match the attacker's freedom on the original file. Preprocessing has to be inside the proof, or the proof starts after the attacker has already acted.

## Why generative systems are harder

A chatbot does not have one label. The output is a long sequence, and the harmful event may be a tool call, a leaked string, or a policy violation. Defining the budget is also harder: token edits, paraphrases, and image text are not one L2 ball. Researchers certify pieces of systems, such as a classifier in front of a generator, more readily than they certify an open-ended assistant. Say that plainly in a design review. "We red-teamed the assistant" is an empirical statement. It is not a certificate.

Qi and colleagues showed that visual adversarial examples can jailbreak aligned vision-language models. See [Visual Adversarial Examples Jailbreak Aligned Large Language Models](https://arxiv.org/abs/2306.13213). That result is a warning against treating alignment as robustness. It is not itself a certificate, and it does not say that every multimodal product fails in the same way.

## Worked reading of a vendor claim

A vendor says a malware classifier is "provably robust to pixel noise." Ask:

1. Which norm and which radius?
2. Is the certificate for every input, or only when the system does not abstain?
3. What preprocessing happens before the certified model, and is that preprocessing inside the proof?
4. Can an attacker change the file in ways the norm does not measure, such as adding a new section rather than nudging pixels?
5. What happens when the certificate abstains? Does the product fail closed?
6. Was the evaluation adaptive, meaning the attacker knew the defense?

If the vendor cannot answer, the slide is an empirical hope or a marketing sentence. It may still be a useful control. It is not yet a certified claim.

## Adaptive evaluation

An empirical defense evaluation should include attacks that know the defense. A defense that was tested only against the attack the defender hoped for is weakly supported. Gradient masking can make a weak attack fail while a stronger attack succeeds. Certification avoids some of that uncertainty inside its budget. It does not cover attacks outside the budget, and it does not cover a changed preprocessor.

## Abstention is part of the product

If a certified system abstains, the product needs a defined path: fail closed, send the case to a person, or use a slower method. Guessing the label after an abstention throws away the guarantee. Logging the abstention matters too. A sudden rise in abstentions can be an attack signal or a data-drift signal.

## Common mistakes

- Quoting a certified radius for the base classifier when the proof applies to the smoothed classifier.
- Using fewer noise samples than the procedure requires and keeping the paper's probability.
- Treating an L2 pixel budget as coverage for a file-format attack.
- Calling a red-team pass a certificate.
- Ignoring the clean-accuracy and latency cost of the defense.

## Review drill

Take one robustness sentence from a paper or a vendor page. Rewrite it as: under this threat model, this budget, and these assumptions, this system guarantees this property with this probability. If you cannot fill every slot, the sentence is not ready for a release decision.

## Sources

- Ian Goodfellow, Jonathon Shlens, and Christian Szegedy, "Explaining and Harnessing Adversarial Examples," 2014. [https://arxiv.org/abs/1412.6572](https://arxiv.org/abs/1412.6572)
- Aleksander Madry and colleagues, "Towards Deep Learning Models Resistant to Adversarial Attacks," 2017. [https://arxiv.org/abs/1706.06083](https://arxiv.org/abs/1706.06083)
- Jeremy Cohen, Elan Rosenfeld, and J. Zico Kolter, "Certified Adversarial Robustness via Randomized Smoothing," ICML 2019. [https://arxiv.org/abs/1902.02918](https://arxiv.org/abs/1902.02918)
- Xiangyu Qi and colleagues, "Visual Adversarial Examples Jailbreak Aligned Large Language Models," 2023. [https://arxiv.org/abs/2306.13213](https://arxiv.org/abs/2306.13213)

## Limits

Certified defenses are strongest for classifiers with a clear input domain and a clear label. They are weaker as a complete story for open-ended assistants, agents, and retrieval systems. Use certified components where the claim fits. Use application privilege limits for the rest. Keep a local evaluation even when a certificate exists, because the certificate covers the stated budget and the implemented procedure, not a later change to either one.

## Case study: a radius quoted for the wrong classifier

A vendor page says a vision model is certified robust to L2 noise of radius 0.5. The paper they cite certifies a smoothed classifier that averages many noisy samples. The product calls the base network once and copies the paper's radius into the datasheet.

The review writes the claim again. The published certificate applies to the smoothed classifier, with the paper's sampling procedure and probability. The product does not implement that procedure. The honest datasheet sentence is: we evaluated the base classifier against a stated attack, and we do not claim the paper's certificate. If the product later adopts smoothing, the datasheet must name the sample count, the noise level, the abstention rule, and the preprocessing that sits outside or inside the proof.

## Reading order for a robustness paper

1. Threat model: knowledge, goal, budget, channel.
2. Claim: empirical rate, or certified radius with probability.
3. Evaluation: attacks, adaptivity, restarts.
4. Cost: accuracy, latency, abstention.
5. Gap: what the deployed system does differently from the evaluated system.

A release decision that skips the fifth item is how certificates get copied onto systems they do not cover.

## Practice sequence

Read the Level 3 adversarial-examples lesson if the gradient notation is rusty. Then take one sentence from the Cohen smoothing paper's abstract and rewrite it with every slot filled: classifier, norm, radius, dataset, and probability. Do not reuse that sentence for a chatbot.
