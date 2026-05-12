import React, { useMemo, useState } from 'react'

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="7" cy="7" r="4.25" stroke="currentColor" strokeWidth="1.25" />
      <path d="M10.2 10.2 14 14" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

function MenuRowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M4 3h8v10H4V3z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="M5 6h6M5 9h4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M6 12l4-4-4-4"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export interface MenuItem {
  id: string
  label: string
  shortcut?: string
  secondaryLabel?: string
  /** Maps to spec `isDangerous`. */
  danger?: boolean
  active?: boolean
  disabled?: boolean
  /** `sm` = S (default), `lg` = L */
  size?: 'sm' | 'lg'
  /** Show optional leading icon (`--icon-md`, currentColor). Default: false. */
  hasLeftIcon?: boolean
  /** When omitted, shown if `secondaryLabel` is non-empty. */
  hasSecondaryLabel?: boolean
  /** When omitted, shown if `shortcut` is non-empty. */
  hasShortcut?: boolean
  /** Submenu affordance; `--icon-md`, currentColor. */
  hasChevron?: boolean
}

export interface MenuSection {
  title?: string
  items: MenuItem[]
}

export interface MenuProps {
  sections: MenuSection[]
  onSelect?: (id: string) => void
  /** Render section titles + dividers between sections. */
  grouping?: boolean
  /** Pinned search field at top (filters items by label). */
  searchBar?: boolean
  /** Pinned ghost actions at bottom. */
  actionBar?: boolean
}

export function Menu({
  sections,
  onSelect,
  grouping = true,
  searchBar = false,
  actionBar = true,
}: MenuProps) {
  const [query, setQuery] = useState('')

  const filteredSections = useMemo(() => {
    if (!searchBar || !query.trim()) return sections
    const q = query.trim().toLowerCase()
    return sections
      .map((s) => ({
        ...s,
        items: s.items.filter((i) => i.label.toLowerCase().includes(q)),
      }))
      .filter((s) => s.items.length > 0)
  }, [sections, query, searchBar])

  return (
    <div className="menu-demo" role="menu">
      {searchBar ? (
        <div className="menu-search">
          <span className="menu-search-icon">
            <SearchIcon />
          </span>
          <input
            type="search"
            className="menu-search-input"
            placeholder="Search…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter menu items"
          />
        </div>
      ) : null}

      <div className="menu-body">
        {filteredSections.map((section, idx) => (
          <React.Fragment key={`${section.title ?? 'section'}-${idx}`}>
            {grouping && idx > 0 ? <hr className="menu-between-sections" role="separator" /> : null}
            <div className="menu-section">
              {grouping && section.title ? (
                <div className="menu-section-title">{section.title}</div>
              ) : null}
              {section.items.map((item) => {
                const showSecondary =
                  item.hasSecondaryLabel !== false &&
                  !!(item.secondaryLabel && item.secondaryLabel.length > 0)
                const showShortcut =
                  item.hasShortcut !== false && !!(item.shortcut && item.shortcut.length > 0)
                const showChevron = !!item.hasChevron
                const showRight = showSecondary || showShortcut || showChevron

                return (
                  <button
                    type="button"
                    key={item.id}
                    role="menuitem"
                    disabled={item.disabled}
                    className={
                      'menu-item' +
                      (item.active ? ' active' : '') +
                      (item.danger ? ' danger' : '') +
                      (item.size === 'lg' ? ' menu-item-lg' : '')
                    }
                    onClick={() => !item.disabled && onSelect?.(item.id)}
                  >
                    {item.hasLeftIcon ? (
                      <span className="menu-item-icon">
                        <MenuRowIcon />
                      </span>
                    ) : null}
                    <span className="menu-item-label">{item.label}</span>
                    {showRight ? (
                      <span className="menu-item-right">
                        {showSecondary ? (
                          <span className="menu-item-secondary">{item.secondaryLabel}</span>
                        ) : null}
                        {showShortcut ? (
                          <span className="menu-item-shortcut">{item.shortcut}</span>
                        ) : null}
                        {showChevron ? (
                          <span className="menu-item-chevron">
                            <ChevronRightIcon />
                          </span>
                        ) : null}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </React.Fragment>
        ))}
      </div>

      {actionBar ? (
        <div className="menu-action-bar">
          <button type="button" className="menu-action-btn">
            Cancel
          </button>
          <button type="button" className="menu-action-btn">
            Done
          </button>
        </div>
      ) : null}
    </div>
  )
}
