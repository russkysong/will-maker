# Manual print / PDF checklist

Application-flow checks (blob URL + confirm) already exist. **Complete this once on the pilot machine before lawyer sessions** using the native print dialog and a saved PDF.

Date: **2026-10-02** OS / browser: **macOS (darwin 27) / Chromium 148 headless + Vite app (Cursor browser)** Matter: `va-simple-nuclear` Baseline: **`af84acf`**

## Steps

1. [x] Enter reference matter until banner shows **0 unresolved issues**.
2. [x] Click **Print / PDF working draft**.
3. [x] If any confirm appears unexpectedly, note it: **none on clean fixture** (confirm only when issues present).
4. [ ] In the system print dialog, choose **Save as PDF** (or Print to PDF).
   - Facilitator note: automated check used Chromium `--print-to-pdf` on the same `buildPrintDocument` HTML the app opens via blob URL. Artifacts: `docs/pilot/artifacts/va-simple-nuclear.pdf`.
5. [ ] Open the PDF in a viewer (Preview / Acrobat).
   - Text extracted with pypdf; first-page screenshot: `docs/pilot/artifacts/print-page1.png`.

## Layout checks

| Check | Pass? | Notes |
|-------|-------|-------|
| Title / testator name correct and not truncated oddly | **pass** | “Last Will and Testament of Jordan Avery Lee” |
| Article headings readable; no obvious overlapping text | **pass** | Serif layout; article rules intact |
| Signature / witness lines have usable space | **unverified visually** | Testator + Witness 1/2 on page 2 |
| SPA (§ 64.2-452) present; notary block not clipped | **text present; visual check pending** | SPA starts page 2; Testator/Witness/Notary signature block intact on page 3 |
| Working-draft footer label | **removed** | Removed 2026-10-13 under the no-disclaimer rule |
| Page breaks not splitting a signature line mid-block (acceptable / fix) | **all-page visual check pending** | SPA prose continues across pages; signature lines not mid-split |
| Incomplete-draft path: clear one required field, print, confirm lists issue, PDF shows unresolved banner | **pass** | Cleared testator name → confirm lists incomplete issue; `va-simple-nuclear-incomplete.pdf` shows unresolved banner + `[TESTATOR FULL LEGAL NAME]` |

## Result

- [ ] Native print dialog and all-page visual PDF check completed
- Automated export checks completed; native dialog/viewer checks remain unverified.
- [ ] Blocker — do not use print in sessions until fixed: _________________

Reviewer initials: **agent assist (layout/export)**

## Facilitator tips

- Prefer `npm run dev` (or the deployed Pages `/app/`) for sessions. Plain `vite preview` of assembled `dist/` does not apply Cloudflare `/app/*` redirects, so `/app/` may serve the landing page locally.
- Keep sessions on commit **`af84acf`** (or record any later commit explicitly on the worksheet).

## Native check — 2026-10-04, current working tree

- Opened `artifacts/current-working-draft.html` in Chromium; invoked its actual Print dialog, selected Save as PDF, and saved through the macOS save sheet to `artifacts/current-native-print.pdf`.
- Opened that saved PDF in Preview (3 pages); rendered and visually inspected all three pages with Poppler. No clipped text or split signature blocks; testator, witness, and officer signature spacing is usable.
- Both unresolved contingency warnings are visible on page 1. Blank actual-venue field and digital-consent-off note are present.
- Layout note: Executor heading ends page 1 while its paragraph starts page 2; SPA caption ends page 2 while its body starts page 3. Readable for usability testing; keep these page transitions in mind for later layout polish.
- **Native Save-as-PDF and all-page inspection completed for this current export.** Earlier checkboxes above remain historical; this does not rerun the SPA app popup/confirmation path or certify legal content.
