# Will Maker

Lawyer-first will drafter for **all 50 U.S. states + DC**: one shared, UPC-aligned will core plus one data pack per jurisdiction. Deterministic drafting, a text checklist (Detector), and optional BYO-AI instructions. **Not** a complete estate-plan product.

> **Scope note (2026-10-08).** Earlier docs described a "Virginia attorney-review prototype" with new jurisdictions deferred. The owner never chose a Virginia-only product: Virginia was picked by a coding agent on 2026-10-02 because the source course material is Virginia-based, and two automated audits that afternoon turned "Virginia first" into "no new states" without a recorded decision by her. That lock is removed. Virginia stays as the first **full** pack and the pilot reference fixture.

## Status of state data

| Pack | Status |
|------|--------|
| Batch 1: CA, TX, FL, NY, PA, IL, OH, GA, NC, MI, VA · Batch 2: AZ, WA, MA, TN, IN, MO, MD, WI, CO, MN · Batch 3: NJ, KY, SC, AL, LA, OR, OK, CT, UT, NV · Batch 4: IA, AR, KS, MS, NM, NE, ID, WV, HI, NH · Batch 5: ME, MT, RI, DE, SD, ND, AK, DC, VT, WY (all 51 packs) | **Researched packs** (Researchy batch-01 to batch-05, 2026-10-08; VA hand-built from the pilot with batch-01 fixes; Head's statute corrections applied). **Each still has open items**: the wizard, document and signing guide show "N open research items" with the list. Statutory SPA form text is loaded only for VA. |

Each pack with open research items (`todos`) gets an amber notice listing them in the wizard, the rendered will and the signing guide.

## Run locally

```bash
npm install
npm run dev          # app at http://127.0.0.1:5173/app/
npm test             # audit, state-pack/holographic, prenup/review, drafting, storage, review/import, export, lab, precedent and D.C. checks
npm run lint
npm run build:app
```

Hosted Workers AI assist is **disabled** (`functions/api/assist.ts`). Use the Agent tab instructions with your own model if needed.

## Architecture

| Path | Role |
|------|------|
| `src/core/upcCore.ts` | Shared will core (UPC §§ 2-502 / 2-504 base): default witness count, attestation text, model self-proving form, ceremony steps, explanations |
| `src/packs/schema.ts` | `StatePack` type, `StateCode` / `PackId`, `WillOptions` |
| `src/packs/us-va.ts` | Virginia pack (pilot content + batch-01 fixes) |
| `src/packs/states.ts` | Other 49 states + DC: stub → research overrides → batch-01 data → review status |
| `src/packs/data/batch-0N.generated.ts` | Generated from `docs/research/will-state-packs/batch-0N.json` by `scripts/import-batch.mjs` (`npm run import:batch`) |
| `src/packs/data/batch-0N-unverified.ts` | Researchy's "Unverified / gaps" list from `batch-0N.md`, per state (kept as todos) |
| `src/packs/review.ts` | The owner's rulings that closed specific open items |
| `src/packs/data/holographic.generated.ts` | Generated from `docs/research/holographic-wills-50-state-2026-10-08.csv` by `scripts/import-holographic.mjs` |
| `src/packs/validatePack.ts` | Runtime schema check for every pack |
| `src/engine/renderWill.ts` | Pack-driven renderer (attestation, oath slot, affidavit wording, draft marker) |
| `src/engine/jurisdiction.ts` | Pack-driven checks: open items, scope notices, witness floor, holographic rules |
| `src/detector/` | Text checklist |
| `shared/agent-instructions.txt` | BYO-AI prompt |
| `fixtures/` | Reference matters |

Schema reference: [`docs/STATE-PACK-SCHEMA.md`](docs/STATE-PACK-SCHEMA.md). Supported scope: [`docs/SUPPORTED-SCOPE.md`](docs/SUPPORTED-SCOPE.md).

## Holographic (handwritten) wills — hard rules

- **Block** where handwritten wills are not valid; **always block in Florida**; block in **New York / Maryland** unless the military/mariner conditions are met.
- **Strong warning** when a will could be valid only through another state's recognition rule.
- **Warning** in states that recognize them, with date, typed-text, signature and probate-proof checks.
- **Warning on every draft** that handwritten additions to a typed will can become valid amendments.

## Workflows

- **Draft:** Pick the domicile state pack (all 50 states + DC). Jump between eight question sections or use the answer summary. Optional provisions cover debts, mortgages, personal property, funeral wishes, executor powers, and custom articles. The nonprobate inventory stays outside the will.
- **Project:** Autosave recovery, named matters and reusable matter templates live in this browser. Download a `.will-maker.json` project to back up or move the answers, review and clause library. Imports are validated before replacement; storage failures and conflicting tabs are visible. Browser storage is unencrypted and can be cleared by the browser, so keep project backups.
- **Export:** Print / PDF and Word use the same document renderer. Print with the signing guide using `+ Guide`.
- **Review:** Import PDF, DOCX, TXT, Markdown or HTML, correct the extracted text, then run. Choose typed, holographic or unsure independently of the framework. Findings link to source excerpts where available; compare baseline/current wording and export reports as Markdown or JSON.
- **Library:** Save clauses with source, version and framework; search, edit, and insert a copy into a draft. Later library edits do not silently change inserted copies.
- **Drafting Lab:** Work through the fictional Rowan Ellis matter in five sections: intake, family, executor, gifts/residue and execution planning. Choose Draft a matter, Worked example or Repair a will. Write an attempt, review drafting checkpoints, answer a scenario question and reveal an annotated example. Progress and exercise notes are separate from client matters; use Download exercise notes to keep a text copy. Examples teach one approach without grading prose similarity. The lab's lessons are general drafting lessons; state-specific lessons are not included.
  The **Precedent library** adds eight official/government-hosted complete-form references, 24 original teaching variants across six topics, and six saved adaptation exercises. Complete forms open at their source; related sections, jurisdictions and versions stay visible. These references do not add drafting jurisdictions. Collection and reproduction details: [`docs/PRECEDENT-SOURCES.md`](docs/PRECEDENT-SOURCES.md).

PDF/DOCX extraction runs in the browser. Limits: 12 MB per file, 100 PDF pages, 200,000 extracted characters; DOCX archives are capped at 1,000 members and 30 MB declared expansion. Image-only scans need a pasted transcription. DOCX tracked changes and original page layout are not preserved by text extraction.

Comparison rationale and source links: [`docs/COMPETITIVE-WORKFLOWS.md`](docs/COMPETITIVE-WORKFLOWS.md).

D.C. explanations, statute-library entries and source notes: [`docs/DC-JURISDICTION.md`](docs/DC-JURISDICTION.md). D.C. execution rules and signing steps come from the D.C. state pack.

## Virginia pilot docs


| Doc / path | Purpose |
|------------|---------|
| [`docs/SUPPORTED-SCOPE.md`](docs/SUPPORTED-SCOPE.md) | Product scope + VA pilot section |
| [`docs/pilot/PROTOCOL.md`](docs/pilot/PROTOCOL.md) | Two-week lawyer session plan |
| [`docs/pilot/SESSION-WORKSHEET.md`](docs/pilot/SESSION-WORKSHEET.md) | Per-participant notes |
| [`docs/pilot/SCOPE-SHEET.md`](docs/pilot/SCOPE-SHEET.md) | Manual 12-prompt scope sheet |
| [`docs/pilot/MANUAL-PRINT-PDF-CHECKLIST.md`](docs/pilot/MANUAL-PRINT-PDF-CHECKLIST.md) | Native print/PDF before sessions |
| [`docs/pilot/ASTRA-VA-REVIEW.md`](docs/pilot/ASTRA-VA-REVIEW.md) | AI review findings and statutory sources |
| [`docs/pilot/TEXTBOOK-EXAMPLES-GAP.md`](docs/pilot/TEXTBOOK-EXAMPLES-GAP.md) | Dukeminier 8th example cites → product gaps (no casebook text) |
| [`docs/pilot/OWNER-ACTIONS.md`](docs/pilot/OWNER-ACTIONS.md) | Usability pilot preparation and recruitment steps |
| [`fixtures/va-simple-nuclear/`](fixtures/va-simple-nuclear/) | Synthetic VA reference matter; working draft |
| [`fixtures/homemade-thin/`](fixtures/homemade-thin/) | Synthetic letter-style will for Detector (p.236 pattern) |

Pilot status (2026-10-03): GPT-6 Astra's AI review is complete; development and usability sessions use synthetic examples.

## Site layout (Cloudflare Pages)

| URL | Content |
|-----|---------|
| `/` | Landing |
| `/app/` | Wizard, law map, detector, signing guide, agent tab |

```bash
npm run build
npm run deploy       # only when explicitly requested
```

## Source of statutory text

Statutory text comes from pack data — never from free-form model output — and missing statutory text is left as a visible TODO rather than generated.
