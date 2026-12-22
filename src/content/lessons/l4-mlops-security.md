# Securing ML Pipelines and MLOps

After this lesson you will be able to treat a production machine-learning system as a software and data supply chain; specify controls for lineage, training isolation, experiment tracking, registry signing, evaluation gates, deployment configuration, secrets, monitoring, and rollback; and run a release review that produces evidence rather than a verbal assurance. Expert MLOps security is the discipline of making every promotion decision attributable to immutable artifacts, named identities, and a recorded gate result.

A live model is the last object in a long chain. Data were collected or licensed, labeled, filtered, and stored. A training job consumed those bytes inside an environment that held credentials, libraries, and hardware. An experiment tracker recorded metrics. A registry stored weights, tokenizers, prompts, retrieval indexes, and evaluation reports. A deployment pipeline copied a chosen bundle into an inference service. Monitoring watched quality, drift, and abuse. If any link can be altered, substituted, or silently skipped, the live system can change behavior while the application repository looks unchanged.

MLOps makes that chain repeatable: versioned data, automated training, tracked experiments, a registry, continuous evaluation, and controlled promotion. Security asks a sharper operational question. Can an unauthorized person, a compromised job, or a careless change cause the organization to train, register, or serve a system that it did not intend to serve? The answer depends on identities, hashes, signatures, gates, and a rehearsed rollback, and it depends on treating prompts, indexes, and serving roles as part of the release.

```diagram
Data sources -> Lineage and hashes -> Isolated training -> Append-only tracker -> Signed registry bundle -> CI eval gates -> Versioned deployment -> Monitoring and rollback
```

## Treat the pipeline as a supply chain

Software supply-chain practice already names the properties this lesson needs. NIST's Secure Software Development Framework asks producers to prepare the organization, protect software from tampering, produce well-secured releases, and respond to vulnerabilities. SLSA, the Supply-chain Levels for Software Artifacts specification, asks for provenance that records who built an artifact, from which inputs, on which platform, and it raises assurance when that provenance is signed and the build platform is hardened. Those ideas transfer to models with one important expansion: the "build inputs" include datasets, labeling jobs, feature pipelines, base checkpoints, tokenizers, and evaluation suites, not only source code.

A useful mental model is a bill of materials for every production release. The bill lists the dataset snapshot hashes, the training-code revision, the container image digest, the dependency lock, the upstream checkpoint hash, the evaluation report identifier, the system-prompt hash, the retrieval-index version, and the serving-config revision. If a field is missing, the release is incomplete. If a field can be edited after signing, the release is not attributable.

The OWASP GenAI LLM Top 10 for 2026 keeps supply chain and data or model poisoning on the list because public checkpoints, adapters, datasets, and plugins are now ordinary dependencies. A team that pins application libraries and then downloads "the latest" model has secured the smaller half of the problem. Read the current OWASP list at [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/) and the SLSA specification at [https://slsa.dev/spec/v1.2/](https://slsa.dev/spec/v1.2/). Use them as vocabularies. They do not replace a local threat model.

:::note
Provenance answers "what was built, from what, by whom." Authorization answers "who was allowed to promote it." Integrity answers "have the bytes changed since then." A mature pipeline records all three. A hash without a signer, or a signature without a promotion policy, leaves a gap an incident review will find.
:::

## Data lineage is a security control

Lineage records where each dataset came from, who transformed it, which filters ran, and which training or evaluation job consumed it. Without lineage, an incident review cannot answer whether a poisoned table, a leaked customer export, or an unlicensed scrape entered the model. With lineage, a team can quarantine a source, retrain from a known-good snapshot, and show which production versions were affected.

Treat training, fine-tuning, retrieval, and evaluation datasets as assets with owners, classification labels, retention rules, and write paths that are narrower than read paths. A contractor who can overwrite labels can change what the model learns. A notebook that concatenates last week's production logs into the training set can pull personal data, secrets, or attacker-controlled text into the next fine-tune. A retrieval rebuild that silently includes a staging export can put test credentials into answers.

Hash dataset snapshots and store the hash next to the training run. If two jobs claim to have used `support-tickets-v12` and the hashes differ, the name is not a version. Object-storage keys can be overwritten. Spreadsheet exports can be edited after approval. Bind every training and evaluation job to immutable snapshot identifiers, and fail the job if the bytes do not match.

Lineage also covers derived artifacts. Embeddings, feature tables, and vector indexes are datasets with their own integrity story. Record the source snapshot, the embedding model hash, the chunking configuration, and the access labels applied at ingest. An index rebuilt from an unlabeled dump can erase tenant isolation even when the original wiki enforced it.

:::warning
A dataset path is not provenance. Mutable names such as `latest`, `current`, or `prod` describe a pointer. They do not identify the bytes that were trained, indexed, or evaluated. Fail closed when a job cannot prove which snapshot it read.
:::

## Isolate the training environment

Training and fine-tuning jobs are high-value compute. They often hold raw data, cloud credentials, and write access to a registry. Isolate them the way a careful organization isolates a build system.

Run training in a dedicated account or project, separate from the inference service and from ordinary developer laptops. Give the job a short-lived identity that can read the approved dataset snapshot and write to a staging registry prefix. Deny that identity the right to promote models to production, to read unrelated customer stores, and to change gate thresholds. Separate the people who can change training code from the people who can approve a release.

Pin dependencies. A training image that installs unpinned packages can pull a compromised library into a job that already has data access. Prefer signed base images, locked dependency files, and an allowlist of package indexes. Scan images before the job starts. Record the image digest in the experiment metadata so a later investigation can reconstruct the environment.

Network policy matters. A training worker that can reach the public internet can exfiltrate data or download unreviewed weights. A worker that can reach production databases can mix live customer records into an experiment. Default-deny egress, then open only the endpoints the job needs: the snapshot store, the package mirror, the tracker, and the staging registry.

Human access needs the same discipline. Shared notebook credentials, long-lived cloud keys in home directories, and "break glass" roles that never expire turn a laptop compromise into a training-pipeline compromise. Require named identities, short-lived credentials, and an audit log of who started which job against which snapshot.

## Keep experiment tracking honest

Experiment trackers store metrics, hyperparameters, artifacts, and sometimes sample predictions. Teams use those records to decide which run becomes a candidate. If the tracker can be edited after the fact, a weak or unsafe run can be made to look like the winner.

Write metrics from the training-job identity, not from a shared human account. Make historical runs append-only or versioned. Alert when a completed run's metrics, artifact hashes, or dataset identifiers change. Store evaluation outputs, not only a single accuracy number, so a reviewer can see which slices and which security cases failed.

Be careful with logged samples. Trackers often capture prompts, retrieved documents, tool traces, or model outputs for debugging. Those logs can contain secrets and personal data. Apply the same retention, redaction, and access rules you would apply to production application logs. A tracker that is convenient for researchers and open to the whole company is a confidentiality incident waiting for a curious query.

Separate the development tracker view from the release record. Engineers need a place to try ideas. Release decisions need a frozen report tied to the candidate bundle. Copying a promising metric by hand from a chat message into a release ticket breaks the chain of evidence.

## Sign what the registry stores

A model registry is a software supply-chain component. It should answer which artifact this is, who produced it, from which data and code, and whether anyone changed it since signing.

Store more than weights. A complete release candidate includes the model files, tokenizer, configuration, system prompt or policy text, retrieval-index version if the product uses one, evaluation report, dependency lock, and serving-config revision. Sign the bundle, or sign a manifest that lists hashes of each part. Verify the signature at promotion time and again when the inference service loads the artifact.

The OpenSSF Model Signing specification is a practical reference for this pattern. It describes a detached signature over a manifest of file hashes, covering weights, tokenizers, and related artifacts, and it can use Sigstore or conventional keys. See [https://openssf.org/projects/model-signing/](https://openssf.org/projects/model-signing/). The operational rule is independent of any one tool: the serving process must refuse to load an unsigned or mismatched bundle.

Use a dedicated signing identity. Do not let the same credential that uploads an unsigned experiment also mark that experiment as production. Require a second control for promotion: an evaluation gate, a human approval, or both, depending on the system's risk. Record who approved, which gate report they saw, and which bundle hash they approved.

Unsigned downloads from public hubs deserve extra suspicion. Some serialization formats can execute code when a loader opens them. Prefer formats that do not execute code on load. Scan artifacts. Record the upstream source and revision. If you fine-tune a public checkpoint, keep the upstream hash in lineage so you can respond when that checkpoint is later found to be backdoored, poisoned, or license-incompatible.

Adapters, LoRA weights, prompt packs, and "skill" plugins are registry objects too. An unsigned adapter can change behavior while the base-model signature still verifies. Include every behavior-changing sidecar in the signed manifest.

## Put evaluation gates in CI

Continuous integration for models is more than unit tests for Python. A promotion pipeline should refuse to ship a candidate that fails agreed capability, safety, and security checks.

A useful gate has five properties. It runs on the exact artifact that would be deployed, including prompt, tools, filters, and index. It uses a held-out suite that is not the same set the team tuned against all week. It includes abuse and regression cases, not only average quality. It reports misses and false positives for restrictive controls. It fails closed: a missing report, a crashed evaluator, an unsigned result, or a skipped suite blocks promotion.

Keep the gate configuration in version control. If a developer can lower the passing threshold in the same change that introduces a weaker model, the gate is decorative. Review threshold changes separately from model changes. Record the suite version next to the result so a later reviewer can tell whether a green run used last quarter's cases.

Gates will never catch every failure. They catch the failures the organization already knows how to measure. Pair them with staged rollout, monitoring, and a practiced rollback. A vendor model-id change, a prompt edit, an index rebuild, and a tool-schema change are all releases for gating purposes.

```diagram
Candidate bundle -> Verify signature -> Run locked eval suite -> Compare to thresholds -> Human approval if required -> Promote or block
```

## Deployment configuration is part of the model

Many incidents blamed on "the model" are configuration failures. The wrong system prompt was mounted. A debug flag left tool calling enabled. The retrieval index pointed at a staging corpus that contained test secrets. The inference service ran with a cloud role that could read every bucket in the account. The tokenizer revision drifted from the weights.

Version deployment configuration with the model. Promote them together. Diff the live config against the approved config on a schedule and after every change window. Secrets belong in a secret manager, injected at runtime, and kept out of images, prompts, tracker logs, and tickets. Rotate credentials used by training, evaluation, and serving on different schedules and with different scopes.

The serving identity should follow least privilege. An assistant that answers billing questions does not need write access to the model registry. An evaluation job does not need production customer data if a synthetic or minimized set will do. An agent tool identity should be narrower than the human operator's identity. If the model can be induced to call a tool, the tool's authorization check is the control that still holds.

Hosted vendor models add a configuration surface of their own. Pin the model identifier and, where the vendor allows it, the revision. Record the date a vendor change was accepted. A silent upstream update is a release even when your repository did not change. Keep a documented pin-and-rollback procedure, and rehearse it.

## Monitor drift and abuse, then roll back

After release, watch two families of signals.

Quality and drift signals include input distribution shifts, retrieval hit rates, refusal rates, latency, error rates, token spend, and slice metrics for important user groups. A sudden change can mean a data pipeline broke, a prompt was edited, a vendor model moved, or attackers found a new pattern.

Abuse signals include repeated jailbreak-like traffic, spikes in tool denials, unusual download volume from a model or embedding endpoint, canary tokens appearing in outputs, retrieval of documents that should not be visible to the current user, and agent actions that skip a required confirmation. Rate limits and anomaly alerts belong here. So does a path for humans to review samples without dumping raw prompts into an unrestricted chat channel.

Canaries are deliberate tripwires. Place a unique token in a document that a given role must never retrieve, or in a secret store the assistant must never see. If the token appears in logs or answers, the isolation property failed. Rotate canaries. Treat a canary hit as an incident, not as a curiosity.

Rollback must be a designed operation. Keep the previous signed bundle and its configuration. Practice switching traffic back. Confirm that caches, vector indexes, feature stores, and prompt mounts can also revert, because rolling back only the weights can leave a poisoned index or a bad prompt in place. After rollback, verify monitors against the restored version, then write the incident notes while the timeline is still fresh.

```diagram
Alert or failed gate -> Freeze promotion -> Restore previous signed bundle and config -> Revert index or prompt if needed -> Confirm monitors -> Write incident notes
```

## Incident timeline: poisoned nightly retrain

The following timeline is a teaching artifact for a fictional ticket-routing service. Use it as a template for tabletop notes and for real incident write-ups. Times are relative to first detection.

| Time | Event | Evidence to preserve | Decision |
| --- | --- | --- | --- |
| T+0 min | On-call sees password-reset tickets routed to a public queue | Alert payload, router version, model bundle hash | Declare a routing-integrity incident |
| T+8 min | Serving is pinned to Sunday's signed bundle and matching config | Promotion log, previous bundle signature | Freeze further promotions |
| T+20 min | Lineage shows Monday's job read `tickets/latest` after an overwrite | Object-store versions, training-run metadata | Quarantine the Monday snapshot |
| T+35 min | Tracker metrics for the Monday run were written by a shared notebook account | Tracker audit log | Treat metrics as untrusted until rebuilt |
| T+50 min | Canary sensitive tickets confirm the restored model routes them internally | Canary results on the restored bundle | Keep Sunday's bundle in production |
| T+2 h | Snapshot hash control and isolated training identity are filed as fixes | Change tickets, proposed gate cases | Retrain only from a hashed snapshot |
| T+1 d | Regression suite adds the sensitive-ticket canaries as a release gate | Suite diff, first passing run | Close only after a signed retrain passes |

The timeline shows why MLOps security is operational. Detection without a signed previous bundle becomes an outage. A rollback without index and config checks can restore the wrong system. A fix without a new gate case invites the same failure next month.

## Worked example: a support-ticket classifier

A company retrains a ticket-routing model every night. Last month the pipeline read a mutable folder named `tickets/latest`. An intern replaced a CSV during a cleanup. The next morning, password-reset tickets were routed to a public queue. The application code had not changed.

A repaired design snapshots each day's export, hashes it, and records the hash in the training run. The training job runs in an isolated project with read-only access to that snapshot. Metrics land in an append-only tracker under the job identity. The candidate model is signed with its evaluation report. CI refuses promotion if routing accuracy on a frozen regression set drops, or if a canary set of sensitive tickets is classified as public. The serving role can read the signed bundle and write predictions. It cannot write the registry. If Monday's monitors show a routing spike, the on-call engineer restores Sunday's signed bundle and the matching config, then quarantines the bad snapshot.

The lesson is not that interns are untrusted. The lesson is that a mutable name plus a training job with write access to production routing is an integrity failure waiting for an ordinary mistake.

## Worked example: a fine-tuned assistant

A product team fine-tunes a public checkpoint on internal help-center articles. The first attempt logs full conversations, including API keys that customers pasted into chat, into the experiment tracker. A second attempt downloads "the latest" checkpoint at job start, so two runs that share a name contain different upstream weights. A third attempt signs the weight file and leaves the system prompt unsigned, so a later prompt edit ships without a new evaluation.

The corrected pipeline redacts secrets before any log leaves the training environment. It pins the upstream checkpoint by hash, scans the artifact, and records the license. Fine-tuning data comes from an allowlisted corpus with lineage. The release bundle includes the system-prompt hash and the tool schema. CI runs a security regression suite: attempts to elicit hidden instructions, attempts to trigger disallowed tool use, tenant-isolation cases, and a set of benign questions that must still be answered. Promotion requires the signed bundle, a passing gate, and a reviewer who did not author the fine-tune. Production monitoring watches refusal rate, tool-denial rate, and canary leakage. A rollback restores the previous assistant bundle, prompt, and index together.

## Release-review checklist

Use this list as a release review, not as a substitute for a threat model. A "no" on any integrity or authorization item is a stop-ship until the owner records an explicit exception.

- Dataset snapshots are immutable, hashed, classified, and access-controlled.
- Training and evaluation runs record data hashes, code revision, image digest, and dependency lock.
- Training identity cannot promote models or read unrelated production stores.
- Experiment metrics are attributable and resistant to silent edits.
- Tracker logs are redacted and retained under a written policy.
- Registry artifacts are complete bundles, signed, and verified at load time.
- Adapters, prompts, tokenizers, and index versions are inside the signed manifest.
- Public or vendor checkpoints are pinned, scanned, and recorded in lineage.
- CI evaluation gates run on the release artifact and fail closed.
- Gate thresholds and suites are version-controlled and reviewed.
- Deployment config, prompts, tool schemas, and index versions ship with the model.
- Secrets come from a manager and stay out of prompts, images, and tickets.
- Serving and tool identities follow least privilege.
- Vendor model identifiers are pinned, and a rollback pin has been rehearsed.
- Monitors cover quality drift, abuse patterns, spend, and canary leakage.
- Rollback restores model, config, prompt, and dependent indexes, and has been rehearsed.
- The release record names the approver, the gate report, and the residual risks accepted.

## Common mistakes

- **Treating the model file as the whole system.** Prompts, indexes, feature pipelines, adapters, and serving roles can change behavior without a new weight file.
- **Using mutable dataset names as versions.** If `latest` can change under a running job, lineage is fiction.
- **Letting the training job promote its own output.** Separation of duties stops a compromised notebook from becoming a production release.
- **Logging raw prompts into the tracker.** Debug convenience becomes a confidentiality incident.
- **Signing weights and ignoring the tokenizer or prompt.** An unsigned sidecar can change behavior while the signature still verifies.
- **Using the tuning set as the CI gate.** The model will look strong on cases it has already seen, including cases that leaked from evaluation into training.
- **Monitoring only latency and error rate.** Abuse and silent quality drift rarely announce themselves as HTTP 500s.
- **Planning rollback for weights only.** A poisoned retrieval index or a bad prompt can survive a weight rollback.
- **Accepting a vendor safety card as local evidence.** Your prompts, tools, and data change the system under test.
- **Skipping a rehearsal of rollback.** The first time anyone pins the previous bundle should not be during an incident.

Secure MLOps does not make a model wise. It makes the path from data to decision inspectable, attributable, and reversible. The next lesson turns to the measurements those pipelines depend on: evaluation and benchmarking that can tell capability, safety, and security apart.

## Sources

- NIST SP 800-218, Secure Software Development Framework: [https://csrc.nist.gov/pubs/sp/800/218/final](https://csrc.nist.gov/pubs/sp/800/218/final)
- SLSA specification v1.2: [https://slsa.dev/spec/v1.2/](https://slsa.dev/spec/v1.2/)
- OpenSSF Model Signing: [https://openssf.org/projects/model-signing/](https://openssf.org/projects/model-signing/)
- OWASP GenAI LLM Top 10 2026: [https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/)
- NIST AI 100-2e2025, Adversarial Machine Learning taxonomy: [https://csrc.nist.gov/pubs/ai/100/2/e2025/final](https://csrc.nist.gov/pubs/ai/100/2/e2025/final)
