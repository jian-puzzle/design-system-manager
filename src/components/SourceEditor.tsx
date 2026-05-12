import { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'
import { Edit3, Download } from 'lucide-react'
import type { ItemDetail } from '../lib/types'
import { api } from '../lib/api'
import { useToast } from './Toast'
import { ReplaceItemFilesButton } from './ReplaceItemFilesButton'
import { downloadFile, mimeForExt } from '../lib/download'

function basename(p: string): string {
  const idx = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'))
  return idx === -1 ? p : p.slice(idx + 1)
}

interface Props {
  detail: ItemDetail
  file: string
  ext: string
  onSaved: () => void | Promise<void>
}

export function SourceEditor({ detail, file, ext, onSaved }: Props) {
  const initial =
    ext === '.json'
      ? JSON.stringify(detail.json ?? {}, null, 2)
      : detail.code ?? ''
  const [code, setCode] = useState(initial)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const { push } = useToast()

  useEffect(() => {
    setCode(initial)
    setEditing(false)
  }, [initial, file])

  /* When another file in the same item changes (e.g. Button.md saved from Preview), reload read-only buffer from disk. */
  useEffect(() => {
    if (editing) return
    setCode(initial)
  }, [detail.mtime, initial, editing])

  async function save() {
    setBusy(true)
    try {
      await api.saveFile(detail.kind, detail.name, file, code)
      push('Saved')
      setEditing(false)
      await Promise.resolve(onSaved())
    } catch (err: any) {
      push('Save failed: ' + (err.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  function cancel() {
    setCode(initial)
    setEditing(false)
  }

  const lang = monacoLang(ext)
  const dirty = code !== initial

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-md)',
          gap: 'var(--space-sm)',
        }}
      >
        <div className="token">{basename(file)}</div>
        <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
          {!editing && (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => downloadFile(basename(file), code, mimeForExt(ext))}
                title={`Download ${basename(file)}`}
              >
                <Download size={14} /> Download
              </button>
              <ReplaceItemFilesButton detail={detail} onDone={onSaved} disabled={busy} />
            </>
          )}
          {editing ? (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={cancel}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={save}
                disabled={busy || !dirty}
              >
                {busy ? 'Saving…' : 'Save'}
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setEditing(true)}
            >
              <Edit3 size={14} />
              Edit
            </button>
          )}
        </div>
      </div>
      <div
        className={'sp-wrap source-editor ' + (editing ? 'is-edit' : 'is-view')}
        style={{ overflow: 'hidden' }}
      >
        <Editor
          key={editing ? 'edit' : `view-${detail.mtime}`}
          height="60vh"
          language={lang}
          theme="vs-dark"
          value={code}
          onChange={(v) => editing && setCode(v ?? '')}
          options={{
            readOnly: !editing,
            domReadOnly: !editing,
            minimap: { enabled: false },
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 13,
            lineNumbers: editing ? 'on' : 'off',
            glyphMargin: false,
            folding: editing,
            lineDecorationsWidth: editing ? 8 : 16,
            lineNumbersMinChars: editing ? 3 : 0,
            wordWrap: 'on',
            tabSize: 2,
            automaticLayout: true,
            renderLineHighlight: editing ? 'line' : 'none',
            scrollBeyondLastLine: false,
            occurrencesHighlight: editing ? 'singleFile' : 'off',
            selectionHighlight: editing,
            renderWhitespace: editing ? 'selection' : 'none',
            contextmenu: editing,
            cursorBlinking: editing ? 'blink' : 'solid',
            cursorWidth: editing ? 2 : 0,
            scrollbar: {
              vertical: 'auto',
              horizontal: 'auto',
              useShadows: false,
              verticalScrollbarSize: 6,
              horizontalScrollbarSize: 6,
            },
          }}
        />
      </div>
    </div>
  )
}

function monacoLang(ext: string): string {
  switch (ext) {
    case '.tsx':
      return 'typescript'
    case '.jsx':
      return 'javascript'
    case '.ts':
      return 'typescript'
    case '.js':
      return 'javascript'
    case '.html':
      return 'html'
    case '.css':
      return 'css'
    case '.json':
      return 'json'
    case '.md':
      return 'markdown'
    default:
      return 'plaintext'
  }
}
