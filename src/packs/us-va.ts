import type { JurisdictionPack } from './schema'

export const usVaPack: JurisdictionPack = {
  id: 'us-va',
  label: 'Virginia',
  shortLabel: 'Virginia',
  witnessFloor: 2,
  recommendsSpa: true,
  attestationRequiredByStatute: false,
  cites: {
    execution: 'Va. Code § 64.2-403',
    selfProving: 'Va. Code § 64.2-452 (affidavit form); see also § 64.2-453',
  },
  explanations: {
    matter: 'Virginia law generally governs a Virginia domiciliary’s will formalities. Domicile county/city describes the matter; the SPA venue must identify the actual place of notarization.',
    family: 'Virginia omitted-spouse and pretermitted-child statutes can rewrite a will after marriage or after-born children. Express language reduces surprise.',
    fiduciaries: 'Virginia practice: nominate a guardian of the person for minors, and separately route money (trust / UTMA / conservatorship). Waiving bond is common but jurisdiction-sensitive.',
    gifts: 'Specific devises and bequests should be clear; residue should name takers. “To my children” needs a definition if adoption/step relationships matter.',
    contingency: 'A short survivorship period (often 30–120 days) is common drafting; confirm against any insurance / nonprobate designations separately.',
    contest: 'Virginia enforces carefully drafted no-contest clauses in many settings; leave a real gift if you want the clause to deter suits. Build a capacity record at signing when warning signs appear.',
    closing:
      'Va. Code § 64.2-403: writing; signature (or directed signature); two competent witnesses present at the same time who subscribe in the testator’s presence. No attestation clause is required by statute, but practice almost always includes one. Self-proving under § 64.2-452 uses the statutory officer’s certificate—not a bare “Notary” line.',
  },
  signingGuideSteps: [
    'Use the Virginia packet: will + attestation + § 64.2-452 self-proving affidavit. Fasten multipage wills; fill the page-count blank on the signature page.',
    'Same closed room: testator, two (or three if contest/interest risk) disinterested competent witnesses, and a notary for the SPA. No one enters or leaves until finished.',
    'Confirm the testator has read and understands the will. Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property in accordance with your wishes?',
    'Ask the testator to request the named persons to witness the signing of the will; obtain an audible yes.',
    'Testator signs with a full signature at the end (preferred) and, for multipage wills, signs or initials each page for identification while witnesses can see.',
    'One witness reads the attestation clause aloud. Witnesses subscribe in the testator’s presence and in each other’s presence, and write their addresses (conscious closing ceremony).',
    'Complete the statutory SPA after the will signatures (two-step): actual notarization venue; appearances; sworn declarations; “subscribed, sworn and acknowledged before me”; officer capacity. A Virginia notary must include commission expiration and affix the official seal under Va. Code § 47.1-16. The probate exception for an omitted seal in § 64.2-452 does not make that duty optional.',
    'If an interested witness must sign, prefer adding a disinterested witness the same day (practice preference). Va. Code § 64.2-405 addresses interested-witness competence — it is not a universal three-witness statutory cure.',
    'Contemporaneous file memo for contest defense; note where the original will is kept and give the client a marked copy.',
  ],
}
