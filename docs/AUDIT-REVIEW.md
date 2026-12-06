# Will Maker — independent project audit

October 2, 2026 · Local snapshot · Product, drafting logic, technical boundaries, and research quality

**Recommendation: continue as a narrow Virginia attorney-review prototype. Replace “recognition-first” with “draft correctness + observed lawyer workflow” as the next milestone. Do not expand jurisdictions or present the current output as a finished estate plan.**

The useful foundation is small: React, local deterministic rendering, a real Virginia affidavit text, source links, and no database requirement. The immediate danger is confidence outrunning implementation. A polished document, a statute citation, and repeatable rules do not establish that the disposition works or that the client is in scope.

This audit recommends changes; it does not implement them. Added artifacts are this report, a runnable reproduction script, and a browser screenshot. Running the existing build regenerated its normal output/instruction copies.

## Evidence and limits

Read `docs/AUDIT-PACK.md`, README, the two referenced Cursor canvases, the application components, both packs, renderer/defaults, detector, agent instructions/API, law map, landing page, build scripts, and configuration. Traced wizard → options → renderer → preview/print; uploaded text → extraction → detector; and brief → Pages Function → AI binding.

- `npm run build`: passed, including TypeScript, Vite, and site assembly.
- `npm run lint`: completed with one unused `readFileSync` import warning in `scripts/assemble-site.mjs`.
- `node tests/audit-repro.mjs`: confirmed 17 snapshot observations, including two positive controls. These are reproductions of current behavior, **not 17 safety tests passed**.
- Browser: loaded the app and reproduced the detector’s zero-findings result on an incomplete synthetic paragraph. Screenshot below.
- No existing automated test files were found before this audit. There is no `.git` repository in this checkout; changes currently lack local Git history.
- Legal checks used current official Virginia statutes, a Virginia Supreme Court opinion, and Virginia State Bar rules. Market checks used vendors’ own documentation.
- No lawyer interviews, paid competitor document comparisons, real client documents, live Workers AI calls, deployment checks, PDF layout/printing tests, or exhaustive security scan were performed. Cloudflare dashboard protections and logging configuration were not inspected.

![Detector gives zero findings for incomplete synthetic text](audit-detector.png)

## Findings in repair order

P1 means fix before relying on this path in a lawyer pilot or public release; P2 means an important correction before broader use. The priority is product risk, not a declaration that a court would invalidate a will.

### 1. P1 — Export accepts unfinished and contradictory drafting choices

`src/App.tsx:59` calls `buildPrintDocument` directly. Neither that function nor the wizard validates readiness. Default blank options print; named residue can total 25% or 150%; an empty named-residue list emits a substantive executor-discretion instruction. Partly filled specific gifts disappear without notice (`src/engine/renderWill.ts:34`, `:54`).

**Smallest correction:** one shared options validator used by every export path. Report missing facts, malformed amounts, incomplete gifts, and unresolved residue choices. Keep preview available. Allow an explicitly marked incomplete working draft; never silently invent a distribution or discard an entered gift. Validate finite numbers and bounds, not just HTML input attributes.

### 2. P1 — “Trust” is an under-specified paragraph, not a supported trust workflow

The default minor property path is `trust`. At `src/engine/renderWill.ts:79`, the engine emits an intention to hold property until majority or a later age in an unspecified trust instrument. It does not identify that instrument or collect the operative distribution, successor, remainder, and administration decisions needed to support its advertised behavior. UTMA and conservator paths also need VA-specific review.

**Smallest correction:** mark these as requiring attorney-completed provisions until an actual narrow arrangement is reviewed and supported. Do not count “minor children + money management” as fully drafted. This is a content-completeness finding, not a conclusion that statutory trust defaults could never give this paragraph legal effect.

### 3. P1 — The no-contest nominal gift does not identify its recipient

At `src/engine/renderWill.ts:109`, selecting nominal gift gives money to an unspecified class described as any person who would otherwise lack incentive to respect the clause. There is no beneficiary field for that gift. The UI implies a deliberate $5,000 gift to a particular excluded person, but the output does not say that.

**Smallest correction:** suspend this generated provision; require an expressly identified recipient if restored. Do not make reasons for omission an automatic alternative to a deterrent gift. They serve different functions and can disclose sensitive or disputed allegations.

Virginia no-contest interpretation is exact-text dependent. *Hunter v. Hunter* addresses a trust and emphasizes strict enforcement together with strict construction; it does not validate this generated will clause. [Virginia Supreme Court, Hunter (2020)](https://www.vacourts.gov/opinions/opnscvwp/1190260.pdf).

### 4. P1 — Detector output overstates what text matching can establish

`src/detector/runDetector.ts:41` calls missing witness wording `void`; `:52` counts occurrences of the word “witness,” not witnesses, signatures, or execution events. At `:96`, a statute number alone suppresses the VA-form warning. A paragraph containing the expected keywords returns no findings despite having no signature blocks or substantive officer certificate.

Virginia expressly does not require an attestation form for a non-holographic will, and separately recognizes holographic wills with different proof requirements. Missing words in extracted text cannot establish noncompliance. [Va. Code § 64.2-403](https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-403/).

**Smallest correction:** call it a text review checklist. Return observations and verification tasks, with evidence excerpts; do not return a validity verdict. Show execution, signature authenticity, capacity, and completeness as unverified even with zero checklist hits. Adding more regexes cannot resolve the evidence limitation.

### 5. P1 — The client relationship input can assert a marriage that does not exist

`src/components/Wizard.tsx:92` says “Has spouse / partner to name.” That sets `hasSpouse`; `src/engine/renderWill.ts:198` then says the testator is married to that person.

**Smallest correction:** distinguish legal marital status from a named partner/beneficiary. Ask only the relationship distinctions the draft actually uses. A plain-language skin must not collapse legally different facts.

### 6. P1 for a public AI release — The bound AI endpoint is an unrestricted relay in this code

`functions/api/assist.ts:53` accepts a request without authentication or rate/budget controls, and CORS allows every origin. A synthetic unauthenticated request invokes a mocked AI binding. If deployed with that binding and without external protections, callers can consume your AI allowance. CORS restrictions alone would not stop direct HTTP callers.

**Smallest correction:** leave assist disabled for the initial pilot, or protect the route using actual access controls plus request/cost limits. Nothing in the current product validation requires hosted inference. This is conditional deployment risk; no claim is made about unseen dashboard rules.

### 7. P2 — Child-definition text breaks the residue sentence

`childrenPhrase` returns both a list and full definition sentences. `residueArticle` inserts it mid-sentence before “in equal shares.” With a named child, the result ends a definition with `adopted by me., in equal shares`; with no children it repeats “my children.”

**Smallest correction:** keep family definitions in the family article and use a short defined-class reference in the gift. Grammar fixes alone do not resolve how “issue,” representation, adoption, and descendants interact.

### 8. P2 — Upload failure becomes a legal checklist result

PDF/DOCX/DOC are accepted, but extraction returns an explanatory string instead of document text (`src/detector/runDetector.ts:247`). The panel immediately analyzes that error message and produces `void` findings. HTML files are read as source, so hidden comments can satisfy rules. File-read failures have no user-facing catch.

**Smallest correction:** accept text only until binary extraction exists. Treat failure as an input error and do not run detection. For HTML, extract visible text with the browser’s DOM parser without executing source. Show which text was actually analyzed. If PDF support is later demanded, separately label scanned/OCR and incomplete extraction.

### 9. P2 — Existing-will review silently uses an unrelated draft

`src/components/DetectorPanel.tsx:25` always supplies current wizard options. Opening a client-brought will after drafting a different matter can add guardian/SPA/three-witness findings from the previous draft. The detector’s text also disappears when its tab unmounts.

**Smallest correction:** standalone text review by default; explicit comparison mode only when reviewing that draft or matter. Preserve review input across tabs if this becomes a real workflow.

### 10. P2 — Print document title bypasses otherwise useful escaping

Document-body strings are generally escaped, and preview is sandboxed: both are good controls. But `src/engine/renderWill.ts:250` inserts the testator’s name unescaped into `<title>`. A name containing a closing title tag can insert executable markup into the unsandboxed print window written at `src/App.tsx:64`.

**Smallest correction:** use the existing escaping helper for the title. The current input path is manual local entry, so this is narrower than a remote stored-XSS finding; it matters when pasting untrusted content and before adding imports. The reproduction only checks emitted markup and executes no payload.

### 11. P2 — API TypeScript types are mistaken for runtime input validation

JSON `null` and a numeric `brief` throw before the AI call’s catch (`functions/api/assist.ts:62`). JSON parsing happens before size enforcement; unknown pack IDs silently become Virginia; `kind` is unconstrained. The UI also hardcodes Virginia regardless of the selected draft pack (`src/components/AgentInstructionsPanel.tsx:38`).

**Smallest correction if assist remains:** validate object shape and field types, constrain IDs/kind, reject oversized bodies before fully consuming them, and pass the active pack. Include the function in a deliberate type-check/test command: the current TypeScript configs cover `src` and `vite.config.ts`, not `functions`.

### 12. P2 — Pack boundaries and ceremony claims need correction

The audit pack says packs own statutory text. They currently hold labels/cites/explanations; affidavit text lives in `src/engine/renderWill.ts:133` and `:149`. There is no reviewed-version/date record. Domicile and pack selection are independent, and affidavit venue is populated from the domicile county/city rather than a separate ceremony fact.

The VA affidavit’s core paragraph and officer-certificate structure substantially track the published form; I did **not** find it replaced by a bare notary line. Preserve that foundation. Add provenance and a reviewed fixture. [Va. Code § 64.2-452](https://law.lis.virginia.gov/vacode/title64.2/section64.2-452/).

The “purging / interest hygiene” instruction at `src/packs/us-va.ts:31` presents a three-witness recipe without VA authority. Section 64.2-405 removes testimonial incompetence based solely on an interest. Prefer disinterested witnesses as a disclosed practice preference, but do not describe a universal statutory cure. Three-witness will output also still uses a two-witness affidavit: identify who participates rather than assuming all three are covered. [Va. Code § 64.2-405](https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-405/).

UPC core is a model baseline, not an approved state jurisdiction. Retain it only as clearly marked reference/training content until adopted state law and execution forms are reviewed. Adding a state must require more than changing a citation.

### 13. P2 — Basic work preservation is behind speculative features

All draft data lives in React state; refresh loses it. There is no save/load or versioned matter artifact, no existing automated test command, and no local Git history. PDF-only output leaves the attorney needing to edit a generated document elsewhere.

**Smallest correction:** establish source history and a versioned local JSON save/load before multi-state expansion. Do not silently retain confidential facts in localStorage on shared computers. Test whether Word editing is essential in the first sessions; if it is, promote DOCX or a usable editable export ahead of new documents. No cloud vault is justified yet.

### 14. P2 — Secondary guidance and marketing imply more coverage than exists

The spectrum canvas labels minors and disinheritance “drafted,” while the implementation above is incomplete. “Out of MVP” says complex matters are flagged, but the wizard does not ask the facts or produce those flags. “Firm-grade” has no observed user or document-validation basis.

The stale-year regex at `src/detector/runDetector.ts:189` checks 2000–2019, misses its own 2022 example, and may react to unrelated dates. Do not imply an executed will expires because it is old or suggest altering a signed instrument’s date. Distinguish draft blanks from existing executed documents.

**Smallest correction:** use precise prototype claims, distinguish generated text from reviewed support, and remove unsupported doctrinal shorthand from authoritative-looking copy. Keep practice notes separate from executable provisions and from actual ceremony records.

## Audit-pack claims: independent score

| # | Verdict | Reason |
|---|---|---|
| 1. Execution + spectrum blindness dominate online-will failure | Need evidence | Plausible risk categories; attorney anecdotes supply no comparative denominator or failure-rate ranking. |
| 2. Recognition before POA is higher leverage | Need evidence | It depends on the buyer’s actual bottleneck; correcting existing draft behavior comes first in this repository. |
| 3. Deterministic scope gate beats LLM triage | Partial | Repeatability and traceability help, but repeatably wrong rules do not reduce liability by themselves. |
| 4. Lawyer + careful client is the primary ICP | Partial | Start with a specific Virginia attorney workflow; “careful client” is a second buyer/product hypothesis. |
| 5. VA SPA + contest hygiene is a durable moat | Reject | Public statutory text is replicable, and the contest implementation has unresolved defects; defensibility is unproved. |
| 6. Detector is unique and worth investment | Need evidence | Useful surface is possible; neither uniqueness nor willingness to pay is established by different severity labels. |
| 7. BYO-AI is a feature, not a distraction | Partial | A static optional aid is inexpensive; the live API and parallel drafting path add unvalidated exposure and scope. |
| 8. Never imply a complete plan when red flags exist | Agree | Strengthen this: no traffic-light result should make a will-only product claim plan completeness. |
| 9. Fewer deep packs beat shallow 50-state coverage | Agree | For this prototype, finish and review one real jurisdiction before expanding. |
| 10. Consumer pricing is irrelevant | Reject | It influences alternatives and expectations; for lawyer sales, existing firm templates and professional tools matter more. |

### The market canvas is not evidence of a lead

Its first three self-scores are 2/3 for state-aware wills and 3/3 for SPA and contest quality. Re-score as **unvalidated, partial, and unsupported respectively** until documents are independently reviewed. Reject the “six moat features where we lead” conclusion; it is derived from unsupported inputs, and the displayed six is hardcoded rather than calculated.

Do not assign replacement numeric scores from this audit. Use “observed,” “not observed,” and “unknown,” each with an artifact/source. The audit-pack reference to “market canvas claims #1–3” is ambiguous because that canvas has no numbered claim list; the three self-scores above are the concrete interpretation used here.

The comparison omits the professional alternatives central to the lawyer-first hypothesis: the firm’s existing Word templates, WealthCounsel, and InterActive Legal. Vendors already advertise guided interviews, state provisions, editable drafting, client instructions, and broader document systems. This does not prove their quality; it disproves the assumption that professional workflow support is an empty market. [Wealth Docx Core](https://www.wealthcounsel.com/software-for-attorneys/wealth-docx-core), [InterActive Legal](https://interactivelegal.com/).

Nolo’s omission of no-contest clauses is an explicit product choice to avoid false confidence, not automatic evidence of inferiority. Its manual also describes printing required notary wording. That undermines treating “we include SPA/no-contest” as sufficient proof of superiority. [Nolo legal FAQ](https://www.willmaker.com/support/legal-faqs.html), [Nolo notarization manual](https://www.willmaker.com/legal-manual/notarizing-willmaker-documents.html).

The $0–$499 band and individual vendor prices were not independently re-priced here; do not use them as current purchase advice. Blog criticism establishes possible failure modes, not competitor document quality, prevalence, or your advantage.

## Decisions requested by the audit pack

### Q1 — Scope Gate, POA/healthcare, or Florida next?

Of those three, test a **small scope checklist**, because it can be evaluated without another statutory drafting system. But do not build the proposed recognition subsystem first. Correct the existing VA draft, and trial a one-page checklist inside the same attorney session.

Proposed primary ICP: **A Virginia estate-planning attorney or supervised staff member preparing a narrowly supported will draft for the attorney’s revision and approval.** Treat this as a hypothesis to test, not the user’s settled business decision.

No consumer completion funnel, Florida pack, or lifetime document bundle is needed to test that hypothesis. A checklist only wins if it catches useful issues without duplicating the lawyer’s intake and creating extra reconciliation work. If buyers say Word editing or POA is the bottleneck and take concrete steps to use/pay for that, reorder accordingly.

### Q5 — Hard block or warning?

Separate three outputs:

1. **Working draft:** available with explicit incomplete/out-of-scope markings and the unresolved issues attached.
2. **Final document export:** blocked for structural errors or substantive paths the engine does not support; broader planning warnings require an attorney disposition, not just a checkbox.
3. **Complete estate plan:** do not introduce this output label at all for a will-only product.

An LLC or NC cabin does not itself prohibit making a will. It may require coordinated work outside this engine. Capacity/coercion concerns require a different response from a missing POA. A click acknowledging the issue neither supplies missing provisions nor resolves legal risk. Record what remains unresolved and who will address it, without treating that record as a liability waiver.

### Q11 — Does a gaps cover sheet reduce or increase liability?

There is no support here for a general legal conclusion either way. A dated factual scope summary can improve communication and show what was discussed. It can also document a known unresolved problem while misleadingly presenting a completed plan. Liability depends on the service, representations, facts, and law—not the presence of a sheet.

Use “This draft covers X; Y was not prepared/reviewed; Z requires follow-up by [role]” tied to actual facts. Do not print “all risks identified,” “safe,” or “complete.” Keep a client scope summary separate from confidential attorney analysis. A template of scripted questions is not evidence those questions were asked; a prefilled recital is not a capacity assessment.

Virginia’s rules distinguish supplying forms/information from advising someone how to complete them using legal judgment; disclaimers or a green result do not resolve that boundary. This audit does not decide the product’s UPL status. [Virginia State Bar unauthorized-practice rules](https://vsb.org/Site/about/rules-regulations/upl-rules.aspx).

### Q16 — Put scope answers inside WillOptions?

Keep **draft choices and intake facts separate**, with a single versioned saved matter containing both when persistence is added. Unknown is an explicit answer, not false. Compute findings from facts + pack/rule version; avoid independently storing derived flags that can become stale.

Start with one short rule function and an existing UI section only after the manual test. You do not need all six proposed new files to prove value. Store recorded attorney dispositions separately from facts and recompute/invalidate them when relevant answers, choices, or rule versions change. Local timestamps are user records, not tamper-proof proof.

Scope level and detector labels should not share an enum: scope concerns applicability, while detection concerns textual evidence and actions. A common display component can wait until repetition exists. Put local legal rules with their jurisdiction; use shared rules only for genuinely shared scope questions. No plugin framework is needed.

### Q26 — Detector-only alternative

A credible competing pilot, especially if lawyers frequently receive outside wills. Test blind review of de-identified examples with lawyer annotations and measure missed material issues, false alarms, and total review time. Begin with paste/text and traceable findings. Current keyword rules cannot support a validation product or a uniqueness claim. If this workflow outperforms drafting in repeated sessions, make drafting secondary.

### Q27 — POA-first alternative

Reasonable if your selected buyers repeatedly need lifetime documents more than wills. It is not a quick reuse of the SPA pattern: authority choices, execution, acceptance, and revocation need document-specific review. Require actual workflow demand before starting. “Every estate plan should have more documents” does not establish a product’s next feature.

### Q28 — White-label firm packs

This is the strongest alternative to trial beside the current prototype: automate one firm’s approved VA template and compare editing effort. It supplies a content owner and a realistic reference document. Confirm permission to use the firm’s text and explicit maintenance responsibility. Start with one firm; avoid building tenancy, billing, marketplaces, and a pack SDK ahead of a second buyer.

### Q29 — Kill BYO-AI?

Remove the live hosted assist from the critical pilot path. Keep the instruction text only if users actually want it, labeled optional. Instructions do not bind an external model, retrieve current statutes, or lock its affidavit output. The existing engine is insulated because model responses do not automatically update options; that limited safety boundary is real.

“Your own AI” can still mean sending confidential data to a third-party provider. The app code does not persist prompts, but assist transmits them to Cloudflare; do not market that as on-device privacy. Cloudflare documents how it processes Customer Content and says it does not use it for model training without explicit consent. Actual service configuration still matters. [Workers AI data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/).

### Q30 — Partner checklist instead of invented Scope Gate?

Yes, start with an approved checklist informed by authoritative materials, subject to permission for reused wording. A citation does not supply a reuse license or partnership. Record an update date. Observe how the checklist changes a decision before converting it into deterministic code; content partnership does not itself validate the engine.

## Other audit-pack questions: decisions and unknowns

| Question | Audit response |
|---|---|
| Q2: Falsify recognition-first? | Checklist adds no useful issues beyond existing intake, increases total matter time, or buyers repeatedly choose editable drafting/review instead. Measure behavior rather than approval of the idea. |
| Q3: Lawyer-first + public landing? | Compatible if the landing accurately describes an attorney-review tool. A consumer recommendation/completion funnel is a separate product decision. |
| Q4: Malpractice theater? | Traffic lights without adequate facts; checkbox “resolution”; capacity recitals without observations; severity labels based on word counts; obsolete rules with current-looking cites. |
| Q6: Mandatory intake abandonment? | Unknown. Let lawyers review/import known facts and identify unanswered items; trial inline questions against their existing intake, without a compulsory duplicate interview. |
| Q7: Question count? | No defensible universal drop-off threshold. Trial the 12 prompts below; measure completion time, skipped facts, and what changes a decision. |
| Q8: Two question sets? | Shared factual semantics, role-specific detail and copy. Professional-only fields should not become consumer self-certification questions. |
| Q9: Tab, step zero, or print? | Start with an inline “scope to review” section plus printable summary. A separate tab risks being skipped; mandatory step zero needs evidence. |
| Q10: “Not covered” copy? | Concrete: “This draft distributes probate property. Retirement beneficiary forms and incapacity documents were not reviewed here.” State the next action and responsible person. |
| Q12: VA-specific flags? | Execution/proof, marital and omitted-family rights, anti-lapse, minors’ property, and clause enforceability. General existence-of-assets/questions can be shared; their consequences are local. |
| Q13: Nominal gift + no-contest pack-gated? | Yes, off by default, with named recipient and consequences; never a generic national tip. |
| Q14: Acknowledgment disclaimer? | None. Removed 2026-10-13 under the no-disclaimer rule; the export carries no acknowledgment or scope disclaimer. |
| Q15: Safe DIY green paths? | Not established by this audit. Green cannot authorize legal practice or ensure execution; review the public service before introducing that promise. |
| Q17: Compose severities? | Keep scope applicability, text evidence, and requested action separate; the current void/update/clarify/add/soften list mixes these concepts. |
| Q18: Global/local rule merging? | One explicit shared list plus pack-specific rules after the need exists; stable IDs and versions, no silent override system. |
| Q19: Acknowledgment persistence? | Versioned local matter export first; explicit user save and deletion controls. Avoid a cloud audit-log product before demand. |
| Q20: AI + scope gate? | AI may explain already-computed findings if retained; it must not supply unknown facts, choose the eligibility result, or silently modify locked forms. |
| Q21: Weakest competitor claims? | Our 3/3 quality scores, competitor SPA weakness, “nobody ships” a detector, and durable moat. Pricing snapshots also need dated primary links. |
| Q22: Rare bands to demote? | No prevalence data. For a narrow pilot, keep brief escalation prompts for tax/foreign/business; defer specialized engines, not the ability to notice them. |
| Q23: Missing week-one intake? | Who is the client, independent instructions, precise marital/family relationships, asset ownership and designations, prior documents/obligations, and alternate/deceased beneficiaries. Ask actual VA practitioners to validate the list. |
| Q24: Nolo’s refusal? | Reason to scrutinize and constrain our contest module, not proof that no-contest should never exist in a VA attorney workflow. |
| Q25: Attorney blogs representative? | They show possible failures. Selection bias and lack of a denominator prevent estimating typical failure rates or vendor rankings. |

## Five blind-spot bands to add to the research

1. **Client identity and independent instructions.** Who is being represented, who supplies facts, who pays, whether a beneficiary controls contact, and whether joint representation creates conflicts. A family-complexity question is not this screen.
2. **Legal relationship status and family completeness.** Spouse versus partner, separation/divorce, deceased children and their descendants, stepchildren/adoption, and agreements affecting rights. Names alone do not establish these facts. VA omitted-spouse and omitted-child provisions have specific triggers. [§ 64.2-422](https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-422/), [§ 64.2-420](https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-420/).
3. **Exact ownership and asset authority.** Joint ownership, trust-held assets, retirement/insurance/TOD designations, and restrictions or agreements. “Designations aligned” without the documents is still an assumption, not verification.
4. **Prior instruments and revocation coordination.** Existing wills/codicils, foreign wills, trusts, contractual obligations, and the scope of a new revocation clause. A default blanket revocation can defeat a coordinated plan.
5. **Death, failure, and execution contingencies.** Beneficiary predeceases leaving descendants; charity ceases; fiduciary refuses; all takers fail; signer needs directed signature, language/accessibility assistance, or execution outside the domicile. VA anti-lapse is a local rule the generic fallback text must be reviewed against. [§ 64.2-418](https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-418/).

The spectrum canvas mentions portions of these; the missing depth is fact distinctions and supported consequences, not simply more named categories.

## Correct the proposed golden tests before coding

The current 9/10 target permits a material safety miss and several expected answers are “red or amber,” so it is not a precise oracle. Ten cases are a starter set, not validation coverage. Write exact expected facts, reasons, output restrictions, and reviewed dispositions.

| Existing pattern | Correction |
|---|---|
| G1–G2: married, minors, designations unknown/aligned | G2 cannot become globally green just because designations align; the minor property arrangement and draft completeness still need support. |
| G3: blended family, everything to spouse | Surface consequences and need for review; do not claim the disposition is inherently prohibited. |
| G4: benefits-dependent child | Preserve an unresolved benefits-planning issue; do not allow a click to make an unsupported direct-gift plan ready. |
| G5–G6: business / NC cabin | Identify coordination issues; ownership alone does not establish that no will can be drafted. |
| G7: expected contest | Require review of contested facts and exact clauses; a ceremony packet does not cure drafting/capacity issues. |
| G8: refuses lifetime documents | A will-only scope remains will-only even if no red flags exist. No complete-plan label. |
| G9: proposed pour-over to absent trust | Unsupported operative choice must stay unresolved; a warning does not identify/create the missing instrument. |
| G10: bare notary | Specify whether a SPA heading/text exists: current spa-thin only runs when hasSpa is true. No SPA is not the same question as invalid will execution. |

Add adversarial controls: incomplete gifts; 0/25/150% residue and non-finite values; spouse/partner mismatch; deceased child with descendants; unsupported trust; stale matter comparison; HTML hidden text; failed PDF extraction; unsigned keyword-only text; valid execution with no attestation wording; differing execution venue; and changes after acknowledgment.

For a narrow supported path, require **zero missed launch-blocking conditions in the agreed fixture set**. Report false positives and material misses by rule and scenario. Do not advertise empirical reliability from scripted cases.

## Alternative Phase A1: a two-week decision test

**Proposed October 3–16, 2026. Success is repeat use of a reviewed VA workflow, not delivery of a recognition folder.**

| Window | Work | Evidence required |
|---|---|---|
| Days 1–3 | Establish source history; choose one reviewed template/fact pattern; repair output validation, recipient handling, relationship semantics, and detector claims; disable unsupported operative paths. | Exact supported scope and reviewer-owned reference output; reproducible checks of the boundaries. |
| Days 4–6 | Trial draft + editing, text review checklist, and manual scope sheet with three VA attorneys/staff working under attorneys. Use synthetic/de-identified cases. | Current-workflow baseline, edit burden, total time, missed material issues, and stated reasons for rejecting the output. No outreach was sent by this audit. |
| Days 7–10 | Improve the single workflow that gets concrete demand. Add local save/load or Word export first if needed to complete that workflow. | Two participants agree to a second session; one candidate task repeated with their own de-identified example. |
| Days 11–14 | Repeat the comparison and record a go/pivot/stop decision. Only automate scope rules that changed a real review decision. | Proposed go threshold: two of three request continued use, material boundary cases are caught, and observed total task time improves by about 25% without an increased material-error burden. This is a pilot decision threshold, not statistical proof. |

If recruiting three participants is infeasible, extend discovery or narrow to an identified firm sponsor; do not substitute more AI-generated questionnaires for user evidence. Before starting, confirm the scope with whoever will review the legal content.

### Minimum manual scope prompts to trial

Twelve prompts, each allowing “unknown,” with details only when needed:

1. Client/decision-maker and source of instructions; independent contact available?
2. Domicile, planned execution location, and jurisdiction mismatch?
3. Legal marital status, prior family, descendants, and relevant agreements?
4. Beneficiary/fiduciary choices, substitutes, and intentional exclusions confirmed?
5. Minors or beneficiaries needing managed property?
6. Benefits-dependent or otherwise vulnerable beneficiary?
7. Ownership and nonprobate designations reviewed or merely reported?
8. Existing wills, trusts, POA/healthcare documents, and revocation coordination?
9. Business interests, restricted assets, and multi-state/foreign property or ties?
10. Tax, long-term-care/Medicaid, or creditor planning requested?
11. Capacity, coercion, conflict, contest, or communication/accessibility concerns?
12. Requested outcome and follow-up responsibilities; does it exceed this supported will draft?

Unknown never silently becomes “no issue.” Some unknowns stop an operative choice; others simply stay documented as unverified. Local legal conclusions need local authority and reviewer ownership.

## One-page roadmap as a decision tree

```text
START: one reviewed Virginia attorney workflow
  |
  +-- Does the current draft preserve instructions and stay inside supported content?
  |     NO -> repair correctness, validation, and claims; suspend unsupported clauses
  |     YES
  |
  +-- Can three target users complete a real task with it?
  |     NO -> find the blocker: content, editing, saving, intake duplication, or trust
  |           fix one blocker and repeat; no new states
  |     YES
  |
  +-- Which workflow earns a second use?
  |     DRAFT -> approved firm template + editable export + local matter file
  |     REVIEW -> evidence-linked text checklist; add PDF only if demanded
  |     INTAKE -> automate the manual scope rules that changed decisions
  |     NONE -> revise the buyer/problem or stop expanding
  |
  +-- Do users commit to paid use or an ongoing sponsored pilot?
  |     NO -> improve/test the same task; do not infer a moat from praise
  |     YES -> narrow private deployment with a content/update owner
  |
  +-- What repeatedly prevents the next useful matter?
        WORD/SAVE -> promote export/preservation
        LIFETIME DOCS -> review one VA POA/healthcare workflow
        OTHER STATE -> add exactly one state with reviewer and fixtures
        COMPLEXITY -> refer or integrate approved external content
        NO BLOCKER -> improve reliability and distribution of the existing task
```

A public educational landing can coexist with the private pilot after its claims are corrected. Public AI access and consumer individualized drafting require their own deployment/privacy/service-boundary review. Deployment is a distribution decision after validation, not evidence of validation.

## What to keep, pause, and simplify

Keep the local renderer, React UI, native date/input controls, escaping helper, sandboxed preview, source links, and a focused Virginia pack. The two-pack lookup is already simple; no registry/factory/service layer is warranted.

Pause Florida/Texas/California/NC rollout, KR/RU shell, full estate-plan branding, hosted AI, tax/Medicaid/SNT engines, vault/accounts, and ceremonial documentation that appears to record events automatically. Prefer one reviewed template to a larger clause bank.

Complexity-only findings from the Ponytail review:

- `delete:` unused `newGiftId` in `src/engine/defaults.ts:47`; no caller exists. Replacement: nothing.
- `shrink:` gift-rendering ternary in `src/engine/renderWill.ts:58` returns the empty string on both sides; remove it and its unused callback index.
- `delete:` unused `readFileSync` import in `scripts/assemble-site.mjs:1`.
- `yagni:` postpone the six-file recognition layout until the manual pilot demonstrates distinct responsibilities.
- `shrink:` landing/app law-map text is separately maintained; when updating legal guidance, generate the landing subset from the existing source rather than editing two copies. Do not build a content management system.

Net immediately provable: approximately 4 lines and 0 dependencies removable. The dependency footprint is already modest; it is not the reason this project is at risk.

## The decision to record now

**Proposed:** “We are testing whether a reviewed Virginia will drafting/review workflow saves a specific attorney time without losing instructions or concealing unsupported decisions.”

Recognition is one possible part of that workflow. The next evidence should come from correct outputs and repeated use. A larger spectrum map, another model pass, or a new jurisdiction cannot supply that evidence.
