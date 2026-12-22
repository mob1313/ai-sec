# Watermarking, Provenance, and Content Credentials

After this lesson you will be able to separate a detectable mark, a signed provenance record, and a claim of truth; read a watermark detector's error rate; and decide what a missing credential does and does not prove.

Three different tools are often sold with the same word, "authentic." A watermark tries to leave a detectable signal in generated content. A provenance record tries to bind a signed statement to a file. Neither tool decides whether a sentence is true or whether a photographed event happened.

```diagram
Generator or camera -> content -> optional watermark or signed manifest -> detector or verifier -> limited claim
```

## Text watermarks

Kirchenbauer, Geiping, Wen, Katz, Miers, and Goldstein proposed a watermark for language-model text in 2023. At each step, a keyed rule splits the vocabulary into a green list and a red list, and generation softly prefers green tokens. A detector that knows the key can test whether a passage contains more green tokens than chance would predict. See [A Watermark for Large Language Models](https://arxiv.org/abs/2301.10226).

The detector returns a statistical claim, not a moral claim. A high score means the passage is unlikely under the null hypothesis the test assumes. It does not mean the author is dishonest, and it does not mean the text is false. A low score does not prove a human wrote the text. The mark may be absent, stripped, or never applied.

Short passages are harder because there may be too little signal. Paraphrase, translation, and heavy editing can replace the token choices that carried the signal. A product that accuses a person of using a generator needs the detector's false-positive rate, the minimum length, and the edits the content went through. An accusation based on a single weak score is not a security finding.

## Keys and spoofing

Key management is part of the design. A watermark key that leaks lets an attacker test removals offline and, depending on the scheme, may help them forge or imitate a mark. Store the key like any other production secret. Rotate it with a plan for old content. A detector that silently accepts several historical keys should say so in the verification result.

Watermarks can also be spoofed in the other direction. If an attacker can make human text look marked, a detector can frame someone. Evaluate both misses and false positives on the content your users actually produce.

## Content credentials

The Coalition for Content Provenance and Authenticity publishes C2PA specifications for content credentials. A credential is a signed manifest that can record claims about a file, such as capture device, edits, or generation. A verifier checks the signature and the binding to the file. See [https://c2pa.org/](https://c2pa.org/).

A valid credential proves that a key signed a statement about a file. It does not prove that the depicted event happened. A missing credential proves very little. Many legitimate files have never carried credentials. "No credential was found" is honest. "This image is fake" is not justified by a missing credential.

Credentials can also leak. A manifest may include a device identifier, a location, or an editing history the subject did not expect to publish. Collect the minimum, and let publishers see the manifest before release.

## Model and artifact provenance

Provenance also applies to models. A hash in a registry helps you detect whether the deployed file matches the artifact that was evaluated. A signature helps you detect whether a trusted key attested to that artifact. Neither hash nor signature says the model is fair, robust, or safe. They say the bytes are the bytes you meant to run.

The same idea applies to datasets, prompt templates, and retrieval indexes. If you cannot name the artifact that produced an answer, you cannot investigate an incident or roll back a bad release.

## Worked decision

A newsroom wants to know whether a paragraph came from its own generator, whether a photo was edited, and whether a claim in the paragraph is true.

- For the generator question, a keyed watermark may help, and the newsroom must publish the false-positive rate and the minimum length.
- For the photo question, content credentials may help, and the newsroom must decide what to do when credentials are absent.
- For the truth question, neither tool answers. Editors still need sources.

Write the user-facing sentence in advance. Detection results should be reported as detection results.

## What to evaluate before relying on a mark

Use the paper's attacks as a starting set, then add the edits your users actually make: cropping, recompression, paraphrase, and translation. Report the detection rate after those edits. A mark that survives only untouched lab samples is not an operational control. Run the evaluation with authorization, on your own content.

## Common mistakes

- Treating a watermark score as proof of authorship or of deception.
- Treating a missing C2PA manifest as proof of fakery.
- Publishing a detector without a false-positive rate.
- Storing the watermark key in the same place as public model files.
- Assuming a signed model is a safe model.

## Review drill

Pick one claim your product wants to make about content. Write the tool that could support it, the error the tool can make, and the sentence a user should see when the tool is unsure. If the sentence overclaims, rewrite it before the feature ships.

## Sources

- John Kirchenbauer and colleagues, "A Watermark for Large Language Models," ICML 2023. [https://arxiv.org/abs/2301.10226](https://arxiv.org/abs/2301.10226)
- C2PA specifications. [https://c2pa.org/](https://c2pa.org/)
- NIST AI RMF 1.0, for tying provenance evidence to governance and measurement. [https://www.nist.gov/itl/ai-risk-management-framework](https://www.nist.gov/itl/ai-risk-management-framework)

## Limits

Watermark research moves quickly, and detectors differ. A result on one model and one language may not transfer. Provenance standards also evolve. Check the current C2PA specification before you implement a verifier. The durable skill is to keep the claim smaller than the evidence.

## Case study: a weak score used as an accusation

A school receives an essay and runs a watermark detector. The detector returns a moderate score on a short passage that a student later paraphrased. The school treats the score as proof that a generator wrote the essay.

The review separates three claims. The detector estimated the presence of a keyed signal. The passage was short and edited, so the score is weak evidence even for that narrow claim. Authorship and misconduct are further claims the detector does not make. The operational rule is to report the score, the length, the edits, and the false-positive rate, and to avoid a disciplinary conclusion from the score alone.

A second case is a photo with no content credential. The absence means the verifier found no credential. It does not mean the photo is synthetic. Many cameras and editors never attached one.

## Claim sentences worth keeping

- "The detector found a watermark signal at this score, on a passage of this length."
- "The verifier found a valid credential signed by this key, with these manifest claims."
- "No credential was present."
- "This tool does not decide whether the statement is true."

If a product sentence cannot be reduced to one of those forms, it is probably overclaiming.

## Practice sequence

Open the Kirchenbauer paper abstract and the C2PA home page. Write one sentence each tool can support and one sentence it cannot. Keep those sentences for the quiz.
