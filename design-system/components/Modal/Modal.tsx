import React from 'react'

export interface ModalProps {
  title: string
  children: React.ReactNode
  primaryLabel?: string
  secondaryLabel?: string
  onPrimary?: () => void
  onSecondary?: () => void
  onClose?: () => void
}

export function Modal({
  title,
  children,
  primaryLabel = 'Confirm',
  secondaryLabel = 'Cancel',
  onPrimary,
  onSecondary,
  onClose,
}: ModalProps) {
  return (
    <div className="modal-demo">
      <div className="modal-titlebar">
        <span>{title}</span>
        <button
          type="button"
          className="icon-btn"
          aria-label="Close"
          onClick={onClose}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M4 4l8 8M12 4L4 12" />
          </svg>
        </button>
      </div>
      <div className="modal-body">{children}</div>
      <div className="modal-footer">
        <button className="btn btn-secondary btn-sm" onClick={onSecondary ?? onClose}>
          {secondaryLabel}
        </button>
        <button className="btn btn-primary btn-sm" onClick={onPrimary}>
          {primaryLabel}
        </button>
      </div>
    </div>
  )
}
