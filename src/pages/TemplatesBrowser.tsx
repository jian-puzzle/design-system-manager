import { Link } from 'react-router-dom'
import type { IndexResponse } from '../lib/types'

interface Props {
  index: IndexResponse | null
}

export function TemplatesBrowser({ index }: Props) {
  return (
    <main className="content">
      <header className="hero">
        <div className="hero-eyebrow">Templates · Live</div>
        <h1 className="hero-title">
          Composed page layouts
          <br />
          <em>ready to lift.</em>
        </h1>
        <p className="hero-subtitle">
          Templates are full-page compositions assembled from components and tokens. Use them as the
          starting point for a new screen — fork, customize, ship.
        </p>
      </header>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">All templates</h2>
          <span className="section-source">design-system/templates/</span>
        </div>
        {!index || index.templates.length === 0 ? (
          <div className="empty">No templates yet — add one with the + button in the sidebar.</div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(16rem, 1fr))',
              gap: 'var(--space-md)',
            }}
          >
            {index.templates.map((t) => (
              <Link
                key={t.name}
                to={`/templates/${t.name}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-xs)',
                  padding: 'var(--space-lg)',
                  background: 'var(--surface-base)',
                  border: '1px solid var(--outline-most-subdue)',
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'border-color 150ms ease',
                }}
              >
                <div
                  style={{
                    fontSize: 'var(--type-title-size)',
                    fontWeight: 'var(--font-medium)',
                    color: 'var(--text-highlight)',
                  }}
                >
                  {t.name}
                </div>
                <div className="token">{t.source}</div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
