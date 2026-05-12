import { Link } from 'react-router-dom'
import type { IndexResponse } from '../lib/types'

interface Props {
  index: IndexResponse | null
}

export function Home({ index }: Props) {
  const tokenCount = index?.tokens.length ?? 0
  const componentCount = index?.components.length ?? 0
  const templateCount = index?.templates.length ?? 0
  return (
    <main className="content">
      <header className="hero">
        <div className="hero-eyebrow">Design system · Live</div>
        <h1 className="hero-title">
          A typographic, tokenized
          <br />
          <em>system that documents itself.</em>
        </h1>
        <p className="hero-subtitle">
          Every swatch, every label, every component on this page is rendered using the same
          primitives and theme tokens that ship to production. Edit a token in the studio and the
          entire app — including this hero — flips with it.
        </p>
        <div className="hero-meta">
          <div className="hero-meta-item">
            <span>Foundations</span>
            <strong>{tokenCount} groups</strong>
          </div>
          <div className="hero-meta-item">
            <span>Components</span>
            <strong>{componentCount} specs</strong>
          </div>
          <div className="hero-meta-item">
            <span>Templates</span>
            <strong>{templateCount} layouts</strong>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Where to start</h2>
          <span className="section-source">README.md</span>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(15rem, 1fr))',
            gap: 'var(--space-md)',
          }}
        >
          <ShortcutCard
            to="/foundations"
            eyebrow="Foundations"
            title="Browse all tokens"
            hint="Color scale, theme, typography, spacing, radius, sizing — rendered live."
          />
          <ShortcutCard
            to="/components"
            eyebrow="Components"
            title="Open the gallery"
            hint="Buttons, inputs, tags, menus, modals… every spec with all variants visible."
          />
          <ShortcutCard
            to="/templates"
            eyebrow="Templates"
            title="See page layouts"
            hint="Composed page templates: dashboards, login surfaces, marketing sections."
          />
          <ShortcutCard
            to="/settings"
            eyebrow="Settings"
            title="Connect Figma"
            hint="Drop in a Figma personal access token to import color and text styles as tokens."
          />
        </div>
      </section>
    </main>
  )
}

function ShortcutCard({
  to,
  eyebrow,
  title,
  hint,
}: {
  to: string
  eyebrow: string
  title: string
  hint: string
}) {
  return (
    <Link
      to={to}
      style={{
        padding: 'var(--space-lg)',
        border: '1px solid var(--outline-most-subdue)',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-xs)',
        textDecoration: 'none',
        color: 'inherit',
        background: 'var(--surface-base)',
        transition: 'border-color 150ms ease, background 150ms ease',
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
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--type-label-size)',
          color: 'var(--accent-positive-base)',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        {eyebrow}
      </div>
      <div
        style={{
          fontSize: 'var(--type-title-size)',
          fontWeight: 'var(--font-medium)',
          color: 'var(--text-highlight)',
        }}
      >
        {title}
      </div>
      <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--type-body-size)', lineHeight: 1.5 }}>
        {hint}
      </div>
    </Link>
  )
}
