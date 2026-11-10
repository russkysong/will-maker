# Astra review — Virginia reference fixture and pilot

**Reviewed:** 2026-10-03 (Asia/Seoul). **Reviewer:** GPT-6 Astra, AI review.

**Conclusion:** Keep `va-simple-nuclear` as a candidate fixture. Its two-witness self-proving text substantially tracks the official § 64.2-452 certificate. The review found concrete ceremony guidance and pilot-evidence issues below, plus estate-distribution decisions to resolve before accepting the exact fixture.

## Evidence and boundaries

- Reviewed `AGENTS.md`, fixture facts/markers/review sheet, renderer/validator/VA pack, pilot protocol/scope/worksheet/gate records, saved print HTML, and text extracted from the clean three-page PDF.
- Repository HEAD was `af84acf`; pilot documents had existing local changes and artifacts were untracked. This review covers the files present, not an assertion that all pilot evidence is contained in that commit.
- `npm test`: **28 regression checks passed** on this review run. The fixture check establishes validation/marker behavior, not legal correctness. Build and native print were not rerun by this reviewer.
- Official Virginia General Assembly statute pages were checked on the review date. This is a focused statutory and drafting review, not exhaustive case-law research, a title/asset review, or verification of any person's capacity or execution ceremony.

## Ranked findings

### P1 — Native print gate is marked complete without matching native evidence

**Location:** `docs/pilot/MANUAL-PRINT-PDF-CHECKLIST.md:12–15,31`; propagated to `docs/pilot/PROTOCOL.md:15` and `docs/pilot/FINDINGS-LOG.md:13,33`.

The checklist marks the system Save-as-PDF dialog and PDF-viewer steps complete, while its explanatory notes describe Chromium `--print-to-pdf`, pypdf extraction, and a first-page image. Those are useful export checks, but do not establish that the required native dialog/viewer steps occurred on the pilot machine. The PDF's extracted text confirms the SPA continues from page 2 to page 3; text extraction alone cannot establish usable signature spacing or a visually intact notary block.

**Minimum action:** Record the existing evidence as automated export verification; complete and record the actual native dialog plus all-page visual check before marking that gate closed. Preserve the existing artifacts. This finding is about evidence accuracy, not a claim that the PDF is defective.

### P2 — SPA venue silently uses domicile rather than the place of notarization

**Location:** `src/engine/renderWill.ts:185,193–194`; `src/packs/us-va.ts:15`; reproduced in `docs/pilot/artifacts/va-simple-nuclear-print.html:67–68`.

An Arlington domiciliary signing at counsel's Alexandria office would still receive an Arlington County certificate. No execution/notarization locality is collected. Virginia requires the certificate to identify where the notarial act occurred, so domicile cannot safely supply that fact. [Va. Code § 47.1-16(A)](https://law.lis.virginia.gov/vacode/title47.1/chapter3/section47.1-16/).

**Minimum action:** Leave the county/city venue blank for the officer to complete, with a clear instruction to use the actual notarization location. For this VA-only pilot, confirm in-state execution; do not silently label an out-of-state ceremony Virginia. No new jurisdiction feature is needed.

### P2 — Signing guide understates the Virginia notary's seal duty

**Location:** `src/packs/us-va.ts:30` (`seal customary`).

For a Virginia notary handling a paper notarization, § 47.1-16(C) requires the official seal. Section 64.2-452 separately permits the witness affidavits to be accepted in probate despite an omitted seal. The probate-saving provision should not become an instruction that the notary's duty is optional. [Va. Code § 47.1-16(C)](https://law.lis.virginia.gov/vacode/title47.1/chapter3/section47.1-16/), [§ 64.2-452](https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-452/).

**Minimum action:** Tell a Virginia notary to complete the certificate, commission expiration, and seal under applicable notarial requirements. Keep the separate probate exception accurate. This does not establish that the current affidavit would be rejected.

### P2 — Worksheet's comparison total can include different tasks

**Location:** `docs/pilot/SESSION-WORKSHEET.md:29–36`; compare `docs/pilot/PROTOCOL.md:32–35`.

The protocol times drafting through a print glance, then conducts Detector and out-of-scope exercises separately. The worksheet puts those additional exercises above the same-task total, inviting an unequal comparison with the existing workflow.

**Minimum action:** Give the drafting comparison its own subtotal; record Detector/scope exercises separately unless the baseline explicitly includes identical work. Record task boundaries and run order. Existing-workflow-first also permits a learning effect; report paired pilot times as exploratory evidence rather than a general productivity claim.

## Fixture decisions

These are unresolved drafting choices, not findings that the exact will is necessarily invalid:

1. **Descendants and future minors.** `renderWill.ts:19–34,68,248–249` combines named children, after-born/adopted language, representation, and a 30-day survival condition. Confirm treatment when Casey dies first leaving descendants, when a child dies within 30 days, and when an after-born child or substituted descendant is a minor. `hasMinorChildren: false` only describes current children; it does not eliminate future minor takers. Document the intended treatment instead of treating zero validator issues as a complete contingency review. Virginia anti-lapse applies to qualifying family beneficiaries absent contrary intent; instrument-specific survival periods are permitted. [§ 64.2-418](https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-418/), [§ 64.2-2205](https://law.lis.virginia.gov/vacode/title64.2/chapter22/section64.2-2205/).
2. **Failure of the entire family gift.** `matter.json:34–35` leaves both ultimate fallback fields blank. If the spouse and all child/representation branches fail, this instrument names no further recipient. Ask whether the resulting intestacy exposure is intentional; do not invent a taker. Virginia's statutory descent rules govern real estate not effectively disposed of by will. [§ 64.2-200](https://law.lis.virginia.gov/vacode/title64.2/chapter2/section64.2-200/).
3. **Digital communications.** `renderWill.ts:238–240` authorizes executor access broadly. Decide whether to state express consent to custodians' disclosure of the **content** of electronic communications. Broad access language should not be represented as guaranteed disclosure; relevant online-tool directions can prevail. [§ 64.2-121](https://law.lis.virginia.gov/vacode/title64.2/chapter1/section64.2-121/), [§ 64.2-118](https://law.lis.virginia.gov/vacode/title64.2/chapter1/section64.2-118/).

## What checked out

- The SPA contains the appearances, sworn statements, voluntariness/capacity recital, testator/two witness signature lines, officer certificate, and official-capacity line required in substance by the statutory form. Pronoun modernization and an added commission-expiration line do not appear to remove an operative component. Actual statements must still match the ceremony. [§ 64.2-452](https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-452/).
- The fixture provides two witness lines and an attestation describing simultaneous presence. The statutory rule for a typed will requires two competent witnesses present together for signature or acknowledgment and subscribing in the testator's presence. [§ 64.2-403(C)](https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-403/).
- Interested-witness guidance now identifies disinterest as a practice preference and avoids asserting a universal three-witness cure. Interest alone does not make a witness incompetent to testify concerning the will. [§ 64.2-405](https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-405/).
- Fixture-only approval, supervised staff roles, unknown scope answers, working-draft markings, synthetic/de-identified sessions, and deferral of recognition/new jurisdictions are explicit.

## Disposition

**Use synthetic working drafts for development and usability testing.** Track the four findings and fixture decisions above. No invitations were sent, no session results were created, and no application behavior was changed by this review.

## Follow-up — 2026-10-04

- Corrected the print records: automated export evidence retained; native dialog and all-page visual verification are unverified, not claimed complete.
- SPA locality is now blank with instructions to use the actual notarization location; domicile no longer supplies it.
- Signing guide now states the Virginia notary seal and commission-expiration duties, separately from the probate exception.
- Worksheet separates drafting totals from Detector/scope exercises and records run order/learning effects.
- Usability participants need no Virginia licensure. Jurisdiction-specific document rules remain tied to the selected pack.

The three fixture contingency decisions above remain open drafting choices; this change does not invent beneficiaries, impose a future-minor plan, or change digital disclosure consent automatically. Saved baseline export artifacts are historical and have not been regenerated.

## Drafting-gap follow-up — 2026-10-04

The shared validator now marks potential future minor family beneficiaries and a missing ultimate backup as unresolved; these warnings carry into exports. Existing fallback fields remain the means to name an actual recipient. Digital-content disclosure now requires a separate explicit opt-in; the general digital authorization does not silently confer message-content consent. Disclosure language preserves applicable-law and online-tool limitations (sources: §§ 64.2-118 and 64.2-121 linked above). The reference fixture now expects two unresolved warnings, rather than zero issues.

Native Chromium Save-as-PDF was performed on the current fixture HTML, the saved three-page PDF opened in Preview, and all rendered pages visually inspected. Signature blocks were intact; heading/caption page transitions are noted in the checklist. This supersedes earlier “native unverified” status for this export only.
