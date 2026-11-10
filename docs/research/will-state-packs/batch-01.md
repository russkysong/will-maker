# Will state packs — Batch 1 (CA, TX, FL, NY, PA, IL, OH, GA, NC, MI + VA re-check)
Researchy, 2026-10-08 (KST). Draft data for the owner's approval. Nothing sent externally; repo not edited.

Files: `batch-01.csv` (11 rows, flat field list), `batch-01.json` (same data shaped as `Partial<StatePack>` per `docs/STATE-PACK-SCHEMA.md` v1 / `src/packs/schema.ts`, plus the flat row under `_flat`), `raw/` (fetched statute pages, `records.jsonl`, generators).

## Summary
- I read the statute text for every state on its official legislature site, except Georgia. The official O.C.G.A. is hosted by LexisNexis, so Georgia statute text comes from Justia's 2025 reproduction (secondary source).
- Witnesses: 2 everywhere except PA. PA needs no witnesses for validity (only a signature at the end), but probate needs 2 witnesses unless the will is self-proved.
- Notary is never required for validity in this batch.
- Self-proving: there's **no statutory self-proving affidavit (SPA)** in CA (§8220 attestation-clause affidavit instead), IL (5/6-4(b) attestation-clause proof) or OH (none). NY has only a witness affidavit (SCPA 1406).
- E-wills recognized now: FL, IL. NY is enacted but takes effect 2027-12-12.
- Community property: CA, TX (yes); FL (opt-in trust only).
- Statutory will forms: CA §6240, MI 700.2519.

## Per-state checklist (plain language)
**California**: 2 witnesses present together, who see you sign or hear you acknowledge. No notary. No self-proving affidavit, but the attestation clause can double as the witness affidavit at probate (§8220(b)). A witness who inherits creates a presumption of undue influence unless 2 other disinterested witnesses sign (§6112). Handwritten wills are valid. No e-wills, no remote witnessing. Community property state. Statutory will form exists (§6240). The form's witness-declaration text is incomplete online.

**Texas**: 2+ credible witnesses, age 14+, sign in your presence. No notary for validity. Self-proving affidavit can be done the same day or later (§251.104), or on a one-step combined form (§251.1045). Handwritten wills are valid and can be self-proved by your own affidavit (§251.107). A gift to a witness is lost only if the will can't otherwise be proved (§254.002). Community property state.

**Florida**: Sign at the end. 2 witnesses sign in your presence and each other's. No age rule. An interested witness doesn't invalidate the will. Self-proving certificate per §732.503 has "physical presence / online notarization" checkboxes. Handwritten wills are not valid. Electronic wills are allowed. Remote witnessing works only through a Florida online notary, with screening questions for vulnerable adults (§117.285). Community property only through the opt-in trust (from 2021-07-01).

**New York**: Sign at the end. "Publish" the will to each witness. 2 witnesses sign and give addresses within 30 days. A gift to a witness is void unless there are 2 other witnesses. Self-proving is by witness affidavit only (SCPA 1406). Handwritten wills are limited to military and mariners. E-wills and remote witnessing start 2027-12-12.

**Pennsylvania**: Sign at the end. Witnesses are needed only if you sign by mark or someone signs for you. Probate needs 2 witnesses unless the will is self-proved (§3132.1, before an officer or attorney). The statutory forms still print a "19__" date. Any signed writing counts, so holographic wills are valid. Elective share is one-third (§2203).

**Illinois**: 2 credible witnesses. A witness or witness's spouse loses the gift unless there are enough other witnesses. No notarized SPA. Instead, a signed attestation clause stating the 3 facts in 5/6-4(a) proves the will. Handwritten wills are not valid. E-wills and remote attestation are allowed (755 ILCS 6, eff. 2021-07-26). The will must name Illinois as the place of execution, and witnesses must be in the U.S. Spousal renunciation gives 1/3 or 1/2 (5/2-8).

**Ohio**: Sign at the end. 2 witnesses, age 18+, in your conscious presence. Video presence doesn't count. A witness-beneficiary's gift is void beyond the intestate share if they are one of only 2 witnesses. No SPA. Handwritten wills are not valid. Spousal election (2106.01).

**Georgia**: 2 witnesses, age 14+, sign in your presence. A witness can sign by mark, but nobody can sign for a witness. A witness-beneficiary's gift is void unless 2 other non-beneficiary witnesses sign. Notarized self-proving affidavit per §53-4-24. Handwritten wills are not valid. Wills witnessed remotely under the 2020 emergency order are saved by §53-4-20(d) (2025). No elective share (year's support instead, not fetched).

**North Carolina**: 2 competent witnesses. They may sign separately, but in your presence. A witness-beneficiary's gift is void unless 2 other disinterested witnesses sign. One-step or two-step SPA (31-11.6). Handwritten wills are valid. There's an electronic storage option for paper wills, but no e-execution. Elective share (30-3.1).

**Michigan**: 2 witnesses. An interested witness is fine. One-step or two-step SPA (700.2504). Handwritten wills are valid (dated, with material portions in handwriting). There's a harmless-error rule. Remote witnessing (700.1202) expired 2021-07-01. Statutory will exists (700.2519).

**Virginia**: 2 competent witnesses present at the same time. No attestation form required. An interested witness stays competent (no purge). SPA is the officer's certificate under §64.2-452/453. Handwritten wills are valid if proved by 2 disinterested witnesses. Harmless error (§64.2-404). Elective share (§64.2-302), omitted spouse (§64.2-422), omitted children (§§64.2-419, -420).

## VA diff: `src/packs/us-va.ts` vs statute
Context: when I first read them, `us-va.ts` and `schema.ts` were uncommitted working-tree edits on `feat/state-packs-50` (modified 13:51–13:52 KST). They were then committed as `106d032` (13:56:43 KST, "State packs: shared will core + 50-state/DC data packs…"), which is on `origin/feat/state-packs-50` / PR #1, not `main`. `us-va.ts` at `106d032` is identical to the file diffed here. `origin/main` still has the older `JurisdictionPack` shape.

| Field | us-va.ts | Statute | Result / fix |
|---|---|---|---|
| execution.cite | §64.2-403 | §64.2-403 | match |
| attestationRequiredByStatute | false | §64.2-403(C) "No form of attestation of the witnesses shall be necessary" | match. Add the quote to notes |
| notaryRequired | false | §64.2-403 has no notary | match |
| witnesses.count | 2 | "at least two competent witnesses" | match |
| qualifications | competent, present at the same time, subscribe in presence | same | match. No statutory age; could say so |
| interestedWitnessRule | "addresses interested-witness competence; not a universal three-witness cure" | §64.2-405: no one incompetent "solely by reason of any interest". There's no void-gift/purge rule | technically consistent but vague. **Fix:** state "No purge: interested witness remains competent and keeps the gift (§64.2-405)". Add the URL to interestedWitnessCites |
| attestation.oathRequired | false | none | match |
| SPA type | two-step | §§64.2-452/453: separate officer's certificate "at the time of its execution or at any subsequent date" | match (resolves the todo). Note: 452 = witness affidavits (sworn); 453 = witness acknowledgments; jurats differ |
| venueCaption | "CITY/COUNTY OF" | §64.2-452 prints "COUNTY/CITY OF"; §64.2-453 prints "CITY/COUNTY OF" | minor mismatch with the cited §452. **Fix:** use "COUNTY/CITY OF" when rendering §452 |
| statutoryText | §452 body | word diff against LIS text: identical except blanks→{{TESTATOR}} and his→his/her, he→he/she, him→him/her | gender-neutralized adaptation. Likely "substantially" compliant; open question. Flag in formLabel |
| juratText | "...this ___ day of ___, 20____." | §452: "...this ___ day of ___, A.D., ___." | dropped "A.D.", fixed "20". Low risk. **Fix:** match the statute or document the deviation |
| officerLines | 'Notary Public / Officer &nbsp;\|&nbsp; Official capacity'; 'My commission expires' | §452 "SIGNED ____ (OFFICIAL CAPACITY OF OFFICER)". §47.1-16(C): commission expiration + seal near signature | **Fix:** remove the HTML entity `&nbsp;` from data (rendering leak). Add a "(SEAL)" slot. Commission line is correct per §47.1-16(C) |
| SPA notes (seal) | §47.1-16 duty; §452 omitted-seal probate exception | verified: §47.1-16(C); §452 last paragraph ("notwithstanding that the officer did not attach or affix his official seal") | match. The §453 page didn't show the same seal sentence in my extract, so don't generalize the exception to §453 |
| SPA cites URLs | `${LIS}/section64.2-452/` (no `/chapter4/`) | that URL returns 200 with the statute | works. Optional: normalize to `/chapter4/` |
| detectorCheck | 'sound and disposing mind' | present in both §452 and §453 | match |
| electronicWills | not-recognized, HB 133 via vpap.org | no e-will provision in Ch. 4 | consistent. Source is secondary. **Fix:** cite the LIS bill page if the owner wants official |
| remoteWitnessing | unknown | §64.2-403(C) "present at the same time" | **Fix:** `not-allowed`, cite §64.2-403(C), with a note that there's no authorizing statute |
| communityProperty | null | no CP statute | **Fix:** `separate` |
| statutoryWillForm | null | none found | **Fix:** `exists: false` (absence-based) |
| routeToLawyer.reasons | [] | §64.2-302 elective share; §64.2-422 omitted spouse; §§64.2-419/-420 omitted children; §64.2-404 harmless error | **Fix:** add reasons |
| explanations.family | omitted spouse / pretermitted child | §§64.2-422, -419, -420 exist | match. Add cites |
| explanations.contest | "Virginia enforces carefully drafted no-contest clauses" | no statute fetched | unverified (case law). Mark or cite |
| signingGuideSteps[5] | witnesses subscribe "in each other's presence" | §403(C) requires only the testator's presence. The §452 certificate recites "in the presence of each other" | keep as practice, but explain it's required for the SPA recital to be true, not for validity |
| sources | 403/452/453 | also 405, 47.1-16, 404, 422 used | add |

## Schema mapping notes
- **Schema status:** At my first check, `docs/STATE-PACK-SCHEMA.md` didn't exist on `origin/main` or `origin/wip/mac-2026-10-08`. It was then published in commit `106d032` (file written 13:56 KST) on `origin/feat/state-packs-50` (PR #1). It's still **not on `main`**. It is "State pack schema (v1, 2026-10-08)" and matches `src/packs/schema.ts` (`StatePack`). `batch-01.json` uses those exact field names. The CSV keeps the brief's flat list.
- **Conflicts between the schema doc's draft notes and this research (needs the owner/Engineer Bot attention):**
  - Doc says `attestation.oathRequired` = true for "CA, NV, IL, IN (draft)". For **CA and IL I found no statutory oath requirement for validity**:
    - CA §6110 has none. §8220(b) only lets an attestation-clause *affidavit* substitute for testimony.
    - IL 5/6-4(b) lets a signed attestation clause stating 3 facts prove the will, with no oath or notary.
    - I set `false`, with the proof-by-attestation-clause option in notes. If the app wants the CA attestation clause to double as a §8220(b) affidavit, any penalty-of-perjury wording is practice, not statutory text from this batch. (NV and IN aren't in this batch.)
  - Doc says community property is "9 community + AK/TN/SD elective; others null". **FL should be `elective-community`** (Community Property Trust Act, §736.1502, trusts on or after 2021-07-01). The brief's list also named KY (not in this batch).
  - Doc says `statutoryWillForm` is "All null today". This batch supplies CA (§6240) and MI (700.2519) = true; others false (absence-based).
  - Doc says `selfProvingAffidavit.type` `none` omits the affidavit for "DC, MD, OH, VT". This batch confirms OH and adds **CA and IL = none**.
  - `witnesses.count` range 0–5 allows **PA = 0**. The UI should still default PA to 2 witnesses (probate §3132 / self-proving §3132.1).
- Mapping: witness_count→`witnesses.count`/`countCite`; witness_qualifications→`witnesses.qualifications`; interested_witness_rule→`witnesses.interestedWitnessRule`/`interestedWitnessCites`; notary_required→`execution.notaryRequired`; self_proving_affidavit→`selfProvingAffidavit.type`/`cites`; attestation_oath_wording→`attestation.oathRequired`/`oathWording`; holographic_status→`holographic` (built by `holographicFor()` from the holographic CSV, so omitted from JSON); e_will_status→`electronicWills.status` (`recognized|not-recognized|unknown`); remote_witnessing_status→`remoteWitnessing.status` (`allowed|allowed-with-conditions|not-allowed|unknown`); community_property→`communityProperty.regime` (`community|separate|elective-community`; "opt-in trust only"→`elective-community`); statutory_will_form→`statutoryWillForm`; route_to_lawyer_flags→`routeToLawyer.reasons`; source_cites→`sources`; verified→`todos` (and `verified:'draft'`).
- Enum gaps:
  - The SPA enum has no "both" or "witness-only" value. NC/MI/TX get `two-step` with the one-step alternative in cites/notes. NY SCPA 1406 (witness affidavit only) gets `two-step` with a note. IL/CA get `none`, with the attestation-clause proof in notes.
  - The e-will enum has no "enacted-not-effective" value. NY gets `not-recognized` with the 2027-12-12 date in the note.
  - PA `witnesses.count: 0`. Validity needs no witnesses, but `WillOptions.witnessCount` ≥ count, so the drafter should still default to 2 for probate/self-proving.
- The extra `_flat` key in each JSON record (the CSV row) is not a schema field; strip it before loading. `holographic` is omitted because `holographicFor()` builds it.
- `statutoryText` is left null in the JSON. Forms were quoted from statute only by excerpt here; render from the linked statute.

## Unverified / gaps (exact)
1. **GA**: all statute text is from Justia (secondary), not the official O.C.G.A.; year's support (§53-3-1) not fetched.
2. **CA**: §6240 statutory will witness-declaration wording not retrievable ("incomplete text" on leginfo). Civ. Code §1633.3 (UETA excludes wills) and AB 1667 seen only in search text. Quasi-community property cite not fetched.
3. **FL**: e-will effective date (Jan 1, 2020, ch. 2019-71) from secondary sources only. Homestead (Const. art. X §4(c)) and elective share (§732.201) not fetched. leg.state.fl.us timed out, so I used flsenate.gov.
4. **NY**: enacting chapter number for EPTL Part 6 not verified (only the official "NB Effective December 12, 2027"). Elective share EPTL 5-1.1-A not fetched.
5. **NC**: effective date of S.L. 2025-33 (31-72/73 electronic storage) not checked.
6. **Absence-based "none"** (no exhaustive code search): e-wills in CA, TX, PA, OH, GA, NC, MI, VA; remote witnessing in TX, PA, GA, NC, VA. Witness age "none stated" for CA, FL, IL, NC, NY, VA, MI.
7. **VA**: HB 133 (2026) failure is secondary (vpap.org). Acceptability of a remotely notarized §64.2-452 certificate not verified. No-contest enforceability (explanations.contest) not verified.
8. **TX**: whether an online-notarized self-proving affidavit is acceptable not verified.
9. **IL**: ilga.gov disclaims "official" status (it is the General Assembly's own database). Other 755 ILCS 6 sections (e-will probate/paper copies) not read.
10. **MI 700.2202**: text reviewed shows a gendered "surviving widow" election; current operation not analyzed.
