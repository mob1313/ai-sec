import type { CheatSheet, GlossaryTerm, Lesson, ResourceGroup } from './types'
import { levels } from './levels'
import { labs } from './labs'
import { challenges } from './challenges'

type LessonMeta = Omit<Lesson, 'body'>

const metaModules = import.meta.glob('./level*.meta.json', { eager: true, import: 'default' }) as Record<
  string,
  LessonMeta[]
>
const bodyModules = import.meta.glob('./lessons/*.md', { query: '?raw', import: 'default' }) as Record<
  string,
  () => Promise<string>
>
const quizModules = import.meta.glob('./quizzes/*.json', { eager: true, import: 'default' }) as Record<
  string,
  LessonMeta['quiz']
>

const bodyCache = new Map<string, string>()

export async function loadLessonBody(id: string): Promise<string> {
  const cached = bodyCache.get(id)
  if (cached) return cached
  const entry = Object.entries(bodyModules).find(([path]) => path.endsWith(`/${id}.md`))
  const body = entry ? await entry[1]() : `## Content unavailable\n\nThe lesson body for ${id} is missing.`
  bodyCache.set(id, body)
  return body
}

export async function loadAllLessonBodies(): Promise<void> {
  await Promise.all(lessons.map((lesson) => loadLessonBody(lesson.id)))
}

function quizFor(id: string, fallback: LessonMeta['quiz']): LessonMeta['quiz'] {
  const entry = Object.entries(quizModules).find(([path]) => path.endsWith(`/${id}.json`))
  return entry?.[1] ?? fallback
}

const metas = Object.values(metaModules).flat()

export const lessons: Lesson[] = metas
  .map((meta) => ({ ...meta, quiz: quizFor(meta.id, meta.quiz), body: '' }))
  .sort((a, b) => a.level - b.level || a.order - b.order)

export const lessonBySlug = new Map(lessons.map((lesson) => [lesson.slug, lesson]))
export const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]))

export function lessonsForLevel(level: number) {
  return lessons.filter((lesson) => lesson.level === level)
}

export { levels, labs }

export const glossary = ((import.meta.glob('./glossary.json', { eager: true, import: 'default' }) as Record<string, GlossaryTerm[]>)[
  './glossary.json'
] ?? []) as GlossaryTerm[]

export const cheatsheets = ((import.meta.glob('./cheatsheets.json', { eager: true, import: 'default' }) as Record<
  string,
  CheatSheet[]
>)['./cheatsheets.json'] ?? []) as CheatSheet[]

export const resources = ((import.meta.glob('./resources.json', { eager: true, import: 'default' }) as Record<
  string,
  ResourceGroup[]
>)['./resources.json'] ?? []) as ResourceGroup[]

export type SearchHit = {
  kind: 'lesson' | 'lab' | 'challenge' | 'glossary' | 'cheatsheet'
  title: string
  summary: string
  href: string
}

function rank(title: string, summary: string, body: string, q: string) {
  const t = title.toLowerCase()
  const s = summary.toLowerCase()
  if (t.includes(q)) return 3
  if (s.includes(q)) return 2
  if (body.toLowerCase().includes(q)) return 1
  return 0
}

export async function searchAll(query: string): Promise<SearchHit[]> {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return []
  await loadAllLessonBodies()
  const hits: Array<SearchHit & { score: number }> = []
  for (const lesson of lessons) {
    const body = bodyCache.get(lesson.id) ?? ''
    const score = rank(lesson.title, lesson.summary, `${body} ${lesson.takeaways.join(' ')}`, q)
    if (score) hits.push({ kind: 'lesson', title: lesson.title, summary: lesson.summary, href: `/lesson/${lesson.slug}`, score })
  }
  for (const lab of labs) {
    const score = rank(lab.title, lab.summary, lab.skill, q)
    if (score) hits.push({ kind: 'lab', title: lab.title, summary: lab.summary, href: `/labs/${lab.id}`, score: score + 0.5 })
  }
  for (const challenge of challenges) {
    const score = rank(challenge.title, challenge.summary, challenge.skill, q)
    if (score) hits.push({ kind: 'challenge', title: challenge.title, summary: challenge.summary, href: `/challenges/${challenge.id}`, score: score + 0.4 })
  }
  for (const term of glossary) {
    const score = rank(term.term, term.definition, '', q)
    if (score) hits.push({ kind: 'glossary', title: term.term, summary: term.definition, href: `/glossary?q=${encodeURIComponent(term.term)}`, score })
  }
  for (const sheet of cheatsheets) {
    const score = rank(sheet.title, sheet.summary, sheet.body, q)
    if (score) hits.push({ kind: 'cheatsheet', title: sheet.title, summary: sheet.summary, href: `/cheatsheets/${sheet.id}`, score })
  }
  return hits
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 40)
    .map(({ score: _score, ...hit }) => hit)
}
