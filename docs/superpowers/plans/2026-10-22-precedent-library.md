# Drafting Lab precedent library

Approved scope: complete precedents, clause comparisons and adaptation exercises with source, jurisdiction and version retained.

Implementation: link eight official complete forms at their publisher; do not republish fixed statutory forms or their required notices. Add 24 clearly labelled original teaching variants in six drafting topics, with reference locations and annotations, plus six adaptation exercises. Store exercise attempts using the existing isolated Lab storage and conflict guard; retain old saved progress. No new drafting jurisdiction packs, client-matter insertion or model calls.

- [x] Verify original links, source versions and reproduction approach; record in `docs/PRECEDENT-SOURCES.md`.
- [x] Add `src/lab/precedents.ts` content and targeted assert-based regression (red then green).
- [x] Add `src/components/PrecedentLibrary.tsx`; integrate within Drafting Lab and its existing exercise-note download; extend allowed saved-answer keys without changing legacy format.
- [x] Add compact responsive styles, README and npm test integration.
- [x] Run all tests/lint/build, check complete-form links and browser comparison/adaptation/reload flows, inspect desktop and mobile; preserve the live preview.

Review focus: factual source/version labels; no source text misrepresented as an imported quotation; no state references silently converted into generic drafting rules; old/corrupt/quota/conflicting exercise saves; attempted edits retained when moving between views; note exports include new exercises.


Verification completed 2026-10-22:
- `npm test`, `npm run lint`, `npm run build`, and `git diff --check` passed after the final code change.
- Browser: filtered Maine reference and checked its original PDF link; compared residue clauses; started and edited a named-share adaptation; revealed checkpoints; retained it through workspace switching and reload. Blank adaptations keep review disabled. Synthetic QA text was cleared afterward.
- Inspected the desktop two-column comparison and mobile single-column layout. Live preview retained at `/app/#lab`.
- Independent review found no important issues. Wisconsin source bodies could not be directly retrieved; official library locator links are provided, with the access limitation documented in `docs/PRECEDENT-SOURCES.md`.
- No additional dependencies, source PDF redistribution, model calls, client-matter insertion, or drafting jurisdiction packs.
