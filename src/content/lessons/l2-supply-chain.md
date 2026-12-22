# Supply Chain and Model Provenance

An LLM application is rarely "just a model." It is a stack of base weights, fine-tunes, adapters, tokenizers, embedding models, inference servers, Python packages, container images, prompt templates, conversion scripts, and datasets. **OWASP LLM04:2026 Supply Chain** covers the risk that any of those parts is substituted, tampered with, or pulled from an untrusted publisher. If you cannot say where a component came from and whether it is the component you reviewed, you cannot reason about the system's integrity.

In the 2025 list this risk was **LLM03:2025 Supply Chain**. Always write the year. In 2026, **LLM03:2026** is Excessive Agency, a different risk. Supply-chain issues that specifically target agent tool servers and registries also appear in OWASP's agentic guidance; this lesson stays with model and ML artifact provenance.

This lesson is about provenance and defensive controls. It does not include exploit material for malicious model files.

## What "the model" actually includes

Teams often pin an application dependency and leave the model as a floating name: `latest`, a hub repository, or a vendor alias. That name can resolve to different bytes tomorrow. The surrounding artifacts matter as much as the weights:

- Base model weights and configuration.
- Tokenizer files and chat templates, which change how text is parsed.
- Fine-tune adapters, LoRA merges, and the datasets used to train them.
- Embedding models used by RAG, which change retrieval behavior.
- Inference runtimes, GPU drivers, and serving containers.
- Conversion and quantization pipelines that rewrite weights into a new format.
- Application libraries that load models, parse outputs, or call tools.
- Prompt templates and tool schemas stored beside the model.

A change in any of these can alter answers, safety behavior, or the code that runs at load time. Supply-chain security is the practice of making those changes visible, reviewable, and reversible.

OWASP LLM04:2026 treats model artifacts, provenance, and conversion or merge workflows as first-class surfaces. Parameter-efficient adapters are easy to share and easy to swap. A merge of a trusted base with an untrusted adapter is a new artifact. Record the inputs to the merge, not only the output name.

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

Prefer an internal registry. Copy approved artifacts in, record the source URL, publisher, license, and cryptographic hash, and deploy only from that registry. Pin by digest, not by a mutable tag. When a vendor must be called as an API, pin the model version string the vendor documents, and watch for silent alias changes. Ask the vendor how they notify customers when an alias moves.

Model cards are useful intake documents: intended use, training data summary, evaluation results, and known limitations. They are not proof. Anyone can write a reassuring card. Verify files independently, and treat missing cards as a reason for slower review, not as a reason to skip review.

Typosquatting is ordinary supply-chain tradecraft applied to model names. A missing letter in a famous organization name is enough if a notebook or a deployment script copies the string by hand. Internal registries and allowlisted publisher IDs remove that class of mistake from production. Developer laptops still need the same care, because a poisoned local experiment often becomes tomorrow's pull request.

## Deserialization risk, conceptually

Some older model formats store Python objects with pickle or similar serializers. Unpickling is not "just loading numbers." A pickle stream can instruct the loader to construct objects and call functions. If a loader unpickles untrusted bytes in the application process, loading a model can become code execution. This is a property of the serialization format, not a claim about any particular hub.

Defensive practice follows from that property. Prefer formats designed for tensors and metadata, such as Safetensors, which do not execute code on load. Do not unpickle model files from unknown publishers. If a legacy format is unavoidable, convert it in an isolated environment with no production credentials, then store and serve the converted artifact. Scan intake jobs. Keep loaders patched. Treat "download and load" notebooks that fetch remote weights as production-adjacent code, because they often run with developer tokens.

Other formats have their own load-time risks. Keras Lambda layers, TorchScript, and some ONNX custom operators can also execute logic. The defensive habit is the same: know what the loader will run, prefer data-only formats, and isolate conversion.

This lesson stops at that conceptual boundary. The defensive rule is enough: untrusted serialized objects are untrusted code paths.

## Cited incident: malicious models on Hugging Face

In February 2024, JFrog security researchers reported malicious machine-learning models on Hugging Face that executed hidden code when loaded. Most of the flagged submissions used pickle-based PyTorch files. JFrog counted on the order of 100 models that performed hidden actions, of which about 10 were described as truly malicious rather than research proofs of concept. One widely discussed repository opened a reverse shell when the model was loaded. Hugging Face scanned many pickle files and marked some as unsafe, yet downloads were still possible. The research write-up is [Examining Malicious Hugging Face ML Models with Silent Backdoor](https://jfrog.com/blog/data-scientists-targeted-by-malicious-hugging-face-ml-models-with-silent-backdoor/). Contemporary reporting includes [Ars Technica](https://arstechnica.com/security/2024/03/hugging-face-the-github-of-ai-hosted-code-that-backdoored-user-devices/).

The defensive reading is straightforward. A model file is a software artifact. Loading it is running a loader on attacker-controlled bytes if you did not pin and verify the source. "The hub marked it unsafe" is a warning, not a block, unless your intake pipeline treats the warning as a block. Prefer Safetensors. Scan before load. Load untrusted artifacts only in isolation. Do not keep cloud credentials in the same process that experiments with community checkpoints.

A second cited demonstration is Mithril Security's 2023 **PoisonGPT** write-up, [How we hid a lobotomized LLM on Hugging Face to spread fake news](https://blog.mithrilsecurity.io/poisongpt-how-we-hid-a-lobotomized-llm-on-hugging-face-to-spread-fake-news/). The researchers surgically edited GPT-J-6B so that it would state a false historical fact while remaining close to the original model on a general benchmark, then uploaded the result under a typosquatted organization name. Hugging Face later disabled the repository. PoisonGPT is a proof of concept, not a report of a production breach. It still teaches two durable lessons: benchmark scores can miss a narrow integrity failure, and a familiar-looking publisher name is not provenance.

## Dependency confusion and ordinary software supply chain

ML systems still run ordinary software. Inference servers, evaluation harnesses, and data pipelines pull packages from public indexes. Dependency confusion happens when a private package name is also claimed on a public index, and the installer prefers the public copy. Typosquatting and compromised maintainer accounts are the same family of problems.

Use lockfiles, hash-pinned installs, and an internal package proxy. Separate build identities from production identities. Do not let a training notebook install arbitrary packages onto a host that can read production data. Container images should be built from pinned bases and scanned. The model is not a reason to skip the software supply-chain controls you already know.

Inference servers deserve explicit inventory. A serving stack such as a Python runtime plus a model server plus CUDA libraries is a large dependency tree. When a vulnerability is announced in a tokenizer library or a model-loading helper, you need to know which images contain it. That is ordinary SBOM work, extended to ML artifacts.

## Fine-tune datasets and upstream data

A fine-tune is a supply-chain input. If a vendor or contractor supplies a dataset, that dataset can contain poisoned examples, personal data, or license-incompatible text. If you scrape data yourself, the scrape is still an intake channel: websites change, and an attacker who knows you collect a URL can change what you collect.

Record dataset provenance the way you record model provenance: source, collection time, license, hash, and the filtering you applied. Keep raw and cleaned copies. Evaluate fine-tunes for unexpected behavior changes, not only for the metric the fine-tune was meant to improve. A jump in helpfulness that arrives with a jump in tool-calling eagerness is a security event, not only a product win.

Adapters and merges need the same intake. A LoRA file is small, easy to email, and easy to apply to a trusted base. After the merge, the served weights are a new digest. Evaluate the merged artifact. Do not assume the base model's evaluation still describes the merge.

## Hashes, signatures, and SBOMs for ML

A hash answers "are these the bytes we approved?" A signature answers "did a trusted party attest to these bytes?" Use both. Hash every artifact you deploy: weights, tokenizer, adapter, container, and lockfile. Sign releases from your registry. Verify signatures in the deploy path, not only in a wiki page.

An SBOM, a software bill of materials, lists components and versions. For ML, extend that idea: include model name, digest, tokenizer digest, adapter digest, training or fine-tune dataset IDs, embedding model digest, and runtime image digest. When a vulnerability or a poisoned dataset is announced, you need to know which services are affected. Without an inventory, the answer is a scramble.

Runtime logs should record the digest that served each request, or at least each deployment generation. After an incident, "we were on the summarizer model" is not enough. "We were on digest `sha256:...` from registry release 2026-11-02" is enough to reproduce and to roll back.

:::warning
A model card, a popular download count, or a familiar organization name is not provenance. Provenance is a recorded source plus a digest you verified, stored where production can enforce it. Popularity is not integrity.
:::

## Worked example: floating hub tag in production

A team deploys an internal summarizer by pulling `org/summarizer:latest` at container start. A contractor later updates that tag with a new fine-tune. Answers change. The team cannot reproduce last week's outputs, and they cannot say whether the change was an approved improvement or an unreviewed upload.

The repair is to copy the approved revision into an internal registry, record the digest, pin the serving config to that digest, and require a review plus evaluation gate before the digest changes. Startup no longer reaches out to a public hub. Rollback means redeploying the previous digest. The contractor can still propose a new fine-tune. Production will not see it until intake, evaluation, and approval complete.

## Worked example: legacy pickle load in a notebook

A data scientist downloads a community checkpoint stored as a pickle-based file and loads it on a workstation that also holds cloud credentials. The security issue is the load path: untrusted serialized objects in a process with secrets. The team bans pickle loads outside an isolated conversion job, converts approved models to a non-executing tensor format, and stores only the converted files in the registry. Workstations that handle secrets do not load untrusted checkpoints. The isolated conversion job has no production network path and no long-lived tokens.

## Worked example: fine-tune from an unverified dataset

A vendor offers a "support tone" dataset. The team fine-tunes and ships because offline scores improved. Later, the model more often proposes sending ticket contents to external addresses. Whether the cause is poisoning or an undocumented dataset bias, the intake failed: no dataset hash, no sample review, no behavioral evaluation beyond the vendor's metric.

A better intake hashes the dataset, reviews a sample for instruction-like or exfiltration-like examples, runs a safety and tool-use evaluation, and keeps the previous model digest ready to restore. The vendor metric can remain one input. It cannot be the only gate.

## Defensive code: pin, hash, and refuse mutable tags

```python
import hashlib
from pathlib import Path

APPROVED = {
    "summarizer-prod": {
        "digest": "sha256:4b1e0c9a...",  # recorded at intake
        "tokenizer_digest": "sha256:91aa20...",
        "source": "internal-registry/summarizer@sha256:4b1e0c9a...",
    }
}

def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return "sha256:" + h.hexdigest()

def load_approved_model(name: str, weights: Path, tokenizer: Path):
    expected = APPROVED[name]
    if sha256_file(weights) != expected["digest"]:
        raise RuntimeError("weights digest does not match the approved artifact")
    if sha256_file(tokenizer) != expected["tokenizer_digest"]:
        raise RuntimeError("tokenizer digest does not match the approved artifact")
    if weights.suffix not in {".safetensors"}:
        raise RuntimeError("refusing to load a non-approved serialization format")
    return load_safetensors(weights), load_tokenizer(tokenizer)
```

Production startup reads files from the internal registry path, not from a hub URL. A digest mismatch fails closed. Format checks keep pickle-based files out of the serving process. Signature verification, if your registry supports it, runs before this hash check.

## Defenses that belong in the ML lifecycle

- Internal registry, digest pins, and no production pulls of mutable tags.
- Signature verification on deploy.
- Prefer non-executing weight formats; isolate any legacy conversion.
- Lockfiles, private package proxies, and scanned images.
- Dataset provenance, hashes, and license review for fine-tunes.
- Evaluation gates that include security behavior, not only task accuracy.
- An ML-aware SBOM and runtime logs that record which digests served traffic.
- A rollback path that does not depend on a public hub still hosting the old files.
- Allowlisted publishers and organization IDs for any remaining hub access in development.

## Intake review questions

When a new model, adapter, or dataset arrives, ask:

- Who published it, and can we verify that identity?
- What are the digests of weights, tokenizer, config, and adapter?
- What license applies, and does it allow our use?
- What training or fine-tune data is claimed, and can we hash a copy?
- What format is the file, and what will the loader execute?
- Which evaluation suite, including security behaviors, must pass before promotion?
- What is the previous digest we will restore if this one misbehaves?

If the team cannot answer those questions, the artifact is not ready for production.

## Common mistakes

- **Deploying by model name or `latest` tag** and calling that a version.
- **Trusting a model card or download count** instead of verifying files.
- **Loading untrusted pickle-based checkpoints** in a process that holds credentials.
- **Fine-tuning on a dataset nobody hashed or sampled.**
- **Keeping an SBOM of application libraries** while omitting weights, tokenizers, and embedding models.
- **Letting notebooks install packages and pull hubs** with production-capable tokens.
- **Skipping rollback drills.** If you cannot restore yesterday's digest, you do not control the supply chain.
- **Evaluating a base model and then serving an unevaluated merge or adapter.**
- **Citing LLM03 without a year.** In 2025 that number meant supply chain. In 2026, supply chain is **LLM04:2026**.

:::note
Supply chain and poisoning overlap. A poisoned dataset is **LLM05:2026** when the issue is the learning or retrieval data itself, and **LLM04:2026** when the issue is that you accepted that dataset or model from an untrusted or unverified publisher. Record both the data problem and the intake failure.
:::

Provenance is an integrity control. You do not need to distrust every publisher. You do need to know which publisher, which bytes, and which evaluation stood between those bytes and your users.
