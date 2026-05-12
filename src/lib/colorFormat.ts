/** Convert any browser-parsed CSS color string to #RRGGBB (or #RRGGBBAA if alpha < 1). */
export function rgbStringToHex(input: string): string {
  if (typeof document === 'undefined') return input
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const ctx = canvas.getContext('2d')
  if (!ctx) return input
  try {
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = input
    ctx.fillRect(0, 0, 1, 1)
    const data = ctx.getImageData(0, 0, 1, 1).data
    const [r, g, b, a] = [data[0], data[1], data[2], data[3]]
    const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase()
    if (a < 255) {
      const ah = a.toString(16).padStart(2, '0').toUpperCase()
      return `${hex}${ah}`
    }
    return hex
  } catch {
    return input
  }
}
