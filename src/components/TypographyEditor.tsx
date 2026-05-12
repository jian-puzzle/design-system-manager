import { useCallback, useEffect, useRef, useState } from 'react'
import { Edit3, Plus, Save, Trash2, X } from 'lucide-react'
import type { ItemDetail } from '../lib/types'
import { api } from '../lib/api'
import { isValidScaleName, isValidScaleValue } from '../lib/scales'
import {
  applyTypography,
  buildTypographyJson,
  fontRowsFromJson,
  isNonEmptyString,
  isValidFontWeightValue,
  renderTypographyFamiliesMd,
  renderTypographyScaleMd,
  renderTypographyWeightsMd,
  snapshotTypographyKeys,
  type FontFamilyRow,
  type FontWeightRow,
  type TypeScaleRow,
  weightRowsFromJson,
  typeScaleRowsFromJson,
} from '../lib/typography'
import { useToast } from './Toast'
import { useConfirm } from './ConfirmDialog'
import { augmentRemWithPx } from '../lib/resolveCssVar'

/** Larger → smaller when stacking a fake “page” in the composition preview. */
const SCALE_COMPOSITION_ORDER = [
  'display',
  'hero',
  'header',
  'h1',
  'h2',
  'h3',
  'title',
  'subtitle',
  'lead',
  'body',
  'caption',
  'label',
  'small',
  'tiny',
  'micro',
]

const COMPOSITION_SAMPLES = [
  'Primary heading — the largest step anchors the screen, drawer, or inspector.',
  'Subheads and card titles carry the next level of structure without competing with the line above.',
  'Body copy holds descriptions, validation text, and longer help. When line height and size stay in proportion to headings, the stack still reads as one typographic voice rather than unrelated sizes.',
  'Captions, hints, and metadata sit closest to controls; they should remain readable beside denser body lines.',
]

function sortScaleRowsForComposition(rows: TypeScaleRow[]): TypeScaleRow[] {
  const orig = new Map(rows.map((r, i) => [r.name, i]))
  const rank = (name: string) => {
    const idx = SCALE_COMPOSITION_ORDER.indexOf(name)
    return idx === -1 ? 1000 : idx
  }
  return [...rows].sort((a, b) => {
    const d = rank(a.name) - rank(b.name)
    if (d !== 0) return d
    return (orig.get(a.name) ?? 0) - (orig.get(b.name) ?? 0)
  })
}

function compositionTextForStep(index: number, total: number): string {
  if (total === 1) return COMPOSITION_SAMPLES[2]!
  if (total === 2) {
    const pick = [0, 2] as const
    return COMPOSITION_SAMPLES[pick[index]!] ?? COMPOSITION_SAMPLES[2]!
  }
  if (total === 3) {
    const pick = [0, 1, 2] as const
    return COMPOSITION_SAMPLES[pick[index]!] ?? COMPOSITION_SAMPLES[2]!
  }
  if (index < COMPOSITION_SAMPLES.length) return COMPOSITION_SAMPLES[index]!
  return 'Additional scale step — keep size, leading, and margins distinct from neighboring levels in real layouts.'
}

function compositionFontWeight(index: number, total: number): string {
  if (index === 0) return 'var(--font-semibold)'
  if (index === 1 && total >= 3) return 'var(--font-medium)'
  return 'var(--font-regular)'
}

const TABLE_INLINE_SCALE_SAMPLE =
  'The quick brown fox jumps over the lazy dog. Good line height keeps multi-line samples readable.'
const TABLE_INLINE_WEIGHT_SAMPLE = 'Quick brown fox — 0123456789'
const TABLE_INLINE_FONT_SAMPLE = 'Ag fox — 0123456789'

interface Props {
  detail: ItemDetail
  onSaved: () => void
}

export function TypographyEditor({ detail, onSaved }: Props) {
  const [scaleRows, setScaleRows] = useState<TypeScaleRow[]>(() =>
    typeScaleRowsFromJson(detail.json, detail.md),
  )
  const [weightRows, setWeightRows] = useState<FontWeightRow[]>(() =>
    weightRowsFromJson(detail.json, detail.md),
  )
  const [fontRows, setFontRows] = useState<FontFamilyRow[]>(() =>
    fontRowsFromJson(detail.json, detail.md),
  )
  const [editingScale, setEditingScale] = useState<string | null>(null)
  const [editingWeight, setEditingWeight] = useState<string | null>(null)
  const [editingFont, setEditingFont] = useState<string | null>(null)
  const [draftScale, setDraftScale] = useState({ name: '', size: '', lineHeight: '', use: '' })
  const [draftWeight, setDraftWeight] = useState({ name: '', value: '', use: '' })
  const [draftFont, setDraftFont] = useState({ name: '', value: '', use: '' })
  const [busy, setBusy] = useState(false)
  const baselineScaleRef = useRef<TypeScaleRow[]>([])
  const baselineWeightRef = useRef<FontWeightRow[]>([])
  const baselineFontRef = useRef<FontFamilyRow[]>([])
  const addedScaleRef = useRef<Set<string>>(new Set())
  const addedWeightRef = useRef<Set<string>>(new Set())
  const addedFontRef = useRef<Set<string>>(new Set())
  const prevSnapRef = useRef(snapshotTypographyKeys(detail.json))
  const { push } = useToast()
  const confirm = useConfirm()

  const resetFromDetail = useCallback(() => {
    const s = typeScaleRowsFromJson(detail.json, detail.md)
    const w = weightRowsFromJson(detail.json, detail.md)
    const f = fontRowsFromJson(detail.json, detail.md)
    setScaleRows(s)
    setWeightRows(w)
    setFontRows(f)
    baselineScaleRef.current = s.map((r) => ({ ...r }))
    baselineWeightRef.current = w.map((r) => ({ ...r }))
    baselineFontRef.current = f.map((r) => ({ ...r }))
    addedScaleRef.current.clear()
    addedWeightRef.current.clear()
    addedFontRef.current.clear()
    setEditingScale(null)
    setEditingWeight(null)
    setEditingFont(null)
    prevSnapRef.current = snapshotTypographyKeys(detail.json)
  }, [detail.json, detail.md, detail.mtime])

  useEffect(() => {
    resetFromDetail()
  }, [resetFromDetail])

  const applyLive = useCallback(() => {
    const json = buildTypographyJson(detail.json, scaleRows, weightRows, fontRows)
    applyTypography(json, prevSnapRef.current)
    prevSnapRef.current = snapshotTypographyKeys(json)
  }, [detail.json, scaleRows, weightRows, fontRows])

  useEffect(() => {
    applyLive()
  }, [applyLive])

  function clearEdits() {
    setEditingScale(null)
    setEditingWeight(null)
    setEditingFont(null)
  }

  /* ─── Type scale ─── */
  function startEditScale(name: string) {
    clearEdits()
    const row = scaleRows.find((r) => r.name === name)
    if (!row) return
    baselineScaleRef.current = scaleRows.map((r) => ({ ...r }))
    setEditingScale(name)
    setDraftScale({ name: row.name, size: row.size, lineHeight: row.lineHeight, use: row.use })
  }
  function cancelEditScale() {
    if (!editingScale) return
    if (addedScaleRef.current.has(editingScale)) {
      setScaleRows(scaleRows.filter((r) => r.name !== editingScale))
      addedScaleRef.current.delete(editingScale)
    } else {
      setScaleRows(baselineScaleRef.current.map((r) => ({ ...r })))
    }
    setEditingScale(null)
  }
  async function commitEditScale() {
    if (!editingScale) return
    const n = draftScale.name.trim().toLowerCase()
    const sz = draftScale.size.trim()
    const lh = draftScale.lineHeight.trim()
    if (!isValidScaleName(n)) {
      push('Invalid step name. Use lowercase letters, digits, and dashes.')
      return
    }
    if (!isValidScaleValue(sz) || !isValidScaleValue(lh)) {
      push('Size and line height must be CSS lengths (e.g. 1rem, 16px).')
      return
    }
    const collision = scaleRows.find((r) => r.name === n && r.name !== editingScale)
    if (collision) {
      push(`Step "${n}" already exists.`)
      return
    }
    const next = scaleRows.map((r) =>
      r.name === editingScale
        ? { name: n, size: sz, lineHeight: lh, use: draftScale.use.trim() }
        : r,
    )
    setBusy(true)
    try {
      await persistWithRows(next, weightRows, fontRows)
      setScaleRows(next)
      baselineScaleRef.current = next
      addedScaleRef.current.delete(editingScale)
      setEditingScale(null)
      push(`Type scale “${n}” saved`)
      onSaved()
    } catch (e: unknown) {
      push('Save failed: ' + (e instanceof Error ? e.message : String(e)))
    } finally {
      setBusy(false)
    }
  }
  async function persistWithRows(
    s: TypeScaleRow[],
    w: FontWeightRow[],
    f: FontFamilyRow[],
  ) {
    const json = buildTypographyJson(detail.json, s, w, f)
    let md = detail.md ?? '# Typography\n'
    md = renderTypographyScaleMd(md, s)
    md = renderTypographyWeightsMd(md, w)
    md = renderTypographyFamiliesMd(md, f)
    const jsonStr = JSON.stringify(json, null, 2) + '\n'
    const jsonFile = detail.files.find((f) => f.ext === '.json')
    const mdFile = detail.files.find((f) => f.ext === '.md')
    const tasks: Promise<unknown>[] = []
    if (jsonFile) tasks.push(api.saveFile('tokens', detail.name, jsonFile.path, jsonStr))
    if (mdFile) tasks.push(api.saveFile('tokens', detail.name, mdFile.path, md))
    await Promise.all(tasks)
    applyTypography(json, prevSnapRef.current)
    prevSnapRef.current = snapshotTypographyKeys(json)
  }

  async function deleteScale(name: string) {
    if (scaleRows.length <= 1) {
      push('Keep at least one type scale step.')
      return
    }
    const ok = await confirm({
      title: `Delete type step “${name}”?`,
      message: <>Removes <code>--type-{name}-size</code> and <code>--type-{name}-lh</code> from typography files.</>,
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!ok) return
    const next = scaleRows.filter((r) => r.name !== name)
    setBusy(true)
    try {
      await persistWithRows(next, weightRows, fontRows)
      setScaleRows(next)
      baselineScaleRef.current = next
      if (editingScale === name) {
        setEditingScale(null)
      }
      push(`Deleted “${name}”`)
      onSaved()
    } catch (e: unknown) {
      push('Delete failed: ' + (e instanceof Error ? e.message : String(e)))
    } finally {
      setBusy(false)
    }
  }
  function addScale() {
    if (editingScale) cancelEditScale()
    clearEdits()
    const taken = new Set(scaleRows.map((r) => r.name))
    let slug = 'step'
    let i = 1
    while (taken.has(slug)) {
      i += 1
      slug = `step-${i}`
    }
    const next = [...scaleRows, { name: slug, size: '1rem', lineHeight: '1.5rem', use: '' }]
    baselineScaleRef.current = scaleRows.map((r) => ({ ...r }))
    addedScaleRef.current.add(slug)
    setScaleRows(next)
    setEditingScale(slug)
    setDraftScale({ name: slug, size: '1rem', lineHeight: '1.5rem', use: '' })
  }

  /* ─── Weights ─── */
  function startEditWeight(name: string) {
    clearEdits()
    const row = weightRows.find((r) => r.name === name)
    if (!row) return
    baselineWeightRef.current = weightRows.map((r) => ({ ...r }))
    setEditingWeight(name)
    setDraftWeight({ name: row.name, value: row.value, use: row.use })
  }
  function cancelEditWeight() {
    if (!editingWeight) return
    if (addedWeightRef.current.has(editingWeight)) {
      setWeightRows(weightRows.filter((r) => r.name !== editingWeight))
      addedWeightRef.current.delete(editingWeight)
    } else {
      setWeightRows(baselineWeightRef.current.map((r) => ({ ...r })))
    }
    setEditingWeight(null)
  }
  async function commitEditWeight() {
    if (!editingWeight) return
    const n = draftWeight.name.trim().toLowerCase()
    const v = draftWeight.value.trim()
    if (!isValidScaleName(n)) {
      push('Invalid weight token name.')
      return
    }
    if (!isValidFontWeightValue(v)) {
      push('Weight must be a number between 100 and 900 (steps of 50).')
      return
    }
    const collision = weightRows.find((r) => r.name === n && r.name !== editingWeight)
    if (collision) {
      push(`Weight “${n}” already exists.`)
      return
    }
    const next = weightRows.map((r) =>
      r.name === editingWeight ? { name: n, value: v, use: draftWeight.use.trim() } : r,
    )
    setBusy(true)
    try {
      await persistWithRows(scaleRows, next, fontRows)
      setWeightRows(next)
      baselineWeightRef.current = next
      addedWeightRef.current.delete(editingWeight)
      setEditingWeight(null)
      push(`Weight “${n}” saved`)
      onSaved()
    } catch (e: unknown) {
      push('Save failed: ' + (e instanceof Error ? e.message : String(e)))
    } finally {
      setBusy(false)
    }
  }
  async function deleteWeight(name: string) {
    if (weightRows.length <= 1) {
      push('Keep at least one font weight.')
      return
    }
    const ok = await confirm({
      title: `Delete weight “${name}”?`,
      message: <>Removes <code>--font-{name}</code> from typography files.</>,
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!ok) return
    const next = weightRows.filter((r) => r.name !== name)
    setBusy(true)
    try {
      await persistWithRows(scaleRows, next, fontRows)
      setWeightRows(next)
      baselineWeightRef.current = next
      if (editingWeight === name) setEditingWeight(null)
      push(`Deleted weight “${name}”`)
      onSaved()
    } catch (e: unknown) {
      push('Delete failed: ' + (e instanceof Error ? e.message : String(e)))
    } finally {
      setBusy(false)
    }
  }
  function addWeight() {
    if (editingWeight) cancelEditWeight()
    clearEdits()
    const taken = new Set(weightRows.map((r) => r.name))
    let slug = 'weight'
    let i = 1
    while (taken.has(slug)) {
      i += 1
      slug = `weight-${i}`
    }
    const next = [...weightRows, { name: slug, value: '500', use: '' }]
    baselineWeightRef.current = weightRows.map((r) => ({ ...r }))
    addedWeightRef.current.add(slug)
    setWeightRows(next)
    setEditingWeight(slug)
    setDraftWeight({ name: slug, value: '500', use: '' })
  }

  /* ─── Fonts ─── */
  function startEditFont(name: string) {
    clearEdits()
    const row = fontRows.find((r) => r.name === name)
    if (!row) return
    baselineFontRef.current = fontRows.map((r) => ({ ...r }))
    setEditingFont(name)
    setDraftFont({ name: row.name, value: row.value, use: row.use })
  }
  function cancelEditFont() {
    if (!editingFont) return
    if (addedFontRef.current.has(editingFont)) {
      setFontRows(fontRows.filter((r) => r.name !== editingFont))
      addedFontRef.current.delete(editingFont)
    } else {
      setFontRows(baselineFontRef.current.map((r) => ({ ...r })))
    }
    setEditingFont(null)
  }
  async function commitEditFont() {
    if (!editingFont) return
    const n = draftFont.name.trim().toLowerCase()
    const v = draftFont.value.trim()
    if (!isValidScaleName(n)) {
      push('Invalid font key name.')
      return
    }
    if (!isNonEmptyString(v)) {
      push('Font stack value cannot be empty.')
      return
    }
    const collision = fontRows.find((r) => r.name === n && r.name !== editingFont)
    if (collision) {
      push(`Font “${n}” already exists.`)
      return
    }
    const next = fontRows.map((r) =>
      r.name === editingFont ? { name: n, value: v, use: draftFont.use.trim() } : r,
    )
    setBusy(true)
    try {
      await persistWithRows(scaleRows, weightRows, next)
      setFontRows(next)
      baselineFontRef.current = next
      addedFontRef.current.delete(editingFont)
      setEditingFont(null)
      push(`Font “${n}” saved`)
      onSaved()
    } catch (e: unknown) {
      push('Save failed: ' + (e instanceof Error ? e.message : String(e)))
    } finally {
      setBusy(false)
    }
  }
  async function deleteFont(name: string) {
    if (fontRows.length <= 1) {
      push('Keep at least one font family entry.')
      return
    }
    const ok = await confirm({
      title: `Delete font “${name}”?`,
      message: <>Removes <code>--font-{name}</code> from typography files.</>,
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!ok) return
    const next = fontRows.filter((r) => r.name !== name)
    setBusy(true)
    try {
      await persistWithRows(scaleRows, weightRows, next)
      setFontRows(next)
      baselineFontRef.current = next
      if (editingFont === name) setEditingFont(null)
      push(`Deleted font “${name}”`)
      onSaved()
    } catch (e: unknown) {
      push('Delete failed: ' + (e instanceof Error ? e.message : String(e)))
    } finally {
      setBusy(false)
    }
  }
  function addFont() {
    if (editingFont) cancelEditFont()
    clearEdits()
    const taken = new Set(fontRows.map((r) => r.name))
    let slug = 'display'
    let i = 1
    while (taken.has(slug)) {
      i += 1
      slug = `display-${i}`
    }
    const next = [...fontRows, { name: slug, value: 'system-ui, sans-serif', use: '' }]
    baselineFontRef.current = fontRows.map((r) => ({ ...r }))
    addedFontRef.current.add(slug)
    setFontRows(next)
    setEditingFont(slug)
    setDraftFont({ name: slug, value: 'system-ui, sans-serif', use: '' })
  }

  const previewColCount = Math.min(4, Math.max(1, scaleRows.length))
  const compositionRows = sortScaleRowsForComposition(scaleRows)

  return (
    <div className="typography-editor-root">
      <div className="subsection" style={{ marginBottom: 'var(--space-3xl)' }}>
        <h4 className="subsection-subtitle">Preview</h4>
        <p className="subsection-desc">
          Live samples use <code className="token">--font-sans</code> and the current type scale variables.
        </p>
        <div
          className="type-preview-grid"
          style={{
            gridTemplateColumns: `repeat(${previewColCount}, minmax(0, 1fr))`,
          }}
        >
          {scaleRows.map((r) => (
            <div className="type-preview-tile" key={r.name}>
              <div
                className="type-preview-sample"
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: `var(--type-${r.name}-size)`,
                  lineHeight: `var(--type-${r.name}-lh)`,
                }}
              >
                The quick brown fox jumps over the lazy dog. Good typography makes long passages easy to scan: rhythm comes from consistent size, line height, and measure, so paragraphs breathe and headings still feel crisp beside body copy.
              </div>
              <div className="type-preview-labels">
                <code>--type-{r.name}-size</code>
                <span className="type-preview-sep">·</span>
                <code>--type-{r.name}-lh</code>
              </div>
            </div>
          ))}
        </div>
        {compositionRows.length > 0 && (
          <>
            <h5 className="type-preview-subhead type-preview-composition-title">Composition</h5>
            <p className="type-preview-composition-lede">
              Same scale steps stacked as on a real surface (large → small). Compare rhythm with the per-step tiles above.
            </p>
            <div className="type-preview-composition">
              {compositionRows.map((r, i) => (
                <p
                  key={r.name}
                  className="type-preview-composition-line"
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: `var(--type-${r.name}-size)`,
                    lineHeight: `var(--type-${r.name}-lh)`,
                    fontWeight: compositionFontWeight(i, compositionRows.length),
                  }}
                >
                  {compositionTextForStep(i, compositionRows.length)}
                </p>
              ))}
            </div>
            <p className="type-preview-composition-legend" aria-label="Scale step order in composition">
              Order: {compositionRows.map((r) => `--type-${r.name}`).join(' → ')}
            </p>
          </>
        )}
        <div className="type-preview-weights">
          <h5 className="type-preview-subhead">Weights</h5>
          <div className="type-preview-weight-row">
            {weightRows.map((w) => (
              <span key={w.name} className="type-preview-weight-chip" style={{ fontWeight: Number(w.value) || 400 }}>
                Aa {w.value}
              </span>
            ))}
          </div>
        </div>
        <div className="type-preview-fonts">
          <h5 className="type-preview-subhead">Families</h5>
          {fontRows.map((f) => (
            <p key={f.name} className="type-preview-font-line" style={{ fontFamily: `var(--font-${f.name})` }}>
              <strong>{f.name}</strong> — UI copy and monospace stacks use{' '}
              <code>--font-{f.name}</code>.
            </p>
          ))}
        </div>
      </div>

      {/* Type scale table */}
      <div className="subsection">
        <h4 className="subsection-subtitle">Type scale</h4>
        <p className="subsection-desc">Each step sets <code>--type-{'{name}'}-size</code> and <code>--type-{'{name}'}-lh</code>.</p>
        <div className="hue-table typography-scale-table">
          <div className="hue-table-head">
            <div>Name</div>
            <div>Preview</div>
            <div>Size</div>
            <div>Line height</div>
            <div>Use</div>
            <div className="hue-table-actions-head">Actions</div>
          </div>
          {scaleRows.map((row) => {
            const isEd = editingScale === row.name
            const dn = isEd ? draftScale.name : row.name
            const ds = isEd ? draftScale.size : row.size
            const dl = isEd ? draftScale.lineHeight : row.lineHeight
            const du = isEd ? draftScale.use : row.use
            const valid =
              isValidScaleName(dn.trim()) &&
              isValidScaleValue(ds.trim()) &&
              isValidScaleValue(dl.trim())
            const baseline = baselineScaleRef.current.find((x) => x.name === row.name)
            const dirty =
              isEd &&
              valid &&
              (dn.trim() !== (baseline?.name ?? '') ||
                ds.trim() !== (baseline?.size ?? '') ||
                dl.trim() !== (baseline?.lineHeight ?? '') ||
                du.trim() !== (baseline?.use ?? ''))
            return (
              <div className={'hue-row-edit' + (isEd ? ' editing' : '')} key={row.name}>
                <div className="hue-edit-name">
                  {isEd ? (
                    <input
                      className="hue-edit-text"
                      value={dn}
                      onChange={(e) => setDraftScale((d) => ({ ...d, name: e.target.value.toLowerCase() }))}
                      spellCheck={false}
                      aria-label="Step name"
                    />
                  ) : (
                    <code className="hue-edit-token">--type-{row.name}-*</code>
                  )}
                </div>
                <div className="typography-inline-preview-cell">
                  <p
                    className="typography-inline-preview"
                    style={
                      isEd
                        ? {
                            fontFamily: 'var(--font-sans)',
                            fontSize: ds.trim() || row.size,
                            lineHeight: dl.trim() || row.lineHeight,
                          }
                        : {
                            fontFamily: 'var(--font-sans)',
                            fontSize: `var(--type-${row.name}-size)`,
                            lineHeight: `var(--type-${row.name}-lh)`,
                          }
                    }
                  >
                    {TABLE_INLINE_SCALE_SAMPLE}
                  </p>
                </div>
                <div>
                  {isEd ? (
                    <input
                      className="hue-edit-hex"
                      value={ds}
                      onChange={(e) => setDraftScale((d) => ({ ...d, size: e.target.value }))}
                      aria-label="Size"
                    />
                  ) : (
                    <code className="hue-edit-hex-static">{augmentRemWithPx(row.size)}</code>
                  )}
                </div>
                <div>
                  {isEd ? (
                    <input
                      className="hue-edit-hex"
                      value={dl}
                      onChange={(e) => setDraftScale((d) => ({ ...d, lineHeight: e.target.value }))}
                      aria-label="Line height"
                    />
                  ) : (
                    <code className="hue-edit-hex-static">{augmentRemWithPx(row.lineHeight)}</code>
                  )}
                </div>
                <div>
                  {isEd ? (
                    <input
                      className="hue-edit-text use-edit"
                      value={du}
                      onChange={(e) => setDraftScale((d) => ({ ...d, use: e.target.value }))}
                      placeholder="Where to use"
                    />
                  ) : (
                    <span className="token-use">{du || <em style={{ color: 'var(--text-tertiary)' }}>—</em>}</span>
                  )}
                </div>
                <div className="hue-row-actions">
                  {isEd ? (
                    <>
                      <button type="button" className="icon-btn" disabled={busy} onClick={cancelEditScale} title="Cancel">
                        <X size={14} />
                      </button>
                      <button type="button" className="icon-btn icon-btn-primary" disabled={busy || !dirty} onClick={commitEditScale} title="Save">
                        <Save size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={busy || !!editingScale || !!editingWeight || !!editingFont}
                        onClick={() => startEditScale(row.name)}
                        title="Edit"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        disabled={busy || !!editingScale || !!editingWeight || !!editingFont}
                        onClick={() => deleteScale(row.name)}
                        title="Delete"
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
              disabled={busy || !!editingScale || !!editingWeight || !!editingFont}
              onClick={addScale}
            >
              <Plus size={14} aria-hidden /> Add token
            </button>
          </div>
        </div>
      </div>

      {/* Weights */}
      <div className="subsection">
        <h4 className="subsection-subtitle">Weights</h4>
        <p className="subsection-desc">Maps to <code>--font-{'{name}'}</code> (numeric CSS font-weight).</p>
        <div className="hue-table typography-weight-table">
          <div className="hue-table-head">
            <div>Name</div>
            <div>Value</div>
            <div>Preview</div>
            <div>Use</div>
            <div className="hue-table-actions-head">Actions</div>
          </div>
          {weightRows.map((row) => {
            const isEd = editingWeight === row.name
            const dn = isEd ? draftWeight.name : row.name
            const dv = isEd ? draftWeight.value : row.value
            const du = isEd ? draftWeight.use : row.use
            const valid = isValidScaleName(dn.trim()) && isValidFontWeightValue(dv)
            const baseline = baselineWeightRef.current.find((x) => x.name === row.name)
            const dirty =
              isEd &&
              valid &&
              (dn.trim() !== (baseline?.name ?? '') ||
                dv.trim() !== (baseline?.value ?? '') ||
                du.trim() !== (baseline?.use ?? ''))
            return (
              <div className={'hue-row-edit' + (isEd ? ' editing' : '')} key={row.name}>
                <div className="hue-edit-name">
                  {isEd ? (
                    <input
                      className="hue-edit-text"
                      value={dn}
                      onChange={(e) => setDraftWeight((d) => ({ ...d, name: e.target.value.toLowerCase() }))}
                      spellCheck={false}
                    />
                  ) : (
                    <code className="hue-edit-token">--font-{row.name}</code>
                  )}
                </div>
                <div>
                  {isEd ? (
                    <input className="hue-edit-hex" value={dv} onChange={(e) => setDraftWeight((d) => ({ ...d, value: e.target.value }))} />
                  ) : (
                    <code className="hue-edit-hex-static">{row.value}</code>
                  )}
                </div>
                <div className="typography-inline-preview-cell">
                  <p
                    className="typography-inline-preview typography-inline-preview--weight"
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontWeight: isEd ? Number(dv) || 400 : Number(row.value) || 400,
                    }}
                  >
                    {TABLE_INLINE_WEIGHT_SAMPLE}
                  </p>
                </div>
                <div>
                  {isEd ? (
                    <input className="hue-edit-text use-edit" value={du} onChange={(e) => setDraftWeight((d) => ({ ...d, use: e.target.value }))} />
                  ) : (
                    <span className="token-use">{du || <em style={{ color: 'var(--text-tertiary)' }}>—</em>}</span>
                  )}
                </div>
                <div className="hue-row-actions">
                  {isEd ? (
                    <>
                      <button type="button" className="icon-btn" disabled={busy} onClick={cancelEditWeight}>
                        <X size={14} />
                      </button>
                      <button type="button" className="icon-btn icon-btn-primary" disabled={busy || !dirty} onClick={commitEditWeight}>
                        <Save size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={busy || !!editingScale || !!editingWeight || !!editingFont}
                        onClick={() => startEditWeight(row.name)}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        disabled={busy || !!editingScale || !!editingWeight || !!editingFont}
                        onClick={() => deleteWeight(row.name)}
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
              disabled={busy || !!editingScale || !!editingWeight || !!editingFont}
              onClick={addWeight}
            >
              <Plus size={14} aria-hidden /> Add token
            </button>
          </div>
        </div>
      </div>

      {/* Fonts */}
      <div className="subsection">
        <h4 className="subsection-subtitle">Families</h4>
        <p className="subsection-desc">Font stacks referenced as <code>--font-{'{key}'}</code>.</p>
        <div className="hue-table typography-font-table">
          <div className="hue-table-head">
            <div>Name</div>
            <div>Stack</div>
            <div>Preview</div>
            <div>Use</div>
            <div className="hue-table-actions-head">Actions</div>
          </div>
          {fontRows.map((row) => {
            const isEd = editingFont === row.name
            const dn = isEd ? draftFont.name : row.name
            const dv = isEd ? draftFont.value : row.value
            const du = isEd ? draftFont.use : row.use
            const valid = isValidScaleName(dn.trim()) && isNonEmptyString(dv)
            const baseline = baselineFontRef.current.find((x) => x.name === row.name)
            const dirty =
              isEd &&
              valid &&
              (dn.trim() !== (baseline?.name ?? '') ||
                dv.trim() !== (baseline?.value ?? '') ||
                du.trim() !== (baseline?.use ?? ''))
            return (
              <div className={'hue-row-edit' + (isEd ? ' editing' : '')} key={row.name}>
                <div className="hue-edit-name">
                  {isEd ? (
                    <input
                      className="hue-edit-text"
                      value={dn}
                      onChange={(e) => setDraftFont((d) => ({ ...d, name: e.target.value.toLowerCase() }))}
                      spellCheck={false}
                    />
                  ) : (
                    <code className="hue-edit-token">--font-{row.name}</code>
                  )}
                </div>
                <div>
                  {isEd ? (
                    <input
                      className="hue-edit-text"
                      value={dv}
                      onChange={(e) => setDraftFont((d) => ({ ...d, value: e.target.value }))}
                      style={{ textTransform: 'none' }}
                    />
                  ) : (
                    <code className="hue-edit-hex-static" style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
                      {row.value}
                    </code>
                  )}
                </div>
                <div className="typography-inline-preview-cell">
                  <p
                    className="typography-inline-preview typography-inline-preview--font"
                    style={{
                      fontFamily: isEd ? (dv.trim() ? dv.trim() : 'var(--font-sans)') : `var(--font-${row.name})`,
                      fontWeight: 'var(--font-regular)',
                    }}
                  >
                    {TABLE_INLINE_FONT_SAMPLE}
                  </p>
                </div>
                <div>
                  {isEd ? (
                    <input className="hue-edit-text use-edit" value={du} onChange={(e) => setDraftFont((d) => ({ ...d, use: e.target.value }))} />
                  ) : (
                    <span className="token-use">{du || <em style={{ color: 'var(--text-tertiary)' }}>—</em>}</span>
                  )}
                </div>
                <div className="hue-row-actions">
                  {isEd ? (
                    <>
                      <button type="button" className="icon-btn" disabled={busy} onClick={cancelEditFont}>
                        <X size={14} />
                      </button>
                      <button type="button" className="icon-btn icon-btn-primary" disabled={busy || !dirty} onClick={commitEditFont}>
                        <Save size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={busy || !!editingScale || !!editingWeight || !!editingFont}
                        onClick={() => startEditFont(row.name)}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        disabled={busy || !!editingScale || !!editingWeight || !!editingFont}
                        onClick={() => deleteFont(row.name)}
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
              disabled={busy || !!editingScale || !!editingWeight || !!editingFont}
              onClick={addFont}
            >
              <Plus size={14} aria-hidden /> Add token
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
