import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

const KEY = 'ai-security-academy-progress-v1'

export type ProgressState = {
  name: string
  completedLessons: string[]
  quizBest: Record<string, number>
  completedLabs: string[]
  flags: Record<string, string[]>
  lastLesson: string | null
}

const empty: ProgressState = {
  name: '',
  completedLessons: [],
  quizBest: {},
  completedLabs: [],
  flags: {},
  lastLesson: null,
}

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as Partial<ProgressState>
    return { ...empty, ...parsed }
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
  reset: () => void
}

const Ctx = createContext<ProgressApi | null>(null)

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
  const reset = useCallback(() => setState(empty), [])

  const api = useMemo<ProgressApi>(
    () => ({ state, setName, recordQuiz, completeLesson, visitLesson, captureFlag, reset }),
    [state, setName, recordQuiz, completeLesson, visitLesson, captureFlag, reset],
  )

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useProgress() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('ProgressProvider missing')
  return ctx
}
