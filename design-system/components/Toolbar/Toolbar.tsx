import React from 'react'

export interface ToolbarProps {
  rows: { left?: React.ReactNode; right?: React.ReactNode }[]
}

export function Toolbar({ rows }: ToolbarProps) {
  return (
    <div className="toolbar-demo">
      {rows.map((row, i) => (
        <div className="toolbar-row" key={i}>
          <div className="toolbar-group">{row.left}</div>
          <div className="toolbar-group">{row.right}</div>
        </div>
      ))}
    </div>
  )
}
