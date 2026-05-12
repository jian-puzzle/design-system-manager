import React from 'react'

export interface LoginCardProps {
  title?: string
  subtitle?: string
  onSubmit?: (data: { email: string; password: string }) => void
}

export function LoginCard({
  title = 'Welcome back',
  subtitle = 'Log in to your workspace',
  onSubmit,
}: LoginCardProps) {
  return (
    <form
      className="login-card"
      onSubmit={(e) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        onSubmit?.({
          email: String(fd.get('email') ?? ''),
          password: String(fd.get('password') ?? ''),
        })
      }}
    >
      <div className="login-heading">
        <div className="login-title">{title}</div>
        <div className="login-subtitle">{subtitle}</div>
      </div>
      <div className="login-fields">
        <input className="login-input" type="email" name="email" placeholder="you@company.com" required />
        <input className="login-input" type="password" name="password" placeholder="Password" required />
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
  )
}
