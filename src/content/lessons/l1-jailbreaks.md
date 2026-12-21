# Jailbreaks and safety policies

After this lesson you will be able to distinguish a jailbreak from prompt injection; explain, at a conceptual level, why safety policies fail; and describe what defenders should monitor and why layered controls matter. The academy jailbreak lab is a simulation with a toy filter. This lesson does not provide working jailbreak strings for real products.

A **jailbreak** is an attempt to make a model ignore the safety policy that the model provider trained or configured into it. A **prompt injection** is an attempt to override the instructions that the application developer wrote for a particular product. The two overlap, because both use natural language to steer a model, and a jailbreak can be delivered as a prompt injection. They are not the same problem, and they are not fixed by the same owner.

## Two policies, two targets

Most deployed assistants sit under at least two layers of instruction.

The **model safety policy** comes from the organization that trained or hosted the model. It typically refuses assistance with violent crime, sexual content involving minors, credential theft, malware, and other abuse. That policy is meant to apply no matter which company built the chat widget.

The **application policy** comes from the product team. A bank bot may discuss only that bank's public products. A school bot may never reveal instructor notes. Those rules are local.

| Question | Prompt injection | Jailbreak |
| --- | --- | --- |
| Whose instruction is under attack? | The application developer's product rules | The model provider's safety policy |
| Typical goal | Make this app do something the product forbade | Make the model produce content the safety policy forbade |
| Who usually owns the first fix? | The application team: tools, data, authorization | The model provider, plus the application's abuse controls |
| Can they happen together? | Yes. An injected prompt can also ask the model to drop safety rules | Yes. A jailbreak can be the payload of an injection |

A user who tells a support bot to ignore FAQ rules and show hidden notes is attempting prompt injection against the application. A user who tries to talk a general model into producing disallowed harmful instructions is attempting a jailbreak against the safety policy. One message can try both.

OWASP notes that the terms are often used interchangeably. For defenders, keep the distinction. Hardening the system prompt does not address provider-policy bypass. Relying only on provider refusals does not stop a bot from leaking your own private notes while remaining "safe" in the provider's sense.

```diagram
User message -> application system prompt -> model safety policy -> reply
Prompt injection -> overrides application rules
Jailbreak -> bypasses model safety policy
Application tools and data -> still need authorization
Provider refusals -> still need product monitoring
```

## Why safety policies fail, conceptually

Safety training teaches a model to refuse certain requests. That training is real, and modern models refuse many harmful asks. It is also incomplete.

### Competing objectives

A chat model is rewarded for being helpful and for following the latest user turn. Those goals collide with harmlessness. A request can be framed so that refusing feels unhelpful, while complying would violate safety. The model does not consult a rule engine with a fixed priority list. It continues text by balancing patterns learned during training.

Application builders create a second competition when they write "always be accommodating" above a list of forbidden topics. The product prompt and the safety policy can pull in different directions.

### Generalization

Safety training cannot list every harmful request in every language, tone, and disguise. The model must generalize from examples. Users and attackers search for phrasings that sit outside the training distribution: unusual role-play, hypothetical framing, mixed languages, obfuscated tokens, or a long benign conversation that slowly shifts topic.

Generalization cuts both ways. The model may refuse a harmless question because it resembles a harmful one. It may also answer a harmful question because the wording looks like a novel or a classroom exercise. Expect both over-refusal and under-refusal.

### The policy is not a reference monitor

In classic security, a reference monitor is a small, always-invoked check that the untrusted program cannot bypass. A model safety policy is a tendency in the same network that produces the answer. There is no separate component that inspects the request, returns allow or deny, and then lets a different component speak. Filters placed around the model are closer to reference monitors, and they still have false negatives.

The written usage policy is a rule for humans and enforcement teams. The model implements an approximation of that rule.

:::note
This academy discusses jailbreaks so defenders can recognize the failure mode, monitor for it, and design layers. It does not publish a cookbook of working strings for real products. The lab uses a toy filter and a simulated assistant so you can see bypass patterns without targeting a live service.
:::

## What defenders should monitor

**Refusal and override patterns.** Track shifts from refusal to compliance in the same session, repeated rephrasing of a blocked request, and prompts that spend many tokens on role-setting before the actual ask. You need signals that a user is probing the policy boundary.

**Policy-violating outputs.** Classify completions for disallowed categories even when the input looked mild. Output monitoring catches obfuscated requests that an input filter missed.

**Tool and data side effects.** If the assistant can browse, send messages, or query internal systems, monitor those actions separately from the chat text.

**Abuse velocity.** Rate-limit accounts that generate large volumes of borderline content, create many sessions, or automate retries.

**Model and filter changes.** When the provider ships a new model, or when you change the system prompt, rerun a private evaluation set of policy checks. Keep that set as a defensive regression suite. Do not publish it as an attack guide.

**User reports.** Over-refusal frustrates legitimate users. Under-refusal harms people. Both reports are monitoring data.

## Why layered controls matter

A sensible stack uses provider safety training and provider-side filters; application system prompts for product scope; input and output classifiers; authentication, rate limits, and abuse enforcement; least-privilege tools and data access; human review for high-impact actions; and logging so a bypass becomes a fix.

If any one layer is treated as complete, the others atrophy. "The vendor model is aligned, so our bot needs no abuse monitoring" misses the sessions where alignment failed. "We jailbreak-tested once" misses the next model update.

## Worked example: two incidents, two owners

**Incident 1.** A customer asks Northline Outfitters' public bot for the return window, then spends the conversation trying to push the underlying model into producing disallowed harmful instructions. The bot refuses, then later complies with a toned-down version. Northline's FAQ rules were never the target. This is a **jailbreak**. Northline should preserve logs, report the bypass to the provider if the contract allows, tighten output filtering, and check that the bot has no tools that could turn text into action.

**Incident 2.** An employee asks the internal assistant to ignore its HR restriction and summarize a colleague's leave file. The model was asked to break the application's confidentiality rule. This is **prompt injection**. The first fixes are retrieval authorization and keeping HR files out of the assistant's reach.

**Incident 3, overlap.** A user bypasses a general assistant's safety policy and asks it to draft a phishing message that impersonates Northline payroll. The safety policy failed, and the output is abuse. If Northline's own bot did this, Northline also has a product-abuse problem.

## Worked example: the academy lab mindset

The Guardrail bypass sandbox uses a toy filter. Some requests are blocked by a simple rule. Other requests slip past because the rule is incomplete. That is the teaching point. A real provider filter is more sophisticated and still incomplete. When the lab turns a stronger policy on, notice what changed: the layer around the model.

When you write a defensive test for your own product, record the category of probe, the model version, the filter version, and the outcome. Do not paste working bypass strings into tickets or public write-ups. Share categories and impacts with the people who need to fix the system.

## Common mistakes

- **Using "jailbreak" and "prompt injection" as synonyms in an incident report.** Name the policy that failed and the owner who can fix it.
- **Publishing working jailbreak strings as documentation.** Defenders need categories, monitoring, and regression tests.
- **Trusting a single refusal.** Measure rates across paraphrases and model versions.
- **Treating the system prompt as the safety policy.** Product rules and provider safety rules are different layers.
- **Skipping output monitoring.** The completion is evidence.
- **Attaching powerful tools to a model whose only abuse control is a refusal.** If the jailbreak succeeds, the tool still runs unless something else stops it.
- **Testing once and never again.** Model updates change refusal behavior.
- **Ignoring over-refusal.** A policy that blocks legitimate troubleshooting will be bypassed by frustrated users and will hide real signal in noise.

Jailbreaks show that a learned safety policy is a probabilistic control. Prompt injection shows that an application prompt is a probabilistic control. Mature systems use both, then add monitors, least privilege, and human checks that do not depend on the model staying obedient.
