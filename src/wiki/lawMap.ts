import type { PackId } from '../packs/schema'
import { DC_LAWS } from './dcLaws'

/** Compact wiki-style statute / doctrine map for Will Maker (state packs; VA and D.C. statutes loaded). */

export type LawFamily = 'statute' | 'upc' | 'doctrine' | 'practice'

export interface LawMapEntry {
  id: string
  cite: string
  title: string
  family: LawFamily
  packs: Array<PackId | 'upc-core' | 'all'>
  summary: string
  when: string
  href?: string
}

export const LAW_MAP: LawMapEntry[] = [
  ...DC_LAWS,
  {
    id: 'va-403',
    cite: 'Va. Code § 64.2-403',
    title: 'Execution of wills',
    family: 'statute',
    packs: ['us-va'],
    summary: 'Writing; signature or directed signature; two competent witnesses present together who subscribe in the testator’s presence. No attestation form required by statute.',
    when: 'Closing / formalities',
    href: 'https://law.lis.virginia.gov/vacode/title64.2/chapter4/section64.2-403/',
  },
  {
    id: 'va-452',
    cite: 'Va. Code § 64.2-452',
    title: 'Self-proving affidavit',
    family: 'statute',
    packs: ['us-va'],
    summary: 'Optional statutory officer’s certificate attached or annexed. Venue, appearances, sworn declarations, subscribed/sworn acknowledgment — not a bare Notary line.',
    when: 'Closing / probate proof',
    href: 'https://law.lis.virginia.gov/vacode/title64.2/section64.2-452/',
  },
  {
    id: 'va-453',
    cite: 'Va. Code § 64.2-453',
    title: 'Self-proving (acknowledgment form)',
    family: 'statute',
    packs: ['us-va'],
    summary: 'Alternate statutory self-proving certificate form.',
    when: 'Closing / probate proof',
    href: 'https://law.lis.virginia.gov/vacode/title64.2/section64.2-453/',
  },
  {
    id: 'upc-502',
    cite: 'UPC § 2-502',
    title: 'Execution; witnesses',
    family: 'upc',
    packs: ['upc-core', 'all'],
    summary: 'Model attested-will formalities; two witnesses is the usual floor in adopting states.',
    when: 'Closing / formalities',
  },
  {
    id: 'upc-504',
    cite: 'UPC § 2-504',
    title: 'Self-proved will',
    family: 'upc',
    packs: ['upc-core', 'all'],
    summary: 'One-step (simultaneous) and two-step self-proving forms used as the national form-bank baseline.',
    when: 'Closing / probate proof',
  },
  {
    id: 'capacity',
    cite: 'Testamentary capacity',
    title: 'Four-point test at execution',
    family: 'doctrine',
    packs: ['all'],
    summary: 'Nature of act; nature/extent of property; natural objects of bounty; nature of the disposition — tested on the day of execution.',
    when: 'Contest / ceremony record',
  },
  {
    id: 'ui',
    cite: 'Undue influence',
    title: 'Overborne free will',
    family: 'doctrine',
    packs: ['all'],
    summary: 'Exerted influence; overpowered will; but-for causation. Presumption often from confidential relationship + procurement + unnatural gift (e.g. Lakatosh pattern).',
    when: 'Contest hygiene',
  },
  {
    id: 'no-contest',
    cite: 'No-contest / in terrorem',
    title: 'Forfeiture on contest',
    family: 'practice',
    packs: ['all'],
    summary: 'Useful only if the beneficiary has something to lose; pair with nominal gift or plain-language omission reasons (Lipper lesson).',
    when: 'Contest hygiene',
  },
  {
    id: 'pretermitted',
    cite: 'Pretermitted / omitted child',
    title: 'After-born & after-adopted',
    family: 'doctrine',
    packs: ['all'],
    summary: 'Children born or adopted after execution may take a statutory share unless the will shows intentional omission or after-born language.',
    when: 'Family / residue drafting',
  },
  {
    id: 'guardian-property',
    cite: 'Guardian vs property path',
    title: 'Person ≠ money',
    family: 'practice',
    packs: ['all'],
    summary: 'Guardian of the person for custody; route money via trust, UTMA custodian, or conservatorship — do not collapse roles.',
    when: 'Fiduciaries / minors',
  },
  {
    id: 'slayer',
    cite: 'Slayer / bars',
    title: 'Bars to succession',
    family: 'doctrine',
    packs: ['all'],
    summary: 'Felonious killer typically treated as predeceased; check local statute (VA chapter materials flag bars near intestacy).',
    when: 'Intestacy / policy',
  },
  {
    id: 'rap-private',
    cite: 'RAP / perpetuities',
    title: 'Private vs charitable',
    family: 'doctrine',
    packs: ['all'],
    summary: 'Common-law RAP concerns private estates; charitable trusts are typically exempt / perpetual.',
    when: 'Trusts (later modules)',
  },
]

export const LAW_FAMILIES: { id: LawFamily; label: string }[] = [
  { id: 'statute', label: 'Statute' },
  { id: 'upc', label: 'UPC model' },
  { id: 'doctrine', label: 'Doctrine' },
  { id: 'practice', label: 'Practice hygiene' },
]
