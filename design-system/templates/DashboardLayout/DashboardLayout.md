# Dashboard Layout

Two-column layout: 14rem sticky side nav + content area with hero header and KPI grid. Use as the starting point for any logged-in dashboard view.

## Composition

- Side nav (uses `SideNav` patterns)
- Page header with title, subtitle, and primary CTA
- KPI strip composed of `MetricCard` instances
- Reserved scroll body below

## Tokens

Same as the rest of the system. Switch theme with `data-theme` on `<html>`.
