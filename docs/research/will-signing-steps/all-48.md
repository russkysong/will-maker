# Signing-guide steps: all 48 jurisdictions (batches 1-5)

`all-48.json` is one `{CODE: [7 strings]}` map with 48 keys, matching `SIGNING_STEPS` in `src/packs/states.ts` on origin/main a18cd5072e5505a93c593bec66cc831a149e2097. VA (9 steps in `us-va.ts`), OH and DC (already on main) are excluded.

## Test (/tmp copy of main with all 48 loaded, since removed)

- 67/68 repo checks passed. The only failure is Leftovers 1 (see the fold-in change below).
- Extra scan: all 51 packs × 5 surface sets × every rendered view. 0 "steps not loaded" and 0 "null". Every pack has its own steps; VA has 9 (pre-existing), and all others have 7.

## Fold-in test change (docs/state-pack-checks.mjs, Leftovers 1)

1. Replace the CA/IL/MD block (`for (const code of ['CA', 'IL', 'MD'])`, which asserts `signingGuideSteps === undefined`, the core-steps rendering, and that the "steps not loaded (TODO)" marker is kept) with the OH/DC style: 7 own steps, `guideSteps(g)` equals `p.signingGuideSteps`, no "steps not loaded", and step 6 starts "No self-proving affidavit:" and includes `spaNoneText(p)`.
2. Change `for (const code of ['TX', 'VT'])` (core affidavit/notary steps still present). TX and VT now have their own steps, so either drop the loop or assert their own affidavit steps instead (TX § 251.104/.1045; VT 14 V.S.A. § 108).
3. Optionally extend `need` with per-state cite needles and add the all-packs "no steps not loaded" scan used here.

## Index and unverified items by state

| State | Batch | Steps |
|---|---|---|
| AK | 5 | 7 |
| AL | 3 | 7 |
| AR | 4 | 7 |
| AZ | 2 | 7 |
| CA | 1 | 7 |
| CO | 2 | 7 |
| CT | 3 | 7 |
| DE | 5 | 7 |
| FL | 1 | 7 |
| GA | 1 | 7 |
| HI | 4 | 7 |
| IA | 4 | 7 |
| ID | 4 | 7 |
| IL | 1 | 7 |
| IN | 2 | 7 |
| KS | 4 | 7 |
| KY | 3 | 7 |
| LA | 3 | 7 |
| MA | 2 | 7 |
| MD | 2 | 7 |
| ME | 5 | 7 |
| MI | 1 | 7 |
| MN | 2 | 7 |
| MO | 2 | 7 |
| MS | 4 | 7 |
| MT | 5 | 7 |
| NC | 1 | 7 |
| ND | 5 | 7 |
| NE | 4 | 7 |
| NH | 4 | 7 |
| NJ | 3 | 7 |
| NM | 4 | 7 |
| NV | 3 | 7 |
| NY | 1 | 7 |
| OK | 3 | 7 |
| OR | 3 | 7 |
| PA | 1 | 7 |
| RI | 5 | 7 |
| SC | 3 | 7 |
| SD | 5 | 7 |
| TN | 2 | 7 |
| TX | 1 | 7 |
| UT | 3 | 7 |
| VT | 5 | 7 |
| WA | 2 | 7 |
| WI | 2 | 7 |
| WV | 4 | 7 |
| WY | 5 | 7 |

### AK
- The AS 13.12.505 text was not reread in this batch. "No remote option" is an absence finding.

### AL
- § 43-8-132 was read only as a search extract (subsections a-c). The official alison site was not read. Whether 2021 remote notarization can be used for § 43-8-132 was not checked. "No remote option" is an absence finding.

### AR
- The text is from Justia only. "No remote option" is an absence finding.

### AZ
- No remote witnessing for paper wills is an inference from § 14-2502 versus § 14-2518.

### CA
- Remote/electronic "not available" is absence-based (no authorizing statute found in the Probate Code; Civ. Code §1633.3 and AB 1667 seen only in search text in batch 1). No statutory witness age (absence-based).

### CO
- The texts are from a Justia 2023 reproduction; check for 2024–26 amendments. § 15-11-503(2) limits harmless error (that text was cut off). The officer self-proving of a notary-only will under § 15-11-504 was not checked.

### CT
- § 45a-285 is from Justia 2019. The 2026 Supplement was not checked. The remote-notary bar in § 3-95b(i) was seen only in a snippet, so step 7 is labelled practice/absence.

### DE
- "No remote option" is an absence finding; the § 3550 e-will exclusion is from a secondary source.

### FL
- None for the steps. Text read on flsenate.gov (2025 Statutes); leg.state.fl.us was blocked from the box.

### GA
- All Georgia text is from Justia 2025 (secondary); there is no free official O.C.G.A. The "testator can see the witnesses sign" practice comes from a Justia case annotation (McCormick v. Jeffers, line-of-vision test), not statute text. "Notary who is not also a witness" is practice: O.C.G.A. §45-17-8(c)(1) seen only in a Justia annotation, not read. Remote/electronic "not available" is absence-based.

### HI
- The official pages blocked a re-fetch (Cloudflare 403); the steps rely on the batch-4 reading of §§ 560:2-502/-504/-505 and the 2-504 form text. "No remote option" is an absence finding.

### IA
- The effective date of 2023 Acts ch. 133 (which added § 633.279(3)-(5)) was not opened. "No electronic will" is an absence finding.

### ID
- The § 15-2-1105(3) text was cut off.

### IL
- ilga.gov disclaims "official" status. 755 ILCS 6 sections other than 5-5, 15-5 and 15-10 (e.g., paper copies, probate of e-wills) not read.

### IN
- The texts are from Justia 2025 reproductions. Paper counterparts appear to use real-time technology (per the § 3.1(e) clause), but § 29-1-5-3(c) does not say "remote" expressly. The full § 29-1-21-4(c) affidavit list was cut off.

### KS
- "No remote option" is an absence finding. The 59-606 rule that an attestation clause is not needed when the certificate is signed at execution was not reread.

### KY
- The July 15, 2026 effective date of Acts ch. 134 is inferred (no emergency clause, plus the LRC/OAG 26-03 snippets). The KRS numbers for §§ 35 and 37 have not been assigned/found. KRS 423.455 was not opened.

### LA
- The text is from the enrolled Act 30 PDF (redlined); the codified Law.aspx pages for arts. 1576 and 2887 were not opened. Art. 1573 was not reread. Whether art. 1576 requires the notary and witnesses to sign in each other’s presence is not stated in the text, so step 5 is practice. "No e-testament" is an absence finding.

### MA
- The absence of a remote-witnessing statute is an absence finding (only c. 222 § 28(c) bars remote notarization of wills).

### MD
- No interested-witness statute was found (absence). Several § 4-102(c)(5)/(d) certification details are summarized, not quoted.

### ME
- "No remote option" is an absence finding; the 2021 temporary remote law (expired 2023-01-01) was seen only in a snippet. The § 2-503 seal wording was not reread.

### MI
- Remote/electronic "not available" after 2021-07-01 is absence-based beyond §700.1202 expiry.

### MN
- The absence of remote or e-will authority is an absence finding.

### MO
- § 474.550 cross-references § 486.1165 (remote online notary rules), which was not fetched.

### MS
- The text is from Justia only. "No remote option" is an absence finding.

### MT
- The § 72-2-524 form and its timing were not reread (step 6 says "at execution or later" per the batch-5 pack). "No remote option" is an absence finding.

### NC
- Remote/electronic "not available" is absence-based; S.L. 2025-33 (§§31-72/73) effective date not checked.

### ND
- "No remote witnessing" relies on the UEWA omitting "electronic presence" (an inference).

### NE
- The § 30-2329(2) form wording was not reread. "No remote option" is an absence finding.

### NH
- none

### NJ
- §§ 3B:3-4 and 3B:3-8 are from Justia; the P.L.2005 c.160 amendments were not opened. "No remote option" is an absence finding.

### NM
- The text is from Justia only; nmonesource was not checked. "No remote option" is an absence finding.

### NV
- Whether the NRS 133.088 audio-video presence rule applies to signing a paper will under 133.040 is not settled; the guide limits it to e-wills and 133.050 statements.

### NY
- EPTL Part 6 enacting chapter not verified; the 2027-12-12 date comes from the official "NB" note only. No statutory witness age (absence-based).

### OK
- The § 907 text is from OSCN doc 496845 (Act § 7). The § 907 cite mapping is by act section number.

### OR
- Whether the ORS 113.055 affidavit must be sworn before a notary is not stated (the step says "practice"). "No remote option" is an absence finding.

### PA
- Remote/electronic "not available" is absence-based. No interested-witness statute found (absence-based); the step only gives a practice preference. §3132.1(c) (attorney certification details) not read beyond (b).

### RI
- The § 33-6-1 voiding applies "so far only as concerns that person attesting"; whether two extra witnesses save the gift is not stated (the text gives no saving). "No remote option" is an absence finding.

### SC
- The officer-certificate wording is not printed in § 62-2-503(a). "No remote option" is an absence finding.

### SD
- The § 29A-2-504 two-step timing was not reread. "No remote option" is an absence finding.

### TN
- The texts are from Justia 2025 reproductions, not the official code. The absence of remote or e-will authority is an absence finding.

### TX
- Remote/electronic "not available" is absence-based. Whether an online-notarized §251.104 or §251.1045 affidavit is acceptable not verified.

### UT
- All texts are from Justia 2025; le.utah.gov failed the TLS check. § 75-2-503 (harmless error) was not cited in the steps.

### VT
- Whether the § 5(b) Emergency Rules are still in force is unknown (reported ended 2025-02-26, snippet only).

### WA
- "Electronic presence" definition and RCW 11.12.400–.491 e-will details were not reread for this guide; step 7 relies only on RCW 11.12.020/11.20.020 text.

### WI
- The § 853.03(2)(c)11 affidavit list was cut off past item i. The absence of an electronic will statute is an absence finding.

### WV
- "No remote option" is an absence finding.

### WY
- Whether the testator may sign electronically (an e-will) is not addressed by § 2-6-112(b). The § 2-6-114(a) remote wording was not reread.

