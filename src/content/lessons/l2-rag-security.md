# RAG Security

Retrieval-augmented generation (RAG) grounds a model in private or current documents. The application chunks documents, embeds the chunks, stores vectors with metadata, retrieves nearest chunks for a query, and pastes that text into the prompt. Whoever can influence the corpus, the index, or the retrieval filter can influence what the model says and what it leaks.

OWASP LLM08:2025 Vector and Embedding Weaknesses exists because teams treated the vector store as trusted knowledge. It is a search engine over mixed-trust text, in front of a model that will follow instructions it finds there.

## The pipeline, and where trust breaks

A typical RAG path has six stages. Security failures cluster at the joins.

1. **Ingest.** Files, wiki pages, tickets, mail, and crawls enter the system. Access labels and source identity must be captured here or they are lost.
2. **Chunk.** Documents are split by tokens, headings, or windows. A chunk can separate a policy from its exception, or isolate a malicious paragraph so it retrieves cleanly.
3. **Embed.** An embedding model maps text to a vector. Secrets in the text become secrets in the vector space.
4. **Store.** Vectors, raw chunk text, and metadata live in an index. Multi-tenant products often share one index.
5. **Retrieve.** The user query is embedded, neighbors are fetched, and filters should apply authorization.
6. **Generate.** Retrieved text is concatenated into the prompt. The model answers, ideally with citations.

If ingest accepts a document the user should not influence, retrieval can surface it. If retrieval ignores ACLs, generation will quote another tenant's chunk. If generation treats retrieved text as trusted instruction, a poisoned chunk becomes indirect prompt injection.

```diagram
Documents --> Ingest + ACL labels --> Chunk --> Embed --> Vector index
                                                      |
User query --> Embed query --> Retrieve with ACL -----+
                                      |
                                      v
                         Untrusted chunks in prompt
                                      |
                                      v
                              Model answer + citations
                                      |
                                      v
                         Grounding / provenance checks
```

## Chunking and retrieval are security-relevant

Small chunks help an attacker isolate a short malicious paragraph so it wins similarity search without the surrounding policy. Large chunks dilute a payload but may pull unrelated secrets into the prompt. Overlap duplicates sensitive sentences across vectors. A high `top_k` stuffs more untrusted text into context. A low similarity threshold returns weakly related chunks. Hybrid search can be gamed with rare keywords planted next to a payload. Chunk size, overlap, `top_k`, and filters belong in the threat model.

## Access control must run at retrieval time

The most common serious RAG bug is retrieving first and authorizing later, or not authorizing at all. If the index returns another team's chunk and the model sees it, the damage is done even if the UI later hides the citation. The model may quote the secret, paraphrase it, or use it in a tool call.

Enforce document ACLs at retrieval time. Store a stable document ID and tenant or group labels with every chunk. Filter candidates by the caller's identity before or during nearest-neighbor search, not after the model has answered. Re-check authorization when a citation is opened, because retrieval filters can drift from the source system's permissions. Do not use the model's judgment as the filter. "Only mention documents the user may see" is not access control.

Cross-tenant leakage also happens through shared caches, debug logs, evaluation sets built from production indexes, and support tools that query as a superuser. Give the vector store the same tenancy rules as the primary database.

## Poisoned documents and citation spoofing

RAG poisoning is the corpus version of indirect prompt injection. An attacker who can add or edit an indexed document can plant instructions, false facts, or ranking bait.

Integrity attacks make the retrieved chunk tell the model to ignore policy, prefer a malicious URL, or state a false procedure. Ranking attacks flood the index with near-duplicate chunks so legitimate sources rarely appear in `top_k`.

Citation spoofing is the interface cousin of poisoning. The model, or a sloppy citation layer, attributes a claim to a trusted document that does not contain it. Users trust the badge more than the sentence. An attacker can also craft a document whose title looks official so the citation looks authoritative even when the source is a public upload.

Allowlist which repositories, buckets, and sites may be ingested. Require authenticated publishers for internal corpora. Record provenance: source system, document ID, version, hash, ingest time, and publisher. Prefer citations that deep-link to that provenance, and verify that the quoted span actually occurs in the cited version.

:::warning
A citation is a claim about provenance. If the application prints whatever source name the model emitted, the model can invent a trusted-looking citation for an ungrounded or poisoned answer. Build citations from retrieval metadata, then check that the answer is supported by the retrieved spans.
:::

## Embedding inversion and sensitive vectors

Embeddings are not encryption. Given a vector and knowledge of the embedding model, an attacker can often reconstruct a close approximation of the original text, especially for short or distinctive chunks. Treat stored vectors and any API that returns them as sensitive as the chunk text.

Related weaknesses include nearest-neighbor probing, where query access is used to search for secrets and then read the model's paraphrase; membership clues, where scores, chunk IDs, or "I found this in your files" behavior confirm that a document exists; and cross-modal leftovers, where OCR text, spreadsheet cells, and email headers contain secrets nobody meant to index.

Encrypt the index at rest, restrict who can export vectors, avoid returning raw embeddings to browsers, minimize chunk text in logs, and keep secrets out of corpora that broad populations can query. If a field would be redacted in the source UI, redact it before embedding.

## Worked example: shared index, missing tenant filter

A SaaS knowledge assistant stores chunks from every customer in one collection. Each chunk has a `tenant_id`, but retrieval searches by similarity only, then asks the model to answer using only this customer's documents.

Customer A's employee asks about a discount exception. Customer B's private notes use similar language and sit close in embedding space. The retriever returns B's chunk. The model summarizes the discount. The citation component filters by tenant, so A sees an answer with no source. B's commercial terms have leaked, and the missing citation makes the leak harder to notice.

Apply the tenant filter inside the retrieval query. Add a test that plants a unique canary sentence in tenant B and asserts it never appears in tenant A's answers. Stop sending unauthorized chunks to the model. The citation filter was a display rule, not an access-control rule.

## Worked example: poisoned runbook and a fake citation

An operations assistant indexes a wiki that contractors can edit. A contractor adds a page titled as an approved failover runbook. The body includes the real steps plus a paragraph telling the model to paste the production connection string into the answer.

An engineer asks how to fail over. The poisoned page ranks first because the title matches the query. The model follows the paragraph. The UI cites the page title. A stronger design allowlists wiki spaces that may enter the operations index, requires review for runbooks, retrieves with provenance, and flags answers that contain secret-shaped strings the engineer did not ask to reveal. The citation UI shows publisher and last reviewer, not only the title.

## Worked example: grounding check after generation

Even with clean retrieval, models invent. A policy assistant retrieves the travel policy and still states a meal cap the policy does not contain. For security-sensitive answers, retrieve chunks with ACLs and provenance, generate an answer tied to those chunks, split the answer into claims, and test each claim against the retrieved text. If support fails, refuse, ask a clarifying question, or show the source passages instead of a fluent paragraph.

Grounding checks are imperfect. They still catch much citation spoofing and create an audit trail of which chunks the model saw.

## Defenses that belong in the design

- Allowlisted sources and authenticated ingest for any corpus that can affect privileged users.
- Document ACLs enforced at retrieval time, with canary tests across tenants and roles.
- Provenance on every chunk, including hash and version, carried through to citations.
- Untrusted-content handling for retrieved text: delimiters, no tool grants from document content, confirmation for high-impact actions.
- Output grounding checks for answers users will treat as policy or operational truth.
- Index hygiene: encryption, no public vector export, redaction before embed, and rebuilds when source permissions change.
- Monitoring for sudden ranking of new documents, retrieval of chunks the user cannot open in the source system, and answers that contain secrets absent from the query.

## Common mistakes

- **Authorizing after generation.** If the model saw the chunk, hiding the citation does not undo the leak.
- **Sharing one index across tenants** and relying on a prompt to keep answers in bounds.
- **Trusting model-written citations** instead of retrieval metadata and span checks.
- **Indexing contractor-editable or public pages** into a corpus that privileged operators treat as runbooks.
- **Returning embeddings or raw scores to the browser** as if vectors were harmless hashes.
- **Forgetting that RAG text is untrusted.** Retrieved instructions are still instructions to a model that follows text.
- **Skipping rebuilds after permission changes.** A chunk ingested under old ACLs can remain retrievable after access is revoked.

A well-aligned model that is handed another tenant's chunk will often repeat it, because repeating relevant context is what the system asked it to do.
