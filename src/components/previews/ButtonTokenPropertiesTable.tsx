import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Edit3, Plus, Trash2, X } from 'lucide-react'
import type { IndexItem, ItemDetail } from '../../lib/types'
import { api } from '../../lib/api'
import {
  buildTokenPropertyTableBody,
  hasAnyPropertyTypeTokenTable,
  isLikelyCssVar,
  newRowId,
  parseTokenPropertySections,
  removeMarkdownLevel2Section,
  replaceMultipleSectionTokenTables,
  ensureAllTokenPropertySectionsInMd,
  type TokenPropertyRow,
} from '../../lib/componentTokenTable'
import { getDefaultTokenPropertySections } from '../../lib/defaultComponentTokenSections'
import { extractCssVariableNames } from '../../lib/cssVarCatalog'
import {
  classifyResolvedValue,
  formatResolvedForTable,
  resolveCssVariableComputed,
  resolveDeclaredColorTokenForDisplay,
} from '../../lib/resolveCssVar'
import {
  buildVarsByGroup,
  inferTokenTypeFromVarName,
  tokenAllowedForType,
} from '../../lib/tokenVarsByGroup'
import {
  getCssPrefixFromTokenJson,
  isValidTokenGroupSlug,
  RESERVED_TOKEN_GROUP_SLUGS,
  slugPrefixesFromTokenCatalog,
  supportsScaleTokenAppend,
} from '../../lib/customScaleTokens'
import {
  appendScaleEntryToTokenGroup,
  appendSizingScaleEntry,
  appendThemeTokenEntry,
  type SizingSubsection,
} from '../../lib/appendScaleToken'
import { isValidScaleName, isValidScaleValue } from '../../lib/scales'
import {
  THEME_MD_SPECS,
  inferThemeSectionKeyFromCssVar,
  isValidThemeMapping,
  isValidThemeSlug,
  sectionDisplayTitle,
} from '../../lib/themeTokens'
import {
  DEFAULT_ACCORDION_EXPERIMENT_TOKEN_CRITERIA,
  isAccordionExperimentTokenCriteria,
  isAccordionExperimentTokenRowRelevant,
  type AccordionExperimentTokenCriteria,
} from '../../lib/accordionExperimentTokenRelevance'
import {
  DEFAULT_BUTTON_EXPERIMENT_TOKEN_CRITERIA,
  isButtonExperimentTokenRowRelevant,
  type ButtonExperimentTokenCriteria,
} from '../../lib/buttonExperimentTokenRelevance'
import { buildMarkdownWithTokenRowDraft } from '../../lib/tokenPropertyPreviewMd'
import { lockBodyScroll } from '../../lib/floatingPickerPosition'
import { useFsEvents } from '../../lib/sse'
import { useToast } from '../Toast'
import { useConfirm } from '../ConfirmDialog'
import { CssVarPicker } from '../CssVarPicker'
import { TokenTypePicker } from '../TokenTypePicker'
import { TokenValuePreview } from '../TokenValuePreview'
import {
  TokenPropertyLivePreview,
  experimentPreviewFilterCheckboxLabel,
  type ExperimentPreviewConfig,
} from './TokenPropertyPreviewModal'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import tokensCss from '../../styles/tokens.css?raw'
import dsCss from '../../styles/ds.css?raw'

interface Props {
  detail: ItemDetail
  onSaved: () => void | Promise<void>
  /** When set (e.g. Button / Accordion experiment preview), user can narrow rows to those matching live filters. */
  previewTokenCriteria?: ButtonExperimentTokenCriteria | AccordionExperimentTokenCriteria | null
  /** Theme on the parent preview stage (for modal preview + token pickers). */
  previewSurfaceTheme?: 'light' | 'dark'
  /** Enables “limit preview to filters” in the edit preview modal for Button experiment. */
  experimentPreview?: ExperimentPreviewConfig | null
}

interface SectionState {
  sectionTitle: string
  rows: TokenPropertyRow[]
}

type EditTarget = { sectionTitle: string; rowId: string }

function inferSizingSubsectionFromToken(token: string): SizingSubsection {
  const x = token.trim()
  const t = x.startsWith('--') ? x : x ? `--${x}` : ''
  if (!t) return 'icon'
  return t.startsWith('--component-height-') ? 'componentHeight' : 'icon'
}

function sectionsFromMd(md: string, componentName: string, slugPrefixes?: Record<string, string>): SectionState[] {
  const hasTable = hasAnyPropertyTypeTokenTable(md)
  const defaults = getDefaultTokenPropertySections(componentName)
  const parsed = parseTokenPropertySections(md)
  const useDefaults = !hasTable && defaults != null && defaults.length > 0
  const source = useDefaults ? defaults : parsed
  return source.map((s) => ({
    sectionTitle: s.sectionTitle,
    rows: s.rows.map((r) => ({
      ...r,
      tokenType: r.tokenType || inferTokenTypeFromVarName(r.token, slugPrefixes),
      id: newRowId(),
    })),
  }))
}

function ResolvedValue({ token, tick }: { token: string; tick: number }) {
  void tick
  const name = token.trim().startsWith('--') ? token.trim() : `--${token.trim()}`
  if (!name || name === '--') {
    return <code className="btn-token-resolved">—</code>
  }
  const computed = resolveCssVariableComputed(name)
  const kind = classifyResolvedValue(computed)
  const { main, detail } = formatResolvedForTable(name)
  if (kind === 'color') {
    const displayToken = resolveDeclaredColorTokenForDisplay(name)
    const title =
      displayToken !== name
        ? `Semantic: ${name} · ${detail || main}`
        : [name, detail || main].filter(Boolean).join(' → ')
    return (
      <span className="btn-token-value-pair" title={title}>
        <code className="btn-token-ref">{displayToken}</code>
        <code className="btn-token-resolved">{main}</code>
      </span>
    )
  }
  return (
    <code className="btn-token-resolved" title={detail || undefined}>
      {main}
    </code>
  )
}

export function ButtonTokenPropertiesTable({
  detail,
  onSaved,
  previewTokenCriteria = null,
  previewSurfaceTheme = 'dark',
  experimentPreview = null,
}: Props) {
  const { push } = useToast()
  const confirm = useConfirm()
  const [sections, setSections] = useState<SectionState[]>([])
  const [editingTarget, setEditingTarget] = useState<EditTarget | null>(null)
  const [draft, setDraft] = useState({ property: '', tokenType: '', token: '' })
  const [busy, setBusy] = useState(false)
  const baselineRef = useRef<TokenPropertyRow | null>(null)
  const pendingAddRef = useRef<EditTarget | null>(null)
  const [themeTick, setThemeTick] = useState(0)
  const [tokenIndex, setTokenIndex] = useState<IndexItem[]>([])
  const [tokenJsonByName, setTokenJsonByName] = useState<Record<string, unknown>>({})
  const [catalogTick, setCatalogTick] = useState(0)
  const [newSectionTitleDraft, setNewSectionTitleDraft] = useState('')
  const [addTypeOpen, setAddTypeOpen] = useState(false)
  const [addTypeSlug, setAddTypeSlug] = useState('')
  const [addTypeTitle, setAddTypeTitle] = useState('')
  const [addTypeDesc, setAddTypeDesc] = useState('')
  const [addTokenOpen, setAddTokenOpen] = useState(false)
  const [addTokenForSlug, setAddTokenForSlug] = useState('')
  const [addTokName, setAddTokName] = useState('')
  const [addTokValue, setAddTokValue] = useState('1rem')
  const [addTokUse, setAddTokUse] = useState('')
  const [addSizingSubsection, setAddSizingSubsection] = useState<SizingSubsection>('icon')
  const [addThemeSection, setAddThemeSection] = useState('icon')
  const [addThemeDark, setAddThemeDark] = useState('var(--white)')
  const [addThemeLight, setAddThemeLight] = useState('var(--black)')
  const [showRelevantTokenRowsOnly, setShowRelevantTokenRowsOnly] = useState(false)
  const [limitPreviewToFilters, setLimitPreviewToFilters] = useState(false)
  const [editPreviewTheme, setEditPreviewTheme] = useState<'light' | 'dark'>(previewSurfaceTheme)
  const lastEditSessionKey = useRef<string | null>(null)
  /** Always read latest markdown / kind / name when persisting (avoids stale closures vs parent reloads). */
  const detailRef = useRef(detail)
  detailRef.current = detail

  const allVarNames = useMemo(() => extractCssVariableNames(tokensCss, dsCss), [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const idx = await api.index()
        if (cancelled) return
        const tokens = idx.tokens
        setTokenIndex(tokens)
        const pairs = await Promise.all(
          tokens.map(async (t) => {
            try {
              const d = await api.get('tokens', t.name)
              return [t.name, d.json ?? {}] as const
            } catch {
              return [t.name, {}] as const
            }
          }),
        )
        if (cancelled) return
        setTokenJsonByName(Object.fromEntries(pairs))
      } catch {
        if (!cancelled) setTokenIndex([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [catalogTick])

  useFsEvents(
    useCallback((e) => {
      if (e.kind === 'tokens') setCatalogTick((n) => n + 1)
    }, []),
  )

  const slugPrefixes = useMemo(
    () => slugPrefixesFromTokenCatalog(tokenIndex, tokenJsonByName),
    [tokenIndex, tokenJsonByName],
  )

  const varsByGroup = useMemo(
    () => buildVarsByGroup(allVarNames, tokenIndex, tokenJsonByName),
    [allVarNames, tokenIndex, tokenJsonByName],
  )

  const typeChoices = useMemo(() => {
    const fromIndex = tokenIndex.map((t) => t.name).sort((a, b) => a.localeCompare(b))
    if (fromIndex.length) {
      if (varsByGroup.other?.length && !fromIndex.includes('other')) fromIndex.push('other')
      return fromIndex
    }
    return Object.keys(varsByGroup)
      .filter((k) => (varsByGroup[k]?.length ?? 0) > 0)
      .sort((a, b) => a.localeCompare(b))
  }, [tokenIndex, varsByGroup])

  useEffect(() => {
    setSections(sectionsFromMd(detail.md ?? '', detail.name, slugPrefixes))
    setEditingTarget(null)
    baselineRef.current = null
    pendingAddRef.current = null
  }, [detail.name, detail.md, detail.mtime, slugPrefixes])

  useEffect(() => {
    if (detail.kind !== 'components') return
    const defaults = getDefaultTokenPropertySections(detail.name)
    if (!defaults?.length) return
    if (hasAnyPropertyTypeTokenTable(detail.md ?? '')) return

    void (async () => {
      try {
        const fresh = await api.get('components', detail.name)
        const currentMd = fresh.md ?? ''
        if (hasAnyPropertyTypeTokenTable(currentMd)) return

        const payloads = defaults.map((s) => ({
          sectionTitle: s.sectionTitle,
          tableBody: buildTokenPropertyTableBody(s.rows),
        }))
        const next = ensureAllTokenPropertySectionsInMd(currentMd, payloads)
        const normCur = currentMd.replace(/\r\n/g, '\n').trimEnd()
        const normNext = next.replace(/\r\n/g, '\n').trimEnd()
        if (normNext === normCur) return

        await api.saveFile(detail.kind, detail.name, `${detail.name}.md`, next)
        push('Synced Property | Type | Token studio tables from the component preset.')
        await onSaved()
      } catch (e) {
        push(`Could not restore token tables: ${e instanceof Error ? e.message : String(e)}`)
      }
    })()
  }, [detail.kind, detail.name, detail.md, detail.mtime, onSaved, push])

  useEffect(() => {
    const el = document.documentElement
    const bump = () => setThemeTick((n) => n + 1)
    const obs = new MutationObserver(bump)
    obs.observe(el, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    window.addEventListener('dsm-css-vars-updated', bump)
    return () => {
      obs.disconnect()
      window.removeEventListener('dsm-css-vars-updated', bump)
    }
  }, [])

  const persistSections = useCallback(
    async (nextSections: SectionState[]): Promise<boolean> => {
      const d = detailRef.current
      const updates = nextSections.map((sec) => ({
        sectionTitle: sec.sectionTitle,
        tableBody: buildTokenPropertyTableBody(
          sec.rows.map((r) => ({ property: r.property, tokenType: r.tokenType, token: r.token })),
        ),
      }))
      setBusy(true)
      try {
        const md = replaceMultipleSectionTokenTables(d.md ?? '', updates)
        await api.saveFile(d.kind, d.name, `${d.name}.md`, md)
        push(`Saved token map to ${d.name}.md`)
        await onSaved()
        window.dispatchEvent(new Event('dsm-css-vars-updated'))
        return true
      } catch (e) {
        push(`Save failed: ${e instanceof Error ? e.message : String(e)}`)
        return false
      } finally {
        setBusy(false)
      }
    },
    [onSaved, push],
  )

  async function submitAddType() {
    const slug = addTypeSlug.trim().toLowerCase()
    if (!isValidTokenGroupSlug(slug)) {
      push('Slug must start with a letter and use lowercase letters, digits, or dashes only.')
      return
    }
    if (RESERVED_TOKEN_GROUP_SLUGS.has(slug)) {
      push(`The name "${slug}" is reserved for a built-in token file.`)
      return
    }
    setBusy(true)
    try {
      await api.createTokenGroup({
        slug,
        title: addTypeTitle.trim() || undefined,
        description: addTypeDesc.trim() || undefined,
      })
      setDraft((d) => ({ ...d, tokenType: slug, token: '' }))
      setCatalogTick((n) => n + 1)
      push(`Created token group “${slug}”.`)
      setAddTypeOpen(false)
      setAddTypeSlug('')
      setAddTypeTitle('')
      setAddTypeDesc('')
      window.dispatchEvent(new Event('dsm-css-vars-updated'))
    } catch (e) {
      push(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  async function submitAddToken() {
    const slug = (addTokenForSlug.trim() || draft.tokenType.trim()).trim()
    if (!supportsScaleTokenAppend(slug)) {
      push('This token type does not support adding tokens from here.')
      return
    }
    const name = addTokName.trim().toLowerCase()
    const use = addTokUse.trim()

    if (slug === 'theme') {
      if (!isValidThemeSlug(name)) {
        push('Use a lowercase slug with letters, digits, and dashes only (e.g. custom-link).')
        return
      }
      const dk = addThemeDark.trim()
      const lt = addThemeLight.trim()
      if (!isValidThemeMapping(lt) || !isValidThemeMapping(dk)) {
        push('Light and dark must look like var(--token-name) using color primitives from Colors.')
        return
      }
      setBusy(true)
      try {
        const tokenName = await appendThemeTokenEntry(addThemeSection, name, dk, lt, use)
        setDraft((dr) => ({ ...dr, token: tokenName }))
        setCatalogTick((n) => n + 1)
        push(`Added ${tokenName}`)
        setAddTokenOpen(false)
        setAddTokName('')
        setAddTokUse('')
        window.dispatchEvent(new Event('dsm-css-vars-updated'))
      } catch (e) {
        push(e instanceof Error ? e.message : String(e))
      } finally {
        setBusy(false)
      }
      return
    }

    const value = addTokValue.trim()
    if (!isValidScaleName(name)) {
      push('Token key must use lowercase letters, digits, or dashes (e.g. md, 2xl).')
      return
    }
    if (!isValidScaleValue(value)) {
      push('Use a simple CSS length for value (e.g. 1rem, 8px).')
      return
    }
    setBusy(true)
    try {
      if (slug === 'sizing') {
        await appendSizingScaleEntry(addSizingSubsection, { name, value, use })
        const cssStem = addSizingSubsection === 'componentHeight' ? 'component-height' : 'icon'
        const tokenName = `--${cssStem}-${name}`
        setDraft((dr) => ({ ...dr, token: tokenName }))
        setCatalogTick((n) => n + 1)
        push(`Added ${tokenName}`)
      } else {
        await appendScaleEntryToTokenGroup(slug, { name, value, use })
        const d = await api.get('tokens', slug)
        const px = getCssPrefixFromTokenJson(d.json, slug)
        setDraft((dr) => ({ ...dr, token: `--${px}-${name}` }))
        setCatalogTick((n) => n + 1)
        push(`Added --${px}-${name}`)
      }
      setAddTokenOpen(false)
      setAddTokName('')
      setAddTokValue('1rem')
      setAddTokUse('')
      window.dispatchEvent(new Event('dsm-css-vars-updated'))
    } catch (e) {
      push(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  function normalizeTok(t: string) {
    const x = t.trim()
    return x.startsWith('--') ? x : `--${x}`
  }

  function pickerOptionsForType(tt: string): string[] {
    const list = varsByGroup[tt] ?? []
    if (list.length) return list
    return allVarNames
  }

  function rowIssues(row: TokenPropertyRow) {
    const tt = row.tokenType.trim()
    const tkn = normalizeTok(row.token)
    const orphanType = tt.length > 0 && varsByGroup[tt] === undefined
    const list = varsByGroup[tt] ?? []
    const orphanToken = tt.length > 0 && list.length > 0 && !tokenAllowedForType(tkn, tt, varsByGroup)
    return { orphanType, orphanToken }
  }

  function startEdit(sectionTitle: string, row: TokenPropertyRow) {
    pendingAddRef.current = null
    baselineRef.current = { ...row }
    setEditingTarget({ sectionTitle, rowId: row.id })
    setDraft({ property: row.property, tokenType: row.tokenType, token: row.token })
  }

  function cancelEdit() {
    const t = editingTarget
    if (t && pendingAddRef.current?.rowId === t.rowId && pendingAddRef.current?.sectionTitle === t.sectionTitle) {
      setSections((prev) =>
        prev.map((s) =>
          s.sectionTitle === t.sectionTitle ? { ...s, rows: s.rows.filter((x) => x.id !== t.rowId) } : s,
        ),
      )
      pendingAddRef.current = null
    }
    setEditingTarget(null)
    baselineRef.current = null
  }

  useEffect(() => {
    if (!editingTarget) return
    return lockBodyScroll()
  }, [editingTarget])

  useEffect(() => {
    if (!editingTarget) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancelEdit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editingTarget])

  useEffect(() => {
    if (!editingTarget) {
      lastEditSessionKey.current = null
      return
    }
    const key = `${editingTarget.sectionTitle}:${editingTarget.rowId}`
    if (lastEditSessionKey.current !== key) {
      lastEditSessionKey.current = key
      setEditPreviewTheme(previewSurfaceTheme)
    }
  }, [editingTarget, previewSurfaceTheme])

  async function commitEdit(): Promise<boolean> {
    const t = editingTarget
    if (!t) return false
    const prop = draft.property.trim()
    const tt = draft.tokenType.trim()
    const tok = draft.token.trim()
    if (!prop || !tt || !tok) {
      push('Property, type, and token are required')
      return false
    }
    if (!isLikelyCssVar(tok)) {
      const ok = await confirm({
        title: 'Unusual token',
        message: `“${tok}” does not look like a CSS custom property (--name). Save anyway?`,
        confirmLabel: 'Save',
      })
      if (!ok) return false
    }
    const next = sections.map((s) =>
      s.sectionTitle !== t.sectionTitle
        ? s
        : {
            ...s,
            rows: s.rows.map((r) => (r.id === t.rowId ? { ...r, property: prop, tokenType: tt, token: tok } : r)),
          },
    )
    setSections(next)
    setEditingTarget(null)
    baselineRef.current = null
    pendingAddRef.current = null
    return await persistSections(next)
  }

  function sectionExists(title: string): boolean {
    return sections.some((s) => s.sectionTitle.trim().toLowerCase() === title.trim().toLowerCase())
  }

  async function addSection() {
    if (editingTarget) {
      push('Finish or cancel the current edit first')
      return
    }
    const title = newSectionTitleDraft.trim()
    if (!title) {
      push('Enter a section heading (shown as ## … in markdown)')
      return
    }
    if (sectionExists(title)) {
      push('A section with that title already exists')
      return
    }
    const next: SectionState[] = [...sections, { sectionTitle: title, rows: [] }]
    setSections(next)
    setNewSectionTitleDraft('')
    await persistSections(next)
  }

  async function deleteSection(sectionTitle: string) {
    if (editingTarget) {
      push('Finish or cancel the current edit first')
      return
    }
    const ok = await confirm({
      title: 'Remove section?',
      message: (
        <>
          Remove <code className="token">## {sectionTitle}</code> and its Property | Type | Token table from{' '}
          <code className="token">{detail.name}.md</code>?
        </>
      ),
      danger: true,
      confirmLabel: 'Remove section',
    })
    if (!ok) return
    const md = removeMarkdownLevel2Section(detailRef.current.md ?? '', sectionTitle)
    setBusy(true)
    try {
      await api.saveFile(detailRef.current.kind, detailRef.current.name, `${detailRef.current.name}.md`, md)
      push(`Removed section “${sectionTitle}”`)
      setSections(sectionsFromMd(md, detailRef.current.name, slugPrefixes))
      await onSaved()
    } catch (e) {
      push(`Save failed: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setBusy(false)
    }
  }

  async function deleteRow(sectionTitle: string, row: TokenPropertyRow) {
    const ok = await confirm({
      title: 'Remove property?',
      message: `Remove “${row.property}” from the “${sectionTitle}” table in ${detail.name}.md?`,
      danger: true,
      confirmLabel: 'Remove',
    })
    if (!ok) return
    const next = sections.map((s) =>
      s.sectionTitle !== sectionTitle ? s : { ...s, rows: s.rows.filter((r) => r.id !== row.id) },
    )
    setSections(next)
    if (editingTarget?.rowId === row.id && editingTarget.sectionTitle === sectionTitle) {
      setEditingTarget(null)
      baselineRef.current = null
    }
    await persistSections(next)
  }

  function addRow(sectionTitle: string) {
    if (editingTarget) {
      push('Finish or cancel the current edit first')
      return
    }
    const tt = typeChoices[0] ?? 'theme'
    const firstTok = varsByGroup[tt]?.[0] ?? allVarNames[0] ?? '--surface-base'
    const id = newRowId()
    const row: TokenPropertyRow = { id, property: 'New property', tokenType: tt, token: firstTok }
    const next = sections.map((s) =>
      s.sectionTitle !== sectionTitle ? s : { ...s, rows: [...s.rows, row] },
    )
    setSections(next)
    baselineRef.current = { ...row }
    pendingAddRef.current = { sectionTitle, rowId: id }
    setEditingTarget({ sectionTitle, rowId: id })
    setDraft({ property: row.property, tokenType: tt, token: row.token })
  }

  const base = baselineRef.current
  const dirty =
    !!editingTarget &&
    !!base &&
    (pendingAddRef.current?.rowId === editingTarget.rowId &&
    pendingAddRef.current?.sectionTitle === editingTarget.sectionTitle
      ? true
      : draft.property.trim() !== base.property.trim() ||
        draft.tokenType.trim() !== base.tokenType.trim() ||
        draft.token.trim() !== base.token.trim())
  const valid =
    draft.property.trim().length > 0 && draft.tokenType.trim().length > 0 && draft.token.trim().length > 0

  const criteriaForRowFilter = useMemo(():
    | ButtonExperimentTokenCriteria
    | AccordionExperimentTokenCriteria
    | null => {
    if (previewTokenCriteria) return previewTokenCriteria
    if (detail.name === 'ButtonExperiment') return DEFAULT_BUTTON_EXPERIMENT_TOKEN_CRITERIA
    if (detail.name === 'AccordionExperiment') return DEFAULT_ACCORDION_EXPERIMENT_TOKEN_CRITERIA
    return null
  }, [previewTokenCriteria, detail.name])

  const sectionViews = useMemo(() => {
    const crit = criteriaForRowFilter
    const narrow = !!crit && showRelevantTokenRowsOnly
    return sections.map((sec) => {
      const visibleRows =
        narrow && crit
          ? sec.rows.filter((r) =>
              isAccordionExperimentTokenCriteria(crit)
                ? isAccordionExperimentTokenRowRelevant(sec.sectionTitle, r.property, crit)
                : isButtonExperimentTokenRowRelevant(sec.sectionTitle, r.property, crit),
            )
          : sec.rows
      return { sectionTitle: sec.sectionTitle, visibleRows }
    })
  }, [sections, criteriaForRowFilter, showRelevantTokenRowsOnly])

  const tokenRowStats = useMemo(() => {
    const total = sections.reduce((n, s) => n + s.rows.length, 0)
    const visible = sectionViews.reduce((n, s) => n + s.visibleRows.length, 0)
    return { total, visible }
  }, [sections, sectionViews])

  const previewMarkdownDraft = useMemo(() => {
    if (!editingTarget) return detail.md ?? ''
    return buildMarkdownWithTokenRowDraft(
      detail.md ?? '',
      sections,
      { sectionTitle: editingTarget.sectionTitle, rowId: editingTarget.rowId },
      draft,
    )
  }, [detail.md, sections, editingTarget, draft])

  const editingRowSnapshot = useMemo(() => {
    if (!editingTarget) return null
    const sec = sections.find((s) => s.sectionTitle === editingTarget.sectionTitle)
    return sec?.rows.find((r) => r.id === editingTarget.rowId) ?? null
  }, [editingTarget, sections])

  const addTokenDialogSlug = (addTokenForSlug.trim() || draft.tokenType.trim()).trim()

  return (
    <div className="btn-token-props-layout">
    <div className="btn-token-props-wrap">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 'var(--space-md)',
          marginBottom: 'var(--space-md)',
        }}
      >
        <h4 className="subsection-subtitle" style={{ marginBottom: 0 }}>
          Token properties
        </h4>
        {criteriaForRowFilter ? (
          <label
            className="btn-token-relevant-toggle"
            style={{
              display: 'inline-flex',
              alignItems: 'flex-start',
              gap: 'var(--space-sm)',
              cursor: editingTarget ? 'not-allowed' : 'pointer',
              maxWidth: '28rem',
              fontSize: 'var(--type-caption-size, 0.8125rem)',
              lineHeight: 1.35,
              color: 'var(--text-secondary)',
            }}
          >
            <input
              type="checkbox"
              checked={showRelevantTokenRowsOnly}
              disabled={!!editingTarget}
              onChange={(e) => setShowRelevantTokenRowsOnly(e.target.checked)}
              aria-describedby="btn-token-relevant-hint"
              style={{ marginTop: '0.15em', flexShrink: 0 }}
            />
            <span>
              <span style={{ color: 'var(--text-primary)' }}>Match preview filters</span>
              <span id="btn-token-relevant-hint" className="visually-hidden">
                When checked, only token rows that likely affect the current Token type, Size, State, label, and icon
                filters are shown.
              </span>
              {showRelevantTokenRowsOnly ? (
                <span aria-hidden>
                  {' '}
                  — showing {tokenRowStats.visible} of {tokenRowStats.total} rows
                </span>
              ) : null}
            </span>
          </label>
        ) : null}
      </div>

      {sectionViews.map(({ sectionTitle, visibleRows }) => {
        if (visibleRows.length === 0 && showRelevantTokenRowsOnly && criteriaForRowFilter) {
          return null
        }
        return (
        <div key={sectionTitle} className="btn-token-section-block">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-md)',
              flexWrap: 'wrap',
              marginBottom: 'var(--space-sm)',
            }}
          >
            <h5 className="btn-token-section-heading" style={{ marginBottom: 0 }}>
              {sectionTitle}
            </h5>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={busy || !!editingTarget}
              onClick={() => void deleteSection(sectionTitle)}
              title={`Remove ## ${sectionTitle} from markdown`}
            >
              <Trash2 size={14} aria-hidden /> Remove section
            </button>
          </div>
          <div className="hue-table btn-token-props-table">
            <div className="hue-table-head">
              <div>Property</div>
              <div>Token type</div>
              <div>Swatch</div>
              <div>Token</div>
              <div>Value</div>
              <div className="hue-table-actions-head">Actions</div>
            </div>
            {visibleRows.map((row) => {
              const isCurrentRow =
                editingTarget?.sectionTitle === sectionTitle && editingTarget.rowId === row.id
              const { orphanType, orphanToken } = rowIssues(row)
              return (
                <div className="hue-row-edit" key={`${sectionTitle}-${row.id}`}>
                  <div className="btn-token-col-property">
                    <span className="token-use">{row.property}</span>
                    {(orphanType || orphanToken) && (
                      <span
                        className="btn-token-issue"
                        title={orphanType ? 'Token type not in library' : 'Token not listed for this type'}
                      >
                        <AlertTriangle size={14} aria-hidden />
                      </span>
                    )}
                  </div>
                  <div>
                    <code className="hue-edit-hex-static">{row.tokenType}</code>
                  </div>
                  <div className="btn-token-col-preview">
                    <TokenValuePreview token={row.token} refreshTick={themeTick} inlineDetail />
                  </div>
                  <div className="btn-token-col-token">
                    <code className="hue-edit-hex-static">{row.token}</code>
                  </div>
                  <div>
                    <ResolvedValue token={row.token} tick={themeTick} />
                  </div>
                  <div className="hue-row-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      disabled={busy || (!!editingTarget && !isCurrentRow)}
                      onClick={() => startEdit(sectionTitle, row)}
                      title="Edit"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      disabled={busy || !!editingTarget}
                      onClick={() => void deleteRow(sectionTitle, row)}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
            <div className="hue-table-footer">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={busy || !!editingTarget}
                onClick={() => addRow(sectionTitle)}
              >
                <Plus size={14} aria-hidden /> Add property
              </button>
            </div>
          </div>
        </div>
        )
      })}

      {showRelevantTokenRowsOnly &&
      criteriaForRowFilter &&
      sectionViews.length > 0 &&
      sectionViews.every((s) => s.visibleRows.length === 0) ? (
        <p className="empty" style={{ marginTop: 'var(--space-md)' }}>
          No token rows match the current preview filters. Turn off “Match preview filters” to see every row.
        </p>
      ) : null}

      <div className="btn-token-add-section">
        <div className="prop-control-label" style={{ marginBottom: 'var(--space-sm)' }}>
          New markdown section
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', alignItems: 'center' }}>
          <input
            type="text"
            className="hue-edit-text"
            style={{ minWidth: '12rem', flex: '1 1 14rem' }}
            placeholder="Heading title (e.g. Focus ring)"
            value={newSectionTitleDraft}
            onChange={(e) => setNewSectionTitleDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void addSection()
            }}
            disabled={busy || !!editingTarget}
            aria-label="New section heading"
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={busy || !!editingTarget || !newSectionTitleDraft.trim()}
            onClick={() => void addSection()}
          >
            <Plus size={14} aria-hidden /> Add section
          </button>
        </div>
      </div>
    </div>

    {editingTarget ? (
      <>
        <div
          className="btn-token-edit-backdrop"
          onMouseDown={() => cancelEdit()}
          aria-hidden="true"
        />
        <aside
          className="btn-token-edit-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="btn-token-edit-panel-title"
        >
          <div className="btn-token-edit-panel-header">
            <h2 id="btn-token-edit-panel-title" className="btn-token-edit-panel-title">
              Edit property
            </h2>
            <button type="button" className="confirm-close" onClick={() => cancelEdit()} aria-label="Close editor">
              <X size={16} />
            </button>
          </div>
          <div className="btn-token-edit-panel-body">
            <div className="btn-token-edit-panel-fields">
            <div className="prop-control">
              <label className="prop-control-label" htmlFor="btn-token-edit-property">
                Property
              </label>
              <input
                id="btn-token-edit-property"
                type="text"
                className="hue-edit-text"
                value={draft.property}
                onChange={(e) => setDraft((d) => ({ ...d, property: e.target.value }))}
                disabled={busy}
                aria-label="Property name"
              />
            </div>
            <div className="prop-control">
              <span className="prop-control-label">Token type</span>
              <TokenTypePicker
                id="btn-token-edit-type"
                value={draft.tokenType}
                onChange={(nextType) => {
                  const opts = varsByGroup[nextType] ?? []
                  const cur = normalizeTok(draft.token)
                  const nextTok = opts.includes(cur) ? draft.token : opts[0] ?? draft.token
                  setDraft((d) => ({ ...d, tokenType: nextType, token: nextTok }))
                }}
                options={typeChoices.length ? typeChoices : ['theme']}
                disabled={busy}
                onNewType={() => {
                  setAddTypeSlug('')
                  setAddTypeTitle('')
                  setAddTypeDesc('')
                  setAddTypeOpen(true)
                }}
              />
            </div>
            <div className="prop-control">
              <span className="prop-control-label">Swatch</span>
              <div>
                <TokenValuePreview token={draft.token} refreshTick={themeTick} inlineDetail />
              </div>
            </div>
            <div className="prop-control">
              <span className="prop-control-label">Token</span>
              <CssVarPicker
                value={draft.token}
                onChange={(next) => setDraft((d) => ({ ...d, token: next }))}
                options={pickerOptionsForType(draft.tokenType)}
                disabled={busy}
                themeTick={themeTick}
                footerAction={
                  draft.tokenType.trim() && supportsScaleTokenAppend(draft.tokenType.trim())
                    ? {
                        label: 'Add token…',
                        onClick: () => {
                          const slug = draft.tokenType.trim()
                          setAddTokenForSlug(slug)
                          if (slug === 'sizing') {
                            setAddSizingSubsection(inferSizingSubsectionFromToken(draft.token))
                          }
                          if (slug === 'theme') {
                            setAddThemeSection(inferThemeSectionKeyFromCssVar(draft.token))
                            setAddThemeDark('var(--white)')
                            setAddThemeLight('var(--black)')
                          }
                          setAddTokName('')
                          setAddTokValue('1rem')
                          setAddTokUse('')
                          setAddTokenOpen(true)
                        },
                      }
                    : undefined
                }
              />
            </div>
            <div className="prop-control">
              <span className="prop-control-label">Value</span>
              <ResolvedValue token={draft.token} tick={themeTick} />
            </div>
            {(() => {
              const dr: TokenPropertyRow = {
                id: editingRowSnapshot?.id ?? '',
                property: draft.property,
                tokenType: draft.tokenType,
                token: draft.token,
              }
              const { orphanType, orphanToken } = rowIssues(dr)
              return (orphanType || orphanToken) ? (
                <p className="subsection-desc" style={{ marginTop: 0, color: 'var(--text-warning)' }}>
                  <AlertTriangle size={14} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} aria-hidden />
                  {orphanType ? 'Token type is not in the library.' : 'Token is not listed for this type.'}
                </p>
              ) : null
            })()}
            </div>

            <div className="btn-token-edit-panel-preview">
            <div className="btn-token-edit-preview-toolbar">
              <h3 className="btn-token-edit-preview-heading">Preview</h3>
            </div>
            <div className="btn-token-edit-preview-controls">
              <div className="btn-token-edit-preview-theme">
                <PreviewThemeToggle theme={editPreviewTheme} onChange={setEditPreviewTheme} />
              </div>
              {experimentPreview ? (
                <label className="btn-token-edit-limit-filters">
                  <input
                    type="checkbox"
                    checked={limitPreviewToFilters}
                    onChange={(e) => setLimitPreviewToFilters(e.target.checked)}
                  />
                  Limit preview to current experiment filters (
                  {experimentPreview ? experimentPreviewFilterCheckboxLabel(experimentPreview) : ''})
                </label>
              ) : null}
            </div>
            <TokenPropertyLivePreview
              borderless
              className="btn-token-edit-live-preview"
              detail={detail}
              previewMd={previewMarkdownDraft}
              previewSurfaceTheme={editPreviewTheme}
              experimentPreview={experimentPreview}
              limitPreviewToFilters={limitPreviewToFilters}
              editPreview={{ sectionTitle: editingTarget.sectionTitle, property: draft.property }}
              innerPadding={false}
            />
            </div>
          </div>
          <div className="btn-token-edit-panel-footer">
            <button type="button" className="btn btn-md btn-secondary" disabled={busy} onClick={() => cancelEdit()}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-md btn-primary"
              disabled={busy || !valid || !dirty}
              onClick={() => void commitEdit()}
            >
              Save
            </button>
          </div>
        </aside>
      </>
    ) : null}

      {addTypeOpen ? (
        <div
          className="confirm-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-token-type-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busy) setAddTypeOpen(false)
          }}
        >
          <div className="confirm-dialog" style={{ maxWidth: '26rem' }}>
            <div className="confirm-header" style={{ gridTemplateColumns: '1fr auto' }}>
              <h2 id="add-token-type-title" className="confirm-title">
                New token type
              </h2>
              <button
                type="button"
                className="confirm-close"
                disabled={busy}
                onClick={() => setAddTypeOpen(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="confirm-body">
              <p className="subsection-desc">
                Creates empty scale files under <code className="token">design-system/tokens/</code>. They appear in
                Foundations, the sidebar, and this Type list once the server writes them.
              </p>
              <label className="prop-control-label" htmlFor="new-token-slug">
                Slug (filename)
              </label>
              <input
                id="new-token-slug"
                type="text"
                className="hue-edit-text"
                style={{ width: '100%', marginBottom: 'var(--space-md)' }}
                placeholder="e.g. motion"
                value={addTypeSlug}
                onChange={(e) => setAddTypeSlug(e.target.value)}
                disabled={busy}
                autoComplete="off"
              />
              <label className="prop-control-label" htmlFor="new-token-title">
                Display title (optional)
              </label>
              <input
                id="new-token-title"
                type="text"
                className="hue-edit-text"
                style={{ width: '100%', marginBottom: 'var(--space-md)' }}
                placeholder="Defaults from slug"
                value={addTypeTitle}
                onChange={(e) => setAddTypeTitle(e.target.value)}
                disabled={busy}
              />
              <label className="prop-control-label" htmlFor="new-token-desc">
                Description (optional)
              </label>
              <textarea
                id="new-token-desc"
                className="hue-edit-text"
                style={{ width: '100%', minHeight: '4rem', resize: 'vertical' }}
                value={addTypeDesc}
                onChange={(e) => setAddTypeDesc(e.target.value)}
                disabled={busy}
              />
            </div>
            <div className="confirm-footer">
              <button
                type="button"
                className="btn btn-md btn-secondary"
                disabled={busy}
                onClick={() => setAddTypeOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-md btn-primary"
                disabled={busy || !addTypeSlug.trim()}
                onClick={() => void submitAddType()}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {addTokenOpen ? (
        <div
          className="confirm-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-scale-token-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busy) setAddTokenOpen(false)
          }}
        >
          <div className="confirm-dialog" style={{ maxWidth: '26rem' }}>
            <div className="confirm-header" style={{ gridTemplateColumns: '1fr auto' }}>
              <h2 id="add-scale-token-title" className="confirm-title">
                {addTokenDialogSlug === 'sizing'
                  ? 'Add sizing token'
                  : addTokenDialogSlug === 'theme'
                    ? 'Add theme token'
                    : 'Add scale token'}
              </h2>
              <button
                type="button"
                className="confirm-close"
                disabled={busy}
                onClick={() => setAddTokenOpen(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="confirm-body">
              {addTokenDialogSlug === 'sizing' ? (
                <p className="subsection-desc">
                  Appends to <code className="token">sizing.json</code> (<code className="token">componentHeight</code>{' '}
                  or <code className="token">icon</code>) and updates the matching table in{' '}
                  <code className="token">sizing.md</code>. Variables resolve as{' '}
                  <code className="token">--component-height-{'{key}'}</code> or{' '}
                  <code className="token">--icon-{'{key}'}</code>.
                </p>
              ) : addTokenDialogSlug === 'theme' ? (
                <p className="subsection-desc">
                  Appends to <code className="token">theme.json</code> under <code className="token">themes.dark</code>{' '}
                  and <code className="token">themes.light</code> and updates the matching section table in{' '}
                  <code className="token">theme.md</code>. Use color primitives such as{' '}
                  <code className="token">var(--blue-500)</code> (same rules as the Theme page).
                </p>
              ) : (
                <p className="subsection-desc">
                  Appends to{' '}
                  <code className="token">{(addTokenDialogSlug || '…') + '.json'}</code> and its markdown table.
                  Variables look like{' '}
                  <code className="token">
                    --{getCssPrefixFromTokenJson(tokenJsonByName[addTokenDialogSlug] ?? {}, addTokenDialogSlug || 'group')}
                    -*
                  </code>
                  .
                </p>
              )}
              {addTokenDialogSlug === 'sizing' ? (
                <fieldset
                  style={{
                    border: 'none',
                    margin: '0 0 var(--space-md)',
                    padding: 0,
                  }}
                >
                  <legend className="prop-control-label" style={{ marginBottom: 'var(--space-xs)', padding: 0 }}>
                    Category
                  </legend>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 'var(--space-sm)',
                        cursor: busy ? 'default' : 'pointer',
                        fontSize: 'var(--type-caption-size, 0.8125rem)',
                      }}
                    >
                      <input
                        type="radio"
                        name="sizing-subsection"
                        checked={addSizingSubsection === 'componentHeight'}
                        onChange={() => setAddSizingSubsection('componentHeight')}
                        disabled={busy}
                      />
                      <span>
                        Component heights (<code className="token">--component-height-*</code>)
                      </span>
                    </label>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 'var(--space-sm)',
                        cursor: busy ? 'default' : 'pointer',
                        fontSize: 'var(--type-caption-size, 0.8125rem)',
                      }}
                    >
                      <input
                        type="radio"
                        name="sizing-subsection"
                        checked={addSizingSubsection === 'icon'}
                        onChange={() => setAddSizingSubsection('icon')}
                        disabled={busy}
                      />
                      <span>
                        Icon sizes (<code className="token">--icon-*</code>)
                      </span>
                    </label>
                  </div>
                </fieldset>
              ) : null}
              {addTokenDialogSlug === 'theme' ? (
                <fieldset
                  style={{
                    border: 'none',
                    margin: '0 0 var(--space-md)',
                    padding: 0,
                  }}
                >
                  <legend className="prop-control-label" style={{ marginBottom: 'var(--space-xs)', padding: 0 }}>
                    Section
                  </legend>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-xs)',
                      maxHeight: '11rem',
                      overflowY: 'auto',
                    }}
                  >
                    {THEME_MD_SPECS.map((spec) => (
                      <label
                        key={spec.sectionKey}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 'var(--space-sm)',
                          cursor: busy ? 'default' : 'pointer',
                          fontSize: 'var(--type-caption-size, 0.8125rem)',
                        }}
                      >
                        <input
                          type="radio"
                          name="theme-section"
                          checked={addThemeSection === spec.sectionKey}
                          onChange={() => setAddThemeSection(spec.sectionKey)}
                          disabled={busy}
                        />
                        <span>{sectionDisplayTitle(spec.sectionKey)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : null}
              <label className="prop-control-label" htmlFor="scale-tok-name">
                {addTokenDialogSlug === 'theme' ? 'Token slug' : 'Token key'}
              </label>
              <input
                id="scale-tok-name"
                type="text"
                className="hue-edit-text"
                style={{ width: '100%', marginBottom: 'var(--space-md)' }}
                placeholder={addTokenDialogSlug === 'theme' ? 'e.g. custom-link' : 'e.g. md'}
                value={addTokName}
                onChange={(e) => setAddTokName(e.target.value)}
                disabled={busy}
              />
              {addTokenDialogSlug === 'theme' ? (
                <>
                  <label className="prop-control-label" htmlFor="theme-tok-dark">
                    Dark theme value
                  </label>
                  <input
                    id="theme-tok-dark"
                    type="text"
                    className="hue-edit-text"
                    style={{ width: '100%', marginBottom: 'var(--space-md)' }}
                    placeholder="e.g. var(--white)"
                    value={addThemeDark}
                    onChange={(e) => setAddThemeDark(e.target.value)}
                    disabled={busy}
                  />
                  <label className="prop-control-label" htmlFor="theme-tok-light">
                    Light theme value
                  </label>
                  <input
                    id="theme-tok-light"
                    type="text"
                    className="hue-edit-text"
                    style={{ width: '100%', marginBottom: 'var(--space-md)' }}
                    placeholder="e.g. var(--black)"
                    value={addThemeLight}
                    onChange={(e) => setAddThemeLight(e.target.value)}
                    disabled={busy}
                  />
                </>
              ) : (
                <>
                  <label className="prop-control-label" htmlFor="scale-tok-value">
                    CSS value
                  </label>
                  <input
                    id="scale-tok-value"
                    type="text"
                    className="hue-edit-text"
                    style={{ width: '100%', marginBottom: 'var(--space-md)' }}
                    placeholder="e.g. 1rem"
                    value={addTokValue}
                    onChange={(e) => setAddTokValue(e.target.value)}
                    disabled={busy}
                  />
                </>
              )}
              {addTokenDialogSlug !== 'sizing' ? (
                <>
                  <label className="prop-control-label" htmlFor="scale-tok-use">
                    Use / notes
                  </label>
                  <textarea
                    id="scale-tok-use"
                    className="hue-edit-text"
                    style={{ width: '100%', minHeight: '3.5rem', resize: 'vertical' }}
                    placeholder="When designers should pick this step"
                    value={addTokUse}
                    onChange={(e) => setAddTokUse(e.target.value)}
                    disabled={busy}
                  />
                </>
              ) : null}
            </div>
            <div className="confirm-footer">
              <button
                type="button"
                className="btn btn-md btn-secondary"
                disabled={busy}
                onClick={() => setAddTokenOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-md btn-primary"
                disabled={
                  busy ||
                  !addTokName.trim() ||
                  (addTokenDialogSlug === 'theme'
                    ? !addThemeDark.trim() || !addThemeLight.trim()
                    : !addTokValue.trim())
                }
                onClick={() => void submitAddToken()}
              >
                Add token
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
