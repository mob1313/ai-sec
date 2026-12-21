import { Link, useParams } from 'react-router-dom'
import { lessons, levels } from '../content/catalog'
import { useProgress } from '../lib/progress'

export function CurriculumPage() {
  const { state } = useProgress()
  return (
    <div className="page">
      <div className="kicker">Curriculum</div>
      <h1>Five levels, one continuous path</h1>
      <p className="lede">Foundations, beginner application risks, intermediate system attacks, advanced model attacks and defenses, then expert operations and governance.</p>
      {levels.map((level) => (
        <section key={level.id} style={{ marginTop: 28 }}>
          <h2>
            <Link to={`/level/${level.slug}`}>
              {level.name}: {level.title}
            </Link>
          </h2>
          <p className="muted">{level.audience}</p>
          <div className="grid-2">
            {lessons
              .filter((l) => l.level === level.id)
              .map((lesson) => (
                <Link key={lesson.id} to={`/lesson/${lesson.slug}`} className="card level-card">
                  <span className="pill">{state.completedLessons.includes(lesson.id) ? 'Complete' : `${lesson.minutes} min`}</span>
                  <h3>{lesson.title}</h3>
                  <p className="muted">{lesson.summary}</p>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function LevelPage() {
  const { slug } = useParams()
  const level = levels.find((l) => l.slug === slug)
  const { state } = useProgress()
  if (!level) return <div className="page"><h1>Level not found</h1></div>
  const group = lessons.filter((l) => l.level === level.id)
  return (
    <div className="page">
      <div className="kicker">{level.name}</div>
      <h1>{level.title}</h1>
      <p className="lede">{level.summary}</p>
      <div className="card objectives">
        <h2>By the end of this level</h2>
        <ul>
          {level.outcomes.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </div>
      <div className="grid-2">
        {group.map((lesson) => (
          <Link key={lesson.id} to={`/lesson/${lesson.slug}`} className="card level-card">
            <span className="pill">{state.completedLessons.includes(lesson.id) ? 'Complete' : `Lesson ${lesson.order}`}</span>
            <h3>{lesson.title}</h3>
            <p className="muted">{lesson.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
