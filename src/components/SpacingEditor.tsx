import type { ItemDetail } from '../lib/types'
import { ScaleEditor } from './ScaleEditor'

interface Props {
  detail: ItemDetail
  onSaved: () => void
}

export function SpacingEditor({ detail, onSaved }: Props) {
  return (
    <ScaleEditor
      detail={detail}
      onSaved={onSaved}
      prefix="space"
      jsonKey="scale"
      previewKind="bar"
      previewTitle="Preview"
      previewDescription="Each bar shows the live --space-{name} value. Use these for padding, gap, and margin throughout the system."
      title="Tokens"
      description="Edit a token name, value, or usage description. Add or delete tokens — both spacing.json and spacing.md stay in sync."
      defaultValue="1rem"
    />
  )
}
