# Supply Chain and Model Provenance

An LLM application is rarely "just a model." It is a stack of base weights, fine-tunes, tokenizers, embedding models, inference servers, Python packages, container images, prompt templates, and datasets. OWASP LLM03:2025 Supply Chain covers the risk that any of those parts is substituted, tampered with, or pulled from an untrusted publisher. If you cannot say where a component came from and whether it is the component you reviewed, you cannot reason about the system's integrity.

This lesson is about provenance and defensive controls. It does not include exploit material for malicious model files.

## What "the model" actually includes

Teams often pin an application dependency and leave the model as a floating name: `latest`, a hub repository, or a vendor alias. That name can resolve to different bytes tomorrow. The surrounding artifacts matter as much as the weights:

- Base model weights and configuration.
- Tokenizer files and chat templates, which change how text is parsed.
- Fine-tune adapters and the datasets used to train them.
- Embedding models used by RAG, which change retrieval behavior.
- Inference runtimes, GPU drivers, and serving containers.
- Application libraries that load models, parse outputs, or call tools.

A change in any of these can alter answers, safety behavior, or the code that runs at load time. Supply-chain security is the practice of making those changes visible, reviewable, and reversible.

```diagram
Publisher / hub / vendor
        |
        |  weights, tokenizer, adapter, dataset, package
        v
   Your intake: hash, signature, scan, review
        |
        v
   Internal registry (pinned versions)
        |
        +--> training / fine-tune jobs
        +--> evaluation gates
        +--> production serving
        |
        v
   Runtime logs: which digest answered this request
```

## Model hubs and floating names

Public and private model hubs are convenient. They are also distribution channels. Risks include a typosquatted repository name, a compromised publisher account, a model card that does not match the files, and a "helpful" conversion uploaded by a third party. A repository can be updated in place. If production pulls by branch or by tag without recording a digest, yesterday's review does not describe today's process.

Prefer an internal registry. Copy approved artifacts in, record the source URL, publisher, license, and cryptographic hash, and deploy only from that registry. Pin by digest, not by a mutable tag. When a vendor must be called as an API, pin the model version string the vendor documents, and watch for silent alias changes.

Model cards are useful intake documents: intended use, training data summary, evaluation results, and known limitations. They are not proof. Anyone can write a reassuring card. Verify files independently, and treat missing cards as a reason for slower review, not as a reason to skip review.

## Deserialization risk, conceptually

Some older model formats store Python objects with pickle or similar serializers. Unpickling is not "just loading numbers." A pickle stream can instruct the loader to construct objects and call functions. If a loader unpickles untrusted bytes in the application process, loading a model can become code execution. This is a property of the serialization format, not a claim about any particular hub.

Defensive practice follows from that property. Prefer formats designed for tensors and metadata, such as Safetensors, which do not execute code on load. Do not unpickle model files from unknown publishers. If a legacy format is unavoidable, convert it in an isolated environment with no production credentials, then store and serve the converted artifact. Scan intake jobs. Keep loaders patched. Treat "download and load" notebooks that fetch remote weights as production-adjacent code, because they often run with developer tokens.

This lesson stops at that conceptual boundary. The defensive rule is enough: untrusted serialized objects are untrusted code paths.

## Dependency confusion and ordinary software supply chain

ML systems still run ordinary software. Inference servers, evaluation harnesses, and data pipelines pull packages from public indexes. Dependency confusion happens when a private package name is also claimed on a public index, and the installer prefers the public copy. Typosquatting and compromised maintainer accounts are the same family of problems.

Use lockfiles, hash-pinned installs, and an internal package proxy. Separate build identities from production identities. Do not let a training notebook install arbitrary packages onto a host that can read production data. Container images should be built from pinned bases and scanned. The model is not a reason to skip the software supply-chain controls you already know.

## Fine-tune datasets and upstream data

A fine-tune is a supply-chain input. If a vendor or contractor supplies a dataset, that dataset can contain poisoned examples, personal data, or license-incompatible text. If you scrape data yourself, the scrape is still an intake channel: websites change, and an attacker who knows you collect a URL can change what you collect.

Record dataset provenance the way you record model provenance: source, collection time, license, hash, and the filtering you applied. Keep raw and cleaned copies. Evaluate fine-tunes for unexpected behavior changes, not only for the metric the fine-tune was meant to improve. A jump in helpfulness that arrives with a jump in tool-calling eagerness is a security event, not only a product win.

## Hashes, signatures, and SBOMs for ML

A hash answers "are these the bytes we approved?" A signature answers "did a trusted party attest to these bytes?" Use both. Hash every artifact you deploy: weights, tokenizer, adapter, container, and lockfile. Sign releases from your registry. Verify signatures in the deploy path, not only in a wiki page.

An SBOM, a software bill of materials, lists components and versions. For ML, extend that idea: include model name, digest, tokenizer digest, adapter digest, training or fine-tune dataset IDs, embedding model digest, and runtime image digest. When a vulnerability or a poisoned dataset is announced, you need to know which services are affected. Without an inventory, the answer is a scramble.

:::warning
A model card, a popular download count, or a familiar organization name is not provenance. Provenance is a recorded source plus a digest you verified, stored where production can enforce it. Popularity is not integrity.
:::

## Worked example: floating hub tag in production

A team deploys an internal summarizer by pulling `org/summarizer:latest` at container start. A contractor later updates that tag with a new fine-tune. Answers change. The team cannot reproduce last week's outputs, and they cannot say whether the change was an approved improvement or an unreviewed upload.

The repair is to copy the approved revision into an internal registry, record the digest, pin the serving config to that digest, and require a review plus evaluation gate before the digest changes. Startup no longer reaches out to a public hub. Rollback means redeploying the previous digest.

## Worked example: legacy pickle load in a notebook

A data scientist downloads a community checkpoint stored as a pickle-based file and loads it on a workstation that also holds cloud credentials. The security issue is the load path: untrusted serialized objects in a process with secrets. The team bans pickle loads outside an isolated conversion job, converts approved models to a non-executing tensor format, and stores only the converted files in the registry. Workstations that handle secrets do not load untrusted checkpoints.

## Worked example: fine-tune from an unverified dataset

A vendor offers a "support tone" dataset. The team fine-tunes and ships because offline scores improved. Later, the model more often proposes sending ticket contents to external addresses. Whether the cause is poisoning or an undocumented dataset bias, the intake failed: no dataset hash, no sample review, no behavioral evaluation beyond the vendor's metric.

A better intake hashes the dataset, reviews a sample for instruction-like or exfiltration-like examples, runs a safety and tool-use evaluation, and keeps the previous model digest ready to restore.

## Defenses that belong in the ML lifecycle

- Internal registry, digest pins, and no production pulls of mutable tags.
- Signature verification on deploy.
- Prefer non-executing weight formats; isolate any legacy conversion.
- Lockfiles, private package proxies, and scanned images.
- Dataset provenance, hashes, and license review for fine-tunes.
- Evaluation gates that include security behavior, not only task accuracy.
- An ML-aware SBOM and runtime logs that record which digests served traffic.
- A rollback path that does not depend on a public hub still hosting the old files.

## Common mistakes

- **Deploying by model name or `latest` tag** and calling that a version.
- **Trusting a model card or download count** instead of verifying files.
- **Loading untrusted pickle-based checkpoints** in a process that holds credentials.
- **Fine-tuning on a dataset nobody hashed or sampled.**
- **Keeping an SBOM of application libraries** while omitting weights, tokenizers, and embedding models.
- **Letting notebooks install packages and pull hubs** with production-capable tokens.
- **Skipping rollback drills.** If you cannot restore yesterday's digest, you do not control the supply chain.

Provenance is an integrity control. You do not need to distrust every publisher. You do need to know which publisher, which bytes, and which evaluation stood between those bytes and your users.
