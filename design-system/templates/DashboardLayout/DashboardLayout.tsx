import React from 'react'
import { MetricCard } from '../../components/MetricCard/MetricCard'

export interface DashboardLayoutProps {
  brand?: string
  user?: string
}

export function DashboardLayout({ brand = 'Acme', user = 'Jian' }: DashboardLayoutProps) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '14rem 1fr',
        minHeight: '100vh',
        fontFamily: 'var(--font-sans)',
        color: 'var(--text-primary)',
        background: 'var(--surface-base)',
      }}
    >
      <aside
        style={{
          background: 'var(--surface-base)',
          borderRight: '1px solid var(--outline-most-subdue)',
          padding: 'var(--space-2xl) var(--space-md)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-md)',
        }}
      >
        <div style={{ fontWeight: 'var(--font-semibold)', color: 'var(--text-highlight)', padding: '0 var(--space-sm)' }}>
          {brand}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {['Overview', 'Customers', 'Revenue', 'Pipeline', 'Reports'].map((label, i) => (
            <button
              key={label}
              type="button"
              className={'sidenav-item' + (i === 0 ? ' active' : '')}
              style={{ height: '2.25rem' }}
            >
              {label}
            </button>
          ))}
        </div>
      </aside>

      <main style={{ padding: 'var(--space-2xl)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2xl)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: 'var(--font-semibold)', color: 'var(--text-highlight)', letterSpacing: '-0.02em' }}>
              Overview
            </div>
            <div style={{ color: 'var(--text-secondary)' }}>Hi {user}, here is what changed today.</div>
          </div>
          <button className="btn btn-primary btn-md">+ New record</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-lg)' }}>
          <MetricCard
            size="sm"
            title="Net revenue"
            value="$182k"
            headerAction="none"
            hasTrend
            trendDirection="up"
            trendSentiment="positive"
            trendValue="12.4%"
            chart={[3, 4, 4, 5, 6, 6, 7, 8]}
          />
          <MetricCard
            size="sm"
            title="Customers"
            value="1,284"
            headerAction="none"
            hasTrend
            trendDirection="up"
            trendSentiment="positive"
            trendValue="+38"
            chart={[2, 2, 3, 3, 4, 4, 5, 5]}
          />
          <MetricCard
            size="sm"
            title="Churn"
            value="1.8%"
            headerAction="none"
            hasTrend
            trendDirection="down"
            trendSentiment="positive"
            trendValue="0.4 pts"
            chart={[8, 8, 7, 7, 6, 5, 4, 3]}
          />
        </div>
      </main>
    </div>
  )
}
