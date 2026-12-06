# Audit follow-up — October 2, 2026

Status: **addressed** in code (same day). Recognition and new jurisdictions remain deferred.

## Gaps → fixes

1. **Readiness validation misses two unresolved choices.**  
   **Done.** `propertyPath: 'none'` with minors → `property-path-none`. `children_equal` with no children and after-born off → `residue-children`. Regression cases in `tests/audit-repro.mjs`.

2. **BYO-AI instructions still contradict the corrections.**  
   **Done.** Contest/witness guidance in `shared/agent-instructions.txt` aligned (named nominal recipient; § 64.2-405 practice note; omission reasons ≠ deterrent gift). Synced via `npm run sync:instructions`.

3. **HTML extraction claims “visible text” but kept style/hidden.**  
   **Done.** `htmlToVisibleText` uses `DOMParser` when available; Node fallback strips script/style/noscript/template, hidden, display:none/visibility:hidden, and decodes common entities. Upload note states best-effort / not a layout engine.

4. **Misleading assist test label (400 vs 503).**  
   **Done.** Disablement asserts 503 by name. Enabled-path validation covered via `parseAssistBody` and `handleAssistPost(..., { enabled: true })` (null/non-string → 400; valid → 200 with mock AI).

## Browser print check (2026-10-02)

Against `http://127.0.0.1:5173/app/#draft` with confirm/open/print stubs:

- Clean draft → `blob:` URL, `print()` once, title `Will draft — Jordan Testator`, SPA / working-draft copy present, **no** confirm.
- Incomplete (blank executor) → confirm lists `[incomplete] Executor is blank.`, then blob HTML with **Working draft — unresolved issues** banner and `[EXECUTOR]`.

Native OS print dialog was not exercised (stubbed). Popup loading + marked-draft confirmation path verified.

## Next (unchanged audit direction)

Reviewed Virginia template + observed lawyer workflow from `AUDIT-REVIEW.md`. Do not expand recognition or jurisdictions yet.

`npm test` → 27 checks; build/lint expected clean after these edits.
