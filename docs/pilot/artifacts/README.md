# Print / PDF artifacts (baseline `e8c6496` + uncommitted redesign)

Regenerated 2026-11-25 from `fixtures/va-simple-nuclear/matter.json` with the current renderer (framework line under the title). HTML from `buildPrintDocument` with Libre Caslon Text embedded (the app loads the same font when printing); PDFs and PNGs from headless Chromium. `current-native-print.pdf` is still the 2026-10-02 native Save-as-PDF from the manual print gate and predates this change. These are working drafts for synthetic usability tests.

| File | Purpose |
|------|---------|
| `va-simple-nuclear-print.html` | `buildPrintDocument` HTML for the clean fixture |
| `va-simple-nuclear.pdf` | Chromium headless Save-as-PDF of that HTML |
| `va-simple-nuclear-incomplete-print.html` / `.pdf` | Same path with blank testator name (unresolved banner) |
| `print-page1.png` / `incomplete-page1.png` | Visual spot-checks |
| `print-check-meta.json` | Issue counts from the generator |
