# Morgan Agent Blueprint DESIGN.md

## 1. Visual Theme & Atmosphere

Morgan Agent Blueprint should read like a Microsoft admin product: calm, precise, information dense, and trustworthy. The interface uses a Fluent-style shell with a slim rail, secondary workspace navigation, command bar, white panels, neutral dividers, and Azure blue as the primary action color. It should feel closer to Microsoft 365 admin center, Azure Portal, and Power Platform than to a marketing landing page.

## 2. Color Palette & Roles

- `brand`: `#0078d4` for primary commands, active rail state, links, focus, and selected navigation.
- `brand-hover`: `#106ebe` for hovered primary commands.
- `brand-soft`: `#deecf9` for selected surfaces and low-emphasis blue chips.
- `canvas`: `#f5f5f5` for the app background.
- `surface`: `#ffffff` for panels, command bars, cards, and data regions.
- `surface-muted`: `#fafafa` for nested cards and empty states.
- `rail`: `#f3f2f1` for the left Microsoft-style rail.
- `text`: `#242424` for headings and important values.
- `muted`: `#616161` for secondary metadata.
- `border`: `#e1dfdd` and `border-strong`: `#c8c6c4` for Fluent hairlines.
- `green`: `#107c10`, `amber`: `#ffaa44`, `red`: `#d13438`, and `purple`: `#5c2d91` for status only.

## 3. Typography Rules

- Font family: `Segoe UI`, `Segoe UI Variable`, system sans-serif.
- Page title: 24px, weight 600, line-height 1.22.
- Section title: 20px, weight 600, line-height 1.25.
- Card title: 15px, weight 600.
- Body: 14px, weight 400, line-height 1.5.
- Caption and metadata: 12-13px, weight 400-600.
- Letter spacing is always `0`; do not use marketing-style compressed display text.

## 4. Component Stylings

- `left-rail`: 52px wide, `rail` background, 44x40 icon buttons, active state with Azure-blue indicator.
- `workspace-nav`: 284px wide, white surface, search field, selected nav item on `brand-soft`.
- `command-bar`: white panel, 1px border, 8px radius, primary/secondary/subtle command buttons.
- `button-primary`: Azure blue background, white text, 8px radius, 34px minimum height.
- `button-secondary`: white background, strong neutral border, dark text, 8px radius.
- `panel`: white background, 1px neutral border, 8px radius, subtle shadow.
- `role-card`: selectable neutral card, selected and hover states use `brand-soft` and blue border.
- `status-pill`: small rounded metadata pill; color variants only for state.
- `metric-card`: compact horizontal card with icon, label, and right-aligned value.
- `gate-row`: compact readiness row with left status border; pass/warn/blocker colors only.

## 5. Layout Principles

- Use a Microsoft admin shell: rail, secondary navigation, command bar, then workbench content.
- Favor dense, scannable panels over hero marketing sections.
- Use an 8px spacing rhythm: 8, 10, 12, 14, 16, 20, 24.
- Keep panel radius at 8px.
- Avoid nested decorative cards. Nested surfaces are allowed only for repeated items, rows, and metrics.
- Content should reflow from two columns to one column below tablet widths.

## 6. Depth & Elevation

- Use 1px borders as the main surface separator.
- Use subtle Fluent shadows only on shell-level panels: `0 1px 2px rgba(0,0,0,.08)`.
- Avoid dramatic shadows, glows, gradient orbs, bokeh, and ornamental background shapes.

## 7. Do's and Don'ts

- Do use Segoe UI, Azure blue, neutral surfaces, command bars, rail navigation, and compact data cards.
- Do make the first screen the usable dashboard, not a landing page.
- Do use lucide icons sparingly for navigation and commands.
- Do keep text short, operational, and suited to repeat use.
- Don't use large marketing hero compositions, one-note purple gradients, dark sci-fi themes, or oversized rounded cards.
- Don't use visible instructional text explaining how the interface works.

## 8. Responsive Behavior

- Desktop: 52px rail + 284px workspace nav + fluid workbench.
- Below 1180px: hide workspace nav and keep the rail.
- Below 760px: rail becomes a top bar; all grids collapse to one column.
- Buttons and inputs keep at least 34px height on desktop and full-width command rows on mobile.

## 9. Agent Prompt Guide

When extending this dashboard, ask for a Microsoft admin product surface. Use Fluent shell structure, compact operational density, Azure blue as the only primary accent, white panels on neutral canvas, and 8px radii. Build real controls and status views first; avoid landing pages, marketing copy, decorative gradients, and visual filler.
