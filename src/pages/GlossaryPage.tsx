import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { glossary } from '../content/catalog'

export function GlossaryPage() {
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const terms = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const list = [...glossary].sort((a, b) => a.term.localeCompare(b.term))
    if (!needle) return list
    return list.filter((t) => `${t.term} ${t.definition}`.toLowerCase().includes(needle))
  }, [q])

  return (
    <div className="page page-narrow">
      <div className="kicker">Reference</div>
      <h1>Glossary</h1>
      <p className="lede">Short definitions for the terms used across the curriculum.</p>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter terms" aria-label="Filter glossary" />
      <p className="muted">{terms.length} terms</p>
      {terms.map((term) => (
        <article key={term.term} className="card" style={{ marginBottom: 12 }}>
          <h2>{term.term}</h2>
          <p>{term.definition}</p>
          {term.related && term.related.length > 0 && <p className="muted">Related: {term.related.join(', ')}</p>}
        </article>
      ))}
    </div>
  )
}
