import { Link } from 'react-router-dom'
import type { IndexResponse } from '../lib/types'
import { componentCatalogLabel } from '../lib/componentCatalogLabel'

interface Props {
  index: IndexResponse | null
}

export function ComponentsBrowser({ index }: Props) {
  return (
    <main className="content">
      <header className="hero">
        <div className="hero-eyebrow">Components · Live</div>
        <h1 className="hero-title">
          Every spec.
          <br />
          <em>Every variant. One contract.</em>
        </h1>
        <p className="hero-subtitle">
          Components are React TSX (or raw HTML) on disk. Each folder ships with a markdown
          contract, a variants.json, and live previews you can edit and watch update.
        </p>
      </header>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">All components</h2>
          <span className="section-source">design-system/components/</span>
        </div>
        {!index || index.components.length === 0 ? (
          <div className="empty">No components yet — add one with the + button in the sidebar.</div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(13rem, 1fr))',
              gap: 'var(--space-md)',
            }}
          >
            {index.components.map((c) => (
              <Link
                key={c.name}
                to={`/components/${c.name}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-xs)',
                  padding: 'var(--space-lg)',
                  background: 'var(--surface-base)',
                  border: '1px solid var(--outline-most-subdue)',
                  borderRadius: 'var(--radius-sm)',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'border-color 150ms ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--outline-subdue)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--outline-most-subdue)'
                }}
              >
                <div
                  style={{
                    fontSize: 'var(--type-title-size)',
                    fontWeight: 'var(--font-medium)',
                    color: 'var(--text-highlight)',
                  }}
                >
                  {componentCatalogLabel(c.name)}
                </div>
                <div className="token">{c.source}</div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
