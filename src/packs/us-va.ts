import { CORE_SCOPE_TRIGGERS } from '../core/upcCore'
import { holographicFor, RESEARCH_HANDLING, RESEARCH_HOLO } from './build'
import { BATCH_01 } from './data/batch-01.generated'
import { BATCH_01_UNVERIFIED } from './data/batch-01-unverified'
import type { StatePack } from './schema'

const LIS = 'https://law.lis.virginia.gov/vacode/title64.2'
const REPO = 'carried over from src/packs/us-va.ts + renderWill.ts (WIP 8b61bf9)'
const B1 = 'Researchy batch-01 2026-10-08'
const b1va = BATCH_01.VA

/**
 * Virginia — hand-built full pack. Content carried over from the pilot pack and the former hard-coded
 * VA affidavit in renderWill.ts, with Researchy's batch-01 statute check applied (docs/research/
 * will-state-packs/batch-01.md, "VA pack check"). The SPA statutory text is kept from this file
 * (batch-01 leaves statutoryText null by design), so VA is not merged blindly from the batch record.
 */
export const usVaPack: StatePack = {
  id: 'us-va',
  code: 'VA',
  name: 'Virginia',
  label: 'Virginia',
  shortLabel: 'Virginia',
  completeness: 'full',
  execution: {
    cite: { cite: 'Va. Code § 64.2-403', url: `${LIS}/chapter4/section64.2-403/`, source: REPO },
    attestationRequiredByStatute: false,
    notaryRequired: false,
    notaryCites: [{ cite: 'Va. Code § 64.2-403', url: `${LIS}/chapter4/section64.2-403/`, source: REPO }],
  },
  witnesses: {
    count: 2,
    countCite: { cite: 'Va. Code § 64.2-403', url: `${LIS}/chapter4/section64.2-403/`, source: REPO },
    qualifications:
      'Two competent witnesses, present at the same time, who subscribe in the testator’s presence (Va. Code § 64.2-403(C)). No statutory minimum age is stated in § 64.2-403.',
    interestedWitnessRule:
      'No purge: an interested witness remains competent and does NOT lose their gift. “No person is incompetent to testify for or against a will solely by reason of any interest” (Va. Code § 64.2-405).',
    interestedWitnessCites: [{ cite: 'Va. Code § 64.2-405', url: `${LIS}/chapter4/section64.2-405/`, source: B1 }],
    notes: [...(b1va?.witnesses?.notes ?? [])],
  },
  attestation: {
    oathRequired: false,
    oathWording: null,
    cites: [{ cite: 'Va. Code § 64.2-403', source: REPO }],
    notes: [
      'No attestation clause is required by statute (“No form of attestation of the witnesses shall be necessary,” Va. Code § 64.2-403(C)), but practice almost always includes one.',
    ],
  },
  selfProvingAffidavit: {
    type: 'two-step',
    formLabel:
      'Substantially in the form of Va. Code § 64.2-452. Gender-neutral adaptation: the statute’s “his/he/him” is rendered “his/her, he/she, him/her”.',
    // § 64.2-452 prints "COUNTY/CITY OF" (§ 64.2-453 prints "CITY/COUNTY OF"); this form follows § 452.
    // Caption blank: 21 underscores as in § 64.2-452 (law.lis.virginia.gov, read 2026-10-08; leftovers item 2).
    venueCaption: ['STATE OF VIRGINIA', 'COUNTY/CITY OF _____________________'],
    venueNote:
      'Officer: complete the actual place of notarization, not the Testator’s domicile. This caption assumes notarization in Virginia; if performed elsewhere, adapt the venue and certificate to the actual location before use.',
    statutoryText:
      'Before me, the undersigned authority, on this day personally appeared {{TESTATOR}}, _____________________, and _____________________, known to me to be the testator and the witnesses, respectively, whose names are signed to the attached or foregoing instrument and, all of these persons being by me first duly sworn, {{TESTATOR}}, the testator, declared to me and to the witnesses in my presence that said instrument is his/her last will and testament and that he/she had willingly signed or directed another to sign the same for him/her, and executed it in the presence of said witnesses as his/her free and voluntary act for the purposes therein expressed; that said witnesses stated before me that the foregoing will was executed and acknowledged by the testator as his/her last will and testament in the presence of said witnesses who, in his/her presence and at his/her request, and in the presence of each other, did subscribe their names thereto as attesting witnesses on the day of the date of said will, and that the testator, at the time of the execution of said will, was over the age of eighteen years and of sound and disposing mind and memory.',
    juratText:
      'Subscribed, sworn and acknowledged before me by {{TESTATOR}}, the testator, and subscribed and sworn before me by_____________________ and _____________________, witnesses, this __________ day of _______________, A.D., __________.',
    // First three lines are the § 64.2-452 officer block verbatim (law.lis.virginia.gov, read 2026-10-08):
    // "SIGNED" + 40 underscores, a 40-underscore line, "(OFFICIAL CAPACITY OF OFFICER)". The last two are
    // not in § 64.2-452: a Virginia notary's commission expiration and seal (Va. Code § 47.1-16(C), see notes).
    officerLines: [
      'SIGNED ________________________________________',
      '________________________________________',
      '(OFFICIAL CAPACITY OF OFFICER)',
      'My commission expires: ____________________',
      '(SEAL)',
    ],
    // § 64.2-452 prints the testator and witness signature lines as 40 underscores (leftovers item 2).
    signatureLine: '________________________________________',
    witnessSlotsOnForm: 2,
    officerRequired: true,
    cites: [
      { cite: 'Va. Code § 64.2-452', url: `${LIS}/chapter4/section64.2-452/`, source: REPO },
      { cite: 'Va. Code § 64.2-453', url: `${LIS}/chapter4/section64.2-453/`, source: REPO },
    ],
    notes: [
      'A Virginia notary must include commission expiration and affix the official seal under Va. Code § 47.1-16(C). The probate exception for an omitted seal in § 64.2-452 does not make that duty optional, and is not generalized to § 64.2-453.',
      'Jurat follows the § 64.2-452 date wording exactly: “this __________ day of _______________, A.D., __________.” (statute text read on law.lis.virginia.gov 2026-10-08; restored on Head’s follow-up instruction).',
      'Officer block and name blanks follow § 64.2-452 exactly (statute text read on law.lis.virginia.gov 2026-10-08). “My commission expires” and “(SEAL)” follow the officer block because Va. Code § 47.1-16(C) requires them of a Virginia notary; they are not part of the § 64.2-452 form.',
      'Caption blank (21 underscores), testator and witness signature lines (40 underscores) and the jurat’s “sworn before me by_____” spacing follow § 64.2-452 exactly (statute text read on law.lis.virginia.gov 2026-10-08; leftovers follow-up). The testator’s name is filled in after “acknowledged before me by”, so a space stays there.',
      ...(b1va?.selfProvingAffidavit?.notes ?? []),
    ],
    detectorCheck: {
      citePattern: '64\\.2-452|64\\.2-453',
      substancePattern: 'sound and disposing mind',
      title: 'SPA text may not track Virginia statutory form',
      detail:
        'Virginia self-proving affidavits should substantially follow Va. Code § 64.2-452 (or § 64.2-453). A statute cite alone is not enough; look for the officer certificate substance.',
    },
  },
  holographic: holographicFor('VA'),
  electronicWills: {
    status: 'not-recognized',
    note: 'HB 133 (2026, codifying the UEWA) failed to report in Courts of Justice on 2026-02-25; Virginia remains paper-only for now (research memo, secondary source).',
    cites: [{ cite: 'VA HB 133 (2026) — failed', url: 'https://www.vpap.org/bills/87964/HB133/', source: RESEARCH_HANDLING }],
  },
  remoteWitnessing: {
    status: 'not-allowed',
    note: 'No authorizing statute: Va. Code § 64.2-403(C) requires the witnesses to be “present at the same time”; no remote-witness provision found (absence-based).',
    cites: [{ cite: 'Va. Code § 64.2-403(C)', url: `${LIS}/chapter4/section64.2-403/`, source: B1 }],
    acknowledgmentForm: null,
  },
  communityProperty: { regime: 'separate', note: 'No community-property statute (batch-01).', cites: [] },
  statutoryWillForm: { exists: false, cite: null },
  scopeNotes: {
    always: false,
    reasons: [
      'Elective share in the augmented estate (Va. Code § 64.2-302).',
      'Omitted spouse takes an intestate share (Va. Code § 64.2-422).',
      'Pretermitted / after-born children (Va. Code §§ 64.2-419, 64.2-420).',
      'Harmless-error petition for defective execution (Va. Code § 64.2-404).',
      'Out-of-state real property.',
    ],
    matterTriggers: [...CORE_SCOPE_TRIGGERS],
  },
  explanations: {
    matter: 'Virginia law generally governs a Virginia domiciliary’s will formalities. Domicile county/city describes the matter; the SPA venue must identify the actual place of notarization.',
    family: 'Virginia omitted-spouse (Va. Code § 64.2-422) and pretermitted-child (§§ 64.2-419, 64.2-420) statutes can rewrite a will after marriage or after-born children. Express language reduces surprise.',
    fiduciaries: 'Virginia practice: nominate a guardian of the person for minors, and separately route money (trust / UTMA / conservatorship). Waiving bond is common but jurisdiction-sensitive.',
    gifts: 'Specific devises and bequests should be clear; residue should name takers. “To my children” needs a definition if adoption/step relationships matter.',
    contingency: 'A short survivorship period (often 30–120 days) is common drafting; confirm against any insurance / nonprobate designations separately.',
    // Case-law wording confirmed by the owner 2026-10-08 (relayed by Head; src/packs/review.ts
    // CONFIRMED_RULINGS, DATA-CONFLICTS row 70), so its FLAG FOR OWNER open item is closed.
    contest:
      'Virginia case law (no statute) enforces a no-contest clause in a will by its terms but construes it strictly: forfeiture reaches only conduct the clause clearly describes (Womble v. Gunter, 198 Va. 522 (1956); Keener v. Keener, 278 Va. 435 (2009); Hunter v. Hunter, 298 Va. 414 (2020)). The Court of Appeals declined to adopt a good-faith / probable-cause exception (Butler v. Stegmaier, 77 Va. App. 115 (2023)). Leave a real gift if you want the clause to deter suits. Build a capacity record at signing when warning signs appear.',
    closing:
      'Va. Code § 64.2-403: writing; signature (or directed signature); two competent witnesses present at the same time who subscribe in the testator’s presence. No attestation clause is required by statute, but practice almost always includes one. Self-proving under § 64.2-452 uses the statutory officer’s certificate—not a bare “Notary” line.',
  },
  signingGuideSteps: [
    'Use the Virginia packet: will + attestation + § 64.2-452 self-proving affidavit. Fasten multipage wills; fill the page-count blank on the signature page.',
    'Same closed room: testator, two (or three if contest/interest risk) disinterested competent witnesses, and a notary for the SPA. No one enters or leaves until finished.',
    'Confirm the testator has read and understands the will. Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property in accordance with your wishes?',
    'Ask the testator to request the named persons to witness the signing of the will; obtain an audible yes.',
    'Testator signs with a full signature at the end (preferred) and, for multipage wills, signs or initials each page for identification while witnesses can see.',
    'One witness reads the attestation clause aloud. Witnesses subscribe in the testator’s presence (required for validity, Va. Code § 64.2-403(C)) and in each other’s presence, and write their addresses (conscious closing ceremony). Signing in each other’s presence is not needed for the will to be valid, but it is required for the § 64.2-452 self-proving statement to be true, because that certificate recites it.',
    'Complete the statutory SPA after the will signatures (two-step): actual notarization venue; appearances; sworn declarations; “subscribed, sworn and acknowledged before me”; officer capacity. A Virginia notary must include commission expiration and affix the official seal under Va. Code § 47.1-16. The probate exception for an omitted seal in § 64.2-452 does not make that duty optional.',
    'If an interested witness must sign, prefer adding a disinterested witness the same day (practice preference only). Under Va. Code § 64.2-405 an interested witness stays competent and does not lose their gift.',
    'Contemporaneous file memo for contest defense; note where the original will is kept and give the client a marked copy.',
  ],
  sources: [
    { cite: 'Va. Code § 64.2-403', url: `${LIS}/chapter4/section64.2-403/`, source: REPO },
    { cite: 'Va. Code § 64.2-452', url: `${LIS}/chapter4/section64.2-452/`, source: REPO },
    { cite: 'Va. Code § 64.2-453', url: `${LIS}/chapter4/section64.2-453/`, source: REPO },
    { cite: 'docs/pilot/ASTRA-VA-REVIEW.md (AI review 2026-10-03)', source: 'repo' },
    { cite: 'Holographic-will row', source: RESEARCH_HOLO },
    { cite: 'Va. Code § 64.2-404', url: `${LIS}/chapter4/section64.2-404/`, source: B1 },
    { cite: 'Va. Code §§ 64.2-419, 64.2-420', source: B1 },
    ...(b1va?.sources ?? []).filter((x): x is { cite: string; source: string; url?: string } => !!x?.cite && !!x.source),
  ],
  todos: [
    'formLabel: confirm the gender-neutral adaptation of the § 64.2-452 text is “substantially” the statutory form (batch-01: open question).',
    ...(b1va?.todos ?? []),
    ...(BATCH_01_UNVERIFIED.VA ?? []).map((t) => `Researchy batch-01 unverified list: ${t}`),
  ],
}
