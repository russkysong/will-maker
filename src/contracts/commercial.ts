import type { ValidationIssue } from '../engine/validateOptions'
import type { DetectorFinding } from '../packs/schema'
import { formatMoney } from './renderServices'
import type { LiabilityMode, ServicesClause } from './schema'
import {
  ASSIGNMENT_SENTENCE,
  AUTHORITY_SENTENCE,
  COMMERCIAL_CONFIDENTIALITY,
  DAMAGES_SENTENCE,
  DEPARTURE_CSS,
  DISCLAIMER_SENTENCE,
  ENTIRE_SENTENCE,
  INDEMNITY_SENTENCE,
  NOTICES_SENTENCE,
  RETURN_SENTENCE,
  commercialDepartures,
  departureFindings,
} from './standardTerms'

export type CommercialFeeMode = 'unset' | 'fixed' | 'recurring'
export type CommercialTermMode = 'unset' | 'months' | 'dated'

interface CommercialBase {
  providerName: string
  customerName: string
  effectiveDate: string
  feeMode: CommercialFeeMode
  fixedFee: number
  recurringFee: number
  paymentDays: number
  termMode: CommercialTermMode
  termMonths: number
  endDate: string
  liabilityMode: LiabilityMode
  liabilityCapAmount: number
  governingLaw: string
  chosenCourts: string
  customClauses: ServicesClause[]
}

export interface SaasOptions extends CommercialBase {
  serviceDescription: string
}

export interface LicenseOptions extends CommercialBase {
  softwareDescription: string
  /** Empty until stated. The draft does not invent a user cap. */
  useLimits: string
}

function blankBase(): CommercialBase {
  return {
    providerName: '',
    customerName: '',
    effectiveDate: '',
    feeMode: 'unset',
    fixedFee: 0,
    recurringFee: 0,
    paymentDays: 0,
    termMode: 'unset',
    termMonths: 0,
    endDate: '',
    liabilityMode: 'unset',
    liabilityCapAmount: 0,
    governingLaw: '',
    chosenCourts: '',
    customClauses: [],
  }
}

export function createDefaultSaas(): SaasOptions {
  return { ...blankBase(), serviceDescription: '' }
}

export function createDefaultLicense(): LicenseOptions {
  return { ...blankBase(), softwareDescription: '', useLimits: '' }
}

function validateBase(opts: CommercialBase, subject: string, subjectId: string, subjectMessage: string): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const add = (id: string, message: string) => issues.push({ id, level: 'incomplete', message })
  if (!opts.providerName.trim()) add('provider', 'Provider name is blank.')
  if (!opts.customerName.trim()) add('customer', 'Customer name is blank.')
  if (!opts.effectiveDate.trim()) add('effective-date', 'Effective date is blank.')
  if (!subject.trim()) add(subjectId, subjectMessage)
  if (opts.feeMode === 'unset') add('fee-mode', 'Select a fixed fee or a recurring fee.')
  else if (opts.feeMode === 'fixed' && !(opts.fixedFee > 0)) add('fee-amount', 'Fixed fee amount is blank.')
  else if (opts.feeMode === 'recurring' && !(opts.recurringFee > 0)) add('fee-amount', 'Recurring fee amount is blank.')
  if (opts.feeMode !== 'unset' && !(opts.paymentDays > 0)) add('payment-days', 'Payment period is blank.')
  if (opts.termMode === 'unset') add('term-mode', 'Select a number of months or an end date.')
  else if (opts.termMode === 'months' && !(opts.termMonths > 0)) add('term-months', 'Term length is blank.')
  else if (opts.termMode === 'dated' && !opts.endDate.trim()) add('end-date', 'End date is blank.')
  if (opts.liabilityMode === 'unset') add('liability-mode', 'Select a liability cap.')
  else if (opts.liabilityMode === 'stated_amount' && !(opts.liabilityCapAmount > 0)) add('liability-amount', 'Liability cap amount is blank.')
  if (!opts.governingLaw.trim()) add('governing-law', 'Governing law is blank.')
  for (const clause of opts.customClauses) {
    if (!clause.title.trim() || !clause.text.trim()) add(`custom-clause-${clause.id}`, 'Each custom article needs a title and text; complete or remove the article.')
  }
  return issues
}

export function validateSaasOptions(opts: SaasOptions): ValidationIssue[] {
  return validateBase(opts, opts.serviceDescription, 'service', 'Hosted service description is blank.')
}

export function validateLicenseOptions(opts: LicenseOptions): ValidationIssue[] {
  return validateBase(opts, opts.softwareDescription, 'software', 'Software description is blank.')
}

function esc(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function filled(value: string, placeholder: string): string {
  const text = value.trim()
  return text || placeholder
}

export function commercialFeeSentence(opts: CommercialBase): string | null {
  if (opts.feeMode === 'unset' || !(opts.paymentDays > 0)) return null
  const amount = opts.feeMode === 'fixed' ? opts.fixedFee : opts.recurringFee
  if (!(amount > 0)) return null
  const price = opts.feeMode === 'fixed' ? `a fixed fee of ${formatMoney(amount)}` : `a recurring fee of ${formatMoney(amount)}`
  return `Customer will pay Provider ${price}. Customer will pay undisputed amounts within ${opts.paymentDays} days after receiving an invoice.`
}

export function commercialTermSentence(opts: CommercialBase): string | null {
  if (opts.termMode === 'months' && opts.termMonths > 0) {
    return `This Agreement begins on the effective date and ends ${opts.termMonths} months later.`
  }
  if (opts.termMode === 'dated' && opts.endDate.trim()) {
    return `This Agreement begins on the effective date and ends on ${opts.endDate.trim()}.`
  }
  return null
}

export function commercialLiabilitySentence(opts: CommercialBase): string | null {
  if (opts.liabilityMode === 'fees_paid') {
    return "Each party's aggregate liability arising out of this Agreement is limited to the fees Customer paid Provider under this Agreement."
  }
  if (opts.liabilityMode === 'stated_amount' && opts.liabilityCapAmount > 0) {
    return `Each party's aggregate liability arising out of this Agreement is limited to ${formatMoney(opts.liabilityCapAmount)}.`
  }
  return null
}

function lawSentence(opts: CommercialBase): string | null {
  if (!opts.governingLaw.trim()) return null
  return `This Agreement is governed by the law of ${opts.governingLaw.trim()}.`
}

function courtsSentence(opts: CommercialBase): string | null {
  if (!opts.chosenCourts.trim()) return null
  return `The courts of ${opts.chosenCourts.trim()} decide disputes arising out of this Agreement.`
}

export interface CommercialCue {
  id: string
  section: string
  title: string
  detail: string
  text: string
}

function cues(prefix: 'saas' | 'license', opts: CommercialBase, subject: string, useLimits: string | null): CommercialCue[] {
  const out: CommercialCue[] = []
  const add = (id: string, section: string, title: string, detail: string, text: string | null) => {
    if (text) out.push({ id: `${prefix}-${id}`, section, title, detail, text })
  }
  add('provider', 'parties', 'Draft provider is missing from the text', `The draft names ${opts.providerName.trim()}, and that name is not in the agreement text.`, opts.providerName.trim() || null)
  add('customer', 'parties', 'Draft customer is missing from the text', `The draft names ${opts.customerName.trim()}, and that name is not in the agreement text.`, opts.customerName.trim() || null)
  add('date', 'parties', 'Draft effective date is missing from the text', `The draft uses ${opts.effectiveDate.trim()}, and that date is not in the agreement text.`, opts.effectiveDate.trim() ? `as of ${opts.effectiveDate.trim()}` : null)
  add('subject', 'subject', 'Draft description is missing from the text', 'The description in the draft does not appear in the agreement text.', subject.trim() || null)
  add('use', 'subject', 'Draft use limit is missing from the text', 'The use limit in the draft does not appear in the agreement text.', useLimits)
  add('fee', 'fees', 'Draft fee is missing from the text', 'The fee sentence in the draft does not appear in the agreement text.', commercialFeeSentence(opts))
  add('term', 'term', 'Draft term is missing from the text', 'The term sentence in the draft does not appear in the agreement text.', commercialTermSentence(opts))
  add('liability', 'liability', 'Draft liability cap is missing from the text', 'The liability sentence in the draft does not appear in the agreement text.', commercialLiabilitySentence(opts))
  add('law', 'closing', 'Draft governing law is missing from the text', `The draft names ${opts.governingLaw.trim()}, and that governing law is not in the agreement text.`, lawSentence(opts))
  add('courts', 'closing', 'Draft court is missing from the text', `The draft names ${opts.chosenCourts.trim()}, and that court is not in the agreement text.`, courtsSentence(opts))
  for (const clause of opts.customClauses) {
    const text = clause.text.trim()
    if (!text) continue
    add(`custom-${clause.id}`, 'closing', 'Draft custom article is missing from the text', `“${clause.title.trim() || 'Custom article'}” from the draft does not appear in the agreement text.`, text)
  }
  return out
}

function article(title: string, body: string, usual?: string): string {
  if (!usual) return `<h2>Article — ${esc(title)}</h2>\n<p>${esc(body)}</p>`
  return `<h2>Article — ${esc(title)}</h2>
<p class="departs"><span class="departs-label">Different from the usual standard</span> ${esc(body)}</p>
<p class="departs-note">${esc(usual)}</p>`
}

function renderCommercial(opts: CommercialBase, kind: 'saas' | 'license', subjectLabel: string, subject: string, useLimits: string | null, issues: ValidationIssue[]): string {
  const provider = filled(opts.providerName, '[PROVIDER]')
  const customer = filled(opts.customerName, '[CUSTOMER]')
  const date = filled(opts.effectiveDate, '[EFFECTIVE DATE]')
  const departures = commercialDepartures(kind, {
    liability: commercialLiabilitySentence(opts),
    liabilityMode: opts.liabilityMode,
    term: commercialTermSentence(opts),
  })
  const usual = (id: string) => departures.find((item) => item.id === id)?.usual
  const banner = issues.length
    ? `<section class="validation-banner"><p><strong>Unresolved issues</strong></p><ul>${issues.map((issue) => `<li><strong>${esc(issue.level)}</strong> — ${esc(issue.message)}</li>`).join('\n')}</ul></section>`
    : ''
  const custom = opts.customClauses.map((clause) => {
    const title = filled(clause.title, '[CUSTOM ARTICLE TITLE]')
    const text = clause.text.trim() ? clause.text.trim() : '[CUSTOM ARTICLE TEXT REQUIRED]'
    return `<h2>Article — ${esc(title)}</h2>\n<p>${esc(text).replace(/\r?\n/g, '<br/>')}</p>`
  }).join('\n')
  const courts = courtsSentence(opts)
  const kicker = kind === 'saas' ? 'Cloud service agreement' : 'Software license'
  const title = kind === 'saas' ? 'Cloud Service Agreement' : 'Software License'
  const intro = kind === 'saas'
    ? `This cloud service agreement is entered into as of ${esc(date)} between ${esc(provider)} (“Provider”) and ${esc(customer)} (“Customer”).`
    : `This software license is entered into as of ${esc(date)} between ${esc(provider)} (“Provider”) and ${esc(customer)} (“Customer”). Provider licenses software that Customer receives. This license is not access to a hosted service.`
  return `<article class="will-doc" data-document="${kind}">
${banner}
<h1>${title}</h1>
<p class="will-kicker">${kicker}</p>
<p>${intro}</p>
${article('Authority', AUTHORITY_SENTENCE)}
${article(subjectLabel, subject)}
${useLimits === null ? '' : article('Use', useLimits)}
${article('Fees', commercialFeeSentence(opts) ?? '[FEE NOT SELECTED]')}
${article('Term', commercialTermSentence(opts) ?? '[TERM NOT SELECTED]', commercialTermSentence(opts) ? usual(`${kind}-term-usual`) : undefined)}
${article('Confidentiality', COMMERCIAL_CONFIDENTIALITY, usual(`${kind}-confidentiality-usual`))}
${article('Return of Information', RETURN_SENTENCE)}
${article('Liability', commercialLiabilitySentence(opts) ?? '[LIABILITY CAP NOT SELECTED]', commercialLiabilitySentence(opts) ? usual(`${kind}-liability-usual`) : undefined)}
${article('Damages', DAMAGES_SENTENCE)}
${article('Warranty Disclaimer', DISCLAIMER_SENTENCE)}
${article('Indemnity', INDEMNITY_SENTENCE, usual(`${kind}-indemnity-usual`))}
${article('Governing Law', lawSentence(opts) ?? '[GOVERNING LAW]')}
${courts ? article('Courts', courts) : ''}
${article('Assignment', ASSIGNMENT_SENTENCE)}
${article('Entire Agreement', ENTIRE_SENTENCE)}
${article('Notices', NOTICES_SENTENCE)}
${custom}
<h2>Signatures</h2>
<p>The parties sign this Agreement as of the effective date.</p>
<div class="sig-line"><p>Provider: ${esc(provider)}</p><p>_______________________________</p><p class="muted">Signature</p><p class="muted">Date</p></div>
<div class="sig-line"><p>Customer: ${esc(customer)}</p><p>_______________________________</p><p class="muted">Signature</p><p class="muted">Date</p></div>
</article>`
}

export function renderSaasHtml(opts: SaasOptions): string {
  const subject = `Provider will make this hosted service available to Customer: ${filled(opts.serviceDescription, '[SERVICE NOT STATED]')}`
  return renderCommercial(opts, 'saas', 'Service', subject, null, validateSaasOptions(opts))
}

export function renderLicenseHtml(opts: LicenseOptions): string {
  const subject = `Provider grants Customer a license to the software Customer receives: ${filled(opts.softwareDescription, '[SOFTWARE NOT STATED]')}`
  const use = opts.useLimits.trim() ? `Customer may use the software only as follows: ${opts.useLimits.trim()}` : '[USE LIMITS NOT STATED]'
  return renderCommercial(opts, 'license', 'Software', subject, use, validateLicenseOptions(opts))
}

function printDocument(title: string, body: string): string {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>${title}</title>
<style>body{font-family:"Libre Caslon Text",Georgia,serif;color:#1a1a1a;line-height:1.45;max-width:720px;margin:2rem auto;padding:0 1.25rem}h1{text-align:center}h2{font-size:1.05rem;margin-top:1.4rem;border-bottom:1px solid #ccc}.will-kicker,.muted{color:#555;font-size:.85rem}.will-kicker{text-align:center;margin:-.5rem 0 1.5rem}.sig-line{margin:1.25rem 0}.validation-banner{border:1px solid #b45309;background:#fffbeb;padding:.75rem 1rem}.signing-guide{page-break-before:always}${DEPARTURE_CSS}</style>
</head><body>${body}</body></html>`
}

export function renderSaasSigningHtml(): string {
  return `<section class="signing-guide"><h1>Signing the cloud service agreement</h1><ol><li>Print the agreement.</li><li>Each party signs and dates its own signature block.</li><li>Each party keeps a signed copy.</li></ol></section>`
}

export function renderLicenseSigningHtml(): string {
  return `<section class="signing-guide"><h1>Signing the software license</h1><ol><li>Print the license.</li><li>Each party signs and dates its own signature block.</li><li>Each party keeps a signed copy.</li></ol></section>`
}

export function buildSaasPrintDocument(opts: SaasOptions, includeGuide: boolean): string {
  const name = esc(opts.providerName.trim() || opts.customerName.trim() || 'untitled')
  return printDocument(`Cloud service agreement — ${name}`, `${renderSaasHtml(opts)}${includeGuide ? renderSaasSigningHtml() : ''}`)
}

export function buildLicensePrintDocument(opts: LicenseOptions, includeGuide: boolean): string {
  const name = esc(opts.providerName.trim() || opts.customerName.trim() || 'untitled')
  return printDocument(`Software license — ${name}`, `${renderLicenseHtml(opts)}${includeGuide ? renderLicenseSigningHtml() : ''}`)
}

function runCommercialReview(
  kind: 'saas' | 'license',
  text: string,
  opts: CommercialBase,
  subject: string,
  useLimits: string | null,
  mode: { compareDraft?: boolean },
): DetectorFinding[] {
  if (!text.trim()) {
    return [{ id: 'empty', severity: 'clarify', title: 'No text provided', detail: 'Paste the agreement to run the checklist.' }]
  }
  const findings: DetectorFinding[] = []
  const push = (id: string, severity: DetectorFinding['severity'], title: string, detail: string, section?: string, evidence?: DetectorFinding['evidence']) => {
    findings.push({ id, severity, title, detail, section, ...(evidence ? { evidence } : {}) })
  }
  push('signer-authority', 'verify', 'Signer authority unverified', 'Confirm each signer can bind the named party. Extracted text does not show signing authority.', 'parties')
  push('master-agreement', 'verify', 'Check for a controlling order or master agreement', 'Check whether an order form or an earlier master agreement controls this document.', 'parties')
  if (!/\bprovider\b/i.test(text) || !/\bcustomer\b/i.test(text)) {
    push('parties-missing', 'add', 'Provider and customer are not both identified', 'Identify the provider and the customer.', 'parties')
  }
  const subjectPattern = kind === 'saas' ? /\bhosted service\b/i : /\blicense to the software\b/i
  if (!subjectPattern.test(text)) {
    push('subject-missing', 'add', kind === 'saas' ? 'No hosted service detected' : 'No software license detected', kind === 'saas' ? 'Describe the hosted service.' : 'Describe the software the customer receives.', 'subject')
  }
  if (!/\b(fixed fee|recurring fee|receiving an invoice)\b/i.test(text)) {
    push('fees-missing', 'add', 'No fee terms detected', 'State the fee and when it is paid.', 'fees')
  }
  if (!/\b(ends \d+ months later|ends on)\b/i.test(text)) {
    push('term-missing', 'add', 'No term detected', 'State when the agreement ends. The checklist does not add a renewal.', 'term')
  }
  if (!/\bnon-public information\b/i.test(text)) {
    push('confidentiality-missing', 'add', 'No confidentiality duty detected', 'State the confidentiality duty and its exclusions.', 'confidentiality')
  }
  if (!/\bliabilit/i.test(text)) {
    push('liability-missing', 'add', 'No liability cap detected', 'State the liability cap. The checklist does not supply one.', 'liability')
  }
  if (!/\b(governing law|governed by the law|laws of)\b/i.test(text)) {
    push('governing-law-missing', 'add', 'No governing law detected', 'Name the governing law. The checklist does not supply one.', 'closing')
  }
  const signatureHits = [...text.matchAll(/\b(?:signature|signed)\b|_{5,}|\/s\//gi)]
  if (signatureHits.length < 2) {
    const hit = signatureHits[0]
    push('signatures-missing', 'add', 'Two signature lines were not detected', 'Add a signature and date line for the provider and for the customer.', 'closing', hit ? { start: hit.index, end: hit.index + hit[0].length, text: hit[0] } : undefined)
  }
  findings.push(...departureFindings(text, commercialDepartures(kind, {
    liability: commercialLiabilitySentence(opts),
    liabilityMode: opts.liabilityMode,
    term: commercialTermSentence(opts),
  })))
  if (mode.compareDraft) {
    for (const cue of cues(kind, opts, subject, useLimits)) {
      if (!text.toLowerCase().includes(cue.text.toLowerCase())) {
        push(cue.id, 'update', cue.title, cue.detail, cue.section)
      }
    }
  }
  const order: DetectorFinding['severity'][] = ['verify', 'update', 'clarify', 'add', 'soften']
  findings.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity))
  return findings
}

export function runSaasReview(text: string, draft: SaasOptions, mode: { compareDraft?: boolean } = {}): DetectorFinding[] {
  return runCommercialReview('saas', text, draft, draft.serviceDescription, null, mode)
}

export function runLicenseReview(text: string, draft: LicenseOptions, mode: { compareDraft?: boolean } = {}): DetectorFinding[] {
  return runCommercialReview('license', text, draft, draft.softwareDescription, draft.useLimits.trim() || null, mode)
}
