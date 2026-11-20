import type { JurisdictionPack } from './schema'

export const usUpcCorePack: JurisdictionPack = {
  id: 'us-upc-core',
  label: 'General will · UPC structure',
  shortLabel: 'General',
  witnessFloor: 2,
  recommendsSpa: true,
  attestationRequiredByStatute: false,
  cites: {
    execution: 'UPC §§ 2-502, 2-504 (model)',
    selfProving: 'UPC § 2-504 (one-step / two-step SPA)',
  },
  explanations: {
    matter: 'Your “domicile” state usually controls which will formalities apply. The UPC pack uses the model code many states adapted.',
    family: 'Name who counts as your spouse and children so courts do not guess. After-born language covers children born or adopted after you sign.',
    fiduciaries: 'The executor gathers assets and pays debts. Guardians of the person raise minors; money for minors should go through a trust, UTMA custodian, or court conservator—not the guardian’s pocket by default.',
    gifts: 'Specific gifts go first; the residue is everything left. Clear residue language prevents intestacy for leftovers.',
    contingency: 'Simultaneous-death waiting periods stop property from bouncing through a co-decedent’s estate when deaths are close in time.',
    contest: 'No-contest clauses only bite if the person has something to lose. A small gift + clear reasons for omissions are common hygiene tools.',
    closing: 'Most UPC states need two witnesses present together. A self-proving affidavit (sworn before a notary) often lets probate skip live witness testimony.',
  },
  signingGuideSteps: [
    'Print the will and self-proving affidavit as one packet; fasten pages and fill the page-count blank on the signature page.',
    'Gather the testator, at least two disinterested adult witnesses, and a notary (for the SPA) in a closed room until the ceremony ends.',
    'Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses.',
    'Testator signs first with a full signature at the end and, for multipage wills, signs or initials each page for identification while witnesses can see.',
    'One witness reads the attestation; witnesses sign in the testator’s presence and in each other’s presence and add addresses.',
    'Complete the statutory self-proving affidavit after the will signatures (two-step where used): testator + witnesses swear; notary completes the officer certificate.',
    'File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept.',
  ],
}
