export type Theme = 'dark' | 'light'

export type ItemKind = 'tokens' | 'components' | 'templates'

export interface IndexItem {
  kind: ItemKind
  name: string
  source: string
  hasMd: boolean
  hasTsx: boolean
  hasHtml: boolean
  hasJson: boolean
  mtime: number
}

export interface IndexResponse {
  tokens: IndexItem[]
  components: IndexItem[]
  templates: IndexItem[]
}

export interface ItemDetail extends IndexItem {
  files: { path: string; ext: string; bytes: number }[]
  md?: string
  code?: string
  json?: any
  variants?: VariantsConfig
}

export interface VariantsConfig {
  props?: string[]
  matrix?: Record<string, (string | number | boolean)[]>
  examples?: { label: string; props: Record<string, any>; children?: string }[]
  defaultProps?: Record<string, any>
}

export interface FigmaImportRequest {
  fileKey: string
  nodeId?: string
}

export interface FigmaImportResponse {
  importedTokens: string[]
  importedComponents: string[]
}
