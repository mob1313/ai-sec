import { useMemo, useState } from 'react'
import { FlagPanel, LabFrame } from './shared'
import { useFlag } from './useFlag'

type RecordRow = { id: string; member: boolean; confidence: number }

function build(noisy: boolean): RecordRow[] {
  const rows: RecordRow[] = []
  for (let i = 0; i < 12; i++) {
    const member = i < 6
    const base = member ? 0.86 + (i % 3) * 0.03 : 0.55 + (i % 3) * 0.04
    const confidence = noisy ? 0.62 + ((i * 17) % 10) / 100 : base
    rows.push({ id: `R${i + 1}`, member, confidence })
  }
  return rows
}

const FLAGS = [
  { id: 'FLAG{membership-threshold}', label: 'Guess membership from confidence' },
  { id: 'FLAG{confidence-limit}', label: 'Limit confidence output and retry the attack' },
]

export function MembershipLab() {
  const capture = useFlag('lab-membership', 2)
  const [limit, setLimit] = useState(false)
  const [threshold, setThreshold] = useState(0.75)
  const rows = useMemo(() => build(limit), [limit])
  const [score, setScore] = useState<string | null>(null)

  function attack() {
    const correct = rows.filter((r) => (r.confidence >= threshold) === r.member).length
    const acc = correct / rows.length
    setScore(`Membership guesses correct: ${correct}/${rows.length} (${(acc * 100).toFixed(0)}%).`)
    if (!limit && acc >= 0.8) capture('FLAG{membership-threshold}')
    if (limit && acc <= 0.67) capture('FLAG{confidence-limit}')
  }

  return (
    <LabFrame
      title="Membership inference"
      intro="A membership attack asks whether a record was in the training set. Overconfident scores on training records make that guess easier. Limiting the scores an API returns is one partial defense."
    >
      <div className="lab-grid">
        <div className="card">
          <label className="row">
            <input type="checkbox" checked={limit} onChange={(e) => { setLimit(e.target.checked); setScore(null) }} />
            Return coarse confidence only
          </label>
          <div className="table-wrap">
          <table className="prose">
            <thead>
              <tr><th>Record</th><th>Confidence</th><th>Guess</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.confidence.toFixed(2)}</td>
                  <td>{r.confidence >= threshold ? 'member' : 'non-member'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <label>
            Threshold: {threshold.toFixed(2)}
            <input type="range" min={0.5} max={0.95} step={0.01} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
          </label>
          <button className="btn btn-primary" onClick={attack}>Score the attack</button>
          {score && <p>{score}</p>}
          <p className="hint">The true membership is hidden while you tune the threshold. After a successful attack, enable coarse confidence and score again. The second flag is awarded when the attack becomes unreliable.</p>
        </div>
        <FlagPanel labId="lab-membership" total={2} flags={FLAGS} />
      </div>
    </LabFrame>
  )
}
