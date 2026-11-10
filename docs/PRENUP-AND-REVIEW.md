# Prenup drafter + review mode (cut WM-2026-10-11-prenup-and-review)

Spec: `docs/cuts/WM-2026-10-11-prenup-and-review.md` (committed verbatim). Checks: `docs/prenup-review-checks.mjs`
(one check per AC, fixtures in `fixtures/prenup-review/<AC id>.json`). Run with `npm test`.

## A — Prenup drafter (`src/prenup/`, `functions/api/prenup.ts`, `src/components/PrenupPanel.tsx`, App tab "Prenup")
- New pack type `PrenupPack` (`src/prenup/schema.ts`). CA is the only prenup pack (`src/prenup/ca.ts`); every other
  state shows "Not supported yet". CA stays `verified: 'draft'` → "Not approved" until the owner approves.
- Rules as code (`src/prenup/matter.ts`): 7-day clock (§ 1615(c)(2)(B)), language confirmation for an unrepresented
  partner (§ 1615(c)(3)), support-waiver counsel gate (§ 1612(c)). Rule text is verbatim from leginfo snapshots in
  `docs/research/ca-prenup/` (fetched 2026-10-11); open interpretation questions are listed on each rule.
- Seats: Partner A, Partner B, Lawyer for A, Lawyer for B (any lawyer; no network list). Private notes are per client;
  the other side gets 403. `/api/prenup` is disabled when deployed (503): no sign-in or storage in this cut.

## B — Review mode (`src/review/reviewDocument.ts`, `src/components/ReviewPanel.tsx`, App tab "Review")
- Rules make every finding (rule id, tier High/Medium/Low/Info, kind, cite, reviewer/date). The optional AI writer
  only fills `explanation`; `findingsFingerprint` proves AI on/off gives the same findings.
- Wills reuse the 51 state packs (execution cites, holographic rules via `evaluateHolographic`); prenup review is CA only.
- Two comment layers; `exportExternal` writes only external comments.
- Patterns (tiers, missing-clause lists, internal/external comments) are taken from contract-review-agent's design
  only. No code is copied; the B-AC7 check greps for it and scans for line overlap with the reference clone.
