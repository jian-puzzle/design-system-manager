import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Settings, Download, ChevronRight } from 'lucide-react'
import { ExportDialog } from './ExportDialog'

export function TopBar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [exportOpen, setExportOpen] = useState(false)
  const [crumbs, setCrumbs] = useState<string[]>([])

  useEffect(() => {
    const parts = location.pathname.split('/').filter(Boolean)
    setCrumbs(parts.length === 0 ? ['Home'] : parts)
  }, [location.pathname])

  return (
    <>
      <div className="topbar">
        <div className="topbar-crumbs">
          {crumbs.map((c, i) => (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              {i > 0 && <ChevronRight size={12} />}
              <strong style={{ textTransform: 'capitalize' }}>{decodeURIComponent(c)}</strong>
            </span>
          ))}
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setExportOpen(true)}
          >
            <Download size={14} />
            Export
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/settings')}
            aria-label="Settings"
          >
            <Settings size={14} />
            Settings
          </button>
        </div>
      </div>
      {exportOpen && <ExportDialog onClose={() => setExportOpen(false)} />}
    </>
  )
}
