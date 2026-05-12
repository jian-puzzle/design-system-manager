import type { ItemDetail } from '../lib/types'
import { ScaleEditor } from './ScaleEditor'

interface Props {
  detail: ItemDetail
  onSaved: () => void
}

export function RadiusEditor({ detail, onSaved }: Props) {
  return (
    <ScaleEditor
      detail={detail}
      onSaved={onSaved}
      prefix="radius"
      jsonKey="scale"
      previewKind="square"
      previewTitle="Preview"
      previewDescription="Each chip is rendered with the live --radius-{name} variable. Edit a value below to see it update across the whole app instantly."
      title="Tokens"
      description="Edit a token name, value, or usage description. Add or delete tokens — both radius.json and radius.md stay in sync."
      defaultValue="0.5rem"
    />
  )
}
