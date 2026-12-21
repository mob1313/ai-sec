# What AI, Machine Learning, and Deep Learning Are

After this lesson you will be able to tell artificial intelligence, machine learning, and deep learning apart; explain supervised, unsupervised, and reinforcement learning; describe training versus inference; and say why a security reviewer must inspect the data and the model, not only the application code.

## Three nested ideas

"AI," "machine learning," and "deep learning" are related, but they are not interchangeable.

**Artificial intelligence (AI)** is the broad goal of getting a computer to perform tasks we associate with human judgment: sorting photos, translating a sentence, or answering a customer question. A carefully written set of rules can be AI. A statistical model can be AI. A large neural network can be AI.

**Machine learning (ML)** is one family of techniques inside AI. Instead of a programmer writing every rule, the system learns patterns from examples. The programmer still writes code for loading data, measuring error, and updating the model. The *decision rules themselves* come from the data.

**Deep learning (DL)** is a subset of machine learning that uses neural networks with many layers. Each layer transforms numbers into a new representation. Large language models, many image systems, and many speech systems are deep learning systems.

```diagram
Artificial intelligence -> Machine learning -> Deep learning -> Large language models
```

A tax calculator that follows published formulas is software, but it is not learning. A spam filter that scores messages using weights learned from labeled email is machine learning. A model that reads an email as tokens and predicts "spam" or "not spam" with a deep neural network is deep learning.

## Rules versus learned patterns

A company that wants to flag phishing emails can write rules, such as flagging a password request from an unfamiliar domain. Rules are readable, but they fail when attackers change wording. A machine learning approach starts with labeled examples and searches for patterns that separate phishing from legitimate mail. After training, the model can score a new email it has never seen.

The learned model is a function: numbers go in, numbers come out. It is powerful because data shaped the function, and risky for the same reason. Incomplete, biased, or tampered examples become production behavior.

## Three ways a model can learn

### Supervised learning

In **supervised learning**, each training example comes with a label, the correct answer. The model learns to map inputs to labels, such as an email marked "phishing" or "legitimate." During training, the system predicts a label, compares it with the true label, and adjusts itself to reduce the error. After training, it predicts labels for new inputs.

Supervised learning is common in malware classification, fraud scoring, and content moderation. Label quality matters as much as quantity. If analysts disagree, or if yesterday's attacks are missing, the model learns a distorted picture.

### Unsupervised learning

In **unsupervised learning**, the data has no labels. The system looks for structure: groups, unusual points, or compact summaries. A security team might cluster login sessions or flag accounts far from every cluster. These methods do not know what "attack" means unless a person interprets the result. A cluster of unusual logins might be an incident, a new office, or a broken clock. They help prioritize attention. They do not declare guilt automatically.

### Reinforcement learning

In **reinforcement learning**, an agent takes actions and receives rewards or penalties. It learns a policy: which action to take in which situation, so that long-term reward is high. Game-playing systems and some robots use this style.

The security concern is that the reward is part of the specification. If the reward is easy to game, the agent can learn a shortcut that looks successful on the scoreboard and fails in the real world.

:::note
You do not need algorithm names yet. Notice the feedback the system received. A supervised model can copy labeling mistakes. A clustering system can hide an attack inside a "normal" group. An agent can optimize the score you wrote instead of the outcome you wanted.
:::

## Training and inference are different jobs

**Training** fits the model to data. The training code reads examples, measures error, and updates the model's internal numbers, called **parameters** or **weights**. During training, the model is allowed to change.

**Inference** uses a trained model to produce an output for a new input. The application calls the model, and the model returns a score, a label, or generated text. In most deployments, the weights stay fixed during inference. The model is not learning from this one user unless the product was designed to update itself.

```diagram
Collect examples -> Train and update weights -> Freeze a model version -> Run inference on new requests
```

Training is a supply-chain moment: who provided the data, who ran the job, and which artifact was saved? Inference is a runtime moment: who can send inputs, what can the model see, and where does the output go? An attacker who cannot rewrite your source code may still influence training data, steal a model file, or send crafted inputs at inference time.

A bank might train a fraud model every Sunday and score Monday's payments with that frozen model. A poisoned training table can quietly worsen the Sunday model. A flood of scoring requests can slow inference even though training is fine. The two phases fail in different ways.

## Why security people care about data and the model

A traditional review starts with code: inputs, authentication, queries, and dependencies. That review is still necessary for AI systems. It is no longer sufficient.

An AI feature has extra assets: training and evaluation data, labels, model weights, the inference service, and the application that decides what the model may see and do. A resume screener may look safe because it checks login. A code-only review would still miss biased historical labels, a training export that included home addresses, or a public upload form that lets anyone probe how candidates are scored. If a helpdesk model file is world-readable, an outsider can download learned behavior. If a contractor can replace the file, ticket routing can change without a classic code bug.

:::warning
A model is not harmless just because it is "only math." Weights can leak information about training data. A replaced model can change business decisions. A confidently wrong model can cause people to take harmful actions. Treat data, weights, and model outputs as assets, the same way you treat databases and credentials.
:::

## Worked example: a login-risk score

A team wants to score each login as low, medium, or high risk.

With rules only, they might flag a country change plus a new device. A stolen session cookie from the same country would slip through. With supervised learning, they collect past logins labeled "account takeover" or "normal" and train weights so known takeovers score high. With unsupervised learning, they cluster each user's normal pattern and flag distant logins, which can catch new attacks and also flag a user who started night shifts. With reinforcement learning, an agent might choose allow, challenge, or lock. If locks are punished too harshly, the agent may allow suspicious logins.

A reviewer would ask where labels came from, who can edit the training table, whether the model file is signed, and whether a user can retry until the score drops.

## Worked example: training versus inference in a chatbot

A company fine-tunes a language model on support articles. Fine-tuning is training: the weights change. After deployment, a customer question is sent to version 3 and tokens stream back. That is inference.

If a customer says the answer was wrong, the live model does not automatically correct itself unless a later training job uses that log. Mixing the phases causes two mistakes. Engineers may think the model is learning safely in production when it is only generating text. Or they may paste live customer chats into a training set without a privacy review, because they think of the chat as "just inference logs."

## Common mistakes

- **Treating AI, ML, and DL as synonyms.** The controls you need depend on which kind of system you actually have.
- **Assuming the model contains a database of correct answers.** Most models store patterns in weights. A fluent answer is not proof that a matching record was retrieved.
- **Reviewing only the application code.** If training data, labels, or model files can be altered or stolen, decisions can be altered or stolen even when the code looks clean.
- **Confusing training with inference.** Training changes the model. Inference uses a model. Logs from inference are not automatically safe training data.
- **Trusting unsupervised alerts as verdicts.** An anomaly score is a hint, not proof of an attack.
- **Ignoring the labels.** Supervised models copy the judgment in the labels, including bias, staleness, and tampering.

Next you will look inside a large language model.
