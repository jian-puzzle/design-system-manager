import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Copy, Edit3, Check, Download } from 'lucide-react'
import type { ItemDetail, ItemKind } from '../lib/types'
import { api } from '../lib/api'
import { LivePreview } from '../components/LivePreview'
import { SourceEditor } from '../components/SourceEditor'
import { useFsEvents } from '../lib/sse'
import { useToast } from '../components/Toast'
import { ReplaceItemFilesButton } from '../components/ReplaceItemFilesButton'
import { downloadFile } from '../lib/download'
import { componentCatalogLabel } from '../lib/componentCatalogLabel'

function basename(p: string): string {
  const idx = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'))
  return idx === -1 ? p : p.slice(idx + 1)
}

function prettifyDisplayName(name: string): string {
  const labeled = componentCatalogLabel(name)
  if (labeled !== name) return labeled
  return name.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function kindEyebrow(kind: ItemKind): string {
  if (kind === 'tokens') return 'Tokens'
  if (kind === 'components') return 'Components'
  return 'Templates'
}

const tabBodyActiveStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  minHeight: 0,
  minWidth: 0,
}
const tabBodyHiddenStyle: CSSProperties = {
  display: 'none',
}

type TabKey = 'preview' | 'markdown' | 'source'

interface Props {
  kind: ItemKind
}

export function DetailView({ kind }: Props) {
  const { name } = useParams<{ name: string }>()
  const [detail, setDetail] = useState<ItemDetail | null>(null)
  const [tab, setTab] = useState<TabKey>('preview')
  const [editing, setEditing] = useState(false)

  const load = useCallback(async () => {
    if (!name) return
    try {
      const d = await api.get(kind, name)
      setDetail(d)
    } catch (err) {
      console.error('Failed to load detail', err)
    }
  }, [kind, name])

  useEffect(() => {
    setEditing(false)
    setTab('preview')
    load()
  }, [load])

  useFsEvents(
    useCallback(
      (e) => {
        if (e.kind === kind && e.name === name) load()
      },
      [kind, name, load],
    ),
  )

  if (!detail) {
    return (
      <main className="content">
        <div className="empty">Loading…</div>
      </main>
    )
  }

  const sourceFile = detail.files.find(
    (f) =>
      f.ext === '.tsx' ||
      f.ext === '.jsx' ||
      f.ext === '.html' ||
      (kind === 'tokens' && f.ext === '.json'),
  )
  const mdFile = detail.files.find((f) => f.ext === '.md')

  const showPreview = !!detail.code || !!detail.json

  return (
    <main className="content detail-view">
      <header className="hero" style={{ marginBottom: 'var(--space-3xl)', paddingBottom: 'var(--space-2xl)' }}>
        <div className="hero-eyebrow">{kindEyebrow(kind)}</div>
        <div className="detail-header">
          <h1 className="hero-title" style={{ fontSize: '2.5rem', marginBottom: 0 }}>
            {prettifyDisplayName(detail.name)}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
            <span className="section-source">{detail.source}</span>
            <CopyMdButton md={detail.md ?? ''} />
          </div>
        </div>
      </header>

      <div className="tab-bar">
        {(showPreview ? (['preview', 'markdown', 'source'] as const) : (['markdown', 'source'] as const)).map(
          (t) => (
            <button
              key={t}
              className={'tab-btn' + (tab === t ? ' active' : '')}
              onClick={() => setTab(t)}
            >
              {t === 'preview'
                ? 'WYSIWYG'
                : t === 'markdown'
                  ? 'Markdown'
                  : sourceTabLabel(sourceFile?.ext)}
            </button>
          ),
        )}
      </div>

      <div className="detail-view-panel">
        {showPreview && (
          <div
            className="detail-tab-body"
            style={tab === 'preview' ? tabBodyActiveStyle : tabBodyHiddenStyle}
            aria-hidden={tab !== 'preview'}
          >
            <LivePreview
              key={`preview-${detail.kind}-${detail.name}-${detail.mtime}`}
              detail={detail}
              onSaved={load}
              previewActive={tab === 'preview'}
            />
          </div>
        )}

        <div
          className="detail-tab-body"
          style={tab === 'markdown' ? tabBodyActiveStyle : tabBodyHiddenStyle}
          aria-hidden={tab !== 'markdown'}
        >
          <MarkdownPane
            key={editing ? `markdown-edit-${detail.name}` : `markdown-${detail.kind}-${detail.name}-${detail.mtime}`}
            detail={detail}
            editing={editing}
            onToggleEdit={() => setEditing((v) => !v)}
            onSaved={load}
            mdFile={mdFile?.path}
          />
        </div>

        {sourceFile && (
          <div
            className="detail-tab-body"
            style={tab === 'source' ? tabBodyActiveStyle : tabBodyHiddenStyle}
            aria-hidden={tab !== 'source'}
          >
            <SourceEditor
              detail={detail}
              file={sourceFile.path}
              ext={sourceFile.ext}
              onSaved={load}
            />
          </div>
        )}
      </div>
    </main>
  )
}

function sourceTabLabel(ext?: string) {
  switch (ext) {
    case '.json':
      return 'JSON'
    case '.tsx':
      return 'TSX'
    case '.jsx':
      return 'JSX'
    case '.html':
      return 'HTML'
    case '.css':
      return 'CSS'
    default:
      return 'Source'
  }
}

function CopyMdButton({ md }: { md: string }) {
  const [copied, setCopied] = useState(false)
  const { push } = useToast()
  return (
    <button
      type="button"
      className="btn btn-secondary btn-sm"
      onClick={async () => {
        if (!md) return
        try {
          await navigator.clipboard.writeText(md)
          setCopied(true)
          push('Markdown copied')
          setTimeout(() => setCopied(false), 1500)
        } catch {
          push('Copy failed')
        }
      }}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? 'Copied' : 'Copy as MD'}
    </button>
  )
}

function MarkdownPane({
  detail,
  editing,
  onToggleEdit,
  onSaved,
  mdFile,
}: {
  detail: ItemDetail
  editing: boolean
  onToggleEdit: () => void
  onSaved: () => void | Promise<void>
  mdFile?: string
}) {
  const [draft, setDraft] = useState(detail.md ?? '')
  const [busy, setBusy] = useState(false)
  const { push } = useToast()
  useEffect(() => {
    if (!editing) setDraft(detail.md ?? '')
  }, [detail.md, detail.name, detail.mtime, editing])

  async function save() {
    if (!mdFile) return
    setBusy(true)
    try {
      await api.saveFile(detail.kind, detail.name, mdFile, draft)
      push('Saved')
      await Promise.resolve(onSaved())
      onToggleEdit()
    } catch (err: any) {
      push('Save failed: ' + (err.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  if (!detail.md && !editing) {
    return (
      <div className="markdown-pane markdown-pane--empty empty">
        <p>No markdown file yet.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', alignItems: 'center', marginTop: 'var(--space-md)' }}>
          <ReplaceItemFilesButton detail={detail} onDone={onSaved} disabled={busy} />
          {mdFile && (
            <button className="btn btn-primary btn-sm" type="button" onClick={onToggleEdit}>
              Create
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={'markdown-pane' + (editing ? ' markdown-pane--editing' : ' markdown-pane--read')}>
      <div className="markdown-pane-toolbar">
        {!editing && (
          <>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                downloadFile(
                  mdFile ? basename(mdFile) : `${detail.name}.md`,
                  detail.md ?? '',
                  'text/markdown',
                )
              }
              disabled={!detail.md}
              title="Download markdown"
            >
              <Download size={14} /> Download
            </button>
            <ReplaceItemFilesButton detail={detail} onDone={onSaved} disabled={busy} />
          </>
        )}
        {editing ? (
          <>
            <button className="btn btn-secondary btn-sm" onClick={onToggleEdit} disabled={busy}>
              Cancel
            </button>
            <button className="btn btn-primary btn-sm" onClick={save} disabled={busy || !mdFile}>
              {busy ? 'Saving…' : 'Save'}
            </button>
          </>
        ) : (
          <button className="btn btn-secondary btn-sm" onClick={onToggleEdit} disabled={!mdFile}>
            <Edit3 size={14} /> Edit
          </button>
        )}
      </div>
      {editing ? (
        <textarea
          className="markdown-pane-textarea"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          spellCheck={false}
        />
      ) : (
        <div className="md markdown-pane-read">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{detail.md ?? ''}</ReactMarkdown>
        </div>
      )}
    </div>
  )
}
