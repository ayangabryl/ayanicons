# Design: ayanicons landing page

Stack: Astro 7, static output, because the brief asks for a fast static page that always shows the current icons. The icon engine is imported from the repo source (`@ayanicons` → `../src`), so the page always shows the current set; the grid and arc are drawn at build time with `renderSVG`, and one client script re-draws them with the same function when the style, colour or motion changes.

Held to: the designer's own portfolio site (same library): white, Inter 500, hairlines, rows that fill on hover, one dark pill as the main control.

Type: Inter Variable at 500 for everything; code in the system monospace at 500. Scale 14 / 15 / 16 / 18 / 24 / 36.
Colour: a neutral interface in OKLCH tokens, light and dark by `prefers-color-scheme`. The icons carry every colour on the page.
Space: 4px steps (4 to 128). Radii: 6 controls, 12 cells, 18 code and stages, 24 the sheet, full for pills.
