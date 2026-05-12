import type {
  IndexResponse,
  ItemDetail,
  ItemKind,
  FigmaImportRequest,
  FigmaImportResponse,
} from './types'

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    cache: 'no-store',
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`${res.status} ${res.statusText}${text ? `: ${text}` : ''}`)
  }
  return (await res.json()) as T
}

export const api = {
  index: () => jsonFetch<IndexResponse>('/api/index'),
  get: (kind: ItemKind, name: string) =>
    jsonFetch<ItemDetail>(
      `/api/${kind}/${encodeURIComponent(name)}?t=${encodeURIComponent(String(Date.now()))}`,
    ),
  saveFile: (kind: ItemKind, name: string, file: string, content: string) =>
    jsonFetch<{ ok: true }>(`/api/${kind}/${encodeURIComponent(name)}/file`, {
      method: 'PUT',
      body: JSON.stringify({ file, content }),
    }),
  upload: async (kind: ItemKind, files: File[]): Promise<{ created: string[] }> => {
    const fd = new FormData()
    fd.append('kind', kind)
    files.forEach((f) => fd.append('files', f))
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    if (!res.ok) throw new Error(await res.text())
    return res.json()
  },
  remove: (kind: ItemKind, name: string) =>
    jsonFetch<{ ok: true }>(`/api/${kind}/${encodeURIComponent(name)}`, { method: 'DELETE' }),
  exportUrl: (format: 'md' | 'zip') => `/api/export?format=${format}`,
  figmaImport: (req: FigmaImportRequest) =>
    jsonFetch<FigmaImportResponse>('/api/figma/import', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  settingsGet: () =>
    jsonFetch<{ figmaPatSet: boolean; designSystemPath: string }>('/api/settings'),
  settingsSet: (data: { figmaPat?: string }) =>
    jsonFetch<{ ok: true }>('/api/settings', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  createTokenGroup: (body: { slug: string; title?: string; description?: string }) =>
    jsonFetch<ItemDetail>('/api/tokens', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
}
