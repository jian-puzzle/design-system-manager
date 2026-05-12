import type { TokenPropertySection } from './componentTokenTable'

/**
 * Canonical Property | Type | Token studio tables for components whose preview
 * reads overrides from markdown. Used when the doc has no such tables (e.g. after
 * pasting only the prose style guide) so the WYSIWYG token editor can recover.
 */
const DEFAULTS: Partial<Record<string, TokenPropertySection[]>> = {
  Menu: [
    {
      sectionTitle: 'Menu · panel',
      rows: [
        { property: 'Background', tokenType: 'theme', token: '--surface-lifted' },
        { property: 'Border color', tokenType: 'theme', token: '--outline-most-subdue' },
        { property: 'Corner radius', tokenType: 'radius', token: '--radius-sm' },
      ],
    },
    {
      sectionTitle: 'Menu · search',
      rows: [
        { property: 'Row height', tokenType: 'sizing', token: '--component-height-md' },
        { property: 'Horizontal padding', tokenType: 'spacing', token: '--space-md' },
        { property: 'Row bottom border', tokenType: 'theme', token: '--outline-more-subdue' },
        { property: 'Icon color', tokenType: 'theme', token: '--icon-tertiary' },
        { property: 'Placeholder color', tokenType: 'theme', token: '--text-tertiary' },
        { property: 'Input text color', tokenType: 'theme', token: '--text-primary' },
      ],
    },
    {
      sectionTitle: 'Menu · section',
      rows: [{ property: 'Section divider', tokenType: 'theme', token: '--outline-more-subdue' }],
    },
    {
      sectionTitle: 'Menu · section title',
      rows: [{ property: 'Title color', tokenType: 'theme', token: '--text-tertiary' }],
    },
    {
      sectionTitle: 'Menu · item',
      rows: [
        { property: 'Default label', tokenType: 'theme', token: '--text-primary' },
        { property: 'Hover background', tokenType: 'theme', token: '--outline-more-subdue' },
        { property: 'Hover label', tokenType: 'theme', token: '--text-highlight' },
        { property: 'Active background', tokenType: 'theme', token: '--outline-subdue' },
        { property: 'Danger label', tokenType: 'theme', token: '--accent-error-base' },
        { property: 'Disabled label', tokenType: 'theme', token: '--text-tertiary' },
      ],
    },
    {
      sectionTitle: 'Menu · shortcut slot',
      rows: [{ property: 'Shortcut text', tokenType: 'theme', token: '--text-secondary' }],
    },
    {
      sectionTitle: 'Menu · action bar',
      rows: [
        { property: 'Top border', tokenType: 'theme', token: '--outline-more-subdue' },
        { property: 'Button hover background', tokenType: 'theme', token: '--outline-more-subdue' },
        { property: 'Button label', tokenType: 'theme', token: '--text-primary' },
        { property: 'Button hover label', tokenType: 'theme', token: '--text-highlight' },
      ],
    },
  ],
}

export function getDefaultTokenPropertySections(componentName: string): TokenPropertySection[] | null {
  const rows = DEFAULTS[componentName]
  return rows ? rows.map((s) => ({ ...s, rows: s.rows.map((r) => ({ ...r })) })) : null
}
