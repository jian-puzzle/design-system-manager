import React, { useCallback, useId, useState } from 'react'
import { Button } from '../Button/Button'
import { Input } from '../_Input/Input'

export type FieldSize = 'sm' | 'md' | 'lg'
export type FieldVariant =
  | 'textfield'
  | 'password'
  | 'select'
  | 'tel'
  | 'datefield'
  | 'code'
  | 'submittable'

export interface FieldProps {
  label: string
  description?: string
  optional?: boolean
  required?: boolean
  error?: string
  disabled?: boolean
  size?: FieldSize
  variant?: FieldVariant
  placeholder?: string
  defaultValue?: string
  id?: string
  className?: string
  telPrefix?: string
  codeLength?: number
}

function IconChevronDown() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M4 6l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconCalendar() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
      <path d="M2.5 6.5h11M6 2v2M10 2v2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

function IconEyeOff() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3 3l10 10M6.5 6.5a2 2 0 002.2 2.2M10 10a4 4 0 01-5.8-5.8"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M6.58 3.64A4 4 0 0114 8c-.57 1.08-1.5 2-2.62 2.62M10.18 10.18L6.58 6.58M3.05 5.05A8 8 0 002 8a8 8 0 009.42 5.31"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconEye() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8 4c-3.33 0-6 4-6 4s2.67 4 6 4 6-4 6-4-2.67-4-6-4z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  )
}

function inputSizeClass(size: FieldSize): string {
  if (size === 'sm') return 'input-field-sm'
  if (size === 'lg') return 'input-field-lg'
  return ''
}

function codeSizeRowClass(size: FieldSize): string {
  if (size === 'sm') return 'field-code-sm'
  if (size === 'lg') return 'field-code-lg'
  return ''
}

export function Field({
  label,
  description,
  optional,
  required,
  error,
  disabled,
  size = 'md',
  variant = 'textfield',
  placeholder,
  defaultValue,
  id: idProp,
  className = '',
  telPrefix = '+1',
  codeLength = 6,
}: FieldProps) {
  const uid = useId()
  const baseId = idProp ?? `field-${uid.replace(/:/g, '')}`
  const descId = `${baseId}-desc`
  const errId = `${baseId}-err`
  const inputState = disabled ? 'disabled' : error ? 'error' : 'default'
  const sz = inputSizeClass(size)
  const describedBy =
    [description ? descId : '', error ? errId : ''].filter(Boolean).join(' ') || undefined

  const [pwVisible, setPwVisible] = useState(false)
  const [codeDigits, setCodeDigits] = useState<string[]>(() =>
    Array.from({ length: codeLength }, () => ''),
  )

  const setDigit = useCallback(
    (index: number, ch: string) => {
      const next = ch.replace(/\D/g, '').slice(-1)
      setCodeDigits((prev) => {
        const copy = [...prev]
        copy[index] = next
        return copy
      })
      if (next && index < codeLength - 1) {
        requestAnimationFrame(() => {
          document.getElementById(`${baseId}-code-${index + 1}`)?.focus()
        })
      }
    },
    [baseId, codeLength],
  )

  const onCodeKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace' && !codeDigits[index] && index > 0) {
        document.getElementById(`${baseId}-code-${index - 1}`)?.focus()
      }
    },
    [baseId, codeDigits],
  )

  const btnSize = size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'md'

  function renderControl() {
    const shared = {
      id: baseId,
      className: sz,
      disabled,
      state: inputState,
      placeholder,
      defaultValue,
      'aria-required': required || undefined,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': describedBy,
    } as React.ComponentProps<typeof Input>

    switch (variant) {
      case 'password':
        return (
          <div className="field-password-row field-input-affix-wrap">
            <Input
              {...shared}
              type={pwVisible ? 'text' : 'password'}
              autoComplete={disabled ? 'off' : 'current-password'}
            />
            {!disabled ? (
              <button
                type="button"
                className="field-password-toggle"
                aria-label={pwVisible ? 'Hide password' : 'Show password'}
                aria-pressed={pwVisible}
                onClick={() => setPwVisible((v) => !v)}
              >
                {pwVisible ? <IconEyeOff /> : <IconEye />}
              </button>
            ) : null}
          </div>
        )
      case 'select':
        return (
          <div className="field-input-affix-wrap">
            <Input {...shared} readOnly defaultValue={defaultValue ?? 'Choose…'} />
            <span className="field-input-suffix">
              <IconChevronDown />
            </span>
          </div>
        )
      case 'datefield':
        return (
          <div className="field-input-affix-wrap">
            <Input {...shared} type="text" placeholder={placeholder ?? 'YYYY-MM-DD'} />
            <span className="field-input-suffix">
              <IconCalendar />
            </span>
          </div>
        )
      case 'tel':
        return (
          <div className="field-tel-row">
            <span className="field-tel-prefix" aria-hidden>
              {telPrefix}
            </span>
            <Input {...shared} type="tel" autoComplete="tel" />
          </div>
        )
      case 'code':
        return (
          <div
            className={`field-code-row ${codeSizeRowClass(size)}`}
            role="group"
            aria-labelledby={`${baseId}-label`}
          >
            {codeDigits.map((d, i) => (
              <Input
                key={i}
                id={`${baseId}-code-${i}`}
                className={`field-code-digit ${sz}`.trim()}
                inputMode="numeric"
                maxLength={1}
                value={d}
                disabled={disabled}
                state={inputState}
                aria-label={`Digit ${i + 1}`}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => onCodeKeyDown(i, e)}
              />
            ))}
          </div>
        )
      case 'submittable':
        return (
          <div className="field-submittable-row">
            <Input {...shared} type="text" autoComplete="off" />
            <Button type="button" variant="primary" size={btnSize}>
              Submit
            </Button>
          </div>
        )
      default:
        return <Input {...shared} type="text" autoComplete="off" />
    }
  }

  return (
    <div className={'field' + (className ? ` ${className}` : '')}>
      <div className="field-label-row">
        <label
          className="field-label"
          htmlFor={variant === 'code' ? `${baseId}-code-0` : baseId}
          id={`${baseId}-label`}
        >
          {label}
          {required ? (
            <span className="field-required" aria-hidden>
              {' '}
              *
            </span>
          ) : null}
        </label>
        {optional ? <span className="field-optional-tag">Optional</span> : null}
      </div>
      {description ? (
        <p className="field-description" id={descId}>
          {description}
        </p>
      ) : null}
      <div className="field-control">{renderControl()}</div>
      {error ? (
        <p className="field-error" id={errId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
