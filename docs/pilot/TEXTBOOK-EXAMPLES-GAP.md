# Textbook examples → Will Maker gaps

**Source (course):** Dukeminier, Sitkoff & Lindgren, *Wills, Trusts, and Estates* (8th ed.).  
**Baseline product commit when logged:** `f3a0167` (update if you re-check later).  
**Rule:** cite pages and summarize patterns only — do **not** paste substantial casebook text into this repo.

Recognition and new jurisdictions stay deferred. This memo ranks drafting/detector enhancements the examples imply.

## Examples reviewed

| 8th cite | What it is (summary) | Role for Will Maker |
|---------|----------------------|---------------------|
| **p.236** (*Taylor v. Holt* instrument) | Homemade letter-style will: publication language, specific realty gifts, “everything to Doris,” named witnesses, informal tone; later discussion concerns computer-generated signature sufficiency | **Best Detector / thin-will sample** for pilot sessions (not a drafting target) |
| **pp.50–51** (Howard Brown first will) | Short professional skeleton: revoke; “just debts”; spouse executor + bond waiver; specific remainder gift; spouse-then-children residue; sale powers; guardian if spouse predeceases; short attestation | Closest to current VA simple-nuclear **body** shape — use as structure checklist |
| **pp.51–52** (Brown questions) | Exposes gaps the short will leaves open: mortgage/exoneration, tax apportionment, alternate executor, stepchild vs “children,” nonprobate vs probate assets, guardian-without-property path | Scope-sheet / validation warnings, not silent defaults |
| **pp.142–145** (Brown will with Children’s Trust) | Tangible personal property memo; specific gift; spouse residue with age-25 trust contingency; HEMS trust; named stepchild in definitions; guardian; page-count + margin ID practice; long attestation | **Out of MVP** for trust body; still informs TPP article, stepchild naming, page-count, ceremony |
| **pp.242–245** (recommended execution method) | Room sealed; three scripted questions; request witnesses; sign each page; read attestation aloud; addresses; two-step SPA + notary; file memo; custody of original | Signing-guide / Detector verify tasks (already partly present) |
| **pp.240–242** (interested witnesses / purging) | Purging vs UPC “interest does not invalidate”; supernumerary witness practice | Keep VA note accurate; optional third-witness hedge already in wizard |

## p.236 as the pilot “example will”

Use a **synthetic** homemade instrument (same *pattern*, original words) in Detector sessions:

- Letter form + “sound mind” + specific house/land gifts + residue-to-one-person + named witnesses  
- Expected Detector hits: verify execution/presence, interested-beneficiary risk if Doris also witnessed (not here), missing alternate/executor, missing SPA statutory form, vague property descriptions  
- Do **not** treat p.236 as a model to generate; it is the contrast case for “client-brought draft”

Synthetic paste text: [`fixtures/homemade-thin/sample-text.txt`](../../fixtures/homemade-thin/sample-text.txt)

## Gap matrix (Brown short will + ceremony vs current engine)

| Need from examples | Current Will Maker | Priority for pilot |
|--------------------|--------------------|--------------------|
| Homemade / thin will for Detector | Keyword checklist exists; no canned textbook-pattern sample | **P0 — add synthetic sample** (done in fixture above) |
| Explicit revoke + publication opener | Present | OK |
| “Just debts” + mortgage free-of / subject-to | Not drafted; Brown questions treat this as a malpractice trap | **P1 — optional debts/exoneration article** with forced choice or mark incomplete |
| Specific realty / remainder gifts | Specific-gifts lines exist | OK (encourage precise descriptions in tip) |
| Spouse then children residue | Present | OK |
| Alternate executor | Present | OK (Brown first will lacked it — we are ahead) |
| Executor sale powers without court order | Not generated | **P2 — short “administration powers” clause** (optional) |
| Guardian of person **without** property path | We already warn when minors + `propertyPath: none` | OK; keep visible |
| Named stepchild / blended family in “children” | Supported-scope says blended/step **not** supported | **P1 — name-list children already work**; add tip + Detector note that unadopted stepchild is not implied by “children” |
| Tangible personal property (TPP) memorandum article | Absent | **P1 — optional TPP-to-spouse/children article** (no separate memo instrument) |
| Children’s / age-contingent testamentary trust | Explicitly out of MVP (`trust` path marked incomplete) | Defer — keep marking, do not generate Brown Arts. 5–6 |
| Page count + initial/sign each page | Soft “consisting of the foregoing pages”; no blank page-count line; no margin-sign instruction | **P1 — signature block page-count blank + signing-guide step** |
| Ceremony Qs (is this your will / read / wishes / request witnesses) | Signing guide has ceremony steps; align wording to the three textbook questions | **P1 — tighten `signingGuideSteps`** |
| Attestation with witness addresses | Lines present | OK |
| Two-step SPA after will signatures | VA SPA present; venue blank after Astra fix | OK for pilot |
| Interested-witness / third witness | Warning + witnessCount 3 option | OK; link Detector “beneficiary as witness” more loudly |
| Nonprobate inventory (Brown letter assets) | Scope sheet prompt #7 only | Keep manual; no recognition engine |

## Recommended build order (still lawyer-pilot scoped)

1. **Detector sample** — homemade-thin synthetic (p.236 pattern).  
2. **Ceremony + page-count** — signing guide and signature block only (pp.242–245 / 145).  
3. **Optional articles** that stay short and markable: debts/exoneration choice; TPP article; short admin powers.  
4. **Blended-family honesty** — tips + Detector, not a full stepparent engine.  
5. **Do not** implement Children’s Trust / pour-over from pp.142–145 until pilot evidence asks for it.

## Session use

- Drafting track: keep `va-simple-nuclear` (professional short form ≈ Brown p.50 shape, VA SPA).  
- Detector track: paste `homemade-thin` sample; walk findings against pp.236 / 242–245 themes.  
- Scope track: Brown questions (a)–(g) map cleanly onto `SCOPE-SHEET.md` prompts 3–9.

## Non-actions

- No substantial quotation of the casebook in fixtures or UI.  
- No new jurisdiction packs.  
- No recognition subsystem.
