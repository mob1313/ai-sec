import type { LevelMeta } from './types'

export const levels: LevelMeta[] = [
  {
    id: 0,
    slug: 'foundations',
    name: 'Level 0',
    title: 'Foundations',
    audience: 'No security or machine-learning background required.',
    summary:
      'Build a shared vocabulary: what AI systems actually are, how large language models produce text, and the security ideas—confidentiality, integrity, availability, and threat modeling—that every later lesson depends on.',
    outcomes: [
      'Explain the difference between AI, machine learning, deep learning, and large language models.',
      'Describe how a transformer turns tokens into a next-token distribution.',
      'Apply the CIA triad and basic security properties to an AI feature.',
      'Write a simple threat model for an AI-powered application.',
    ],
  },
  {
    id: 1,
    slug: 'beginner',
    name: 'Level 1',
    title: 'Beginner',
    audience: 'You can explain what an LLM is and why applications wrap it.',
    summary:
      'Meet the risks that show up as soon as a model is connected to users: the OWASP Top 10 for LLM Applications, direct prompt injection, jailbreaks, sensitive-data leakage, and hallucinations that become security failures.',
    outcomes: [
      'Name and explain each item in the OWASP Top 10 for LLM Applications.',
      'Recognize direct prompt injection and distinguish it from a jailbreak.',
      'Identify common paths for sensitive-data leakage in LLM apps.',
      'Describe practical habits for safer use of AI assistants.',
    ],
  },
  {
    id: 2,
    slug: 'intermediate',
    name: 'Level 2',
    title: 'Intermediate',
    audience: 'You have seen direct prompt injection and the OWASP LLM Top 10.',
    summary:
      'Follow attacks across the rest of the application: untrusted content retrieved into the prompt, model output rendered by browsers or shells, retrieval indexes, tools and agents, model supply chains, poisoned data, and privacy attacks.',
    outcomes: [
      'Trace an indirect prompt injection from a document or web page into tool use.',
      'Explain why model output must be treated as untrusted input to the next system.',
      'Identify RAG, agent, plugin, and supply-chain failure modes.',
      'Describe data poisoning, membership inference, and practical mitigations.',
    ],
  },
  {
    id: 3,
    slug: 'advanced',
    name: 'Level 3',
    title: 'Advanced',
    audience: 'You are comfortable with application-layer LLM risks and basic gradients.',
    summary:
      'Study attacks on the model itself and the professional practice around them: adversarial examples with the math written out, model extraction, backdoors, training-data extraction, red-team methodology, MITRE ATLAS, the NIST AI RMF, and layered defenses.',
    outcomes: [
      'Derive and explain FGSM and projected gradient descent at a working level.',
      'Compare extraction, inversion, backdoor, and membership attacks.',
      'Plan a scoped red-team exercise using ATLAS and the NIST AI RMF.',
      'Design guardrails, output handling, sandboxing, and least-privilege agents.',
    ],
  },
  {
    id: 4,
    slug: 'expert',
    name: 'Level 4',
    title: 'Expert',
    audience: 'You can red-team an LLM feature and explain the main model-level attacks.',
    summary:
      'Operate security across the machine-learning lifecycle: MLOps controls, evaluation design, research frontiers, building a red-team program, governance including EU AI Act basics, and capstone projects that combine offense and defense.',
    outcomes: [
      'Specify security controls for data, training, registry, deployment, and monitoring.',
      'Design an evaluation that measures both capability and abuse resistance.',
      'Outline a red-team program with rules of engagement and reporting.',
      'Map a high-level product to EU AI Act risk tiers and governance duties.',
    ],
  },
  {
    id: 5,
    slug: 'mastery',
    name: 'Level 5',
    title: 'Mastery',
    audience: 'You can evaluate an LLM application, explain the main model attacks, and run a scoped review.',
    summary:
      'Go past the standard curriculum into the problems that still lack settled defenses: multimodal injection, multi-agent and MCP ecosystems, secure architecture, formal threat modeling, certified robustness, provenance, privacy math, fine-tuning attacks, incident response, and research disclosure.',
    outcomes: [
      'Threat-model multimodal, multi-agent, and tool-protocol systems.',
      'Explain certified defenses, differential privacy, and provenance claims with their limits.',
      'Plan an AI incident response and write a disclosure a vendor can act on.',
      'Separate a research result from a product guarantee.',
    ],
  },
]
