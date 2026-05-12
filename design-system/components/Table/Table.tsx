import React from 'react'

export interface TableRow {
  id: string | number
  account: string
  date: string
  vendor: { initials: string; name: string; color: string }
  description: string
  category: string
  amount: number
}

export interface TableProps {
  rows: TableRow[]
}

export function Table({ rows }: TableProps) {
  const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
  return (
    <div className="table-demo">
      <div className="table-row head">
        <div>Account</div>
        <div>Date</div>
        <div>Vendor</div>
        <div>Description</div>
        <div>Category</div>
        <div className="cell-amount">Amount</div>
      </div>
      {rows.map((r) => (
        <div className="table-row body" key={r.id}>
          <div style={{ fontFamily: 'var(--font-mono)' }}>{r.account}</div>
          <div>{r.date}</div>
          <div className="cell-avatar">
            <span className="avatar-mini" style={{ background: r.vendor.color }}>
              {r.vendor.initials}
            </span>
            {r.vendor.name}
          </div>
          <div>{r.description}</div>
          <div>{r.category}</div>
          <div className="cell-amount">{fmt.format(r.amount)}</div>
        </div>
      ))}
    </div>
  )
}
