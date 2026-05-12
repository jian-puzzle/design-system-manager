const VAR_RE = /--[a-zA-Z0-9-]+/g

/** Collect unique `--*` names from raw CSS text (e.g. bundled tokens + ds). */
export function extractCssVariableNames(...sources: string[]): string[] {
  const set = new Set<string>()
  for (const src of sources) {
    if (!src) continue
    const matches = src.matchAll(VAR_RE)
    for (const m of matches) {
      if (m[0]) set.add(m[0])
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b))
}
