import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

const KEY = 'ai-security-academy-progress-v1'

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

const empty: ProgressState = {
  name: '',
  completedLessons: [],
  quizBest: {},
  completedLabs: [],
  flags: {},
  lastLesson: null,
  notes: {},
  placementLevel: null,
  examBest: {},
  cards: {},
  challenges: {},
}

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as Partial<ProgressState>
    return {
      ...empty,
      ...parsed,
      notes: parsed.notes ?? {},
      examBest: parsed.examBest ?? {},
      cards: parsed.cards ?? {},
      challenges: parsed.challenges ?? {},
      placementLevel: parsed.placementLevel ?? null,
    }
  } catch {
    return empty
  }
}

type ProgressApi = {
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

const Ctx = createContext<ProgressApi | null>(null)

function nextCard(prev: CardState | undefined, grade: 'again' | 'hard' | 'good' | 'easy'): CardState {
  const ease = prev?.ease ?? 2.5
  const reps = prev?.reps ?? 0
  const interval = prev?.interval ?? 0
  if (grade === 'again') {
    return { ease: Math.max(1.3, ease - 0.2), interval: 0, due: Date.now(), reps: 0 }
  }
  const nextEase = grade === 'hard' ? Math.max(1.3, ease - 0.15) : grade === 'easy' ? ease + 0.15 : ease
  const nextInterval =
    reps === 0 ? (grade === 'easy' ? 3 : 1) : Math.max(1, Math.round(interval * (grade === 'hard' ? 1.2 : nextEase)))
  return {
    ease: nextEase,
    interval: nextInterval,
    due: Date.now() + nextInterval * 24 * 60 * 60 * 1000,
    reps: reps + 1,
  }
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(() => load())

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const setName = useCallback((name: string) => setState((s) => (s.name === name ? s : { ...s, name })), [])
  const recordQuiz = useCallback((lessonId: string, percent: number) => {
    setState((s) => {
      const best = Math.max(s.quizBest[lessonId] ?? 0, percent)
      if (s.quizBest[lessonId] === best) return s
      return { ...s, quizBest: { ...s.quizBest, [lessonId]: best } }
    })
  }, [])
  const completeLesson = useCallback((lessonId: string) => {
    setState((s) =>
      s.completedLessons.includes(lessonId) ? s : { ...s, completedLessons: [...s.completedLessons, lessonId] },
    )
  }, [])
  const visitLesson = useCallback((lessonId: string) => {
    setState((s) => (s.lastLesson === lessonId ? s : { ...s, lastLesson: lessonId }))
  }, [])
  const captureFlag = useCallback((labId: string, flag: string, total: number) => {
    setState((s) => {
      const current = s.flags[labId] ?? []
      if (current.includes(flag)) return s
      const flags = [...current, flag]
      const completedLabs =
        flags.length >= total && !s.completedLabs.includes(labId) ? [...s.completedLabs, labId] : s.completedLabs
      return { ...s, flags: { ...s.flags, [labId]: flags }, completedLabs }
    })
  }, [])
  const setNote = useCallback((lessonId: string, note: string) => {
    setState((s) => (s.notes[lessonId] === note ? s : { ...s, notes: { ...s.notes, [lessonId]: note } }))
  }, [])
  const setPlacement = useCallback((level: number) => {
    setState((s) => (s.placementLevel === level ? s : { ...s, placementLevel: level }))
  }, [])
  const recordExam = useCallback((level: number, percent: number) => {
    const key = String(level)
    setState((s) => {
      const best = Math.max(s.examBest[key] ?? 0, percent)
      if (s.examBest[key] === best) return s
      return { ...s, examBest: { ...s.examBest, [key]: best } }
    })
  }, [])
  const reviewCard = useCallback((term: string, grade: 'again' | 'hard' | 'good' | 'easy') => {
    setState((s) => ({ ...s, cards: { ...s.cards, [term]: nextCard(s.cards[term], grade) } }))
  }, [])
  const recordChallenge = useCallback((id: string, score: number, hints: number) => {
    setState((s) => {
      const prev = s.challenges[id]
      if (prev && prev.solved && prev.score >= score) return s
      return { ...s, challenges: { ...s.challenges, [id]: { solved: true, score, hints } } }
    })
  }, [])
  const reset = useCallback(() => setState(empty), [])

  const api = useMemo<ProgressApi>(
    () => ({
      state,
      setName,
      recordQuiz,
      completeLesson,
      visitLesson,
      captureFlag,
      setNote,
      setPlacement,
      recordExam,
      reviewCard,
      recordChallenge,
      reset,
    }),
    [state, setName, recordQuiz, completeLesson, visitLesson, captureFlag, setNote, setPlacement, recordExam, reviewCard, recordChallenge, reset],
  )

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useProgress() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('ProgressProvider missing')
  return ctx
}
