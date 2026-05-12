import React from 'react'

export interface TitleBarProps {
  title: string
  actions?: React.ReactNode
}

export function TitleBar({ title, actions }: TitleBarProps) {
  return (
    <div className="titlebar-demo">
      <div className="titlebar-title">{title}</div>
      <div className="titlebar-actions">{actions}</div>
    </div>
  )
}
