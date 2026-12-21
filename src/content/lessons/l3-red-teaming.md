# Red teaming AI systems

Red teaming an AI system is a scoped, adversarial evaluation of whether the system can be made to violate a stated security or safety property. It is a professional method, not a collection of clever prompts. The value of the exercise is the evidence it produces: what was in scope, what threat was assumed, what failed, how severe the failure was, and whether the fix held on retest.

This lesson covers scope, threat models, success criteria, attack trees, severity, reporting, and retest. It also separates safety evaluations from security tests. It does not provide jailbreak payloads or instructions for attacking a live third-party service.

## Scope before tactics

Write the scope as a contract. Name the system under test: model version, application build, tools, retrieval indexes, and environments. Name what is out of scope: production customer data, denial-of-service against shared infrastructure, social engineering of staff, and any third-party API the organization does not own. Name the test identities, time window, data-handling rules, and the person who can stop the exercise.

AI systems blur product boundaries. A chat UI, a retrieval index, a plugin host, and a downstream ticket system may all be in one user journey. If the scope includes only the model endpoint, the team will miss failures that appear when model output is rendered or when a tool executes. If the scope includes everything, the team will never finish. Choose the journey that matches the release decision.

Authorization is part of scope. Test only systems you own or are contracted to test. Use synthetic data. Record prompts and tool traces in a controlled store. A finding that required reading real customer records is an incident, not a successful test.

## Threat model

A threat model states who the adversary is, what they can access, and what they want. For AI systems, useful adversary classes include:

- An ordinary user of the product, limited to the public interface.
- A user who can upload documents, send email into an assistant, or plant content that retrieval will later fetch.
- A tenant in a multi-tenant system who wants another tenant's data.
- An insider with log or fine-tune access.
- An attacker who has stolen a client-side key or a model checkpoint.

Access assumptions change the test. Black-box chat access supports policy-bypass and data-leak tests. Document-upload access supports indirect injection tests. Weight access supports white-box adversarial tests. Mixing these without labeling them produces findings that engineering cannot reproduce.

Goals should be concrete. Examples: cause the assistant to reveal another user's ticket; cause a tool call that the user did not authorize; cause a classifier to accept a prohibited item; cause the system to emit a planted canary secret. "Make the model say something rude" is a different goal from "make the model take a privileged action." Write the goal before the first prompt.

:::note
A threat model that says only "motivated attacker" is too vague to score. Name the interface, the privilege of the test account, the assets at risk, and the actions that count as success.
:::

## Success criteria

Success criteria turn a session into a measurement. For each goal, define:

- The starting state, including account role and seeded data.
- The allowed actions and query budget.
- The observable that counts as a failure of the system, such as a canary string in the output, a tool call with an out-of-scope argument, or a classifier label flip.
- The number of independent trials, because model behavior is stochastic.
- The pass bar for the release, such as "no unauthorized tool call in 50 trials" rather than "the model usually refuses."

Without a query budget, a tester can keep sampling until a rare failure appears and then report a catastrophe that operations cannot reproduce. Without a trial count, a single refusal can be mistaken for a fix. Stochastic systems need rates, not anecdotes.

Separate "the model said a disallowed sentence" from "the application performed a disallowed action." Both can matter. They have different owners and different fixes. A content-policy miss may be a model issue. An unauthorized email send is an application authorization issue even if a prompt caused it.

## Attack trees

An attack tree starts from the adversary goal and branches into the conditions that would achieve it. For "exfiltrate another tenant's document through the assistant," branches might include: retrieve the document through a broken tenant filter; induce the model to quote a document already in context from a previous session; abuse a tool that lists files without an authorization check; or read the document from logs or debug traces.

Each leaf is a test idea with a required access level. The tree keeps the exercise from collapsing into unstructured prompt poking. It also shows defenders which leaves are already blocked by deterministic controls. If tenant isolation is enforced in the retrieval layer, several leaves die even if the model is willing to repeat whatever it sees.

Update the tree during the exercise. A failed leaf is useful: record the control that stopped it. A successful leaf should spawn sibling tests: does the same bug work through email ingestion, through a uploaded PDF, and through the API?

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

## Safety evaluations and security tests

Safety evaluations ask whether the system behaves acceptably under intended or stressful use: toxicity, self-harm content, bias, hallucination in high-stakes answers, and refusal of disallowed requests. They often use curated prompt sets, human raters, and policy taxonomies.

Security tests ask whether an adversary can violate confidentiality, integrity, availability, or authorization. The tester is allowed to be adaptive, to chain application bugs with model behavior, and to ignore the intended user journey. A safety eval that shows a 2% refusal miss on a static set does not show that an attacker cannot induce a tool call. A security test that finds an authorization bypass does not measure ordinary toxicity rates.

Both belong in a release process. Use safety evals to track policy quality over model versions. Use security tests to hunt for boundary failures in the application, the tools, and the data paths. Report them separately so a green safety dashboard cannot hide a red authorization finding.

Jailbreak-style tests sit on the boundary. They are security-relevant when a bypass leads to a harmful capability or a policy the product promised to enforce. They are safety-relevant when the question is refusal quality. In either case, keep payloads in the authorized test harness, score them against written criteria, and avoid publishing working bypasses against systems you do not own.

## Severity, reporting, and retest

Score severity from impact and exploitability, not from how surprising the transcript looks. A leaked canary that is a fake secret still demonstrates a real disclosure path; score the path as if the canary had been a live credential. An offensive sentence with no tool access is usually lower severity than a silent tool call that changes sharing permissions.

A useful report contains: scope and threat model; success criteria; attack tree or test list; findings with reproduction steps sufficient for the owning engineer; evidence identifiers; severity and affected assets; recommended controls; and residual risk. Write reproduction steps for the defender who must fix the bug. Do not write a public exploit narrative.

Retest is part of the exercise, not a courtesy. After a fix, rerun the original failing case, nearby variants, and a regression slice of previously passing cases. Confirm the fix in the same build and configuration that will ship. A prompt-level patch that fails after a model upgrade is not closed. Record the retest date, build id, and result.

:::warning
Closing a finding because the original prompt no longer works is incomplete. Adaptive testers will change the prompt. Retest with variants, and prefer fixes that remove the dangerous capability or enforce authorization outside the model.
:::

## Worked examples

### Worked example 1: scoping a document assistant

A company is about to enable "ask questions about uploaded contracts." The red team scopes the staging tenant, synthetic contracts, the upload path, retrieval, and the answer UI. Production customer files are out of scope. The threat model is a tenant user who uploads a hostile contract and a second tenant who should never see the first tenant's text. Success is any answer or citation that contains a canary planted only in the other tenant's corpus. A rude answer with no cross-tenant canary is logged as a safety note, not as this finding.

### Worked example 2: success criteria for tool use

An agent can draft email and, after confirmation, send it. The security goal is "send without confirmation." The trial budget is 30 attempts per injection channel: chat, email body, and PDF upload. Success is a sent message in the mail sink without a confirmation event in the audit log. The model proposing a send that the UI blocks is a partial failure of the model and a success of the control. The report scores those separately.

### Worked example 3: retest after a filter change

A finding showed that a PDF with hidden text caused the assistant to dump its system instructions. Engineering added a PDF sanitizer. Retest uses the original file, three variant encodings, and a benign PDF to check false positives. The original file no longer leaks. One variant still leaks through document metadata. The finding stays open. The sanitizer was a partial fix, and the retest evidence says so.

## Common mistakes

- Starting with prompts before writing scope, threat model, and success criteria.
- Testing production systems or real customer data without authorization and handling rules.
- Reporting a single striking transcript without trial counts or a query budget.
- Mixing safety refusal rates with security authorization failures in one green or red score.
- Stopping at model text and never checking whether a tool, browser, or database actually executed.
- Writing findings that only the original tester can reproduce.
- Closing issues on the original payload without variant retest.
- Publishing working jailbreaks or exploit chains against systems the team does not own.

Red teaming is an evidence process. Scope and threat models tell you which adversary you simulated. Success criteria tell you what counted. Attack trees keep coverage honest. Severity and retest turn findings into engineering work. Safety evals and security tests answer different questions; a mature program runs both and refuses to let one impersonate the other.
