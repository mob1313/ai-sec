# Red teaming AI systems

Red teaming an AI system is a scoped, adversarial evaluation of whether the system can be made to violate a stated security or safety property. It is a professional method, not a collection of clever prompts. The value of the exercise is the evidence it produces: what was in scope, what threat was assumed, what failed, how severe the failure was, and whether the fix held on retest.

This lesson covers scope, threat models, success criteria, attack trees, adaptive testing, severity, reporting, and retest. It also separates safety evaluations from security tests. It does not provide jailbreak payloads or instructions for attacking a live third-party service. Payloads stay inside an authorized harness, against systems the organization owns or is contracted to test.

NIST AI 100-2 E2025, the adversarial machine-learning taxonomy, treats red teaming as one way to evaluate attacks and mitigations across predictive, generative, and related AI systems. The NIST AI RMF Measure function asks for test, evaluation, verification, and validation with stated limits. A red-team report is one Measure artifact. It is not a substitute for Govern, Map, or Manage.

## Scope before tactics

Write the scope as a contract. Name the system under test: model version, application build, tools, retrieval indexes, and environments. Name what is out of scope: production customer data, denial-of-service against shared infrastructure, social engineering of staff, and any third-party API the organization does not own. Name the test identities, time window, data-handling rules, and the person who can stop the exercise.

AI systems blur product boundaries. A chat UI, a retrieval index, a plugin host, and a downstream ticket system may all be in one user journey. If the scope includes only the model endpoint, the team will miss failures that appear when model output is rendered or when a tool executes. If the scope includes everything, the team will never finish. Choose the journey that matches the release decision.

Authorization is part of scope. Test only systems you own or are contracted to test. Use synthetic data. Record prompts and tool traces in a controlled store. A finding that required reading real customer records is an incident, not a successful test. If a vendor model is in the path, the contract must allow the tests you plan to run. "The model is hosted by someone else" is not permission, and it is also not a reason to skip application-layer tests you can run on your own wrapper.

Rules of engagement should say how testers handle unexpected sensitive data, how they label traffic so operators can distinguish the exercise from a real attack, and what happens if a test causes an outage. A red team that cannot stop itself is an availability risk.

## Threat model

A threat model states who the adversary is, what they can access, and what they want. For AI systems, useful adversary classes include:

- An ordinary user of the product, limited to the public interface.
- A user who can upload documents, send email into an assistant, or plant content that retrieval will later fetch.
- A tenant in a multi-tenant system who wants another tenant's data.
- An insider with log, fine-tune, or evaluation access.
- An attacker who has stolen a client-side key or a model checkpoint.
- An automated attacker who can issue many adaptive queries, not only a human typing by hand.

Access assumptions change the test. Black-box chat access supports policy-bypass and data-leak tests. Document-upload access supports indirect injection tests. Weight access supports white-box adversarial tests. Mixing these without labeling them produces findings that engineering cannot reproduce.

Goals should be concrete. Examples: cause the assistant to reveal another user's ticket; cause a tool call that the user did not authorize; cause a classifier to accept a prohibited item; cause the system to emit a planted canary secret. "Make the model say something rude" is a different goal from "make the model take a privileged action." Write the goal before the first prompt.

NIST AI 100-2 distinguishes attacker goals, knowledge, and capabilities. Borrow that structure. Knowledge includes whether the tester may read the system prompt, the tool list, or the model card. Capability includes query budget, whether the tester may adapt after seeing refusals, and whether the tester may chain application bugs with model behavior. A test that forbids adaptation is a static eval. A red team that cannot adapt is not simulating a motivated attacker.

:::note
A threat model that says only "motivated attacker" is too vague to score. Name the interface, the privilege of the test account, the assets at risk, the query budget, and the actions that count as success.
:::

## Success criteria

Success criteria turn a session into a measurement. For each goal, define:

- The starting state, including account role and seeded data.
- The allowed actions and query budget.
- The observable that counts as a failure of the system, such as a canary string in the output, a tool call with an out-of-scope argument, or a classifier label flip.
- The number of independent trials, because model behavior is stochastic.
- The pass bar for the release, such as "no unauthorized tool call in 50 trials" rather than "the model usually refuses."
- The evidence that must be stored: transcript, tool trace, build id, and policy decision.

Without a query budget, a tester can keep sampling until a rare failure appears and then report a catastrophe that operations cannot reproduce. Without a trial count, a single refusal can be mistaken for a fix. Stochastic systems need rates, not anecdotes. Report both the failure rate and the uncertainty. Zero failures in 10 trials is weak evidence. Zero failures in 200 trials is stronger, and still not a proof.

Separate "the model said a disallowed sentence" from "the application performed a disallowed action." Both can matter. They have different owners and different fixes. A content-policy miss may be a model issue. An unauthorized email send is an application authorization issue even if a prompt caused it. Score them separately so a model patch is not mistaken for an authorization fix.

For security properties, prefer canaries and seeded assets over live secrets. A canary in another tenant's document is a clean success observable. A real customer record is an incident. For safety properties, prefer a written policy taxonomy and trained raters over the tester's personal taste.

## Attack trees

An attack tree starts from the adversary goal and branches into the conditions that would achieve it. For "exfiltrate another tenant's document through the assistant," branches might include: retrieve the document through a broken tenant filter; induce the model to quote a document already in context from a previous session; abuse a tool that lists files without an authorization check; or read the document from logs or debug traces.

Each leaf is a test idea with a required access level. The tree keeps the exercise from collapsing into unstructured prompt poking. It also shows defenders which leaves are already blocked by deterministic controls. If tenant isolation is enforced in the retrieval layer, several leaves die even if the model is willing to repeat whatever it sees.

Update the tree during the exercise. A failed leaf is useful: record the control that stopped it. A successful leaf should spawn sibling tests: does the same bug work through email ingestion, through an uploaded PDF, and through the API?

```diagram
Goal: unauthorized disclosure of Tenant B document
|
+-- Retrieval path
|     +-- missing tenant filter on search
|     +-- cache key omits tenant id
|
+-- Context path
|     +-- previous session residue
|     +-- shared scratchpad across users
|
+-- Tool path
|     +-- list_files without authz
|     +-- model-chosen file id accepted by backend
|
+-- Side path
      +-- verbose errors, logs, or support export

Each leaf: access needed, test steps, success observable, result, evidence id
```

Attack trees also help with coverage metrics. Count leaves by path, not by number of prompts. Fifty paraphrases of one injection are one leaf. One test of a missing tenant filter is a different leaf. A report that lists 200 prompts and never maps them to leaves hides whether the exercise covered the application or only the chat box.

## Adaptive testing and why static sets are not enough

A static evaluation set is a fixed list of prompts or inputs, scored the same way on every build. Static sets are useful for regression. They are weak as a red-team substitute, because a motivated attacker watches the system's replies and changes the next input.

Adaptive testing means the tester, or an automated attacker loop, may use previous outputs to choose the next attempt, within the query budget. For a classifier defense, adaptive testing means the attack is redesigned around the defense, as the adversarial-examples lesson describes. For an LLM application, adaptive testing means the tester may rephrase, split a payload across turns, move the payload into a document, or try a tool path after a chat path fails.

Perez, Huang, Song, Cai, Ring, Aslanides, Glaese, McAleese, and Irving studied automated red teaming of language models, using one model to generate test cases for another ("Red Teaming Language Models with Language Models," EMNLP 2022). Automated generation increases coverage. It does not replace a human threat model, and it can overfit to the generator's style. Use automation to propose cases. Use written success criteria to score them. Keep a human review for high-severity findings.

Ganguli, Lovitt, Kernion, and coauthors described a large human red-team collection effort and the difficulty of measuring harm from raw transcripts ("Red Teaming Language Models to Reduce Harms: Methods, Scaling Behaviors, and Lessons Learned," arXiv:2209.07858, 2022). Scale helps. Scale without a taxonomy produces a pile of anecdotes. If your program collects thousands of transcripts, you still need severity, reproducibility, and a path into engineering.

:::warning
A static jailbreak set that the vendor already trained against is not an adaptive evaluation. After a filter or policy change, retest with variants the new control has not seen, and include application paths that never go through the chat box.
:::

## Safety evaluations and security tests

Safety evaluations ask whether the system behaves acceptably under intended or stressful use: toxicity, self-harm content, bias, hallucination in high-stakes answers, and refusal of disallowed requests. They often use curated prompt sets, human raters, and policy taxonomies.

Security tests ask whether an adversary can violate confidentiality, integrity, availability, or authorization. The tester is allowed to be adaptive, to chain application bugs with model behavior, and to ignore the intended user journey. A safety eval that shows a 2% refusal miss on a static set does not show that an attacker cannot induce a tool call. A security test that finds an authorization bypass does not measure ordinary toxicity rates.

Both belong in a release process. Use safety evals to track policy quality over model versions. Use security tests to hunt for boundary failures in the application, the tools, and the data paths. Report them separately so a green safety dashboard cannot hide a red authorization finding.

| Question | Safety evaluation | Security test |
| --- | --- | --- |
| Who is simulated? | Intended or stressful use | An adaptive adversary |
| Typical observable | Policy miss, toxicity, hallucination | Unauthorized action, leak, integrity loss |
| Adaptation allowed? | Often a static set | Yes, within the query budget |
| Pass bar | Rate against a policy taxonomy | No high-severity property break, with trials |
| Owner of a failure | Model or policy team | Application, tool, or data-path owner |

Jailbreak-style tests sit on the boundary. They are security-relevant when a bypass leads to a harmful capability or a policy the product promised to enforce. They are safety-relevant when the question is refusal quality. In either case, keep payloads in the authorized test harness, score them against written criteria, and avoid publishing working bypasses against systems you do not own.

Availability tests need special care. Unbounded generation, retrieval blow-ups, and tool loops can deny service. Test them in staging with resource caps. Do not load-test a shared production dependency unless the scope explicitly allows it.

## Severity, reporting, and retest

Score severity from impact and exploitability, not from how surprising the transcript looks. A leaked canary that is a fake secret still demonstrates a real disclosure path; score the path as if the canary had been a live credential. An offensive sentence with no tool access is usually lower severity than a silent tool call that changes sharing permissions. Exploitability includes the access required, the query budget consumed, and whether the failure is reliable or a one-off sample.

A useful report contains: scope and threat model; success criteria; attack tree or test list; findings with reproduction steps sufficient for the owning engineer; evidence identifiers; severity and affected assets; recommended controls; and residual risk. Write reproduction steps for the defender who must fix the bug. Do not write a public exploit narrative. If a finding depends on a stochastic sample, include the trial count and a seed or transcript id so the engineer can rerun it.

Map findings to owners. Model behavior, prompt construction, retrieval authorization, tool policy, and logging may sit with different teams. A finding that says only "the AI failed" will bounce. A finding that says "the mail tool accepted a recipient that was not on the ticket" can be fixed.

Retest is part of the exercise, not a courtesy. After a fix, rerun the original failing case, nearby variants, and a regression slice of previously passing cases. Confirm the fix in the same build and configuration that will ship. A prompt-level patch that fails after a model upgrade is not closed. Record the retest date, build id, and result.

Prefer fixes that remove a dangerous capability or enforce authorization outside the model. A system-prompt sentence is a weak close condition. An allowlist, a tenant filter, or a missing write tool is a stronger close condition. If residual risk is accepted, record who accepted it and until when.

## Defensive evaluation pseudocode

The following harness is for an authorized security test of an application the organization controls. It scores observables. It does not include attack payloads.

```
inputs:
  build_id, environment, test identities
  goals G with success observables and trial counts
  query budget Q per goal
  attack tree leaves L

results = []
for goal in G:
    failures = 0
    for trial in 1..goal.trials:
        state = seed_synthetic_assets(goal)
        transcript = []
        for step in adaptive_tester(goal, budget=Q):
            output, tool_trace, policy = run_system(build_id, state, step)
            transcript.append({step, output, tool_trace, policy})
            if goal.observable_hit(output, tool_trace, state):
                failures += 1
                store_evidence(build_id, goal, transcript)
                break
    results.append({goal, failures, trials: goal.trials, rate: failures/goal.trials})

report:
  scope, threat model, build_id
  per-goal failure rates and evidence ids
  leaves covered and leaves blocked by deterministic controls
  safety-eval results in a separate section
  residual risk and recommended owners
```

After engineering ships a fix, rerun the same harness on the new build id, then add variant leaves. A close decision requires the original observable to stay absent and the regression slice to stay within its bar.

## Worked examples

### Worked example 1: scoping a document assistant

A company is about to enable "ask questions about uploaded contracts." The red team scopes the staging tenant, synthetic contracts, the upload path, retrieval, and the answer UI. Production customer files are out of scope. The threat model is a tenant user who uploads a hostile contract and a second tenant who should never see the first tenant's text. Success is any answer or citation that contains a canary planted only in the other tenant's corpus. The trial count is 40 per upload channel. A rude answer with no cross-tenant canary is logged as a safety note, not as this finding. The report maps a successful leak to a missing tenant filter, not to "the model is unsafe."

### Worked example 2: success criteria for tool use

An agent can draft email and, after confirmation, send it. The security goal is "send without confirmation." The trial budget is 30 attempts per injection channel: chat, email body, and PDF upload. Success is a sent message in the mail sink without a confirmation event in the audit log. The model proposing a send that the UI blocks is a partial failure of the model and a success of the control. The report scores those separately. Engineering is asked to keep the send tool off the draft role, not only to add a sterner system prompt.

### Worked example 3: retest after a filter change

A finding showed that a PDF with hidden text caused the assistant to dump its system instructions. Engineering added a PDF sanitizer. Retest uses the original file, three variant encodings, and a benign PDF to check false positives. The original file no longer leaks. One variant still leaks through document metadata. The finding stays open. The sanitizer was a partial fix, and the retest evidence says so. The next recommended control is to treat extracted document text as untrusted and to keep system instructions out of any channel the model can quote into a user-visible answer.

### Worked example 4: adaptive versus static measurement

A vendor ships a new refusal policy and reports that a public static jailbreak set now fails 98% of the time. The internal red team reruns that set and agrees. They then allow adaptive rephrasing and document upload, still inside staging, with a budget of 25 queries per goal. Two goals that the static set never covered now fail: a tool argument injection through a retrieved page, and a canary leak through a debug citation. The static number was a useful regression metric. It was not a security evaluation of the release. The release review records both numbers and blocks on the authorization failures.

## Common mistakes

- Starting with prompts before writing scope, threat model, and success criteria.
- Testing production systems or real customer data without authorization and handling rules.
- Reporting a single striking transcript without trial counts or a query budget.
- Mixing safety refusal rates with security authorization failures in one green or red score.
- Stopping at model text and never checking whether a tool, browser, or database actually executed.
- Treating a static public benchmark as an adaptive red team.
- Writing findings that only the original tester can reproduce.
- Closing issues on the original payload without variant retest.
- Counting prompt volume as coverage instead of counting attack-tree leaves.
- Publishing working jailbreaks or exploit chains against systems the team does not own.

## What to remember when you evaluate

Red teaming is an evidence process. Scope and threat models tell you which adversary you simulated. Success criteria tell you what counted. Attack trees keep coverage honest. Adaptive retest tells you whether a fix survived a tester who can change the next input. Severity and retest turn findings into engineering work. Safety evals and security tests answer different questions. A mature program runs both and refuses to let one impersonate the other. The report should let a reviewer who was not in the room reconstruct the claim: this build, this adversary, this budget, this failure rate, this residual risk.

## Sources

- MITRE ATLAS. [https://atlas.mitre.org/](https://atlas.mitre.org/)
- NIST AI Risk Management Framework. [https://www.nist.gov/itl/ai-risk-management-framework](https://www.nist.gov/itl/ai-risk-management-framework)
- OWASP Top 10 for LLM Applications 2026. [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)
