export type LevelId = 0 | 1 | 2 | 3 | 4 | 5

export type QuizQuestion = {
  id: string
  prompt: string
  choices: string[]
  answer: number
  explanation: string
}

export type Lesson = {
  id: string
  slug: string
  level: LevelId
  order: number
  title: string
  minutes: number
  summary: string
  objectives: string[]
  /** Markdown lesson body. Supports headings, lists, tables, code, callouts, and diagrams. */
  body: string
  takeaways: string[]
  quiz: QuizQuestion[]
  labIds?: string[]
}

export type LevelMeta = {
  id: LevelId
  slug: string
  name: string
  title: string
  audience: string
  summary: string
  outcomes: string[]
}

export type GlossaryTerm = {
  term: string
  definition: string
  related?: string[]
}

export type CheatSheet = {
  id: string
  title: string
  summary: string
  body: string
}

export type ResourceItem = {
  title: string
  url: string
  kind: 'standard' | 'paper' | 'guide' | 'tool' | 'course'
  note: string
}

export type ResourceGroup = {
  id: string
  title: string
  items: ResourceItem[]
}

export type LabMeta = {
  id: string
  title: string
  level: LevelId
  minutes: number
  summary: string
  skill: string
  flagCount: number
}
