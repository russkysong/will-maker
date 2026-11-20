# Supported scope — Virginia will draft (pilot)

**Hypothesis under test:** A narrowly supported drafting/review workflow can save a participant time without losing instructions or concealing unsupported decisions.

**Not in scope for this pilot:** recognition subsystem, new jurisdictions, POA/healthcare/trust products, hosted AI, consumer completion funnel.

## Implemented draft paths (v0 — unreviewed working drafts)

| Area | Supported | Not supported (engine must mark or refuse as ready) |
|------|-----------|------------------------------------------------------|
| Jurisdiction | `us-va` pack; Virginia domicile | Treating `us-upc-core` as an approved state pack |
| Family | Legal spouse **or** none; named children; adopted / after-born definition language | Collapsing partner into “married”; blended/step mapping; omitted-spouse/child planning engines |
| Residue | `spouse_then_children`, `children_equal`, named % totaling 100%, charity name | Empty named %, invented executor discretion, silent partial gifts |
| Fiduciaries | Executor + alternate; bond waiver option | — |
| Minors | Guardian of the person; UTMA or conservator paths with named fiduciary | Default “trust” paragraph as a completed trust; property path `none` while minors flagged |
| Contest | Off by default; if on, named nominal recipient required | Unidentified class gifts; treating omission reasons as a deterrent gift |
| Closing | Attestation; Va. Code § 64.2-452 SPA (2-witness form); practice note on interested witnesses | Claiming three-witness SPA coverage; capacity “record” auto-generated as evidence |
| Export | Marked **working draft**; print/PDF via browser | “Complete estate plan” label; attorney-reviewed export without human disposition |

## Reference template

`fixtures/va-simple-nuclear/` — married Virginia domiciliary, two adult children, equal secondary residue, no minors, no no-contest, SPA included.

The fixture is a synthetic, **unreviewed working draft** for development and usability testing. No formal attorney-signature gate applies to these sessions. Legal review is a future milestone before actual client reliance or attorney-approved claims; the table describes implemented behavior, not legal approval.

## Manual scope sheet (session use)

Use `docs/pilot/SCOPE-SHEET.md` (12 prompts). Unknown ≠ no issue. Do not automate into a Scope Gate during this pilot.

## Success metrics (pilot decision, not statistical proof)

- Two of three participants request continued use
- Material boundary cases caught (unsupported paths stay marked)
- Time comparison only from **paired same-task** measurements (existing workflow vs Will Maker). Estimated baselines **cannot** support a 25% (or any %) improvement claim
- Native print/PDF layout manually checked before relying on export in sessions

Recognition and new jurisdictions remain deferred.