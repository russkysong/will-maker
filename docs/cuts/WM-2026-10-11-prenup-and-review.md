# Cut WM-2026-10-11-prenup-and-review — DRAFT

**Decision needed:** The owner approves (A), (B), both, or edits. No engineering until the owner does.
**Status:** APPROVED by the owner 2026-10-11
**Date:** 2026-10-11
**Base:** Codeberg will-maker @ `a7eb7ed` (shared core + 51 state packs; signing batch 01).
**Sources:** `/workspace/research/will-prenup-50-state-handling-2026-10-08.md`, `/workspace/research/will-prenup-competitor-scan-2026-10-08.md`, `/workspace/market-researcher/wills-prenup/scan-2026-10-08.md`.

## Honesty rules (binding on A and B)
- H-1. Any jurisdiction the owner has not signed off shows "Not approved" on every screen and output where it is used.
- H-2. Handwritten (holographic) will validity always shows a warning that is specific to the jurisdiction. It is never silently "valid".
- H-3. Every state rule shows its cite and a last-reviewed date and reviewer.
- H-4. No output says or implies "guaranteed valid" or "legal advice".

## A — Prenup drafter

### In
- A1. One matter, two partners. Each partner gets a separate questionnaire. Neither sees the other's answers until they submit. Then the app shows a list of where the answers differ.
- A2. Financial disclosure per partner: assets, debts, income, and uploads. It is a required gate before the draft.
- A3. Counsel rules as code, not prose (CA first):
  - Fam. Code §1615(c) 7-day clock: the final text is shown, and signing stays locked for 7 days. The clock restarts if the text changes.
  - §1615(c) language rule for an unrepresented partner: they confirm the language the agreement is in, or a translation is needed. The record is kept.
  - §1612(c) gate: a spousal-support waiver needs independent counsel for the partner it is enforced against. Without counsel, the waiver clause is blocked.
- A4. Bring your own lawyer: each partner can invite any lawyer, including the owner. No network lock-in.
- A5. Seats: Partner A, Partner B, Lawyer for A, Lawyer for B. Each lawyer sees only their client's private notes. Shared draft and redlines are visible to all four. Each lawyer can issue an independent-counsel certificate.
- A6. Uses the will-maker shared core (questionnaire, rules engine, state-pack format). Prenup rules are a new pack type. CA is the only prenup pack in this cut.

### Out
- Prenup packs beyond CA. Other states show "Not supported yet".
- A paid attorney network, payments, e-sign/notary, AI negotiation or drafting of custom clauses, embryo/child terms, non-U.S. (including Korea §829).

### Done when (proof)
- A-AC1. Fixture: two partners answer differently, each sees only their own until submit, then the difference list appears. Proof: fixture id + screenshots.
- A-AC2. No draft without both disclosures. Proof: screenshot of the blocked state.
- A-AC3. CA: signing is blocked on day 6 and allowed on day 7. A text edit resets the clock. Proof: fixture with test clock.
- A-AC4. CA support waiver without counsel for that partner is blocked, and the counsel certificate unblocks it. Proof: fixture.
- A-AC5. An unrepresented partner cannot sign without the language confirmation. Proof: fixture.
- A-AC6. Lawyer for A cannot read B's private notes (and the reverse). Proof: fixture + API JSON 403.
- A-AC7. CA shows "Not approved" until the owner signs off on the prenup pack. Proof: screenshot.

## B — Review mode (wills + prenups)

### In
- B1. Upload or paste an existing will or prenup. Rules decide every finding: risk tier, missing clause, execution defect. The AI only writes the plain-English explanation of a finding the rules already made. It cannot add, drop, or change the tier of a finding.
- B2. Risk tiers: High, Medium, Low, Info.
- B3. Missing-clause list per document type and state (for example, residuary clause, executor, guardian; for a prenup, disclosure and support waiver).
- B4. Two comment layers: internal (lawyer only) and external (client-safe). An export of the external layer never includes internal comments.
- B5. Patterns only from contract-review-agent (tiers, missing-clause lists, internal/external comments). No code copied from it.
- B6. Wills reuse the 51 state packs. Prenup review covers CA only, matching A.

### Out
- AI-generated findings, auto-redlining or rewriting, review for other document types, states without a pack, and any validity verdict.

### Done when (proof)
- B-AC1. The same document gives the same findings across runs, with AI on or off. Proof: fixture + API JSON diff.
- B-AC2. Every finding names the rule id and cite that triggered it. Proof: API JSON.
- B-AC3. A fixture will missing a residuary clause gets the expected tier. Proof: fixture id.
- B-AC4. A holographic-will fixture shows the jurisdiction warning in every state, including states that allow it. Proof: fixture + screenshot.
- B-AC5. An external export contains no internal comments. Proof: exported file.
- B-AC6. Unapproved jurisdictions show "Not approved" on the review result. Proof: screenshot.
- B-AC7. Repo grep shows no code copied from contract-review-agent. Proof: SHA + note.

## Unlock order
The owner approves → Eng returns SHA + fixtures → QA → the owner signs off on each pack before any approval label → the owner approves Pages deploy.

## Refused
Soft-pass in chat, scope added by chat, and success measured by PR count.
