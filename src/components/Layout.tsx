import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useTheme } from '../lib/theme-context'
import { useProgress } from '../lib/progress-context'
import { lessons, labs } from '../content/catalog'

const links = [
  ['/', 'Home'],
  ['/curriculum', 'Curriculum'],
  ['/roadmap', 'Roadmap'],
  ['/labs', 'Labs'],
  ['/challenges', 'Challenges'],
  ['/flashcards', 'Flashcards'],
  ['/dashboard', 'Dashboard'],
  ['/glossary', 'Glossary'],
] as const

export function Layout() {
  const { theme, toggle } = useTheme()
  const { state } = useProgress()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const done = state.completedLessons.length

  return (
    <div className="app-shell">
      <a
        className="skip"
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to content
      </a>
      <header className="topbar">
        <NavLink to="/" className="brand">
          <span className="brand-mark">AI</span>
          AI Security Academy
        </NavLink>
        <button className="icon-btn menu-btn" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="primary-nav" aria-label={open ? 'Close menu' : 'Open menu'}>
          Menu
        </button>

        <nav id="primary-nav" className={`nav ${open ? 'open' : ''}`} aria-label="Primary">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="top-actions">
          <form
            className="search-form"
            onSubmit={(e) => {
              e.preventDefault()
              if (query.trim()) {
                navigate(`/search?q=${encodeURIComponent(query.trim())}`)
                setQuery('')
              }
            }}
          >
            <input
              type="search"
              aria-label="Search lessons"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="icon-btn" type="submit">
              Search
            </button>
          </form>
          <button className="icon-btn" onClick={toggle} aria-label="Toggle color theme">
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <span>
            {done}/{lessons.length} lessons · {state.completedLabs.length}/{labs.length} labs
          </span>
          <span>
            <Link to="/placement">Placement</Link>
            {' · '}
            <Link to="/cheatsheets">Cheat sheets</Link>
            {' · '}
            <Link to="/resources">Resources</Link>
            {' · '}
            <Link to="/scoreboard">Scoreboard</Link>
          </span>
        </div>
      </footer>
    </div>
  )
}
