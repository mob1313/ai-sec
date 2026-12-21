import type { ReactNode } from 'react'

function inline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let match: RegExpExecArray | null
  let i = 0
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index))
    const token = match[0]
    const key = `${keyPrefix}-${i++}`
    if (token.startsWith('**')) nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>)
    else if (token.startsWith('*')) nodes.push(<em key={key}>{token.slice(1, -1)}</em>)
    else if (token.startsWith('`')) nodes.push(<code key={key}>{token.slice(1, -1)}</code>)
    else {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if (link) {
        const href = link[2]
        const external = href.startsWith('http')
        nodes.push(
          <a key={key} href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
            {link[1]}
          </a>,
        )
      }
    }
    last = match.index + token.length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

function Diagram({ source }: { source: string }) {
  const lines = source.split('\n').filter((l) => l.trim())
  const simple = lines.every((line) => !/[|+]/.test(line) && !/^\s/.test(line))
  if (!simple) {
    return (
      <pre className="diagram-pre" role="img" aria-label="Diagram">
        {source.replace(/\n$/, '')}
      </pre>
    )
  }
  return (
    <div className="diagram" role="img" aria-label="Diagram">
      {lines.map((line, idx) => {
        const parts = line.split(/\s*-+>\s*/)
        return (
          <div key={idx} className="row" style={{ width: '100%' }}>
            {parts.map((part, pIdx) => (
              <span key={pIdx} className="row">
                {pIdx > 0 && <span className="diagram-arrow">→</span>}
                <span className="diagram-step">{part}</span>
              </span>
            ))}
          </div>
        )
      })}
    </div>
  )
}

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  let k = 0

  while (i < lines.length) {
    const line = lines[i]

    if (!line.trim()) {
      i++
      continue
    }

    if (line.startsWith('```')) {
      const lang = line.slice(3).trim()
      const buf: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) {
        buf.push(lines[i])
        i++
      }
      i++
      const code = buf.join('\n')
      if (lang === 'diagram') blocks.push(<Diagram key={k++} source={code} />)
      else
        blocks.push(
          <pre key={k++}>
            <code>{code}</code>
          </pre>,
        )
      continue
    }

    if (line.startsWith(':::')) {
      const kind = line.slice(3).trim() || 'note'
      const buf: string[] = []
      i++
      while (i < lines.length && lines[i].trim() !== ':::') {
        buf.push(lines[i])
        i++
      }
      i++
      blocks.push(
        <div key={k++} className={`callout ${kind === 'warning' ? 'warning' : ''}`}>
          <Markdown source={buf.join('\n')} />
        </div>,
      )
      continue
    }

    if (/^#{1,3} /.test(line)) {
      const level = line.match(/^#+/)![0].length
      const text = line.replace(/^#{1,3} /, '')
      const Tag = (`h${level}` as 'h1' | 'h2' | 'h3')
      blocks.push(<Tag key={k++}>{inline(text, `h${k}`)}</Tag>)
      i++
      continue
    }

    if (line.startsWith('|') && i + 1 < lines.length && /^\|?\s*-+/.test(lines[i + 1])) {
      const rows: string[][] = []
      while (i < lines.length && lines[i].startsWith('|')) {
        if (!/^\|?\s*-+/.test(lines[i])) {
          rows.push(
            lines[i]
              .split('|')
              .slice(1, -1)
              .map((c) => c.trim()),
          )
        }
        i++
      }
      const [head, ...body] = rows
      blocks.push(
        <table key={k++}>
          <thead>
            <tr>
              {head?.map((c, idx) => (
                <th key={idx}>{inline(c, `th${idx}`)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((row, r) => (
              <tr key={r}>
                {row.map((c, idx) => (
                  <td key={idx}>{inline(c, `td${r}-${idx}`)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>,
      )
      continue
    }

    if (/^\s*[-*] /.test(line) || /^\s*\d+\. /.test(line)) {
      const ordered = /^\s*\d+\. /.test(line)
      const items: string[] = []
      while (i < lines.length && (ordered ? /^\s*\d+\. /.test(lines[i]) : /^\s*[-*] /.test(lines[i]))) {
        items.push(lines[i].replace(ordered ? /^\s*\d+\. / : /^\s*[-*] /, ''))
        i++
      }
      const List = ordered ? 'ol' : 'ul'
      blocks.push(
        <List key={k++}>
          {items.map((item, idx) => (
            <li key={idx}>{inline(item, `li${idx}`)}</li>
          ))}
        </List>,
      )
      continue
    }

    if (line.startsWith('> ')) {
      const buf: string[] = []
      while (i < lines.length && lines[i].startsWith('> ')) {
        buf.push(lines[i].slice(2))
        i++
      }
      blocks.push(
        <blockquote key={k++} className="callout">
          {inline(buf.join(' '), `q${k}`)}
        </blockquote>,
      )
      continue
    }

    const buf: string[] = [line]
    i++
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith('#') &&
      !lines[i].startsWith('```') &&
      !lines[i].startsWith(':::') &&
      !lines[i].startsWith('|') &&
      !/^\s*[-*] /.test(lines[i]) &&
      !/^\s*\d+\. /.test(lines[i])
    ) {
      buf.push(lines[i])
      i++
    }
    blocks.push(<p key={k++}>{inline(buf.join(' '), `p${k}`)}</p>)
  }

  return <div className="prose">{blocks}</div>
}
