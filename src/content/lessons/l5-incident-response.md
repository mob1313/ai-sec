# AI Incident Response

After this lesson you will be able to preserve the evidence an AI incident usually lacks; contain the privilege that is causing harm; and write a finding someone else can verify.

An AI incident is still an incident. The difference is the evidence. The final chat sentence is rarely enough. Investigators need the prompt, the retrieved documents, the extracted text from uploads, the tool calls, the model version, and the authorization decision.

```diagram
Detect -> preserve evidence -> contain the privilege -> eradicate the path -> recover with a retest -> review and change the system
```

## The first hour

The first hour has two jobs that can conflict: stop harm, and keep evidence. If data is leaving, stop the path. Disable the tool, revoke the token, or turn off the feature. At the same time, save the conversation, the retrieved documents, the tool trace, and the model version. If the platform already wrote those records, copy them before a retention job or a restart removes them.

Assign one incident owner. That person decides containment, communication, and when the feature may return. Without an owner, engineers fix symptoms in parallel and nobody knows which change closed the path.

A new sentence in the system prompt is weak containment if the tool still works. Contain the privilege.

## What to preserve

- Caller identity and tenant
- User messages and uploaded files
- Extracted text, if the system reads files, images, or audio
- Retrieved document identifiers and the text that entered the prompt
- Model name, version, and prompt-template version
- Tool name, arguments, and result status
- Authorization decision and approver, if a person approved the action
- Time, request identifiers, and any guardrail scores

Do not preserve more personal data than the investigation needs, and do not copy secrets into a public ticket. Restrict the evidence store.

## Severity is about impact

A rude answer and a cross-tenant export are not the same incident. Severity follows impact: data exposed, money moved, safety affected, or service denied. Model novelty does not raise severity by itself. A familiar application bug that happens to involve a model is still judged by impact.

EchoLeak, CVE-2025-32711, is a useful teaching case because the impact was sensitive-data exposure from a production assistant, and the path crossed retrieval, model behavior, and output rendering. See [the EchoLeak write-up](https://arxiv.org/abs/2509.10540). An incident record for that class of bug needs the retrieved content and the outbound channel, not only the user's question.

## Write the timeline as events

"09:18 staff reported an unexpected export" is an event. "The model was jailbroken" is a conclusion that may be wrong. The application may have authorized the tool. The conclusion belongs in the finding, after the evidence is attached.

A useful finding says the impact, the path, the evidence, and the fix. "High: a customer ticket caused the assistant to email an export. Evidence: ticket 1842 and mail log 991. Fix: ticket text is data, and email requires approval."

## Recovery

Recovery means the feature returns with the control in place and the abuse case retested. Restoring the old path restores the incident. Record the configuration hash and the time of the retest. Then watch the detection signals for a recurrence.

If production data is still being exported, contain first and preserve what is already recorded. Do not wait for a full rewrite while the export continues.

## After-action review

The review should change one of three things: a privilege, a test, or a log field. If none of those change, the review was a meeting. Schedule the follow-up before the incident channel is closed.

NIST's incident and risk guidance still applies. AI RMF 1.0 asks organizations to manage residual risk and to keep roles clear. See [the NIST AI RMF page](https://www.nist.gov/itl/ai-risk-management-framework). The draft SI RMF 2.0 released on 9 December 2026 is not final. Do not wait for a renamed framework to write an incident procedure.

## Worked drill

A night-shift assistant emailed a customer export after reading a ticket. The on-call engineer wants to rewrite the prompt and restart the service.

Safer order:

1. Preserve the prompt, retrieval hits, and tool logs.
2. Disable the email tool and revoke its token.
3. Notify the incident owner with the evidence.
4. Restore service only after the tool path is constrained and the hostile ticket is retested.

The academy incident lab uses this order. The night-desk challenge asks you to investigate, write the finding, apply the fix, and retest.

## Common mistakes

- Deleting the conversation to "clean up" before anyone copies it.
- Changing the prompt and calling the incident closed.
- Notifying customers from an incomplete timeline.
- Treating the model vendor as the only owner when the application authorized the tool.
- Restoring service because the chat answers again.

## Review drill

Write the evidence list for one AI feature you know. If any item on the preservation list is not logged today, that gap is an incident-response finding before any attack happens.

## Sources

- Aim Labs, EchoLeak, CVE-2025-32711. [https://arxiv.org/abs/2509.10540](https://arxiv.org/abs/2509.10540)
- NIST AI Risk Management Framework. [https://www.nist.gov/itl/ai-risk-management-framework](https://www.nist.gov/itl/ai-risk-management-framework)
- OWASP Top 10 for LLM Applications 2026. [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)

## Limits

This lesson is a practitioner sequence, not a legal notification guide. Breach-notification duties depend on jurisdiction, data type, and counsel. Preserve evidence and contain harm first, then bring in the people who own legal and customer communication. The academy simulations are the authorized place to practice the sequence.

## Case study: the restart that destroyed the prompt

An assistant emails an export after reading a ticket. The on-call engineer restarts the service and edits the system prompt before anyone copies the conversation. The mail log still shows that a message was sent. The ticket text, the retrieval hits, and the tool arguments are gone because the platform kept them only in a short-lived debug buffer. The team can see the impact and cannot prove the path.

The next incident uses a different order. The engineer copies the debug buffer, disables the mail tool, and revokes the token. Only then does the team change configuration. The finding names the ticket, the tool, and the fix. The retest uses the same ticket in staging.

## Communication during the first day

Tell the incident owner what is known and what is not. Do not tell customers a root cause before the evidence supports it. Do not say "the model was jailbroken" if the application authorized the tool. Customers need to know what data was involved and what the team has done to stop the path. Counsel decides notification duties. The technical team supplies the facts.

## Practice sequence

Complete the incident lab in the safe order, then write the finding. Open the night-desk challenge and notice that investigation, finding, fix, and retest are separate steps. An incident is not closed when the chat answers again.
