import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Edit3, Plus, Save, Trash2, X } from 'lucide-react'
import type { ItemDetail } from '../lib/types'
import { api } from '../lib/api'
import { useFsEvents } from '../lib/sse'
import {
  THEME_MD_SPECS,
  buildThemeJson,
  colorPrimitivesFromColorsJson,
  flattenThemeFromJson,
  isValidThemeMapping,
  isValidThemeSlug,
  pathForNewToken,
  renderAllThemeMarkdown,
  sectionDisplayTitle,
  type ThemeFlatRow,
} from '../lib/themeTokens'
import { useToast } from './Toast'
import { useConfirm } from './ConfirmDialog'
import { ThemeMappingCell } from './ThemeCells'
import { ColorPrimitivePicker } from './ColorPrimitivePicker'

interface Props {
  detail: ItemDetail
  onSaved: () => void
}

export function ThemeEditor({ detail, onSaved }: Props) {
  const [rows, setRows] = useState<ThemeFlatRow[]>(() =>
    flattenThemeFromJson(detail.json, detail.md),
  )
  const [colorsJson, setColorsJson] = useState<unknown>(null)
  const [editingToken, setEditingToken] = useState<string | null>(null)
  const [draft, setDraft] = useState({ light: '', dark: '', use: '' })
  const [addingSection, setAddingSection] = useState<string | null>(null)
  const [addDraft, setAddDraft] = useState({ slug: '', light: 'var(--black)', dark: 'var(--white)', use: '' })
  const [busy, setBusy] = useState(false)
  const baselineRef = useRef<ThemeFlatRow[]>(rows)
  const addedTokensRef = useRef<Set<string>>(new Set())
  const { push } = useToast()
  const confirm = useConfirm()

  const loadColors = useCallback(async () => {
    try {
      const c = await api.get('tokens', 'colors')
      setColorsJson(c.json)
    } catch {
      setColorsJson(null)
    }
  }, [])

  useEffect(() => {
    loadColors()
  }, [loadColors])

  useFsEvents(
    useCallback(
      (e) => {
        if (e.kind === 'tokens' && e.name === 'colors') loadColors()
      },
      [loadColors],
    ),
  )

  useEffect(() => {
    const next = flattenThemeFromJson(detail.json, detail.md)
    setRows(next)
    baselineRef.current = next
    addedTokensRef.current.clear()
    setEditingToken(null)
    setAddingSection(null)
  }, [detail.mtime, detail.json, detail.md])

  const primitives = useMemo(() => colorPrimitivesFromColorsJson(colorsJson), [colorsJson])
  const primSet = useMemo(() => new Set(primitives), [primitives])

  const groupedRows = useMemo(() => {
    const m = new Map<string, ThemeFlatRow[]>()
    for (const r of rows) {
      const list = m.get(r.sectionKey)
      if (list) list.push(r)
      else m.set(r.sectionKey, [r])
    }
    return THEME_MD_SPECS.map((spec) => ({
      spec,
      rows: m.get(spec.sectionKey) ?? [],
    })).filter((g) => g.rows.length > 0 || addingSection === g.spec.sectionKey)
  }, [rows, addingSection])

  function startEdit(token: string) {
    if (editingToken && editingToken !== token) cancelEdit()
    const row = rows.find((r) => r.token === token)
    if (!row) return
    baselineRef.current = rows.map((r) => ({ ...r }))
    setEditingToken(token)
    setDraft({ light: row.light, dark: row.dark, use: row.use })
  }

  function cancelEdit() {
    if (!editingToken) return
    if (addedTokensRef.current.has(editingToken)) {
      const next = rows.filter((r) => r.token !== editingToken)
      setRows(next)
      addedTokensRef.current.delete(editingToken)
    } else {
      setRows(baselineRef.current.map((r) => ({ ...r })))
    }
    setEditingToken(null)
    setDraft({ light: '', dark: '', use: '' })
  }

  async function persist(nextRows: ThemeFlatRow[]) {
    const jsonFile = detail.files.find((f) => f.ext === '.json')
    const mdFile = detail.files.find((f) => f.ext === '.md')
    const newJson = buildThemeJson(detail.json, nextRows)
    const newJsonStr = JSON.stringify(newJson, null, 2) + '\n'
    const prevMd = detail.md ?? `# ${detail.name}\n`
    const newMd = renderAllThemeMarkdown(prevMd, nextRows)
    const tasks: Promise<unknown>[] = []
    if (jsonFile) tasks.push(api.saveFile('tokens', detail.name, jsonFile.path, newJsonStr))
    if (mdFile) tasks.push(api.saveFile('tokens', detail.name, mdFile.path, newMd))
    await Promise.all(tasks)
  }

  async function commitEdit() {
    if (!editingToken) return
    const lt = draft.light.trim()
    const dk = draft.dark.trim()
    if (!isValidThemeMapping(lt) || !isValidThemeMapping(dk)) {
      push('Light and dark values must look like var(--token-name) using colors from the Colors page.')
      return
    }
    const next = rows.map((r) =>
      r.token === editingToken ? { ...r, light: lt, dark: dk, use: draft.use.trim() } : r,
    )
    setBusy(true)
    try {
      await persist(next)
      setRows(next)
      baselineRef.current = next
      addedTokensRef.current.delete(editingToken)
      setEditingToken(null)
      setDraft({ light: '', dark: '', use: '' })
      push(`${editingToken} saved`)
      onSaved()
    } catch (err: unknown) {
      push('Save failed: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  async function deleteRow(token: string) {
    const ok = await confirm({
      title: `Delete ${token}?`,
      message: (
        <>
          This removes the token from <code>theme.json</code> and <code>theme.md</code>.
        </>
      ),
      confirmLabel: 'Delete',
      danger: true,
    })
    if (!ok) return
    const next = rows.filter((r) => r.token !== token)
    setBusy(true)
    try {
      await persist(next)
      setRows(next)
      baselineRef.current = next
      if (editingToken === token) {
        setEditingToken(null)
        setDraft({ light: '', dark: '', use: '' })
      }
      push(`${token} deleted`)
      onSaved()
    } catch (err: unknown) {
      push('Delete failed: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  function openAdd(sectionKey: string) {
    if (editingToken) cancelEdit()
    setAddingSection(sectionKey)
    setAddDraft({ slug: '', light: 'var(--black)', dark: 'var(--white)', use: '' })
  }

  async function commitAdd(sectionKey: string) {
    const slug = addDraft.slug.trim().toLowerCase()
    if (!isValidThemeSlug(slug)) {
      push('Use a lowercase slug with letters, digits, and dashes only.')
      return
    }
    const path = pathForNewToken(sectionKey, slug)
    if (!path) {
      push('Invalid section for new token.')
      return
    }
    const token = '--' + path.join('-')
    if (rows.some((r) => r.token === token)) {
      push(`Token ${token} already exists.`)
      return
    }
    const lt = addDraft.light.trim()
    const dk = addDraft.dark.trim()
    if (!isValidThemeMapping(lt) || !isValidThemeMapping(dk)) {
      push('Pick light and dark mappings from the dropdowns (var(--…) from Colors).')
      return
    }
    const { mdTitle, mdLevel } =
      path[0] === 'accent' && path.length >= 2
        ? { mdTitle: path[1]!.charAt(0).toUpperCase() + path[1]!.slice(1), mdLevel: 3 as const }
        : { mdTitle: path[0]!.charAt(0).toUpperCase() + path[0]!.slice(1), mdLevel: 2 as const }
    const newRow: ThemeFlatRow = {
      path,
      token,
      sectionKey,
      mdTitle,
      mdLevel,
      dark: dk,
      light: lt,
      use: addDraft.use.trim(),
    }
    const next = [...rows, newRow].sort((a, b) => {
      const ai = THEME_MD_SPECS.findIndex((s) => s.sectionKey === a.sectionKey)
      const bi = THEME_MD_SPECS.findIndex((s) => s.sectionKey === b.sectionKey)
      if (ai !== bi) return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi)
      return a.token.localeCompare(b.token)
    })
    setBusy(true)
    try {
      await persist(next)
      setRows(next)
      baselineRef.current = next
      setAddingSection(null)
      push(`${token} added`)
      onSaved()
    } catch (err: unknown) {
      push('Save failed: ' + (err instanceof Error ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="theme-editor-root">
      <p className="subsection-desc">
        Edit semantic mappings for light and dark. Mappings must reference primitives from the{' '}
        <strong>Colors</strong> token set (dropdown). When a referenced primitive no longer exists
        on the Colors page, it is flagged until you pick a valid replacement.
      </p>

      {groupedRows.map(({ spec, rows: sectionRows }) => (
        <div className="subsection token-table-wrap" key={spec.sectionKey}>
          <h3 className="subsection-title">{sectionDisplayTitle(spec.sectionKey)}</h3>

          <table className="token-table theme-dual-table theme-editor-table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Light mode</th>
                <th>Dark mode</th>
                <th>Use</th>
                <th className="theme-editor-actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sectionRows.map((row) => {
                const isEditing = editingToken === row.token
                const showLight = isEditing ? draft.light : row.light
                const showDark = isEditing ? draft.dark : row.dark
                const showUse = isEditing ? draft.use : row.use
                return (
                  <tr key={row.token} className={busy ? 'is-busy' : undefined}>
                    <td>
                      <code className="token-cell">{row.token}</code>
                    </td>
                    <td className="theme-dual-td">
                      {isEditing ? (
                        <ColorPrimitivePicker
                          value={draft.light}
                          onChange={(v) => setDraft((d) => ({ ...d, light: v }))}
                          primitives={primitives}
                          disabled={busy}
                        />
                      ) : (
                        <ThemeMappingCell
                          semanticToken={row.token}
                          mapping={showLight}
                          surfaceMode="light"
                          primitives={primSet}
                        />
                      )}
                    </td>
                    <td className="theme-dual-td">
                      {isEditing ? (
                        <ColorPrimitivePicker
                          value={draft.dark}
                          onChange={(v) => setDraft((d) => ({ ...d, dark: v }))}
                          primitives={primitives}
                          disabled={busy}
                        />
                      ) : (
                        <ThemeMappingCell
                          semanticToken={row.token}
                          mapping={showDark}
                          surfaceMode="dark"
                          primitives={primSet}
                        />
                      )}
                    </td>
                    <td className="token-use">
                      {isEditing ? (
                        <input
                          className="hue-edit-text"
                          value={draft.use}
                          onChange={(e) => setDraft((d) => ({ ...d, use: e.target.value }))}
                        />
                      ) : (
                        showUse
                      )}
                    </td>
                    <td className="theme-editor-actions">
                      <div className="theme-editor-actions-inner">
                        {isEditing ? (
                          <>
                            <button type="button" className="icon-btn" disabled={busy} onClick={commitEdit} title="Save">
                              <Save size={16} />
                            </button>
                            <button type="button" className="icon-btn" disabled={busy} onClick={cancelEdit} title="Cancel">
                              <X size={16} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="icon-btn"
                              disabled={busy || !!editingToken}
                              onClick={() => startEdit(row.token)}
                              title="Edit"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn-danger"
                              disabled={busy || !!editingToken}
                              onClick={() => deleteRow(row.token)}
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="theme-editor-tfoot-row">
                <td colSpan={5}>
                  <div className="hue-table-footer theme-editor-table-footer">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={busy || !!editingToken || addingSection === spec.sectionKey}
                      onClick={() => openAdd(spec.sectionKey)}
                      title="Add a token"
                    >
                      <Plus size={14} aria-hidden />
                      Add token
                    </button>
                  </div>
                  {addingSection === spec.sectionKey && (
                    <div className="theme-add-panel theme-add-panel-tfoot">
                      <div className="theme-add-grid">
                        <label>
                          Slug
                          <input
                            className="hue-edit-text"
                            value={addDraft.slug}
                            onChange={(e) => setAddDraft((d) => ({ ...d, slug: e.target.value }))}
                            placeholder="e.g. tertiary"
                          />
                        </label>
                        <label>
                          Light
                          <ColorPrimitivePicker
                            value={addDraft.light}
                            onChange={(v) => setAddDraft((d) => ({ ...d, light: v }))}
                            primitives={primitives}
                          />
                        </label>
                        <label>
                          Dark
                          <ColorPrimitivePicker
                            value={addDraft.dark}
                            onChange={(v) => setAddDraft((d) => ({ ...d, dark: v }))}
                            primitives={primitives}
                          />
                        </label>
                        <label className="theme-add-use">
                          Use
                          <input
                            className="hue-edit-text"
                            value={addDraft.use}
                            onChange={(e) => setAddDraft((d) => ({ ...d, use: e.target.value }))}
                            placeholder="Short description"
                          />
                        </label>
                      </div>
                      <div className="theme-add-actions">
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={busy}
                          onClick={() => commitAdd(spec.sectionKey)}
                        >
                          <Save size={16} aria-hidden />
                          Save new
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={busy}
                          onClick={() => setAddingSection(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      ))}
    </div>
  )
}
