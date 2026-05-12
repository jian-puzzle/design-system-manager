import type { ItemDetail } from '../lib/types'
import { ScaleEditor } from './ScaleEditor'

interface Props {
  detail: ItemDetail
  onSaved: () => void
}

export function SizingEditor({ detail, onSaved }: Props) {
  return (
    <div className="color-editor">
      <ScaleEditor
        detail={detail}
        onSaved={onSaved}
        prefix="component-height"
        jsonKey="componentHeight"
        mdSection="Component heights"
        previewKind="height"
        previewTitle="Component heights — Preview"
        previewDescription="Standard heights for buttons, inputs, tags, and inline controls. Each frame is rendered with the live --component-height-{name} variable."
        title="Component height tokens"
        description="Edit a token name, value, or usage description. Saves to sizing.json and updates the Component heights table in sizing.md."
        defaultValue="2.25rem"
        showSectionWrappers={false}
      />
      <div style={{ height: 'var(--space-4xl)' }} />
      <ScaleEditor
        detail={detail}
        onSaved={onSaved}
        prefix="icon"
        jsonKey="icon"
        mdSection="Icon sizes"
        previewKind="icon"
        previewTitle="Icon sizes — Preview"
        previewDescription="Square icon glyph sizes. Keep --icon-md (1rem) as the default; bump up only when an icon is the primary affordance."
        title="Icon size tokens"
        description="Edit a token name, value, or usage description. Saves to sizing.json and updates the Icon sizes table in sizing.md."
        defaultValue="1rem"
        showSectionWrappers={false}
      />
    </div>
  )
}
