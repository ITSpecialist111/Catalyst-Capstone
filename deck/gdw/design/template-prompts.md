# Fill-in-the-blank prompt templates (Catalyst deck)

Topic example: **Catalyst**, a clinical-trial site-operations AI supervisor. Replace `{{...}}`. Each template starts with the shared STYLE block; keep it identical across slides.

## Shared STYLE block (paste at top of every prompt)
```
STYLE: Clean enterprise blueprint-isometric vector illustration, 16:9 (1376x768), flat warm off-white paper background #F4F4F1. Palette: navy #0B1B3B text, royal blue #1F6FD0, translucent glass blue #7FA3CC with soft blurred inner glow, slate grey #6B7280 solids, rare amber-gold #C9A45C hairlines, single orange #E8731F accent only for a gate. Hairline navy and dashed projection lines, soft contact shadows, calm corporate look, sans-serif (Segoe UI / Inter). No photos, no people, no neon, no gradients except inside glass, no watermark, no logo.
```
Common tail: `AVOID: watermark, logos, extra text, misspellings, duplicated labels, stray words, people, neon.`

## T1 Hero statement + abstract objects
```
{{STYLE}}
LAYOUT: Large two-line headline top-left (x80-1025, y75-235). Lower 60%: floating isometric objects — cluster of {{n=4}} blue glass cubes interlocked with two slate cubes at centre-left, blue glass slab above a dark U-shaped slab at top right, hollow slate square ring with gold inner rim at bottom right, glass slab cropped at left edge; diagonal dashed projection lines, a few gold.
TEXT (render exactly, verbatim): navy regular sans ~76 px, left-aligned:
{{HEADLINE_LINE_1}}
{{HEADLINE_LINE_2}}
No other text. AVOID: ...
```
Example: `Trials slip because nobody owns site follow-through.`

## T2 Big-number hero with dials
```
{{STYLE}}
LAYOUT: Two overlapping thin-line gauge dials with tick scales (left r330 at x470, right r215 at x860); left half of left dial carries royal-blue, lavender and gold arc bands. Huge numerals centred (~170 px): "{{NUMBER_1}}" navy, "{{NUMBER_2}}" slate. Gold wedge markers with arrows at four points; captions ~20 px navy.
TEXT (verbatim): left captions (right-aligned): "{{LEFT_CAPTION_1}}" ; "{{LEFT_CAPTION_2}}". Right captions (left-aligned): "{{RIGHT_CAPTION_1}}" ; "{{RIGHT_CAPTION_2}}".
```

## T3 Blueprint-frame hero object
```
{{STYLE}} Blueprint frame inset 35 px with hatched left strip, corner brackets, crosshair ticks.
LAYOUT: Centred ALL-CAPS light title, two lines, y65-165, navy ~46 px. Centred isometric hero: {{HERO_OBJECT}} (e.g. navy monolith with royal-blue circuit grooves and a translucent glass box with 12 cells on one side), gold dimension lines, three empty leader stubs.
TEXT (verbatim): {{TITLE_LINE_1_CAPS}} / {{TITLE_LINE_2_CAPS}}. Optional engraved base caption (small, legible): {{ENGRAVED_CAPTION_CAPS}}
```
Example: `CATALYST IS NOT A DASHBOARD.` / `CATALYST IS A SITE-OPERATIONS SUPERVISOR.`

## T4 Side-by-side comparison with divider
```
{{STYLE}} Blueprint frame as T3.
LAYOUT: Centred ALL-CAPS title (2 lines, ~44 px) y65-165. Vertical divider x=688 y205-655. Left column: header at y225, visual ({{LEFT_VISUAL}}: sparse scattered dots, shards, small cubes, thin hex brackets), caption y672. Right column: header y225, visual ({{RIGHT_VISUAL}}: chunky royal-blue isometric infinity loop with glass segments and gold arc guides), caption y672.
TEXT (verbatim): Title: {{TITLE_LINE_1}} / {{TITLE_LINE_2}}. Headers: {{LEFT_HEADER}} ; {{RIGHT_HEADER}}. Captions (grey ~26 px): {{LEFT_CAPTION}} ; {{RIGHT_CAPTION}}. All caps.
```

## T5 Flow / pipeline: three inputs → core → output
```
{{STYLE}} Blueprint frame as T3.
LAYOUT: Centred sentence-case two-line title y60-170 (~52 px). Centre: transparent glass cylinder on dark disc. Three navy conduits with gold centre lines: from {{NODE_1_OBJECT}} (upper-left), from {{NODE_2_OBJECT}} (lower-left) into the cylinder, and out to {{NODE_3_OBJECT}} (right). Gold dimension lines. Labels caps ~24 px beside each node.
TEXT (verbatim): Title: {{TITLE_LINE_1}} / {{TITLE_LINE_2}}. Labels: {{LABEL_1}} ; {{LABEL_2}} ; {{LABEL_3}}.
```
Example: `Protocol. Site Plan. Systems. / Catalyst starts with the study.`

## T6 Venn + text column
```
{{STYLE}} Thin frame.
LAYOUT: One-line title top-left (~34 px): bold "{{BOLD_RUN}}" then regular "{{REGULAR_RUN}}". Left: three overlapping glass discs (top slate-blue, bottom-left near-black navy, bottom-right royal blue) with blueprint arcs; peach-amber glow in the triple overlap. Vertical rule x870. Right column (x900-1290) of four paragraphs ~40 px.
TEXT (verbatim): Disc labels white ~30 px: {{DISC_1}} (top), {{DISC_2}} (bottom-left), {{DISC_3}} (bottom-right). Centre bold caps burnt orange: {{CENTRE_LABEL}}. Right column: "{{TERM_1}} is {{DEF_1}}" ; "{{TERM_2}} is {{DEF_2}}" ; "{{TERM_3}} is {{DEF_3}}" ; "{{CLOSER}}" (key phrase bold; term names bold). Use identical spelling of terms in discs, title, column.
```

## T7 Dashboard wireframe + handwritten presenter note
```
{{STYLE}} Thick frame x50-1325 y45-720, dashed guide lines.
LAYOUT: Two-line title top-left (~54 px, first phrase bold). Browser-window wireframe x88-1078, y213-680 with a generic four-square logo, tabs, icons. Panels: {{PANEL_1}} (tall, left, amber header), {{PANEL_2}} (centre top, 4-column kanban with arrows, two translucent blue squares overlaid), {{PANEL_3}} (right, peach header, warning triangles), {{PANEL_4}}, {{PANEL_5}}, {{PANEL_6}} (bottom row: gauge+bars, rising line chart, checklist+progress bar). Handwritten note right of frame with curved arrow.
TEXT (verbatim): Title: "{{BOLD_PHRASE}}" bold + " {{REST_LINE_1}}" / "{{TITLE_LINE_2}}". Panel labels ~14 px: {{PANEL_LABELS}}. Kanban columns: {{COL_1}}; {{COL_2}}; {{COL_3}}; {{COL_4}}. Black script ~28 px: "{{NOTE_LINES}}". Gold script #B8862B: "Say: “{{SAY_LINES}}”"
```

## T8 Gate flow (autonomy boundary with orange gate)
```
{{STYLE}} Faint isometric grid.
LAYOUT: Two-line headline y60-195 (~64 px, second line indented). Thick royal-blue pipe from left edge arcs up through three glass panes to an upright orange translucent gate (x795-1045, y235-630); thin blue pipe continues right to a "STOP" arrow line. Left label block, right label block, bottom caption (3 lines ~19 px).
TEXT (verbatim): Headline: {{HEADLINE_LINE_1}} / {{HEADLINE_LINE_2}}. Left label: bold caps "{{ACTOR_CAPS}}" then regular "({{ACTION_LIST}})". Gate (white bold italic caps, crisp): {{GATE_TEXT_CAPS}}. Right: "← STOP ←" and bold caps "{{GATED_ACTIONS_CAPS}}". Caption: {{CAPTION_LINES}}.
```
Example gate: `HUMAN-IN-THE-LOOP / SAFETY GATE`.

## T9 Rail of glass cubes / fan-out / chassis (stack diagrams)
**9a Evidence rail**
```
{{STYLE}}
LAYOUT: Two-line headline top-left (~56 px). {{N=8}} glass cubes rising diagonally bottom-left to top-right, each larger, soft blue glow, riding a dark navy rail with tick marks; small connector cubes below. Cube labels caps 16-20 px navy, skewed to face, legible.
TEXT (verbatim): Headline: {{HEADLINE_LINE_1}} / {{HEADLINE_LINE_2}}. Cube labels left to right: {{LABEL_1}}, {{LABEL_2}}, {{LABEL_3}}, {{LABEL_4}}, {{LABEL_5}}, {{LABEL_6}}, {{LABEL_7}}, {{FINAL_LABEL}} (largest, with padlock and magnifier icons).
```
**9b Fan-out**
```
{{STYLE}} Thin frame.
LAYOUT: Bold two-line headline top-left (~50 px). Navy module with frosted glass panel at left; three tube bundles (white outline, blue core) fan to three glass cards, each preceded by a gold badge, labelled at right in caps. Boxed note bottom-right.
TEXT (verbatim): Headline: {{HEADLINE_LINE_1}} / {{HEADLINE_LINE_2}}. Core: {{CORE_NAME_CAPS}} / {{CORE_SUBTITLE_CAPS}}. Surface labels: {{SURFACE_1}} SURFACE ; {{SURFACE_2}} SURFACE ; {{SURFACE_3}} SURFACE. Note: {{NOTE_LINE_1}} / Say: “{{SAY}}”
```
**9c Chassis + quote**
```
{{STYLE}}
LAYOUT: Bold two-line headline top-left. Exploded stack of {{N=3}} floating layers (top flat blue plate, mid blue module, lower navy module) above a big dark slate foundation slab; arrows between layers; right-side leader labels; pull quote at right with thin vertical rule.
TEXT (verbatim): Headline: {{HEADLINE_LINE_1}} / {{HEADLINE_LINE_2}}. Leader labels: {{LAYER_1_CAPS}} ; {{LAYER_2_CAPS}} ({{LAYER_2_SUB}}) ; {{LAYER_3_CAPS}} ({{LAYER_3_SUB}}). Slab engraved: {{SLAB_TEXT_CAPS}}. Quote: “{{QUOTE_LINES}}”
```
**9d Mirrored chassis** — as 9c but two identical stacks with divider x=688, headers {{LEFT_HEADER}} / {{RIGHT_HEADER}}, one callout per layer, caption {{CAPTION}}; left top layers teal, right royal blue.

## T10 Three-stat text slide
```
{{STYLE minus illustration}} Text only on #FAFAFA, navy, left-aligned, no art.
LAYOUT: Headline bold ~58 px; subhead regular ~32 px; three columns (x75/500/922) each with bold ~46 px two-line stat and three-line regular ~31 px description; hairline separators; bold ~44 px two-line closer.
TEXT (verbatim): {{HEADLINE}} / {{SUBHEAD}} / Col1: {{STAT_1_LINE_1}} / {{STAT_1_LINE_2}} — {{DESC_1}} / Col2: ... / Col3: ... / Closer: {{CLOSER}}
```

## T11 Closing perspective scene with quote
```
{{STYLE}} Angular blueprint frame with trapezoid corner brackets.
LAYOUT: Framed scene (x122-1255, y70-553): one-point perspective grid receding to the upper right; ranks of royal-blue cuboid {{UNIT_NAME}} with glass-front screens on amber bases along rails, navy/gold/white pipes and gantries. Centred 3-line quote below, medium sans ~38 px navy.
TEXT (verbatim): “{{QUOTE_LINE_1}} / {{QUOTE_LINE_2}} / {{QUOTE_LINE_3}}”  — no other text.
```
Example quote: “Catalyst is the supervisory layer for clinical-trial sites: it owns the follow-through, with human control.”
