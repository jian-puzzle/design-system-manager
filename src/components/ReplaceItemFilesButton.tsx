import { useCallback, useMemo, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import type { ItemDetail } from '../lib/types'
import { api } from '../lib/api'
import { useToast } from './Toast'

function fileBasename(p: string): string {
  const idx = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'))
  return idx === -1 ? p : p.slice(idx + 1)
}

const REPLACE_EXT = new Set(['.md', '.tsx', '.jsx', '.json', '.html'])

/** Basenames the user may upload to replace or create for this item. */
export function replacementTargetBasenames(detail: ItemDetail): Set<string> {
  const set = new Set(detail.files.map((f) => fileBasename(f.path)))
  const base = detail.name
  if (detail.kind === 'tokens') {
    set.add(`${base}.md`)
    set.add(`${base}.json`)
    return set
  }
  set.add(`${base}.md`)
  set.add(`${base}.tsx`)
  set.add(`${base}.jsx`)
  set.add(`${base}.html`)
  set.add('variants.json')
  return set
}

interface Props {
  detail: ItemDetail
  onDone: () => void | Promise<void>
  disabled?: boolean
}

export function ReplaceItemFilesButton({ detail, onDone, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const { push } = useToast()

  const accept = useMemo(() => {
    const exts = new Set<string>()
    for (const f of detail.files) {
      if (REPLACE_EXT.has(f.ext)) exts.add(f.ext)
    }
    if (detail.kind === 'tokens') {
      exts.add('.md')
      exts.add('.json')
    } else {
      ;['.md', '.tsx', '.jsx', '.json', '.html'].forEach((e) => exts.add(e))
    }
    return [...exts].join(',')
  }, [detail])

  const onPick = useCallback(
    async (list: FileList | null) => {
      if (!list?.length) return
      const allowed = replacementTargetBasenames(detail)
      const skipped: string[] = []
      const done: string[] = []
      setBusy(true)
      try {
        for (const file of Array.from(list)) {
          const name = file.name.trim()
          const dot = name.lastIndexOf('.')
          const ext = dot >= 0 ? name.slice(dot).toLowerCase() : ''
          if (!REPLACE_EXT.has(ext)) {
            skipped.push(`${name} (unsupported type)`)
            continue
          }
          if (!allowed.has(name)) {
            skipped.push(`${name} (not part of this item)`)
            continue
          }
          const text = await file.text()
          await api.saveFile(detail.kind, detail.name, name, text)
          done.push(name)
        }
        if (done.length) push(`Replaced: ${done.join(', ')}`)
        if (skipped.length) push(`Skipped: ${skipped.join('; ')}`)
        if (done.length) await Promise.resolve(onDone())
      } catch (e) {
        push(`Replace failed: ${e instanceof Error ? e.message : String(e)}`)
      } finally {
        setBusy(false)
        if (inputRef.current) inputRef.current.value = ''
      }
    },
    [detail, onDone, push],
  )

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept}
        style={{ display: 'none' }}
        aria-hidden
        onChange={(e) => void onPick(e.target.files)}
      />
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        disabled={disabled || busy}
        title="Upload one or more files; names must match this item (e.g. Button.md, Button.tsx, variants.json)"
        onClick={() => inputRef.current?.click()}
      >
        <Upload size={14} aria-hidden /> {busy ? 'Replacing…' : 'Replace…'}
      </button>
    </>
  )
}
