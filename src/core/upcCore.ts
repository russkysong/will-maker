/**
 * Shared will core (UPC-aligned). This is the common base every state pack inherits — not a
 * "training baseline" and not a selectable jurisdiction. State packs override only what differs.
 *
 * Model sources: Uniform Probate Code §§ 2-502 (execution), 2-504 (self-proved will).
 * A state's own statute controls; where a pack has not loaded a field yet, the renderer uses these
 * defaults and prints a visible TODO marker so nothing silently passes as state law.
 */
import type { SourceCite } from '../packs/schema'

export const CORE_LABEL = 'UPC-aligned shared will core'

/** UPC § 2-502(a)(3): at least two witnesses. Used only where a pack has no researched count. */
export const CORE_DEFAULT_WITNESS_COUNT = 2

export const CORE_EXECUTION_CITE: SourceCite = { cite: 'UPC § 2-502 (model)', source: 'src/packs/us-upc-core.ts (pre-2026-10-08)' }
export const CORE_SPA_CITE: SourceCite = { cite: 'UPC § 2-504 (model one-step / two-step SPA)', source: 'src/packs/us-upc-core.ts (pre-2026-10-08)' }

export const CORE_EXPLANATIONS: Record<string, string> = {
  matter: 'Your “domicile” state usually controls which will formalities apply. Each state pack sits on a shared UPC-style core; the pack supplies that state’s execution rules.',
  family: 'Name who counts as your spouse and children so courts do not guess. After-born language covers children born or adopted after you sign.',
  fiduciaries: 'The executor gathers assets and pays debts. Guardians of the person raise minors; money for minors should go through a trust, UTMA custodian, or court conservator—not the guardian’s pocket by default.',
  gifts: 'Specific gifts go first; the residue is everything left. Clear residue language prevents intestacy for leftovers.',
  contingency: 'Simultaneous-death waiting periods stop property from bouncing through a co-decedent’s estate when deaths are close in time.',
  contest: 'No-contest clauses only bite if the person has something to lose. A small gift + clear reasons for omissions are common hygiene tools.',
  closing: 'Most states need two witnesses present together. A self-proving affidavit (sworn before a notary) often lets probate skip live witness testimony — but a few states have no self-proving procedure.',
}

export const CORE_SIGNING_STEPS: string[] = [
  'Print the will and self-proving affidavit as one packet; fasten pages and fill the page-count blank on the signature page.',
  'Gather the testator, at least two disinterested adult witnesses, and a notary (for the SPA) in a closed room until the ceremony ends.',
  'Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses.',
  'Testator signs first with a full signature at the end and, for multipage wills, signs or initials each page for identification while witnesses can see.',
  'One witness reads the attestation; witnesses sign in the testator’s presence and in each other’s presence and add addresses.',
  'Complete the statutory self-proving affidavit after the will signatures (two-step where used): testator + witnesses swear; notary completes the officer certificate.',
  'File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept.',
]

/**
 * Core steps for a state with no self-proving affidavit (selfProvingAffidavit.type 'none': CA, DC, IL, MD, OH).
 * Same ceremony as CORE_SIGNING_STEPS, minus the affidavit and the notary, which contradicted the guide's
 * "skip the SPA step" (leftovers item 1, 2026-10-08). {{NO_SPA}} is the pack's spaNoneText.
 */
export const CORE_SIGNING_STEPS_NO_SPA: string[] = [
  'Print the will as one packet; fasten pages and fill the page-count blank on the signature page.',
  'Gather the testator and at least two disinterested adult witnesses in a closed room until the ceremony ends.',
  CORE_SIGNING_STEPS[2],
  CORE_SIGNING_STEPS[3],
  CORE_SIGNING_STEPS[4],
  'No self-proving affidavit: {{NO_SPA}}. Skip the affidavit step; no notary is needed for it. Keep each witness’s name and current address with the file in case the witnesses are needed to prove the will at probate.',
  CORE_SIGNING_STEPS[6],
]

/** Core attestation body (tokens: {{TESTATOR}}, {{PRONOUN}}, {{DATE}}). */
export const CORE_ATTESTATION_TEXT =
  'The foregoing instrument was signed, published, and declared by {{TESTATOR}} as {{PRONOUN}} Last Will and Testament in our presence on {{DATE}}, and we, at the Testator’s request, in the Testator’s presence, and in the presence of each other, have signed our names as witnesses. Each of us declares that, in our opinion, the Testator is of sound mind and under no constraint or undue influence.'

/** UPC § 2-504–style combined model form, used only where a pack has no statutory SPA text loaded. */
export const CORE_MODEL_SPA = {
  testatorText:
    'I, {{TESTATOR}}, the testator, sign my name to this instrument this ______ day of ____________________, 20____, and being first duly sworn, do hereby declare to the undersigned authority that I sign and execute this instrument as my will and that I sign it willingly (or willingly direct another to sign for me), that I execute it as my free and voluntary act for the purposes therein expressed, and that I am 18 years of age or older, of sound mind, and under no constraint or undue influence.',
  witnessText:
    'We, the witnesses, sign our names to this instrument, being first duly sworn, and do hereby declare to the undersigned authority that the testator signs and executes this instrument as the testator’s will and that the testator signs it willingly (or willingly directs another to sign), and that each of us, in the presence and hearing of the testator, hereby signs this will as witness to the testator’s signing, and that to the best of our knowledge the testator is 18 years of age or older, of sound mind, and under no constraint or undue influence.',
  juratText:
    'Subscribed, sworn to and acknowledged before me by {{TESTATOR}}, the testator, and subscribed and sworn to before me by ____________________ and ____________________, witnesses, this ______ day of ____________________, 20____.',
}

/** Scope-notice matter triggers applied in every state (packs cannot drop them). */
export const CORE_SCOPE_TRIGGERS = ['multi-state-real-estate', 'property-abroad'] as const
