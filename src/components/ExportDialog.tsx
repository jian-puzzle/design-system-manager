import { useState } from 'react'
import { X, FileText, Archive } from 'lucide-react'
import { api } from '../lib/api'

export function ExportDialog({ onClose }: { onClose: () => void }) {
  const [format, setFormat] = useState<'md' | 'zip'>('md')

  function download() {
    window.location.href = api.exportUrl(format)
    onClose()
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
          <strong>Export design system</strong>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={14} />
          </button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-secondary)' }}>
            Generate a portable bundle for AI tools or sharing. Both formats are produced from the live
            <code style={{ marginLeft: 4, marginRight: 4 }}>design-system/</code>folder on disk.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <FormatCard
              icon={<FileText size={16} />}
              label="Single .md"
              hint="One structured markdown file: tokens, then each component & template with props, variants, usage. Best for pasting into Cursor / ChatGPT."
              active={format === 'md'}
              onClick={() => setFormat('md')}
            />
            <FormatCard
              icon={<Archive size={16} />}
              label=".zip bundle"
              hint="The raw design-system/ folder zipped. Perfect for committing or handing to other tools that read multiple files."
              active={format === 'zip'}
              onClick={() => setFormat('zip')}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary btn-md" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary btn-md" onClick={download}>
            Download
          </button>
        </div>
      </div>
    </div>
  )
}

function FormatCard({
  icon,
  label,
  hint,
  active,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  hint: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        flex: 1,
        textAlign: 'left',
        padding: 'var(--space-md)',
        background: 'var(--surface-base)',
        border: `1px solid ${active ? 'var(--accent-positive-base)' : 'var(--outline-most-subdue)'}`,
        borderRadius: 'var(--radius-sm)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-sm)',
        cursor: 'pointer',
        transition: 'border-color 150ms ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--text-highlight)', fontWeight: 'var(--font-medium)' }}>
        {icon}
        {label}
      </div>
      <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--type-label-size)', lineHeight: 1.5 }}>{hint}</div>
    </button>
  )
}
