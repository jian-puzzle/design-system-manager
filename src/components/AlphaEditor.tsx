import { useEffect, useRef, useState } from 'react'
import { Edit3, Save, X, Trash2, Plus } from 'lucide-react'
import type { ItemDetail } from '../lib/types'
import { api } from '../lib/api'
import { useToast } from './Toast'
import {
  alphaStopsFromJson,
  applyAlphaStops,
  buildColorsJsonAlphaStops,
  renderColorsMarkdownAlpha,
} from '../lib/colors'
import { useConfirm } from './ConfirmDialog'

interface Props {
  detail: ItemDetail
  onSaved: () => void
}

function alphaPercent(stop: number): string {
  const pct = stop / 10
  return Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`
}

export function AlphaEditor({ detail, onSaved }: Props) {
  const initial = alphaStopsFromJson(detail.json)
  const [stops, setStops] = useState<number[]>(initial)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [draft, setDraft] = useState<string>('')
  const [busy, setBusy] = useState(false)
  const addedIdsRef = useRef<Set<number>>(new Set())
  const baselineRef = useRef<number[]>(initial)
  const { push } = useToast()
  const confirm = useConfirm()

  useEffect(() => {
    const fresh = alphaStopsFromJson(detail.json)
    setStops(fresh)
    baselineRef.current = fresh
    addedIdsRef.current.clear()
    setEditingId(null)
  }, [detail.mtime])

  function startEdit(stop: number) {
    if (editingId !== null && editingId !== stop) cancelEdit()
    baselineRef.current = [...stops]
    setEditingId(stop)
    setDraft(String(stop))
  }

  function cancelEdit() {
    if (editingId === null) return
    const wasAdded = addedIdsRef.current.has(editingId)
    if (wasAdded) {
      const next = stops.filter((s) => s !== editingId)
      setStops(next)
      applyAlphaStops(next, stops)
      addedIdsRef.current.delete(editingId)
    } else {
      setStops([...baselineRef.current])
      applyAlphaStops(baselineRef.current)
    }
    setEditingId(null)
    setDraft('')
  }

  function setDraftValue(raw: string) {
    const cleaned = raw.replace(/[^0-9]/g, '')
    setDraft(cleaned)
    const num = parseInt(cleaned, 10)
    if (Number.isFinite(num) && num > 0 && num < 1000 && editingId !== null) {
      const next = stops
        .map((s) => (s === editingId ? num : s))
        .sort((a, b) => a - b)
      applyAlphaStops(next, stops)
    }
  }

  async function persist(next: number[]) {
    const jsonFile = detail.files.find((f) => f.ext === '.json')
    const mdFile = detail.files.find((f) => f.ext === '.md')
    const sorted = [...next].sort((a, b) => a - b)
    const newJson = buildColorsJsonAlphaStops(detail.json, sorted)
    const newJsonStr = JSON.stringify(newJson, null, 2) + '\n'
    const prevMd = detail.md ?? ''
    const newMd = renderColorsMarkdownAlpha(prevMd, sorted)

    const tasks: Promise<unknown>[] = []
    if (jsonFile) {
      tasks.push(api.saveFile('tokens', detail.name, jsonFile.path, newJsonStr))
    }
    if (mdFile && newMd !== prevMd) {
      tasks.push(api.saveFile('tokens', detail.name, mdFile.path, newMd))
    }
    await Promise.all(tasks)
    applyAlphaStops(sorted, stops)
  }

  async function commitEdit() {
    if (editingId === null) return
    const num = parseInt(draft, 10)
    if (!Number.isFinite(num) || num <= 0 || num >= 1000) {
      push(`Invalid stop: "${draft}". Use a positive integer between 1 and 999.`)
      return
    }
    if (num !== editingId && stops.includes(num)) {
      push(`Stop ${num} already exists.`)
      return
    }
    const next = stops
      .map((s) => (s === editingId ? num : s))
      .sort((a, b) => a - b)

    setBusy(true)
    try {
      await persist(next)
      setStops(next)
      baselineRef.current = next
      addedIdsRef.current.delete(editingId)
      setEditingId(null)
      setDraft('')
      push(`Stop ${num} saved`)
      onSaved()
    } catch (err: any) {
      push('Save failed: ' + (err?.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  async function deleteStop(stop: number) {
    const ok = await confirm({
      title: `Delete alpha stop ${stop}?`,
      message: (
        <>
          Both <code>--black-{stop}</code> and <code>--white-{stop}</code> will be
          removed from <code>colors.json</code> and <code>colors.md</code>.
        </>
      ),
      confirmLabel: 'Delete stop',
      danger: true,
    })
    if (!ok) return
    const next = stops.filter((s) => s !== stop)
    setBusy(true)
    try {
      await persist(next)
      setStops(next)
      baselineRef.current = next
      addedIdsRef.current.delete(stop)
      if (editingId === stop) {
        setEditingId(null)
        setDraft('')
      }
      push(`Stop ${stop} deleted`)
      onSaved()
    } catch (err: any) {
      push('Delete failed: ' + (err?.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  function addStop() {
    if (editingId !== null) cancelEdit()
    const taken = new Set(stops)
    let candidate = 1
    while (taken.has(candidate)) candidate += 1
    const next = [...stops, candidate].sort((a, b) => a - b)
    baselineRef.current = [...stops]
    addedIdsRef.current.add(candidate)
    setStops(next)
    applyAlphaStops(next, baselineRef.current)
    setEditingId(candidate)
    setDraft(String(candidate))
  }

  return (
    <div className="hue-table">
      <div className="hue-table-head">
        <div>Stop</div>
        <div>Black</div>
        <div>White</div>
        <div>Alpha %</div>
        <div className="hue-table-actions-head">Actions</div>
      </div>
      {stops.map((stop) => {
        const isEditing = editingId === stop
        const displayStop = isEditing ? draft : String(stop)
        const numericStop = parseInt(displayStop, 10)
        const validStop =
          Number.isFinite(numericStop) && numericStop > 0 && numericStop < 1000
        const dirty = isEditing && validStop && numericStop !== stop
        const pctText = validStop ? alphaPercent(numericStop) : `${stop / 10}%`
        return (
          <div className={'hue-row-edit' + (isEditing ? ' editing' : '')} key={stop}>
            <div className="hue-edit-name">
              {isEditing ? (
                <input
                  type="text"
                  inputMode="numeric"
                  className="hue-edit-text"
                  value={displayStop}
                  onChange={(e) => setDraftValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitEdit()
                    else if (e.key === 'Escape') cancelEdit()
                  }}
                  spellCheck={false}
                  aria-label="Stop label"
                  data-invalid={validStop ? undefined : 'true'}
                  autoFocus
                />
              ) : (
                <code className="hue-edit-token">--*-{stop}</code>
              )}
            </div>
            <div className="alpha-cell alpha-cell-checker">
              <span
                className="alpha-cell-fill"
                style={{ background: `var(--black-${stop})` }}
              />
            </div>
            <div className="alpha-cell alpha-cell-checker alpha-cell-dark">
              <span
                className="alpha-cell-fill"
                style={{ background: `var(--white-${stop})` }}
              />
            </div>
            <code className="hue-edit-hex-static">{pctText}</code>
            <div className="hue-row-actions">
              {isEditing ? (
                <>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={cancelEdit}
                    disabled={busy}
                    title="Cancel"
                    aria-label={`Cancel editing stop ${stop}`}
                  >
                    <X size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-primary"
                    onClick={commitEdit}
                    disabled={busy || !dirty}
                    title="Save"
                    aria-label={`Save stop ${stop}`}
                  >
                    <Save size={14} />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => startEdit(stop)}
                    disabled={busy}
                    title="Edit"
                    aria-label={`Edit stop ${stop}`}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    onClick={() => deleteStop(stop)}
                    disabled={busy}
                    title="Delete"
                    aria-label={`Delete stop ${stop}`}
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
          onClick={addStop}
          disabled={busy || editingId !== null}
          title="Add an alpha stop"
        >
          <Plus size={14} /> Add stop
        </button>
      </div>
    </div>
  )
}
