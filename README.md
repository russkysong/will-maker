# Will Maker

Lawyer-first will drafter for **Virginia** and **D.C.**, plus a general will built on the Uniform Probate Code model, a short professional services agreement, a cloud service agreement, a software license, a one-way nondisclosure agreement, and a premarital agreement. Deterministic drafting, a text checklist (Detector), and optional BYO-AI instructions. **Not** a complete estate-plan product.

Virginia is the pilot reference pack ([`docs/pilot/SUPPORTED-SCOPE-VA.md`](docs/pilot/SUPPORTED-SCOPE-VA.md)). New jurisdictions wait for pilot evidence.

| Pack | Content |
|------|---------|
| `us-va` | Virginia: attestation, Va. Code § 64.2-452 self-proving affidavit, signing steps |
| `us-dc` | D.C.: paper attestation, signing guide, 75 statute-library entries |
| `us-upc-core` | General will on UPC §§ 2-502 / 2-504 (model code, not a state's enacted text) |

## Run locally

`npm install` and `npm run dev` are the Linux and Windows install as well as the macOS one.

```bash
npm install
npm run dev          # app at http://127.0.0.1:23191/app/
npm test             # audit, drafting, storage, review/import, export, lab, precedent and D.C. checks
npm run lint
npm run build:app
```

Hosted Workers AI assist is **disabled** (`functions/api/assist.ts`). Use the Agent tab instructions with your own model if needed.

## Architecture

| Path | Role |
|------|------|
| `src/packs/schema.ts` | `JurisdictionPack` type, `PackId`, `WillOptions` |
| `src/packs/us-va.ts` | Virginia pack (pilot content) |
| `src/packs/us-dc.ts` | D.C. pack |
| `src/packs/us-upc-core.ts` | General will on the UPC model |
| `src/engine/renderWill.ts` | Pack-driven renderer (attestation, oath slot, affidavit wording, draft marker) |
| `src/contracts/` | Services agreement, mutual NDA, cloud service agreement, software license, one-way NDA, and premarital agreement |
| `src/engine/validateOptions.ts` | Missing-input and consistency checks |
| `src/detector/` | Text checklist |
| `shared/agent-instructions.txt` | BYO-AI prompt |
| `fixtures/` | Reference matters |

## Handwritten (holographic) wills

The Detector treats handwritten wills as their own execution type: for Virginia it checks that the will is wholly handwritten and signed and that two disinterested witnesses can prove it; for D.C. it flags that handwriting does not replace the two attesting witnesses required by D.C. Code § 18-103.

## Workflows

- **Draft:** Pick Virginia, D.C. or the general UPC will, or switch to the short services agreement, mutual NDA, cloud service agreement, software license, one-way NDA, or premarital agreement. Jump between question sections or use the answer summary. Will options cover debts, mortgages, personal property, funeral wishes, executor powers, and custom articles. The services agreement covers parties, services, fees, term, confidentiality, deliverable ownership, a liability cap, termination, and governing law. The cloud service agreement and software license cover the provider, the customer, the hosted service or the software the customer receives, fees, a term that ends when stated, confidentiality, a liability cap, and governing law. The one-way NDA covers the discloser, the recipient, the purpose, and a one-direction duty. The premarital agreement covers the two parties, property during the marriage, spousal support, rights at death, disclosure schedules, and governing law. The nonprobate inventory stays outside the will.
- **Project:** Autosave recovery, named matters and reusable matter templates live in this browser. Download a `.will-maker.json` project to back up or move the answers, review and clause library. Imports are validated before replacement; storage failures and conflicting tabs are visible. Browser storage is unencrypted and can be cleared by the browser, so keep project backups.
- **Export:** Print / PDF and Word use the same document renderer. Print with the signing guide using `+ Guide`.
- **Review:** Import PDF, DOCX, TXT, Markdown or HTML, correct the extracted text, then run. Will review chooses typed, holographic or unsure independently of the framework. Services review uses the services checklist and hides those will controls. Findings link to source excerpts where available; compare baseline/current wording and export reports as Markdown or JSON.
- **Library:** Save clauses with source, version and framework; search, edit, and insert a copy into a draft. Later library edits do not silently change inserted copies.
- **Drafting Lab:** Work through the fictional Rowan Ellis matter in five sections: intake, family, executor, gifts/residue and execution planning. Choose Draft a matter, Worked example or Repair a will. Write an attempt, review drafting checkpoints, answer a scenario question and reveal an annotated example. Progress and exercise notes are separate from client matters; use Download exercise notes to keep a text copy. Examples teach one approach without grading prose similarity. The lab's lessons are general drafting lessons; state-specific lessons are not included.
  The **Precedent library** adds eight official/government-hosted complete-form references, 24 original teaching variants across six topics, and six saved adaptation exercises. Complete forms open at their source; related sections, jurisdictions and versions stay visible. These references do not add drafting jurisdictions. Collection and reproduction details: [`docs/PRECEDENT-SOURCES.md`](docs/PRECEDENT-SOURCES.md).

PDF/DOCX extraction runs in the browser. Limits: 12 MB per file, 100 PDF pages, 200,000 extracted characters; DOCX archives are capped at 1,000 members and 30 MB declared expansion. Image-only scans need a pasted transcription. DOCX tracked changes and original page layout are not preserved by text extraction.

Comparison rationale and source links: [`docs/COMPETITIVE-WORKFLOWS.md`](docs/COMPETITIVE-WORKFLOWS.md).

D.C. explanations, statute-library entries and source notes: [`docs/DC-JURISDICTION.md`](docs/DC-JURISDICTION.md). D.C. execution rules and signing steps come from the D.C. state pack.

## Virginia pilot docs


| Doc / path | Purpose |
|------------|---------|
| [`docs/pilot/SUPPORTED-SCOPE-VA.md`](docs/pilot/SUPPORTED-SCOPE-VA.md) | Virginia pilot scope |
| [`docs/pilot/PROTOCOL.md`](docs/pilot/PROTOCOL.md) | Two-week usability pilot plan |
| [`docs/pilot/SESSION-WORKSHEET.md`](docs/pilot/SESSION-WORKSHEET.md) | Per-participant notes |
| [`docs/pilot/SCOPE-SHEET.md`](docs/pilot/SCOPE-SHEET.md) | Manual 12-prompt scope sheet |
| [`docs/pilot/MANUAL-PRINT-PDF-CHECKLIST.md`](docs/pilot/MANUAL-PRINT-PDF-CHECKLIST.md) | Native print/PDF before sessions |
| [`docs/pilot/ASTRA-VA-REVIEW.md`](docs/pilot/ASTRA-VA-REVIEW.md) | AI review findings and statutory sources |
| [`docs/pilot/TEXTBOOK-EXAMPLES-GAP.md`](docs/pilot/TEXTBOOK-EXAMPLES-GAP.md) | Dukeminier 8th example cites → product gaps (no casebook text) |
| [`docs/pilot/OWNER-ACTIONS.md`](docs/pilot/OWNER-ACTIONS.md) | Usability pilot preparation and recruitment steps |
| [`fixtures/va-simple-nuclear/`](fixtures/va-simple-nuclear/) | Synthetic VA reference matter; working draft |
| [`fixtures/homemade-thin/`](fixtures/homemade-thin/) | Synthetic letter-style will for Detector (p.236 pattern) |
| [`fixtures/dc-simple-family/`](fixtures/dc-simple-family/) | D.C. reference matter |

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

## License

[MIT](LICENSE). The bundled Libre Caslon Text and Public Sans fonts are under the SIL Open Font License ([`src/fonts/OFL.txt`](src/fonts/OFL.txt)).
