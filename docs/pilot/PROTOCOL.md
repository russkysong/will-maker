# Lawyer pilot protocol — Virginia will workflow

**Window (suggested):** October 3–16, 2026 (adjust to calendars)
**Decision under test:** Does the prototype drafting/review workflow save attorney/staff time without losing instructions or concealing unsupported decisions?
**Deferred (this pilot):** recognition subsystem, hosted AI, lifetime-document products. *(2026-10-08: "new jurisdictions" removed — product scope is all 50 states + DC via state packs; see `../SUPPORTED-SCOPE.md`. The pilot itself still uses the Virginia fixture.)*

## Usability pilot scope

Use synthetic examples labeled **working drafts**. These sessions evaluate workflow.

## Preconditions (before Day 4 sessions)

- [x] `npm test` and `npm run build` green on the machine used for demos (re-check on demo day)
- [x] Native Save-as-PDF and all-page inspection of current fixture export completed 2026-10-04; see print checklist
- [x] Source history: baseline Git commit of the pilot tree exists (`af84acf`)
- [ ] Participants confirmed: up to three participants familiar with drafting/review workflows; no Virginia licensure requirement; synthetic/de-identified matters only

Owner packet for the open gates: `docs/pilot/OWNER-ACTIONS.md`. Live findings: `docs/pilot/FINDINGS-LOG.md`.

## Day map

| Days | Focus | Evidence |
|------|--------|----------|
| 1–3 | Scope freeze; review known findings; print/PDF manual check; recruit participants | Known findings recorded; completed print checklist; invitation list |
| 4–6 | Three sessions: **same task** timed on existing workflow **and** on Will Maker; Detector checklist; manual scope sheet | One `SESSION-WORKSHEET.md` per participant with paired timings |
| 7–10 | Fix only the blocker that earned a second-session request (save/DOCX only if demanded) | Second-session agreements; one repeated de-identified task |
| 11–14 | Re-compare; go / pivot / stop | Written decision using thresholds below |

## Session agenda (~60–90 minutes)

1. **Same-task baseline (existing workflow):** time the comparable VA will task with their current tools (stopwatch / wall clock). Do **not** use a guessed “usual minutes” figure as the baseline for improvement claims.
2. Load/enter `va-simple-nuclear` facts in Will Maker; review the two expected contingency warnings; **time the same task** end-to-end on Will Maker (enter → edit one field → print glance).
3. Paste a thin/incomplete will into Detector (standalone); note useful vs noisy findings.
4. Walk `SCOPE-SHEET.md` for a second synthetic “almost out of scope” fact (e.g. NC cabin or special needs) — confirm tool does **not** pretend to complete that.
5. Fill session worksheet (paired times, edit burden, miss/false-alarm notes, continue? y/n).

## Timing rule (required for any improvement claim)

- Measure **the same defined task** twice: once with the participant’s **existing workflow**, once with **Will Maker**.
- Record both wall-clock times on the session worksheet.
- **Estimated** or recalled baseline time **cannot** establish a 25% (or any %) improvement.
- Directional “felt faster” notes are allowed as qualitative only; quantitative go/pivot language must cite paired measurements or omit the percentage.

## Go / pivot / stop

- **Go (narrow continued use):** ≥2 of 3 want another session; boundary cases stay marked; **if** citing time improvement, paired same-task measurements support it (do not invent 25% from estimates); no new material error class introduced.
- **Pivot:** Second use only if Word/save or review-checklist improves — implement that one before more clauses.
- **Stop / re-scope ICP:** No second sessions; preference for existing firm templates only.

## Outreach note

This repo does not send invitations. The product owner must recruit; do not invent participant results. The recognition subsystem remains deferred until pilot evidence exists.
