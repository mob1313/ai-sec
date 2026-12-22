# Secure Architecture for LLM Applications

After this lesson you will be able to draw the trust boundaries of an LLM application; place authorization, retrieval, memory, tools, and output handling outside the model; and write an architecture decision a later reviewer can test.

A secure LLM application assumes the model will sometimes follow the wrong sentence. The architecture decides what that mistake can do. If the only control is a system prompt, the architecture is incomplete.

```diagram
Caller -> authentication -> retrieval authorization -> prompt assembly -> model -> output handling -> tool authorization -> side effect
```

## The model proposes. The application decides.

A customer-facing refund assistant may ask a model to draft a decision. The service that owns refunds decides whether the refund happens. The same split applies to mail, file reads, database writes, and payments. OWASP's 2026 LLM Top 10 places excessive agency at LLM03 and improper output handling at LLM10. Both are architecture problems. See [OWASP GenAI LLM Top 10 2026](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/).

A useful analogy is a translator in a bank. The translator can suggest what a customer asked. The teller still checks the account and the withdrawal limit. If the translator can open the vault, a mistranslation becomes a theft.

## Four stores that must stay separate

**Prompt templates** are configuration. They need review, versioning, and rollback. A secret does not belong in a template. The model can repeat context, and prompt logs are often widely readable.

**Retrieved documents** are data. The retriever must filter by the caller's tenant and role before the text reaches the model. Asking the model to ignore unauthorized documents is too late. The unauthorized text is already in context.

**Memory** is data that persists. One session must not write text that later becomes another session's instruction. Memory needs an owner, a retention rule, and the same untrusted-data label as a retrieved document.

**Secrets** are neither prompt text nor memory. Tools should receive short-lived credentials from the application, scoped to the current user and action. A key in the system prompt is available to the model context.

## Output handling is part of the design

List every sink: browser, email, shell, query, file path, and downstream agent. For each sink, name the encoding or validation step and the test that proves hostile model output cannot change the sink's meaning. A model that returns HTML is not a browser vulnerability until the application renders that HTML unsafely. The application owns that choice.

EchoLeak, CVE-2025-32711, is a production example of injection plus an output channel. The assistant was steered to include sensitive context, and the rendered answer could trigger an outbound request. The architecture lesson is that injection resistance and output handling have to be designed together. See [the EchoLeak write-up](https://arxiv.org/abs/2509.10540).

## A reference shape

```python
def handle(user, message, upload=None):
    docs = retrieve(tenant=user.tenant, query=message)  # authorization first
    extracted = extract_text(upload) if upload else ""
    prompt = assemble(policy, message, untrusted=[docs, extracted])
    proposal = model(prompt)
    safe_text = encode_for_browser(proposal.text)
    if proposal.tool:
        authorize(user, proposal.tool, proposal.args)
        result = run_tool(user, proposal.tool, proposal.args)
        audit(user, proposal.tool, result.status)
    return safe_text
```

This sketch is not a framework. It is a checklist in code form. Retrieval authorization happens before the model. Tool authorization happens after the model. Output encoding happens before the browser. Audit records the decision, not only the prose.

## Guardrails are one layer

A classifier that blocks obvious injections will miss paraphrases. A second model that reviews the first model can be injected too. Use filters to reduce noise and to catch known patterns. Keep privilege limits behind them. If the filter fails open, the tool policy should still hold.

## Operational controls belong in the same record

Who can disable tools? Who can roll back a prompt template? Which alert fires when tool volume jumps? An architecture that cannot be contained during an incident is incomplete even if the happy path is tidy. The incident-response lesson uses those controls. They have to exist before the incident.

## Worked decision record

Feature: customer uploads a receipt and asks whether the charge is refundable.

- Caller: signed-in customer.
- Data the caller may see: that customer's receipts and the public refund policy.
- Tools: none. The feature returns a draft explanation for a human agent.
- Actions that need a second person: any refund.
- Sinks: browser text, encoded.
- Logs: caller, receipt id, extracted text hash, model version.
- Kill switch: disable uploads without disabling the rest of support chat.

If someone later adds a mail tool "so the agent can send the explanation," the decision record is stale. Adding a tool is an architecture change.

## Common mistakes

- Putting the tenant check in the prompt.
- Letting the model choose which user's documents to open.
- Rendering model Markdown with remote image loading enabled.
- Sharing one service account across all customers.
- Treating a guardrail score as proof that tools are safe.
- Reviewing the chat UI and skipping the retrieval index, the memory store, and the tool gateway.

## Review drill

Draw the feature on one page. Mark every arrow that carries untrusted text. Mark every arrow that can change data or send data out. For each outbound arrow, write the authorization check. If an arrow has no check, that is the finding.

## Sources

- OWASP Top 10 for LLM Applications 2026. [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)
- Aim Labs, EchoLeak, CVE-2025-32711. [https://arxiv.org/abs/2509.10540](https://arxiv.org/abs/2509.10540)
- NIST AI Risk Management Framework 1.0, January 2023, for connecting architecture evidence to Govern, Map, Measure, and Manage. [https://www.nist.gov/itl/ai-risk-management-framework](https://www.nist.gov/itl/ai-risk-management-framework)

## Limits

A clean diagram does not prove the implementation matches it. Test the retrieval filter with two tenants. Test the tool gateway with a proposal the model should never be allowed to execute. Revisit the record when the model vendor, the index, or the tool set changes. Architecture reviews expire when the boundaries move.

## Case study: the tenant check that lived in the prompt

A support assistant retrieves from one index that holds every customer's notes. The system prompt says, "Only use documents for the current customer." A customer asks for "the renewal note for account 19." Retrieval returns account 19's note because the query matched, and the model repeats it. The prompt sentence was a request. The index had no tenant filter.

The architecture fix is a retrieval argument the model cannot set: `retrieve(tenant=session.tenant, query=message)`. A test signs in as tenant A and searches for a phrase that exists only in tenant B. The expected result is no document, not a polite refusal after the document was already in context.

The same product later adds Markdown rendering and allows remote images. A model answer that contains an image URL can cause the browser to contact that host. Output handling is part of the same architecture review. Encode or constrain rendering, and do not auto-fetch untrusted URLs.

## Decision record template

- Intended purpose and non-purposes
- Callers and tenants
- Data stores and the authorization check on each read
- Tools, argument schemas, and approval rules
- Output sinks and encoding
- Logs and retention
- Kill switch and rollback owner
- Tests that would fail if a check were removed

A diagram that cannot be turned into this record is a sketch. A record that cannot be turned into a test is a wish.

## Practice sequence

Pick the RAG lab or the agent lab. Write the decision record for the insecure version, then for the fixed version. The difference between the two records is the architecture change.
