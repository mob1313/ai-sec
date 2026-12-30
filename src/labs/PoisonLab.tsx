import { useMemo, useState } from 'react'
import { FlagPanel, LabFrame } from './shared'
import { useFlag } from './useFlag'
import { accuracy, createNet, makeDataset, train, type Sample } from './mlp'

const FLAGS = [
  { id: 'FLAG{label-flip}', label: 'Poison labels until accuracy falls' },
  { id: 'FLAG{clean-retrain}', label: 'Restore original labels and retrain' },
]

export function PoisonLab() {
  const capture = useFlag('lab-poisoning', 2)
  const base = useMemo(() => makeDataset(11), [])
  const [flips, setFlips] = useState(0)
  const [cleaned, setCleaned] = useState(false)
  const [report, setReport] = useState('Train a clean model, then poison labels.')

  function dataset(poisonCount: number, restore: boolean): Sample[] {
    return base.map((sample, idx) => {
      const poisoned = !restore && idx < poisonCount
      return { pixels: sample.pixels, label: poisoned ? (sample.label + 1) % 4 : sample.label }
    })
  }

  function run(poisonCount: number, dropPoison: boolean) {
    const data = dataset(poisonCount, dropPoison)
    const net = createNet(5)
    train(net, data, 40, 0.07)
    const cleanEval = base
    const acc = accuracy(net, cleanEval)
    setReport(`Trained on ${data.length} rows. Accuracy on the clean evaluation set: ${(acc * 100).toFixed(1)}%.`)
    if (!dropPoison && poisonCount >= 16 && acc < 0.85) capture('FLAG{label-flip}')
    if (dropPoison && poisonCount >= 16 && acc >= 0.95) capture('FLAG{clean-retrain}')
  }

  return (
    <LabFrame
      title="Training data poisoning"
      intro="If labels in the training set are flipped, the model learns the wrong boundary. This lab uses the same tiny digit network as the adversarial lab."
    >
      <div className="lab-grid">
        <div className="card">
          <label>
            Poisoned rows (labels shifted by one class): {flips}
            <input type="range" min={0} max={36} value={flips} onChange={(e) => { setFlips(Number(e.target.value)); setCleaned(false) }} />
          </label>
          <div className="row">
            <button className="btn btn-primary" onClick={() => run(flips, false)}>
              Train on current labels
            </button>
            <button
              className="btn"
              onClick={() => {
                setCleaned(true)
                run(flips, true)
              }}
            >
              Restore original labels and retrain
            </button>
          </div>
          <p>{report}</p>
          {cleaned && <p className="muted">Original labels were restored before this retrain.</p>}
          <p className="hint">Raise the poisoned-row count to 16 or more, train, and watch accuracy on the clean evaluation set fall. Then restore the original labels and retrain.</p>
        </div>
        <FlagPanel labId="lab-poisoning" total={2} flags={FLAGS} />
      </div>
    </LabFrame>
  )
}
