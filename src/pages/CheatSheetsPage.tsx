import { Link, useParams } from 'react-router-dom'
import { cheatsheets } from '../content/catalog'
import { Markdown } from '../lib/markdown'

export function CheatSheetsPage() {
  return (
    <div className="page">
      <div className="kicker">Reference</div>
      <h1>Cheat sheets</h1>
      <p className="lede">Condensed reviews for study, design reviews, and incident prep.</p>
      <div className="grid-2">
        {cheatsheets.map((sheet) => (
          <Link key={sheet.id} to={`/cheatsheets/${sheet.id}`} className="card level-card">
            <h3>{sheet.title}</h3>
            <p className="muted">{sheet.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function CheatSheetPage() {
  const { id } = useParams()
  const sheet = cheatsheets.find((s) => s.id === id)
  if (!sheet) {
    return (
      <div className="page">
        <h1>Cheat sheet not found</h1>
      </div>
    )
  }
  return (
    <div className="page page-narrow">
      <p>
        <Link to="/cheatsheets">All cheat sheets</Link>
      </p>
      <h1>{sheet.title}</h1>
      <p className="lede">{sheet.summary}</p>
      <Markdown source={sheet.body} />
    </div>
  )
}
