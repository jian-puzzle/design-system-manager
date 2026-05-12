import { useEffect, useRef, useState } from 'react'
import { Edit3, Save, X, Trash2, Plus } from 'lucide-react'
import type { ItemDetail } from '../lib/types'
import { api } from '../lib/api'
import { useToast } from './Toast'
import { useConfirm } from './ConfirmDialog'
import {
  applyNeutrals,
  buildColorsJsonNeutrals,
  isValidHueName,
  neutralsFromJson,
  normalizeHex,
  renderColorsMarkdownNeutrals,
  type NeutralEntry,
} from '../lib/colors'

interface Props {
  detail: ItemDetail
  onSaved: () => void
}

interface DraftRow {
  name: string
  hex: string
}

export function NeutralsEditor({ detail, onSaved }: Props) {
  const initial = neutralsFromJson(detail.json)
  const [neutrals, setNeutrals] = useState<NeutralEntry[]>(initial)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<DraftRow>({ name: '', hex: '' })
  const [busy, setBusy] = useState(false)
  const addedIdsRef = useRef<Set<string>>(new Set())
  const baselineRef = useRef<NeutralEntry[]>(initial)
  const { push } = useToast()
  const confirm = useConfirm()

  useEffect(() => {
    const fresh = neutralsFromJson(detail.json)
    setNeutrals(fresh)
    baselineRef.current = fresh
    addedIdsRef.current.clear()
    setEditingId(null)
  }, [detail.mtime])

  const rowIds = neutrals.map((n) => n.name)

  function startEdit(name: string) {
    if (editingId && editingId !== name) cancelEdit()
    const row = neutrals.find((n) => n.name === name)
    if (!row) return
    baselineRef.current = neutrals.map((n) => ({ ...n }))
    setEditingId(name)
    setDraft({ name: row.name, hex: row.hex })
  }

  function cancelEdit() {
    if (!editingId) return
    const wasAdded = addedIdsRef.current.has(editingId)
    if (wasAdded) {
      const next = neutrals.filter((n) => n.name !== editingId)
      setNeutrals(next)
      applyNeutrals(next, neutrals)
      addedIdsRef.current.delete(editingId)
    } else {
      setNeutrals(baselineRef.current.map((n) => ({ ...n })))
      applyNeutrals(baselineRef.current)
    }
    setEditingId(null)
    setDraft({ name: '', hex: '' })
  }

  function setDraftName(raw: string) {
    setDraft((d) => ({ ...d, name: raw.toLowerCase().replace(/\s+/g, '-') }))
  }

  function setDraftHex(raw: string) {
    setDraft((d) => ({ ...d, hex: raw }))
    const normalized = normalizeHex(raw)
    if (normalized && editingId) {
      const live = neutrals.map((n) =>
        n.name === editingId ? { ...n, hex: normalized } : n,
      )
      applyNeutrals(live, baselineRef.current)
    }
  }

  async function persist(next: NeutralEntry[], previous: NeutralEntry[]) {
    const jsonFile = detail.files.find((f) => f.ext === '.json')
    const mdFile = detail.files.find((f) => f.ext === '.md')
    const newJson = buildColorsJsonNeutrals(detail.json, next)
    const newJsonStr = JSON.stringify(newJson, null, 2) + '\n'
    const prevMd = detail.md ?? ''
    const newMd = renderColorsMarkdownNeutrals(prevMd, next)

    const tasks: Promise<unknown>[] = []
    if (jsonFile) {
      tasks.push(api.saveFile('tokens', detail.name, jsonFile.path, newJsonStr))
    }
    if (mdFile && newMd !== prevMd) {
      tasks.push(api.saveFile('tokens', detail.name, mdFile.path, newMd))
    }
    await Promise.all(tasks)
    applyNeutrals(next, previous)
  }

  async function commitEdit() {
    if (!editingId) return
    const trimmedName = draft.name.trim().toLowerCase()
    if (!isValidHueName(trimmedName)) {
      push(`Invalid token name: "${draft.name}". Use lowercase letters, digits, dashes.`)
      return
    }
    const normalizedHex = normalizeHex(draft.hex)
    if (!normalizedHex) {
      push(`Invalid hex: ${draft.hex}`)
      return
    }
    const collision = neutrals.find(
      (n) => n.name === trimmedName && n.name !== editingId,
    )
    if (collision) {
      push(`Token "--${trimmedName}" already exists.`)
      return
    }

    const next: NeutralEntry[] = neutrals.map((n) =>
      n.name === editingId ? { name: trimmedName, hex: normalizedHex } : n,
    )

    setBusy(true)
    try {
      await persist(next, baselineRef.current)
      setNeutrals(next)
      baselineRef.current = next
      addedIdsRef.current.delete(editingId)
      setEditingId(null)
      setDraft({ name: '', hex: '' })
      push(`--${trimmedName} saved`)
      onSaved()
    } catch (err: any) {
      push('Save failed: ' + (err?.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  async function deleteNeutral(name: string) {
    const ok = await confirm({
      title: `Delete --${name}?`,
      message: (
        <>
          <code>--{name}</code> will be removed from <code>colors.json</code> and{' '}
          <code>colors.md</code>. Theme tokens that reference it will fall back to the
          static default in <code>tokens.css</code>.
        </>
      ),
      confirmLabel: 'Delete neutral',
      danger: true,
    })
    if (!ok) return
    const next = neutrals.filter((n) => n.name !== name)
    const previous = neutrals.map((n) => ({ ...n }))
    setBusy(true)
    try {
      await persist(next, previous)
      setNeutrals(next)
      baselineRef.current = next
      addedIdsRef.current.delete(name)
      if (editingId === name) {
        setEditingId(null)
        setDraft({ name: '', hex: '' })
      }
      push(`--${name} deleted`)
      onSaved()
    } catch (err: any) {
      push('Delete failed: ' + (err?.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  function addNeutral() {
    if (editingId) cancelEdit()
    const taken = new Set(neutrals.map((n) => n.name))
    let i = 1
    let placeholder = 'new-neutral'
    while (taken.has(placeholder)) {
      i += 1
      placeholder = `new-neutral-${i}`
    }
    const next: NeutralEntry[] = [...neutrals, { name: placeholder, hex: '#1A1A2A' }]
    baselineRef.current = neutrals.map((n) => ({ ...n }))
    addedIdsRef.current.add(placeholder)
    setNeutrals(next)
    applyNeutrals(next, baselineRef.current)
    setEditingId(placeholder)
    setDraft({ name: placeholder, hex: '#1A1A2A' })
  }

  return (
    <div className="hue-table">
      <div className="hue-table-head">
        <div>Name</div>
        <div>Color</div>
        <div>Token</div>
        <div>Hex</div>
        <div className="hue-table-actions-head">Actions</div>
      </div>

      {rowIds.map((id) => {
        const row = neutrals.find((n) => n.name === id)
        if (!row) return null
        const isEditing = editingId === id
        const displayName = isEditing ? draft.name : row.name
        const displayHex = isEditing ? draft.hex : row.hex
        const normalized = normalizeHex(displayHex)
        const baselineRow = baselineRef.current.find((n) => n.name === id)
        const dirty =
          isEditing &&
          normalized &&
          isValidHueName(displayName.trim()) &&
          (displayName.trim() !== (baselineRow?.name ?? '') ||
            normalized !== (baselineRow?.hex ?? ''))
        return (
          <div className={'hue-row-edit' + (isEditing ? ' editing' : '')} key={id}>
            <div className="hue-edit-name">
              <span
                className="hue-edit-dot"
                style={{ background: `var(--${row.name}, ${row.hex})` }}
              />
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
                  data-invalid={isValidHueName(displayName.trim()) ? undefined : 'true'}
                  autoFocus
                />
              ) : (
                <span>{row.name}</span>
              )}
            </div>
            <div className="hue-edit-color-cell">
              {isEditing ? (
                <input
                  type="color"
                  className="hue-edit-color"
                  value={normalized ?? '#000000'}
                  onChange={(e) => setDraftHex(e.target.value.toUpperCase())}
                  aria-label={`${row.name} color picker`}
                />
              ) : (
                <span
                  className="hue-edit-chip"
                  style={{ background: `var(--${row.name}, ${row.hex})` }}
                />
              )}
            </div>
            <code className="hue-edit-token">
              --{(displayName.trim() || row.name) || '?'}
            </code>
            <div>
              {isEditing ? (
                <input
                  type="text"
                  className="hue-edit-hex"
                  value={displayHex}
                  onChange={(e) => setDraftHex(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitEdit()
                    else if (e.key === 'Escape') cancelEdit()
                  }}
                  spellCheck={false}
                  aria-label={`${row.name} hex value`}
                  data-invalid={normalized ? undefined : 'true'}
                />
              ) : (
                <code className="hue-edit-hex-static">{row.hex}</code>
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
                    onClick={() => startEdit(id)}
                    disabled={busy}
                    title="Edit"
                    aria-label={`Edit ${row.name}`}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    onClick={() => deleteNeutral(row.name)}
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
          onClick={addNeutral}
          disabled={busy || editingId !== null}
          title="Add a new neutral"
        >
          <Plus size={14} /> Add neutral
        </button>
      </div>
    </div>
  )
}
