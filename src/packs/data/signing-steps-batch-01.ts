// Signing-guide steps batch 01 (CA, TX, FL, NY, PA, IL, GA, NC, MI), Researchy 2026-10-11. Copied verbatim from
// docs/research/will-signing-steps/batch-01.json and batch-01-unverified.json; state-pack check "Signing batch 01"
// fails if this module and those files drift apart. Do not edit the text here: change the research file.
import type { StateCode } from '../schema'

export const SIGNING_STEPS_BATCH_01_SOURCE_FILE = 'docs/research/will-signing-steps/batch-01.json'

export const SIGNING_STEPS_BATCH_01: Partial<Record<StateCode, string[]>> = {
  "CA": [
    "Print the will as one packet; fasten the pages and fill the page-count blank on the signature page (practice). California has no notarized self-proving affidavit, so there is no affidavit to print and no notary is needed.",
    "Gather the testator and at least two witnesses in a closed room until the ceremony ends; both witnesses must be present at the same time (Cal. Prob. Code § 6110(c)(1)). Any person generally competent to be a witness may act (§ 6112(a)). Prefer two disinterested witnesses: a gift to a subscribing witness creates a presumption of duress, menace, fraud or undue influence unless at least two other subscribing witnesses are disinterested, and if the presumption is not rebutted the witness takes no more than their intestate share (§ 6112(c)-(d)).",
    "Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).",
    "The testator signs the will, or another person signs the testator’s name in the testator’s presence and by the testator’s direction (§ 6110(b)). Sign at the end and, for a multipage will, sign or initial each page while the witnesses can see (practice).",
    "Both witnesses, present at the same time, see the testator sign or hear the testator acknowledge the signature or the will, understand that the document is the testator’s will, and sign it (§ 6110(c)(1)). One witness reads the attestation clause, and the witnesses also sign in each other’s presence and add their addresses (practice).",
    "No self-proving affidavit: skip that step. Unless there is a contest, an affidavit in the original will that includes or incorporates the attestation clause is evidence of execution at probate (Cal. Prob. Code § 8220(b)), so keep the attestation clause signed by both witnesses in the original will and keep each witness’s name and current address with the file (practice).",
    "File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available; sign on paper with both witnesses physically present (practice; no authorizing statute found). If the witnessing requirements are not met, the will is still treated as properly witnessed if the proponent shows by clear and convincing evidence that the testator intended it as their will when signing (§ 6110(c)(2)), but re-sign rather than rely on it (practice)."
  ],
  "TX": [
    "Print the will and the self-proving affidavit as one packet; fasten the pages and fill the page-count blank on the signature page (practice).",
    "Gather the testator, at least two credible witnesses who are 14 or older (Tex. Est. Code § 251.051(3)) and an officer authorized to administer oaths, such as a notary, for the self-proving affidavit (§ 251.104(b)) in a closed room until the ceremony ends. Prefer disinterested witnesses: if a subscribing witness is also a devisee and the will cannot otherwise be established, the gift is void except up to the witness’s intestate share, unless a disinterested and credible person corroborates the witness’s testimony (§ 254.002).",
    "Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).",
    "The testator signs the will, or another person signs for the testator in the testator’s presence and under the testator’s direction (§ 251.051(2)). Sign at the end and, for a multipage will, sign or initial each page while the witnesses can see (practice).",
    "Each witness subscribes the will in the witness’s own handwriting in the testator’s presence (§ 251.051(3)). One witness reads the attestation clause, and the witnesses also sign in each other’s presence and add their addresses (practice).",
    "Self-proving affidavit, after the will signatures (two-step): the testator and the witnesses swear before the officer and sign the § 251.104(e) affidavit; the officer affixes the official seal and the affidavit is attached or annexed to the will (§ 251.104(b)-(c)). It may be done at signing or later while the testator and witnesses are alive (§ 251.103). One-step alternative: put the § 251.1045 wording in the will and sign it with the witnesses and the officer all present at the same time (§ 251.1045).",
    "File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available; witnesses sign in their own handwriting in the testator’s presence (§ 251.051(3)) (practice; no authorizing statute found)."
  ],
  "FL": [
    "Print the will and the self-proof certificate as one packet; fasten the pages and fill the page-count blank on the signature page (practice).",
    "Gather the testator, at least two attesting witnesses (Fla. Stat. § 732.502(1)(b)) and a notary or other officer authorized to administer oaths for the self-proof (§ 732.503(1)) in a closed room until the ceremony ends. Any person competent to be a witness may act, and a will is not invalid because an interested witness signs it (§ 732.504); still prefer disinterested witnesses (practice).",
    "Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).",
    "The testator signs at the end of the will, or another person subscribes the testator’s name at the end in the testator’s presence and by the testator’s direction (§ 732.502(1)(a)). The signing, or the testator’s acknowledgment of an earlier signature, must take place in the presence of both witnesses (§ 732.502(1)(b)). For a multipage will, also initial each page (practice).",
    "The witnesses sign the will in the presence of the testator and in the presence of each other (§ 732.502(1)(c)). One witness reads the attestation clause, and the witnesses add their addresses (practice).",
    "Self-proof: the testator acknowledges the will and the witnesses swear before the officer, whose certificate is attached to or follows the will; this may be done at signing or at any later date (§ 732.503(1)). On the certificate the officer marks “physical presence” or “online notarization” for the testator and for each witness (§ 732.503(1)).",
    "File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing only through a Florida online notary: witnesses may appear by audio-video only when supervised by a notary under § 117.285 in an online notarization session (§ 732.522(2)). If fewer than two witnesses are physically present, the testator first answers the screening questions, and any “yes” answer means only physically present witnesses can validly witness; remote witnessing is never effective for a vulnerable adult (§ 117.285(5)(a)-(b), (g)). Each remote witness must verbally confirm being a resident of, and physically located in, the United States or a U.S. territory at the time of witnessing (§ 117.285(4))."
  ],
  "NY": [
    "Print the will and the witnesses’ affidavit as one packet; fasten the pages and fill the page-count blank on the signature page (practice).",
    "Gather the testator, at least two attesting witnesses (N.Y. EPTL § 3-2.1(a)(4)) and a notary or other officer authorized to administer oaths for the witnesses’ affidavit (N.Y. SCPA § 1406(1)) in a closed room until the ceremony ends (practice). Use witnesses who take nothing under the will: a gift to an attesting witness is void unless at least two other attesting witnesses take nothing under the will (EPTL § 3-3.2(a)(1)), and is also void if the will cannot be proved without that witness’s testimony (§ 3-3.2(a)(2)); a witness whose gift is void and who would be a distributee keeps their intestate share, up to the value of the gift (§ 3-3.2(a)(3)).",
    "Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).",
    "The testator signs at the end of the will, or another person signs the testator’s name in the testator’s presence and by the testator’s direction; that person also signs their own name and address and does not count as a witness (§ 3-2.1(a)(1), (a)(1)(C)). The testator signs in each witness’s presence or acknowledges the signature to each (§ 3-2.1(a)(2)) and declares to each witness that the document is the testator’s will (§ 3-2.1(a)(3)). Nothing but the attestation clause should follow the signature (§ 3-2.1(a)(1)(B)).",
    "Within one 30-day period, both witnesses attest the testator’s signature as affixed or acknowledged in their presence and, at the testator’s request, sign their names and add their residence addresses at the end of the will (§ 3-2.1(a)(4)). Have both sign at the same sitting in each other’s presence (practice).",
    "Witness affidavit only (no testator acknowledgment): at the testator’s request the attesting witnesses swear before an officer authorized to administer oaths to facts showing the will is genuine, was validly executed, and that the testator was competent and under no restraint, and the court accepts the affidavit as testimony unless a party objects or the court requires the witnesses (SCPA § 1406(1)). Sign it right after the will (practice).",
    "File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available yet. New York electronic wills (EPTL Part 6, § 3-6.6) take effect December 12, 2027 under the official “NB” note; until then sign on paper with the witnesses physically present (§ 3-2.1)."
  ],
  "PA": [
    "Print the will with the acknowledgment and witness affidavit as one packet; fasten the pages and fill the page-count blank on the signature page (practice).",
    "Gather the testator, two adult witnesses and an officer authorized to administer oaths (20 Pa.C.S. § 3132.1(b)) in a closed room until the ceremony ends. A will the testator signs at the end needs no witnesses to be valid (§ 2502), but every will must be proved at probate by two competent witnesses (§ 3132), so always have two witnesses sign (practice). Witnesses are required for validity if the testator signs by mark or someone signs for the testator (§ 2502(2)-(3)).",
    "Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).",
    "The testator signs at the end of the will (§ 2502). If the testator cannot sign, the testator makes a mark in the presence of two witnesses who sign in the testator’s presence (§ 2502(2)), or another person signs at the testator’s express direction and the testator declares the document to be the will in the presence of two witnesses who sign in the testator’s presence (§ 2502(3)).",
    "The witnesses sign the will in the sight and hearing of the testator and in each other’s presence, and add their addresses (practice; the § 3132.1 affidavit recites that each witness signed in the hearing and sight of the testator).",
    "Self-proving (two-step): at signing or any later date, the testator acknowledges the will and the witnesses make affidavits before an officer authorized to administer oaths (or an attorney, certified to such an officer), evidenced by the officer’s certificate under official seal attached to the will; a separate affidavit may be used for a witness who is not present for the testator’s acknowledgment (§ 3132.1(b)). The statutory form prints “19____”: write the full year (practice). The affidavit is not accepted for a will signed by mark or by another (§ 3132.1(a)).",
    "File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available; sign on paper with the witnesses physically present (practice; no authorizing statute found)."
  ],
  "IL": [
    "Print the will as one packet; fasten the pages and fill the page-count blank on the signature page (practice). Illinois has no notarized self-proving affidavit, so there is no affidavit to print and no notary is needed.",
    "Gather the testator and at least two credible witnesses (755 ILCS 5/4-3(a)) in a closed room until the ceremony ends. Use witnesses who take nothing under the will: a gift to a witness or the witness’s spouse is void unless the will is attested by enough other witnesses, except up to the witness’s intestate share (5/4-6(a)).",
    "Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).",
    "The testator signs the will, or another person signs in the testator’s presence and by the testator’s direction (5/4-3(a)). Sign at the end and, for a multipage will, sign or initial each page while the witnesses can see (practice).",
    "The witnesses attest the will in the testator’s presence (5/4-3(a)). Use an attestation clause in which each witness states that the witness saw the testator sign (or the testator acknowledged the will to the witness), attested in the testator’s presence, and believed the testator to be of sound mind and memory (5/6-4(a)-(b)). The witnesses also sign in each other’s presence and add their addresses (practice).",
    "No self-proving affidavit: skip the notary step. A signed attestation clause, or a witness affidavit signed at or after attestation and attached to the will, proves execution at probate: see 755 ILCS 5/6-4(b) (attestation-clause proof). Keep each witness’s name and current address with the file (practice).",
    "File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing is available under 755 ILCS 6: an electronic will is signed by the testator and by two credible witnesses who sign electronically in the testator’s presence after seeing the signing or acknowledgment (6/5-5). For audio-video attestation the will must name Illinois as its place of execution, the witnesses must be in the United States and determine the testator’s identity, and separately signed witness pages must be attached within 10 business days (6/15-10). Someone signing for the testator cannot be a witness, a beneficiary, or a beneficiary’s spouse or child (6/5-5(b), 6/15-10(c))."
  ],
  "GA": [
    "Print the will and the self-proving affidavit as one packet; fasten the pages and fill the page-count blank on the signature page (practice).",
    "Gather the testator, at least two competent witnesses who are 14 or older (O.C.G.A. §§ 53-4-20(b), 53-4-22(a)) and a notary public for the self-proving affidavit (§ 53-4-24(a)) in one room where the testator can see the witnesses sign (practice). Use witnesses who take nothing under the will: a gift to a subscribing witness is void unless at least two other subscribing witnesses are not beneficiaries (§ 53-4-23(a)); a beneficiary’s spouse may witness (§ 53-4-23(b)). Use a notary who is not also a witness (practice).",
    "Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).",
    "The testator signs, or another person signs in the testator’s presence and at the testator’s express direction; the testator may sign by mark (§ 53-4-20(a)). Sign at the end and, for a multipage will, sign or initial each page while the witnesses can see (practice).",
    "The witnesses attest and subscribe the will in the testator’s presence; a witness may sign by mark, but no one may sign a witness’s name for them (§ 53-4-20(b)). One witness reads the attestation clause, and the witnesses also sign in each other’s presence and add their addresses (practice).",
    "Self-proving affidavit, after the will signatures (two-step): the testator and the witnesses swear before the notary, whose certificate with official seal is attached to the will in the § 53-4-24(b) form; it may be done at signing or later while the testator and witnesses are alive (§ 53-4-24(a)-(b)).",
    "File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available. Section 53-4-20(d) only saves wills signed under the Governor’s 2020 Executive Order 04.09.20.01; sign on paper with the witnesses physically present (practice; no authorizing statute found)."
  ],
  "NC": [
    "Print the will and the self-proving form as one packet; fasten the pages and fill the page-count blank on the signature page (practice).",
    "Gather the testator, at least two competent witnesses (N.C. Gen. Stat. § 31-3.3(a)) and an officer authorized to administer oaths, such as a notary, for self-proving (§ 31-11.6) in a closed room until the ceremony ends. Use disinterested witnesses: unless at least two other witnesses are disinterested, an interested witness and the witness’s spouse take nothing under the will (§ 31-10(a)).",
    "Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).",
    "The testator signs, or someone else signs the testator’s name in the testator’s presence and at the testator’s direction (§ 31-3.3(b)). The testator shows the witnesses it is the testator’s will by signing in their presence or acknowledging an earlier signature, which may be done to each witness separately (§ 31-3.3(c)). Sign at the end and initial each page (practice).",
    "The witnesses sign the will in the testator’s presence; they need not sign in each other’s presence (§ 31-3.3(d)). For the one-step form, have everyone sign together and add addresses (practice; the § 31-11.6(a) form recites that each witness signs in the presence and hearing of the testator).",
    "Self-proving: one-step, signing the § 31-11.6(a) form at execution before the officer, or later, with the § 31-11.6(b) officer’s certificate attached to the will; either way under the officer’s official seal (§ 31-11.6(a)-(b)).",
    "File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available for signing; sign on paper with the witnesses physically present (practice; no authorizing statute found). A signed paper will may later be stored as an electronic record and an attorney may certify a paper copy (§ 31-73), but that is storage, not signing."
  ],
  "MI": [
    "Print the will and the self-proving form as one packet; fasten the pages and fill the page-count blank on the signature page (practice).",
    "Gather the testator, at least two witnesses (MCL 700.2502(1)(c)) and an officer authorized to administer oaths, such as a notary, for self-proving (MCL 700.2504) in a closed room until the ceremony ends. Any individual generally competent to be a witness may act, and an interested witness does not invalidate the will or any provision of it (MCL 700.2505); still prefer disinterested witnesses (practice).",
    "Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).",
    "The testator signs, or another individual signs the testator’s name in the testator’s conscious presence and by the testator’s direction (MCL 700.2502(1)(b)). Sign at the end and initial each page (practice).",
    "Each witness signs within a reasonable time after seeing the testator sign or hearing the testator acknowledge the signature or the will (MCL 700.2502(1)(c)). Have both witnesses sign right away in the testator’s and each other’s presence and add their addresses (practice).",
    "Self-proving: one-step, signing the MCL 700.2504(1) form at execution before the officer, or later, with the MCL 700.2504(2) certificate attached to the will; either way under the officer’s official seal (MCL 700.2504).",
    "File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice). Remote or electronic signing: not available. The temporary audiovisual signing and witnessing rule applied only from April 30, 2020 until July 1, 2021 (MCL 700.1202)."
  ]
}

/** Researchy's exact unverified list for these steps (FL: none for the steps). Each item stays an open todo. */
export const SIGNING_STEPS_BATCH_01_UNVERIFIED: Partial<Record<StateCode, string[]>> = {
  "CA": [
    "Remote/electronic \"not available\" is absence-based (no authorizing statute found in the Probate Code; Civ. Code §1633.3 and AB 1667 seen only in search text in batch 1).",
    "No statutory witness age (absence-based)."
  ],
  "TX": [
    "Remote/electronic \"not available\" is absence-based.",
    "Whether an online-notarized §251.104 or §251.1045 affidavit is acceptable not verified."
  ],
  "NY": [
    "EPTL Part 6 enacting chapter not verified; the 2027-12-12 date comes from the official \"NB\" note only.",
    "No statutory witness age (absence-based)."
  ],
  "PA": [
    "Remote/electronic \"not available\" is absence-based.",
    "No interested-witness statute found (absence-based); the step only gives a practice preference.",
    "§3132.1(c) (attorney certification details) not read beyond (b)."
  ],
  "IL": [
    "ilga.gov disclaims \"official\" status.",
    "755 ILCS 6 sections other than 5-5, 15-5 and 15-10 (e.g., paper copies, probate of e-wills) not read."
  ],
  "GA": [
    "All Georgia text is from Justia 2025 (secondary); there is no free official O.C.G.A.",
    "The \"testator can see the witnesses sign\" practice comes from a Justia case annotation (McCormick v. Jeffers, line-of-vision test), not statute text.",
    "\"Notary who is not also a witness\" is practice: O.C.G.A. §45-17-8(c)(1) seen only in a Justia annotation, not read.",
    "Remote/electronic \"not available\" is absence-based."
  ],
  "NC": [
    "Remote/electronic \"not available\" is absence-based; S.L. 2025-33 (§§31-72/73) effective date not checked."
  ],
  "MI": [
    "Remote/electronic \"not available\" after 2021-07-01 is absence-based beyond §700.1202 expiry."
  ]
}
