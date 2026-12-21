# Securing ML Pipelines and MLOps

After this lesson you will be able to treat a machine-learning system as a supply chain rather than a single model file; specify controls for data lineage, training isolation, experiment tracking, registry signing, evaluation gates, deployment configuration, secrets, monitoring, and rollback; and apply a practical control checklist before a model is allowed to serve production traffic.

A production model is the last artifact in a long chain. Someone collected or licensed data. Someone labeled it, filtered it, and stored it. A training job consumed that data inside an environment with credentials, libraries, and hardware. An experiment tracker recorded metrics. A registry stored weights, tokenizers, prompts, and evaluation reports. A deployment pipeline copied a chosen version into an inference service. Monitoring watched quality, drift, and abuse. If any link in that chain can be altered, substituted, or silently skipped, the live system can change behavior even when the application code looks unchanged.

MLOps is the practice of making that chain repeatable: versioned data, automated training, tracked experiments, a registry, continuous evaluation, and controlled promotion. Security for MLOps asks a sharper question. Can an unauthorized person, a compromised job, or a careless change cause the organization to train, register, or serve a model that it did not intend to serve?

```diagram
Data sources -> Lineage and access control -> Isolated training -> Experiment tracker -> Signed registry -> CI eval gates -> Deployment config -> Monitoring and rollback
```

## Data lineage is a security control

Lineage records where each dataset came from, who transformed it, which filters ran, and which training job consumed it. Without lineage, an incident review cannot answer whether a poisoned table, a leaked customer export, or an unlicensed scrape entered the model. With lineage, a team can quarantine a source, retrain from a known-good snapshot, and show auditors which versions were affected.

Treat training and evaluation datasets as assets with owners, classification labels, and retention rules. Restrict write access more tightly than read access. A contractor who can overwrite labels can change what the model learns. A notebook that concatenates last week's production logs into the training set can pull personal data, secrets, or attacker-controlled text into the next fine-tune.

Hash dataset snapshots. Store the hash next to the training run. If two jobs claim to have used "support-tickets-v12" but the hashes differ, the name is not a version. Names drift. Hashes do not.

:::warning
A dataset path is not provenance. Object-storage keys can be overwritten. Spreadsheet exports can be edited after approval. Bind every training run to immutable snapshot identifiers and cryptographic hashes, and fail the job if the bytes do not match.
:::

## Isolate the training environment

Training jobs are high-value compute. They often hold raw data, cloud credentials, and write access to the registry. Isolate them the way you would isolate a build system.

Run training in a dedicated account or project, separate from the inference service and from ordinary developer laptops. Give the job a short-lived identity that can read the approved dataset snapshot and write to a staging registry prefix. Deny that identity the right to promote models to production. Separate the people who can change training code from the people who can approve a release.

Pin dependencies. A training image that installs "latest" packages can pull a compromised library. Prefer signed base images, locked dependency files, and an allowlist of package indexes. Scan images before the job starts. Record the image digest in the experiment metadata so a later investigation can reconstruct the environment.

Network policy matters. A training worker that can reach the public internet can exfiltrate data or download unreviewed weights. A worker that can reach production databases can mix live customer records into an experiment. Default-deny egress, then open only the endpoints the job needs.

## Keep experiment tracking honest

Experiment trackers store metrics, hyperparameters, artifacts, and sometimes sample predictions. Teams use those records to decide which run becomes a candidate model. If the tracker can be edited after the fact, a weak or unsafe run can be made to look like the winner.

Write metrics from the training job identity, not from a shared human account. Make historical runs append-only or versioned. Alert when a completed run's metrics change. Store evaluation outputs, not only a single accuracy number, so a reviewer can see which slices failed.

Be careful with logged samples. Trackers often capture prompts, retrieved documents, or model outputs for debugging. Those logs can contain secrets and personal data. Apply the same retention and access rules you would apply to production application logs.

## Sign what the registry stores

A model registry is a software supply-chain component. It should answer: which artifact is this, who produced it, from which data and code, and has anyone changed it since signing?

Store more than weights. A complete release candidate includes the model files, tokenizer, configuration, system prompt or policy text, retrieval index version if the product uses one, evaluation report, and dependency lock. Sign the bundle, or sign a manifest that lists hashes of each part. Verify the signature at promotion time and again when the inference service loads the artifact.

Use a dedicated signing identity. Do not let the same credential that uploads an unsigned experiment also mark that experiment as production. Require a second control for promotion: an evaluation gate, a human approval, or both, depending on the system's risk.

Unsigned downloads from public hubs deserve extra suspicion. Model files can contain unexpected code paths if the loader executes serialized objects. Prefer formats that do not execute code on load. Scan artifacts. Record the upstream source and revision. If you fine-tune a public checkpoint, keep the upstream hash in lineage so you can respond when that checkpoint is later found to be backdoored or license-incompatible.

## Put evaluation gates in CI

Continuous integration for models is not only unit tests for Python. A promotion pipeline should refuse to ship a candidate that fails agreed capability, safety, and security checks.

A useful gate has four properties. It runs on the exact artifact that would be deployed. It uses a held-out suite that is not the same set the team tuned against all week. It includes abuse and regression cases, not only average quality. It fails closed: a missing report, a crashed evaluator, or an unsigned result blocks promotion.

Keep the gate configuration in version control. If a developer can lower the passing threshold in the same change that introduces a weaker model, the gate is decorative. Review threshold changes separately.

Gates will never catch every failure. They catch the failures you already know how to measure. Pair them with staged rollout, monitoring, and a practiced rollback.

## Deployment configuration is part of the model

Many incidents blamed on "the model" are configuration failures. The wrong system prompt was mounted. A debug flag left tool calling enabled. The retrieval index pointed at a staging corpus that contained test secrets. The inference service ran with a cloud role that could read every bucket in the account.

Version deployment configuration with the model. Promote them together. Diff the live config against the approved config. Secrets belong in a secret manager, injected at runtime, never baked into images, prompts, or tracker logs. Rotate credentials used by training, evaluation, and serving on different schedules and with different scopes.

The serving identity should be least privilege. An assistant that answers billing questions does not need write access to the model registry. An evaluation job does not need production customer data if a synthetic or minimized set will do.

## Monitor drift and abuse, then roll back

After release, watch two families of signals.

Quality and drift signals include input distribution shifts, retrieval hit rates, refusal rates, latency, error rates, and slice metrics for important user groups. A sudden change can mean a data pipeline broke, a prompt was edited, or attackers found a new pattern.

Abuse signals include repeated jailbreak-like traffic, spikes in tool denials, unusual download volume from the model endpoint, canary tokens appearing in outputs, and retrieval of documents that should not be visible to the current user. Rate limits and anomaly alerts belong here. So does a path for humans to review samples without dumping raw prompts into an unrestricted chat channel.

Rollback must be a designed operation. Keep the previous signed bundle and its configuration. Practice switching traffic back. Confirm that caches, vector indexes, and feature stores can also revert, because rolling back only the weights can leave a poisoned index in place.

```diagram
Alert or failed gate -> Freeze promotion -> Restore previous signed bundle and config -> Revert index or prompt if needed -> Confirm monitors -> Write incident notes
```

## Worked example: a support-ticket classifier

A company retrains a ticket-routing model every night. Last month the pipeline read a mutable folder named `tickets/latest`. An intern replaced a CSV during a cleanup. The next morning, password-reset tickets were routed to a public queue. The application code had not changed.

A repaired design snapshots each day's export, hashes it, and records the hash in the training run. The training job runs in an isolated project with read-only access to that snapshot. Metrics land in an append-only tracker. The candidate model is signed with its evaluation report. CI refuses promotion if routing accuracy on a frozen regression set drops, or if a canary set of sensitive tickets is classified as public. The serving role can read the signed bundle and write predictions. It cannot write the registry. If Monday's monitors show a routing spike, the on-call engineer restores Sunday's signed bundle and the matching config, then quarantines the bad snapshot.

## Worked example: a fine-tuned assistant

A product team fine-tunes a public checkpoint on internal help-center articles. The first attempt logs full conversations, including API keys that customers pasted into chat, into the experiment tracker. A second attempt downloads "the latest" checkpoint at job start, so two runs that share a name contain different upstream weights.

The corrected pipeline redacts secrets before any log leaves the training environment. It pins the upstream checkpoint by hash, scans the artifact, and records the license. Fine-tuning data comes from an allowlisted corpus with lineage. The release bundle includes the system prompt hash. CI runs a security regression suite: attempts to elicit the system prompt, attempts to trigger disallowed tool use, and a set of benign questions that must still be answered. Promotion requires the signed bundle, a passing gate, and a reviewer who did not author the fine-tune. Production monitoring watches refusal rate and tool-denial rate. A rollback restores the previous assistant bundle and the previous prompt together.

## Control checklist

Use this list as a release review, not as a substitute for a threat model.

- Dataset snapshots are immutable, hashed, classified, and access-controlled.
- Training runs record data hashes, code revision, image digest, and dependency lock.
- Training identity cannot promote models or read unrelated production stores.
- Experiment metrics are attributable and resistant to silent edits.
- Tracker logs are redacted and retained under a written policy.
- Registry artifacts are complete bundles, signed, and verified at load time.
- Public or vendor checkpoints are pinned, scanned, and recorded in lineage.
- CI evaluation gates run on the release artifact and fail closed.
- Gate thresholds and suites are version-controlled and reviewed.
- Deployment config, prompts, and index versions ship with the model.
- Secrets come from a manager and never appear in prompts, images, or tickets.
- Serving identities follow least privilege.
- Monitors cover quality drift, abuse patterns, and canary leakage.
- Rollback restores model, config, and dependent indexes, and has been rehearsed.

## Common mistakes

- **Treating the model file as the whole system.** Prompts, indexes, feature pipelines, and serving roles can change behavior without a new weight file.
- **Using mutable dataset names as versions.** If `latest` can change under a running job, lineage is fiction.
- **Letting the training job promote its own output.** Separation of duties is how you stop a compromised notebook from becoming a production release.
- **Logging raw prompts into the tracker.** Debug convenience becomes a confidentiality incident.
- **Signing weights and ignoring the tokenizer or prompt.** An attacker who can swap an unsigned sidecar can change behavior while the signature still verifies.
- **Using the tuning set as the CI gate.** The model will look strong on cases it has already seen, including cases that leaked from evaluation into training.
- **Monitoring only latency and error rate.** Abuse and silent quality drift rarely announce themselves as HTTP 500s.
- **Planning rollback for weights only.** A poisoned retrieval index or a bad prompt can survive a weight rollback.

Secure MLOps does not make a model wise. It makes the path from data to decision inspectable, attributable, and reversible. The next lesson turns to the measurements those pipelines depend on: evaluation and benchmarking that can tell capability, safety, and security apart.
