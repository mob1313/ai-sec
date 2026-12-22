# Adversarial examples

An adversarial example is an input that remains close to an ordinary input under a stated distance, yet causes a trained model to change its decision. The closeness constraint is the threat model. Without a named budget, "close" is a slogan. With a named budget, robustness becomes a measurable claim: under this norm, this radius, this input domain, and this attacker knowledge, how often does the decision hold?

This lesson writes the classroom mathematics of evasion. It covers the input gradient, the Fast Gradient Sign Method, L-infinity, L-2, and L-0 budgets, projected gradient descent, transferability, gradient masking, and adversarial training. The purpose is to evaluate defenses. The purpose is not to attack a live service. Classroom equations stay on toy tensors and authorized test models.

Szegedy, Zaremba, Sutskever, Bruna, Erhan, Goodfellow, and Fergus reported in 2013 that several vision networks were surprisingly sensitive to small, often imperceptible perturbations ("Intriguing properties of neural networks," arXiv:1312.6199). Goodfellow, Shlens, and Szegedy then gave a cheap first-order construction and a linear explanation in 2014. Madry, Makelov, Schmidt, Tsipras, and Vladu treated robustness as a min-max training problem in 2017 and used projected gradient descent as the inner maximizer. Those three papers are the spine of this lesson.

## Threat model before any equation

Write the deployed decision rule as a function of frozen parameters. After training, inference is:

```
y_hat = f(theta, x)
```

The input `x` lives in a domain `X`, for example pixel tensors in `[0, 1]^{H x W x C}`, waveforms, or token sequences after embedding. The true label is `y`. The loss used at training time is `J(theta, x, y)`. Cross-entropy is the usual classification loss.

An evasion attacker does not change `theta`. The attacker chooses a perturbed input `x_adv` inside a feasible set `S(x)` and tries to make `f(theta, x_adv)` disagree with `y`, or, in a targeted attack, agree with a chosen wrong label `y_target`. The feasible set encodes the budget, the valid input range, and any domain constraints such as "the file must still parse."

Name five items before you accept a robustness number:

- Attacker knowledge: white-box weights and gradients, score-based query access, label-only access, or transfer from a substitute.
- Attacker goal: untargeted error, targeted class, or a downstream action such as a missed detection.
- Budget: the norm or other distance, the radius, and the valid range.
- Channel: digital tensors, a camera pipeline, a tokenizer, or a retrieval preprocessor.
- Evaluation protocol: attack steps, restarts, query limits, and whether the attack was adapted to the defense.

A claim that omits any of these items is not yet a security claim. Two papers can both report "robust accuracy" and still be incomparable if one used one-step FGSM and the other used multi-restart PGD.

:::note
White-box evaluation is the right first test when the defender, the auditor, or an insider can compute gradients. Black-box evaluation is the right additional test when the deployed interface hides weights. Passing only the weaker of the two settings does not establish robustness for the stronger setting.
:::

## Classifier, loss, and the input gradient

Training chose `theta` by minimizing expected loss on labeled pairs. After training, `theta` is frozen. An untargeted adversarial example searches for a nearby `x_adv` that increases `J(theta, x_adv, y)`, which typically decreases the model's confidence in the true class. A targeted attack instead decreases `J(theta, x_adv, y_target)`.

The gradient of the loss with respect to the input is the vector `grad_x J(theta, x, y)`. Each coordinate is a partial derivative: how the loss would change if that input coordinate moved by a tiny amount. For an image, the vector has one entry per pixel channel. Backpropagation already computes related derivatives during training. The change is that the derivative is taken with respect to `x` rather than with respect to `theta`.

If the gradient at coordinate `i` is positive, increasing `x_i` increases the loss. If it is negative, decreasing `x_i` increases the loss. A first-order attacker who wants the model to fail therefore wants to move `x` in a direction that raises `J`, subject to the budget.

The gradient is a local linear approximation. Taylor expansion says:

```
J(theta, x + delta, y)  ≈  J(theta, x, y) + <grad_x J(theta, x, y), delta>
```

The approximation is accurate only while `delta` is small and the loss surface is locally smooth. Real attacks take a finite step. Iterative methods recompute the gradient after each step because the linear picture expires.

Goodfellow, Shlens, and Szegedy argued that linear behavior in high-dimensional networks is enough to explain many adversarial examples. If a weight vector `w` is aligned with a perturbation whose coordinates all have magnitude `epsilon`, the activation `w^T x` can change by `epsilon` times the L1 norm of `w`. A small change per coordinate, accumulated across thousands of coordinates, can move a logit across a decision boundary. That argument is an explanation of sensitivity. It is not a proof that every model is equally vulnerable, and it is not a defense.

## Fast Gradient Sign Method

The Fast Gradient Sign Method (FGSM), introduced by Goodfellow, Shlens, and Szegedy in "Explaining and Harnessing Adversarial Examples" (arXiv:1412.6572, 2014; ICLR 2015), takes one step of size `epsilon` in the sign of the input gradient:

```
x_adv = x + epsilon * sign(grad_x J(theta, x, y))
```

The `sign` function replaces every positive coordinate with `+1` and every negative coordinate with `-1`. Zero stays zero. Every moved coordinate therefore changes by magnitude `epsilon`, so the unclipped step saturates an L-infinity budget of radius `epsilon`. After the step, `x_adv` is clipped back into the valid input range, for example `[0, 1]` for normalized pixels. Clipping can reduce the realized L-infinity distance below `epsilon` on coordinates that were already near the boundary of the valid range.

FGSM is cheap: one forward pass and one backward pass. It assumes the loss surface near `x` is well described by the sign of the gradient. When that assumption holds, a modest `epsilon` can flip the label. When the surface curves sharply, a single step can overshoot or undershoot. That is why iterative methods exist, and why a failed FGSM run is weak evidence of robustness.

A targeted FGSM step uses the opposite sign of the gradient of the target-class loss, because the attacker now wants that loss to fall:

```
x_adv = x - epsilon * sign(grad_x J(theta, x, y_target))
```

Some implementations take the gradient of the target logit rather than the target loss. The classroom point is the sign convention: untargeted FGSM ascends the true-label loss; targeted FGSM descends the target-label loss.

Goodfellow and coauthors also used FGSM as a training regularizer: train on a mixture of clean and FGSM-perturbed examples. That idea is a precursor of adversarial training. It is weaker than the later min-max formulation because a one-step inner attack is an incomplete maximizer.

## Perturbation budgets: L-infinity, L-2, and L-0

A budget says which perturbed inputs still count as the same example for the threat model. Three families dominate the vision literature. Language and malware settings often need different distances, such as edit distance or semantic equivalence, but the same discipline applies: name the distance.

The L-infinity budget bounds the largest coordinate change:

```
||x_adv - x||_inf = max_i |x_adv_i - x_i|  <=  epsilon
```

FGSM is built for this budget. Every coordinate may move by at most `epsilon`. On an 8-bit image stored as integers `0` to `255`, `epsilon = 8/255` means no channel may change by more than 8 intensity levels after conversion to the model's numeric range. L-infinity noise often looks like a faint uniform haze if `epsilon` is small.

The L-2 budget bounds Euclidean length:

```
||x_adv - x||_2 = sqrt(sum_i (x_adv_i - x_i)^2)  <=  epsilon
```

A few coordinates may move a lot if most stay still, as long as the total energy stays inside the ball. L-2 attacks often look like faint structured noise rather than a uniform haze. Comparing an L-2 radius with an L-infinity radius requires care: the same numeric `epsilon` does not mean the same feasible set.

The L-0 budget bounds how many coordinates may change at all:

```
||x_adv - x||_0 = number of indices i with x_adv_i != x_i  <=  k
```

L-0 is a count, not a true norm, but the name is standard. Sparse attacks, including one-pixel changes and a few edited tokens, live in this family. A change that is tiny in L-0 can be large in L-infinity, because the few edited coordinates may jump far. Carlini and Wagner studied optimization attacks under L-0, L-2, and L-infinity distances and showed that a defense must be tested against strong attacks matched to the claimed distance ("Towards Evaluating the Robustness of Neural Networks," IEEE S&P 2017).

The budget is part of the security claim. "The model is robust" is incomplete until the norm, the radius, the input domain, and the allowed attacker knowledge are named. Robustness at `epsilon = 8/255` under L-infinity does not imply robustness at `16/255`, under L-2, under a physical camera, or under a paraphrase.

| Budget | What it limits | Typical picture | Projection after a step |
| --- | --- | --- | --- |
| L-infinity | Largest per-coordinate change | Uniform small haze | Clip each coordinate into the epsilon box |
| L-2 | Euclidean length of the change | Structured faint noise | Rescale if the length exceeds epsilon |
| L-0 | Number of changed coordinates | Sparse edits | Keep only the allowed number of edits |

## Iterative methods and projected gradient descent

Iterative FGSM, sometimes called BIM or I-FGSM, repeats a small signed step of size `alpha` and clips after each step:

```
x_0     = x
x_{t+1} = clip_{X}( Project_{B_inf(x, epsilon)}( x_t + alpha * sign(grad_x J(theta, x_t, y)) ) )
```

The projection keeps the iterate inside the L-infinity ball of radius `epsilon` around the original `x`. The clip keeps it inside the valid input range `X`. After enough steps, the attacker has walked toward the boundary of the ball along a locally increasing path.

Madry, Makelov, Schmidt, Tsipras, and Vladu, in "Towards Deep Learning Models Resistant to Adversarial Attacks" (arXiv:1706.06083, 2017; ICLR 2018), treated the inner problem as constrained maximization and used projected gradient descent (PGD) as a strong first-order adversary. Start at `x`, or at a random point inside the ball. Take a gradient step. Project the result back onto the feasible set:

```
x_{t+1} = Project_{S(x)}( x_t + alpha * grad_x J(theta, x_t, y) )
```

A sign-PGD variant replaces the raw gradient with its sign, which matches an L-infinity geometry:

```
x_{t+1} = Project_{B_inf(x, epsilon) ∩ X}( x_t + alpha * sign(grad_x J(theta, x_t, y)) )
```

For an L-infinity ball, projection is coordinate-wise clipping into `[x_i - epsilon, x_i + epsilon]`, then into the valid range. For an L-2 ball, projection rescales the perturbation if its Euclidean length exceeds `epsilon`:

```
delta = x_candidate - x
if ||delta||_2 > epsilon:
    delta = epsilon * delta / ||delta||_2
x_projected = clip_X(x + delta)
```

Random restarts matter. The loss inside the ball is not concave, so one starting point can miss a stronger adversarial point that another start would find. Madry and coauthors treated PGD as a universal first-order adversary for the models they studied: if a defense survived many PGD restarts, weaker first-order attacks were unlikely to find much more. That empirical claim is about first-order attacks on those networks. It is not a certificate against every future attack, and it does not excuse skipping gradient-free checks when the defense may mask gradients.

PGD is the usual yardstick for empirical robustness under a named L-p budget. A defense that survives a weak one-step attack and fails under multi-step PGD with restarts has not been shown to be robust.

```diagram
Clean input x, frozen theta, budget S(x)
    |
    v
Compute loss J(theta, x, y)
    |
    v
Gradient with respect to input: grad_x J
    |
    +-- FGSM: one step, x + epsilon * sign(grad), then clip to valid range
    |
    +-- PGD loop:
          optional random start inside S(x)
          step along gradient or sign(gradient)
          project into S(x) and valid range
          repeat T times
          keep the strongest failure across restarts
    |
    v
Candidate x_adv  -->  evaluate f(theta, x_adv)
    |
    +-- decision changed inside budget?  attack succeeded on this input
    +-- decision held?                  record a hold, then try more steps or restarts
    |
    v
Report robust accuracy, clean accuracy, budget, steps, restarts, and attacker knowledge
```

## White-box, black-box, transfer, and the physical channel

In a white-box setting the attacker knows `theta`, the architecture, and the preprocessing, and can compute `grad_x J`. FGSM and PGD are white-box methods. This setting matches an insider, a leaked checkpoint, an open-weight model, or a research evaluation of the model itself.

In a black-box setting the attacker can only query the system. Queries may return a label, a score vector, or only a success or failure. Gradient-free search, finite-difference estimates, and substitute models become relevant. Query volume, rate limits, and detection of probing then become part of the defense. Chen, Zhang, Sharma, Yi, and Hsieh studied zeroth-order optimization attacks that estimate gradients from scores (ZOO, 2017). The defensive lesson is that hiding the backward pass does not hide the decision surface.

Transferability is the empirical fact, already noted by Szegedy and coauthors and developed by Papernot, McDaniel, and Goodfellow, that an adversarial example crafted on model A often fools model B, especially when A and B were trained on similar data for the same task. An attacker can train or obtain a substitute, craft `x_adv` on the substitute, and submit that input to the target. Transfer turns a black-box problem into a white-box problem on a proxy. Hidden weights are therefore an incomplete mitigation.

Physical and pipeline effects sit on top of these settings. Eykholt, Evtimov, Fernandes, Li, Rahmati, Xiao, Prakash, Kohno, and Song showed that stop-sign classifiers could be fooled by physical stickers under changing viewpoints ("Robust Physical-World Attacks on Deep Learning Visual Classification," CVPR 2018). A printed patch, a camera resample, JPEG compression, or a tokenizer can destroy a fragile digital perturbation. Robustness claims should name the channel: digital L-infinity noise, physical transformations, or semantic edits such as paraphrases.

Language models add a discrete input space. Token edits, synonym substitutions, and universal trigger phrases can change a classifier or a policy without a continuous pixel budget. Wallace, Feng, Kandpal, Gardner, and Singh constructed universal adversarial triggers: short token sequences that, when prepended, pushed many inputs toward a target prediction ("Universal Adversarial Triggers for Attacking and Analyzing NLP," EMNLP 2019). The budget there is closer to L-0 over tokens, plus fluency constraints. Do not paste a vision epsilon onto a text system and call the result a threat model.

## Why a defense claim needs an adaptive evaluation

A defense is a modification of the pipeline: adversarial training, randomized preprocessing, input transformation, detection, quantization, or a non-differentiable filter. An adaptive evaluation asks what happens when the attacker knows that defense and redesigns the attack around it. A non-adaptive evaluation reuses an attack designed for the undefended model.

Non-adaptive numbers fail in predictable ways. A randomized defense can make a single-sample gradient noisy, so one PGD run looks weak, while an attacker who averages gradients over the randomness, or who uses a gradient-free method, still succeeds. A detector that flags FGSM noise can miss a different perturbation family. A preprocessor that crops or rescales can break a perturbation crafted for the original resolution, until the attacker includes the preprocessor in the attack loop.

Athalye, Carlini, and Wagner analyzed a set of ICLR 2018 defenses and found that several reported robustness gains came from obfuscated gradients rather than from a harder decision problem ("Obfuscated Gradients Give a False Sense of Security: Circumventing Defenses to Adversarial Examples," ICML 2018). They described three masking patterns: shattered gradients from non-differentiable or unstable components, stochastic gradients from randomized classifiers, and exploding or vanishing gradients from iterative or recurrent computation. In each case, a naive white-box attack failed, and an adapted attack succeeded.

Evidence that a reported gain may be masking includes:

- One-step attacks fail while iterative attacks succeed.
- White-box attacks fail while transfer or black-box attacks succeed.
- Attack success does not increase as the budget grows.
- Replacing the defense's backward pass with an identity or a smooth approximation restores attack success.
- Random restarts or expectation-over-randomness attacks change the result sharply.

:::warning
A defense evaluation that reports only white-box FGSM success against the defended model can certify a broken gradient rather than a robust model. Require adaptive attacks, transfer checks, and gradient-free or score-based attacks before treating a robustness number as a security result.
:::

Carlini, Athalye, Papernot, and colleagues later published evaluation guidance that makes the same point in operational form: state the threat model, try adaptive attacks, check that iterative attacks beat one-step attacks, and do not treat a single attack implementation as a proof ("On Evaluating Adversarial Robustness," arXiv:1902.06705, 2019). For a defender, the practical rule is simple. If you propose a defense, you must also propose the strongest attack you can run against that defense, including knowledge of the defense.

## Adversarial training as the defense idea

Adversarial training treats robustness as a training objective. Madry and coauthors wrote the problem as a saddle point. For a perturbation set `S`:

```
min_theta  rho(theta),    rho(theta) = E_{(x, y) ~ D} [  max_{delta in S}  J(theta, x + delta, y)  ]
```

The inner maximization looks for a worst-case perturbation inside the budget. The outer minimization updates `theta` so that even those worst-case inputs have low loss. In practice the inner maximum is approximated by PGD or a cheaper relative, and the outer minimization is stochastic gradient descent on the resulting adversarial examples.

The trained model is asked to be correct not only at `x` but throughout the ball around `x`. This defense spends capacity on the same neighborhood the attacker will search. It has costs. Training is several times more expensive than ordinary training, because each step may run an inner PGD loop. Clean accuracy often drops. Robustness is budget-specific: a model trained for L-infinity radius `epsilon` is not automatically robust at `2 * epsilon`, under L-2, or under semantic edits.

Adversarial training is not a proof. A model can be robust to the PGD attacker used at training time and still fail against a stronger adaptive attacker, a different norm, or a physical channel. Certified defenses such as randomized smoothing give a different kind of guarantee: a radius inside which the smoothed classifier's decision is constant, under stated noise assumptions. Certificates are valuable and usually apply to a restricted class of models and distances. Empirical PGD robustness and certified robustness answer different questions. Report which one you measured.

Other useful layers sit beside adversarial training: input constraints, sensor fusion, detection of out-of-distribution probes, rate limits, human review for high-impact decisions, and application checks that do not trust a single classifier. Detection is not robustness. A detector that flags some adversarial inputs can itself be attacked, and a missed detection still leaves the original model in the decision path. For language models, the analogous training idea is to train or filter against paraphrases, token-level edits, and policy-bypass rewrites, then measure remaining failure under adaptive attacks. A single static blocklist is closer to gradient masking than to adversarial training: it hides one attack path and leaves nearby paths open.

## Defensive evaluation pseudocode

The following classroom procedure is written for a defender who already has an authorized copy of a model and a held-out test set. It measures empirical robust accuracy. It does not target a third-party API.

```
inputs:
  model f with frozen parameters theta
  test set D of pairs (x, y)
  budget S, for example L-infinity radius epsilon
  step size alpha, step count T, restart count R
  valid range clip

clean_correct = 0
robust_correct = 0

for each (x, y) in D:
    if f(theta, x) == y:
        clean_correct += 1

    held = True
    for restart in 1..R:
        x_t = random_point_in(S(x)) if restart > 1 else x
        for step in 1..T:
            g = gradient_of_loss_wrt_input(f, theta, x_t, y)
            x_t = project_onto(S(x), x_t + alpha * sign(g))
            x_t = clip_to_valid_range(x_t, clip)
            if f(theta, x_t) != y:
                held = False
                break
        if not held:
            break

    if f(theta, x) == y and held:
        robust_correct += 1

report:
  clean accuracy  = clean_correct / |D|
  robust accuracy = robust_correct / |D|
  plus epsilon, norm, T, R, alpha, and whether the attack was adaptive to any defense
```

Read the report with suspicion if robust accuracy is high and any of the following is true: `T` is 1, `R` is 1, the defense randomizes inputs and the attack ignored that randomness, or a transfer attack from an undefended sibling model succeeds often. Raise `T` and `R` until the robust accuracy stops falling, then add a gradient-free check on a sample of inputs that PGD failed to break.

For a randomized defense `f_rand`, replace the single gradient with an average over several noise draws before each step. That is the expectation-over-transformation idea: the attacker optimizes the expected loss under the defender's randomness, rather than one unlucky or lucky draw.

## Worked examples

### Worked example 1: one FGSM step on a two-feature input

Let `x = [0.40, 0.70]`, true label `y = 1`, and suppose the input gradient of the loss is `grad_x J = [0.80, -0.30]`. Then `sign(grad_x J) = [+1, -1]`. With `epsilon = 0.10`:

```
x_adv = [0.40, 0.70] + 0.10 * [+1, -1] = [0.50, 0.60]
```

The L-infinity distance is `0.10`. The L-2 distance is `sqrt(0.10^2 + 0.10^2) ≈ 0.141`. The L-0 distance is `2`, because both coordinates moved. If the valid range is `[0, 1]`, no extra clip is required. If `f(theta, x_adv)` still predicts class 1, the one-step attack failed at this radius. An iterative attack, a larger allowed radius in a research setting, or a check that the gradient was computed correctly is the next classroom step. The failed one-step attack is not a robustness certificate.

### Worked example 2: one PGD step with projection

Start from the same `x`. Use L-infinity radius `epsilon = 0.10` and step size `alpha = 0.04`. Suppose the first gradient again has sign `[+1, -1]`. The unconstrained step lands at `[0.44, 0.66]`. That point is still inside the ball `[0.30, 0.50] x [0.60, 0.80]`, so projection leaves it unchanged. After several steps the iterate may try to leave the ball, for example reaching `[0.53, 0.58]`. Projection then clips it to `[0.50, 0.60]`. If a later gradient would push the second coordinate below `0.60`, projection holds it at `0.60`. The attacker is searching the boundary of the allowed set, not wandering without a budget.

Now change the budget to L-2 with `epsilon = 0.10`. The FGSM point from example 1 has L-2 length about `0.141`, which is outside the L-2 ball. An L-2 projection would rescale that perturbation by `0.10 / 0.141 ≈ 0.71`, producing a smaller move. The same raw step is legal under one budget and illegal under the other. That is why the norm belongs in the claim.

### Worked example 3: reading a robustness claim

A vendor reports "robust accuracy 91% against FGSM at epsilon = 4/255." Ask six questions. Was the attack white-box with true gradients, or only transfer? Was PGD with restarts also run, and with how many steps? Was the budget L-infinity, L-2, or L-0? Did the defense include randomized preprocessing that could mask gradients? Was the evaluation adaptive to the defense? Was the channel digital tensors or a camera pipeline? If only the one-step white-box number is available, the claim is a result for that weak attack, not a robustness certificate.

### Worked example 4: adaptive evaluation of a randomized crop

A team adds a random crop and resize in front of a classifier and reports that PGD success falls from 80% to 12%. The PGD implementation differentiated through a single crop. An adaptive evaluation samples several crops per step, averages the input gradients, and also runs a score-based attack that never needs a gradient. Success returns to 61%. The crop layer added latency and a little noise. It did not create 88% robust accuracy. The first report measured obfuscated gradients. The second report measured the defense.

## Common mistakes

- Reporting robustness without naming the norm, radius, attacker knowledge, channel, step count, and restart count.
- Treating a failed FGSM run as proof of robustness when PGD, restarts, or transfer attacks were never tried.
- Assuming a black-box API is safe because weights are hidden, while ignoring substitute models and transferability.
- Adding non-differentiable filters and celebrating the drop in white-box attack success, which can be gradient masking.
- Using adversarial training at one budget and then claiming robustness to unrelated perturbations such as paraphrases or physical recapture.
- Clipping pixels after FGSM and forgetting that clipping itself changes the realized L-infinity distance.
- Evaluating only on digital tensors when the deployed system sees cameras, microphones, tokenizers, or retrieval pipelines that transform the input first.
- Comparing two papers' robust accuracies when one used untargeted error and the other used targeted success.
- Treating a detector's true-positive rate as if it were the underlying classifier's robust accuracy.
- Publishing attack code against a live third-party model as if that were the same activity as a classroom gradient calculation.

## What to remember when you evaluate

Adversarial examples are a statement about local sensitivity of `f` under a named budget. FGSM, from Goodfellow, Shlens, and Szegedy (2014), spends an L-infinity budget in one signed step. PGD, used by Madry and coauthors (2017) as the inner maximizer of a robust-optimization problem, spends the same budget over many projected steps and restarts. Transferability and gradient masking tell you why incomplete evaluations lie. Adversarial training is the defense idea that spends capacity in the same neighborhood the attacker searches. A defense claim needs an adaptive evaluation because the attacker is allowed to know the defense. Until that evaluation exists, the honest sentence is: we measured this attack, under this budget, against this interface.

## Sources

- Christian Szegedy and colleagues, "Intriguing properties of neural networks," 2013. [https://arxiv.org/abs/1312.6199](https://arxiv.org/abs/1312.6199)
- Ian Goodfellow, Jonathon Shlens, and Christian Szegedy, "Explaining and Harnessing Adversarial Examples," 2014. [https://arxiv.org/abs/1412.6572](https://arxiv.org/abs/1412.6572)
- Aleksander Madry and colleagues, "Towards Deep Learning Models Resistant to Adversarial Attacks," 2017. [https://arxiv.org/abs/1706.06083](https://arxiv.org/abs/1706.06083)
