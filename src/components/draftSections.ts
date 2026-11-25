export const DRAFT_SECTIONS = [
  ['matter', 'Matter'], ['family', 'Family'], ['fiduciaries', 'Fiduciaries'], ['gifts', 'Gifts'],
  ['contingency', 'Contingency'], ['contest', 'Contest'], ['closing', 'Signing'], ['planning', 'Planning'],
] as const

export const SERVICES_SECTIONS = [
  ['parties', 'Parties'], ['services', 'Services'], ['fees', 'Fees'], ['term', 'Term'],
  ['confidentiality', 'Confidentiality'], ['ip', 'IP'], ['liability', 'Liability'], ['closing', 'Closing'],
] as const

export const NDA_SECTIONS = [
  ['parties', 'Parties'], ['purpose', 'Purpose'], ['term', 'Term'], ['closing', 'Closing'],
] as const

export const SAAS_SECTIONS = [
  ['parties', 'Parties'], ['subject', 'Service'], ['fees', 'Fees'], ['term', 'Term'],
  ['confidentiality', 'Confidentiality'], ['liability', 'Liability'], ['closing', 'Closing'],
] as const

export const LICENSE_SECTIONS = [
  ['parties', 'Parties'], ['subject', 'Software'], ['fees', 'Fees'], ['term', 'Term'],
  ['confidentiality', 'Confidentiality'], ['liability', 'Liability'], ['closing', 'Closing'],
] as const

export const PRENUP_SECTIONS = [
  ['parties', 'Parties'], ['property', 'Property'], ['support', 'Support'],
  ['death', 'Death'], ['disclosure', 'Disclosure'], ['closing', 'Closing'],
] as const

export function commercialIssueSection(id: string): string {
  if (id === 'provider' || id === 'customer' || id === 'effective-date') return 'parties'
  if (id === 'service' || id === 'software') return 'subject'
  if (id === 'fee-mode' || id === 'fee-amount' || id === 'payment-days') return 'fees'
  if (id === 'term-mode' || id === 'term-months' || id === 'end-date') return 'term'
  if (id === 'liability-mode' || id === 'liability-amount') return 'liability'
  if (id === 'governing-law') return 'closing'
  return 'closing'
}

export function prenupIssueSection(id: string): string {
  if (id === 'property-mode') return 'property'
  if (id === 'support-mode') return 'support'
  if (id === 'death-rights') return 'death'
  if (id === 'disclosure-mode' || id === 'party-a-assets' || id === 'party-b-assets' || id === 'party-a-debts' || id === 'party-b-debts') return 'disclosure'
  if (id === 'governing-law' || id.startsWith('custom-clause-')) return 'closing'
  return 'parties'
}

export function oneWayIssueSection(id: string): string {
  if (id === 'purpose') return 'purpose'
  if (id === 'term' || id === 'confidentiality') return 'term'
  if (id === 'governing-law') return 'closing'
  return 'parties'
}

export function ndaIssueSection(id: string): string {
  if (id === 'purpose') return 'purpose'
  if (id === 'term' || id === 'confidentiality') return 'term'
  if (id === 'governing-law') return 'closing'
  return 'parties'
}

export function servicesIssueSection(id: string): string {
  if (id === 'provider' || id === 'client' || id === 'effective-date') return 'parties'
  if (id === 'services') return 'services'
  if (id === 'fee-mode' || id === 'fee-amount' || id === 'payment-days') return 'fees'
  if (id === 'term-mode' || id === 'end-date') return 'term'
  if (id === 'confidentiality') return 'confidentiality'
  if (id === 'ip-mode') return 'ip'
  if (id === 'liability-mode' || id === 'liability-amount') return 'liability'
  return 'closing'
}

export function issueSection(id: string): string {
  if (id === 'dc-paper-spa') return 'closing'
  if (/testator/.test(id)) return 'matter'
  if (/executor|guardian|property|trust/.test(id)) return 'fiduciaries'
  if (/gift|residue|charity/.test(id) && id !== 'ultimate-fallback') return 'gifts'
  if (/nominal|contest/.test(id)) return 'contest'
  if (/debt|mortgage|personal|custom|funeral/.test(id)) return 'planning'
  return 'contingency'
}

