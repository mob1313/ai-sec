import { useState } from 'react'
import { Link } from 'react-router-dom'
import { labs, lessons, levels } from '../content/catalog'
import { useProgress } from '../lib/progress-context'

const CHECKS = [
  'I completed a written threat model for one capstone option in the Level 4 brief.',
  'I completed the night-desk engagement or recorded an equivalent finding with severity, evidence, and a retest.',
  'I recorded findings or defensive decisions with severity and evidence from the simulated labs.',
  'I stayed inside the academy simulations and did not test systems I do not own or have permission to test.',
]

export function CertificatePage() {
  const { state, setName } = useProgress()
  const [checks, setChecks] = useState<boolean[]>(() => CHECKS.map(() => false))
  const lessonsDone = lessons.length > 0 && lessons.every((l) => state.completedLessons.includes(l.id))
  const labsDone = labs.length > 0 && labs.every((l) => state.completedLabs.includes(l.id))
  const badges = levels.every((level) => {
    const group = lessons.filter((l) => l.level === level.id)
    return group.length > 0 && group.every((l) => state.completedLessons.includes(l.id))
  })
  const ready = lessonsDone && labsDone && badges && checks.every(Boolean) && state.name.trim().length > 1
  const [date] = useState(() => new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }))

  return (
    <div className="page page-narrow">
      <div className="kicker">Capstone completion</div>
      <h1>Certificate</h1>
      <p className="lede">
        The certificate unlocks when every lesson quiz is passed, every lab flag set is captured, and you confirm the capstone checklist.
        Read the <Link to="/lesson/l4-capstone-brief">capstone brief</Link> before you attest.
      </p>
      <div className="card" style={{ marginBottom: 16 }}>
        <p>Lessons: {state.completedLessons.length}/{lessons.length}</p>
        <p>Labs: {state.completedLabs.length}/{labs.length}</p>
        <label>
          Name on certificate
          <input type="text" value={state.name} onChange={(e) => setName(e.target.value)} />
        </label>
        {CHECKS.map((label, idx) => (
          <label key={label} style={{ display: 'block', marginTop: 8 }}>
            <input
              type="checkbox"
              checked={checks[idx]}
              onChange={(e) => setChecks((c) => c.map((v, i) => (i === idx ? e.target.checked : v)))}
            />{' '}
            {label}
          </label>
        ))}
      </div>
      {ready ? (
        <div className="cert card">
          <div className="kicker">AI Security Academy</div>
          <h2>Certificate of completion</h2>
          <p>This certifies that</p>
          <h1>{state.name}</h1>
          <p>
            completed the AI Security Academy curriculum, from foundations through mastery, including in-browser labs and the
            capstone checklist.
          </p>
          <p className="muted">{date}</p>
          <p className="hint">This is a learning record stored in your browser, not an accredited credential.</p>
          <button className="btn btn-primary" onClick={() => window.print()}>
            Print certificate
          </button>
        </div>
      ) : (
        <div className="card">
          <h2>Not yet unlocked</h2>
          <p>Finish the remaining lessons and labs, enter your name, and confirm the checklist.</p>
        </div>
      )}
    </div>
  )
}
