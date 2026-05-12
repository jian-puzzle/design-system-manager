import { useRef, useState, type DragEvent } from 'react'
import { Upload, X } from 'lucide-react'
import type { ItemKind } from '../lib/types'
import { api } from '../lib/api'
import { useToast } from './Toast'

interface Props {
  kind: ItemKind
  onClose: () => void
  onUploaded: () => void
}

export function UploadDialog({ kind, onClose, onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState(false)
  const { push } = useToast()

  async function handleFiles(files: FileList | File[]) {
    if (!files || files.length === 0) return
    setBusy(true)
    try {
      const list = Array.from(files)
      const res = await api.upload(kind, list)
      push(`Imported ${res.created.length} file${res.created.length === 1 ? '' : 's'}`)
      onUploaded()
    } catch (err: any) {
      push(`Upload failed: ${err.message ?? err}`)
    } finally {
      setBusy(false)
    }
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDrag(false)
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files)
  }

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.currentTarget === e.target) onClose()
      }}
    >
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-titlebar">
          <strong>Add to {kind}</strong>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={14} />
          </button>
        </div>
        <div className="modal-body">
          <div
            className={'dropzone' + (drag ? ' drag' : '')}
            onDragOver={(e) => {
              e.preventDefault()
              setDrag(true)
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
          >
            <Upload size={20} />
            <div className="dropzone-title">
              {busy ? 'Uploading…' : 'Drop files here or click to browse'}
            </div>
            <div className="dropzone-hint">
              Accepted: .md, .tsx, .jsx, .html, .css, .json, .png, .jpg, .svg
            </div>
          </div>
          <input
            ref={inputRef}
            type="file"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <div className="note">
            Files are routed to <code>design-system/{kind}/</code> based on extension. A starter <code>.md</code> is
            scaffolded for new components / templates.
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary btn-md" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
