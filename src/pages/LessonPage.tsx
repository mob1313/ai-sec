import { Link, useParams } from 'react-router-dom'
import { lessonBySlug, lessons, labs, loadLessonBody } from '../content/catalog'
import { Markdown } from '../lib/markdown'
import { Quiz } from '../components/Quiz'
import { useProgress } from '../lib/progress-context'
import { useEffect, useState } from 'react'

export function LessonPage() {
  const { slug } = useParams()
  const lesson = slug ? lessonBySlug.get(slug) : undefined
  const { visitLesson, state, setNote } = useProgress()
  const [loaded, setLoaded] = useState<{ id: string; body: string; error: boolean } | null>(null)

  useEffect(() => {
    if (lesson) visitLesson(lesson.id)
  }, [lesson, visitLesson])

  useEffect(() => {
    if (!lesson) return
    let live = true
    loadLessonBody(lesson.id)
      .then((text) => {
        if (live) setLoaded({ id: lesson.id, body: text, error: false })
      })
      .catch(() => {
        if (live) setLoaded({ id: lesson.id, body: '', error: true })
      })
    return () => {
      live = false
    }
  }, [lesson])

  const bodyReady = Boolean(lesson && loaded?.id === lesson.id)
  const body = bodyReady ? loaded?.body ?? '' : ''
  const bodyError = bodyReady && Boolean(loaded?.error)

  if (!lesson) {
    return (
      <div className="page">
        <h1>Lesson not found</h1>
        <Link to="/curriculum">Back to curriculum</Link>
      </div>
    )
  }

  const index = lessons.findIndex((l) => l.id === lesson.id)
  const prev = lessons[index - 1]
  const next = lessons[index + 1]
  const related = labs.filter((lab) => lesson.labIds?.includes(lab.id))
  const siblings = lessons.filter((l) => l.level === lesson.level)

  return (
    <div className="page">
      <div className="lesson-layout">
        <aside className="side-nav">
          <div className="kicker">Level {lesson.level}</div>
          {siblings.map((item) => (
            <Link
              key={item.id}
              to={`/lesson/${item.slug}`}
              className={`${item.id === lesson.id ? 'active' : ''} ${state.completedLessons.includes(item.id) ? 'done' : ''}`}
            >
              {item.title}
            </Link>
          ))}
        </aside>
        <article>
          <div className="kicker">
            Level {lesson.level} · {lesson.minutes} min
          </div>
          <h1>{lesson.title}</h1>
          <p className="lede">{lesson.summary}</p>
          <div className="card objectives">
            <h2>Objectives</h2>
            <ul>
              {lesson.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
          {bodyError ? <p>This lesson could not be loaded. Refresh the page and try again.</p> : null}
          {!body && !bodyError ? <p className="muted">Loading lesson…</p> : null}
          {body ? <Markdown source={body.replace(/^# .+\n+/, '')} /> : null}
          <div className="card takeaways">
            <h2>Key takeaways</h2>
            <ul>
              {lesson.takeaways.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          {related.length > 0 && (
            <div className="card">
              <h2>Practice this</h2>
              {related.map((lab) => (
                <p key={lab.id}>
                  <Link to={`/labs/${lab.id}`}>{lab.title}</Link> — {lab.summary}
                </p>
              ))}
            </div>
          )}
          <div className="card">
            <h2>Your notes</h2>
            <label>
              Notes stay in this browser
              <textarea
                value={state.notes[lesson.id] ?? ''}
                onChange={(e) => setNote(lesson.id, e.target.value)}
                aria-label={`Notes for ${lesson.title}`}
              />
            </label>
          </div>
          <Quiz key={lesson.id} lessonId={lesson.id} questions={lesson.quiz} />
          <div className="row" style={{ marginTop: 20 }}>
            {prev && (
              <Link className="btn" to={`/lesson/${prev.slug}`}>
                Previous: {prev.title}
              </Link>
            )}
            {next && (
              <Link className="btn btn-primary" to={`/lesson/${next.slug}`}>
                Next: {next.title}
              </Link>
            )}
          </div>
        </article>
      </div>
    </div>
  )
}
