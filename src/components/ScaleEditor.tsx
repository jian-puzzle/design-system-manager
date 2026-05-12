import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { Edit3, Save, X, Trash2, Plus } from 'lucide-react'
import type { ItemDetail } from '../lib/types'
import { api } from '../lib/api'
import { useToast } from './Toast'
import {
  applyScale,
  buildJsonScale,
  entriesWithUses,
  isValidScaleName,
  isValidScaleValue,
  renderScaleMarkdownTable,
  type ScaleEntry,
} from '../lib/scales'
import { useConfirm } from './ConfirmDialog'
import { augmentRemWithPx, REM_ROOT_FONT_SIZE_PX } from '../lib/resolveCssVar'

export type PreviewKind = 'square' | 'bar' | 'height' | 'icon'

export interface ScaleEditorProps {
  detail: ItemDetail
  onSaved: () => void
  /** CSS variable prefix, e.g. 'radius' produces `--radius-{name}`. */
  prefix: string
  /** Top-level key in the JSON document holding the scale object. */
  jsonKey: string
  /** Optional section header to scope markdown table reads/writes. */
  mdSection?: string
  /** Visualization shown both in the preview row and the table preview chip. */
  previewKind: PreviewKind
  /** Title for the Tokens section. */
  title?: string
  /** Description shown above the editor table. */
  description?: string
  /** Title for the preview row above. */
  previewTitle?: string
  /** Description shown above the preview row. */
  previewDescription?: string
  /** Default value used when adding a new token. */
  defaultValue?: string
  /** Heading text rendered above this whole block. */
  showSectionWrappers?: boolean
}

const emToPx = (raw: string): string => {
  const v = raw.trim()
  if (v === '0') return '0px'
  if (v.endsWith('px')) return v
  if (v.endsWith('em')) return `${Math.round(parseFloat(v) * REM_ROOT_FONT_SIZE_PX)}px`
  return v
}

const formatValueWithPx = (value: string): string => {
  const v = value.trim()
  if (v === '0' || v.endsWith('px')) return v
  if (v.endsWith('rem')) return augmentRemWithPx(v)
  if (v.endsWith('em')) return `${v} · ${emToPx(v)}`
  return v
}

interface PreviewProps {
  value: string
  prefix: string
  name: string
  kind: PreviewKind
}

function PreviewChip({ value, prefix, name, kind }: PreviewProps) {
  const cssVar = `var(--${prefix}-${name})`
  switch (kind) {
    case 'square': {
      const style: CSSProperties = { borderRadius: cssVar }
      return <div className="scale-preview-chip scale-preview-square" style={style} />
    }
    case 'bar': {
      const style: CSSProperties = { width: cssVar }
      return (
        <div className="scale-preview-bar-frame">
          <div className="scale-preview-bar-fill" style={style} />
        </div>
      )
    }
    case 'height': {
      const style: CSSProperties = { height: cssVar, minHeight: cssVar }
      return (
        <div className="scale-preview-height" style={style}>
          <span className="scale-preview-height-label">Aa</span>
        </div>
      )
    }
    case 'icon': {
      const style: CSSProperties = {
        width: cssVar,
        height: cssVar,
        minWidth: cssVar,
        minHeight: cssVar,
      }
      return <div className="scale-preview-icon" style={style} />
    }
    default:
      return null
  }
  void value
}

function RowChip({ name, prefix, kind }: { name: string; prefix: string; kind: PreviewKind }) {
  const cssVar = `var(--${prefix}-${name})`
  switch (kind) {
    case 'square':
      return <span className="scale-row-chip" style={{ borderRadius: cssVar }} />
    case 'bar':
      return (
        <span className="scale-row-bar">
          <span className="scale-row-bar-fill" style={{ width: cssVar }} />
        </span>
      )
    case 'height':
      return (
        <span
          className="scale-row-height"
          style={{ height: cssVar, minHeight: cssVar }}
        />
      )
    case 'icon':
      return (
        <span
          className="scale-row-icon"
          style={{ width: cssVar, height: cssVar, minWidth: cssVar, minHeight: cssVar }}
        />
      )
  }
}

interface DraftRow {
  name: string
  value: string
  use: string
}

export function ScaleEditor({
  detail,
  onSaved,
  prefix,
  jsonKey,
  mdSection,
  previewKind,
  title = 'Tokens',
  description,
  previewTitle = 'Preview',
  previewDescription,
  defaultValue = '0.5rem',
  showSectionWrappers = true,
}: ScaleEditorProps) {
  const initial = entriesWithUses(detail.json, detail.md ?? '', jsonKey, mdSection)
  const [entries, setEntries] = useState<ScaleEntry[]>(initial)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<DraftRow>({ name: '', value: '', use: '' })
  const [busy, setBusy] = useState(false)
  const addedIdsRef = useRef<Set<string>>(new Set())
  const baselineRef = useRef<ScaleEntry[]>(initial)
  const { push } = useToast()
  const confirm = useConfirm()

  useEffect(() => {
    const fresh = entriesWithUses(detail.json, detail.md ?? '', jsonKey, mdSection)
    setEntries(fresh)
    baselineRef.current = fresh
    addedIdsRef.current.clear()
    setEditingId(null)
  }, [detail.mtime, jsonKey, mdSection])

  function startEdit(name: string) {
    if (editingId && editingId !== name) cancelEdit()
    const row = entries.find((e) => e.name === name)
    if (!row) return
    baselineRef.current = entries.map((e) => ({ ...e }))
    setEditingId(name)
    setDraft({ name: row.name, value: row.value, use: row.use ?? '' })
  }

  function cancelEdit() {
    if (!editingId) return
    const wasAdded = addedIdsRef.current.has(editingId)
    if (wasAdded) {
      const next = entries.filter((e) => e.name !== editingId)
      setEntries(next)
      applyScale(prefix, next, entries)
      addedIdsRef.current.delete(editingId)
    } else {
      setEntries(baselineRef.current.map((e) => ({ ...e })))
      applyScale(prefix, baselineRef.current)
    }
    setEditingId(null)
    setDraft({ name: '', value: '', use: '' })
  }

  function setDraftName(raw: string) {
    setDraft((d) => ({ ...d, name: raw.toLowerCase().replace(/\s+/g, '-') }))
  }
  function setDraftValue(raw: string) {
    setDraft((d) => ({ ...d, value: raw }))
    if (editingId && isValidScaleValue(raw)) {
      const live = entries.map((e) =>
        e.name === editingId ? { ...e, value: raw.trim() } : e,
      )
      applyScale(prefix, live, baselineRef.current)
    }
  }
  function setDraftUse(raw: string) {
    setDraft((d) => ({ ...d, use: raw }))
  }

  async function persist(next: ScaleEntry[], previous: ScaleEntry[]) {
    const jsonFile = detail.files.find((f) => f.ext === '.json')
    const mdFile = detail.files.find((f) => f.ext === '.md')
    const newJson = buildJsonScale(detail.json, next, jsonKey)
    const newJsonStr = JSON.stringify(newJson, null, 2) + '\n'
    const prevMd = detail.md ?? `# ${detail.name}\n`
    const newMd = renderScaleMarkdownTable(
      prevMd,
      next,
      ['Token', 'Value', 'Use'],
      mdSection,
    )

    const tasks: Promise<unknown>[] = []
    if (jsonFile) tasks.push(api.saveFile('tokens', detail.name, jsonFile.path, newJsonStr))
    if (mdFile && newMd !== prevMd) tasks.push(api.saveFile('tokens', detail.name, mdFile.path, newMd))
    await Promise.all(tasks)
    applyScale(prefix, next, previous)
  }

  async function commitEdit() {
    if (!editingId) return
    const trimmedName = draft.name.trim().toLowerCase()
    const trimmedVal = draft.value.trim()
    if (!isValidScaleName(trimmedName)) {
      push(`Invalid token name: "${draft.name}". Use lowercase letters, digits, dashes.`)
      return
    }
    if (!isValidScaleValue(trimmedVal)) {
      push(`Invalid value: "${draft.value}". Use a CSS length like 0.5rem, 8px, or 0.`)
      return
    }
    const collision = entries.find((e) => e.name === trimmedName && e.name !== editingId)
    if (collision) {
      push(`Token "--${prefix}-${trimmedName}" already exists.`)
      return
    }

    const next: ScaleEntry[] = entries.map((e) =>
      e.name === editingId ? { name: trimmedName, value: trimmedVal, use: draft.use.trim() } : e,
    )

    setBusy(true)
    try {
      await persist(next, baselineRef.current)
      setEntries(next)
      baselineRef.current = next
      addedIdsRef.current.delete(editingId)
      setEditingId(null)
      setDraft({ name: '', value: '', use: '' })
      push(`--${prefix}-${trimmedName} saved`)
      onSaved()
    } catch (err: any) {
      push('Save failed: ' + (err?.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  async function deleteEntry(name: string) {
    const ok = await confirm({
      title: `Delete --${prefix}-${name}?`,
      message: (
        <>
          This removes <code>--{prefix}-{name}</code> from{' '}
          <code>{detail.name}.json</code> and <code>{detail.name}.md</code>.
          Components and tokens that reference it may break.
        </>
      ),
      confirmLabel: 'Delete token',
      danger: true,
    })
    if (!ok) return
    const next = entries.filter((e) => e.name !== name)
    const previous = entries.map((e) => ({ ...e }))
    setBusy(true)
    try {
      await persist(next, previous)
      setEntries(next)
      baselineRef.current = next
      addedIdsRef.current.delete(name)
      if (editingId === name) {
        setEditingId(null)
        setDraft({ name: '', value: '', use: '' })
      }
      push(`--${prefix}-${name} deleted`)
      onSaved()
    } catch (err: any) {
      push('Delete failed: ' + (err?.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  function addEntry() {
    if (editingId) cancelEdit()
    const taken = new Set(entries.map((e) => e.name))
    let i = 1
    let placeholder = 'new'
    while (taken.has(placeholder)) {
      i += 1
      placeholder = `new-${i}`
    }
    const next: ScaleEntry[] = [
      ...entries,
      { name: placeholder, value: defaultValue, use: '' },
    ]
    baselineRef.current = entries.map((e) => ({ ...e }))
    addedIdsRef.current.add(placeholder)
    setEntries(next)
    applyScale(prefix, next, baselineRef.current)
    setEditingId(placeholder)
    setDraft({ name: placeholder, value: defaultValue, use: '' })
  }

  const previewBlock = (
    <div className="subsection" style={{ marginBottom: 'var(--space-3xl)' }}>
      <h4 className="subsection-subtitle">{previewTitle}</h4>
      {previewDescription && <p className="subsection-desc">{previewDescription}</p>}
      <div className={'scale-preview-row scale-preview-row-' + previewKind}>
        {entries.map((e) => (
          <div className="scale-preview-cell" key={e.name}>
            <div className="scale-preview-chip-wrap">
              <PreviewChip value={e.value} prefix={prefix} name={e.name} kind={previewKind} />
            </div>
            <div className="scale-preview-meta">
              <code className="scale-preview-token">--{prefix}-{e.name}</code>
              <span className="scale-preview-value">{formatValueWithPx(e.value)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const tableBlock = (
    <div className="subsection">
      <h4 className="subsection-subtitle">{title}</h4>
      {description && <p className="subsection-desc">{description}</p>}
      <div className="hue-table scale-edit-table">
        <div className="hue-table-head">
          <div>Name</div>
          <div>Preview</div>
          <div>Value</div>
          <div>Use</div>
          <div className="hue-table-actions-head">Actions</div>
        </div>

        {entries.map((row) => {
          const isEditing = editingId === row.name
          const displayName = isEditing ? draft.name : row.name
          const displayValue = isEditing ? draft.value : row.value
          const displayUse = isEditing ? draft.use : (row.use ?? '')
          const validName = isValidScaleName(displayName.trim())
          const validValue = isValidScaleValue(displayValue.trim())
          const baselineRow = baselineRef.current.find((e) => e.name === row.name)
          const dirty =
            isEditing &&
            validName &&
            validValue &&
            (displayName.trim() !== (baselineRow?.name ?? '') ||
              displayValue.trim() !== (baselineRow?.value ?? '') ||
              displayUse !== (baselineRow?.use ?? ''))
          return (
            <div className={'hue-row-edit' + (isEditing ? ' editing' : '')} key={row.name}>
              <div className="hue-edit-name">
                {isEditing ? (
                  <input
                    type="text"
                    className="hue-edit-text"
                    value={displayName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit()
                      else if (e.key === 'Escape') cancelEdit()
                    }}
                    spellCheck={false}
                    aria-label="Token name"
                    data-invalid={validName ? undefined : 'true'}
                    autoFocus
                  />
                ) : (
                  <code className="hue-edit-token" style={{ color: 'var(--text-primary)' }}>
                    --{prefix}-{row.name}
                  </code>
                )}
              </div>
              <div className="hue-edit-color-cell">
                <RowChip name={row.name} prefix={prefix} kind={previewKind} />
              </div>
              <div>
                {isEditing ? (
                  <input
                    type="text"
                    className="hue-edit-hex"
                    value={displayValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit()
                      else if (e.key === 'Escape') cancelEdit()
                    }}
                    spellCheck={false}
                    aria-label="Value"
                    data-invalid={validValue ? undefined : 'true'}
                    style={{ textTransform: 'none' }}
                  />
                ) : (
                  <code className="hue-edit-hex-static">{formatValueWithPx(row.value)}</code>
                )}
              </div>
              <div>
                {isEditing ? (
                  <input
                    type="text"
                    className="hue-edit-text use-edit"
                    value={displayUse}
                    onChange={(e) => setDraftUse(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit()
                      else if (e.key === 'Escape') cancelEdit()
                    }}
                    spellCheck
                    placeholder="Where to use this token"
                    aria-label="Use"
                  />
                ) : (
                  <span className="token-use">
                    {row.use || <em style={{ color: 'var(--text-tertiary)' }}>—</em>}
                  </span>
                )}
              </div>
              <div className="hue-row-actions">
                {isEditing ? (
                  <>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={cancelEdit}
                      disabled={busy}
                      title="Cancel"
                      aria-label={`Cancel editing ${row.name}`}
                    >
                      <X size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn-primary"
                      onClick={commitEdit}
                      disabled={busy || !dirty}
                      title="Save"
                      aria-label={`Save ${row.name}`}
                    >
                      <Save size={14} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => startEdit(row.name)}
                      disabled={busy}
                      title="Edit"
                      aria-label={`Edit ${row.name}`}
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      onClick={() => deleteEntry(row.name)}
                      disabled={busy}
                      title="Delete"
                      aria-label={`Delete ${row.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          )
        })}

        <div className="hue-table-footer">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={addEntry}
            disabled={busy || editingId !== null}
            title="Add a token"
          >
            <Plus size={14} /> Add token
          </button>
        </div>
      </div>
    </div>
  )

  if (!showSectionWrappers) {
    return (
      <>
        {previewBlock}
        {tableBlock}
      </>
    )
  }
  return (
    <div className="color-editor">
      {previewBlock}
      {tableBlock}
    </div>
  )
}
