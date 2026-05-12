import React from 'react'

export type TagVariant = 'default' | 'status' | 'special' | 'info' | 'monetize' | 'positive' | 'error'
export type TagSize = 'sm' | 'md'

export interface TagProps {
  variant?: TagVariant
  size?: TagSize
  dot?: boolean
  children: React.ReactNode
}

export function Tag({ variant = 'default', size = 'sm', dot, children }: TagProps) {
  return (
    <span className={`tag tag-${variant} ${size === 'md' ? 'tag-md' : ''}`}>
      {dot && (
        <span
          className="tag-dot"
          style={{
            background:
              variant === 'positive'
                ? 'var(--accent-positive-base)'
                : variant === 'error'
                  ? 'var(--accent-error-base)'
                  : variant === 'info'
                    ? 'var(--accent-info-base)'
                    : variant === 'special'
                      ? 'var(--accent-special-base)'
                      : variant === 'monetize'
                        ? 'var(--accent-monetize-base)'
                        : 'currentColor',
          }}
        />
      )}
      {children}
    </span>
  )
}
