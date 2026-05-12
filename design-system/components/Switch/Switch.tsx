import React from 'react'

export interface SwitchProps {
  /** When true, the switch is On (`aria-checked="true"`). */
  on?: boolean
  onChange?: (on: boolean) => void
  disabled?: boolean
  /** Visible label to the **right** of the track. */
  label?: string
  /** Required when `label` is omitted (accessible name). */
  ariaLabel?: string
  id?: string
  className?: string
}

export function Switch({
  on = false,
  onChange,
  disabled,
  label,
  ariaLabel,
  id,
  className = '',
}: SwitchProps) {
  const nameFallback = ariaLabel?.trim() || 'Toggle'

  return (
    <label
      className={'switch-row' + (disabled ? ' disabled' : '') + (className ? ` ${className}` : '')}
    >
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        aria-disabled={disabled || undefined}
        aria-label={label ? undefined : nameFallback}
        disabled={disabled}
        className={'switch-btn' + (on ? ' is-on' : '')}
        onClick={() => !disabled && onChange?.(!on)}
        onKeyDown={(e) => {
          // Space toggles; Enter must not (ARIA switch pattern).
          if (e.key === 'Enter') e.preventDefault()
        }}
      >
        <span className="switch-track" aria-hidden>
          <span className="switch-knob" />
        </span>
      </button>
      {label != null && label !== '' ? <span className="switch-label">{label}</span> : null}
    </label>
  )
}
