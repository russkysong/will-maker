# Will signing-guide steps — batch 01 (CA, TX, FL, NY, PA, IL, GA, NC, MI)

Researchy, 2026-10-11 (KST). This is draft data for the owner's approval. Live web only. The repo was treated as read-only, and `/workspace/codeberg/will-maker` was not touched.

## Shape matched

- **Where the OH and DC guides live:** they are **not on `main`**. `origin/main` @ `b57c692e6abda385325d1e1c88ee2bb46765410a` has only the VA guide (`src/packs/us-va.ts` `signingGuideSteps`, 9 steps) and the core steps. The OH and DC guides are on **`origin/fix/leftovers-2026-10-08` @ `5e95b68d4294f5ee550cf3787314220f9e8f532e`** (2026-10-08 16:47 KST; QA F6 on top of 90ee12d), in `src/packs/states.ts` `const SIGNING_STEPS: Partial<Record<StateCode, string[]>>`, wired into `pack.signingGuideSteps`. I matched that shape.
- **`batch-01.json` format:** `{ "CA": [7 strings], ... }`, the same object shape as `SIGNING_STEPS`.
- **Step structure (7 steps, as in OH and DC):** (1) packet and print; (2) who gathers, plus the interested-witness trap; (3) the shared `ASK_ALOUD` text, copied verbatim; (4) testator signs; (5) witnesses sign; (6) self-proving affidavit, or its absence; (7) contemporaneous memo plus remote/electronic signing.
- **Cite format:** like DC, the first cite is in full (e.g. `(Fla. Stat. § 732.502(1)(b))`) and later cites are short (`(§ 732.504)`). Michigan repeats `MCL 700.xxxx` the way Ohio repeats `R.C.`. Illinois uses `5/4-3`, as the pack does. Non-statutory steps are labelled `(practice)` or `(practice; …)`. Where nothing authorizes remote signing, the step says so with `(practice; no authorizing statute found)`.

## Tests (throwaway `/tmp` copy of 5e95b68; removed afterwards)

- **Baseline:** 68/68 state-pack checks pass.
- **With batch 1 loaded into `SIGNING_STEPS`:** 67/68 pass. The one failure, **Leftovers 1**, asserts that CA and IL have `signingGuideSteps === undefined` and use the core no-SPA steps. Giving CA and IL their own guides breaks that pin as intended, so the check needs updating when these guides are folded in.
- **Related check now passing:** QA F6 requires the CA/IL no-affidavit step to carry the pack's SPA cite (`Cal. Prob. Code § 8220`, `755 ILCS 5/6-4(b) (attestation-clause proof)`). It passes after I put those exact cites into step 6.
- **Extra check (`g.mjs`):** run for all 9 states, it found:
  - 7 steps per state;
  - every step has a statute cite or a `(practice)` label;
  - every cited section is one I fetched for this batch (the only hits were years, 2020/2021/2027);
  - `validateStatePack` passes;
  - the rendered signing guide shows the steps and no `steps not loaded (TODO)` marker.

## Per-state summary and steps

### California (CA) — 7 steps

2 witnesses present at the same time; **no affidavit and no notary**. The signed attestation clause serves as proof (§ 8220(b)). A gift to a witness triggers an undue-influence presumption, capped at the intestate share (§ 6112). No remote signing. Harmless-error backstop (§ 6110(c)(2)).

1. Print the will as one packet; fasten the pages and fill the page-count blank on the signature page (practice). California has no notarized self-proving affidavit, so there is no affidavit to print and no notary is needed.
2. Gather the testator and at least two witnesses in a closed room until the ceremony ends; both witnesses must be present at the same time (Cal. Prob. Code § 6110(c)(1)). Any person generally competent to be a witness may act (§ 6112(a)). Prefer two disinterested witnesses: a gift to a subscribing witness creates a presumption of duress, menace, fraud or undue influence unless at least two other subscribing witnesses are disinterested, and if the presumption is not rebutted the witness takes no more than their intestate share (§ 6112(c)-(d)).
3. Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).
4. The testator signs the will, or another person signs the testator’s name in the testator’s presence and by the testator’s direction (§ 6110(b)). Sign at the end and, for a multipage will, sign or initial each page while the witnesses can see (practice).
5. Both witnesses, present at the same time, see the testator sign or hear the testator acknowledge the signature or the will, understand that the document is the testator’s will, and sign it (§ 6110(c)(1)). One witness reads the attestation clause, and the witnesses also sign in each other’s presence and add their addresses (practice).
6. No self-proving affidavit: skip that step. Unless there is a contest, an affidavit in the original will that includes or incorporates the attestation clause is evidence of execution at probate (Cal. Prob. Code § 8220(b)), so keep the attestation clause signed by both witnesses in the original will and keep each witness’s name and current address with the file (practice).
7. File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available; sign on paper with both witnesses physically present (practice; no authorizing statute found). If a formality is missed, a court may still treat the will as properly witnessed on clear and convincing evidence of intent (§ 6110(c)(2)), but re-sign rather than rely on it (practice).

Sources: leginfo.legislature.ca.gov Prob. Code §§ 6110, 6112, 8220 (read 2026-10-11 in the box browser).

### Texas (TX) — 7 steps

2+ credible witnesses, 14 or older, signing in their own handwriting in the testator's presence. Two-step § 251.104 affidavit before an officer with seal, at signing or later; one-step § 251.1045 alternative. Witness-devisee gift voided only if the will can't otherwise be proved (§ 254.002). No remote signing.

1. Print the will and the self-proving affidavit as one packet; fasten the pages and fill the page-count blank on the signature page (practice).
2. Gather the testator, at least two credible witnesses who are 14 or older (Tex. Est. Code § 251.051(3)) and an officer authorized to administer oaths, such as a notary, for the self-proving affidavit (§ 251.104(b)) in a closed room until the ceremony ends. Prefer disinterested witnesses: if a subscribing witness is also a devisee and the will cannot otherwise be established, the gift is void except up to the witness’s intestate share, unless a disinterested and credible person corroborates the witness’s testimony (§ 254.002).
3. Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).
4. The testator signs the will, or another person signs for the testator in the testator’s presence and under the testator’s direction (§ 251.051(2)). Sign at the end and, for a multipage will, sign or initial each page while the witnesses can see (practice).
5. Each witness subscribes the will in the witness’s own handwriting in the testator’s presence (§ 251.051(3)). One witness reads the attestation clause, and the witnesses also sign in each other’s presence and add their addresses (practice).
6. Self-proving affidavit, after the will signatures (two-step): the testator and the witnesses swear before the officer and sign the § 251.104(e) affidavit; the officer affixes the official seal and the affidavit is attached or annexed to the will (§ 251.104(b)-(c)). It may be done at signing or later while the testator and witnesses are alive (§ 251.103). One-step alternative: put the § 251.1045 wording in the will and sign it with the witnesses and the officer all present at the same time (§ 251.1045).
7. File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available; witnesses sign in their own handwriting in the testator’s presence (§ 251.051(3)) (practice; no authorizing statute found).

Sources: statutes.capitol.texas.gov Est. Code ch. 251 (§§ 251.051, .103, .104, .1045) and ch. 254 (§ 254.002), batch-1 fetch.

### Florida (FL) — 7 steps

Sign at the end; 2 witnesses who sign in the presence of the testator **and each other**. § 732.503 self-proof (officer marks physical presence or online notarization), at signing or later. Interested witness OK. **Remote witnessing only through a Florida online notary** (§§ 732.522, 117.285): screening questions, no remote witnessing for vulnerable adults, witnesses in the U.S.

1. Print the will and the self-proof certificate as one packet; fasten the pages and fill the page-count blank on the signature page (practice).
2. Gather the testator, at least two attesting witnesses (Fla. Stat. § 732.502(1)(b)) and a notary or other officer authorized to administer oaths for the self-proof (§ 732.503(1)) in a closed room until the ceremony ends. Any person competent to be a witness may act, and a will is not invalid because an interested witness signs it (§ 732.504); still prefer disinterested witnesses (practice).
3. Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).
4. The testator signs at the end of the will, or another person subscribes the testator’s name at the end in the testator’s presence and by the testator’s direction (§ 732.502(1)(a)). The signing, or the testator’s acknowledgment of an earlier signature, must take place in the presence of both witnesses (§ 732.502(1)(b)). For a multipage will, also initial each page (practice).
5. The witnesses sign the will in the presence of the testator and in the presence of each other (§ 732.502(1)(c)). One witness reads the attestation clause, and the witnesses add their addresses (practice).
6. Self-proof: the testator acknowledges the will and the witnesses swear before the officer, whose certificate is attached to or follows the will; this may be done at signing or at any later date (§ 732.503(1)). On the certificate the officer marks “physical presence” or “online notarization” for the testator and for each witness (§ 732.503(1)).
7. File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing only through a Florida online notary: witnesses may appear by audio-video only when supervised by a notary under § 117.285 in an online notarization session (§ 732.522(2)). If fewer than two witnesses are physically present, the testator first answers the screening questions, and any “yes” answer means only physically present witnesses can validly witness; remote witnessing is never effective for a vulnerable adult (§ 117.285(5)(a)-(b), (g)). Each remote witness confirms being in the United States (§ 117.285(4)).

Sources: flsenate.gov 2025 Fla. Stat. §§ 732.502, 732.503, 732.504, 732.522, 117.285 (read 2026-10-11).

### New York (NY) — 7 steps

Sign at the end and **declare the will** to each witness; 2 witnesses sign with addresses within 30 days. A gift to a witness is void unless 2 other witnesses take nothing; the witness keeps up to the intestate share (§ 3-3.2). **Witness-only affidavit** (SCPA § 1406). E-wills not effective until 2027-12-12.

1. Print the will and the witnesses’ affidavit as one packet; fasten the pages and fill the page-count blank on the signature page (practice).
2. Gather the testator, at least two attesting witnesses (N.Y. EPTL § 3-2.1(a)(4)) and a notary or other officer authorized to administer oaths for the witnesses’ affidavit (N.Y. SCPA § 1406(1)) in a closed room until the ceremony ends (practice). Use witnesses who take nothing under the will: a gift to an attesting witness is void unless at least two other attesting witnesses take nothing under it, and a witness whose gift is void keeps only up to their intestate share (EPTL § 3-3.2(a)).
3. Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).
4. The testator signs at the end of the will, or another person signs the testator’s name in the testator’s presence and by the testator’s direction; that person also signs their own name and address and does not count as a witness (§ 3-2.1(a)(1), (a)(1)(C)). The testator signs in each witness’s presence or acknowledges the signature to each (§ 3-2.1(a)(2)) and declares to each witness that the document is the testator’s will (§ 3-2.1(a)(3)). Nothing but the attestation clause should follow the signature (§ 3-2.1(a)(1)(B)).
5. At the testator’s request, the witnesses sign their names and add their residence addresses at the end of the will, both within one 30-day period (§ 3-2.1(a)(4)). Have both sign at the same sitting in each other’s presence (practice).
6. Witness affidavit only (no testator acknowledgment): at the testator’s request the attesting witnesses swear before an officer authorized to administer oaths to the facts of execution and the testator’s competence, and the court accepts the affidavit as testimony unless a party objects or the court requires the witnesses (SCPA § 1406(1)). Sign it right after the will (practice).
7. File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available yet. New York electronic wills (EPTL Part 6, § 3-6.6) take effect December 12, 2027 under the official “NB” note; until then sign on paper with the witnesses physically present (§ 3-2.1).

Sources: nysenate.gov EPTL §§ 3-2.1, 3-3.2, 3-6.6; SCPA § 1406 (read 2026-10-11).

### Pennsylvania (PA) — 7 steps

**No witnesses needed for validity** if signed at the end (§ 2502), but **2 competent witnesses are needed at probate** (§ 3132), so always use 2. Witnesses are required if signing by mark or by another. Two-step § 3132.1 acknowledgment plus affidavits before an officer or attorney; the form prints "19____". No remote signing.

1. Print the will with the acknowledgment and witness affidavit as one packet; fasten the pages and fill the page-count blank on the signature page (practice).
2. Gather the testator, two adult witnesses and an officer authorized to administer oaths (20 Pa.C.S. § 3132.1(b)) in a closed room until the ceremony ends. A will the testator signs at the end needs no witnesses to be valid (§ 2502), but every will must be proved at probate by two competent witnesses (§ 3132), so always have two witnesses sign (practice). Witnesses are required for validity if the testator signs by mark or someone signs for the testator (§ 2502(2)-(3)).
3. Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).
4. The testator signs at the end of the will (§ 2502). If the testator cannot sign, the testator makes a mark in the presence of two witnesses who sign in the testator’s presence (§ 2502(2)), or another person signs at the testator’s express direction and the testator declares the document to be the will in the presence of two witnesses who sign in the testator’s presence (§ 2502(3)).
5. The witnesses sign the will in the sight and hearing of the testator and in each other’s presence, and add their addresses (practice; the § 3132.1 affidavit recites that each witness signed in the hearing and sight of the testator).
6. Self-proving (two-step): at signing or any later date, the testator acknowledges the will and the witnesses make affidavits before an officer authorized to administer oaths (or an attorney, certified to such an officer), evidenced by the officer’s certificate under official seal attached to the will; a separate affidavit may be used for a witness who is not present for the testator’s acknowledgment (§ 3132.1(b)). The statutory form prints “19____”: write the full year (practice). The affidavit is not accepted for a will signed by mark or by another (§ 3132.1(a)).
7. File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available; sign on paper with the witnesses physically present (practice; no authorizing statute found).

Sources: palegis.us 20 Pa.C.S. §§ 2502, 3132, 3132.1 (official PDFs).

### Illinois (IL) — 7 steps

2+ credible witnesses in the testator's presence. A gift to a witness or witness's spouse is void unless there are enough other witnesses (intestate-share saver, § 4-6). **No notarized affidavit**: the attestation clause stating the 3 facts proves the will (§ 6-4). **Remote and electronic signing available** (755 ILCS 6): the will must name Illinois as place of execution, witnesses must be in the U.S., separate pages attached within 10 business days.

1. Print the will as one packet; fasten the pages and fill the page-count blank on the signature page (practice). Illinois has no notarized self-proving affidavit, so there is no affidavit to print and no notary is needed.
2. Gather the testator and at least two credible witnesses (755 ILCS 5/4-3(a)) in a closed room until the ceremony ends. Use witnesses who take nothing under the will: a gift to a witness or the witness’s spouse is void unless the will is attested by enough other witnesses, except up to the witness’s intestate share (5/4-6(a)).
3. Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).
4. The testator signs the will, or another person signs in the testator’s presence and by the testator’s direction (5/4-3(a)). Sign at the end and, for a multipage will, sign or initial each page while the witnesses can see (practice).
5. The witnesses attest the will in the testator’s presence (5/4-3(a)). Use an attestation clause in which each witness states that the witness saw the testator sign (or the testator acknowledged the will to the witness), attested in the testator’s presence, and believed the testator to be of sound mind and memory (5/6-4(a)-(b)). The witnesses also sign in each other’s presence and add their addresses (practice).
6. No self-proving affidavit: skip the notary step. A signed attestation clause, or a witness affidavit signed at or after attestation and attached to the will, proves execution at probate: see 755 ILCS 5/6-4(b) (attestation-clause proof). Keep each witness’s name and current address with the file (practice).
7. File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing is available under 755 ILCS 6: an electronic will is signed by the testator and by two credible witnesses who sign electronically in the testator’s presence after seeing the signing or acknowledgment (6/5-5). For audio-video attestation the will must name Illinois as its place of execution, the witnesses must be in the United States and determine the testator’s identity, and separately signed witness pages must be attached within 10 business days (6/15-10). Someone signing for the testator cannot be a witness, a beneficiary, or a beneficiary’s spouse or child (6/5-5(b), 6/15-10(c)).

Sources: ilga.gov 755 ILCS 5/4-3, 5/4-6, 5/6-4; 755 ILCS 6/5-5, 6/15-5, 6/15-10 (read 2026-10-11).

### Georgia (GA) — 7 steps

2 witnesses, 14 or older, sign in the testator's presence (by mark is OK; no proxy for a witness). A gift to a witness is void unless 2 other non-beneficiary witnesses sign. § 53-4-24 notary affidavit at signing or later. § 53-4-20(d) covers only the 2020 executive-order wills. No remote signing.

1. Print the will and the self-proving affidavit as one packet; fasten the pages and fill the page-count blank on the signature page (practice).
2. Gather the testator, at least two competent witnesses who are 14 or older (O.C.G.A. §§ 53-4-20(b), 53-4-22(a)) and a notary public for the self-proving affidavit (§ 53-4-24(a)) in one room where the testator can see the witnesses sign (practice). Use witnesses who take nothing under the will: a gift to a subscribing witness is void unless at least two other subscribing witnesses are not beneficiaries (§ 53-4-23(a)); a beneficiary’s spouse may witness (§ 53-4-23(b)). Use a notary who is not also a witness (practice).
3. Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).
4. The testator signs, or another person signs in the testator’s presence and at the testator’s express direction; the testator may sign by mark (§ 53-4-20(a)). Sign at the end and, for a multipage will, sign or initial each page while the witnesses can see (practice).
5. The witnesses attest and subscribe the will in the testator’s presence; a witness may sign by mark, but no one may sign a witness’s name for them (§ 53-4-20(b)). One witness reads the attestation clause, and the witnesses also sign in each other’s presence and add their addresses (practice).
6. Self-proving affidavit, after the will signatures (two-step): the testator and the witnesses swear before the notary, whose certificate with official seal is attached to the will in the § 53-4-24(b) form; it may be done at signing or later while the testator and witnesses are alive (§ 53-4-24(a)-(b)).
7. File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available. Section 53-4-20(d) only saves wills signed under the Governor’s 2020 Executive Order 04.09.20.01; sign on paper with the witnesses physically present (practice; no authorizing statute found).

Sources: law.justia.com 2025 O.C.G.A. §§ 53-4-20, 53-4-22, 53-4-23, 53-4-24 (secondary).

### North Carolina (NC) — 7 steps

2 witnesses sign in the testator's presence but **need not sign in each other's presence**; acknowledgment may be made to each separately. An interested witness and spouse take nothing unless 2 other disinterested witnesses sign (§ 31-10). One-step § 31-11.6(a) or later § 31-11.6(b). Electronic storage only (§ 31-73).

1. Print the will and the self-proving form as one packet; fasten the pages and fill the page-count blank on the signature page (practice).
2. Gather the testator, at least two competent witnesses (N.C. Gen. Stat. § 31-3.3(a)) and an officer authorized to administer oaths, such as a notary, for self-proving (§ 31-11.6) in a closed room until the ceremony ends. Use disinterested witnesses: unless at least two other witnesses are disinterested, an interested witness and the witness’s spouse take nothing under the will (§ 31-10(a)).
3. Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).
4. The testator signs, or someone else signs the testator’s name in the testator’s presence and at the testator’s direction (§ 31-3.3(b)). The testator shows the witnesses it is the testator’s will by signing in their presence or acknowledging an earlier signature, which may be done to each witness separately (§ 31-3.3(c)). Sign at the end and initial each page (practice).
5. The witnesses sign the will in the testator’s presence; they need not sign in each other’s presence (§ 31-3.3(d)). For the one-step form, have everyone sign together and add addresses (practice; the § 31-11.6(a) form recites that each witness signs in the presence and hearing of the testator).
6. Self-proving: one-step, signing the § 31-11.6(a) form at execution before the officer, or later, with the § 31-11.6(b) officer’s certificate attached to the will; either way under the officer’s official seal (§ 31-11.6(a)-(b)).
7. File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available for signing; sign on paper with the witnesses physically present (practice; no authorizing statute found). A signed paper will may later be stored as an electronic record and an attorney may certify a paper copy (§ 31-73), but that is storage, not signing.

Sources: ncleg.gov G.S. §§ 31-3.3, 31-10, 31-11.6, 31-73 (batch-1 fetch).

### Michigan (MI) — 7 steps

2 witnesses, each signing within a reasonable time; interested witness OK (§ 700.2505). One-step § 700.2504(1) or later § 700.2504(2). The remote rule (§ 700.1202) expired 2021-07-01.

1. Print the will and the self-proving form as one packet; fasten the pages and fill the page-count blank on the signature page (practice).
2. Gather the testator, at least two witnesses (MCL 700.2502(1)(c)) and an officer authorized to administer oaths, such as a notary, for self-proving (MCL 700.2504) in a closed room until the ceremony ends. Any individual generally competent to be a witness may act, and an interested witness does not invalidate the will or any provision of it (MCL 700.2505); still prefer disinterested witnesses (practice).
3. Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).
4. The testator signs, or another individual signs the testator’s name in the testator’s conscious presence and by the testator’s direction (MCL 700.2502(1)(b)). Sign at the end and initial each page (practice).
5. Each witness signs within a reasonable time after seeing the testator sign or hearing the testator acknowledge the signature or the will (MCL 700.2502(1)(c)). Have both witnesses sign right away in the testator’s and each other’s presence and add their addresses (practice).
6. Self-proving: one-step, signing the MCL 700.2504(1) form at execution before the officer, or later, with the MCL 700.2504(2) certificate attached to the will; either way under the officer’s official seal (MCL 700.2504).
7. File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available. The temporary audiovisual signing and witnessing rule applied only from April 30, 2020 until July 1, 2021 (MCL 700.1202).

Sources: legislature.mi.gov MCL 700.1202, 700.2502, 700.2504, 700.2505 (batch-1 fetch).

## Unverified / gaps (exact)

- **All states:** steps 1, 3 and 7 (packet, ask-aloud questions, memo) and the "sign in each other's presence / add addresses" advice are ceremony practice, not statute. Each is labelled `(practice)`.
- **CA:** Remote/electronic "not available" is absence-based (no authorizing statute found in the Probate Code; Civ. Code §1633.3 and AB 1667 seen only in search text in batch 1). No statutory witness age (absence-based).
- **TX:** Remote/electronic "not available" is absence-based. Whether an online-notarized §251.104 or §251.1045 affidavit is acceptable not verified.
- **FL:** None for the steps. Text read on flsenate.gov (2025 Statutes); leg.state.fl.us was blocked from the box.
- **NY:** EPTL Part 6 enacting chapter not verified; the 2027-12-12 date comes from the official "NB" note only. No statutory witness age (absence-based).
- **PA:** Remote/electronic "not available" is absence-based. No interested-witness statute found (absence-based); the step only gives a practice preference. §3132.1(c) (attorney certification details) not read beyond (b).
- **IL:** ilga.gov disclaims "official" status. 755 ILCS 6 sections other than 5-5, 15-5 and 15-10 (e.g., paper copies, probate of e-wills) not read.
- **GA:** All Georgia text is from Justia 2025 (secondary); there is no free official O.C.G.A. The "testator can see the witnesses sign" practice comes from a Justia case annotation (McCormick v. Jeffers, line-of-vision test), not statute text. "Notary who is not also a witness" is practice: O.C.G.A. §45-17-8(c)(1) seen only in a Justia annotation, not read. Remote/electronic "not available" is absence-based.
- **NC:** Remote/electronic "not available" is absence-based; S.L. 2025-33 (§§31-72/73) effective date not checked.
- **MI:** Remote/electronic "not available" after 2021-07-01 is absence-based beyond §700.1202 expiry.
