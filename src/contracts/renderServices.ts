import type { ServicesOptions } from './schema'
import {
  ASSIGNMENT_SENTENCE,
  AUTHORITY_SENTENCE,
  DAMAGES_SENTENCE,
  DEPARTURE_CSS,
  DISCLAIMER_SENTENCE,
  ENTIRE_SENTENCE,
  INDEMNITY_SENTENCE,
  NOTICES_SENTENCE,
  PERFORMANCE_SENTENCE,
  RETURN_SENTENCE,
  SUBCONTRACT_SENTENCE,
  SURVIVAL_SENTENCE,
  servicesDepartures,
} from './standardTerms'
import { validateServicesOptions } from './validateServices'

function esc(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function filled(value: string, placeholder: string): string {
  const text = value.trim()
  return text || placeholder
}

export function formatMoney(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`
}

function paragraph(text: string): string {
  return `<p>${esc(text)}</p>`
}

export interface PositionCue {
  id: string
  section: string
  title: string
  detail: string
  text: string
}

function feeSentence(opts: ServicesOptions): string | null {
  if (opts.feeMode === 'unset' || !(opts.paymentDays > 0)) return null
  const amount = opts.feeMode === 'fixed' ? opts.fixedFee : opts.hourlyRate
  if (!(amount > 0)) return null
  const price = opts.feeMode === 'fixed' ? `a fixed fee of ${formatMoney(amount)}` : `${formatMoney(amount)} per hour`
  return `Client will pay Provider ${price}. Client will pay undisputed amounts within ${opts.paymentDays} days after receiving an invoice.`
}

function termSentence(opts: ServicesOptions): string | null {
  if (opts.termMode === 'until_terminated') {
    return 'This Agreement begins on the effective date and continues until a party terminates it.'
  }
  if (opts.termMode === 'dated' && opts.endDate.trim()) {
    return `This Agreement begins on the effective date and ends on ${opts.endDate.trim()}, unless a party terminates it earlier.`
  }
  return null
}

export function confidentialitySentence(opts: ServicesOptions): string | null {
  if (!(opts.confidentialityMonths > 0)) return null
  return `Each party will use the other party's non-public information only to perform this Agreement and will not disclose it except to people who need it for that purpose and are bound to keep it confidential. This duty survives for ${opts.confidentialityMonths} months after this Agreement ends. It does not cover information that is or becomes public through no fault of the receiving party, that the receiving party already knew without a duty to keep it confidential, or that the receiving party independently developed.`
}

function ipSentence(opts: ServicesOptions): string | null {
  if (opts.ipMode === 'client_owns') {
    return 'Upon full payment of amounts then due, Client owns the deliverables Provider creates specifically for Client under this Agreement. Provider keeps its pre-existing materials and grants Client a license to use those materials only as they are incorporated in the deliverables.'
  }
  if (opts.ipMode === 'provider_licenses') {
    return "Provider owns the deliverables and grants Client a license to use them for Client's internal business. Provider keeps its pre-existing materials."
  }
  return null
}

export function liabilitySentence(opts: ServicesOptions): string | null {
  if (opts.liabilityMode === 'fees_paid') {
    return "Each party's aggregate liability arising out of this Agreement is limited to the fees Client paid Provider under this Agreement."
  }
  if (opts.liabilityMode === 'stated_amount' && opts.liabilityCapAmount > 0) {
    return `Each party's aggregate liability arising out of this Agreement is limited to ${formatMoney(opts.liabilityCapAmount)}.`
  }
  return null
}

function terminationSentence(opts: ServicesOptions): string | null {
  if (!(opts.terminationNoticeDays > 0)) return null
  return `Either party may terminate this Agreement by written notice given at least ${opts.terminationNoticeDays} days in advance. Client will pay Provider for services performed through the end of the Agreement.`
}

function governingSentence(opts: ServicesOptions): string | null {
  if (!opts.governingLaw.trim()) return null
  return `This Agreement is governed by the law of ${opts.governingLaw.trim()}.`
}

function courtsSentence(opts: ServicesOptions): string | null {
  if (!opts.chosenCourts.trim()) return null
  return `The courts of ${opts.chosenCourts.trim()} decide disputes arising out of this Agreement.`
}

export function servicesPositionCues(opts: ServicesOptions): PositionCue[] {
  const cues: PositionCue[] = []
  const add = (id: string, section: string, title: string, detail: string, text: string | null) => {
    if (text) cues.push({ id, section, title, detail, text })
  }
  add('draft-provider', 'parties', 'Draft provider is missing from the text', `The draft names ${opts.providerName.trim()}, and that name is not in the agreement text.`, opts.providerName.trim() || null)
  add('draft-client', 'parties', 'Draft client is missing from the text', `The draft names ${opts.clientName.trim()}, and that name is not in the agreement text.`, opts.clientName.trim() || null)
  add('draft-effective-date', 'parties', 'Draft effective date is missing from the text', `The draft uses ${opts.effectiveDate.trim()}, and that date is not in the agreement text.`, opts.effectiveDate.trim() ? `as of ${opts.effectiveDate.trim()}` : null)
  add('draft-services', 'services', 'Draft services description is missing from the text', 'The services description in the draft does not appear in the agreement text.', opts.servicesDescription.trim() || null)
  add('draft-fee', 'fees', 'Draft fee is missing from the text', 'The fee sentence in the draft does not appear in the agreement text.', feeSentence(opts))
  add('draft-term', 'term', 'Draft term is missing from the text', 'The term sentence in the draft does not appear in the agreement text.', termSentence(opts))
  add('draft-confidentiality', 'confidentiality', 'Draft confidentiality period is missing from the text', 'The confidentiality sentence in the draft does not appear in the agreement text.', confidentialitySentence(opts))
  add('draft-ip', 'ip', 'Draft intellectual-property position is missing from the text', 'The intellectual-property sentence in the draft does not appear in the agreement text.', ipSentence(opts))
  add('draft-liability', 'liability', 'Draft liability cap is missing from the text', 'The liability sentence in the draft does not appear in the agreement text.', liabilitySentence(opts))
  add('draft-termination', 'closing', 'Draft termination notice is missing from the text', 'The termination sentence in the draft does not appear in the agreement text.', terminationSentence(opts))
  add('draft-governing-law', 'closing', 'Draft governing law is missing from the text', `The draft names ${opts.governingLaw.trim()}, and that governing law is not in the agreement text.`, governingSentence(opts))
  add('draft-courts', 'closing', 'Draft court is missing from the text', `The draft names ${opts.chosenCourts.trim()}, and that court is not in the agreement text.`, courtsSentence(opts))
  for (const clause of opts.customClauses) {
    const text = clause.text.trim()
    if (!text) continue
    add(`draft-custom-${clause.id}`, 'closing', 'Draft custom article is missing from the text', `“${clause.title.trim() || 'Custom article'}” from the draft does not appear in the agreement text.`, text)
  }
  return cues
}

function article(title: string, body: string, usual?: string): string {
  if (!usual) return `<h2>Article — ${esc(title)}</h2>\n${paragraph(body)}`
  return `<h2>Article — ${esc(title)}</h2>
<p class="departs"><span class="departs-label">Different from the usual standard</span> ${esc(body)}</p>
<p class="departs-note">${esc(usual)}</p>`
}

function signatureBlocks(opts: ServicesOptions): string {
  const provider = esc(filled(opts.providerName, '[PROVIDER]'))
  const client = esc(filled(opts.clientName, '[CLIENT]'))
  return `<h2>Signatures</h2>
<p>The parties sign this Agreement as of the effective date.</p>
<div class="sig-line"><p>Provider: ${provider}</p><p>_______________________________</p><p class="muted">Signature</p><p class="muted">Date</p></div>
<div class="sig-line"><p>Client: ${client}</p><p>_______________________________</p><p class="muted">Signature</p><p class="muted">Date</p></div>`
}

function validationBanner(opts: ServicesOptions): string {
  const issues = validateServicesOptions(opts)
  if (!issues.length) return ''
  const items = issues.map((issue) => `<li><strong>${esc(issue.level)}</strong> — ${esc(issue.message)}</li>`).join('\n')
  return `<section class="validation-banner"><p><strong>Unresolved issues</strong></p><ul>${items}</ul></section>`
}

export function renderServicesHtml(opts: ServicesOptions): string {
  const provider = filled(opts.providerName, '[PROVIDER]')
  const client = filled(opts.clientName, '[CLIENT]')
  const date = filled(opts.effectiveDate, '[EFFECTIVE DATE]')
  const services = filled(opts.servicesDescription, '[SERVICES DESCRIPTION]')
  const fee = feeSentence(opts) ?? '[FEE NOT SELECTED]'
  const term = termSentence(opts) ?? '[TERM NOT SELECTED]'
  const confidentiality = confidentialitySentence(opts) ?? '[CONFIDENTIALITY SURVIVAL MONTHS]'
  const ip = ipSentence(opts) ?? '[DELIVERABLE OWNERSHIP NOT SELECTED]'
  const liability = liabilitySentence(opts) ?? '[LIABILITY CAP NOT SELECTED]'
  const termination = terminationSentence(opts) ?? '[TERMINATION NOTICE NOT SELECTED]'
  const governing = governingSentence(opts) ?? '[GOVERNING LAW]'
  const courts = courtsSentence(opts)
  const departures = servicesDepartures({
    confidentiality: confidentialitySentence(opts),
    liability: liabilitySentence(opts),
    liabilityMode: opts.liabilityMode,
  })
  const usual = (id: string) => departures.find((item) => item.id === id)?.usual
  const custom = opts.customClauses.map((clause) => {
    const title = filled(clause.title, '[CUSTOM ARTICLE TITLE]')
    const text = clause.text.trim() ? clause.text.trim() : '[CUSTOM ARTICLE TEXT REQUIRED]'
    return `<h2>Article — ${esc(title)}</h2>\n<p>${esc(text).replace(/\r?\n/g, '<br/>')}</p>`
  }).join('\n')

  return `<article class="will-doc" data-document="services">
${validationBanner(opts)}
<h1>Professional Services Agreement</h1>
<p class="will-kicker">Professional services agreement</p>
<p>This Professional Services Agreement is entered into as of ${esc(date)} between ${esc(provider)} (“Provider”) and ${esc(client)} (“Client”).</p>
${article('Authority', AUTHORITY_SENTENCE)}
${article('Services', `Provider will perform these services: ${services}`)}
${article('Fees', fee)}
${article('Term', term)}
${article('Confidentiality', confidentiality, confidentialitySentence(opts) ? usual('services-confidentiality-usual') : undefined)}
${article('Return of Information', RETURN_SENTENCE)}
${article('Intellectual Property', ip)}
${article('Liability', liability, liabilitySentence(opts) ? usual('services-liability-usual') : undefined)}
${article('Damages', DAMAGES_SENTENCE)}
${article('Performance', PERFORMANCE_SENTENCE, usual('services-performance-usual'))}
${article('Warranty Disclaimer', DISCLAIMER_SENTENCE)}
${article('Indemnity', INDEMNITY_SENTENCE, usual('services-indemnity-usual'))}
${article('Termination', termination)}
${article('Governing Law', governing)}
${courts ? article('Courts', courts) : ''}
${article('Subcontractors', SUBCONTRACT_SENTENCE)}
${article('Assignment', ASSIGNMENT_SENTENCE)}
${article('Entire Agreement', ENTIRE_SENTENCE)}
${article('Notices', NOTICES_SENTENCE)}
${article('Survival', SURVIVAL_SENTENCE)}
${custom}
${signatureBlocks(opts)}
</article>`
}

export function renderServicesSigningHtml(opts: ServicesOptions): string {
  return `<section class="signing-guide">
<h1>Signing the services agreement</h1>
<ol>
<li>Print the agreement.</li>
<li>Each party signs and dates its own signature block.</li>
<li>Each party keeps a signed copy.</li>
</ol>
${signatureBlocks(opts)}
</section>`
}

export function buildServicesPrintDocument(opts: ServicesOptions, includeGuide: boolean): string {
  const titleName = esc(opts.providerName.trim() || opts.clientName.trim() || 'untitled')
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>Services agreement — ${titleName}</title>
<style>
  body { font-family: "Libre Caslon Text", Georgia, serif; color: #1a1a1a; line-height: 1.45; max-width: 720px; margin: 2rem auto; padding: 0 1.25rem; }
  h1 { text-align: center; font-size: 1.45rem; font-weight: 600; }
  h2 { font-size: 1.05rem; margin-top: 1.4rem; border-bottom: 1px solid #ccc; padding-bottom: 0.2rem; }
  .will-kicker, .muted { color: #555; font-size: 0.85rem; }
  .will-kicker { text-align: center; margin: -0.5rem 0 1.5rem; }
  .sig-line { margin: 1.25rem 0; }
  .validation-banner { border: 1px solid #b45309; background: #fffbeb; padding: 0.75rem 1rem; margin-bottom: 1.25rem; font-size: 0.9rem; }
  .signing-guide { page-break-before: always; margin-top: 3rem; }
  ${DEPARTURE_CSS}
  @media print { body { margin: 0; max-width: none; } }
</style>
</head>
<body>
${renderServicesHtml(opts)}
${includeGuide ? renderServicesSigningHtml(opts) : ''}
</body>
</html>`
}
