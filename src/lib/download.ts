export function downloadFile(filename: string, content: string, mime: string) {
  if (typeof document === 'undefined') return
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function mimeForExt(ext: string): string {
  switch (ext) {
    case '.json':
      return 'application/json'
    case '.md':
      return 'text/markdown'
    case '.tsx':
    case '.jsx':
      return 'text/typescript'
    case '.html':
      return 'text/html'
    case '.css':
      return 'text/css'
    default:
      return 'text/plain'
  }
}
