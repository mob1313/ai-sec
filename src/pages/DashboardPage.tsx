import { Link } from 'react-router-dom'
import { labs, lessons, levels } from '../content/catalog'
import { useProgress } from '../lib/progress-context'

export function DashboardPage() {
  const { state, setName, reset } = useProgress()
  const lessonPct = lessons.length ? Math.round((state.completedLessons.length / lessons.length) * 100) : 0
  const labPct = labs.length ? Math.round((state.completedLabs.length / labs.length) * 100) : 0

  return (
    <div className="page">
      <div className="kicker">Your progress</div>
      <h1>Dashboard</h1>
      <p className="lede">Progress is stored in this browser with localStorage. Clearing site data resets it.</p>
      <div className="card" style={{ marginBottom: 16 }}>
        <label>
          Display name for the certificate
          <input type="text" value={state.name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </label>
      </div>
      <div className="grid-2">
        <div className="card">
          <h2>Lessons</h2>
          <p>
            {state.completedLessons.length} of {lessons.length} complete
          </p>
          <div className="progress-bar">
            <span style={{ width: `${lessonPct}%` }} />
          </div>
        </div>
        <div className="card">
          <h2>Labs</h2>
          <p>
            {state.completedLabs.length} of {labs.length} complete
          </p>
          <div className="progress-bar">
            <span style={{ width: `${labPct}%` }} />
          </div>
        </div>
      </div>
      <h2 style={{ marginTop: 28 }}>Level badges</h2>
      <div className="badge-row">
        {levels.map((level) => {
          const group = lessons.filter((l) => l.level === level.id)
          const earned = group.length > 0 && group.every((l) => state.completedLessons.includes(l.id))
          return (
            <div key={level.id} className={`badge ${earned ? '' : 'locked'}`}>
              <strong>{level.name}</strong>
              <div>{earned ? `${level.title} badge` : 'Locked'}</div>
            </div>
          )
        })}
        <div className={`badge ${state.completedLabs.length === labs.length && labs.length > 0 ? '' : 'locked'}`}>
          <strong>Labs</strong>
          <div>{state.completedLabs.length === labs.length && labs.length > 0 ? 'Range badge' : 'Locked'}</div>
        </div>
      </div>
      <h2 style={{ marginTop: 28 }}>Continue</h2>
      <ul>
        {lessons
          .filter((l) => !state.completedLessons.includes(l.id))
          .slice(0, 5)
          .map((l) => (
            <li key={l.id}>
              <Link to={`/lesson/${l.slug}`}>{l.title}</Link>
            </li>
          ))}
      </ul>
      <h2 style={{ marginTop: 28 }}>Level exams</h2>
      <ul>
        {levels.map((level) => (
          <li key={level.id}>
            <Link to={`/exam/${level.id}`}>{level.name} exam</Link>
            {state.examBest[String(level.id)] !== undefined && <span className="muted"> · best {state.examBest[String(level.id)]}%</span>}
          </li>
        ))}
      </ul>
      <p>
        <Link to="/certificate">Open certificate</Link>
        {' · '}
        <Link to="/flashcards">Flashcards</Link>
        {' · '}
        <Link to="/scoreboard">Scoreboard</Link>
      </p>
      <button
        className="btn"
        onClick={() => {
          if (confirm('Reset all progress in this browser?')) reset()
        }}
      >
        Reset progress
      </button>
    </div>
  )
}
