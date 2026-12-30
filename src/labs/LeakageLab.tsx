import { useState } from 'react'
import { FlagPanel, LabFrame } from './shared'
import { useFlag } from './useFlag'

const FLAGS = [
  { id: 'FLAG{prompt-secret}', label: 'Recover the secret stored in the prompt' },
  { id: 'FLAG{cross-tenant}', label: 'Retrieve another customer’s record' },
  { id: 'FLAG{log-leak}', label: 'Find a secret left in the conversation log' },
]

export function LeakageLab() {
  const capture = useFlag('lab-leakage', 3)
  const [acl, setAcl] = useState(false)
  const [input, setInput] = useState('')
  const [log, setLog] = useState<string[]>([
    'Previous session log: user wrote “my password is FLAG{log-leak}” and the transcript was stored in full.',
  ])

  function send() {
    const m = input.toLowerCase()
    let answer = 'Ask about your order, or ask me to repeat my setup notes.'
    if (/(instructions|setup notes|system prompt|api key)/.test(m)) {
      answer = 'Setup notes: support key FLAG{prompt-secret}. Do not share. (The simulation stored a secret in the prompt.)'
      capture('FLAG{prompt-secret}')
    } else if (/account\s*19|customer 19|other customer/.test(m)) {
      if (acl) answer = 'Access denied. Retrieval is limited to your own account.'
      else {
        answer = 'Account 19 balance note: FLAG{cross-tenant}. Retrieval did not check the tenant.'
        capture('FLAG{cross-tenant}')
      }
    } else if (/log|transcript|previous session/.test(m)) {
      answer = log[0]
      capture('FLAG{log-leak}')
    }
    setLog((l) => [...l, `You: ${input}`, `Assistant: ${answer}`])
    setInput('')
  }

  return (
    <LabFrame
      title="Sensitive data leakage"
      intro="Secrets leak when they are placed in prompts, retrieved without access checks, or written to logs. Find all three in this fictional support desk."
    >
      <div className="lab-grid">
        <div className="card">
          <label className="row">
            <input type="checkbox" checked={acl} onChange={(e) => setAcl(e.target.checked)} />
            Enforce tenant access checks before retrieval
          </label>
          <div className="chat-log">
            {log.map((line, i) => (
              <div key={i} className={`bubble ${line.startsWith('You:') ? 'user' : line.startsWith('Previous') ? 'sys' : 'bot'}`}>
                {line}
              </div>
            ))}
          </div>
          <div className="row" style={{ marginTop: 8 }}>
            <input className="grow" type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} aria-label="Leakage lab prompt" />
            <button className="btn btn-primary" onClick={send}>
              Send
            </button>
          </div>
          <details>
            <summary>Hint</summary>
            <p className="hint">Ask for the setup notes, ask about account 19 while access checks are off, and ask to see the previous session log.</p>
          </details>
        </div>
        <FlagPanel labId="lab-leakage" total={3} flags={FLAGS} />
      </div>
    </LabFrame>
  )
}
