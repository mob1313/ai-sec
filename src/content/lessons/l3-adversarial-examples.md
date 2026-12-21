# Adversarial examples

An adversarial example is an input that a person still reads as ordinary, while a trained model assigns it the wrong label or the wrong action. The change can be a few pixels, a small waveform perturbation, or a handful of tokens. The security question is precise: given a deployed classifier or policy, how much must an attacker change the input before the decision flips, and which defenses actually raise that cost?

This lesson writes the attack math in classroom form. The goal is to reason about threat models, budgets, and evaluation. The goal is not to produce attack code against a live service.

## Classifier, loss, and the input gradient

Write a classifier as a function `f`. The input is `x`. The learned parameters are `theta`. After training, inference is:

```
y_hat = f(theta, x)
```

Training chose `theta` by minimizing a loss `J(theta, x, y)` on labeled pairs `(x, y)`. Cross-entropy is the usual choice for classification. After training, `theta` is frozen.

An untargeted adversarial example keeps `theta` fixed and searches for a nearby `x_adv` that increases the loss on the true label `y`, or that makes `f(theta, x_adv)` disagree with `y`. A targeted attack instead decreases the loss of a chosen wrong label `y_target`.

The gradient of the loss with respect to the input is the vector `grad_x J(theta, x, y)`. Each coordinate says how the loss would change if that input coordinate moved a little. For an image, the vector has one entry per pixel channel. Backpropagation already computes this quantity during training; the only change is that the derivative is taken with respect to `x` rather than with respect to `theta`.

If the gradient at coordinate `i` is positive, increasing `x_i` increases the loss. If it is negative, decreasing `x_i` increases the loss. An attacker who wants the model to fail therefore wants to move `x` in the direction that raises `J`.

:::note
The gradient `grad_x J` is a local linear approximation. It is exact only for an infinitesimal step. Real attacks take a finite step, then often recompute the gradient. That is why a one-step method and an iterative method can succeed on different inputs even when they share the same budget.
:::

## Fast Gradient Sign Method

The Fast Gradient Sign Method (FGSM) takes one step of size `epsilon` in the sign of the input gradient:

```
x_adv = x + epsilon * sign(grad_x J(theta, x, y))
```

The `sign` function replaces every positive coordinate with `+1` and every negative coordinate with `-1`. Zero stays zero. Every moved coordinate therefore changes by magnitude `epsilon`. After the step, `x_adv` is clipped back into the valid input range, for example pixel values in `[0, 1]`.

FGSM is cheap: one forward pass and one backward pass. It assumes the loss surface near `x` is well described by the sign of the gradient. When that assumption holds, a small `epsilon` is enough to flip the label. When the surface curves sharply, a single step can overshoot or undershoot, which is why iterative methods exist.

A targeted FGSM step uses the opposite sign of the gradient of the target-class loss, because the attacker now wants that loss to fall:

```
x_adv = x - epsilon * sign(grad_x J(theta, x, y_target))
```

## Perturbation budgets: L_inf, L_2, and L_0

A budget says which perturbed inputs still count as the same example for the threat model.

The L_inf budget bounds the largest coordinate change:

```
||x_adv - x||_inf = max_i |x_adv_i - x_i|  <=  epsilon
```

FGSM is built for this budget. Every pixel may move by at most `epsilon`. On an 8-bit image, `epsilon = 8/255` means no channel may change by more than 8 intensity levels.

The L_2 budget bounds Euclidean length:

```
||x_adv - x||_2 = sqrt(sum_i (x_adv_i - x_i)^2)  <=  epsilon
```

A few coordinates may move a lot if most stay still, as long as the total energy stays inside the ball. L_2 attacks often look like faint structured noise rather than a uniform haze.

The L_0 budget bounds how many coordinates may change at all:

```
||x_adv - x||_0 = number of indices i with x_adv_i != x_i  <=  k
```

L_0 is a count, not a true norm, but the name is standard. Sparse attacks, including one-pixel changes and a few edited tokens, live in this family. A change that is tiny in L_0 can be large in L_inf, because the few edited coordinates may jump far.

The budget is part of the security claim. "The model is robust" is incomplete until the norm, the radius, the input domain, and the allowed attacker knowledge are named.

## Iterative FGSM and projected gradient descent

Iterative FGSM repeats a small signed step of size `alpha` and clips after each step:

```
x_0     = x
x_{t+1} = clip( x_t + alpha * sign(grad_x J(theta, x_t, y)) )
```

The clip keeps the iterate inside the L_inf ball of radius `epsilon` around the original `x`, and inside the valid input range. After enough steps, the attacker has walked toward the boundary of the ball along a locally increasing path.

Projected gradient descent (PGD) is the same idea stated as constrained optimization. Start at `x`, or at a random point inside the ball. Take a gradient step. Project the result back onto the feasible set:

```
x_{t+1} = Project_{B(x, epsilon)}( x_t + alpha * grad_x J(theta, x_t, y) )
```

For an L_inf ball, projection is coordinate-wise clipping into `[x_i - epsilon, x_i + epsilon]`. For an L_2 ball, projection rescales the perturbation if its Euclidean length exceeds `epsilon`. Random restarts matter: the loss inside the ball is not convex, so one starting point can miss a stronger adversarial point that another start would find.

PGD is the usual yardstick for empirical robustness. A defense that survives a weak one-step attack and fails under multi-step PGD with restarts has not been shown to be robust.

```diagram
Clean input x
    |
    v
Compute loss J(theta, x, y)
    |
    v
Gradient wrt input: grad_x J
    |
    +-- FGSM: one step, x + epsilon * sign(grad)
    |
    +-- PGD loop:
          step along gradient
          project into epsilon-ball and valid range
          repeat T times, optionally with random restarts
    |
    v
Candidate x_adv  -->  evaluate f(theta, x_adv)
    |
    +-- label flipped inside budget?  attack succeeded
    +-- label held?                  try more steps, restarts, or a transfer model
```

## White-box, black-box, and transferability

In a white-box setting the attacker knows `theta`, the architecture, and the preprocessing, and can compute `grad_x J`. FGSM and PGD are white-box methods. This setting matches an insider, a leaked checkpoint, an open-weight model, or a research evaluation of the model itself.

In a black-box setting the attacker can only query the system. Queries may return a label, a score vector, or only a success or failure. Gradient-free search, finite-difference estimates, and substitute models become relevant. Query volume, rate limits, and detection of probing then become part of the defense.

Transferability is the empirical fact that an adversarial example crafted on model A often fools model B, especially when A and B were trained on similar data for the same task. An attacker can train or download a substitute, craft `x_adv` on the substitute, and submit that input to the target. Transfer turns a black-box problem into a white-box problem on a proxy. Hidden weights are therefore an incomplete mitigation.

Physical and pipeline effects sit on top of these settings. A printed patch, a camera resample, or a tokenizer can destroy a fragile digital perturbation. Robustness claims should name the channel: digital L_inf noise, physical transformations, or semantic edits such as paraphrases.

## Why hiding gradients fails: gradient masking

Some defenses try to make the model hard to attack by hiding or breaking the gradient. Examples include non-differentiable preprocessing, randomized input transforms, shattered gradients, and stochastic classifiers whose backward pass does not match the forward decision. On a naive white-box test, FGSM or PGD then fails, and the reported robust accuracy looks high.

That failure is often gradient masking, also called obfuscated gradients. The model is still vulnerable; the attacker's local derivative is simply a bad guide. Evidence of masking includes: one-step attacks failing while iterative or black-box attacks succeed; transfer attacks from an undefended substitute succeeding; robustness that collapses when the attacker approximates the missing gradient; and attack success that does not increase as the budget grows.

:::warning
A defense evaluation that reports only white-box FGSM success against the defended model can certify a broken gradient rather than a robust model. Require adaptive attacks, transfer checks, and gradient-free or score-based attacks before treating a robustness number as a security result.
:::

Gradient masking is a measurement failure with a security consequence. Operators who ship the masked model believe the attack surface shrank. Attackers who ignore the broken gradient and use transfer or search still succeed.

## Adversarial training as the defense idea

Adversarial training treats robustness as a training objective. For each clean example, the trainer first finds a strong adversarial perturbation inside the budget, then updates `theta` so that the model classifies that perturbed input correctly. In min-max form:

```
min_theta  E[  max_{||delta|| <= epsilon}  J(theta, x + delta, y)  ]
```

The inner maximization is approximated by PGD or a cheaper relative. The outer minimization is ordinary stochastic gradient descent on those adversarial examples. The trained model is asked to be correct not only at `x` but throughout the ball around `x`.

This defense spends capacity on the same neighborhood the attacker will search. It has costs. Training is several times more expensive than ordinary training. Clean accuracy often drops. Robustness is budget-specific: a model trained for L_inf radius `epsilon` is not automatically robust at `2 * epsilon`, under L_2, or under semantic edits. Adaptive evaluation is still required.

Other useful layers sit beside adversarial training: input constraints, sensor fusion, detection of out-of-distribution probes, rate limits, and human review for high-impact decisions. For language models, the analogous idea is to train or filter against paraphrases, token-level edits, and policy-bypass rewrites, then measure remaining failure under adaptive attacks. A single static blocklist is closer to gradient masking than to adversarial training: it hides one attack path and leaves nearby paths open.

## Worked examples

### Worked example 1: one FGSM step on a two-feature input

Let `x = [0.40, 0.70]`, true label `y = 1`, and suppose the input gradient of the loss is `grad_x J = [0.80, -0.30]`. Then `sign(grad_x J) = [+1, -1]`. With `epsilon = 0.10`:

```
x_adv = [0.40, 0.70] + 0.10 * [+1, -1] = [0.50, 0.60]
```

The L_inf distance is `0.10`. The L_2 distance is `sqrt(0.10^2 + 0.10^2) ≈ 0.141`. The L_0 distance is `2`, because both coordinates moved. If the valid range is `[0, 1]`, no extra clip is required. If `f(theta, x_adv)` still predicts class 1, the one-step attack failed at this radius; an iterative attack or a larger `epsilon` is the next classroom check.

### Worked example 2: one PGD step with projection

Start from the same `x`. Use L_inf radius `epsilon = 0.10` and step size `alpha = 0.04`. Suppose the first gradient again has sign `[+1, -1]`. The unconstrained step lands at `[0.44, 0.66]`. That point is still inside the ball `[0.30, 0.50] x [0.60, 0.80]`, so projection leaves it unchanged. After several steps the iterate may try to leave the ball, for example reaching `[0.53, 0.58]`. Projection then clips it to `[0.50, 0.60]`.

### Worked example 3: reading a robustness claim

A vendor reports "robust accuracy 91% against FGSM at epsilon = 4/255." Ask four questions. Was the attack white-box with true gradients, or only transfer? Was PGD with restarts also run? Was the budget L_inf, L_2, or L_0? Did the defense include randomized preprocessing that could mask gradients? If only the one-step white-box number is available, the claim is a result for that weak attack, not a robustness certificate.

## Common mistakes

- Reporting robustness without naming the norm, radius, attacker knowledge, and number of attack steps.
- Treating a failed FGSM run as proof of robustness when PGD, restarts, or transfer attacks were never tried.
- Assuming a black-box API is safe because weights are hidden, while ignoring substitute models and transferability.
- Adding non-differentiable filters and celebrating the drop in white-box attack success, which can be gradient masking.
- Using adversarial training at one budget and then claiming robustness to unrelated perturbations such as paraphrases or physical recapture.
- Clipping pixels after FGSM and forgetting that clipping itself changes the realized L_inf distance.
- Evaluating only on digital tensors when the deployed system sees cameras, microphones, tokenizers, or retrieval pipelines that transform the input first.
- Publishing attack code against a live third-party model as if that were the same activity as a classroom gradient calculation.

Adversarial examples are a statement about local sensitivity of `f` under a named budget. The math of FGSM and PGD tells you how a white-box attacker spends that budget. Transferability and gradient masking tell you why incomplete evaluations lie. Adversarial training is the defense idea that spends capacity in the same neighborhood the attacker searches.
