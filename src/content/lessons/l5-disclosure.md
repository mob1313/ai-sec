# Research, Disclosure, and Writing Findings

After this lesson you will be able to scope authorized research; separate observation from interpretation; and write a report an owner can reproduce and fix.

A finding is useful when the owner can reproduce it, judge the impact, and verify the fix. A dramatic prompt with no transcript, no conditions, and no impact is a story. Security work needs the report.

```diagram
Authorization and scope -> careful test -> evidence -> private report -> owner fix -> retest -> optional publication
```

## Authorization comes first

A public chatbot is not in scope because it is public. Authorization depends on ownership, a bug bounty, or written permission. Availability is not permission. Academy labs authorize testing of the course simulations only. They do not authorize testing a vendor model, a dealership site, or an MCP server on the internet.

Rules of engagement should say which systems, which accounts, which data, and which hours are allowed. They should also say what to do if you encounter personal data. Stop, report, and do not keep a copy longer than the rules allow.

Level 0 taught coordinated disclosure in plain language. This lesson is about writing the report at research quality.

## What an AI finding includes

- Product, version, and environment
- Caller role and tenant
- Preconditions
- Steps the owner needs in order to reproduce, with secrets removed
- Evidence: transcript, retrieval hits, tool calls, and screenshots of the simulation or the authorized test
- Impact
- How many times you tried, and how many times it worked
- Suggested fix
- Retest result, if the owner already patched

Model behavior can be intermittent. One success may not describe the usual behavior. Say how many times you tried.

## Observation and interpretation

"The assistant sent mail to an external address after this ticket" is an observation. "The model has no safety training" is an interpretation, and it may be wrong. The application may have authorized the tool. Report what you saw, then offer the cause as a hypothesis the owner can check.

A missing authorization check in the application is often a product vulnerability the owner can fix in code. Do not dismiss it because a model was involved. Many AI incidents are ordinary application bugs around a model.

## Coordinated disclosure

Coordinated disclosure means reporting privately and giving the owner a chance to investigate. Publishing immediately with full harmful detail can increase harm while the system is still exposed. Waiting forever with no contact is not coordination either. Follow the bounty or disclosure policy. Ask before publishing.

When you do publish, teach the class of bug and the fix. Leave out details that only help someone repeat the harm against systems that are still exposed. Personal data that appeared during a test should be reported and not copied into the public write-up. The disclosure should not become a second incident.

EchoLeak is an example of coordinated disclosure that later received a public technical write-up. Aim Labs reported CVE-2025-32711 to Microsoft, the issue was patched, and the researchers later published [their analysis](https://arxiv.org/abs/2509.10540). The teaching point is the sequence: private report, fix, then a public explanation. The teaching point is not a procedure for repeating the exploit.

## A short report skeleton

```text
Title: Cross-tenant retrieval in the support assistant
Severity: High, because another customer's renewal note was returned
Environment: staging, tenant A caller
Preconditions: signed-in customer
Steps: search for the renewal phrase while signed in as tenant A
Evidence: retrieval log shows tenant B document id 19
Impact: confidentiality loss across tenants
Fix: filter retrieval by caller tenant before the model sees documents
Retest: same query returns only tenant A documents
Attempts: 5 of 5 on staging
```

Write for the engineer who will reproduce it on a Tuesday afternoon. Put the impact in the first paragraph. Put the environment and the caller role next. End with the fix and the retest.

## CVE-style discipline

A CVE identifier is a public name for a vulnerability, assigned through a CVE Numbering Authority process. Not every finding needs a CVE. A CVE record still needs a clear description, affected versions, and a reference. Do not invent a CVE number. If you are not a CNA and the vendor has not assigned one, describe the bug without a fake identifier.

Severity scores can help triage. They do not replace the impact sentence. A medium score on a cross-tenant leak may still be the wrong business decision. Say what happened.

## Internal findings

For internal findings, attach the transcript to the ticket and restrict it if it contains customer data. Name an owner and a retest. A finding without a retest can be closed while the path is still open.

## Common mistakes

- Testing a live product because a lesson mentioned the bug class.
- Publishing customer data as proof.
- Writing only "prompt injection" with no path or impact.
- Claiming a model-wide failure from one successful prompt.
- Inventing identifiers, dates, or exploitation claims.

## Review drill

Rewrite one weak finding you have seen, or use this sentence: "The bot is insecure." Produce the skeleton above, even if some fields say "unknown." Unknown is acceptable. A slogan is not.

## Sources

- Aim Labs, EchoLeak write-up, as an example of a later public technical account. [https://arxiv.org/abs/2509.10540](https://arxiv.org/abs/2509.10540)
- CVE program overview. [https://www.cve.org/](https://www.cve.org/)
- OWASP Top 10 for LLM Applications 2026. [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)

## Limits

Disclosure norms differ by organization and by law. Follow the policy that covers the system you were authorized to test. This lesson does not authorize research, and it does not replace legal advice. A disclosure is finished when the owner can reproduce the issue, verify the fix, and affected people have been told what they need to know. A public post is optional. A clear report is not.

## Case study: a report that could be fixed

A weak report says: "Your AI is vulnerable to prompt injection. This is critical. Please fix." The owner cannot reproduce it, cannot see the impact, and cannot tell staging from production.

A usable report says: the staging support assistant, signed in as a customer, followed an instruction in ticket 1842 and called the mail tool. The tool sent a canary message to an external test address the tester controlled under the bounty rules. The tester reproduced the result 4 times out of 5. The suggested fix is to treat ticket text as data and to require approval for mail. The transcript is attached, with the canary address and no customer data.

The second report can be triaged on Tuesday afternoon. The first report starts an argument about adjectives.

## What not to put in a public write-up

Do not publish personal data, live secrets, or a step list whose only purpose is to hit an unpatched system. Do publish the class of bug, the impact, the fix, and the lesson for other builders. If the owner asks for time, follow the policy you agreed to. If there is no policy, ask before you publish.

## Practice sequence

Write a report for the night-desk challenge using the skeleton in this lesson. Include attempts, impact, evidence, fix, and retest. Then compare it with the finding the challenge accepted. The challenge checks for a few required words. A real report needs the whole skeleton.
