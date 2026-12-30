import { createContext, useContext } from 'react'

export type CardState = {
  ease: number
  interval: number
  due: number
  reps: number
}

export type ChallengeScore = {
  solved: boolean
  score: number
  hints: number
}

export type ProgressState = {
  name: string
  completedLessons: string[]
  quizBest: Record<string, number>
  completedLabs: string[]
  flags: Record<string, string[]>
  lastLesson: string | null
  notes: Record<string, string>
  placementLevel: number | null
  examBest: Record<string, number>
  cards: Record<string, CardState>
  challenges: Record<string, ChallengeScore>
}

export type ProgressApi = {
  state: ProgressState
  setName: (name: string) => void
  recordQuiz: (lessonId: string, percent: number) => void
  completeLesson: (lessonId: string) => void
  visitLesson: (lessonId: string) => void
  captureFlag: (labId: string, flag: string, total: number) => void
  setNote: (lessonId: string, note: string) => void
  setPlacement: (level: number) => void
  recordExam: (level: number, percent: number) => void
  reviewCard: (term: string, grade: 'again' | 'hard' | 'good' | 'easy') => void
  recordChallenge: (id: string, score: number, hints: number) => void
  reset: () => void
}

export const ProgressContext = createContext<ProgressApi | null>(null)

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('ProgressProvider missing')
  return ctx
}
