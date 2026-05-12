import React, { useEffect, useRef } from 'react'

export type CheckboxState = 'default' | 'error'

export interface CheckboxProps {
  checked?: boolean
  /** Visual indeterminate (minus). Sets `input.indeterminate`; keep `checked={false}` while indeterminate. */
  indeterminate?: boolean
  onChange?: (checked: boolean) => void
  label?: string
  disabled?: boolean
  state?: CheckboxState
  id?: string
  className?: string
}

function MinusIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
      <path d="M2 5h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
      <path d="M2 5l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Checkbox({
  checked = false,
  indeterminate = false,
  onChange,
  label,
  disabled,
  state = 'default',
  id,
  className = '',
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const isError = !disabled && state === 'error'
  const filled = checked || (indeterminate && !checked)

  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.indeterminate = !!(indeterminate && !checked)
  }, [indeterminate, checked])

  return (
    <label
      className={
        'check-row checkbox-row' +
        (disabled ? ' disabled' : '') +
        (className ? ` ${className}` : '')
      }
      data-state={isError ? 'error' : undefined}
    >
      <input
        ref={inputRef}
        id={id}
        type="checkbox"
        className="checkbox-native"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
        disabled={disabled}
        aria-invalid={isError || undefined}
      />
      <span
        className={
          'check-control' +
          (filled ? ' selected' : '') +
          (indeterminate && !checked ? ' indeterminate' : '') +
          (isError ? ' error' : '')
        }
        aria-hidden="true"
      >
        {indeterminate && !checked ? <MinusIcon /> : checked ? <CheckIcon /> : null}
      </span>
      {label != null && label !== '' ? <span className="label">{label}</span> : null}
    </label>
  )
}
