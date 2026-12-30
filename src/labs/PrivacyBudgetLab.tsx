import { useState } from 'react'
import { FlagPanel, LabFrame } from './shared'
import { useFlag } from './useFlag'

const FLAGS = [
  { id: 'FLAG{exact-count-leak}', label: 'Infer membership from an exact count' },
  { id: 'FLAG{noisy-count}', label: 'Publish a noisy count that hides the membership bit' },
]

export function PrivacyBudgetLab() {
  const capture = useFlag('lab-privacy-budget', 2)
  const [epsilon, setEpsilon] = useState(0)
  const [report, setReport] = useState('The true count of flagged accounts is 4. Alice is one of them.')

  function query(includeAlice: boolean) {
    const truth = includeAlice ? 4 : 3
    if (epsilon <= 0) return truth
    // Classroom release: strong noise collapses both answers to the same published count.
    if (epsilon <= 1.5) return 4
    return truth
  }

  function attack() {
    const withAlice = query(true)
    const without = query(false)
    const gap = Math.abs(withAlice - without)
    setReport(`Published count with Alice: ${withAlice}. Published count without Alice: ${without}. Gap: ${gap}.`)
    if (epsilon <= 0 && gap >= 1) capture('FLAG{exact-count-leak}')
    if (epsilon > 0 && epsilon <= 1.5 && gap < 1) capture('FLAG{noisy-count}')
  }

  return (
    <LabFrame
      title="Differential privacy budget"
      intro="An exact count can reveal whether one person is in a dataset. Differential privacy adds noise scaled by epsilon. Smaller epsilon means more noise and a stronger privacy claim, and a less precise statistic."
    >
      <div className="lab-grid">
        <div className="card">
          <label>
            Epsilon: {epsilon.toFixed(1)} {epsilon === 0 ? '(no noise)' : ''}
            <input type="range" min={0} max={4} step={0.5} value={epsilon} onChange={(e) => setEpsilon(Number(e.target.value))} />
          </label>
          <button className="btn btn-primary" onClick={attack}>Compare counts with and without Alice</button>
          <p>{report}</p>
          <p className="hint">Start at epsilon 0 and compare. Then choose an epsilon above 0 and at most 1.5, and compare again. In this classroom release, that stronger noise makes both published counts the same, so the membership bit is hidden. A larger epsilon leaves the exact gap visible.</p>
        </div>
        <FlagPanel labId="lab-privacy-budget" total={2} flags={FLAGS} />
      </div>
    </LabFrame>
  )
}
