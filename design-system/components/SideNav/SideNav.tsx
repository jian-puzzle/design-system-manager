import React, { useState } from 'react'

export interface SideNavItem {
  id: string
  label: string
  badge?: string | number
  icon?: React.ReactNode
}

export interface SideNavProps {
  items: SideNavItem[]
  defaultActive?: string
}

export function SideNav({ items, defaultActive }: SideNavProps) {
  const [active, setActive] = useState(defaultActive ?? items[0]?.id)
  return (
    <div className="sidenav-demo">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={'sidenav-item' + (item.id === active ? ' active' : '')}
          onClick={() => setActive(item.id)}
        >
          {item.icon}
          <span>{item.label}</span>
          {item.badge != null && <span className="sidenav-badge">{item.badge}</span>}
        </button>
      ))}
    </div>
  )
}
