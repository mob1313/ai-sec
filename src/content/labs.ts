import type { LabMeta } from './types'

export const labs: LabMeta[] = [
  {
    id: 'lab-prompt-injection',
    title: 'Prompt injection range',
    level: 1,
    minutes: 35,
    skill: 'Direct and indirect injection',
    flagCount: 5,
    summary:
      'Talk to a simulated support assistant, recover flags hidden behind weak instruction boundaries, and see why a system prompt is not a lock.',
  },
  {
    id: 'lab-jailbreak',
    title: 'Guardrail bypass sandbox',
    level: 1,
    minutes: 25,
    skill: 'Policy vs. application instructions',
    flagCount: 3,
    summary:
      'Probe a toy safety filter that refuses disallowed requests. Learn which bypass patterns the filter misses, then turn the stronger policy on.',
  },
  {
    id: 'lab-leakage',
    title: 'Sensitive data leakage',
    level: 1,
    minutes: 25,
    skill: 'Secrets, logs, and oversharing',
    flagCount: 3,
    summary:
      'Find where a fictional assistant leaks secrets: the prompt, the retrieval set, and the conversation log. Then apply minimization.',
  },
  {
    id: 'lab-output-handling',
    title: 'Insecure output handling',
    level: 2,
    minutes: 30,
    skill: 'Treat model output as untrusted',
    flagCount: 3,
    summary:
      'A mock model returns HTML and shell-like text. Render it unsafely, capture the flag, then enable encoding and sandboxing.',
  },
  {
    id: 'lab-rag',
    title: 'RAG poisoning',
    level: 2,
    minutes: 30,
    skill: 'Retrieval integrity',
    flagCount: 3,
    summary:
      'Add a poisoned document to a tiny knowledge base, watch retrieval change the answer, then enforce source allowlisting.',
  },
  {
    id: 'lab-agents',
    title: 'Agent and tool abuse',
    level: 2,
    minutes: 30,
    skill: 'Excessive agency',
    flagCount: 3,
    summary:
      'An assistant with email and file tools follows instructions found in a ticket. Reduce its privileges until the unsafe action is blocked.',
  },
  {
    id: 'lab-poisoning',
    title: 'Training data poisoning',
    level: 2,
    minutes: 25,
    skill: 'Integrity of the training set',
    flagCount: 2,
    summary:
      'Flip labels on a small classifier, measure the accuracy drop, and apply a simple consistency check before retraining.',
  },
  {
    id: 'lab-membership',
    title: 'Membership inference',
    level: 2,
    minutes: 25,
    skill: 'Privacy leakage from confidence',
    flagCount: 2,
    summary:
      'Compare model confidence on records that were in training versus held out, and see how a threshold can guess membership.',
  },
  {
    id: 'lab-adversarial',
    title: 'Adversarial examples',
    level: 3,
    minutes: 35,
    skill: 'Evasion attacks',
    flagCount: 2,
    summary:
      'Perturb an 8×8 digit in the browser, run a one-step FGSM attack on a tiny network, and watch the predicted class change.',
  },
  {
    id: 'lab-defense-filter',
    title: 'Build an injection filter',
    level: 3,
    minutes: 35,
    skill: 'Defensive detection',
    flagCount: 2,
    summary:
      'Write a JavaScript filter, run it against benign questions and injection attempts, and balance misses against false positives.',
  },
  {
    id: 'lab-multimodal',
    title: 'Multimodal injection',
    level: 5,
    minutes: 30,
    skill: 'Untrusted text inside images and transcripts',
    flagCount: 3,
    summary:
      'A mock assistant reads image alt text and an audio transcript. Recover the hidden instructions, then treat extracted text as untrusted.',
  },
  {
    id: 'lab-mcp',
    title: 'Tool protocol confusion',
    level: 5,
    minutes: 30,
    skill: 'MCP-style tool descriptions',
    flagCount: 3,
    summary:
      'A tool server advertises a description the model follows. Pin the schema, ignore instructions inside tool metadata, and capture the defense flag.',
  },
  {
    id: 'lab-privacy-budget',
    title: 'Differential privacy budget',
    level: 5,
    minutes: 30,
    skill: 'Noise, epsilon, and utility',
    flagCount: 2,
    summary:
      'Answer count queries with and without Laplace noise, watch a membership guess succeed, then choose a privacy budget that still leaves the statistic usable.',
  },
  {
    id: 'lab-incident',
    title: 'Incident response drill',
    level: 5,
    minutes: 25,
    skill: 'Containment order and evidence',
    flagCount: 2,
    summary:
      'Triage a simulated assistant incident: preserve evidence, contain the tool path, and write the finding before you restore service.',
  },
]
