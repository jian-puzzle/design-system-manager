import React from 'react'

export type InputState = 'default' | 'error' | 'disabled'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  state?: InputState
}

export function Input({ state = 'default', className = '', ...rest }: InputProps) {
  const cls = ['input-field', state === 'error' ? 'error' : '', state === 'disabled' ? 'disabled' : '', className]
    .filter(Boolean)
    .join(' ')
  return <input className={cls} disabled={state === 'disabled' || rest.disabled} {...rest} />
}
