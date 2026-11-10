# State pack schema (v1, 2026-10-08)

Source of truth in code: `src/packs/schema.ts` (`StatePack`), runtime check `src/packs/validatePack.ts`. Keep this doc, the type and the validator in sync; `npm test` validates all 51 packs.

**Null rule:** `null` (or an empty list) always means *not yet researched / not loaded*, never "no requirement". The renderer falls back to the shared core (`src/core/upcCore.ts`) and prints a visible `[TODO]` marker; `pack.todos` lists every open item.

**No invented law:** statutory wording and cites are only filled from research. Missing text stays `null` with a `todos` entry.

## Identity and review

| Field | Type | Notes |
|-------|------|-------|
| `id` | `` `us-${lowercase code}` `` | e.g. `us-va`, `us-dc` |
| `code` | `StateCode` | 50 states + `DC` |
| `name`, `label`, `shortLabel` | string | |
| `completeness` | `'full' \| 'stub'` | `full` = every schema field researched at least once (all 51: batch-01 to 05 states, VA); open items may remain in `todos`. `stub` = generated, mostly unresearched |
| `sources` | `SourceCite[]` | `{ cite, url?, source?, primary? }` — `source` names the repo file / research memo. **`primary?: boolean` (added 2026-10-08, batch 5)**: `true` = confirmed on the official code text (UT §75-2-1405, ND ch. 30.1-37, DC ch. 18-9 / §18-905 / §18-908 e-will cites). Applies to every `SourceCite` |
| `todos` | string[] | Every open research item. Listed as open items in the wizard, the document and the signing guide |

## Execution and witnesses

| Field | Type | Notes |
|-------|------|-------|
| `execution.cite` | `SourceCite \| null` | Execution statute |
| `execution.attestationRequiredByStatute` | `boolean \| null` | |
| `execution.notaryRequired` | `boolean \| null` | Notary needed for the **will itself** (LA = true). Not the SPA notary. |
| `execution.notaryCites` | `SourceCite[]` | |
| `witnesses.count` | `integer 0–5 \| null` | `null` → core default 2 (UPC § 2-502), marked TODO |
| `witnesses.countCite` | `SourceCite \| null` | Set iff `count` is set |
| `witnesses.qualifications` | `string \| null` | |
| `witnesses.interestedWitnessRule` | `string \| null` | Plain-text rule, printed in the attestation note |
| `witnesses.interestedWitnessCites` | `SourceCite[]` | |
| `witnesses.notes` | string[] | e.g. CO notarized-will alternative, PA signed-at-end rule |

## Attestation

| Field | Type | Notes |
|-------|------|-------|
| `attestation.oathRequired` | `boolean \| null` | Witness oath / sworn declaration inside the attestation clause (none `true` today: CA, IL = `false` per batch-01; IN = `false` per batch-02, IC 29-1-5-3(b)(2); NV = `false` per batch-03, NRS 133.040 — oath render covered by a synthetic-fixture test) |
| `attestation.oathWording` | `string \| null` | Statutory wording only. `oathRequired && !oathWording` renders an `OATH WORDING REQUIRED … (TODO)` slot |
| `attestation.cites`, `attestation.notes` | | |

## Self-proving affidavit

| Field | Type | Notes |
|-------|------|-------|
| `selfProvingAffidavit.type` | `'none' \| 'one-step' \| 'two-step' \| 'witness-affidavit' \| null` | `none` → affidavit omitted: exactly CA, DC, IL, MD, OH, all cited by batches (DC: paper wills; §18-908 covers e-wills only). VT was on the owner's original no-affidavit list (DC, MD, OH, VT) but batch-05 found 14 V.S.A. §108, so VT is `one-step` with no statutory form text (TODO) — DATA-CONFLICTS row 57. **`witness-affidavit` (added 2026-10-08)**: only the attesting witnesses swear before an officer, no testator acknowledgment — WA (RCW 11.20.020(2)), TN (§32-2-110), NY (SCPA 1406); batch-03: OR (ORS 113.055), CT (§45a-285), LA (C.C.P. art. 2887), NV (NRS 133.050); batch-04: AR (§28-25-106), MS (§§91-7-7/-9), WV (§41-5-15, not usable in a contest); batch-05: RI (§33-7-26); renders a witnesses-only placeholder, never the combined core form. No "both" value: states with one-step and two-step forms are recorded as one value with both cites. `null` → UPC § 2-504 model form from the core, marked TODO |
| `selfProvingAffidavit.statutoryText` | `string \| null` | Body text; token `{{TESTATOR}}`. Requires a `type` and ≥1 cite |
| `selfProvingAffidavit.formLabel` | `string \| null` | Line above the form |
| `selfProvingAffidavit.venueCaption` | string[] | Caption lines; venue is the actual notarization place, never the domicile |
| `selfProvingAffidavit.venueNote` | `string \| null` | |
| `selfProvingAffidavit.juratText` | `string \| null` | Token `{{TESTATOR}}` |
| `selfProvingAffidavit.officerLines` | string[] | Officer signature block lines, rendered verbatim; the first line must be the officer signature line (validator: a blank of 10+ underscores). VA: the § 64.2-452 block, then the § 47.1-16(C) notary lines |
| `selfProvingAffidavit.witnessSlotsOnForm` | `integer \| null` | Drives the "form shows N witnesses" caveat |
| `selfProvingAffidavit.officerRequired` | `boolean \| 'either' \| null` | **Added 2026-10-08.** `false` = no notary/officer (IN self-proving clause, IC 29-1-5-3.1): renders a no-officer clause placeholder (testator + witness lines, no jurat), never the notarized core form; validator rejects jurat/officer lines with `false`. **`'either'` (added with batch-03)** = the statute allows a sworn form before an officer OR a declaration under penalty of perjury with no officer — NV (NRS 133.050(2)/(3)), OK (84 O.S. §55(5)(a)/(b)): renders both options (Option A officer / Option B declaration), the officer line marked "Option A only", never the core model form; statutory wording stays a TODO until loaded; validator requires an affidavit type with `'either'`. `true` = VA and most batch states. `null` = not loaded, or unresolved: MS (Miss. Code §91-7-7 names no officer, §91-7-9 requires one) is `null` with a `selfProvingAffidavit.officerRequired: unknown` todo, and the witness-affidavit placeholder then drops the officer wording and marks the officer line "only if required" |
| `selfProvingAffidavit.cites`, `.notes` | | |
| `selfProvingAffidavit.detectorCheck?` | `{ citePattern, substancePattern, title, detail }` | Optional Detector rule (VA has one) |

## Holographic (`holographic`) — generated from Researchy's CSV

| Field | Type | Notes |
|-------|------|-------|
| `status` | `'valid' \| 'limited-military' \| 'not-valid'` | 27 / 2 (MD, NY) / 22 |
| `handwritingExtent` | `'material-portions' \| 'entirely' \| 'signature-only' \| 'not-applicable'` | PA = signature-only (no handwriting rule; signed at end) |
| `typedText` | `'invalidates' \| 'surplusage-tolerated' \| 'tolerated-if-material-portions-handwritten' \| 'not-applicable'` | Derived from extent; NC = surplusage-tolerated |
| `dateRule` | `'required' \| 'required-flexible' \| 'expected-with-cures' \| 'not-required-undated-risk' \| 'not-required' \| 'not-applicable'` | MI/NV/OK required (undated → block); LA required-flexible (undated → **warning**, owner ruling 2026-10-08, engine-side `DATE_BLOCK_DOWNGRADED_TO_WARN`; data unchanged); NE expected-with-cures and CA undated-risk (→ warning); `not-required` (21 valid states) → "date advisable" warning when undated (QA round 1, F2) |
| `signatureRule` | `'at-end' \| 'anywhere' \| 'handwritten-signature' \| 'not-applicable'` | PA at-end; LA anywhere (2025 Act 30) |
| `probateProof` | string | Verbatim research text |
| `outOfStateRecognition` | `{ rule, text }` | `rule` ∈ `broad-place-or-domicile`, `place-of-execution-only` (CT, NH), `domicile-only` (PA), `nonresident-testators-only` (KY, VA, WV, OK), `signed-outside-state-only` (MD), `already-probated-only` (WY), `own-law-required` (GA), `excluded` (FL), `unverified` (DC, MS) |
| `militaryConditions` | `string \| null` | NY, MD |
| `possibleMilitaryPrivilege` | `string \| null` | RI, VT (unverified; still not-valid) |
| `harmlessErrorCite` | `string \| null` | Harmless-error statute named in the signing guide's handwritten-additions sentence. Set in `HARMLESS_ERROR_CITE` in `scripts/import-holographic.mjs`; the cite must already be one of the row's cites or appear verbatim in Researchy's batch files (importer check) |
| `harmlessErrorScope` | `'document-or-addition' \| 'witnessing-only' \| 'hearing-witnessed-signature' \| 'electronic-wills-only' \| null` | Non-null exactly when `harmlessErrorCite` is. `document-or-addition` (UPC §2-503 "writing added upon a document") ⇔ amendment group `C-harmless-error` (validator); `witnessing-only` = CA §6110(c)(2); `hearing-witnessed-signature` = OH R.C. 2107.24; `electronic-wills-only` = DC §18-906 |
| `harmlessErrorAppliesFrom` | `YYYY-MM-DD \| null` | First execution date the statute covers (MN 2020-03-13) |
| `amendmentRiskGroups` | (`'A-material-portions-codicil' \| 'B-standalone-holographic-codicil' \| 'C-harmless-error' \| 'D-signature-only'`)[] | Drives the handwritten-amendment warning |
| `notes` | `{ whatCountsAsHandwritten, date, signature, changes2020to2026, verification }` | Verbatim research text |
| `cites` | `SourceCite[]` | Research cites + links |

"Valid via another state's rule" is **not** a pack status: it is an outcome the engine computes from the domicile pack's `outOfStateRecognition.rule` and the state where the will was handwritten/signed (`WillOptions.holographicSignedIn`).

Regenerate: `npm run import:holographic` (reads `docs/research/holographic-wills-50-state-2026-10-08.csv`; groupings live in `scripts/import-holographic.mjs`). A test fails if the generated file is stale.

## Other fields

| Field | Type | Notes |
|-------|------|-------|
| `electronicWills` | `{ status: 'recognized' \| 'not-recognized' \| 'enacted-not-yet-effective' \| 'unknown', note, cites, effectiveDate? }` | Recorded only; the engine does not run e-execution. **`enacted-not-yet-effective` + `effectiveDate: YYYY-MM-DD` (added 2026-10-08, batch 5)**: statute enacted, not in force yet — NY EPTL Part 6, `2027-12-12`. The validator requires `effectiveDate` with this status |
| `remoteWitnessing` | `{ status: 'allowed' \| 'allowed-with-conditions' \| 'not-allowed' \| 'unknown', note, cites, acknowledgmentForm }` | Recorded only (engine does not run remote ceremonies) |
| `remoteWitnessing.acknowledgmentForm` | `{ label, cites (non-empty), text: string \| null } \| null` | **Added 2026-10-08.** Statutory acknowledgment required for remote/electronic execution. MD: Est. & Trusts § 4-102(c)(5)(iii), text `null` + TODO. Listed in the signing guide |
| `communityProperty` | `{ regime: 'community' \| 'elective-community' \| 'separate' \| null, note, cites }` | 9 community (AZ, CA, ID, LA, NM, NV, TX, WA, WI) + 5 elective (AK, FL, KY, SD, TN); every one cites statutes (no memo "list" cite left): LA arts. 2334/2336 and NV NRS 123.220/.250 (batch-03); ID §32-906 and NM §40-3-8 incl. quasi-community property (batch-04); AK AS 34.77.030/.100 and SD SDCL 55-17-1/-3 (batch-05); FL §736.1502, KY KRS 386.620-.624, TN §35-17-103. Every other state `separate`; none `null` |
| `statutoryWillForm` | `{ exists: boolean \| null, cite }` | Exactly CA (Prob. Code §6240), ME (18-C M.R.S. §2-517, batch-05), MI (MCL 700.2519), WI (§853.55) `true`; every other state `false` (absence-based); stubs `null` |
| `scopeNotes.always` | boolean | LA = true |
| `scopeNotes.reasons` | string[] | Required when `always`. When `always` is false, the reasons are matter-dependent topics and render as a `scope-topics` notice (added 2026-10-08 for batch-01) |
| `scopeNotes.matterTriggers` | (`'multi-state-real-estate' \| 'property-abroad'`)[] | Core triggers; every pack must keep both |
| `explanations?`, `signingGuideSteps?` | | Optional overrides; stubs inherit the core text |

`witnesses.count` may be `0` (PA: no witnesses needed for validity). The drafter still recommends and defaults to the core 2 (`recommendedWitnessCount`) for probate proof / self-proving.

## Batch imports (Researchy)

`scripts/import-batch.mjs` turns `docs/research/will-state-packs/batch-NN.json` into `src/packs/data/batch-NN.generated.ts` (`npm test` fails if it is stale). Loader rules:

- `_flat` (the CSV row) is dropped.
- `holographic` is dropped if present: holographic data always comes from `holographicFor()` (the holographic CSV). The flat `holographic_status` (from `_flat`, or from `batch-NN.csv` when the JSON has none, as in batch-02) is compared with that CSV; mismatches are listed in `BATCH_NN_HOLOGRAPHIC_CONFLICTS` (empty for batch-01 to batch-05). Empty strings become `null`.
- `verified`, `lastReviewed`, `reviewedBy` are dropped; packs carry no review flags (owner, 2026-10-13).
- `todos` are kept (prefixed `Researchy batch-NN:`). The `.md` "Unverified / gaps" list is transcribed per state into `src/packs/data/batch-NN-unverified.ts` and appended to todos.
- Batch-03/04/05 "Unverified / gaps" lists are one bullet per state (not numbered); each bullet is copied verbatim and a test compares it with the `.md` (batch-04's NH bullet reads "none" and is not made an open item).
- Head's statute corrections live in `CORRECTIONS` (batch-02), `CORRECTIONS_03`, `CORRECTIONS_04` and `CORRECTIONS_05` in `src/packs/states.ts`, applied after the batch layer and built from the batch record (extend, don't silently replace).
- `scopeNotes.reasons` items split by the CSV on a comma inside parentheses are re-joined (logged in `BATCH_01_NORMALIZATIONS`).
- Merge order per state: stub → research-memo overrides → batch data → unverified list → Head corrections. Second-level objects merge key by key; arrays replace, except `todos`, which accumulate.
- VA is hand-built in `src/packs/us-va.ts` (batch-01 leaves `statutoryText` null, which must not erase the VA form); batch-01 VA notes, sources and todos are pulled in explicitly.

Field changes for Researchy (2026-10-08), batch-02 fold-in: **(1) new `selfProvingAffidavit.type` value `'witness-affidavit'`** (use it instead of `two-step` + note for witness-only affidavits: WA, TN, NY); **(2) new field `selfProvingAffidavit.officerRequired: boolean | null`** (`false` for a no-notary clause such as IN); **(3) new field `remoteWitnessing.acknowledgmentForm: { label, cites, text } | null`** (MD § 4-102(c)(5)(iii)). Nothing renamed or removed. Batch-01: no field added or renamed. Changed semantics: `todos` allowed on approved packs; `scopeNotes.reasons` shown when `always` is false; `completeness: full` used for batch states. Requests for next batches: keep each `scopeNotes.reasons` item free of top-level commas or emit JSON arrays only (the CA CSV split had to be re-joined); keep `holographic` out of the JSON as in batch-01.

Field change for Researchy (2026-10-08), batch-03 fold-in: **`selfProvingAffidavit.officerRequired` now also takes `'either'`** (`true | false | 'either' | null`). Use it where the statute allows either an officer affidavit/certificate or an unsworn declaration under penalty of perjury (NV NRS 133.050, OK 84 O.S. §55(5)); batch-03 recorded both as `null` because the value did not exist. Nothing else added, renamed or removed. Batch-03 followed every earlier request (no `_flat`, no `holographic`, no top-level commas in reasons).

Batch-04 fold-in: no field added, renamed or removed. Pack-level conventions used: HI's harmless-error statute (HRS §560:2-503) is a pack `sources` cite plus a route topic, like VA §64.2-404, because `holographic` must stay exactly `holographicFor()`; an unresolved boolean stays `null` with a field-named todo (MS `officerRequired`).

## Mapping to Head's field list (for Researchy)

| Head's field | Schema field(s) | Change? |
|--------------|-----------------|---------|
| witness count | `witnesses.count` (+ `countCite`) | same |
| witness qualifications + interested-witness rule | `witnesses.qualifications`, `witnesses.interestedWitnessRule`, `interestedWitnessCites` | split into two fields |
| notary required | `execution.notaryRequired` (+ `notaryCites`) | for the will itself, not the SPA |
| self-proving affidavit type with statutory text + cite | `selfProvingAffidavit.type`, `.statutoryText`, `.cites` | **added** `formLabel`, `venueCaption`, `venueNote`, `juratText`, `officerLines`, `witnessSlotsOnForm` so the renderer can print the form from data |
| oath requirement in attestation | `attestation.oathRequired`, `attestation.oathWording` | **added** `oathWording` |
| holographic status (valid / limited-military / not-valid) | `holographic.status` | "valid via another state's rule" is computed, **not** a status value |
| how much must be handwritten | `holographic.handwritingExtent` | **added** value `signature-only` (PA) |
| date required | `holographic.dateRule` | enum instead of boolean (6 values) |
| proof at probate | `holographic.probateProof` | free text |
| out-of-state recognition rule | `holographic.outOfStateRecognition.{rule,text}` | enum + text |
| — | `holographic.typedText`, `signatureRule`, `militaryConditions`, `possibleMilitaryPrivilege`, `amendmentRiskGroups` | **added** (needed for the owner's checks) |
| e-will rules | `electronicWills` | status enum + note |
| remote-witnessing rules | `remoteWitnessing` | status enum + note |
| community property | `communityProperty.regime` | adds `elective-community` |
| statutory form | `statutoryWillForm` | |
| scope notice (LA, multi-state real estate, property abroad; warning only, 2026-10-13) | `scopeNotes.always/reasons` (state) + `matterTriggers` (matter facts) | split: LA is a pack flag; the other two are matter triggers applied in every state |
| source cites | `sources` + per-field `cites` | per-field cites added |
| — | `completeness`, `todos`, `execution.cite`, `execution.attestationRequiredByStatute`, `explanations`, `signingGuideSteps` | **added** |

Field changes for Researchy (2026-10-08), batch-05 fold-in: **(1) new `electronicWills.status` value `'enacted-not-yet-effective'` plus `electronicWills.effectiveDate: 'YYYY-MM-DD' | null`** (required with that status; use it for NY EPTL Part 6, eff. 2027-12-12, instead of `not-recognized` + note); **(2) new optional `SourceCite.primary: boolean`** (`true` when the cite was confirmed on the official code text; UT, ND and DC e-will cites are marked); **(3) holographic records may carry `corrections: string[]`** — repo-side changes over the verbatim holographic CSV (`REPO_CORRECTIONS` in `scripts/import-holographic.mjs`): WY out-of-state rule → `broad-place-or-domicile` + §2-6-116; HI §560:2-503 cite + amendment group `C-harmless-error`; OK §54 link → official OSCN. The CSV copy stays byte-identical to Researchy's file, so Researchy may want to apply these three to the CSV. Nothing renamed or removed. Display: open items go through `todoDisplayText()`, which shows "null"/"undefined" as "not yet confirmed" (the data stays verbatim). Batch-05 followed every earlier request (no `_flat`, no `holographic`); its JSON carries `verified`/`lastReviewed`/`reviewedBy`, which the loader drops as before.

Field change for Researchy (2026-10-08), QA round 3: **new holographic field `harmlessErrorCite: string | null`** (repo-side, `HARMLESS_ERROR_CITE` in `scripts/import-holographic.mjs`: HI HRS §560:2-503, NJ N.J.S.A. 3B:3-3, OR ORS 112.238, VA Va. Code §64.2-404, each taken from the row's own cites). The CSV is unchanged; Researchy may want a `harmless_error_cite` column so the importer can read it. Nothing renamed or removed. Build: a generic "not loaded" open item is no longer added for a field that already has a specific open item (VT).

Field change for Researchy (2026-10-08), PR #1 follow-ups: **new holographic fields `harmlessErrorScope` and `harmlessErrorAppliesFrom`**; `harmlessErrorCite` now also set for MI, MN, MT, SD, UT (group C added, recorded in `corrections`) and CA (`witnessing-only`), each taken from Researchy's batch files and checked against the official code text on 2026-10-08. A `harmless_error_cite` / `harmless_error_scope` column in the holographic CSV would let the importer read these directly. Display: `citeDisplayText()` hides provenance tags such as "(Justia 2025 reproduction)" in cite strings; the data is unchanged — moving provenance into `SourceCite.source` in the batch JSON would be cleaner. Nothing renamed or removed.

Field change for Researchy (2026-10-08), polish follow-up: **two new `harmlessErrorScope` values** — `hearing-witnessed-signature` (OH R.C. 2107.24) and `electronic-wills-only` (DC D.C. Code §18-906), both taken from Researchy's batch files (batch-01 OH route flag; batch-05 DC) and checked on the official code pages on 2026-10-08; neither puts the state in amendment group C. `selfProvingAffidavit.officerLines` now renders verbatim with no generic signature line in front (only VA uses it). Repo-side wording for the NV, MD, MO, WI and IL remote-witnessing notes (`REMOTE_NOTE_PLAIN` in `src/packs/states.ts`, DATA-CONFLICTS rows 74–76); Researchy may want to carry the plain wording in the batch JSON. Nothing renamed or removed.
