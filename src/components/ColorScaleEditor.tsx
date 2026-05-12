import { useEffect, useRef, useState } from 'react'
import { Edit3, Save, X, Trash2, Plus } from 'lucide-react'
import type { ItemDetail } from '../lib/types'
import { api } from '../lib/api'
import { useToast } from './Toast'
import { ColorScaleHuesHeader, ColorScaleSwatchGrid } from './TokenSections'
import { NeutralsEditor } from './NeutralsEditor'
import { DerivedStepsEditor } from './DerivedStepsEditor'
import { AlphaEditor } from './AlphaEditor'
import { useConfirm } from './ConfirmDialog'
import {
  applyHues,
  buildColorsJson,
  huesFromJson,
  isValidHueName,
  normalizeHex,
  renderColorsMarkdown,
  stepPercentsFromJson,
  type HueEntry,
} from '../lib/colors'

interface Props {
  detail: ItemDetail
  onSaved: () => void
}

interface DraftRow {
  name: string
  hex: string
}

export function ColorScaleEditor({ detail, onSaved }: Props) {
  const initial = huesFromJson(detail.json)
  const [hues, setHues] = useState<HueEntry[]>(initial)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<DraftRow>({ name: '', hex: '' })
  const [busy, setBusy] = useState(false)
  // ids of rows that were just added in-session (so cancel removes them)
  const addedIdsRef = useRef<Set<string>>(new Set())
  const baselineRef = useRef<HueEntry[]>(initial)
  const { push } = useToast()
  const confirm = useConfirm()

  useEffect(() => {
    const fresh = huesFromJson(detail.json)
    setHues(fresh)
    baselineRef.current = fresh
    addedIdsRef.current.clear()
    setEditingId(null)
  }, [detail.mtime])

  // Stable id per row (we use the original name as id; new rows get a synthesized id)
  const rowIds = hues.map((h) => h.name)

  function startEdit(name: string) {
    if (editingId && editingId !== name) cancelEdit()
    const row = hues.find((h) => h.name === name)
    if (!row) return
    baselineRef.current = hues.map((h) => ({ ...h }))
    setEditingId(name)
    setDraft({ name: row.name, hex: row.hex })
  }

  function cancelEdit() {
    if (!editingId) return
    const percents = stepPercentsFromJson(detail.json)
    const wasAdded = addedIdsRef.current.has(editingId)
    if (wasAdded) {
      const next = hues.filter((h) => h.name !== editingId)
      setHues(next)
      applyHues(next, hues, percents)
      addedIdsRef.current.delete(editingId)
    } else {
      setHues(baselineRef.current.map((h) => ({ ...h })))
      applyHues(baselineRef.current, undefined, percents)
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
      const live = hues.map((h) =>
        h.name === editingId ? { ...h, hex: normalized } : h,
      )
      const percents = stepPercentsFromJson(detail.json)
      applyHues(live, baselineRef.current, percents)
    }
  }

  async function persist(next: HueEntry[], previous: HueEntry[]) {
    const jsonFile = detail.files.find((f) => f.ext === '.json')
    const mdFile = detail.files.find((f) => f.ext === '.md')
    const newJson = buildColorsJson(detail.json, next)
    const newJsonStr = JSON.stringify(newJson, null, 2) + '\n'
    const prevMd = detail.md ?? ''
    const newMd = renderColorsMarkdown(prevMd, next)

    const tasks: Promise<unknown>[] = []
    if (jsonFile) {
      tasks.push(api.saveFile('tokens', detail.name, jsonFile.path, newJsonStr))
    }
    if (mdFile && newMd !== prevMd) {
      tasks.push(api.saveFile('tokens', detail.name, mdFile.path, newMd))
    }
    await Promise.all(tasks)
    const percents = stepPercentsFromJson(detail.json)
    applyHues(next, previous, percents)
  }

  async function commitEdit() {
    if (!editingId) return
    const trimmedName = draft.name.trim().toLowerCase()
    if (!isValidHueName(trimmedName)) {
      push(`Invalid hue name: "${draft.name}". Use lowercase letters, digits, dashes.`)
      return
    }
    const normalizedHex = normalizeHex(draft.hex)
    if (!normalizedHex) {
      push(`Invalid hex: ${draft.hex}`)
      return
    }
    // check for collisions against other rows
    const collision = hues.find(
      (h) => h.name === trimmedName && h.name !== editingId,
    )
    if (collision) {
      push(`Hue "${trimmedName}" already exists.`)
      return
    }

    const next: HueEntry[] = hues.map((h) =>
      h.name === editingId ? { name: trimmedName, hex: normalizedHex } : h,
    )

    setBusy(true)
    try {
      await persist(next, baselineRef.current)
      setHues(next)
      baselineRef.current = next
      addedIdsRef.current.delete(editingId)
      setEditingId(null)
      setDraft({ name: '', hex: '' })
      push(`${trimmedName} saved`)
      onSaved()
    } catch (err: any) {
      push('Save failed: ' + (err?.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  async function deleteHue(name: string) {
    const ok = await confirm({
      title: `Delete the "${name}" hue?`,
      message: (
        <>
          All nine steps (<code>--{name}-100</code> through <code>--{name}-900</code>) will
          be removed from <code>colors.json</code> and <code>colors.md</code>. Theme tokens
          that reference this hue may break.
        </>
      ),
      confirmLabel: 'Delete hue',
      danger: true,
    })
    if (!ok) return
    const next = hues.filter((h) => h.name !== name)
    const previous = hues.map((h) => ({ ...h }))
    setBusy(true)
    try {
      await persist(next, previous)
      setHues(next)
      baselineRef.current = next
      addedIdsRef.current.delete(name)
      if (editingId === name) {
        setEditingId(null)
        setDraft({ name: '', hex: '' })
      }
      push(`${name} deleted`)
      onSaved()
    } catch (err: any) {
      push('Delete failed: ' + (err?.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  function addHue() {
    if (editingId) cancelEdit()
    const taken = new Set(hues.map((h) => h.name))
    let i = 1
    let placeholder = 'new-hue'
    while (taken.has(placeholder)) {
      i += 1
      placeholder = `new-hue-${i}`
    }
    const next: HueEntry[] = [...hues, { name: placeholder, hex: '#888888' }]
    baselineRef.current = hues.map((h) => ({ ...h }))
    addedIdsRef.current.add(placeholder)
    setHues(next)
    const percents = stepPercentsFromJson(detail.json)
    applyHues(next, baselineRef.current, percents)
    setEditingId(placeholder)
    setDraft({ name: placeholder, hex: '#888888' })
  }

  return (
    <div className="color-editor">
      <ColorScaleHuesHeader />

      <div className="subsection">
        <h4 className="subsection-subtitle">Base values</h4>
        <p className="subsection-desc">
          The single source of truth for every hue — step{' '}
          <span className="token-strong">500</span>. Edit a base hex, rename a hue, or add a new
          one; the rest of the scale updates automatically.
        </p>
        <div className="hue-table">
        <div className="hue-table-head">
          <div>Hue</div>
          <div>Color</div>
          <div>Token</div>
          <div>Hex</div>
          <div className="hue-table-actions-head">Actions</div>
        </div>

        {rowIds.map((id) => {
          const row = hues.find((h) => h.name === id)
          if (!row) return null
          const isEditing = editingId === id
          const displayName = isEditing ? draft.name : row.name
          const displayHex = isEditing ? draft.hex : row.hex
          const normalized = normalizeHex(displayHex)
          const baselineRow = baselineRef.current.find((h) => h.name === id)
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
                  style={{ background: `var(--${row.name}-500, ${row.hex})` }}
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
                    aria-label={`Hue name`}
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
                    style={{ background: `var(--${row.name}-500, ${row.hex})` }}
                  />
                )}
              </div>
              <code className="hue-edit-token">
                --{(displayName.trim() || row.name) || '?'}-500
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
                      onClick={() => deleteHue(row.name)}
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
            onClick={addHue}
            disabled={busy || editingId !== null}
            title="Add a new hue"
          >
            <Plus size={14} /> Add hue
          </button>
        </div>
        </div>
      </div>

      <div className="subsection">
        <h4 className="subsection-subtitle">Derived steps</h4>
        <p className="subsection-desc">
          Tints (<span className="token-strong">100–400</span>) lighten the base toward white;
          shades (<span className="token-strong">600–900</span>) darken toward black via{' '}
          <span className="token-strong">color-mix(in srgb, base N%, white|black)</span>. Edit
          <span className="token-strong"> N%</span> per step below — every hue recomputes live.
        </p>
        <DerivedStepsEditor detail={detail} onSaved={onSaved} />
        <p className="subsection-desc subsection-desc-muted">Live preview across all hues:</p>
        <ColorScaleSwatchGrid hueNames={hues.map((h) => h.name)} />
      </div>

      <div className="subsection">
        <h4 className="subsection-subtitle">Black &amp; white alpha</h4>
        <p className="subsection-desc">
          Translucent overlays for both tones. The label is the variable: <span className="token-strong">label ÷ 10 = percent</span>{' '}
          (so <span className="token-strong">--white-25</span> resolves to 2.5%). Edit a stop to
          change both <span className="token-strong">--black-N</span> and{' '}
          <span className="token-strong">--white-N</span> at once.
        </p>
        <AlphaEditor detail={detail} onSaved={onSaved} />
      </div>

      <div className="subsection">
        <h4 className="subsection-subtitle">Neutrals</h4>
        <p className="subsection-desc">
          Tinted dark surfaces backing the dark-theme app. Add or rename tokens here; theme
          tokens like <span className="token-strong">--surface-base</span> resolve to whichever
          neutral they reference.
        </p>
        <NeutralsEditor detail={detail} onSaved={onSaved} />
      </div>
    </div>
  )
}
