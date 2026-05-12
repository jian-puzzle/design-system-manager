import React from 'react'

export type RadioState = 'default' | 'error'

export interface RadioProps {
  checked?: boolean
  onChange?: () => void
  label?: string
  /** Optional pill to the right of the label (e.g. “Beta”). */
  tagLabel?: string
  name?: string
  value?: string
  disabled?: boolean
  /** Error chrome when not `disabled`. */
  state?: RadioState
  id?: string
  className?: string
}

export function Radio({
  checked = false,
  onChange,
  label,
  tagLabel,
  name,
  value,
  disabled,
  state = 'default',
  id,
  className = '',
}: RadioProps) {
  const val = value ?? label ?? 'on'
  const inputId = id ?? (name ? `${name}-${String(val).replace(/\s+/g, '-')}` : undefined)
  const isError = !disabled && state === 'error'

  return (
    <label
      className={'check-row' + (disabled ? ' disabled' : '') + (className ? ` ${className}` : '')}
      data-state={isError ? 'error' : undefined}
    >
      <input
        type="radio"
        id={inputId}
        className="radio-native"
        checked={checked}
        onChange={() => onChange?.()}
        disabled={disabled}
        name={name}
        value={val}
        aria-invalid={isError || undefined}
      />
      <span className="radio-control-hit" aria-hidden="true">
        <span className={'radio-control' + (checked ? ' selected' : '') + (isError ? ' error' : '')} />
      </span>
      {label != null && label !== '' ? <span className="label">{label}</span> : null}
      {tagLabel ? <span className="radio-tag">{tagLabel}</span> : null}
    </label>
  )
}
