import { useRef, useState } from 'preact/hooks'
import { UpdatePanel } from './UpdatePanel'

function runAction(id: string, fallbackId?: string) {
  (document.getElementById(id) ?? (fallbackId ? document.getElementById(fallbackId) : null))?.click()
}

export function AppBar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuToggle = useRef<HTMLButtonElement>(null)

  return <header className="app-bar">
    <span className="app-bar-title">Generative 42</span>
    <button
      type="button"
      className="app-menu-toggle"
      ref={menuToggle}
      aria-label="Application menu"
      aria-expanded={menuOpen}
      aria-controls="app-menu-nav"
      onClick={() => setMenuOpen(!menuOpen)}
      onKeyDown={(event) => { if (event.key === 'Escape') setMenuOpen(false) }}
    >☰</button>
    <nav
      id="app-menu-nav"
      className={menuOpen ? 'app-menu-nav is-open' : 'app-menu-nav'}
      aria-label="Application menu"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        setMenuOpen(false)
        menuToggle.current?.focus()
      }}
    >
      <details className="app-menu-group" open={menuOpen || undefined}>
        <summary>File</summary>
        <div className="app-menu-items">
          <button type="button" onClick={() => runAction('share-generation', 'copy-generation-link')}>Share…</button>
          <button type="button" onClick={() => runAction('copy-generation-link')}>Copy link</button>
          <button type="button" onClick={() => runAction('download-artwork')}>Download artwork</button>
          <button type="button" onClick={() => runAction('export-image-archive')}>Export uploaded images…</button>
        </div>
      </details>
      <details className="app-menu-group" open={menuOpen || undefined}>
        <summary>App</summary>
        <UpdatePanel />
      </details>
    </nav>
  </header>
}
