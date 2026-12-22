# What AI, Machine Learning, and Deep Learning Are

After this lesson you will be able to tell artificial intelligence, machine learning, and deep learning apart in plain language; explain supervised, unsupervised, and reinforcement learning with everyday examples; describe training versus inference; and say why a security reviewer must inspect the data and the model, not only the application code.

## Why these words matter

People use "AI" the way they once used "the computer": as a label for almost anything that feels clever. That habit causes real mistakes. A team may buy a product described as AI and assume it can reason like a careful employee. A reviewer may look only at the login page and miss the fact that yesterday's spreadsheet is now deciding who gets a loan. A beginner may hear "the model learned" and picture a student who understands the subject.

This lesson slows those words down. You do not need calculus. You do need a picture of what these systems actually do, because later lessons about chatbots, data leaks, and threat models all rest on that picture.

A useful starting analogy is a kitchen. Ordinary software is a recipe card: if the eggs are done, turn off the heat. Machine learning is closer to a cook who tasted a thousand soups and now guesses salt by pattern. Deep learning is a cook who learned those patterns through many small tasting steps, each one adjusting the next. The soup can still be wrong. The cook can still copy a bad teacher. The kitchen still needs locks on the pantry.

## Three nested ideas

**Artificial intelligence (AI)** is the broad goal of getting a computer to do tasks we associate with human judgment: sorting photos, translating a sentence, recommending a video, or answering a customer question. A carefully written set of rules can count as AI. A statistical model can count as AI. A large neural network can count as AI. The word names the ambition, not one technique.

**Machine learning (ML)** is one family of techniques inside AI. Instead of a programmer writing every decision rule, the system finds patterns in examples. The programmer still writes code for loading data, measuring error, and saving the result. The decision pattern itself comes from the examples.

**Deep learning (DL)** is a subset of machine learning that uses neural networks with many layers. Each layer transforms numbers into a new representation. Image classifiers, speech recognizers, and large language models are usually deep learning systems.

```diagram
Artificial intelligence -> Machine learning -> Deep learning -> Large language models
```

Read that diagram from left to right as "contains," not as "is better." A tax calculator that follows published brackets is ordinary software. It is useful, and it is not learning. A spam filter that scores messages with numbers learned from labeled email is machine learning. A model that reads an email as small text pieces and predicts "spam" or "not spam" with a deep neural network is deep learning. A chat assistant that continues a conversation one small text piece at a time is usually a large language model, which sits inside deep learning.

| Everyday system | What it is | Why |
| --- | --- | --- |
| A calculator that adds two numbers | Ordinary software | A person wrote the exact rule. |
| A thermostat that turns heat on below 68°F | Ordinary software, sometimes called automation | The rule is explicit. |
| A spam filter trained on labeled mail | Machine learning | The scoring pattern came from examples. |
| A photo app that finds faces with a many-layer network | Deep learning | Many layers learned visual patterns from images. |
| A chat assistant that writes a paragraph | Deep learning, specifically a large language model | It predicts likely next text from patterns in huge text collections. |

:::note
If a vendor says "AI-powered," ask a follow-up: does the product follow written rules, or did it learn a pattern from data? The security questions change with the answer. Rules can be read and tested one by one. Learned patterns live in data, labels, and a saved model file.
:::

## Rules versus learned patterns

Imagine a small shop that wants to flag suspicious card payments. A rules approach might say: flag any payment over $2,000 from a new device in a new country. That rule is easy to explain to a manager. It also misses a thief who stays under $2,000 and uses a stolen session from the same city.

A machine learning approach starts with past payments labeled "fraud" or "legitimate." The training process searches for combinations of clues that separated those two groups: time of day, amount, merchant type, device change, and so on. After training, the system can score a new payment it has never seen.

The learned model is a function. Numbers go in. Numbers come out. It is powerful because data shaped the function. It is risky for the same reason. Incomplete examples, rushed labels, or tampered rows become tomorrow's decisions.

A second analogy helps. A rules engine is a locked filing cabinet with a checklist taped to the door. A learned model is a junior clerk who studied last year's files and now sorts new files by resemblance. If last year's files were messy, biased, or secretly rewritten, the clerk will copy those habits. You cannot fix that by staring only at the clerk's desk lamp. You have to look at the files.

## Three ways a model can learn

Security people do not need every algorithm name on day one. They do need to know what kind of feedback the system received, because each kind of feedback can fail in a different way.

### Supervised learning

In **supervised learning**, each training example comes with a label, meaning the "correct" answer according to whoever labeled it. An email marked "phishing" or "legitimate" is a labeled example. A photo marked "cat" or "not cat" is a labeled example. A past login marked "account takeover" or "normal" is a labeled example.

During training, the system predicts a label, compares the prediction with the given label, and adjusts itself to reduce the error. After training, it predicts labels for new inputs that have no label yet.

Supervised learning is common in fraud scoring, malware classification, medical image flags, and content moderation. Label quality matters as much as quantity. If two analysts disagree, the model learns a muddle. If yesterday's attacks are missing from the examples, the model may treat a new attack as normal. If a tired contractor labels a batch at random to finish a quota, the model will treat that noise as truth.

Think of a spelling bee coach. The coach shows a word and the correct spelling. The student tries, hears whether the try matched, and adjusts. If the coach's answer key is wrong, the student becomes confidently wrong.

### Unsupervised learning

In **unsupervised learning**, the data has no labels. The system looks for structure: groups of similar items, unusual points, or compact summaries. A security team might cluster login sessions and notice a clump of accounts that all signed in from one new network at 3 a.m. A shop might group customers with similar browsing habits.

These methods do not know what "attack" means unless a person interprets the result. A cluster of unusual logins might be an incident, a new office, a software update, or a broken clock. Unsupervised tools help prioritize attention. They do not declare guilt.

A useful analogy is sorting a junk drawer with no instruction sheet. You can pile similar objects together. You still have to decide whether the pile of keys is "spares," "lost property," or "someone else's house."

### Reinforcement learning

In **reinforcement learning**, an agent takes actions and receives rewards or penalties. Over many tries, it learns a policy: which action to take in which situation so that long-term reward is high. Game-playing systems, some robots, and some recommendation loops use this style.

The security concern is that the reward is part of the specification. If the reward is easy to game, the agent can learn a shortcut that looks successful on the scoreboard and fails in the real world. A warehouse robot rewarded only for speed may knock over boxes. A content system rewarded only for clicks may promote outrage. A login agent punished harshly for locking accounts may allow suspicious sign-ins.

Picture a dog trainer who gives a treat for sitting. If the trainer accidentally treats any pause, the dog may freeze in the street. The dog optimized the treat rule. The trainer wanted safety.

:::note
Notice the feedback, not the brand name. A supervised model can copy labeling mistakes. A clustering system can hide an attack inside a "normal" group. An agent can optimize the score you wrote instead of the outcome you wanted.
:::

## Training and inference are different jobs

**Training** fits the model to data. The training code reads examples, measures error, and updates the model's internal numbers. Those numbers are called **parameters** or **weights**. During training, the model is allowed to change. Training can take minutes or weeks. It often happens on special machines, sometimes in a vendor's cloud, sometimes on a company's own servers.

**Inference** uses a trained model to produce an output for a new input. The application sends a payment, a photo, or a chat message. The model returns a score, a label, or generated text. In most products, the weights stay fixed during inference. The model is not learning from this one user unless the product was deliberately designed to update itself.

```diagram
Collect examples -> Train and update weights -> Freeze a model version -> Run inference on new requests
```

A bakery analogy: training is writing and revising the recipe after many test batches. Inference is baking today's loaf from the saved recipe. If a customer complains about today's loaf, the baker does not automatically rewrite the recipe unless someone collects that complaint and starts a new revision.

Training is a supply-chain moment. Who provided the data? Who labeled it? Who ran the job? Which file was saved? Who can replace that file? Inference is a runtime moment. Who can send inputs? What can the model see? Where does the output go? How many requests can one person send?

An attacker who cannot rewrite your source code may still influence training data, steal a model file, or send crafted inputs at inference time. A bank might train a fraud model every Sunday and score Monday's payments with that frozen model. A poisoned training table can quietly worsen the Sunday model. A flood of scoring requests can slow Monday's inference even though training is fine. The two phases fail in different ways, so they need different checks.

Fine-tuning is a smaller training job. A company may start with a general model and continue training on its own support articles. The weights change. After deployment, a customer question is inference. If the customer says the answer was wrong, the live model does not automatically correct itself unless a later training job uses that log.

Mixing the phases causes two common mistakes. Engineers may think the model is learning safely in production when it is only generating text. Or they may paste live customer chats into a training set without a privacy review, because they think of the chat as "just inference logs."

## Features, labels, and why "the data" is never just a pile

A **feature** is a clue the model is allowed to use: amount, hour, device type, pixel brightness, or a word in an email. A **label** is the target answer in supervised learning. Choosing features is a design decision. If a hiring model can see the name of a college, it may treat college as a stand-in for other traits. If a medical model never sees a symptom that appears mainly in one group of patients, it may fail that group.

People sometimes say "the algorithm was biased" when the deeper issue is the examples, the labels, the features, or the way success was measured. The algorithm is the search procedure. The data is the world the procedure was shown.

Evaluation is a separate pile of examples held back from training. If the same rows are used to train and to grade, the model can look perfect by memorizing. A held-back test set is like a pop quiz with questions the student did not see on the worksheet. Even a good quiz can miss the real world if the quiz was drawn from last year's customers and this year's customers are different.

## Why security people care about data and the model

A traditional review starts with code: inputs, authentication, queries, and dependencies. That review is still necessary for AI systems. It is no longer sufficient.

An AI feature has extra assets:

- Training and evaluation data
- Labels and labeling guidelines
- Feature definitions
- Model weights and the file that stores them
- The inference service
- The application that decides what the model may see and do
- Logs of inputs and outputs

A resume screener may look safe because it checks login. A code-only review would still miss biased historical labels, a training export that included home addresses, or a public upload form that lets anyone probe how candidates are scored. If a helpdesk model file is readable by anyone on the internet, an outsider can download learned behavior. If a contractor can replace the file, ticket routing can change without a classic code bug.

:::warning
A model is not harmless just because it is "only math." Weights can leak information about training data. A replaced model can change business decisions. A confidently wrong model can cause people to take harmful actions. Treat data, weights, and model outputs as assets, the same way you treat databases and credentials.
:::

## Worked example: scoring a login

A team wants to score each login as low, medium, or high risk. Walk through four designs.

**Rules only.** Flag a country change plus a new device. A stolen session cookie used from the same country slips through. The rule is readable, and its gaps are readable too.

**Supervised learning.** Collect past logins labeled "account takeover" or "normal." Train weights so known takeovers score high. If the labels came from a week when the fraud team was on holiday, real takeovers may be marked normal. If a contractor can edit the training table, the contractor can teach the model to ignore a pattern.

**Unsupervised learning.** Cluster each user's normal pattern and flag distant logins. This can catch a new attack that no one labeled yet. It can also flag a nurse who started night shifts. A person still has to investigate.

**Reinforcement learning.** An agent chooses allow, challenge, or lock. If locks create angry support tickets and those tickets reduce the reward, the agent may allow suspicious logins to keep the scoreboard quiet.

A reviewer would ask where labels came from, who can edit the training table, whether the saved model file is signed or checksummed, whether a user can retry until the score drops, and whether a high score automatically locks an account or only asks for a second factor.

## Worked example: a photo sorter in a warehouse

A warehouse wants to sort parcels as "damaged" or "intact" from camera images. Workers label 8,000 photos. A deep learning model trains on those photos. At inference time, a camera sends a new image and the model returns a score.

If the training photos were taken only in bright morning light, evening parcels may be mis-scored. If a worker labeled crushed boxes as intact to keep the line moving, the model learns that habit. If the camera feed can be swapped, the model may score a saved image instead of the live belt. If the model file on the warehouse PC can be replaced, every later decision can change.

The defensive questions are ordinary and specific: Who labeled the photos? Where are the files stored? Who can update the model? Does a human still review high-cost mistakes? Is the camera the camera the system thinks it is?

## Case study: Amazon's experimental recruiting tool

In 2018, Reuters reported that Amazon had built experimental machine-learning tools, starting around 2014, to score job applicants' resumes from one to five stars. The tools were trained on a decade of resumes submitted to the company. Because technical roles at Amazon had been dominated by men, the historical examples reflected that pattern. Reuters reported that the system taught itself that male candidates were preferable, penalized resumes that included the word "women's" (as in "women's chess club captain"), and downgraded graduates of two all-women's colleges. Amazon edited the models to reduce those particular signals, but the team could not be sure other biased patterns had not appeared. The project was abandoned. Amazon told reporters that recruiters never relied solely on the tool's rankings.

Citation: Jeffrey Dastin, "Amazon scraps secret AI recruiting tool that showed bias against women," Reuters, 10 October 2018. [https://www.reuters.com/article/us-amazon-com-jobs-automation-insight/amazon-scraps-secret-ai-recruiting-tool-that-showed-bias-against-women-idUSKCN1MK08G/](https://www.reuters.com/article/us-amazon-com-jobs-automation-insight/amazon-scraps-secret-ai-recruiting-tool-that-showed-bias-against-women-idUSKCN1MK08G/)

Read this case as a beginner, not as a slogan. The tool was supervised machine learning: resumes in, a score out, trained on past examples. The past examples carried the history of who had applied and who had been hired. The model copied that history. Removing a few obvious words did not prove the remaining pattern was fair. A fluent or numerical score was not evidence that the decision was trustworthy.

The defensive takeaway is concrete. Before a learned score affects a person, inspect the training examples, the labels, and the features. Measure outcomes for different groups of people. Keep a human accountable for the decision. Treat "the model said so" as a claim that still needs evidence.

## What "accuracy" does not tell you

A model can be 95 percent accurate on a test set and still be unsafe. If 95 percent of payments are legitimate, a lazy model that always says "legitimate" is 95 percent accurate and useless. If the 5 percent of errors all fall on one group of customers, the average hides the harm. If the test set leaked into training, the score is a memory test, not a skill test.

Ask three questions instead of one:

1. Accurate compared with what baseline, including a simple rule?
2. Accurate for whom, and on which kinds of cases?
3. What happens when the model is wrong: a retry, a human review, or an automatic lockout?

## Common mistakes

- **Treating AI, ML, and DL as synonyms.** The controls you need depend on which kind of system you actually have.
- **Assuming the model contains a database of correct answers.** Most models store patterns in weights. A fluent answer is not proof that a matching record was retrieved.
- **Reviewing only the application code.** If training data, labels, or model files can be altered or stolen, decisions can be altered or stolen even when the code looks clean.
- **Confusing training with inference.** Training changes the model. Inference uses a model. Logs from inference are not automatically safe training data.
- **Trusting unsupervised alerts as verdicts.** An anomaly score is a hint, not proof of an attack.
- **Ignoring the labels.** Supervised models copy the judgment in the labels, including bias, staleness, and tampering.
- **Believing a high accuracy number ends the review.** Ask what the errors cost, who they land on, and whether the test matched real use.
- **Letting a score become an automatic decision with no appeal.** People affected by a model need a path to a human who can look at the facts.

## Defensive takeaway

When you meet an AI feature, write four lines before you argue about the brand name. First, is this rules, learned patterns, or both? Second, where did the examples and labels come from, and who can change them? Third, which file or service holds the trained model, and who can replace it? Fourth, what happens to a person when the output is wrong? Those four lines will not finish a security review. They will stop you from treating a learned system as if it were a calculator with a friendlier voice.

Next you will look inside a large language model and see how a chat assistant turns text into a prediction.
