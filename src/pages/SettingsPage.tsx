import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useToast } from '../components/Toast'

export function SettingsPage() {
  const [pat, setPat] = useState('')
  const [patSet, setPatSet] = useState(false)
  const [folderPath, setFolderPath] = useState('')
  const [busy, setBusy] = useState(false)
  const [importBusy, setImportBusy] = useState(false)
  const [fileKey, setFileKey] = useState('')
  const [nodeId, setNodeId] = useState('')
  const { push } = useToast()

  useEffect(() => {
    api
      .settingsGet()
      .then((s) => {
        setPatSet(s.figmaPatSet)
        setFolderPath(s.designSystemPath)
      })
      .catch((err) => console.error(err))
  }, [])

  async function savePat() {
    setBusy(true)
    try {
      await api.settingsSet({ figmaPat: pat })
      setPatSet(true)
      setPat('')
      push('Figma token saved')
    } catch (err: any) {
      push('Save failed: ' + (err.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  async function importFromFigma() {
    if (!fileKey) {
      push('File key required')
      return
    }
    setImportBusy(true)
    try {
      const res = await api.figmaImport({
        fileKey: fileKey.trim(),
        nodeId: nodeId.trim() || undefined,
      })
      push(
        `Imported ${res.importedTokens.length} token${res.importedTokens.length === 1 ? '' : 's'} and ${res.importedComponents.length} component${res.importedComponents.length === 1 ? '' : 's'}`,
      )
    } catch (err: any) {
      push('Import failed: ' + (err.message ?? err))
    } finally {
      setImportBusy(false)
    }
  }

  return (
    <main className="content">
      <header className="hero">
        <div className="hero-eyebrow">Settings</div>
        <h1 className="hero-title">Configure your studio.</h1>
        <p className="hero-subtitle">
          The design system folder is the source of truth. Connect Figma to import color and text
          styles directly into <code>design-system/tokens/</code>.
        </p>
      </header>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Workspace</h2>
          <span className="section-source">~/.design-system-manager/config.json</span>
        </div>
        <div
          style={{
            padding: 'var(--space-lg)',
            border: '1px solid var(--outline-most-subdue)',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--surface-base)',
          }}
        >
          <div className="token">design-system folder</div>
          <code style={{ display: 'block', marginTop: 8 }}>{folderPath || 'Loading…'}</code>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Figma</h2>
          <span className="section-source">figma.md</span>
        </div>
        <p className="subsection-desc">
          Paste a{' '}
          <a
            href="https://help.figma.com/hc/en-us/articles/8085703771159-Manage-personal-access-tokens"
            target="_blank"
            rel="noreferrer"
          >
            Figma personal access token
          </a>
          . The token is stored on the server (never sent to the browser after this) and is used to
          fetch styles via the Figma REST API.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', maxWidth: '32rem' }}>
          <label className="col">
            <span className="token">PAT (figd_…)</span>
            <input
              className="input"
              type="password"
              placeholder={patSet ? '••••••••  (token already set — paste a new one to replace)' : 'figd_...'}
              value={pat}
              onChange={(e) => setPat(e.target.value)}
            />
          </label>
          <div>
            <button
              type="button"
              className="btn btn-primary btn-md"
              onClick={savePat}
              disabled={busy || !pat}
            >
              {busy ? 'Saving…' : 'Save token'}
            </button>
          </div>
        </div>

        <h3 className="subsection-title" style={{ marginTop: 'var(--space-3xl)' }}>
          Import from a Figma file
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', maxWidth: '32rem' }}>
          <label className="col">
            <span className="token">file key</span>
            <input
              className="input"
              placeholder="abcDEF123…"
              value={fileKey}
              onChange={(e) => setFileKey(e.target.value)}
            />
          </label>
          <label className="col">
            <span className="token">node id (optional)</span>
            <input
              className="input"
              placeholder="123:456"
              value={nodeId}
              onChange={(e) => setNodeId(e.target.value)}
            />
          </label>
          <div>
            <button
              type="button"
              className="btn btn-primary btn-md"
              onClick={importFromFigma}
              disabled={importBusy || !patSet || !fileKey}
            >
              {importBusy ? 'Importing…' : 'Import styles'}
            </button>
          </div>
          {!patSet && (
            <div className="note">Save a Figma personal access token first to enable import.</div>
          )}
        </div>
      </section>
    </main>
  )
}
