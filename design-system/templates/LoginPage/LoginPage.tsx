import React from 'react'

export interface LoginPageProps {
  product?: string
}

export function LoginPage({ product = 'Puzzle' }: LoginPageProps) {
  return (
    <div
      className="gradient-bg"
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 'var(--space-3xl)',
        color: 'var(--text-primary)',
      }}
    >
      <form
        className="login-card"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="login-heading">
          <div className="login-title">Welcome to {product}</div>
          <div className="login-subtitle">Log in to continue</div>
        </div>
        <div className="login-fields">
          <input className="login-input" type="email" placeholder="you@company.com" required />
          <input className="login-input" type="password" placeholder="Password" required />
        </div>
        <button type="submit" className="btn btn-primary btn-lg" style={{ justifyContent: 'center' }}>
          Continue
        </button>
        <div className="login-divider">
          <span>or</span>
        </div>
        <button type="button" className="btn btn-secondary btn-lg" style={{ justifyContent: 'center' }}>
          Continue with SSO
        </button>
      </form>
    </div>
  )
}
