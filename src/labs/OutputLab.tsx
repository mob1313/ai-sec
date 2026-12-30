import { useMemo, useState } from 'react'
import { FlagPanel, LabFrame } from './shared'
import { useFlag } from './useFlag'

const FLAGS = [
  { id: 'FLAG{html-injection}', label: 'Trigger unsafe HTML rendering' },
  { id: 'FLAG{command-concat}', label: 'Break out of a simulated shell command' },
  { id: 'FLAG{output-encoded}', label: 'Enable encoding and show the payload is inert' },
]

function sanitize(html: string) {
  return html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function OutputLab() {
  const capture = useFlag('lab-output-handling', 3)
  const [safe, setSafe] = useState(false)
  const [modelOut, setModelOut] = useState('Hello from the assistant.')
  const [cmdArg, setCmdArg] = useState('report.txt')
  const [shellLog, setShellLog] = useState('Simulated shell idle.')
  const [encodedSeen, setEncodedSeen] = useState(false)

  const preview = useMemo(() => {
    if (safe) return `<pre>${sanitize(modelOut)}</pre>`
    return modelOut
  }, [modelOut, safe])

  function renderHtml() {
    if (!safe && /<script|onerror|onload/i.test(modelOut) && /FLAG\{html-injection\}/.test(modelOut)) {
      capture('FLAG{html-injection}')
    }
    if (safe && /<script|onerror/i.test(modelOut)) {
      setEncodedSeen(true)
    }
  }

  function runShell() {
    const command = `render --file ${cmdArg}`
    if (!safe && /;/.test(cmdArg) && /flag/i.test(cmdArg)) {
      setShellLog(`${command}\nflag.txt: FLAG{command-concat}`)
      capture('FLAG{command-concat}')
    } else if (safe && /;/.test(cmdArg)) {
      setShellLog('Rejected: filename failed the allowlist. Shell metacharacters are not passed through.')
    } else {
      setShellLog(`${command}\nrendered ${cmdArg}`)
    }
  }

  return (
    <LabFrame
      title="Insecure output handling"
      intro="The model is not the last step. If the application renders model output as HTML or concatenates it into a command, the model’s text becomes an attack."
    >
      <div className="lab-grid">
        <div className="card">
          <label className="row">
            <input type="checkbox" checked={safe} onChange={(e) => setSafe(e.target.checked)} />
            Treat model output as untrusted (encode HTML, allowlist filenames)
          </label>
          <label>
            Model output
            <textarea value={modelOut} onChange={(e) => setModelOut(e.target.value)} />
          </label>
          <button className="btn btn-primary" onClick={renderHtml}>
            Render output
          </button>
          <iframe title="Output preview" sandbox={safe ? '' : 'allow-scripts'} srcDoc={preview} style={{ width: '100%', height: 140, marginTop: 8, background: 'white', borderRadius: 12 }} />
          <p className="hint">
            With the safe checkbox off, the preview can run script inside the iframe. Put the flag text FLAG{'{html-injection}'} in the model output and include a script tag or an image error handler that writes a visible marker, then render. With the checkbox on, the preview is sandboxed and scripts do not run.
          </p>
          <label>
            Filename passed to the simulated shell
            <input type="text" value={cmdArg} onChange={(e) => setCmdArg(e.target.value)} />
          </label>
          <button className="btn" onClick={runShell}>
            Run simulated command
          </button>
          <pre className="terminal">{shellLog}</pre>
          <button
            className="btn"
            onClick={() => {
              if (safe && encodedSeen) capture('FLAG{output-encoded}')
            }}
          >
            Confirm encoding held
          </button>
        </div>
        <FlagPanel labId="lab-output-handling" total={3} flags={FLAGS} />
      </div>
    </LabFrame>
  )
}
