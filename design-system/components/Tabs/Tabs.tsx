import React, { useState } from 'react'

export interface TabItem {
  id: string
  label: string
  disabled?: boolean
}

export interface TabsProps {
  items: TabItem[]
  defaultActive?: string
  onChange?: (id: string) => void
}

export function Tabs({ items, defaultActive, onChange }: TabsProps) {
  const [active, setActive] = useState(defaultActive ?? items[0]?.id)
  return (
    <div className="tabs">
      {items.map((tab) => (
        <button
          key={tab.id}
          className={'tab' + (tab.id === active ? ' active' : '')}
          disabled={tab.disabled}
          onClick={() => {
            if (tab.disabled) return
            setActive(tab.id)
            onChange?.(tab.id)
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
