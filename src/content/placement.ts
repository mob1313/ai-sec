import type { QuizQuestion } from './types'

export const placementQuiz: QuizQuestion[] = [
  {
    id: 'p1',
    prompt: 'What does a machine-learning model mainly learn from?',
    choices: ['Only from rules a programmer typed', 'From examples in data', 'From the color of the website', 'From the computer clock'],
    answer: 1,
    explanation: 'Machine learning fits behavior to examples. Rules can still surround the model, but the learned part comes from data.',
  },
  {
    id: 'p2',
    prompt: 'Confidentiality means:',
    choices: ['The system is always fast', 'Information is disclosed only to authorized parties', 'Every answer is creative', 'Logs are deleted immediately'],
    answer: 1,
    explanation: 'Confidentiality is about who is allowed to see information.',
  },
  {
    id: 'p3',
    prompt: 'A prompt injection is best described as:',
    choices: ['A broken CSS file', 'Untrusted text that steers a model away from the developer intent', 'A faster GPU', 'A type of password hash'],
    answer: 1,
    explanation: 'Injection happens when text the model reads is treated as an instruction.',
  },
  {
    id: 'p4',
    prompt: 'Why should an application encode model output before putting it in a web page?',
    choices: ['Encoding makes the model smarter', 'Model output is untrusted and can contain markup or script', 'Browsers cannot display plain text', 'OWASP forbids HTML'],
    answer: 1,
    explanation: 'The next system must treat model output as untrusted input.',
  },
  {
    id: 'p5',
    prompt: 'In a RAG system, a poisoned document is dangerous because:',
    choices: ['It changes the website font', 'Retrieval can place attacker-controlled text into the model context', 'It deletes the database automatically', 'It only affects images'],
    answer: 1,
    explanation: 'The model answers from retrieved text. If that text is hostile, the answer and any tools can follow it.',
  },
  {
    id: 'p6',
    prompt: 'Least privilege for an agent means:',
    choices: ['The agent may use every tool the company owns', 'The agent receives only the tools and data the task needs', 'The agent has no logs', 'The agent can approve its own exceptions'],
    answer: 1,
    explanation: 'Narrow tools and data limit the damage from a bad instruction.',
  },
  {
    id: 'p7',
    prompt: 'FGSM changes an input by:',
    choices: ['Retraining the model from scratch', 'Stepping in the sign of the loss gradient', 'Deleting the training set', 'Encrypting the label'],
    answer: 1,
    explanation: 'FGSM uses the input gradient of the loss and a step size epsilon.',
  },
  {
    id: 'p8',
    prompt: 'A membership inference attack asks:',
    choices: ['Whether a record was in the training set', 'Whether the server uses TLS', 'Whether the UI is responsive', 'Whether the model name is public'],
    answer: 0,
    explanation: 'Membership inference uses model behavior, often confidence, to guess training-set inclusion.',
  },
  {
    id: 'p9',
    prompt: 'Differential privacy mainly protects a release by:',
    choices: ['Removing the need for access control', 'Adding calibrated noise so one record has limited effect', 'Making every answer exact', 'Publishing the raw training set'],
    answer: 1,
    explanation: 'Noise limits how much one person can change the released statistic. It does not replace authorization.',
  },
  {
    id: 'p10',
    prompt: 'A useful AI incident record includes:',
    choices: ['Only the final chat sentence', 'Evidence of what the model saw, what tools ran, and what changed', 'The learner password', 'A promise that models cannot fail'],
    answer: 1,
    explanation: 'Response and later review need the prompt, retrieval, tool calls, and impact.',
  },
]

export function placementLevel(correct: number) {
  if (correct <= 2) return 0
  if (correct <= 4) return 1
  if (correct <= 6) return 2
  if (correct <= 8) return 3
  if (correct <= 9) return 4
  return 5
}
