# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Solo and small-firm lawyers drafting client documents at a desk, usually on a laptop or desktop monitor, often with a client file or intake notes open beside them. Guided mode (plain-language, one question at a time) serves a secondary audience drafting for themselves. Trainees use the Drafting Lab.

## Product Purpose
Contract Drafter turns structured answers into a deterministic, print-ready legal document: Virginia, D.C. and UPC-model wills, a services agreement, mutual NDA, cloud service agreement, software license, one-way NDA and premarital agreement. It also reviews an existing document against a text checklist (Review) and produces signing steps. Success is a lawyer getting from intake to a clean, exportable draft with every missing input and execution requirement surfaced and fixed.

## Positioning
Deterministic drafting from jurisdiction packs with statute citations, live preview of the real document, and a checklist reviewer, all running locally in the browser with no account. Not a complete estate-plan product.

## Operating Context
- Matters live in browser storage; lawyers back up and move them as `.will-maker.json` project files.
- Output leaves as Print/PDF (optionally with signing guide) or Word (.docx).
- Review imports PDF, DOCX, TXT, Markdown or HTML and compares baseline vs current wording.
- Signing happens on paper with witnesses (and a notary for Virginia self-proving affidavits).

## Capabilities and Constraints
- Seven document types are peers; none is hidden behind another.
- Document renderers (`src/engine`, `src/contracts`) are the source of truth for document text; UI work must not alter generated text.
- VA self-proving language stays aligned to Va. Code § 64.2-452.
- Virginia is the pilot reference pack; no new jurisdictions until pilot evidence exists.
- Hosted AI assist is disabled; the AI instructions tab gives a BYO-model prompt.

## Brand Commitments
- Product name in the UI: **Contract Drafter**.
- No legal disclaimers, attorney-review banners, certification caveats or repetitive validity notices anywhere. Actionable validation messages, citations and missing-input errors stay.
- Never claim attorney certification or invent execution facts.

## Evidence on Hand
Synthetic fixtures only (`fixtures/`), pilot protocol in `docs/pilot/`. No customers, testimonials or usage numbers exist; do not fabricate any.

## Product Principles
1. The document is the work: what the lawyer sees is what prints.
2. Every problem is actionable and leads straight to the input that fixes it.
3. Precision over persuasion: citations and exact language, never hype.
4. Local and private by default; the lawyer owns the file.
5. Fast for experts, legible for first-timers.

## Accessibility & Inclusion
WCAG 2.1 AA; full keyboard operation of the drafting flow.
