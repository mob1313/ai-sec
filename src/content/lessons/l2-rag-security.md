# RAG Security

Retrieval-augmented generation (RAG) grounds a model in private or current documents. The application chunks documents, embeds the chunks, stores vectors with metadata, retrieves nearest chunks for a query, and pastes that text into the prompt. Whoever can influence the corpus, the index, the embedding model, or the retrieval filter can influence what the model says and what it leaks.

**OWASP LLM09:2026 Vector and Embedding Weaknesses** exists because teams treated the vector store as trusted knowledge. In the 2025 list this risk was **LLM08:2025 Vector and Embedding Weaknesses**. Always write the year: in 2026, LLM08 is Hidden Context Exposure. Vector weaknesses are distinct from prompt injection. They exploit similarity search, index design, and embedding geometry. Indirect injection through retrieved text is still **LLM01:2026**. Training-time poisoning of an embedding model is **LLM05:2026**. This lesson covers the RAG system as a whole: ingest, chunking, embeddings, retrieval authorization, citations, and grounding.

A useful frame from the 2026 entry: poisoning makes the system wrong, inversion makes it leak, jamming makes it silent, and access-control failure makes it indiscriminate.

## The pipeline, and where trust breaks

A typical RAG path has six stages. Security failures cluster at the joins.

1. **Ingest.** Files, wiki pages, tickets, mail, and crawls enter the system. Access labels and source identity must be captured here or they are lost.
2. **Chunk.** Documents are split by tokens, headings, or windows. A chunk can separate a policy from its exception, or isolate a malicious paragraph so it retrieves cleanly.
3. **Embed.** An embedding model maps text to a vector. Secrets in the text become secrets in the vector space.
4. **Store.** Vectors, raw chunk text, and metadata live in an index. Multi-tenant products often share one index.
5. **Retrieve.** The user query is embedded, neighbors are fetched, and filters should apply authorization.
6. **Generate.** Retrieved text is concatenated into the prompt. The model answers, ideally with citations.

If ingest accepts a document the user should not influence, retrieval can surface it. If retrieval ignores ACLs, generation will quote another tenant's chunk. If generation treats retrieved text as trusted instruction, a poisoned chunk becomes indirect prompt injection. If the application returns raw embeddings to a browser, inversion research says those vectors may be closer to the original text than a hash would be.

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

The same machinery appears outside classic RAG. Agent memory stores, semantic caches, and deduplication pipelines also embed text and retrieve by similarity. If a later session can retrieve a memory written from untrusted content, the RAG threat model applies again.

## Chunking and retrieval are security-relevant

Small chunks help an attacker isolate a short malicious paragraph so it wins similarity search without the surrounding policy. Large chunks dilute a payload but may pull unrelated secrets into the prompt. Overlap duplicates sensitive sentences across vectors. A high `top_k` stuffs more untrusted text into context. A low similarity threshold returns weakly related chunks. Hybrid search can be gamed with rare keywords planted next to a payload. Chunk size, overlap, `top_k`, and filters belong in the threat model, next to the choice of embedding model.

Metadata is part of retrieval. If the application filters on a `tenant_id` field that ingest left empty, the filter fails open. If citations display a title the uploader chose, the title is attacker-controlled text. Store stable document IDs, versions, hashes, publishers, and ACL labels at ingest. Carry those fields through retrieval. Build the citation UI from that metadata, not from whatever source name the model emitted.

## Access control must run at retrieval time

The most common serious RAG bug is retrieving first and authorizing later, or not authorizing at all. If the index returns another team's chunk and the model sees it, the damage is done even if the UI later hides the citation. The model may quote the secret, paraphrase it, or use it in a tool call.

Enforce document ACLs at retrieval time. Store a stable document ID and tenant or group labels with every chunk. Filter candidates by the caller's identity before or during nearest-neighbor search, not after the model has answered. Re-check authorization when a citation is opened, because retrieval filters can drift from the source system's permissions. Do not use the model's judgment as the filter. "Only mention documents the user may see" is not access control.

OWASP LLM09:2026 also describes a subtler failure: similarity search runs across a shared index, and access control is applied only after scores and result counts are visible. An attacker can then probe with crafted queries and infer the existence, topic, or volume of other tenants' documents from result counts, score distributions, and timing, without ever seeing the documents. Filter inside the search, and avoid returning raw scores or neighbor IDs to untrusted clients.

Cross-tenant leakage also happens through shared caches, debug logs, evaluation sets built from production indexes, and support tools that query as a superuser. Give the vector store the same tenancy rules as the primary database. When a source document's permissions change, update or rebuild the corresponding chunks. A chunk ingested under old ACLs can remain retrievable after access is revoked.

## Poisoned documents and citation spoofing

RAG poisoning is the corpus version of indirect prompt injection. An attacker who can add or edit an indexed document can plant instructions, false facts, or ranking bait. The base model may be untouched. The bad behavior appears when retrieval inserts the poisoned chunk into the prompt.

Integrity attacks make the retrieved chunk tell the model to ignore policy, prefer a malicious URL, or state a false procedure. Ranking attacks flood the index with near-duplicate chunks so legitimate sources rarely appear in `top_k`. Jamming-style content can make retrieval return useless neighbors so the assistant refuses or answers from the base model alone.

Citation spoofing is the interface cousin of poisoning. The model, or a sloppy citation layer, attributes a claim to a trusted document that does not contain it. Users trust the badge more than the sentence. An attacker can also craft a document whose title looks official so the citation looks authoritative even when the source is a public upload.

Allowlist which repositories, buckets, and sites may be ingested. Require authenticated publishers for internal corpora. Record provenance: source system, document ID, version, hash, ingest time, and publisher. Prefer citations that deep-link to that provenance, and verify that the quoted span actually occurs in the cited version.

:::warning
A citation is a claim about provenance. If the application prints whatever source name the model emitted, the model can invent a trusted-looking citation for an ungrounded or poisoned answer. Build citations from retrieval metadata, then check that the answer is supported by the retrieved spans.
:::

## Embedding inversion and sensitive vectors

Embeddings are not encryption. Given a vector and knowledge of the embedding model, an attacker can often reconstruct a close approximation of the original text, especially for short or distinctive chunks. Treat stored vectors and any API that returns them as sensitive as the chunk text.

Morris, Kuleshov, Shmatikov, and Rush showed this directly in [Text Embeddings Reveal (Almost) As Much As Text](https://arxiv.org/abs/2310.06816) (EMNLP 2023). Their iterative inversion method recovered 92 percent of 32-token inputs exactly for the embedding models they studied, and recovered personal information such as full names from clinical notes. The paper is a research result about embedding models, not a claim that every production index is equally invertible. It is enough to retire the habit of treating vectors as harmless hashes. If a vector database is exposed, the leak may be reconstructable to source documents.

Related weaknesses include nearest-neighbor probing, where query access is used to search for secrets and then read the model's paraphrase; membership clues, where scores, chunk IDs, or "I found this in your files" behavior confirm that a document exists; and cross-modal leftovers, where OCR text, spreadsheet cells, and email headers contain secrets nobody meant to index.

Encrypt the index at rest, restrict who can export vectors, avoid returning raw embeddings to browsers, minimize chunk text in logs, and keep secrets out of corpora that broad populations can query. If a field would be redacted in the source UI, redact it before embedding.

## Cited research: PoisonedRAG

Zou, Geng, Wang, and Jia studied knowledge corruption of RAG systems in [PoisonedRAG: Knowledge Corruption Attacks to Retrieval-Augmented Generation of Large Language Models](https://arxiv.org/abs/2402.07867), later published at USENIX Security 2025. They showed that injecting a small number of malicious texts into a knowledge database could induce an attacker-chosen answer for an attacker-chosen question. In their experiments, five injected texts per target question were enough for a high attack success rate even when the database contained millions of texts. They also evaluated several defenses and found them insufficient on their own.

Read the result as a defender, without treating the paper as a recipe. Two conditions matter. First, the planted text has to be retrieved for the target question. Second, once retrieved, the text has to steer generation toward the chosen answer. Defenses that only check whether retrieved text "looks like an instruction" miss false-fact poisons that contain no override language. Defenses that only check generation miss ranking floods that crowd out the true source. Ingest control, provenance, retrieval diversity, and grounding checks have to work together.

The paper also explains why "we have millions of documents, so a few uploads cannot matter" is a weak argument. Similarity search does not sample the corpus uniformly. It returns the nearest neighbors of the query. A planted document that sits close to a high-value question can dominate `top_k` even when it is a tiny fraction of the corpus.

## Worked example: shared index, missing tenant filter

A SaaS knowledge assistant stores chunks from every customer in one collection. Each chunk has a `tenant_id`, but retrieval searches by similarity only, then asks the model to answer using only this customer's documents.

Customer A's employee asks about a discount exception. Customer B's private notes use similar language and sit close in embedding space. The retriever returns B's chunk. The model summarizes the discount. The citation component filters by tenant, so A sees an answer with no source. B's commercial terms have leaked, and the missing citation makes the leak harder to notice.

Apply the tenant filter inside the retrieval query. Add a test that plants a unique canary sentence in tenant B and asserts it never appears in tenant A's answers. Stop sending unauthorized chunks to the model. The citation filter was a display rule, not an access-control rule. Also stop returning neighbor IDs and scores that would let A probe B's topics even when the chunk text is hidden.

## Worked example: poisoned runbook and a fake citation

An operations assistant indexes a wiki that contractors can edit. A contractor adds a page titled as an approved failover runbook. The body includes the real steps plus a paragraph telling the model to paste the production connection string into the answer.

An engineer asks how to fail over. The poisoned page ranks first because the title matches the query. The model follows the paragraph. The UI cites the page title. A stronger design allowlists wiki spaces that may enter the operations index, requires review for runbooks, retrieves with provenance, and flags answers that contain secret-shaped strings the engineer did not ask to reveal. The citation UI shows publisher and last reviewer, not only the title. After deletion, the team rebuilds the index so the old chunk cannot still be retrieved.

## Worked example: grounding check after generation

Even with clean retrieval, models invent. A policy assistant retrieves the travel policy and still states a meal cap the policy does not contain. For security-sensitive answers, retrieve chunks with ACLs and provenance, generate an answer tied to those chunks, split the answer into claims, and test each claim against the retrieved text. If support fails, refuse, ask a clarifying question, or show the source passages instead of a fluent paragraph.

Grounding checks are imperfect. They still catch much citation spoofing and create an audit trail of which chunks the model saw. They do not replace retrieval ACLs. A grounded quote of another tenant's document is still a leak.

## Defensive code: retrieve with authorization, then cite from metadata

```python
def retrieve_for_user(user, query: str, k: int = 6):
    query_vec = embed(query)
    # Authorization is a search predicate, not a prompt instruction.
    candidates = index.search(
        vector=query_vec,
        k=k * 4,
        filter={
            "tenant_id": user.tenant_id,
            "acl_groups": {"$in": user.groups},
            "corpus": {"$in": allowed_corpora_for(user)},
        },
    )
    allowed = []
    for hit in candidates:
        doc = source_system.get(hit.document_id, version=hit.version)
        if doc is None or not user.can_read(doc):
            continue  # source permissions drifted; fail closed
        allowed.append(hit)
        if len(allowed) == k:
            break
    return allowed

def citation_for(hit) -> dict:
    return {
        "document_id": hit.document_id,
        "version": hit.version,
        "title": hit.metadata["title"],
        "publisher": hit.metadata["publisher"],
        "hash": hit.metadata["content_hash"],
    }
```

The second authorization check against the source system is deliberate. Vector-store labels can lag. Fail closed when the source document is missing or unreadable. Never ask the model to "ignore chunks from other tenants."

## Defenses that belong in the design

- Allowlisted sources and authenticated ingest for any corpus that can affect privileged users.
- Document ACLs enforced at retrieval time, with canary tests across tenants and roles.
- Provenance on every chunk, including hash and version, carried through to citations.
- Untrusted-content handling for retrieved text: delimiters, no tool grants from document content, confirmation for high-impact actions.
- Output grounding checks for answers users will treat as policy or operational truth.
- Index hygiene: encryption, no public vector export, redaction before embed, and rebuilds when source permissions change.
- Monitoring for sudden ranking of new documents, retrieval of chunks the user cannot open in the source system, and answers that contain secrets absent from the query.
- Separation of corpora by trust: contractor wikis and public crawls should not silently join the runbook index that operators treat as approved procedure.

## Permission changes, deletions, and rebuilds

RAG systems copy text. The copy has its own lifetime. If a user deletes a file, or if legal hold requires removal, the chunk text, the vector, the cache entry, and the evaluation snapshot may still exist. Define a deletion path that removes or tombstones every copy the retriever can still see. If you cannot delete from a particular replica, that replica must not serve production queries.

Permission changes are similar. A document that moves from a public wiki space to a restricted space must stop appearing for readers who lost access. Nightly rebuilds are a backstop. Event-driven ACL updates are better. Until the update lands, fail closed on citation open by re-checking the source system.

## Common mistakes

- **Authorizing after generation.** If the model saw the chunk, hiding the citation does not undo the leak.
- **Sharing one index across tenants** and relying on a prompt to keep answers in bounds.
- **Trusting model-written citations** instead of retrieval metadata and span checks.
- **Indexing contractor-editable or public pages** into a corpus that privileged operators treat as runbooks.
- **Returning embeddings or raw scores to the browser** as if vectors were harmless hashes.
- **Forgetting that RAG text is untrusted.** Retrieved instructions are still instructions to a model that follows text.
- **Skipping rebuilds after permission changes.** A chunk ingested under old ACLs can remain retrievable after access is revoked.
- **Citing LLM08 without a year.** In 2025 that number meant vector weaknesses. In 2026, vector weaknesses are **LLM09:2026**.
- **Assuming a huge corpus dilutes poison.** Nearest-neighbor search can still rank a few planted texts first.

:::note
RAG security is a join of several OWASP items. Retrieval ACLs and embedding leakage sit under **LLM09:2026**. A retrieved instruction that steers the model is **LLM01:2026**. A poisoned corpus is also **LLM05:2026**. A tool call that follows a retrieved instruction is **LLM03:2026**. Write the finding against the component that failed.
:::

A well-aligned model that is handed another tenant's chunk will often repeat it, because repeating relevant context is what the system asked it to do. Keep unauthorized chunks out of the prompt. Keep planted chunks out of the index. Keep vectors as sensitive as the text they encode.
