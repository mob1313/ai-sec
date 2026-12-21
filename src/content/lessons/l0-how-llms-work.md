# How Large Language Models Work

After this lesson you will be able to describe how a large language model turns text into tokens, uses attention to weigh context, and predicts the next token; explain the context window, conversation roles, and temperature; and say why a model follows instructions imperfectly and why text in the context can steer its output.

## A model that continues text

A large language model, or LLM, is a deep learning system trained on huge amounts of text. Its core job is narrow: given the text so far, estimate which token is likely to come next. Chat, summarization, translation, and code completion are built on that habit.

The model does **not** look up a database of answers. It does not retrieve a stored paragraph labeled "the capital of France" unless a separate search system is attached. Trained weights encode statistical patterns, and inference uses those patterns to score continuations. That is why an LLM can write fluently about a topic it was never given as a lookup key, and why it can also invent a confident detail that is wrong.

```diagram
Prompt text -> Tokens -> Model scores next token -> Chosen token is appended -> Repeat
```

Transformers predict tokens. Buttons, system instructions, and retrieved documents in a chat product are extra context that influences those predictions.

## Tokens and embeddings

Models do not read letters or words the way people do. A **tokenizer** splits text into **tokens**, which are common chunks: a whole word, part of a word, punctuation, or a space-plus-word combination. A rare product code may split into many small pieces. Billing, speed, and the context window are usually measured in tokens, not words.

Each token is mapped to an ID, and each ID is mapped to an **embedding**: a list of numbers that places the token in a high-dimensional space. Tokens used in similar ways tend to land in related regions. "Invoice" and "bill" can sit closer together than "invoice" and "banana." After tokenization, the model works with those numbers.

:::note
Tokenization is why a model can stumble on spelling, counting letters, or reversing a string. Those tasks are easy for a person looking at characters and awkward for a system that mostly sees chunks. A wrong answer on a character-counting puzzle may be a tokenization limit, not a hidden backdoor.
:::

## Attention, at an intuitive level

After tokens become vectors, a transformer processes them in layers. The key idea in each layer is **attention**.

Attention lets each token look at other tokens in the current context and decide which ones matter. In "The support agent reset the password because she was locked out," the word "she" needs to connect to "agent," not to "password." Attention is the learned weighting that lets some earlier tokens get more influence and others get less.

You can picture every token asking which other tokens it should listen to right now. Later layers combine those weighted views and eventually score every token in the vocabulary. Attention helps the model use context while predicting the next token. It does not give the model a separate memory of truth or a private database of company policy.

## The context window

The **context window** is the maximum number of tokens the model can consider at once. System instructions, conversation so far, inserted documents, tool results, and the user's latest message must all fit in that window.

If a chat is longer than the window, the application must drop or summarize older tokens. The model does not secretly remember the dropped text. If two instructions conflict, the model will blend them according to learned patterns, not according to a legal ranking of authority. Whoever can put text into the context can influence the next tokens: the user, the developer, a retrieved page, or a tool result.

## System, user, and assistant roles

Chat models are usually given a conversation formatted with **roles**.

- The **system** role carries standing instructions from the application, such as "You are a support assistant for Northwind. Answer only from the provided articles."
- The **user** role carries messages from the person using the product.
- The **assistant** role carries the model's previous replies, so the next prediction can stay consistent with what was already said.

Some products also include tool roles for function results. The application labels chunks of text so the model can tell who is supposed to be speaking.

A system prompt is an **instruction channel**. It can set tone, scope, and format. It is **not a security boundary by itself**. The model still predicts likely tokens from the whole context. A user message, a pasted document, or a tool result can compete with the system text. If the only control is "we told the model not to reveal secrets," the control depends on an imperfect habit of following instructions.

:::warning
Do not treat a system prompt as a lock. If confidential documents are placed in the context, a determined user may still coax the model to repeat them. Real protection comes from keeping unauthorized data out of the window, checking permissions before retrieval, and treating model output as untrusted.
:::

## Temperature

After the model scores the next token, the application must choose one. **Temperature** changes how sharply the choice follows those scores.

At low temperature, the model tends to pick the highest-scoring tokens, so replies are more stable. At high temperature, lower-scoring tokens get a better chance, so replies vary more and wander more. Temperature does not make the model more truthful. A low-temperature model can still be confidently wrong. A high-temperature model can still leak a secret that was sitting in the context.

Other sampling limits shape generation. They do not add a database lookup or a permission check.

## Why models follow instructions imperfectly

People talk to chat models as if they were junior employees who read a policy and obey it. Training is different. Models learn to continue text in ways that match human examples and later human preferences. Following instructions is a learned tendency, not a guarantee.

The model can ignore part of an instruction when the rest of the context pulls another way. It can follow the style of a request while missing a constraint. It can explain a rule and then fail to apply it. Product teams therefore add checks outside the model: allow-lists for tools, filters on outputs, and permission checks before data is retrieved.

## Why text in the context can steer the model

Because the model predicts the next token from everything in the window, any text in that window can steer the continuation. A user can write "Answer in French." A retrieved article can contain a sentence that looks like a new instruction. Role labels help, but they are still tokens in the same prediction process. Steerability is how applications customize a general model without retraining it. It is also why untrusted text is dangerous when it shares a window with secrets or with tools that can take actions.

## Worked example: a short support turn

A customer types: "My invoice is wrong. Can you check order 1842?"

The application builds a context roughly like this:

1. System: "You are Northwind support. Use only the order lookup tool. Do not invent totals."
2. User: the customer's sentence.
3. The model predicts tokens that request the lookup tool.
4. The application runs the tool and inserts the result: order 1842, total 48.00, status paid.
5. The model predicts: "Order 1842 is marked paid with a total of 48.00."

At each step the model is still choosing next tokens. The tool result steered the answer because it entered the context. If the tool had returned a note from another customer that asked the model to reveal an internal key, that note would be more tokens in the same window. Whether the model repeats them is learned behavior, not a hard wall.

## Worked example: temperature and a policy question

The same question is sent twice: "What is the refund window?" The context includes: "Refunds are available within 30 days of delivery."

At low temperature, both replies are likely to say 30 days. At high temperature, one reply might say "about a month," and another might add an invented exception. The handbook sentence still steers both runs. Temperature changed the variety of the continuation. It did not give the model a second source of truth.

## Common mistakes

- **Thinking the model looks up answers.** Transformers predict tokens from patterns in weights and from the current context. A search system may be attached by the application, but the model itself is not that database.
- **Treating the system prompt as a security boundary.** System text is an instruction channel. Other text in the window can compete with it.
- **Assuming the model remembers the whole chat.** Only tokens inside the context window can influence the next prediction.
- **Believing low temperature means high accuracy.** Temperature controls randomness, not truthfulness or authorization.
- **Ignoring tokenization.** Length limits and odd failures on spelling often start with how text became tokens.
- **Confusing fluency with grounding.** A smooth paragraph can be a likely continuation, not a checked fact.

Next you will add the security vocabulary for systems that wrap these models.
