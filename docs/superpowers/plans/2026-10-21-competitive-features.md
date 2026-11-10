# Competitive workflow features implementation plan

Goal: Apply all ten recommended capabilities from the comparison while keeping the general default, preview-first layout, and no disclaimer copy.

Architecture: Extend the existing React state, deterministic renderer and shared validator. Store matters locally with explicit save failures and portable versioned JSON. Lazy-load browser PDF/DOCX parsers and Word generation. Keep review evidence anchored to text offsets; preserve independent review jurisdiction and execution type.

1. [x] Saved matters: validated versioned imports, autosave recovery, named save/open/delete, portable JSON, explicit local clear. Reject malformed fields without replacing existing work.
2. [x] Draft options: debts, explicit mortgage treatment, personal-property recipient, funeral wishes, administration powers, custom clauses and separate nonprobate inventory. Add defaults, renderer, validation, named section IDs and tests.
3. [x] Word export: consume the same renderer output as the preview, preserve paragraph order, headings, signature lines and unresolved issues; lazy import docx. Existing print/PDF retained.
4. [x] Import/review: PDF.js text extraction with page breaks, Mammoth raw DOCX extraction, original text correction; limits and useful errors. Independent general/state and typed/holographic/unsure controls.
5. [x] Review evidence: anchored findings, source highlights, missing-clause labels, relevant drafting section links, exportable review report, accept no hidden automatic edits.
6. [x] Versions: baseline/current upload or paste, word differences, resolved/new/remaining issue summaries, all results exportable with review report.
7. [x] Navigation/summary: section jumps from compact sidebar, answer summary with edit links, reveal only relevant fields.
8. [x] Clause library: local add/edit/remove entries with source, version, framework and update date; filter and explicit insert into custom articles; portable with project.
9. [x] Verify all existing and new checks, build/lint, desktop/mobile browser operation, save/reload/restore, malformed imports, text-linked review, execution paths, DOCX export and sample PDF/DOCX import. Keep preview running.

No accounts, cloud upload, automatic recognition, new jurisdictions, legal-signature gates, vector database or new document products. No claim that competitors' legal configuration was copied or verified.

Verification evidence: `npm test`, `npm run lint`, `npm run build`; production Chromium native PDF/DOCX import and Word download; IAB recovery/library/summary/version/evidence/execution-type flows; desktop and narrow viewport inspection. Microsoft Word native pagination not inspected; no OCR. Details: `docs/COMPETITIVE-WORKFLOWS.md`.
