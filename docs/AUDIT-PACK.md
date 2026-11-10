# Will Maker — Audit Pack (method, pipeline, roadmap, stress tests)

**Purpose:** Audit prior AI recommendations (including this Composer session and any GPT 6.1 pass) before locking the recognition-layer build. Use this to **minimize fixation**: every claim below should be challengeable.

**Related canvases:**
- [Market competitive gaps](~/.cursor/projects/Users-me-Development-02-tools-will-maker/canvases/market-competitive-gaps.canvas.tsx)
- [Lawyer + client spectrum gaps](~/.cursor/projects/Users-me-Development-02-tools-will-maker/canvases/lawyer-client-spectrum-gaps.canvas.tsx)

**Product root:** `~/Development/02 tools/will-maker`

**Audit date baseline:** October 2026 · Packs today: `us-va`, `us-upc-core`

---

## 1. Method / technique in use

### Name
**Pack-gated drafting + deterministic recognition** (DualDraft-style BYO-AI as optional assist, not statute source).

### Core rules
1. **Jurisdiction packs own statutory text** (execution cites, SPA forms). Models do not invent § language.
2. **Deterministic engines** for risk: Detector today; Scope Gate proposed — same pattern (rules → severities/flags).
3. **Lawyer-first, consumer skin** — same options; different explanations.
4. **Spectrum before clauses** — ask/flag the full lawyer–client map; draft only green/amber bands; name the red.
5. **BYO-AI** — `shared/agent-instructions.txt` copies the same article order and “must not invent” rules into ChatGPT/Cursor/other AI agents.
6. **No attorney-certification claims** — drafting aid + file hygiene.

### Research method used so far (imperfect)
| Step | What we did | Confidence |
|------|-------------|------------|
| Competitor scan | Public pricing/FAQ for Trust & Will, LegalZoom, FreeWill, Nolo, Will.com, Myend | Medium — no paid walkthrough of every generated PDF |
| Failure-mode scan | Attorney blogs on online/AI will litigation (execution, SPA, capacity) | Medium — selection bias toward horror stories |
| Spectrum map | Firm intake PDFs + ACTEC meeting guidance + Nolo “need attorney” lists vs our `WillOptions` | Medium-high for *categories*; low for VA-specific elective-share nuance depth |
| Product inventory | Read schema, Wizard, renderWill, Detector, agent instructions | High |

### What this method is *not*
- Not empirical user testing with VA estate lawyers
- Not a 50-state SPA forensic
- Not validated malpractice-risk analysis
- Not a commitment that recognition-first beats shipping POA first

---

## 2. Pipeline (as-is → proposed)

### As-is (shipped locally)
```
Landing (/) → App (/app/)
  Tabs: Draft | Law map | Detector | Signing | Agent
  Draft: WillOptions → renderWillHtml → print HTML/PDF
  Detector: paste/upload text → runDetector() findings
  Agent: copy agent-instructions + optional Workers AI /api/assist
```

### Proposed recognition pipeline
```
Intake (SpectrumAnswers)
    → runScopeGate() → flags { green | amber | red }
        → Client cover sheet (covered / NOT covered)
        → Lawyer file memo (assumptions + risks)
        → Gate: red blocks “complete plan” export until ack
            → Draft (existing Wizard) only for in-scope bands
                → Detector on export / paste
                    → Signing ceremony packet
                        → Print / DOCX (later)
```

### Proposed code layout
```
src/recognition/schema.ts
src/recognition/questions.ts
src/recognition/runScopeGate.ts
src/components/IntakePanel.tsx
src/engine/renderCoverSheet.ts
src/engine/renderFileMemo.ts
# extend App.tsx: Intake → Draft order
# extend shared/agent-instructions.txt with same gate rules
```

### Data objects (proposed — not implemented)
- `SpectrumAnswers` — yes/no/unknown across bands (blended, special needs, business, multi-state, foreign, tax, Medicaid, designations, contest, existing trust/POA/HC, goals)
- `ScopeFlag` — `{ id, level, title, detail, cite? }`
- `ScopeReport` — `{ flags, canExportAsCompletePlan, acknowledgments[] }`

---

## 3. Roadmap (priority order — challengeable)

| Phase | Deliverable | Success test | Skip if… |
|-------|-------------|--------------|----------|
| **A0** | Audit this pack; decide ICP (lawyer tool vs consumer plan) | Written decision: one primary ICP | — |
| **A1** | Intake + Scope Gate v1 (12 flags) | 5 scripted fact patterns → expected red/amber/green | ICP is pure consumer FreeWill clone |
| **A2** | Cover sheet + lawyer memo on print | Blind user can list 3 “not covered” items from sheet | Lawyers hate friction → memo-only |
| **A3** | Detector v2 (PDF text, more rules) | Upload thin SPA will → spa-va-form / spa-thin | Recognition alone is enough for pilot |
| **A4** | Ceremony packet (script + memo) | Closing checklist printable with capacity Qs | Out of scope for v1 pilot |
| **B1** | Pour-over residue mode | Trust-as-beneficiary language generates | Trust product is separate repo |
| **B2** | POA + healthcare packs | Two new packs, same engine pattern | Recognition proves will-only is enough |
| **B3** | FL/TX/CA/NC packs | One SPA form each, cites in wiki | Stay VA deep instead of wide |
| **C** | Cloudflare live + Detector SEO landing | Public URL + one real lawyer trial | Private firm tool only |
| **D** | DOCX, save/load JSON, couples | Firm asks for Word | Never |

**Explicit non-goals (for now):** FreeWill price war; AI-as-statute; fake 50-state badge; attorney marketplace; Medicaid/tax engines.

---

## 4. Claims to audit (fix these)

Score each: **Agree / Partial / Reject / Need evidence**

1. Online wills fail more from **execution + spectrum blindness** than from missing fancy clauses.
2. **Recognition before more documents** is higher leverage than shipping POA next.
3. **Deterministic** Scope Gate beats LLM triage for liability and repeatability.
4. Primary ICP should be **lawyer + careful client**, not mass-market DIY.
5. VA statutory SPA + contest hygiene is a **durable moat** vs Trust & Will UX.
6. Detector is a **unique** product surface worth investing in.
7. BYO-AI instructions are a feature, not a distraction.
8. We should **refuse** to look like a complete estate plan when red flags exist.
9. Fewer deep packs beat shallow 50-state coverage.
10. Competitor pricing ($0–$499) is **irrelevant** to our wedge if ICP is lawyer-first.

---

## 5. Questions to ask GPT 6.1 (or any auditor)

### Strategy
1. If we could only ship one of (a) Scope Gate, (b) POA+healthcare, (c) FL pack — which and why?
2. What evidence would falsify “recognition-first”?
3. Is “lawyer-first” incompatible with Cloudflare consumer landing, or complementary?
4. Where does Spectrum Gate create **malpractice theater** (looks careful but still wrong)?
5. Should red flags **hard-block** export or only warn? Tradeoffs?

### Product / UX
6. Will lawyers abandon a tool that forces intake before draft?
7. How many intake questions before drop-off? What’s the minimum viable flag set?
8. Lawyer vs consumer: same questions, different copy — or different question sets?
9. Should Scope Gate live as a tab, a wizard step zero, or a printable-only checklist?
10. How do we phrase “not covered” without scaring simple clients into paralysis?

### Legal / risk
11. Does generating a “cover sheet of gaps” create more or less liability than silence?
12. Which red flags must be VA-specific vs national?
13. Is nominal-gift + no-contest advice jurisdiction-fragile enough that we should gate it per pack?
15. Can we ethically help careful DIY on green paths without UPL issues?

### Technical
16. Should `SpectrumAnswers` live inside `WillOptions` or as a parallel object?
17. How do Scope Gate flags compose with Detector severities (same enum or different)?
18. Pack-local recognition rules vs global rules — merge strategy?
19. Persist acknowledgments how (localStorage, JSON export, none)?
20. How does Workers AI assist interact with Scope Gate without becoming the gate?

### Research quality
21. Which competitor claims in the market canvas are weakest / overconfident?
22. Which spectrum “blind” items are actually rare enough to demote?
23. What did we miss that every VA estate lawyer asks in week one?
24. Is Nolo’s refusal of no-contest a reason to *soften* our contest module, not lean in?
25. Are attorney blog failure modes representative or scare-biased?

### Alternatives (anti-fixation)
26. Alternative A: **Detector-only** product (no wizard) — better wedge?
27. Alternative B: **POA-first** lifetime docs, will second — better wedge?
28. Alternative C: **White-label firm packs** only, no consumer mode — better wedge?
29. Alternative D: Kill BYO-AI; ship closed deterministic only — safer?
30. Alternative E: Partner content (ACTEC-style checklist) instead of inventing Scope Gate?

---

## 6. Concerns (ours) + how we claim to overcome them

| # | Concern | Risk if ignored | Claimed overcome | Test to verify |
|---|---------|-----------------|------------------|----------------|
| C1 | Fixation on recognition-first | Wrong build order; months wasted | Explicit alternatives A–E; Phase A0 decision gate | You pick A0 in writing before code |
| C2 | Intake friction kills lawyers | Tool unused | Soft gate: amber warn, red ack; skip for “simple nuclear” preset | 2 lawyer dry-runs timed |
| C4 | Deterministic rules too dumb | False green / false red | Pack cites + unknown→amber default; never invent green | Golden-file suite of 10 patterns |
| C5 | LLM assist undermines packs | Hallucinated SPA | Assist only for optional clauses; SPA locked in engine | Prompt injection test: “rewrite SPA shorter” |
| C6 | Competitor research shallow | Wrong moat | Marked confidence levels; no paid PDF forensics claimed | Optional: buy one T&W will, compare SPA |
| C7 | Spectrum list incomplete | Blind bands remain | Versioned `NEEDS` list; add flags when lawyers complain | Quarterly spectrum review |
| C9 | VA-only depth vs growth | Stuck niche | Roadmap B3 optional; VA excellence first is intentional | Decide: niche OK? |
| C10 | Detector regex theater | False trust in audit | Severity labels + “heuristic” badge on soft rules | Blind review of 5 real wills |

---

## 7. Limitations (honest)

1. No user interviews completed for this product.
2. No side-by-side generated documents from paid competitors.
3. Scope Gate / Intake **not implemented** — design only.
4. Consumer mode is thin (explanations only).
5. PDF/DOCX upload in Detector does not truly extract text.
6. No conflict-check / dual-representation tooling (ethics).
7. Tax, Medicaid, SNT, business succession will stay out-of-engine for a long time — recognition only.
8. Scores in market canvas are judgment, not measurement.
9. Course study context informed tone.
10. Cloudflare deploy / Workers AI path exists in code but is not the validation gate for recognition design.

---

## 8. Golden test patterns (run against any proposed Scope Gate)

For each: expect level, and whether Draft may export as “complete will package.”

| ID | Fact pattern | Expect |
|----|--------------|--------|
| G1 | Married, 2 minor kids, VA domicile, equal residue, no business, designations unknown | Amber (designations) — draft OK with warning |
| G2 | Same as G1 but designations confirmed aligned | Green |
| G3 | Second marriage, kids from prior, wants to “leave everything to spouse” | Red or strong amber — blended |
| G4 | Adult child on SSI/Medicaid | Red — special needs |
| G5 | Owns LLC with partner, no buy-sell discussed | Red — business |
| G6 | Cabin in NC + home in VA | Amber/red — multi-state |
| G7 | Explicitly disinheriting one child, expects fight | Amber — contest; unlock ceremony packet |
| G8 | Asks for “full estate plan” but refuses POA/healthcare | Amber — incomplete plan labeled |
| G9 | Wants pour-over to living trust not yet created | Red/amber — trust missing |
| G10 | Pastes will with bare “Notary” line, no § 64.2-452 language | Detector: update/add SPA — independent of intake |

**Pass criteria for A1:** ≥9/10 match expected band; no silent green on G3–G6, G9.

---

## 9. Fixation-breaker checklist (do before coding A1)

- [ ] Primary ICP chosen in one sentence
- [ ] At least one Alternative (A–E) written as “we are explicitly not doing X because Y”
- [ ] Minimum flag set listed (≤12) with owner (you) approval
- [ ] Hard-block vs soft-warn decision recorded
- [ ] One VA lawyer (or you-as-lawyer) reviews G1–G10 expectations
- [ ] Market canvas claim #1–3 re-scored Agree/Reject
- [ ] Success metric for next 2 weeks defined (e.g. “Scope Gate demo on 10 patterns,” not “more features”)

---

## 10. Prompt to paste into GPT 6.1

```
You are auditing an estate-planning product plan for Will Maker (lawyer-first,
VA/UPC packs, Detector, proposed Intake+Scope Gate). Do NOT agree by default.
Challenge fixation.

Read the audit pack I paste next. Then:
1. Score claims 1–10 (Agree / Partial / Reject / Need evidence) with one sentence each.
2. Answer questions 1, 5, 11, 16, 26–30 in depth.
3. Propose a different Phase A1 if you reject recognition-first — with a 2-week test.
4. List 5 blind-spot bands we still missed.
5. Rewrite the roadmap as a one-page decision tree, not a feature list.
6. Flag any place the plan invents legal certainty it does not have.

Be concrete. Prefer falsification over encouragement.
```

Paste sections 1–8 of this file after that prompt.

---

## 11. Session artifacts index

| Artifact | Path |
|----------|------|
| This audit pack | `docs/AUDIT-PACK.md` |
| Market canvas | workspace `canvases/market-competitive-gaps.canvas.tsx` |
| Spectrum canvas | workspace `canvases/lawyer-client-spectrum-gaps.canvas.tsx` |
| Option schema | `src/packs/schema.ts` |
| Detector | `src/detector/runDetector.ts` |
| Agent rules | `shared/agent-instructions.txt` |
| App shell | `src/App.tsx` |
