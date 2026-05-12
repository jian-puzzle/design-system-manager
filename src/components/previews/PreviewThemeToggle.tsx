import { PreviewFilterSelect } from './PreviewFilterSelect'

export type PreviewSurfaceTheme = 'light' | 'dark'

export function PreviewThemeToggle({
  theme,
  onChange,
}: {
  theme: PreviewSurfaceTheme
  onChange: (t: PreviewSurfaceTheme) => void
}) {
  return (
    <PreviewFilterSelect
      id="preview-surface-theme"
      label="Theme"
      value={theme}
      onChange={onChange}
      options={[
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
      ]}
    />
  )
}
