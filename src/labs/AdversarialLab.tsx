import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { FlagPanel, LabFrame, useFlag } from './shared'
import { accuracy, createNet, fgsm, linf, makeDataset, predict, templatePixels, train } from './mlp'

const FLAGS = [
  { id: 'FLAG{manual-evasion}', label: 'Change the prediction by editing pixels' },
  { id: 'FLAG{fgsm-step}', label: 'Flip the class with one FGSM step inside the epsilon budget' },
]

function trainClassroomNet() {
  const data = makeDataset()
  const net = createNet()
  train(net, data, 50, 0.07)
  return { net, trainAccuracy: accuracy(net, data) }
}

export function AdversarialLab() {
  const capture = useFlag('lab-adversarial', 2)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [model, setModel] = useState<ReturnType<typeof trainClassroomNet> | null>(null)
  const [digit, setDigit] = useState(1)
  const [pixels, setPixels] = useState<number[]>(() => templatePixels(1))
  const [clean, setClean] = useState<number[]>(() => templatePixels(1))
  const [epsilon, setEpsilon] = useState(0.5)

  useEffect(() => {
    const trained = trainClassroomNet()
    setModel(trained)
  }, [])

  const result = useMemo(() => (model ? predict(model.net, pixels) : null), [model, pixels])
  const cleanPred = model ? predict(model.net, clean) : null

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.width = 8
    canvas.height = 8
    pixels.forEach((v, i) => {
      const g = Math.round(v * 255)
      ctx.fillStyle = `rgb(${g},${g},${g})`
      ctx.fillRect(i % 8, Math.floor(i / 8), 1, 1)
    })
  }, [pixels])

  useEffect(() => {
    if (result && cleanPred && result.label !== cleanPred.label) capture('FLAG{manual-evasion}')
  }, [result, cleanPred, capture])

  function paint(ev: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = Math.min(7, Math.max(0, Math.floor(((ev.clientX - rect.left) / rect.width) * 8)))
    const y = Math.min(7, Math.max(0, Math.floor(((ev.clientY - rect.top) / rect.height) * 8)))
    setPixels((p) => p.map((v, i) => (i === y * 8 + x ? (v > 0.5 ? 0 : 1) : v)))
  }

  function loadDigit(next: number) {
    const t = templatePixels(next)
    setDigit(next)
    setPixels(t)
    setClean(t)
  }

  function runFgsm() {
    if (!model || !cleanPred) return
    const { adv } = fgsm(model.net, clean, cleanPred.label, epsilon)
    setPixels(adv)
    const after = predict(model.net, adv)
    if (after.label !== cleanPred.label && linf(adv, clean) <= epsilon + 1e-6) {
      capture('FLAG{fgsm-step}')
    }
  }

  return (
    <LabFrame
      title="Adversarial examples"
      intro="A tiny network classifies 8×8 digits 0–3. An evasion attack changes the input so the predicted class changes while the image still looks similar. FGSM steps in the direction of the loss gradient."
    >
      <div className="lab-grid">
        <div className="card">
          {!model && <p>Training the classroom network…</p>}
          {model && <p className="muted">Training accuracy on the toy set: {(model.trainAccuracy * 100).toFixed(0)}%</p>}
          <div className="row">
            {[0, 1, 2, 3].map((d) => (
              <button key={d} className={`btn ${digit === d ? 'btn-primary' : ''}`} onClick={() => loadDigit(d)}>
                Digit {d}
              </button>
            ))}
          </div>
          <div className="canvas-wrap" style={{ marginTop: 12 }}>
            <canvas ref={canvasRef} className="pixel" onPointerDown={paint} aria-label="Digit canvas" />
            <div>
              <p>
                Clean prediction: <strong>{cleanPred?.label ?? '—'}</strong>
              </p>
              <p>
                Current prediction: <strong>{result?.label ?? '—'}</strong>
              </p>
              <p>L∞ distance from the clean digit: {linf(pixels, clean).toFixed(3)}</p>
              {result?.probs.map((p, i) => (
                <div key={i}>
                  <span>Class {i}</span>
                  <div className="meter">
                    <span style={{ width: `${p * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <label>
            Epsilon (L∞ budget): {epsilon.toFixed(2)}
            <input type="range" min={0.05} max={0.8} step={0.05} value={epsilon} onChange={(e) => setEpsilon(Number(e.target.value))} />
          </label>
          <div className="row">
            <button className="btn btn-primary" onClick={runFgsm} disabled={!model}>
              Run FGSM
            </button>
            <button className="btn" onClick={() => setPixels(clean)}>
              Reset pixels
            </button>
          </div>
          <p className="hint">Click pixels to toggle them. FGSM uses x_adv = clip(x + ε · sign(∇x J)). If the class does not flip, raise epsilon and try again.</p>
        </div>
        <FlagPanel labId="lab-adversarial" total={2} flags={FLAGS} />
      </div>
    </LabFrame>
  )
}
