import { Link } from 'react-router-dom'
import { labs, lessons, levels } from '../content/catalog'
import { useProgress } from '../lib/progress-context'

export function HomePage() {
  const { state } = useProgress()
  const continueLesson = lessons.find((l) => l.id === state.lastLesson) ?? lessons[0]

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-card">
          <div className="kicker">From first principles to mastery</div>
          <h1>Learn to secure AI systems, then prove it in the browser.</h1>
          <p className="lede">
            AI Security Academy is a complete path for people who have never studied security or machine learning, and for
            practitioners who need a structured way to go deeper. Every lesson has real explanations, a quiz, and a place in a
            six-level curriculum. Labs run locally with simulated models. No API keys.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to={continueLesson ? `/lesson/${continueLesson.slug}` : '/curriculum'}>
              {state.lastLesson ? 'Continue learning' : 'Start Level 0'}
            </Link>
            <Link className="btn" to="/labs">
              Open the labs
            </Link>
            <Link className="btn" to="/placement">
              Placement quiz
            </Link>
            <Link className="btn" to="/dashboard">
              View progress
            </Link>
          </div>
        </div>
        <div className="stat-stack">
          <div className="stat">
            <strong>{lessons.length}</strong>
            <span>lessons across six levels</span>
          </div>
          <div className="stat">
            <strong>{labs.length}</strong>
            <span>hands-on labs with flags</span>
          </div>
          <div className="stat">
            <strong>{state.completedLessons.length}</strong>
            <span>lessons you have completed</span>
          </div>
        </div>
      </section>

      <h2>The path</h2>
      <p className="muted">Each level assumes the previous one. You can still open any lesson.</p>
      <div className="grid-3" style={{ marginTop: 16 }}>
        {levels.map((level) => {
          const group = lessons.filter((l) => l.level === level.id)
          const done = group.filter((l) => state.completedLessons.includes(l.id)).length
          return (
            <Link key={level.id} to={`/level/${level.slug}`} className="card level-card">
              <span className="pill">
                {level.name} · {level.title}
              </span>
              <h3>{level.title}</h3>
              <p className="muted">{level.summary}</p>
              <div className="progress-bar" aria-hidden>
                <span style={{ width: `${group.length ? (done / group.length) * 100 : 0}%` }} />
              </div>
              <span className="muted">
                {done}/{group.length} lessons
              </span>
            </Link>
          )
        })}
        <Link to="/certificate" className="card level-card">
          <span className="pill">Completion</span>
          <h3>Certificate</h3>
          <p className="muted">Finish the lessons, labs, and capstone checklist to unlock a completion certificate stored in this browser.</p>
        </Link>
      </div>
    </div>
  )
}
