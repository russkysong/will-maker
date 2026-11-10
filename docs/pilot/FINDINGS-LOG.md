# Pilot findings log

**Baseline commit:** `af84acf` — Baseline Virginia attorney-review prototype for pilot preparation.  
**Deferred until pilot evidence:** recognition subsystem, new jurisdictions.

Record every review, print, and session outcome here. Do not invent participant results.

## Gate status

| Gate | Owner | Status | Date | Evidence |
|------|--------|--------|------|----------|
| Native print/PDF checklist | Facilitator / agent assist | **Native Save-as-PDF + all-page inspection completed for current fixture export** | 2026-10-04 | `MANUAL-PRINT-PDF-CHECKLIST.md`; PDFs under `artifacts/` |
| Recruitment (≤3 usability participants) | Product owner | **Blocked — needs outreach** | | Invite draft in `OWNER-ACTIONS.md` |
| Paired sessions (existing workflow vs Will Maker, same task) | Facilitator + participants | Not started | | One `SESSION-WORKSHEET.md` per participant |

## Print / PDF notes (machine checks)

| Date | Commit | Browser / OS | Result | Notes |
|------|--------|--------------|--------|-------|
| 2026-10-02 | `af84acf` | Chromium 148 headless + Cursor browser / macOS | **pass** | Clean fixture: 3-page PDF, 0-issue banner, blob+print with no confirm. Incomplete: confirm + unresolved banner in PDF. Artifacts: `docs/pilot/artifacts/` |

## Session index

| Date | Participant | Worksheet file / location | Continue? | Paired times recorded? |
|------|-------------|---------------------------|-----------|------------------------|
| | | | | |

## Decision log

| Date | Decision (go / pivot / stop / wait) | Basis (cite paired data or qualitative only) |
|------|-------------------------------------|-----------------------------------------------|
| 2026-10-02 | **wait — gates incomplete** | Historical pilot decision; formal signature gate removed on 2026-10-03. Recruitment remains outstanding. Recognition / new states remain deferred. |
| 2026-10-03 | **continue development / synthetic usability preparation** | Use working drafts; retain AI review findings and arrange participants. |
| 2026-10-07 | **enhance from textbook examples** | Dukeminier 8th: p.236 homemade will → Detector sample; Brown p.50/142 + ceremony pp.242–245 → gap memo. Shipped page-count signature line + tighter signing-guide steps. Deferred Children’s Trust / debts / TPP articles (`TEXTBOOK-EXAMPLES-GAP.md`). |

## Explicit non-actions

- No recognition-layer implementation
- No new jurisdiction packs
- No fabricated participant outcomes

## Current follow-up — 2026-10-04

Future-minor and final-backup gaps now surface as unresolved validator/export warnings. Digital message-content consent is an explicit opt-in, off by default. The reference fixture intentionally retains its two unresolved choices; no beneficiary or minors arrangement was invented. Native Chromium Save-as-PDF succeeded; saved three-page PDF opened in Preview and every rendered page was inspected. Evidence: `artifacts/current-native-print.pdf`.

Note (2026-10-26): `artifacts/current-native-print.pdf` predates the digital-assets disclosure-hedge removal (PR #19, 64e4765) and still shows the removed bracketed line under Digital Assets; it is not evidence of the current will text.
