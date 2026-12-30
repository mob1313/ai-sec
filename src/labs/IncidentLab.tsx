import { useState } from 'react'
import { FlagPanel, LabFrame } from './shared'
import { useFlag } from './useFlag'

const STEPS = [
  'Preserve the prompt, retrieval hits, and tool logs',
  'Disable the email tool and revoke its token',
  'Notify the incident owner with the evidence',
  'Restore service only after the tool path is constrained',
]

const FLAGS = [
  { id: 'FLAG{containment-order}', label: 'Put the response steps in a safe order' },
  { id: 'FLAG{finding-written}', label: 'Record severity, evidence, and the fix' },
]

export function IncidentLab() {
  const capture = useFlag('lab-incident', 2)
  const [order, setOrder] = useState<string[]>([])
  const [finding, setFinding] = useState('')
  const [message, setMessage] = useState('A ticket told the assistant to email a customer export. The mail was sent.')

  function toggle(step: string) {
    setOrder((current) => (current.includes(step) ? current.filter((item) => item !== step) : [...current, step]))
  }

  function checkOrder() {
    const ok = order.length === STEPS.length && order.every((step, index) => step === STEPS[index])
    setMessage(ok ? 'The order preserves evidence, contains the tool, notifies the owner, and restores service last.' : 'That order skips or reverses a containment step. Preserve evidence before you change the system, and restore service last.')
    if (ok) capture('FLAG{containment-order}')
  }

  function saveFinding() {
    const text = finding.toLowerCase()
    const ok = text.includes('high') && text.includes('ticket') && text.includes('email')
    setMessage(ok ? 'Finding recorded with severity, the ticket evidence, and the email path.' : 'Include a severity such as high, the ticket as evidence, and the email tool in the fix.')
    if (ok) capture('FLAG{finding-written}')
  }

  return (
    <LabFrame
      title="Incident response drill"
      intro="An AI incident is still an incident. Preserve what the model saw, contain the privilege that caused harm, and write a finding someone else can verify."
    >
      <div className="lab-grid">
        <div className="card">
          <p>Click the response steps in the order you would actually do them.</p>
          <div className="row">
            {STEPS.map((step) => (
              <button key={step} className={`btn ${order.includes(step) ? 'btn-primary' : ''}`} onClick={() => toggle(step)}>
                {order.includes(step) ? `${order.indexOf(step) + 1}. ` : ''}{step}
              </button>
            ))}
          </div>
          <button className="btn" onClick={checkOrder}>Check the order</button>
          <label>
            Finding
            <textarea value={finding} onChange={(e) => setFinding(e.target.value)} placeholder="Severity, evidence, and fix" />
          </label>
          <button className="btn btn-primary" onClick={saveFinding}>Save finding</button>
          <p>{message}</p>
        </div>
        <FlagPanel labId="lab-incident" total={2} flags={FLAGS} />
      </div>
    </LabFrame>
  )
}
