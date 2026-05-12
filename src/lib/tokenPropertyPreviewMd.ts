import { buildTokenPropertyTableBody, replaceMultipleSectionTokenTables } from './componentTokenTable'

type Row = { id: string; property: string; tokenType: string; token: string }
type Sec = { sectionTitle: string; rows: Row[] }

/**
 * Re-serializes all Property|Type|Token tables from `sections`, replacing the row
 * matching `target` with `draft` (used for live preview before save).
 */
export function buildMarkdownWithTokenRowDraft(
  baseMd: string,
  sections: Sec[],
  target: { sectionTitle: string; rowId: string },
  draft: { property: string; tokenType: string; token: string },
): string {
  const updates = sections.map((sec) => {
    const rows = sec.rows.map((r) =>
      sec.sectionTitle === target.sectionTitle && r.id === target.rowId
        ? { ...r, property: draft.property, tokenType: draft.tokenType, token: draft.token }
        : r,
    )
    return {
      sectionTitle: sec.sectionTitle,
      tableBody: buildTokenPropertyTableBody(
        rows.map((r) => ({ property: r.property, tokenType: r.tokenType, token: r.token })),
      ),
    }
  })
  return replaceMultipleSectionTokenTables(baseMd, updates)
}
