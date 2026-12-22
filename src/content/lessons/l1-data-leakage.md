# Sensitive data leakage in LLM systems

Sensitive information disclosure is OWASP **LLM02:2026**. It was also LLM02:2025. In an LLM application the leak is often conversational. The data was already somewhere the system could see it, and a later answer, log line, retrieved chunk, or vendor store carried it to the wrong person. This lesson uses fictional companies so the paths stay concrete, then cites real incidents and research.

The academy lab, Sensitive data leakage, is a simulation of these paths: the prompt, the retrieval set, and the conversation log.

## Why LLM apps leak differently

A classic database leak usually needs a broken query, a stolen credential, or a missing authorization check. Those bugs still exist. LLM apps add copies of data in places reviewers forget:

- the live prompt and conversation history
- system prompts and other hidden context that "helpfully" include internal details
- vendor-side retention and optional training use
- fine-tuning and evaluation sets
- embedding indexes and retrieved passages
- application logs, traces, and support exports
- error messages that print context for debugging
- caches and "recent passages" stores keyed too broadly

The model does not need to be "hacked" in the movie sense. It only needs to repeat, summarize, or transform text that entered its context, or text it memorized during training. A second failure mode is quieter: the data never appears in a chat reply, but it sits in a log that a wider group can read.

OWASP's 2026 description of LLM02:2026 is broader than a chat bubble. Tool-call arguments, retrieved chunks, logs, telemetry, and embeddings are disclosure surfaces. Treat each as an output subject to the same classification and redaction rules. Hidden context that contains a secret is also LLM08:2026 Hidden Context Exposure. A retriever that returns another tenant's chunk is also LLM09:2026 Vector and Embedding Weaknesses. Label the path, then the impact.

:::note
Always pair the risk number with the year. LLM02:2026 is Sensitive Information Disclosure. LLM02:2023 meant insecure output handling. An old ticket that says only "LLM02" needs a date before you start hunting for a leak.
:::

```diagram
User paste -> prompt -> vendor retention or training
Private document -> retrieval without ACL -> model context -> answer
Conversation -> application logs -> support export
Model or gateway error -> verbose message -> user or ticket
Training set -> memorized weights -> later completion
Shared cache -> wrong tenant -> cross-user reply
```

## Secrets in prompts

The most common leak is also the most ordinary. A person pastes a secret into the chat because the assistant is useful.

**Fictional example.** At Meridian Health, a billing analyst pastes a spreadsheet of patient account numbers into a public chatbot to "clean up the columns." The vendor's terms allow retention for abuse monitoring. Meridian no longer controls that copy. Even if the chatbot never repeats the numbers to another customer, confidentiality already failed: the data left the approved system.

**Fictional example.** At Northline Outfitters, a developer pastes a `.env` file into an internal coding assistant and asks why a deploy failed. The assistant is approved for source code, but the file contains a live payment-API key. The key is now in prompt history, in the vendor console, and possibly in a debug log. Rotating the key is the incident response. The design lesson is that "internal" does not mean "safe for secrets."

System prompts cause the same class of leak when developers hide credentials there. If the model can see the secret, a user may be able to ask for it. Hidden Context Exposure is the 2026 name for that design mistake. The practical rule is older: secrets belong in a vault, and tools should fetch them at call time without placing them in the context window.

## Training data memorization

Models can memorize rare strings that appeared in training data, especially if those strings were repeated. A later prompt that resembles the original context can cause the model to emit a phone number, a snippet of code, or a paragraph from a private document.

**Fictional example.** Brightwell Analytics fine-tunes a model on five years of support tickets to improve tone. The tickets include customer emails and occasional password-reset links. After launch, a user asks the bot to "write a sample ticket like the old ones." The bot produces a realistic ticket that contains a real customer's email address. The team never intended the model to be a search engine over tickets. Fine-tuning made the tickets part of the weights.

Memorization is not guaranteed, and it is not limited to exact copies. Partial reconstruction is enough to harm a person. The defensive stance is to keep sensitive records out of training and fine-tuning sets, to offer users a training opt-out, and to treat model outputs as a possible disclosure channel. Deleting the source ticket later does not automatically scrub a fine-tune that already memorized it.

## Cross-user leakage

Cross-user leakage happens when one person's data appears in another person's session.

This can occur if the application reuses a conversation buffer, a cache key, or a retrieval index without isolating tenants. It can also occur if a shared assistant is given a service account that can read every customer's file "to be helpful." Classic bugs still cause this class of leak. An LLM product is not exempt from cache isolation, session binding, or tenant keys.

**Fictional example.** Harbor Clinic runs one FAQ bot for patients and staff. A nurse asks about after-hours coverage. The bot's memory store was keyed only by clinic, not by user. The reply includes a sentence from a previous patient's question, including that patient's name and callback number. No attacker was required. Session isolation failed.

**Fictional example.** A multi-tenant SaaS assistant at LedgerPeak caches "recent retrieved passages" globally to save cost. Tenant B asks a vague question about invoices and receives a cached passage from Tenant A's retrieval. Caching without a tenant key turned a performance trick into a confidentiality bug.

## Logs, traces, and support exports

Security teams often log prompts so they can investigate abuse. Those logs then become a second database of secrets.

**Fictional example.** Northline's gateway logs full prompts and completions for ninety days. An engineer pastes a customer export to debug a summarizer. The export is now in the log store, which the whole platform team can query. A later support ticket attaches "the relevant log lines" to a vendor, and the export leaves the company a second time.

Logs should support accountability without becoming an archive of everything users typed. Prefer structured metadata: user id, model version, token counts, tool names, and hashes or redacted snippets. If full text must be kept for a short investigation window, restrict access and set a deletion date.

Traces and analytics events are logs with friendlier names. A "prompt_preview" field in a product analytics tool is still a disclosure path. So is a "download transcript" button that ignores the original access rules.

## RAG oversharing

Retrieval-augmented generation searches a document collection and pastes matching passages into the prompt. If retrieval ignores the caller's permissions, the model becomes a confused deputy: it reads what the service account can read, then helpfully quotes it.

**Fictional example.** Meridian Health indexes clinical policies, staff schedules, and a folder of draft incident reports. A receptionist asks, "What should I tell a caller about weekend staffing?" Similarity search returns a draft incident report because it mentions weekend staffing. The receptionist never had folder access in the document system. The chatbot skipped that check.

RAG oversharing is also LLM09:2026 when the weakness sits in the vector store. The practical rule is the same: **authorize before retrieval**, or filter retrieved hits by the user's permissions before any text enters the context. Asking the model to "only reveal documents the user may see" is not access control. Once the restricted text is in the window, disclosure is a prompt away.

Embeddings deserve the same classification as the documents they represent. An index of confidential memos is a confidential index. Backups, replicas, and evaluation dumps of that index are copies.

## Verbose errors

Debugging messages that include prompt fragments, stack traces, document titles, or connection details are a classic appsec bug with an AI accent.

**Fictional example.** Brightwell's assistant fails when the vector database times out. The UI shows an error that names the confidential index, the query, and a list of document ids. A curious user now knows that HR material is in scope. A later error includes the first 200 characters of a retrieved chunk. Verbose errors turned an outage into a disclosure.

User-facing errors should be generic. Detailed diagnostics belong in restricted logs, after redaction.

:::warning
If a secret or personal record entered a prompt, a log, a fine-tuning set, or a shared index, assume it can leak. A sentence in the system prompt that says "do not reveal confidential data" does not pull the data back out of those stores.
:::

## Mitigations that actually reduce leakage

**Data minimization.** Send the model only the fields required for the task. Summarize or tokenize account numbers before they reach a vendor. Do not paste production secrets into any assistant. Do not fine-tune on raw tickets if a cleaned, synthetic, or consented set will do.

**Access control before retrieval.** Authenticate the user. Filter collections and documents by that user's permissions. Use tenant-scoped indexes or mandatory tenant filters. Run tools with the user's rights, not with a global reader account.

**Redaction.** Detect and mask credentials, government identifiers, and payment data on the way in and on the way out. Redaction is imperfect, which is why minimization comes first. Still, a key that never appears in clear text in logs is harder to steal from a screenshot of a support export.

**Retention limits.** Keep prompts, completions, and retrieved chunks only as long as a stated purpose requires. Separate short-lived debug logs from long-lived audit records. Honor deletion requests across the application store, the vendor console, and any evaluation set copied from production.

**Training and vendor controls.** Disable training on customer prompts unless there is a reviewed legal basis and a user-facing notice. Read the vendor's retention terms. For high-sensitivity workloads, prefer deployments whose data-handling matches the classification of the data.

**Output and error hygiene.** Scan replies for secrets before they are shown or stored. Return generic errors to users. Review caches, analytics events, and transcript exports; they are disclosure paths too.

**Session and tenant isolation.** Key conversation memory, caches, and indexes by tenant and user. After every deploy, test that user A cannot see user B's history, titles, or retrieved passages.

## Worked example: one paste, four copies

A LedgerPeak engineer pastes a failing SQL query and a customer row into the company assistant.

1. The application sends the prompt to the model vendor. Copy one lives in vendor retention.
2. The gateway writes the prompt to the debug log. Copy two lives in the log store.
3. The assistant retrieves similar past tickets and stores the new turn in conversation history. Copy three lives in the product database.
4. A teammate uses "export chat for the incident review" and pastes the export into a ticket. Copy four lives in the ticket system.

The customer row never needed to leave the database. A safer design would have let the engineer paste the query, fetch the row through an authorized tool that redacts account numbers, and log only metadata. After the incident, LedgerPeak rotates nothing if no credential was present, but it still deletes the extra copies, notifies the privacy owner, and changes the assistant's paste warning and log redaction.

Count copies before you argue about whether the model "would ever repeat" the row. Confidentiality failed when the row entered an unapproved store.

## Worked example: fixing RAG at Meridian

Meridian's first design used one index and one service account. The fix has four parts. The document system remains the source of truth for permissions. Retrieval requests include the caller's identity. Hits the caller cannot open are dropped before prompt assembly. The model is told to answer from the provided passages, and the UI shows document titles the caller is allowed to see. A receptionist who asks about weekend staffing now receives the public staffing policy, not the draft incident report. The model did not become better at secrecy. The retrieval path stopped oversharing.

A fifth part is testing. Meridian adds a staging check: a receptionist account searches for a phrase that appears only in the draft incident folder, and the test fails if any restricted title or sentence appears in the prompt or the reply. That test is cheap. It catches the bug that a fluent demo would hide.

## Case study: Samsung engineers and a public chatbot

In March 2023, Samsung's semiconductor division allowed some employees to use ChatGPT. Within about twenty days, internal reporting described three leaks: an engineer pasted proprietary source code to debug an error, another pasted code related to yield and defect detection, and a third submitted a transcribed internal meeting so the chatbot could draft minutes. The data went to an external service. Samsung first limited upload size, then banned employee use of ChatGPT and similar generative tools on company devices while it pursued an internal alternative. Contemporary coverage includes [The Register's report on the leaks](https://www.theregister.com/software/2023/04/06/samsung-reportedly-leaked-its-own-secrets-through-chatgpt/895536) and [Bloomberg's report on the later ban](https://www.bloomberg.com/news/articles/2023-05-02/samsung-bans-chatgpt-and-other-generative-ai-use-by-staff-after-leak).

The lesson is not "never use assistants." The lesson is that a paste is a transfer. Source code, fab data, and meeting notes left Samsung's control because the chat box felt like a private notebook. An approved tool with contractual retention limits would have reduced some risk. It would not have made a live secret safe to paste. Minimization and classification come first.

## Case study: memorization research and a classic cache bug

Carlini and colleagues showed in [Extracting Training Data from Large Language Models](https://arxiv.org/abs/2012.07805) that a large language model can memorize and later emit individual training examples, including names, phone numbers, and email addresses, even when those strings appeared in only one training document. They extracted hundreds of verbatim sequences from GPT-2. The research used a public model and public training sources to limit harm. The defensive reading is durable: training data is an asset, larger models can memorize more, and "we trained for one epoch" is not a privacy proof.

A different 2023 incident shows that LLM products also leak through ordinary infrastructure. OpenAI took ChatGPT offline on 20 March 2023 after a bug in a Redis client library allowed some users to see titles from another active user's chat history, and possibly the first message of a new conversation. OpenAI later reported that payment-related information of some ChatGPT Plus subscribers may also have been visible in a limited window. The write-up is [March 20 ChatGPT outage: Here's what happened](https://openai.com/index/march-20-chatgpt-outage/). No prompt injection was required. Session isolation in a cache failed. AI applications still need classic multi-tenant checks.

## Defensive snippet: authorize retrieval and redact logs

```python
import re

SECRET_PATTERNS = [
    re.compile(r"AKIA[0-9A-Z]{16}"),
    re.compile(r"(?i)api[_-]?key\s*[:=]\s*\S+"),
]

def redact(text):
    for pattern in SECRET_PATTERNS:
        text = pattern.sub("[REDACTED]", text)
    return text

def retrieve_for_user(user, query, index):
    hits = index.search(query, k=8, tenant_id=user.tenant_id)
    return [hit for hit in hits if user.can_read(hit.document_id)]

def log_turn(user, prompt, completion):
    audit_log.write({
        "user_id": user.id,
        "tenant_id": user.tenant_id,
        "prompt_redacted": redact(prompt)[:200],
        "completion_chars": len(completion),
    })
```

The redaction patterns are incomplete on purpose. They catch a few secret shapes. They do not replace minimization. The retrieval function is the more important control: tenant scope and document permissions run before any text reaches the model.

A matching configuration sketch:

```yaml
assistant:
  vendor_training_on_prompts: false
  prompt_retention_days: 7
  log_full_prompts: false
  retrieval_identity: end_user
  cache_key_includes: ["tenant_id", "user_id"]
  fine_tune_on_raw_tickets: false
```

## Common mistakes

- **Treating the chat box as a private notebook.** Users paste secrets because the UI feels local. Product copy and training must say otherwise.
- **Fine-tuning on raw support or HR data.** Memorization and later disclosure are predictable risks.
- **Sharing one conversation cache or one vector index across users or tenants.** Isolation keys are part of authorization.
- **Logging full prompts by default.** Investigation needs evidence. It does not need an indefinite secret store.
- **Retrieving first and asking the model to hide restricted text.** The restricted text is already in context.
- **Showing internal errors to end users.** Index names, document ids, and prompt fragments help attackers and curious users.
- **Assuming an internal assistant is exempt.** Employees leak data to internal tools, and internal logs are still widely readable.
- **Relying on the system prompt to keep secrets.** If the secret is in the window, disclosure is a prompt away.
- **Forgetting vendor retention.** A chat you deleted in the UI may still exist in a console or a backup.
- **Calling embeddings anonymous by default.** Embeddings can carry recoverable information about the source text.

Data leakage in LLM systems is usually a copying problem. Count the copies, shrink them, authorize every read, redact what remains, and delete on a schedule. The model will repeat what it can see. Give it less to see.

## Practice path

Use the Sensitive data leakage lab after this lesson. Find the prompt path, the retrieval path, and the log path in the simulation. Then pick one assistant at work and count copies of a single pasted paragraph: vendor, application history, logs, analytics, and exports. If you cannot count them, that is the first finding. The next lesson treats a different failure: the model invents a fact, and someone trusts it.
