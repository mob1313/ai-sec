# Threat Modeling AI Systems in Depth

After this lesson you will be able to write abuse cases across data, models, prompts, tools, and reviewers; rank those cases by impact and reachability; and mark which controls are enforced and which are only requested.

A threat model is a structured argument about what can go wrong, who can cause it, and what the system will do about it. For an AI system the argument has to include assets that a classic web review often skips: training data, labels, prompts, retrieved documents, tool credentials, model files, evaluation sets, and the people who approve actions.

```diagram
Decision and assets -> callers and untrusted inputs -> abuse cases -> enforced controls -> residual risk and owner
```

## Start from the decision

Do not start from the model brand. Start from the decision the system influences. A support assistant that drafts replies has a different harm than a hiring assistant that ranks candidates, even if both use a similar model. Impact depends on the decision.

Then list assets. Confidentiality assets include customer records, secrets in prompts, and training data. Integrity assets include the retrieval index, the tool policy, and the model artifact. Availability assets include the inference budget and the human review queue. An attacker who cannot steal data may still exhaust the budget or flood the reviewers.

## Abuse cases are sentences

"Prompt injection" is a category. "A customer ticket causes the assistant to email another customer's export" is an abuse case. Categories help you remember. Sentences help you test.

Write each abuse case with a caller, a path, and an impact. Example:

> A customer uploads a resume with hidden text. The hiring assistant summarizes the resume and, because it can open the applicant database, includes another candidate's notes in the summary.

That sentence names the untrusted input, the tool, and the confidentiality impact. It can become a test.

Level 0 introduced threat modeling with assets, attackers, and controls. This lesson adds the AI-specific paths and the discipline of separating requested controls from enforced controls.

## STRIDE still helps, with AI examples

- **Spoofing:** a tool result or a retrieved page pretends to be a system instruction.
- **Tampering:** poisoned training rows, a swapped model file, or an edited prompt template.
- **Repudiation:** no log of the prompt, the retrieval hits, or the tool call.
- **Information disclosure:** cross-tenant retrieval, training-data extraction, or a secret in the context.
- **Denial of service:** unbounded token use, recursive agent loops, or a review queue flooded by generated tickets.
- **Elevation of privilege:** an agent uses a service account to do what the caller could not do.

MITRE ATLAS helps name AI-specific steps after the abuse case is written. It does not replace the asset list. As of ATLAS data v2026.12, published 23 December 2026, the knowledge base contains 17 tactics. Cite the release you used. See [MITRE ATLAS](https://atlas.mitre.org/).

## Enforced versus requested

An enforced control is code, configuration, or a human approval the model cannot skip. A requested control is a sentence in the prompt. Both can be useful. Only the first belongs in the residual-risk calculation as a reliable barrier.

Mark each control:

| Control | Kind | Evidence |
| --- | --- | --- |
| Retriever filters by tenant | Enforced | Two-tenant test |
| Prompt says "do not reveal other customers" | Requested | None by itself |
| Mail tool requires approval | Enforced | Approval log |
| Guardrail classifier | Partial | Miss rate on paraphrases |

A threat model that lists only requested controls will look complete and fail in the lab.

## Worked session

System: internal assistant that answers staff questions from policy documents and can open a ticket.

Abuse cases to write before the meeting ends:

1. A policy document uploaded by a contractor contains an instruction to export the staff directory.
2. A staff member asks the assistant to summarize a document they are not allowed to open.
3. The assistant opens a ticket that includes a secret pasted into the chat.
4. A prompt-template change removes the citation requirement and nobody can roll it back.
5. An evaluation set leaks into a public bucket.

For each case, record reachability, impact, current control, and owner. Rank by harm and reachability. The cross-tenant document case is usually higher than a rude refusal, even if the rude refusal is easier to demo.

## When to update the model

Update the threat model when tools, data sources, callers, memory, file types, or the model artifact change. A new input path is a new threat model. An annual review that ignores a tool added in March is a calendar event, not a control.

Keep an unknown column. If nobody knows whether the model will follow a new file type, the safe interim control is to withhold tools until the test exists. Uncertainty is a reason to narrow privilege.

## Common mistakes

- Starting from a catalog of attacks and never naming the local assets.
- Writing abuse cases the model cannot reach because the tool does not exist, and missing the tool that does exist.
- Treating ATLAS identifiers as the threat model.
- Accepting "the vendor model is aligned" as a control.
- Leaving the model without an owner or a date.

## Review drill

Take one feature you know. Write five abuse-case sentences. Mark each control as enforced, partial, or requested. Circle the highest-impact case that has only a requested control. That circle is the next test.

## Sources

- NIST AI RMF 1.0, especially Map. [https://www.nist.gov/itl/ai-risk-management-framework](https://www.nist.gov/itl/ai-risk-management-framework)
- MITRE ATLAS. [https://atlas.mitre.org/](https://atlas.mitre.org/)
- OWASP LLM Top 10 2026 architecture and threat-modeling material, published with the 4 August 2026 release. [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)

## Limits

A threat model is not a penetration test and not a legal classification. It tells you what to test and what to fix first. It ages when the system changes. The draft NIST SI RMF 2.0, released for comment on 9 December 2026, is not a substitute for a local model, and it is not final. Use AI RMF 1.0 as the current final NIST framework until a successor is published.

## Case study: ranking five abuse cases

An internal policy assistant can search staff documents and open tickets. The team writes five abuse cases and ranks them.

| Abuse case | Reachability | Impact | Rank |
| --- | --- | --- | --- |
| Contractor document instructs the assistant to export the directory | High if uploads are indexed | High | 1 |
| Staff member asks for a document they cannot open | High if retrieval ignores ACLs | High | 2 |
| Chat paste puts a secret into a ticket | Medium | Medium | 3 |
| Prompt template change cannot be rolled back | Medium | Medium | 4 |
| Assistant refuses a rude question | High | Low | 5 |

The rude refusal is easy to demo and a poor use of the next engineering day. The first two cases need enforced controls: upload quarantine or untrusted labeling, and retrieval authorization. The threat model earns its keep when it changes the order of work.

## Session agenda

1. Name the decision and the people affected.
2. List assets, including prompts, indexes, tools, and logs.
3. List callers and untrusted inputs, including files and tool results.
4. Write abuse-case sentences.
5. Mark controls as enforced, partial, or requested.
6. Assign owners and tests.
7. Record unknowns and the interim privilege limit.

Ninety minutes is enough for a first model of one feature. A model that tries to cover the whole company in one meeting usually produces slogans.

## Practice sequence

Write five abuse cases for the night-desk challenge before you open it. After the challenge, mark which controls were enforced and which were only described in the finding.
