import { useRef, useState } from 'preact/hooks'
import { exportAsJpeg } from '../export-format'
import { updateStatus } from '../pwa/update-state'
import { UpdatePanel } from './UpdatePanel'

function runAction(id: string, fallbackId?: string) {
  (document.getElementById(id) ?? (fallbackId ? document.getElementById(fallbackId) : null))?.click()
}

export function AppBar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuToggle = useRef<HTMLButtonElement>(null)
  const updateAvailable = updateStatus.value === 'ready'

  return <header className="app-bar">
    <span className="app-bar-title">Generative 42</span>
    <button
      type="button"
      className="app-menu-toggle"
      ref={menuToggle}
      aria-label={updateAvailable ? 'Application menu, update available' : 'Application menu'}
      aria-expanded={menuOpen}
      aria-controls="app-menu-nav"
      onClick={() => setMenuOpen(!menuOpen)}
      onKeyDown={(event) => { if (event.key === 'Escape') setMenuOpen(false) }}
    >☰{updateAvailable && <span className="app-menu-update-dot" aria-hidden="true" />}</button>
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
          <div className="app-menu-share-row">
            <button type="button" onClick={() => runAction('share-generation', 'copy-generation-link')}>Share…</button>
            <label className="app-menu-share-format"><span>Share format</span>
              <select aria-label="Share as" value={exportAsJpeg.value ? 'jpg' : 'png'} onChange={(event) => { exportAsJpeg.value = event.currentTarget.value === 'jpg' }}>
                <option value="png">PNG</option>
                <option value="jpg">JPG</option>
              </select>
            </label>
          </div>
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
