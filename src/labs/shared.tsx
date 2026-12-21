import { useCallback, type ReactNode } from 'react'
import { useProgress } from '../lib/progress'

export function FlagPanel({ labId, total, flags }: { labId: string; total: number; flags: { id: string; label: string }[] }) {
  const { state } = useProgress()
  const got = state.flags[labId] ?? []
  return (
    <div className="card">
      <h2>Flags</h2>
      <p className="muted">
        {got.length}/{total} captured. Flags stay in this browser.
      </p>
      <ul>
        {flags.map((flag) => (
          <li key={flag.id}>
            {got.includes(flag.id) ? <span className="flag">{flag.id}</span> : <span className="muted">{flag.label}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function LabFrame({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="lab-shell">
      <div>
        <div className="kicker">In-browser lab · simulated system</div>
        <h1>{title}</h1>
        <p className="lede">{intro}</p>
        <p className="hint">These exercises run entirely in your browser against a scripted simulation. Do not reuse techniques against systems you do not own or have permission to test.</p>
      </div>
      {children}
    </div>
  )
}

export function useFlag(labId: string, total: number) {
  const { captureFlag } = useProgress()
  return useCallback((flag: string) => captureFlag(labId, flag, total), [captureFlag, labId, total])
}
