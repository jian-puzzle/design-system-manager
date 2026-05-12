import { useEffect, useRef, useState } from 'react'
import { Edit3, Save, X, Trash2, Plus } from 'lucide-react'
import type { ItemDetail } from '../lib/types'
import { api } from '../lib/api'
import { useToast } from './Toast'
import { useConfirm } from './ConfirmDialog'
import {
  applyHues,
  buildColorsJsonStepPercents,
  huesFromJson,
  renderColorsMarkdownDerivedSteps,
  stepPercentsFromJson,
  type StepPercents,
} from '../lib/colors'

interface Props {
  detail: ItemDetail
  onSaved: () => void
}

interface DraftRow {
  step: string
  percent: string
}

function entriesFromPercents(p: StepPercents): { step: number; percent: number }[] {
  return Object.keys(p)
    .map((k) => parseInt(k, 10))
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b)
    .map((step) => ({ step, percent: p[step] }))
}

function percentsFromEntries(entries: { step: number; percent: number }[]): StepPercents {
  const out: StepPercents = {}
  for (const e of entries) out[e.step] = e.percent
  return out
}

export function DerivedStepsEditor({ detail, onSaved }: Props) {
  const initial = entriesFromPercents(stepPercentsFromJson(detail.json))
  const [entries, setEntries] = useState(initial)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [draft, setDraft] = useState<DraftRow>({ step: '', percent: '' })
  const [busy, setBusy] = useState(false)
  const addedIdsRef = useRef<Set<number>>(new Set())
  const baselineRef = useRef<{ step: number; percent: number }[]>(initial)
  const { push } = useToast()
  const confirm = useConfirm()

  useEffect(() => {
    const fresh = entriesFromPercents(stepPercentsFromJson(detail.json))
    setEntries(fresh)
    baselineRef.current = fresh
    addedIdsRef.current.clear()
    setEditingId(null)
  }, [detail.mtime])

  function applyLive(next: { step: number; percent: number }[]) {
    const hues = huesFromJson(detail.json)
    applyHues(hues, hues, percentsFromEntries(next))
  }

  function startEdit(step: number) {
    if (editingId !== null && editingId !== step) cancelEdit()
    const row = entries.find((e) => e.step === step)
    if (!row) return
    baselineRef.current = entries.map((e) => ({ ...e }))
    setEditingId(step)
    setDraft({ step: String(row.step), percent: String(row.percent) })
  }

  function cancelEdit() {
    if (editingId === null) return
    const wasAdded = addedIdsRef.current.has(editingId)
    if (wasAdded) {
      const next = entries.filter((e) => e.step !== editingId)
      setEntries(next)
      applyLive(next)
      addedIdsRef.current.delete(editingId)
    } else {
      setEntries(baselineRef.current.map((e) => ({ ...e })))
      applyLive(baselineRef.current)
    }
    setEditingId(null)
    setDraft({ step: '', percent: '' })
  }

  function setDraftPercent(raw: string) {
    setDraft((d) => ({ ...d, percent: raw }))
    const pct = parseFloat(raw)
    if (Number.isFinite(pct) && pct > 0 && pct < 100 && editingId !== null) {
      const live = entries.map((e) =>
        e.step === editingId ? { ...e, percent: pct } : e,
      )
      applyLive(live)
    }
  }

  function setDraftStep(raw: string) {
    setDraft((d) => ({ ...d, step: raw.replace(/[^0-9]/g, '') }))
  }

  async function persist(next: { step: number; percent: number }[]) {
    const jsonFile = detail.files.find((f) => f.ext === '.json')
    const mdFile = detail.files.find((f) => f.ext === '.md')
    const percents = percentsFromEntries(next)
    const newJson = buildColorsJsonStepPercents(detail.json, percents)
    const newJsonStr = JSON.stringify(newJson, null, 2) + '\n'
    const prevMd = detail.md ?? ''
    const newMd = renderColorsMarkdownDerivedSteps(prevMd, percents)

    const tasks: Promise<unknown>[] = []
    if (jsonFile) {
      tasks.push(api.saveFile('tokens', detail.name, jsonFile.path, newJsonStr))
    }
    if (mdFile && newMd !== prevMd) {
      tasks.push(api.saveFile('tokens', detail.name, mdFile.path, newMd))
    }
    await Promise.all(tasks)
    applyLive(next)
  }

  async function commitEdit() {
    if (editingId === null) return
    const stepNum = parseInt(draft.step, 10)
    const pct = parseFloat(draft.percent)
    if (!Number.isFinite(stepNum) || stepNum <= 0 || stepNum >= 1000) {
      push(`Invalid step: "${draft.step}". Use a positive integer between 1 and 999.`)
      return
    }
    if (stepNum === 500) {
      push(`Step 500 is the base; it has no mix percentage.`)
      return
    }
    if (!Number.isFinite(pct) || pct <= 0 || pct >= 100) {
      push(`Invalid percent: "${draft.percent}". Use a number between 0 and 100.`)
      return
    }
    const collision = entries.find((e) => e.step === stepNum && e.step !== editingId)
    if (collision) {
      push(`Step ${stepNum} already exists.`)
      return
    }
    const next = entries
      .map((e) => (e.step === editingId ? { step: stepNum, percent: pct } : e))
      .sort((a, b) => a.step - b.step)

    setBusy(true)
    try {
      await persist(next)
      setEntries(next)
      baselineRef.current = next
      addedIdsRef.current.delete(editingId)
      setEditingId(null)
      setDraft({ step: '', percent: '' })
      push(`Step ${stepNum} saved`)
      onSaved()
    } catch (err: any) {
      push('Save failed: ' + (err?.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  async function deleteStep(step: number) {
    const ok = await confirm({
      title: `Delete step ${step}?`,
      message: (
        <>
          For every hue, <code>--H-{step}</code> will be removed from{' '}
          <code>colors.json</code> and <code>colors.md</code>. Theme tokens that
          reference this step may break.
        </>
      ),
      confirmLabel: 'Delete step',
      danger: true,
    })
    if (!ok) return
    const next = entries.filter((e) => e.step !== step)
    setBusy(true)
    try {
      await persist(next)
      setEntries(next)
      baselineRef.current = next
      addedIdsRef.current.delete(step)
      if (editingId === step) {
        setEditingId(null)
        setDraft({ step: '', percent: '' })
      }
      push(`Step ${step} deleted`)
      onSaved()
    } catch (err: any) {
      push('Delete failed: ' + (err?.message ?? err))
    } finally {
      setBusy(false)
    }
  }

  function addStep() {
    if (editingId !== null) cancelEdit()
    const taken = new Set(entries.map((e) => e.step))
    let candidate = 1000
    for (let s = 50; s < 1000; s += 50) {
      if (!taken.has(s) && s !== 500) {
        candidate = s
        break
      }
    }
    if (candidate === 500 || taken.has(candidate)) candidate = 950
    const next = [...entries, { step: candidate, percent: 50 }].sort((a, b) => a.step - b.step)
    baselineRef.current = entries.map((e) => ({ ...e }))
    addedIdsRef.current.add(candidate)
    setEntries(next)
    applyLive(next)
    setEditingId(candidate)
    setDraft({ step: String(candidate), percent: '50' })
  }

  // sample hue for the preview swatch
  const sample = huesFromJson(detail.json)[0] ?? { name: 'purple', hex: '#C08FEE' }

  return (
    <div className="hue-table">
      <div className="hue-table-head">
        <div>Step</div>
        <div>Sample</div>
        <div>Token</div>
        <div>Mix %</div>
        <div className="hue-table-actions-head">Actions</div>
      </div>
      {entries.map(({ step, percent }) => {
        const isEditing = editingId === step
        const displayStep = isEditing ? draft.step : String(step)
        const displayPercent = isEditing ? draft.percent : String(percent)
        const numericStep = parseInt(displayStep, 10)
        const numericPct = parseFloat(displayPercent)
        const validStep =
          Number.isFinite(numericStep) && numericStep > 0 && numericStep < 1000 && numericStep !== 500
        const validPct = Number.isFinite(numericPct) && numericPct > 0 && numericPct < 100
        const baselineRow = baselineRef.current.find((e) => e.step === step)
        const dirty =
          isEditing &&
          validStep &&
          validPct &&
          (numericStep !== (baselineRow?.step ?? -1) ||
            numericPct !== (baselineRow?.percent ?? -1))
        const mixWith = numericStep < 500 ? 'white' : 'black'
        const previewToken = `--${sample.name}-${validStep ? numericStep : step}`
        return (
          <div className={'hue-row-edit' + (isEditing ? ' editing' : '')} key={step}>
            <div className="hue-edit-name">
              {isEditing ? (
                <input
                  type="text"
                  inputMode="numeric"
                  className="hue-edit-text"
                  value={displayStep}
                  onChange={(e) => setDraftStep(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitEdit()
                    else if (e.key === 'Escape') cancelEdit()
                  }}
                  spellCheck={false}
                  aria-label="Step number"
                  data-invalid={validStep ? undefined : 'true'}
                  autoFocus
                />
              ) : (
                <span>{step}</span>
              )}
            </div>
            <div className="hue-edit-color-cell">
              <span className="hue-edit-chip" style={{ background: `var(${previewToken})` }} />
            </div>
            <code className="hue-edit-token">--H-{validStep ? numericStep : step}</code>
            <div>
              {isEditing ? (
                <span className="step-percent-edit">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="hue-edit-hex"
                    value={displayPercent}
                    onChange={(e) => setDraftPercent(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit()
                      else if (e.key === 'Escape') cancelEdit()
                    }}
                    spellCheck={false}
                    aria-label="Mix percent"
                    data-invalid={validPct ? undefined : 'true'}
                  />
                  <span className="step-percent-suffix">% with {mixWith}</span>
                </span>
              ) : (
                <code className="hue-edit-hex-static">{percent}% with {mixWith}</code>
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
                    aria-label={`Cancel editing step ${step}`}
                  >
                    <X size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-primary"
                    onClick={commitEdit}
                    disabled={busy || !dirty}
                    title="Save"
                    aria-label={`Save step ${step}`}
                  >
                    <Save size={14} />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => startEdit(step)}
                    disabled={busy}
                    title="Edit"
                    aria-label={`Edit step ${step}`}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    onClick={() => deleteStep(step)}
                    disabled={busy}
                    title="Delete"
                    aria-label={`Delete step ${step}`}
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
          onClick={addStep}
          disabled={busy || editingId !== null}
          title="Add a derived step"
        >
          <Plus size={14} /> Add step
        </button>
      </div>
    </div>
  )
}
