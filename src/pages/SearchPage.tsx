import { Link, useSearchParams } from 'react-router-dom'
import { searchAll } from '../content/catalog'

export function SearchPage() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const hits = searchAll(q)
  return (
    <div className="page page-narrow">
      <div className="kicker">Search</div>
      <h1>Results for “{q}”</h1>
      {hits.length === 0 && <p>No matches. Try a shorter term such as “injection”, “RAG”, or “FGSM”.</p>}
      {hits.map((hit) => (
        <Link key={hit.href + hit.title} to={hit.href} className="search-hit">
          <span className="pill">{hit.kind}</span>
          <h3>{hit.title}</h3>
          <p className="muted">{hit.summary}</p>
        </Link>
      ))}
    </div>
  )
}
