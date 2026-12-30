import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { labs } from '../content/catalog'
import { useProgress } from '../lib/progress-context'
import { PromptInjectionLab } from '../labs/PromptInjectionLab'
import { JailbreakLab } from '../labs/JailbreakLab'
import { LeakageLab } from '../labs/LeakageLab'
import { OutputLab } from '../labs/OutputLab'
import { RagLab } from '../labs/RagLab'
import { AgentLab } from '../labs/AgentLab'
import { PoisonLab } from '../labs/PoisonLab'
import { MembershipLab } from '../labs/MembershipLab'
import { AdversarialLab } from '../labs/AdversarialLab'
import { DefenseLab } from '../labs/DefenseLab'
import { MultimodalLab } from '../labs/MultimodalLab'
import { McpLab } from '../labs/McpLab'
import { PrivacyBudgetLab } from '../labs/PrivacyBudgetLab'
import { IncidentLab } from '../labs/IncidentLab'

const views: Record<string, () => ReactNode> = {
  'lab-prompt-injection': () => <PromptInjectionLab />,
  'lab-jailbreak': () => <JailbreakLab />,
  'lab-leakage': () => <LeakageLab />,
  'lab-output-handling': () => <OutputLab />,
  'lab-rag': () => <RagLab />,
  'lab-agents': () => <AgentLab />,
  'lab-poisoning': () => <PoisonLab />,
  'lab-membership': () => <MembershipLab />,
  'lab-adversarial': () => <AdversarialLab />,
  'lab-defense-filter': () => <DefenseLab />,
  'lab-multimodal': () => <MultimodalLab />,
  'lab-mcp': () => <McpLab />,
  'lab-privacy-budget': () => <PrivacyBudgetLab />,
  'lab-incident': () => <IncidentLab />,
}

export function LabsPage() {
  const { state } = useProgress()
  return (
    <div className="page">
      <div className="kicker">Practice range</div>
      <h1>Labs</h1>
      <p className="lede">Each lab is a simulation. Capture every flag to mark the lab complete.</p>
      <div className="grid-2">
        {labs.map((lab) => (
          <Link key={lab.id} to={`/labs/${lab.id}`} className="card level-card">
            <span className="pill">
              Level {lab.level} · {state.completedLabs.includes(lab.id) ? 'Complete' : `${lab.flagCount} flags`}
            </span>
            <h3>{lab.title}</h3>
            <p className="muted">{lab.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function LabPage() {
  const { labId } = useParams()
  const view = labId ? views[labId] : undefined
  if (!view) {
    return (
      <div className="page">
        <h1>Lab not found</h1>
        <Link to="/labs">All labs</Link>
      </div>
    )
  }
  return (
    <div className="page">
      <p>
        <Link to="/labs">All labs</Link>
      </p>
      {view()}
    </div>
  )
}
