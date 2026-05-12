import React from 'react'

export interface BulkActionBarProps {
  selectedCount?: number
  onClose?: () => void
}

export function BulkActionBar({ selectedCount = 4, onClose }: BulkActionBarProps) {
  return (
    <div className="bulk-action-bar" role="toolbar" aria-label="Bulk actions">
      <div className="bulk-action-bar-group">
        <button type="button" className="btn btn-tertiary btn-md">
          {selectedCount} Selected ▾
        </button>
        <button type="button" className="btn btn-secondary btn-md">
          Update
        </button>
        <button type="button" className="btn btn-primary btn-md">
          Finalize
        </button>
        <button type="button" className="btn btn-destructive-secondary btn-md" aria-label="Delete selected">
          Delete
        </button>
      </div>
      <button type="button" className="btn btn-tertiary btn-md btn-icon-only" onClick={onClose} aria-label="Dismiss bulk bar">
        ×
      </button>
    </div>
  )
}
