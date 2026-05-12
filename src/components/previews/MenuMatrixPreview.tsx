import { useMemo, useState } from 'react'
import { buildMenuPreviewOverrideCss } from '../../lib/previewMdOverrides'
import type { ItemDetail } from '../../lib/types'
import { Menu } from '@ds/Menu/Menu'
import type { MenuSection } from '@ds/Menu/Menu'
import { ButtonTokenPropertiesTable } from './ButtonTokenPropertiesTable'
import { PreviewFilterSelect, PreviewFiltersBar } from './PreviewFilterSelect'
import { PreviewThemeToggle } from './PreviewThemeToggle'
import '../../styles/button-matrix-preview.css'

const DEMO_SECTIONS: MenuSection[] = [
  {
    items: [
      { id: 'rename', label: 'Rename', hasLeftIcon: true, shortcut: 'R' },
      { id: 'duplicate', label: 'Duplicate', shortcut: '⌘D', active: true },
      { id: 'share', label: 'Share…', secondaryLabel: 'Team', hasChevron: true },
    ],
  },
  {
    title: 'Danger zone',
    items: [
      { id: 'delete', label: 'Delete', danger: true, hasLeftIcon: true, shortcut: '⌫' },
      { id: 'archive', label: 'Archive', disabled: true },
      { id: 'large', label: 'Large row', size: 'lg', shortcut: 'L', hasChevron: true },
    ],
  },
]

export function MenuMatrixPreview({
  detail,
  onSaved,
}: {
  detail: ItemDetail
  onSaved?: () => void | Promise<void>
}) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [grouping, setGrouping] = useState(true)
  const [searchBar, setSearchBar] = useState(false)
  const [actionBar, setActionBar] = useState(true)

  const resetFilters = () => {
    setTheme('dark')
    setGrouping(true)
    setSearchBar(false)
    setActionBar(true)
  }

  const mdPreviewCss = useMemo(
    () => buildMenuPreviewOverrideCss(detail.md ?? ''),
    [detail.md, detail.mtime],
  )

  return (
    <div className="btn-matrix-preview menu-matrix-preview">
      {mdPreviewCss ? (
        <style data-dsm-md-preview="Menu" dangerouslySetInnerHTML={{ __html: mdPreviewCss }} />
      ) : null}

      <PreviewFiltersBar onReset={resetFilters}>
        <PreviewThemeToggle theme={theme} onChange={setTheme} />
        <PreviewFilterSelect
          id="menu-filter-grouping"
          label="Grouping"
          value={grouping ? 'on' : 'off'}
          onChange={(v) => setGrouping(v === 'on')}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
        <PreviewFilterSelect
          id="menu-filter-search"
          label="Search"
          value={searchBar ? 'on' : 'off'}
          onChange={(v) => setSearchBar(v === 'on')}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
        <PreviewFilterSelect
          id="menu-filter-action-bar"
          label="Action bar"
          value={actionBar ? 'on' : 'off'}
          onChange={(v) => setActionBar(v === 'on')}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
      </PreviewFiltersBar>

      <section className="btn-preview-stage" data-theme={theme} aria-label={`Menu preview (${theme})`}>
        <div className="accordion-preview-column-title">Popover</div>
        <Menu
          sections={DEMO_SECTIONS}
          grouping={grouping}
          searchBar={searchBar}
          actionBar={actionBar}
          onSelect={() => {}}
        />
      </section>

      <div className="subsection" style={{ marginTop: 'var(--space-3xl)' }}>
        <ButtonTokenPropertiesTable detail={detail} onSaved={onSaved ?? (() => {})} />
      </div>
    </div>
  )
}
