/** Sidebar / index labels for component folder slugs that should read nicer than camelCase. */
export function componentCatalogLabel(slug: string): string {
  if (slug === 'ButtonExperiment') return 'Button (experiment)'
  if (slug === 'AccordionExperiment') return 'Accordion (experiment)'
  return slug
}
