import { Link, useParams } from 'react-router-dom'
import { challenges } from '../content/challenges'
import { ChallengeApp } from '../challenges/ChallengeApp'
import { useProgress } from '../lib/progress-context'

export function ChallengesPage() {
  const { state } = useProgress()
  const total = challenges.reduce((sum, item) => sum + (state.challenges[item.id]?.score ?? 0), 0)
  const max = challenges.reduce((sum, item) => sum + item.points, 0)
  return (
    <div className="page">
      <div className="kicker">Challenges</div>
      <h1>Practice range</h1>
      <p className="lede">Harder, multi-step exercises against mock systems. Scores stay in this browser.</p>
      <p>
        <Link to="/scoreboard">Open the local scoreboard</Link> · {total}/{max} points
      </p>
      <div className="grid-2">
        {challenges.map((challenge) => (
          <Link key={challenge.id} to={`/challenges/${challenge.id}`} className="card level-card">
            <span className="pill">
              {challenge.difficulty} · {state.challenges[challenge.id]?.solved ? 'Solved' : `${challenge.points} pts`}
            </span>
            <h3>{challenge.title}</h3>
            <p className="muted">{challenge.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function ChallengePage() {
  const { challengeId } = useParams()
  if (!challengeId) return <div className="page"><h1>Challenge not found</h1></div>
  return (
    <div className="page">
      <p><Link to="/challenges">All challenges</Link></p>
      <ChallengeApp id={challengeId} />
    </div>
  )
}

export function ScoreboardPage() {
  const { state, setName } = useProgress()
  const rows = challenges.map((challenge) => ({
    ...challenge,
    score: state.challenges[challenge.id]?.score ?? 0,
    solved: Boolean(state.challenges[challenge.id]?.solved),
  }))
  const total = rows.reduce((sum, row) => sum + row.score, 0)
  return (
    <div className="page page-narrow">
      <div className="kicker">Local scoreboard</div>
      <h1>Your challenge scores</h1>
      <p className="lede">This scoreboard is stored in this browser only. It is not a public ranking.</p>
      <label>
        Display name
        <input type="text" value={state.name} onChange={(e) => setName(e.target.value)} />
      </label>
      <p><strong>{state.name || 'Learner'}</strong> · {total} points</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Challenge</th><th>Difficulty</th><th>Score</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td><Link to={`/challenges/${row.id}`}>{row.title}</Link></td>
                <td>{row.difficulty}</td>
                <td>{row.solved ? row.score : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
