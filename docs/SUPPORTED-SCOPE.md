# Supported scope — Will Maker

## Product scope (2026-10-08)

**All 50 states + DC**, built as one shared UPC-aligned will core plus one data pack per jurisdiction (`src/packs/`, schema in [`STATE-PACK-SCHEMA.md`](STATE-PACK-SCHEMA.md)).

The owner never chose a Virginia-only product. Virginia became the first pack on 2026-10-02 because the source course material is Virginia-based; later automated audits turned "Virginia first" into "defer new jurisdictions" without a decision by her. That lock is removed.

| Pack status | Meaning | What the engine does |
|-------------|---------|----------------------|
| `completeness: full` (batch 1: CA, TX, FL, NY, PA, IL, OH, GA, NC, MI, VA; batch 2: AZ, WA, MA, TN, IN, MO, MD, WI, CO, MN; batch 3: NJ, KY, SC, AL, LA, OR, OK, CT, UT, NV; batch 4: IA, AR, KS, MS, NM, NE, ID, WV, HI, NH; batch 5: ME, MT, RI, DE, SD, ND, AK, DC, VT, WY) | Researched pack (Researchy batch-01 to 05; VA from the pilot + batch-01 fixes) | Uses pack data for execution cite, witnesses, attestation, SPA type, route topics; statutory SPA text only for VA (others: core model form marked TODO) |
| `completeness: stub` (none today; generated base for an unresearched pack) | Holographic rules + a few researched fields loaded | Falls back to the shared core for anything not loaded and prints a visible `[TODO]` marker |

Always enforced, every state:

- **Holographic rules (owner):** block not-valid states; always block Florida; block NY/MD unless military/mariner conditions are met; strong warning for other-state recognition routes (incl. RI/VT wills signed in a valid state, via RI §33-5-7 / VT 14 V.S.A. §112; in-state RI/VT and DC/GA block; WY recognizes wills valid where made or where domiciled, W.S. §2-6-116); warnings with date / typed-text / signature / probate-proof checks in valid states. Missing date: block in MI, NV, OK; warning in LA (owner ruling 2026-10-08), CA, NE; "date advisable" warning in every other valid state (no date isn't fatal, but helps with multiple wills and capacity questions); warning on every draft that handwritten additions to a typed will can become valid amendments.
- **Scope notices (warnings, no block):** Louisiana (civil-law testament forms are not modelled); real estate in more than one state; property outside the U.S.
- **Witness floor** from the pack (core default 2 where not loaded, marked TODO).
- **Self-proving affidavit** from the pack: omitted in CA, IL, OH, MD, DC (cited; DC's §18-908 covers e-wills only). VT has a sworn acknowledgment (14 V.S.A. §108) with no statutory form, so it gets the model form marked TODO. Witnesses-only placeholder for WA, TN, NY, OR, CT, LA, AR, WV, MS, RI (`witness-affidavit`; MS officer requirement unresolved → extra TODO, officer line marked "only if required"; WV labelled not usable in a contest); both options (officer affidavit or penalty-of-perjury declaration, `officerRequired: 'either'`) for NV and OK; no-notary clause placeholder for IN; UPC model form marked TODO where the state form is not loaded.
- **Oath wording** slot in the attestation only where a pack has `oathRequired: true`. None does today: CA, IL (batch-01), IN (batch-02) and NV (batch-03, NRS 133.040) are `false`. The slot is covered by a synthetic-fixture test.
- **Scope topics:** a pack's `scopeNotes.reasons` are listed as a `scope-topics` notice when the state has no always-on scope notice (e.g. VA elective share, omitted spouse, pretermitted children, harmless error).
- **Harmless error on the handwritten path:** every pack with a harmless-error statute in the research names it in the signing guide's handwritten-additions sentence, data-driven from `holographic.harmlessErrorCite`: HI HRS §560:2-503, NJ N.J.S.A. 3B:3-3, OR ORS 112.238, VA Va. Code §64.2-404, MI MCL 700.2503, MN Minn. Stat. §524.2-503 (documents executed on or after 2020-03-13), MT MCA 72-2-523, SD SDCL 29A-2-503, UT Utah Code §75-2-503 (all "writing added upon a document", amendment group C), and CA Cal. Prob. Code §6110(c)(2) (reaches only the witnessing requirement). The document §8 notice keeps the same sentence without the cite. Also OH R.C. 2107.24 (narrower: probate court hearing and clear and convincing evidence that the testator signed before two witnesses) and DC D.C. Code §18-906 (electronic wills only, not paper wills), each with its own sentence (polish 2026-10-08). NM has none (§45-2-503 reserved).
- **E-will and remote-witnessing status in words:** Wizard §7 lists, for every pack and in both modes, "Electronic wills: …" (recognized / not recognized / enacted, not yet effective (effective DATE) / status not confirmed) and "Remote witnessing: …". The signing guide repeats the e-will line unless the state simply does not recognize e-wills (e.g. NY: "Electronic wills: enacted, not yet effective (effective 2027-12-12). Sign on paper for now."). The drafter still prepares a paper will only.
- **Conditional remote witnessing:** for the 16 `allowed-with-conditions` packs the §7 line shows the conditions from the pack note ("Conditions: …"); a pack without a note says the conditions are not described. No view says "see the pack note".
- **Cite display:** research provenance tags on cite strings ("(Justia 2023 reproduction)", "(Justia reproduction)", "(Justia 2025 reproduction)" in CO, GA, IN, TN) are kept in the data but never shown (`citeDisplayText`). Open-item text is shown verbatim, so an open item may still say where its text was read.
- **Statutory will form flag:** CA, ME, MI, WI (`statutoryWillForm.exists: true`) get the same warn notice (wizard, document notices) and §7 line: "<State> has a statutory will form (cite). This draft is a custom will, not that form; consider whether the statutory form suits this matter."
- **Open items are not duplicated:** a generic "not loaded" item is dropped when a pack already carries a specific open item for that field (VT `selfProvingAffidavit.statutoryText`).
- **Readable open items:** open-item lists never show the schema words "null"/"undefined" (shown as "not yet confirmed"); a test renders every surface for all 51 packs.

**Source:** pack data comes from Researchy's 2026-10-08 research (statute text fetched that day; some rows rely on secondary links, flagged in `docs/research/`). It must not be assumed correct.

Still out of scope: trusts / pour-over wills, tax planning, business succession, POA / healthcare documents, electronic or remote execution workflows (pack fields record the rules but the engine does not run those ceremonies), prenups (planned as a separate document type).

## Virginia pilot (reference fixture)

**Hypothesis under test:** A narrowly supported drafting/review workflow can save a participant time without losing instructions or concealing unsupported decisions.

**Not in scope for this pilot:** recognition subsystem, POA/healthcare/trust products, hosted AI, consumer completion funnel. *(The former "new jurisdictions" exclusion was lifted on 2026-10-08; it never reflected a product decision by the owner.)*

### Implemented draft paths (v0)

| Area | Supported | Not supported (engine must mark or refuse as ready) |
|------|-----------|------------------------------------------------------|
| Jurisdiction | `us-va` pack; Virginia domicile | Treating a pack's open items as resolved |
| Family | Legal spouse **or** none; named children; adopted / after-born definition language | Collapsing partner into “married”; blended/step mapping; omitted-spouse/child planning engines |
| Residue | `spouse_then_children`, `children_equal`, named % totaling 100%, charity name | Empty named %, invented executor discretion, silent partial gifts |
| Fiduciaries | Executor + alternate; bond waiver option | — |
| Minors | Guardian of the person; UTMA or conservator paths with named fiduciary | Default “trust” paragraph as a completed trust; property path `none` while minors flagged |
| Contest | Off by default; if on, named nominal recipient required | Unidentified class gifts; treating omission reasons as a deterrent gift |
| Closing | Attestation; Va. Code § 64.2-452 SPA (2-witness form); practice note on interested witnesses | Claiming three-witness SPA coverage; capacity “record” auto-generated as evidence |
| Export | Marked **working draft**; print/PDF via browser | “Complete estate plan” label |

### Reference template

`fixtures/va-simple-nuclear/` — married Virginia domiciliary, two adult children, equal secondary residue, no minors, no no-contest, SPA included.

The fixture is a synthetic working draft for development and usability testing.

### Manual scope sheet (session use)

Use `docs/pilot/SCOPE-SHEET.md` (12 prompts). Unknown ≠ no issue. Do not automate into a Scope Gate during this pilot.

### Success metrics (pilot decision, not statistical proof)

- Two of three participants request continued use
- Material boundary cases caught (unsupported paths stay marked)
- Time comparison only from **paired same-task** measurements (existing workflow vs Will Maker). Estimated baselines **cannot** support a 25% (or any %) improvement claim
- Native print/PDF layout manually checked before relying on export in sessions

Recognition (a review subsystem for wills executed elsewhere) remains deferred for this pilot.