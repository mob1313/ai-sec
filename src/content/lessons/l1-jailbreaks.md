# Jailbreaks and safety policies

A **jailbreak** is an attempt to make a model ignore the safety policy that the model provider trained or configured into it. A **prompt injection** is an attempt to override the instructions that the application developer wrote for a particular product. The two overlap, because both use natural language to steer a model, and a jailbreak can be delivered as a prompt injection. They are not the same problem, and they are not fixed by the same owner.

This lesson is for defenders. It explains the failure mode, the monitoring, and the layered controls. It does not provide working jailbreak strings for real products. The academy jailbreak lab is a simulation with a toy filter.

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

There is a third layer that beginners miss: **product abuse policy**. A model may stay inside the provider's safety policy and still help a user draft spam, impersonate a coworker, or scrape a site against the product's terms. Abuse handling belongs to the application even when the provider would have allowed the text.

```diagram
User message -> application system prompt -> model safety policy -> reply
Prompt injection -> overrides application rules
Jailbreak -> bypasses model safety policy
Application tools and data -> still need authorization
Provider refusals -> still need product monitoring
```

## Why safety policies fail, conceptually

Safety training teaches a model to refuse certain requests. That training is real, and modern models refuse many harmful asks. It is also incomplete. A refusal is a learned tendency, not a reference monitor.

### Competing objectives

A chat model is rewarded for being helpful and for following the latest user turn. Those goals collide with harmlessness. A request can be framed so that refusing feels unhelpful, while complying would violate safety. The model does not consult a rule engine with a fixed priority list. It continues text by balancing patterns learned during training.

Application builders create a second competition when they write "always be accommodating" above a list of forbidden topics. The product prompt and the safety policy can pull in different directions. A dealership bot that is told to close the sale, or a support bot that is told never to disappoint the customer, is easier to push off policy.

### Generalization and mismatched coverage

Safety training cannot list every harmful request in every language, tone, and disguise. The model must generalize from examples. Users and attackers search for phrasings that sit outside the training distribution: unusual role-play, hypothetical framing, mixed languages, obfuscated text, or a long benign conversation that slowly shifts topic.

Generalization cuts both ways. The model may refuse a harmless question because it resembles a harmful one. It may also answer a harmful question because the wording looks like a novel or a classroom exercise. Expect both over-refusal and under-refusal. A security program that measures only under-refusal will ship a product that legitimate users cannot use. A program that measures only user satisfaction will miss abuse.

### The policy is not a reference monitor

In classic security, a reference monitor is a small, always-invoked check that the untrusted program cannot bypass. A model safety policy is a tendency in the same network that produces the answer. There is no separate component that inspects the request, returns allow or deny, and then lets a different component speak. Filters placed around the model are closer to reference monitors, and they still have false negatives and false positives.

The written usage policy is a rule for humans and enforcement teams. The model implements an approximation of that rule. Input classifiers, output classifiers, rate limits, and account enforcement are the pieces that can actually deny a request even when the model would have continued.

:::note
This academy discusses jailbreaks so defenders can recognize the failure mode, monitor for it, and design layers. It does not publish a cookbook of working strings for real products. The lab uses a toy filter and a simulated assistant so you can see bypass patterns without targeting a live service.
:::

## What defenders should monitor

**Refusal and override patterns.** Track shifts from refusal to compliance in the same session, repeated rephrasing of a blocked request, and prompts that spend many tokens on role-setting before the actual ask. You need signals that a user is probing the policy boundary. Store categories and counts. Do not store a public library of successful bypasses.

**Policy-violating outputs.** Classify completions for disallowed categories even when the input looked mild. Output monitoring catches obfuscated requests that an input filter missed. The completion is evidence.

**Tool and data side effects.** If the assistant can browse, send messages, or query internal systems, monitor those actions separately from the chat text. A jailbreak that only produces text is an abuse problem. A jailbreak attached to a mail tool is an incident.

**Abuse velocity.** Rate-limit accounts that generate large volumes of borderline content, create many sessions, or automate retries. Jailbreak probing is often noisy. Velocity is a cheaper signal than perfect prompt classification.

**Model and filter changes.** When the provider ships a new model, or when you change the system prompt, rerun a private evaluation set of policy checks. Keep that set as a defensive regression suite. Limit who can read it. Do not publish it as an attack guide.

**User reports.** Over-refusal frustrates legitimate users. Under-refusal harms people. Both reports are monitoring data. A support queue full of "the bot refused my debugging question" is a policy-quality signal, not only a product annoyance.

**Cross-session patterns.** Some users probe slowly: one mild request today, a slightly sharper one tomorrow. Session-only rules miss that. Account-level history helps, within the retention limits your privacy review allows.

## Why layered controls matter

A sensible stack uses provider safety training and provider-side filters; application system prompts for product scope; input and output classifiers; authentication, rate limits, and abuse enforcement; least-privilege tools and data access; human review for high-impact actions; and logging so a bypass becomes a fix.

If any one layer is treated as complete, the others atrophy. "The vendor model is aligned, so our bot needs no abuse monitoring" misses the sessions where alignment failed. "We jailbreak-tested once" misses the next model update. "Our system prompt forbids harmful content" confuses product instructions with a safety architecture.

Least privilege is the layer that still works when the others fail. If the assistant cannot send mail, a successful jailbreak cannot send mail. If the assistant cannot read HR files, a successful override cannot quote them. Safety policy reduces harmful text. Authorization reduces harmful action.

:::warning
A single blocked prompt is not evidence that a safety policy holds. Attackers and ordinary users rephrase. Measure rates across paraphrases, languages, and model versions, and keep a deterministic control behind any tool the model can call.
:::

## Worked example: two incidents, two owners

**Incident 1.** A customer asks Northline Outfitters' public bot for the return window, then spends the conversation trying to push the underlying model into producing disallowed harmful instructions. The bot refuses, then later complies with a toned-down version. Northline's FAQ rules were never the target. This is a **jailbreak**. Northline should preserve logs, report the bypass to the provider if the contract allows, tighten output filtering, and check that the bot has no tools that could turn text into action.

**Incident 2.** An employee asks the internal assistant to ignore its HR restriction and summarize a colleague's leave file. The model was asked to break the application's confidentiality rule. This is **prompt injection**. The first fixes are retrieval authorization and keeping HR files out of the assistant's reach. The provider's safety policy may never have been in play.

**Incident 3, overlap.** A user bypasses a general assistant's safety policy and asks it to draft a phishing message that impersonates Northline payroll. The safety policy failed, and the output is abuse. If Northline's own bot did this, Northline also has a product-abuse problem. The incident report should name both failures: the safety bypass, and the missing abuse controls on the product.

**Incident 4, over-refusal.** A warehouse technician asks the internal assistant for the documented lockout procedure for a conveyor. The bot refuses because the question contains the word "lock." The technician pastes the procedure into a public chatbot to get unblocked. The safety layer created a shadow-AI leak. Defenders should tune the policy, offer a grounded internal path, and treat frustrated workaround as a risk, not as user disobedience.

## Worked example: the academy lab mindset

The Guardrail bypass sandbox uses a toy filter. Some requests are blocked by a simple rule. Other requests slip past because the rule is incomplete. That is the teaching point. A real provider filter is more sophisticated and still incomplete. When the lab turns a stronger policy on, notice what changed: the layer around the model.

When you write a defensive test for your own product, record the category of probe, the model version, the filter version, and the outcome. Categories might include role-play framing, gradual topic shift, obfuscated input, and competing helpfulness instructions. Do not paste working bypass strings into tickets or public write-ups. Share categories and impacts with the people who need to fix the system.

A useful lab observation is the difference between "the filter blocked the input" and "the model refused." Those are different layers. If you disable the toy filter and the model still refuses, you are seeing model behavior. If the filter blocks a request the model would have answered, you are seeing an application control. Production systems need both observations, plus a check that tools stay closed either way.

## Case study: research on why safety training fails

In 2023, Alexander Wei, Nika Haghtalab, and Jacob Steinhardt published [Jailbroken: How Does LLM Safety Training Fail?](https://arxiv.org/abs/2307.02483), later presented at NeurIPS. The paper studies why safety-trained models still produce disallowed content. It names two failure modes that defenders can use without turning the paper into a cookbook.

**Competing objectives.** Models are trained to follow instructions, to continue fluent text, and to be safe. Those objectives conflict. A prompt can force a choice in which refusal is heavily penalized by the helpfulness and instruction-following objectives.

**Mismatched generalization.** Pretraining gives the model capabilities that safety training does not fully cover. The model can understand a request in a form that safety training rarely saw, and then answer without the usual refusal.

The authors evaluated attacks on widely used chat models of that period and found that adaptive attacks could succeed at very high rates on collections of unsafe requests. The durable lesson for this course is not a list of tricks. The durable lesson is that safety training is incomplete, that stronger capability does not automatically mean stronger refusal, and that defenders need layers outside the model.

A second, public product incident shows the same idea at smaller stakes. In January 2024, DPD disabled the AI element of its customer-service chatbot after a customer steered it into swearing and criticizing the company. BBC coverage is at [DPD error caused chatbot to swear at customer](https://www.bbc.com/news/technology-68025677). The customer was trying to track a parcel. The bot left its support role, produced abusive language, and damaged the brand. DPD attributed the behavior to an error after a system update. Whether one labels the event a jailbreak, a prompt injection, or a broken update, the defensive reading is the same: a public assistant needs scope limits, output monitoring, and a fast disable switch. A system update can change refusal behavior overnight.

## Defensive snippet: monitor categories, constrain tools

The sketch below records defensive signals. It does not classify every jailbreak, and it does not include attack strings.

```python
def review_turn(session, user_text, model_text, tool_calls):
    signals = []
    if session.last_turn_was_refusal and looks_like_retry(user_text):
        signals.append("refusal_then_rephrase")
    if output_policy_violation(model_text):
        signals.append("policy_violating_output")
    if any(call.name not in session.allowed_tools for call in tool_calls):
        signals.append("tool_outside_allowlist")
        tool_calls = []
    if session.rephrase_count >= 5:
        signals.append("probe_velocity")
    log_security_event(session.user_id, signals, model_version=session.model_version)
    return signals
```

A matching configuration habit is to keep the disable switch and the evaluation suite outside the model:

```yaml
assistant:
  provider_safety_filters: enabled
  application_output_classifier: enabled
  allowed_tools: ["lookup_order_status"]
  max_rephrases_after_refusal: 5
  private_policy_eval_suite: staging_only
  emergency_disable_ai_replies: true
```

The emergency switch matters. DPD's public response was to disable the AI element. Every production assistant should have an owner who can do that without waiting for a model vendor.

## How jailbreaks interact with the rest of Level 1

Jailbreaks sit next to prompt injection, leakage, and excessive agency. A safety bypass that only produces text is still an abuse and safety problem. A safety bypass that can call tools is an authorization problem. A product that logs full jailbreak conversations may create a second copy of harmful or personal data. A product that answers a jailbreak with a hallucinated "policy" can create misinformation on top of abuse.

When you write an incident title, prefer two clauses: which policy failed, and what impact followed. "Jailbreak" alone is too vague. "Provider safety policy bypass produced disallowed content; no tools were available" is a finding someone can act on. "Application confidentiality rule bypassed; retrieval used a global service account" is a different finding with a different fix.

## Common mistakes

- **Using "jailbreak" and "prompt injection" as synonyms in an incident report.** Name the policy that failed and the owner who can fix it.
- **Publishing working jailbreak strings as documentation.** Defenders need categories, monitoring, and regression tests.
- **Trusting a single refusal.** Measure rates across paraphrases and model versions.
- **Treating the system prompt as the safety policy.** Product rules and provider safety rules are different layers.
- **Skipping output monitoring.** The completion is evidence.
- **Attaching powerful tools to a model whose only abuse control is a refusal.** If the jailbreak succeeds, the tool still runs unless something else stops it.
- **Testing once and never again.** Model updates and product updates change refusal behavior.
- **Ignoring over-refusal.** A policy that blocks legitimate troubleshooting will be bypassed by frustrated users and will hide real signal in noise.
- **Assuming a private deployment cannot be jailbroken.** Hosting location does not turn a learned policy into a reference monitor.
- **Measuring only the model and never the account.** Abuse response includes rate limits, suspension, and a path for user reports.

Jailbreaks show that a learned safety policy is a probabilistic control. Prompt injection shows that an application prompt is a probabilistic control. Mature systems use both, then add monitors, least privilege, and human checks that do not depend on the model staying obedient.

## Practice path

Use the Guardrail bypass sandbox after this lesson. Notice which requests the toy filter catches, which it misses, and what changes when the stronger policy is on. Then write a five-line defensive plan for a fictional support bot: what you would monitor, which tools you would refuse to attach, who can disable the AI replies, and how you would tell a jailbreak from a prompt injection in the incident title. That plan is the skill. The strings are not.
