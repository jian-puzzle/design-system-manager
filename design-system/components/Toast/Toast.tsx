import React from 'react'

export type ToastTone = 'info' | 'positive' | 'error' | 'warning'

export interface ToastProps {
  tone?: ToastTone
  title: string
  description?: string
  onDismiss?: () => void
}

export function Toast({ tone = 'info', title, description, onDismiss }: ToastProps) {
  const color =
    tone === 'positive'
      ? 'var(--icon-positive)'
      : tone === 'error'
        ? 'var(--icon-error)'
        : tone === 'warning'
          ? 'var(--icon-warning)'
          : 'var(--icon-link)'
  return (
    <div className="toast">
      <span className="toast-icon" style={{ color }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="8" cy="8" r="6.5" />
          <path d="M8 5v3.5M8 11h.01" />
        </svg>
      </span>
      <div className="toast-content">
        <div className="toast-title">{title}</div>
        {description && <div className="toast-desc">{description}</div>}
      </div>
      {onDismiss && (
        <button type="button" className="icon-btn" onClick={onDismiss} aria-label="Dismiss">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M4 4l8 8M12 4L4 12" />
          </svg>
        </button>
      )}
    </div>
  )
}
