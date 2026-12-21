import { resources } from '../content/catalog'

export function ResourcesPage() {
  return (
    <div className="page page-narrow">
      <div className="kicker">Further reading</div>
      <h1>Resources</h1>
      <p className="lede">Primary standards, papers, and public guides. Links open in a new tab. This list is a starting point, not an endorsement of every claim on those sites.</p>
      {resources.map((group) => (
        <section key={group.id} style={{ marginTop: 28 }}>
          <h2>{group.title}</h2>
          {group.items.map((item) => (
            <article key={item.url} className="card" style={{ marginBottom: 10 }}>
              <span className="pill">{item.kind}</span>
              <h3>
                <a href={item.url} target="_blank" rel="noreferrer">
                  {item.title}
                </a>
              </h3>
              <p className="muted">{item.note}</p>
            </article>
          ))}
        </section>
      ))}
    </div>
  )
}
