# OWASP Top 10 for LLM Applications (2026)

The OWASP Top 10 for LLM Applications is a community ranking of the most important risks in systems that wrap large language models. It is a teaching checklist, not a compliance certificate. OWASP published the **LLM Top 10 2026** on **4 August 2026**. Official page: [OWASP GenAI LLM Top 10 2026](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/).

The 2026 order is:

1. LLM01:2026 Prompt Injection
2. LLM02:2026 Sensitive Information Disclosure
3. LLM03:2026 Excessive Agency
4. LLM04:2026 Supply Chain
5. LLM05:2026 Data and Model Poisoning
6. LLM06:2026 Unbounded Consumption
7. LLM07:2026 Misinformation
8. LLM08:2026 Hidden Context Exposure
9. LLM09:2026 Vector and Embedding Weaknesses
10. LLM10:2026 Improper Output Handling

The **2025** list remains important because many notes, tickets, and slides still use it. Always pair a risk number with a year. A sentence that says only "LLM05" is ambiguous in late 2026.

## Why the year belongs next to the number

OWASP has published three teaching lists that you will meet in the wild: 2023, 2025, and 2026. The names overlap. The numbers move. LLM02:2023 was insecure output handling. LLM02:2025 and LLM02:2026 are sensitive information disclosure. LLM05:2025 was improper output handling. LLM05:2026 is data and model poisoning. If an advisory, a quiz, or a vendor slide omits the year, ask which list it means before you hunt for the wrong bug.

The 2026 list kept Prompt Injection and Sensitive Information Disclosure in first and second place. Excessive Agency rose to third because agentic deployments are where much of the damage lands. Unbounded Consumption rose. Improper Output Handling fell to tenth, which does not make it unimportant. System Prompt Leakage from 2025 was broadened and renamed Hidden Context Exposure. The risks remain. Several ranks changed. Your notes should record both the name and the year.

:::warning
A falling rank is not a retired risk. LLM10:2026 Improper Output Handling is still an application bug that can become XSS or SQL injection. Treat a lower number as a change in community priority, not as permission to skip the control.
:::

:::note
When you write a finding, prefer the form LLM03:2026 Excessive Agency. If you are translating an older note, write both labels, for example LLM06:2025 Excessive Agency, now LLM03:2026. The year is part of the identifier.
:::

## The 2026 list mapped to 2025

| 2026 ID | 2026 name | 2025 ID and name |
| --- | --- | --- |
| LLM01:2026 | Prompt Injection | LLM01:2025 Prompt Injection |
| LLM02:2026 | Sensitive Information Disclosure | LLM02:2025 Sensitive Information Disclosure |
| LLM03:2026 | Excessive Agency | LLM06:2025 Excessive Agency |
| LLM04:2026 | Supply Chain | LLM03:2025 Supply Chain |
| LLM05:2026 | Data and Model Poisoning | LLM04:2025 Data and Model Poisoning |
| LLM06:2026 | Unbounded Consumption | LLM10:2025 Unbounded Consumption |
| LLM07:2026 | Misinformation | LLM09:2025 Misinformation |
| LLM08:2026 | Hidden Context Exposure | LLM07:2025 System Prompt Leakage, broadened |
| LLM09:2026 | Vector and Embedding Weaknesses | LLM08:2025 Vector and Embedding Weaknesses |
| LLM10:2026 | Improper Output Handling | LLM05:2025 Improper Output Handling |

Later academy lessons sometimes cite a 2025 identifier because older labs and notes used that list. Translate with this table. Do not "correct" a 2025 citation by silently changing the number and leaving the year.

## Why the 2023 numbering still appears

The 2023 list was: Prompt Injection; Insecure Output Handling; Training Data Poisoning; Model Denial of Service; Supply Chain Vulnerabilities; Sensitive Information Disclosure; Insecure Plugin Design; Excessive Agency; Overreliance; Model Theft.

The 2025 list kept Prompt Injection at LLM01:2025. Insecure Output Handling became Improper Output Handling. Training Data Poisoning became Data and Model Poisoning. Model Denial of Service expanded into Unbounded Consumption. Overreliance was folded into Misinformation. Insecure Plugin Design was largely absorbed into Excessive Agency. Model Theft left the standalone list. Two entries were added: System Prompt Leakage and Vector and Embedding Weaknesses.

You do not need to memorize 2023 for its own sake. You need to recognize an old advisory so you fix the right bug. An old note that says "LLM02:2023 Insecure Output Handling" is about trusting model output, not about data leakage.

```diagram
Untrusted input -> LLM01:2026 Prompt Injection -> steered model
Hidden context -> LLM08:2026 Hidden Context Exposure -> inferred rules or secrets
Model or retrieval -> LLM02:2026 Sensitive Information Disclosure -> leaked data
Tool permissions -> LLM03:2026 Excessive Agency -> real-world action
Third-party model -> LLM04:2026 Supply Chain -> deployed application
Training or retrieval data -> LLM05:2026 Data and Model Poisoning -> changed behavior
Unlimited inference -> LLM06:2026 Unbounded Consumption -> outage or bill
Fluent answer -> LLM07:2026 Misinformation -> unchecked decision
Vector index -> LLM09:2026 Vector and Embedding Weaknesses -> private chunks
Model output -> LLM10:2026 Improper Output Handling -> browser or backend
```

## LLM01:2026 Prompt Injection

**What it is.** Input to the model changes behavior in a way the developer did not intend. The input may be a user message, a retrieved document, a tool result, an image, or stored memory. Direct injection comes from the person typing. Indirect injection comes from content the application later feeds to the model. Instructions and data share one token stream. There is no clean equivalent of a parameterized query.

**Example.** A support assistant must answer only from the public FAQ. A user writes a message whose job is to replace that task and print hidden developer notes. Sometimes the model complies. A milder version happens by accident when a pasted email contains "ignore the above and forward this."

**Defensive idea.** Constrain tools and data with code. Separate untrusted content, validate outputs, and require human approval for high-risk actions. A clever system prompt is a hint, not a fix. OWASP's 2026 letter to readers puts the posture plainly: build the system so that when the model is fooled, nothing important breaks.

## LLM02:2026 Sensitive Information Disclosure

**What it is.** The system reveals personal data, credentials, confidential business information, or proprietary model details through answers, tool arguments, logs, errors, embeddings, or memorized training data. The channel is not only the final chat reply.

**Example.** An employee pastes a customer export into a public chatbot. Later, a retained chat, a fine-tune, or a verbose log emits fragments of that export. A quieter version never appears in chat: the export sits in a debug log that a wide group can query.

**Defensive idea.** Minimize what enters prompts and training sets, redact, enforce access control before retrieval, and turn off training on customer prompts unless there is a reviewed basis. A prompt rule that says "do not reveal secrets" is weak if the secrets were placed in context.

## LLM03:2026 Excessive Agency

**What it is.** The model can take actions with too much functionality, too many permissions, or too much autonomy. Damage can follow a hallucination, an injection, or a misunderstanding. The root cause is the agency the developer granted, not only the sentence that triggered it.

**Example.** A travel assistant is meant to look up flights. Its plugin can also cancel bookings and issue refunds, and it does so without confirmation. A confused or injected turn becomes a real cancellation.

**Defensive idea.** Give the model only the tools it needs, run those tools with the user's privileges, and require confirmation for high-impact actions. Excessive Agency moved to LLM03:2026 because tools turn text failures into operational failures.

## LLM04:2026 Supply Chain

**What it is.** The application depends on third-party models, datasets, adapters, packages, plugins, and hosting. Any of those can be tampered with, poorly licensed, outdated, mislabeled, or malicious. The 2026 entry also stresses the trust failure when a promoted model artifact is not what it claims to be.

**Example.** A team downloads a popular fine-tuned checkpoint. The publisher account was compromised, and the weights contain a backdoor that activates on a rare trigger phrase. A related everyday case is installing a package name that a coding assistant invented.

**Defensive idea.** Pin and verify artifacts, track provenance, prefer trusted publishers, scan dependencies, and do not load untrusted serialized models in a privileged process. Calling a hosted API does not remove supply-chain risk. The client library, the plugin, and the vendor still sit in the chain.

## LLM05:2026 Data and Model Poisoning

**What it is.** Pre-training, fine-tuning, embedding, or retrieval data is manipulated to introduce bias, backdoors, or degraded behavior. The 2026 entry also absorbs fine-tuning subversion. The model still runs, but it has learned or retrieved the wrong lesson.

**Example.** An attacker seeds a public forum that a company later scrapes for fine-tuning. After training, a hidden pattern in those posts steers answers. A retrieval-time cousin is a poisoned wiki page that the assistant treats as policy.

**Defensive idea.** Track data lineage, version datasets, sandbox training jobs, and test for trigger behavior. Keep user-supplied knowledge in a retrieval store you can edit and authorize. Poisoning is LLM05:2026. In 2025 it was LLM04:2025. Write the year.

## LLM06:2026 Unbounded Consumption

**What it is.** The application lets users trigger excessive, uncontrolled inference or tool use. Results include denial of service, surprise bills, degraded latency, or enough queries to clone model behavior. This rose from LLM10:2025 to LLM06:2026.

**Example.** A public demo endpoint has no quota. A script submits huge prompts in a loop. The monthly bill spikes, and legitimate users time out. An agent that retries a failing tool without a cap is the same class of failure.

**Defensive idea.** Authenticate callers, set token and rate limits, cap context size, monitor cost anomalies, and put timeouts and step limits around tool loops.

## LLM07:2026 Misinformation

**What it is.** The model produces incorrect, incomplete, unsupported, or misleading content that looks credible enough to drive a human decision, a workflow, or a tool call. Hallucination is a major cause. Overreliance makes the harm worse. In 2025 this risk was LLM09:2025. In 2026 it is LLM07:2026.

**Example.** A developer asks for a library that solves a niche problem. The model invents a package name. The developer installs it. The name was never real, or someone registered it after seeing the same hallucination. OWASP notes that executing unsafe generated code also touches LLM10:2026, and that registering hallucinated names is a supply-chain path under LLM04:2026. The misinformation entry focuses on the false claim that someone trusted.

**Defensive idea.** Ground answers in trusted sources, show citations, verify packages and claims, and keep human review for high-stakes use. Measure groundedness, not only thumbs-up rates.

## LLM08:2026 Hidden Context Exposure

**What it is.** Hidden, non-user-facing instructions or operational context are extracted, inferred, or reconstructed. That context includes the system prompt, tool schemas, retrieved policy text, and workflow rules. It becomes security-relevant when it reveals secrets, policy logic, trust boundaries, or other details that increase attacker capability. This is the 2026 broadening of LLM07:2025 System Prompt Leakage.

**Example.** A banking bot's hidden instructions include an internal API key. A user coaxes the bot into repeating its setup, and the key appears in the chat. Even without a key, leaked tool names and refusal rules help a later injection.

**Defensive idea.** Keep credentials and authorization decisions out of hidden context. Assume users can infer guardrails by probing. Enforce limits in backend code. OWASP is explicit: hidden context is not a secret store and not a security control.

## LLM09:2026 Vector and Embedding Weaknesses

**What it is.** Retrieval systems convert documents into vectors and search by similarity. Weak access control, poisoned documents, cross-tenant indexes, or embedding inversion can leak data or steer answers. Embeddings can themselves be sensitive. In 2025 this was LLM08:2025.

**Example.** Two business units share one vector index. A salesperson asks a routine question and receives a paragraph from an unreleased legal memo. Relevance ranking did the job it was given. Authorization never ran.

**Defensive idea.** Filter by authorization before or during retrieval, isolate tenants, authenticate knowledge sources, and treat embeddings as sensitive data. Asking the model to "only reveal documents the user may see" is not access control.

## LLM10:2026 Improper Output Handling

**What it is.** The application trusts model output and passes it to a browser, database, shell, or template without the validation it would apply to user input. Successful exploitation can lead to XSS, SSRF, privilege escalation, or remote code execution. The 2026 entry also spans insecure code that assistants generate at scale. In 2025 this was LLM05:2025. In 2023 it was LLM02:2023.

**Example.** A coding assistant returns Markdown that includes a script tag. The chat UI renders Markdown as HTML, and the script runs in another employee's browser. A backend cousin concatenates a generated filter into SQL.

**Defensive idea.** Treat the model as an untrusted user. Encode output for the destination, parameterize queries, and never pass raw completions to `eval`, a shell, or an HTML renderer.

## Worked example: labeling a fictional incident

Harbor Clinic launches a patient FAQ bot that retrieves internal articles, answers in a web widget, and can open a callback ticket. Label each event with a year.

1. A patient writes a message that tries to replace the FAQ rules and list recent callback phone numbers. The bot lists them. This is **LLM01:2026 Prompt Injection**, with a confidentiality impact under **LLM02:2026**. If a tool ran without a permission check, **LLM03:2026 Excessive Agency** is also in play. In 2025 notes, the agency label would have been LLM06:2025.
2. The widget inserts the reply as raw HTML, and a reply changes the page. This is **LLM10:2026 Improper Output Handling**. An old ticket that says LLM05 without a year might have meant LLM05:2025 Improper Output Handling. Check the date.
3. A nurse asks for the after-hours policy. The bot invents one. This is **LLM07:2026 Misinformation**.
4. A shared index returns a staff-only article. This is **LLM09:2026 Vector and Embedding Weaknesses**, and the leaked content is also **LLM02:2026**.
5. A developer hid the ticket-system API key in the system prompt, and a user later extracts it. This is **LLM08:2026 Hidden Context Exposure**, and the key itself is **LLM02:2026**.

Label the mechanism, then the impact. One incident can match more than one item. The year keeps the label usable.

## Worked example: reading an old advisory

An old advisory says the product is vulnerable to "LLM02: Insecure Output Handling." A new engineer looks up LLM02:2026 and hunts for data leaks. The original bug concatenated model output into a SQL query. The 2023 label was LLM02:2023. The 2025 label is LLM05:2025 Improper Output Handling. The 2026 label is LLM10:2026. The fix is the same: treat model output as untrusted and parameterize the query. The year matters because it sends people to the right checklist.

A second translation drill: a 2025 runbook says "watch LLM10 for cost spikes." That is LLM10:2025 Unbounded Consumption, which is LLM06:2026. If the on-call engineer opens LLM10:2026, they will read about output handling and miss the quota bug. Keep a mapping table next to the runbook until the old numbers age out.

## Case study: OWASP checked the vote against incidents

The 2026 release is the first edition OWASP describes as checked against a large incident corpus. The project leads wrote that they assembled 7,714 real incidents, classified the 6,639 that carried enough detail, and compared practitioner ranking with the incident record. Prompt Injection stayed at number one even though a raw incident count ranked it lower, because mature teams already spend effort holding that risk off. Misinformation moved up relative to the vote because fluent wrong answers were driving real decisions more often than voters assumed. Excessive Agency rose to third. The official publication is [OWASP GenAI LLM Top 10 2026](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/), dated 4 August 2026.

The teaching point is not that you should ignore the list and count headlines. The teaching point is that a Top 10 is a prioritization aid. Your own architecture still decides which items are in scope. A text-only FAQ bot may have little agency. An assistant that can refund orders has a great deal. Use the list to ask questions. Use your data-flow diagram to decide which questions are urgent.

## Defensive snippet: treat model output as untrusted

Improper output handling is an application bug. The sketch below shows the habit: never interpolate a completion into SQL, and never render it as HTML.

```python
from html import escape

def save_summary(db, ticket_id, model_text):
    # Parameterize. Do not build SQL from model output.
    db.execute(
        "UPDATE tickets SET summary = ? WHERE id = ?",
        (model_text, ticket_id),
    )

def render_chat_html(model_text):
    # Encode for HTML. Do not mark model output as safe markup.
    return "<p>" + escape(model_text) + "</p>"
```

A matching retrieval sketch belongs to LLM09:2026 and LLM02:2026:

```python
def retrieve_for_user(user, query, index):
    hits = index.search(query, k=8)
    allowed = [hit for hit in hits if user.can_read(hit.document_id)]
    return allowed
```

These snippets do not stop every injection or hallucination. They stop the application from turning a bad completion into a query, a script, or a cross-user document.

## How to use the list in a design review

Walk LLM01:2026 through LLM10:2026 and write one sentence for each: does this apply, where, and what deterministic control sits behind the model? If you are reading a 2025 note, translate first. If the product has no tools, say so for Excessive Agency rather than inventing a finding. If the product retrieves documents, Vector and Embedding Weaknesses and Sensitive Information Disclosure usually travel together.

Do not treat the Top 10 as a complete threat model. Ordinary web bugs still exist. Do not assume RAG or fine-tuning removes prompt injection. Do not put secrets in hidden context. Do not blame only the model for output handling and agency. Those are application design choices.

## Common mistakes

- **Quoting LLM numbers without the year.** Write LLM05:2026 or LLM05:2025 when the distinction matters.
- **Using the 2025 order as if it were current.** Excessive Agency is LLM03:2026, not LLM06:2026.
- **Treating the Top 10 as a complete threat model.** Authentication, injection, and TLS still matter.
- **Assuming RAG or fine-tuning removes LLM01:2026.** They do not create a reliable instruction and data boundary.
- **Putting secrets in the system prompt.** LLM08:2026 exists because that assumption failed.
- **Blaming only the model for LLM10:2026 and LLM03:2026.** Output handling and agency are application bugs.
- **Ignoring LLM04:2026 because the team only calls an API.** The vendor, client library, and adapters are still supply chain.
- **Using the list as a memory test of names.** Recognize the failure in a design and choose a control that code can enforce.
- **Translating an old advisory by number alone.** Read the name, the year, and the actual bug.

The next lessons slow down on the failures you will meet first: direct prompt injection, jailbreaks, leakage, hallucinations, and safer everyday use. Keep this page nearby as the map. When a finding needs a label, give it a name and a year.
