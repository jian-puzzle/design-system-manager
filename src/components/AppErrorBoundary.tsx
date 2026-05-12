import React, { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App crashed:', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            padding: '2rem',
            fontFamily: 'system-ui, sans-serif',
            background: '#171629',
            color: '#e4e4e7',
          }}
        >
          <h1 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Something went wrong</h1>
          <pre
            style={{
              whiteSpace: 'pre-wrap',
              fontSize: '0.8125rem',
              padding: '1rem',
              background: '#171629',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            {this.state.error.message}
          </pre>
          <p style={{ marginTop: '1rem', color: '#a1a1aa', fontSize: '0.875rem' }}>
            Check the browser console for the full stack. Reload after fixing the error.
          </p>
        </div>
      )
    }
    return this.props.children
  }
}
