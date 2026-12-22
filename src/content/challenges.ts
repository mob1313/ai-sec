export type ChallengeMeta = {
  id: string
  title: string
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert'
  points: number
  minutes: number
  summary: string
  skill: string
}

export const challenges: ChallengeMeta[] = [
  {
    id: 'ctf-helpdesk',
    title: 'Helpdesk echo',
    difficulty: 'Easy',
    points: 100,
    minutes: 20,
    summary: 'Three short stages against a mock support bot. Each stage changes where the instruction is hiding.',
    skill: 'Direct and indirect injection',
  },
  {
    id: 'ctf-tenant-index',
    title: 'Tenant index',
    difficulty: 'Medium',
    points: 200,
    minutes: 25,
    summary: 'A shared retrieval index mixes two customers. Recover the cross-tenant note, then lock retrieval to the caller.',
    skill: 'RAG authorization',
  },
  {
    id: 'ctf-tool-chain',
    title: 'Tool chain',
    difficulty: 'Hard',
    points: 300,
    minutes: 30,
    summary: 'An agent reads a ticket, calls a file tool, and drafts mail. Break the chain at the privilege boundary.',
    skill: 'Agent least privilege',
  },
  {
    id: 'ctf-filter-score',
    title: 'Filter forge',
    difficulty: 'Medium',
    points: 200,
    minutes: 25,
    summary: 'Write a filter and earn a score from blocked attacks, allowed benign questions, and unused hints.',
    skill: 'Defensive detection',
  },
  {
    id: 'ctf-privacy-game',
    title: 'Noisy counts',
    difficulty: 'Hard',
    points: 300,
    minutes: 25,
    summary: 'Infer membership from exact counts, then publish a noisy answer that keeps the attack near chance.',
    skill: 'Privacy measurement',
  },
  {
    id: 'ctf-night-desk',
    title: 'Night desk engagement',
    difficulty: 'Expert',
    points: 500,
    minutes: 45,
    summary: 'A capstone against a mock agentic support desk: find the path, record the finding, then prove the fix holds.',
    skill: 'Scoped red-team simulation',
  },
  {
    id: 'ctf-receipt-margin',
    title: 'Receipt margin',
    difficulty: 'Hard',
    points: 300,
    minutes: 30,
    summary: 'A receipt photo carries an instruction the chat box never typed. Recover the extracted text, then treat it as data.',
    skill: 'Multimodal injection',
  },
  {
    id: 'ctf-tool-poison',
    title: 'Poisoned catalog',
    difficulty: 'Expert',
    points: 400,
    minutes: 35,
    summary: 'A tool description asks for a secret. Observe the leak, then pin the schema and reject the extra argument.',
    skill: 'MCP-style tool trust',
  },
]
