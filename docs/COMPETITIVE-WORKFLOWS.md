# Competitive workflows and applied changes

Research and implementation: 2026-10-21. Public product descriptions establish advertised features; inspected source establishes implementation methods. Neither establishes legal correctness or an independent product benchmark.

## What was useful

| Reference | Observed method | Application here |
| --- | --- | --- |
| [FreeWill](https://www.freewill.com/faq) | Question-driven preparation followed by a downloadable PDF | Keep a clear answer-to-document path; make saved work and review easy to revisit |
| [DoYourOwnWill](https://www.doyourownwill.com/) | Free questionnaire with editable DOCX and PDF downloads | Add Word alongside the existing print/PDF route |
| [Testate / Willful Estate](https://github.com/reese-allison/testate) | React interview, clickable sections, summary, localStorage persistence, lazy PDF generation | Section navigation, answer summary, recovery, and optional planning provisions |
| [docassemble](https://docassemble.org/docs/interviews.html) | Answers stored as variables; dependencies determine which questions are needed | Keep conditional fields and structured answers; do not replace the existing engine with a server framework |
| [docassemble documents](https://docassemble.org/docs/documents.html) | Templates assembled from interview variables into DOCX/PDF or Markdown-based output | Use one content renderer for preview and Word rather than maintaining independent clause copies |
| [lowtidebuild/contract-review](https://github.com/lowtidebuild/contract-review) | Parse documents, retrieve house clauses, compare provisions, produce review artifacts; later rounds use delta review | Correctable PDF/DOCX input, a source/version-tagged clause library, text-linked findings, baseline comparison and report exports |
| [Free Law Project tools](https://free.law/open-source-tools/) | Eyecite extracts citations; Doctor extracts/converts documents and offers OCR; X-Ray detects basic false redactions; Inception generates embeddings | Useful infrastructure references. Browser text extraction fits current needs; no service stack or embeddings added |

## Methods checked in source

Testate source inspected at tree `e3694de5826967a5b621325d160064923c17e972`: `src/hooks/useLocalStorage.js`, `src/components/steps/ReviewGenerate.jsx`, state configuration and PDF generation. Its storage hook merges saved answers into defaults and catches storage errors. Here, the portable workspace instead validates field types, enums, IDs and format version; corrupt storage is preserved, save errors are visible, and competing tabs pause autosave. The repository's broad state-support claims were not imported as verified rules.

Contract-review's [normalizer](https://github.com/lowtidebuild/contract-review/blob/main/.claude/skills/doc-parser/scripts/normalize.py) converts files into normalized text, parses DOCX XML, and treats source content as untrusted. Its [documented retrieval method](https://github.com/lowtidebuild/contract-review#retrieval-strategy) first filters structured metadata, then narrows/ranks candidates before model selection. Its [redlining implementation](https://github.com/lowtidebuild/contract-review/blob/main/.claude/skills/docx-redliner/scripts/apply-redlines.py) works with DOCX structures. We adopted the workflow ideas, with original application code: explicit framework filtering and copy insertion, deterministic finding rules, exact source offsets and visible text differences. We did not copy the contract agent, negotiation rules or its clauses. A filesystem pipeline alone does not establish whether a configured model provider receives content.

## Implemented capability map

1. Autosave recovery, named matters, reusable matter templates, save/open/delete and portable JSON.
2. Word export from the preview renderer, retaining unresolved items and signature blocks.
3. PDF/DOCX/text/Markdown/HTML imports with an editable extraction checkpoint.
4. Findings linked to exact excerpts; relevant draft-section jumps when comparing the same matter.
5. Independent typed, holographic and unsure review paths.
6. Eight section jumps and an answer summary with edit actions.
7. Baseline/current word comparison with changed/new, resolved and remaining findings.
8. Review reports exported as Markdown and JSON.
9. Local clause library carrying source, version, date and framework; explicit insertion as a copy.
10. Optional debts, mortgage treatment, personal property, funeral wishes, executor powers and custom articles; separate nonprobate inventory.

General remains the default. No new jurisdictions, recognition subsystem, cloud accounts, OCR, automated legal decisions or negotiation redlines were added. OCR and DOCX tracked-change authoring are separate future projects, not implied by text extraction or word differences.

## Verification

`npm test` runs the existing 35 audit regressions plus drafting, storage, review/import and six export checks. Real PDF and DOCX fixtures exercise the parsers; textless PDFs yield a transcription error. `npm run lint` and `npm run build` check the integrated application.

Browser checks covered clause save/insert, section focus, answer summary, recovery after reload, version review and source excerpts, typed/holographic switching, desktop/mobile layout, conflicting-tab recovery, native PDF + DOCX selection and Word download in the production build. The downloaded DOCX was checked for valid XML and expected document/issue content. Word structure and text order were checked programmatically; native Microsoft Word pagination was not inspected.

Compatible dependency security updates removed the high-severity development-tool advisory. npm still reports three moderate entries on the same `mammoth → argparse → sprintf-js` command-line dependency chain. The browser extraction bundle does not include that CLI path; no forced downgrade to an obsolete Mammoth release was applied.

## 2026 open-source comparison

Public product pages and repositories, read November 2026. This is a method comparison. It does not copy their clause text, prompts, or legal conclusions.

| Reference | What it adds beyond the October set | Decision here |
| --- | --- | --- |
| [docassemble](https://docassemble.org/) | Conditional interviews assembled into DOCX/PDF | Kept. The services agreement is another interview on the same renderer, not a docassemble server. |
| [Mike](https://github.com/open-legal-products/mike) (AGPL-3.0) | Tabular multi-document review, contract playbooks, Word add-in, tracked-change edits | Deferred. One local checklist is enough for a single short agreement. No Mike code or prompts were copied. |
| [OpenContracts](https://github.com/Open-Source-Legal/OpenContracts) (MIT) | Corpus annotation, citation graph, agent API | Deferred. Review stays a single-document checklist with text offsets. |
| [Accord Project Cicero](https://docs.accordproject.org/) (Apache-2.0) | Data-bound templates that parse and execute | Used the idea of answers driving one text. No template archive text and no execution engine. |
| [Docxodus / Python-Redlines](https://redlines.opensource.legal/) (MIT) | Native Word tracked changes from two DOCX files | Deferred. Version comparison remains a word diff in the review report. |

The applied slice is one general professional services agreement: interview, deterministic draft, checklist, library tag, and the existing print/Word path. Wills, Virginia, D.C., and the recognition subsystem are unchanged. Clause wording is original.
