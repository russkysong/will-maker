# Drafting Lab implementation plan

**Goal:** Add the approved Drafting Lab workspace: practical will-drafting exercises, worked examples and repair exercises.
**Architecture:** One original fictional general-framework matter and five lessons in a typed content module; one React component reusing existing controls/tokens. Exercise progress uses a separate versioned browser-storage key, never client matter data. Feedback teaches explicit drafting checkpoints and scenario decisions, without grading prose similarity.
**Spec:** Approved conversation: Drafting Lab, subtitle “Will drafting through practical exercises”; intake, family, executor, gifts/residue, signing lessons; draft/revise/reveal loop; general first; no new jurisdictions or disclaimer banners.
**Stack:** Existing React/TypeScript/CSS; no dependencies or model calls.

## Scope and risks

- Touch App navigation/hash routing, new lab content/component/styles, npm regression command and README.
- Keep drafting answers, review text, exports, fixtures and jurisdiction packs unchanged.
- Sources: ULC UPC and Cornell executor/residuary definitions. Examples are original and fictional. Signing lesson teaches an execution plan with unfilled jurisdiction, not invented execution facts.
- Preserve attempts across tabs/reloads; catch blocked/quota storage; validate restored fields. Corrupt saved lab work must not be silently overwritten.
- Never present a matching word or selected quiz answer as approval of a whole draft.

## Steps

- [x] Add assert-based regression for content coverage, alternative scenario choices, persisted state validation, blank attempts, separation from client storage and unsafe prose rendering; run it red.
- [x] Implement five lessons and isolated progress helpers in `src/lab/lessons.ts`; source links, original examples, annotations and scenario feedback.
- [x] Implement `src/components/DraftingLab.tsx`: worked example / draft matter / repair; section navigation, editable attempts, explicit review points, scenario response feedback, example reveal, reviewed progress and reset.
- [x] Integrate `#lab`, professional navigation name, responsive existing design and README; no workspace schema migration.
- [x] Run lab + existing tests, lint/build, inspect desktop/mobile and complete a lesson in browser; one bounded fix pass.

**Execution:** In place to retain the running preview and existing uncommitted feature work. User already authorized implementation; no deployment or automatic commit.

Verification: full npm test (35 existing audit checks plus drafting/storage/import/export/lab suites), npm run lint and npm run build pass. Browser checks: blank-attempt gate, incorrect/correct scenario feedback, reviewed state and answer restore after reload, annotated examples, repair passage, workspace navigation retention, and two-tab pause preventing stale lesson navigation from overwriting an answer. Desktop/mobile inspection completed. Fresh review found two exercise data-loss cases; both fixed and rechecked. No deployment.
