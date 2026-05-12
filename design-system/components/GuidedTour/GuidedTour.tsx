import React from 'react'

export interface GuidedTourProps {
  title?: string
  description?: string
  stepIndex?: number
  stepCount?: number
  onNext?: () => void
  onBack?: () => void
  onClose?: () => void
}

export function GuidedTour({
  title = 'Tour',
  description = '',
  stepIndex = 0,
  stepCount = 1,
  onNext,
  onBack,
  onClose,
}: GuidedTourProps) {
  const last = stepIndex >= stepCount - 1
  return (
    <div className="guided-tour-popover" role="dialog" aria-labelledby="guided-tour-title">
      <div className="guided-tour-header">
        <h2 id="guided-tour-title" className="guided-tour-title">
          {title}
        </h2>
        <button type="button" className="guided-tour-close" onClick={onClose} aria-label="Close tour">
          ×
        </button>
      </div>
      <p className="guided-tour-body">{description}</p>
      <div className="guided-tour-footer">
        <div className="guided-tour-dots" role="tablist" aria-label="Tour steps">
          {stepCount > 1
            ? Array.from({ length: stepCount }, (_, i) => (
                <span
                  key={i}
                  role="tab"
                  aria-current={i === stepIndex ? 'step' : undefined}
                  className={'guided-tour-dot' + (i === stepIndex ? ' active' : '')}
                />
              ))
            : null}
        </div>
        <div className="guided-tour-actions">
          {stepIndex > 0 ? (
            <button type="button" className="btn btn-tertiary btn-md" onClick={onBack}>
              Back
            </button>
          ) : null}
          <button type="button" className="btn btn-primary btn-md" onClick={onNext}>
            {last ? 'Got it' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  )
}
