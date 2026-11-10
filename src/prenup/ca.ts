/**
 * California prenup pack (the only prenup pack in this cut). Statute text below is copied verbatim from
 * the official California Legislative Information site, fetched 2026-10-11 KST:
 *   docs/research/ca-prenup/fam-1615.txt (sha256 1b4603e0…) and fam-1612.txt (sha256 28d2a10b…).
 */
import type { PrenupPack } from './schema'

const LEGINFO = (s: string) => `https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=FAM&sectionNum=${s}`
const FETCHED = 'leginfo.legislature.ca.gov, fetched 2026-10-11 (docs/research/ca-prenup/)'

export const CA_PRENUP_PACK: PrenupPack = {
  kind: 'prenup',
  code: 'CA',
  name: 'California',
  clockTimeZone: 'America/Los_Angeles',
  signingWaitCalendarDays: 7,
  rules: {
    'ca-1615c2B-7-day': {
      id: 'ca-1615c2B-7-day',
      summary:
        'Signing stays locked until 7 calendar days after the final text is shown to the partner; any change to the final text restarts the clock.',
      cite: { cite: 'Cal. Fam. Code § 1615(c)(2)(B)', url: LEGINFO('1615'), source: FETCHED, primary: true },
      officialText:
        'For an agreement executed on or after January 1, 2020, the party against whom enforcement is sought had not less than seven calendar days between the time that party was first presented with the final agreement and the time the agreement was signed, regardless of whether the party is represented by legal counsel. This requirement does not apply to nonsubstantive amendments that do not change the terms of the agreement.',
      openQuestions: [
        'Day counting: the app unlocks signing on the 7th calendar day after the presentation date (presented day 0 → day 7 allowed, day 6 blocked), counted in Pacific time. The owner to confirm this satisfies "not less than seven calendar days between".',
        'The app restarts the clock on ANY text change. The statute exempts nonsubstantive amendments; the app does not try to judge that (stricter than the statute). The owner to confirm.',
      ],
    },
    'ca-1615c3-language': {
      id: 'ca-1615c3-language',
      summary:
        'A partner with no independent-counsel certificate cannot sign until they confirm they are proficient in the language of the agreement, or record that a translation is needed (which keeps signing locked). The confirmation is kept on the record.',
      cite: { cite: 'Cal. Fam. Code § 1615(c)(3)', url: LEGINFO('1615'), source: FETCHED, primary: true },
      officialText:
        'The party against whom enforcement is sought, if unrepresented by legal counsel, was fully informed of the terms and basic effect of the agreement as well as the rights and obligations the party was giving up by signing the agreement, and was proficient in the language in which the explanation of the party’s rights was conducted and in which the agreement was written. The explanation of the rights and obligations relinquished shall be memorialized in writing and delivered to the party prior to signing the agreement. The unrepresented party shall, on or before the signing of the premarital agreement, execute a document declaring that the party received the information required by this paragraph and indicating who provided that information.',
      openQuestions: [
        'The cut covers only the language confirmation. The written explanation of rights given up and the signed declaration naming who provided it (same paragraph) are NOT built: TODO, flagged for the owner.',
      ],
    },
    'ca-1612c-support-counsel': {
      id: 'ca-1612c-support-counsel',
      summary:
        'A spousal-support waiver clause is blocked unless every partner it is enforced against has an independent-counsel certificate from their own lawyer.',
      cite: { cite: 'Cal. Fam. Code § 1612(c)', url: LEGINFO('1612'), source: FETCHED, primary: true },
      officialText:
        'Any provision in a premarital agreement regarding spousal support, including, but not limited to, a waiver of it, is not enforceable if the party against whom enforcement of the spousal support provision is sought was not represented by independent counsel at the time the agreement containing the provision was signed, or if the provision regarding spousal support is unconscionable at the time of enforcement. An otherwise unenforceable provision in a premarital agreement regarding spousal support may not become enforceable solely because the party against whom enforcement is sought was represented by independent counsel.',
      openQuestions: [
        'The certificate unblocks the clause in the app; it does not make the clause enforceable (unconscionability at enforcement is outside the app). The owner to confirm the certificate wording.',
      ],
    },
    'ca-1615c1-counsel-advisement': {
      id: 'ca-1615c1-counsel-advisement',
      summary: 'Review-mode check only: the agreement should record independent counsel or an express written waiver after advisement.',
      cite: { cite: 'Cal. Fam. Code § 1615(c)(1)', url: LEGINFO('1615'), source: FETCHED, primary: true },
      officialText:
        'The party against whom enforcement is sought was represented by independent legal counsel at the time of signing the agreement or, after being advised to seek independent legal counsel, expressly waived, in a separate writing, representation by independent legal counsel. The advisement to seek independent legal counsel shall be made at least seven calendar days before the final agreement is signed.',
      openQuestions: ['The drafter does not yet generate the separate counsel-waiver writing or time the advisement: TODO.'],
    },
  },
  sources: [
    { cite: 'Cal. Fam. Code § 1615', url: LEGINFO('1615'), source: FETCHED, primary: true },
    { cite: 'Cal. Fam. Code § 1612', url: LEGINFO('1612'), source: FETCHED, primary: true },
  ],
  todos: [
    '§ 1615(c)(3) written explanation of rights relinquished + unrepresented-party declaration: not built (cut scope is the language confirmation only).',
    '§ 1615(c)(1) separate-writing waiver of independent counsel and 7-day advisement timing: not built.',
    'Clause text for the generated draft is placeholder wording, not statutory text.',
  ],
}

export const PRENUP_PACKS: Partial<Record<string, PrenupPack>> = { CA: CA_PRENUP_PACK }

export function getPrenupPack(code: string): PrenupPack | null {
  return PRENUP_PACKS[code] ?? null
}
