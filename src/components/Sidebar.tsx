import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Plus, Moon, Sun } from 'lucide-react'
import type { IndexItem, IndexResponse, ItemKind, Theme } from '../lib/types'
import { componentCatalogLabel } from '../lib/componentCatalogLabel'
import { UploadDialog } from './UploadDialog'

interface Props {
  index: IndexResponse | null
  theme: Theme
  onThemeChange: (t: Theme) => void
  onIndexChange: () => void
}

export function Sidebar({ index, theme, onThemeChange, onIndexChange }: Props) {
  const location = useLocation()
  const [uploadKind, setUploadKind] = useState<ItemKind | null>(null)

  return (
    <>
      <aside className="sidebar">
        <NavLink to="/" className="brand">
          <div className="brand-mark" />
          <div>
            <div className="brand-name">Puzzle</div>
            <div className="brand-tagline">Design system</div>
          </div>
        </NavLink>

        <NavSection
          label="Foundations"
          onAdd={() => setUploadKind('tokens')}
          links={[
            { to: '/foundations', name: 'All foundations' },
            ...(index?.tokens.map((t) => ({
              to: `/tokens/${t.name}`,
              name: prettify(t.name),
            })) ?? []),
          ]}
          location={location.pathname}
        />

        <NavSection
          label="Components"
          onAdd={() => setUploadKind('components')}
          links={[
            { to: '/components', name: 'All components' },
            ...(index?.components.map((c) => ({
              to: `/components/${c.name}`,
              name: componentCatalogLabel(c.name),
            })) ?? []),
          ]}
          location={location.pathname}
        />

        <NavSection
          label="Templates"
          onAdd={() => setUploadKind('templates')}
          links={[
            { to: '/templates', name: 'All templates' },
            ...(index?.templates.map((t) => ({
              to: `/templates/${t.name}`,
              name: t.name,
            })) ?? []),
          ]}
          location={location.pathname}
        />

        <ThemeToggle theme={theme} onChange={onThemeChange} />
      </aside>

      {uploadKind && (
        <UploadDialog
          kind={uploadKind}
          onClose={() => setUploadKind(null)}
          onUploaded={() => {
            onIndexChange()
            setUploadKind(null)
          }}
        />
      )}
    </>
  )
}

function NavSection({
  label,
  links,
  onAdd,
  location,
}: {
  label: string
  links: { to: string; name: string }[]
  onAdd: () => void
  location: string
}) {
  return (
    <div className="nav-section">
      <div className="nav-section-label">
        <span>{label}</span>
        <button
          type="button"
          className="nav-section-add"
          aria-label={`Add ${label.toLowerCase()}`}
          onClick={onAdd}
          title={`Add ${label.toLowerCase()}`}
        >
          <Plus size={12} />
        </button>
      </div>
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            'nav-link' + (isActive || location === link.to ? ' active' : '')
          }
        >
          {link.name}
        </NavLink>
      ))}
    </div>
  )
}

function ThemeToggle({ theme, onChange }: { theme: Theme; onChange: (t: Theme) => void }) {
  return (
    <div className="theme-toggle">
      <div className="theme-toggle-track" role="radiogroup" aria-label="Theme">
        <button
          type="button"
          className={'theme-toggle-btn' + (theme === 'dark' ? ' active' : '')}
          role="radio"
          aria-checked={theme === 'dark'}
          onClick={() => onChange('dark')}
        >
          <Moon size={14} />
          Dark
        </button>
        <button
          type="button"
          className={'theme-toggle-btn' + (theme === 'light' ? ' active' : '')}
          role="radio"
          aria-checked={theme === 'light'}
          onClick={() => onChange('light')}
        >
          <Sun size={14} />
          Light
        </button>
      </div>
    </div>
  )
}

function prettify(name: string) {
  return name.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export function _typeAssert(_x: IndexItem) {
  // narrow type; not used at runtime
  return _x
}
