import type { ValidationIssue } from '../engine/validateOptions'
import type { DetectorFinding } from '../packs/schema'
import {
  DEPARTURE_CSS,
  NDA_AS_IS_SENTENCE,
  NDA_ASSIGNMENT_SENTENCE,
  NDA_ENTIRE_SENTENCE,
  NDA_INJUNCTION_SENTENCE,
  NDA_LICENSE_SENTENCE,
  departureFindings,
  onewayDepartures,
} from './standardTerms'

export interface OneWayOptions {
  discloserName: string
  recipientName: string
  purpose: string
  effectiveDate: string
  termMonths: number
  confidentialityMonths: number
  governingLaw: string
  chosenCourts: string
}

export function createDefaultOneWay(): OneWayOptions {
  return {
    discloserName: '',
    recipientName: '',
    purpose: '',
    effectiveDate: '',
    termMonths: 0,
    confidentialityMonths: 0,
    governingLaw: '',
    chosenCourts: '',
  }
}

export function validateOneWayOptions(opts: OneWayOptions): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const add = (id: string, message: string) => issues.push({ id, level: 'incomplete', message })
  if (!opts.discloserName.trim()) add('discloser', 'Discloser name is blank.')
  if (!opts.recipientName.trim()) add('recipient', 'Recipient name is blank.')
  if (!opts.purpose.trim()) add('purpose', 'Purpose is blank.')
  if (!opts.effectiveDate.trim()) add('effective-date', 'Effective date is blank.')
  if (!(opts.termMonths > 0)) add('term', 'Disclosure term is blank.')
  if (!(opts.confidentialityMonths > 0)) add('confidentiality', 'Confidentiality survival period is blank.')
  if (!opts.governingLaw.trim()) add('governing-law', 'Governing law is blank.')
  return issues
}

function filled(value: string, placeholder: string): string {
  const text = value.trim()
  return text || placeholder
}

function esc(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function oneWayTermSentence(opts: OneWayOptions): string | null {
  if (!(opts.termMonths > 0) || !(opts.confidentialityMonths > 0)) return null
  return `This agreement begins on the effective date and lasts ${opts.termMonths} months. Only Recipient owes this duty. Recipient will use Discloser's non-public information only for the purpose stated above and will not disclose it except to people who need it for that purpose and are bound to keep it confidential. This duty survives for ${opts.confidentialityMonths} months after this agreement ends. It does not cover information that is or becomes public through no fault of Recipient, that Recipient already knew without a duty to keep it confidential, that Recipient independently developed, or that Recipient must disclose by law.`
}

function lawSentence(opts: OneWayOptions): string | null {
  if (!opts.governingLaw.trim()) return null
  return `This agreement is governed by the law of ${opts.governingLaw.trim()}.`
}

function courtsSentence(opts: OneWayOptions): string | null {
  if (!opts.chosenCourts.trim()) return null
  return `The courts of ${opts.chosenCourts.trim()} decide disputes arising out of this agreement.`
}

interface Cue {
  id: string
  section: string
  title: string
  detail: string
  text: string
}

export function oneWayPositionCues(opts: OneWayOptions): Cue[] {
  const cues: Cue[] = []
  const add = (id: string, section: string, title: string, detail: string, text: string | null) => {
    if (text) cues.push({ id, section, title, detail, text })
  }
  add('draft-discloser', 'parties', 'Draft discloser is missing from the text', `The draft names ${opts.discloserName.trim()}, and that name is not in the agreement text.`, opts.discloserName.trim() || null)
  add('draft-recipient', 'parties', 'Draft recipient is missing from the text', `The draft names ${opts.recipientName.trim()}, and that name is not in the agreement text.`, opts.recipientName.trim() || null)
  add('draft-purpose', 'purpose', 'Draft purpose is missing from the text', 'The purpose in the draft does not appear in the agreement text.', opts.purpose.trim() || null)
  add('draft-effective-date', 'parties', 'Draft effective date is missing from the text', `The draft uses ${opts.effectiveDate.trim()}, and that date is not in the agreement text.`, opts.effectiveDate.trim() ? `as of ${opts.effectiveDate.trim()}` : null)
  add('draft-term', 'term', 'Draft confidentiality term is missing from the text', 'The confidentiality sentence in the draft does not appear in the agreement text.', oneWayTermSentence(opts))
  add('draft-governing-law', 'closing', 'Draft governing law is missing from the text', `The draft names ${opts.governingLaw.trim()}, and that governing law is not in the agreement text.`, lawSentence(opts))
  add('draft-courts', 'closing', 'Draft court is missing from the text', `The draft names ${opts.chosenCourts.trim()}, and that court is not in the agreement text.`, courtsSentence(opts))
  return cues
}

function article(title: string, body: string, usual?: string): string {
  if (!usual) return `<h2>Article — ${esc(title)}</h2>\n<p>${esc(body)}</p>`
  return `<h2>Article — ${esc(title)}</h2>
<p class="departs"><span class="departs-label">Different from the usual standard</span> ${esc(body)}</p>
<p class="departs-note">${esc(usual)}</p>`
}

const RETURN_SENTENCE = 'When this agreement ends, or sooner if Discloser asks in writing, Recipient will stop using Discloser\'s non-public information and return or destroy it, except for copies kept in ordinary backups or as the law requires. The duty continues to cover those copies.'

export function renderOneWayHtml(opts: OneWayOptions): string {
  const discloser = filled(opts.discloserName, '[DISCLOSER]')
  const recipient = filled(opts.recipientName, '[RECIPIENT]')
  const date = filled(opts.effectiveDate, '[EFFECTIVE DATE]')
  const purpose = filled(opts.purpose, '[PURPOSE]')
  const term = oneWayTermSentence(opts)
  const usual = onewayDepartures(term)[0]?.usual
  const courts = courtsSentence(opts)
  const issues = validateOneWayOptions(opts)
  const banner = issues.length
    ? `<section class="validation-banner"><p><strong>Unresolved issues</strong></p><ul>${issues.map((issue) => `<li><strong>${esc(issue.level)}</strong> — ${esc(issue.message)}</li>`).join('\n')}</ul></section>`
    : ''
  return `<article class="will-doc" data-document="oneway">
${banner}
<h1>One-way Nondisclosure Agreement</h1>
<p class="will-kicker">One-way nondisclosure agreement</p>
<p>This one-way nondisclosure agreement is entered into as of ${esc(date)} between ${esc(discloser)} (“Discloser”) and ${esc(recipient)} (“Recipient”).</p>
${article('Purpose', `Discloser may disclose non-public information to Recipient only for this purpose: ${purpose}`)}
${article('Confidentiality', term ?? '[CONFIDENTIALITY TERM NOT SELECTED]', term ? usual : undefined)}
${article('Return of Information', RETURN_SENTENCE)}
${article('No License', NDA_LICENSE_SENTENCE)}
${article('Information As Provided', NDA_AS_IS_SENTENCE)}
${article('Governing Law', lawSentence(opts) ?? '[GOVERNING LAW]')}
${courts ? article('Courts', courts) : ''}
${article('Injunction', NDA_INJUNCTION_SENTENCE)}
${article('Assignment', NDA_ASSIGNMENT_SENTENCE)}
${article('Entire Agreement', NDA_ENTIRE_SENTENCE)}
<h2>Signatures</h2>
<p>The parties sign this agreement as of the effective date.</p>
<div class="sig-line"><p>${esc(discloser)}</p><p>_______________________________</p><p class="muted">Signature</p><p class="muted">Date</p></div>
<div class="sig-line"><p>${esc(recipient)}</p><p>_______________________________</p><p class="muted">Signature</p><p class="muted">Date</p></div>
</article>`
}

export function renderOneWaySigningHtml(): string {
  return `<section class="signing-guide"><h1>Signing the one-way nondisclosure agreement</h1><ol><li>Print the agreement.</li><li>Each party signs and dates its own signature block.</li><li>Each party keeps a signed copy.</li></ol></section>`
}

export function buildOneWayPrintDocument(opts: OneWayOptions, includeGuide: boolean): string {
  const titleName = esc(opts.discloserName.trim() || opts.recipientName.trim() || 'untitled')
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>One-way nondisclosure agreement — ${titleName}</title>
<style>body{font-family:"Libre Caslon Text",Georgia,serif;color:#1a1a1a;line-height:1.45;max-width:720px;margin:2rem auto;padding:0 1.25rem}h1{text-align:center}h2{font-size:1.05rem;margin-top:1.4rem;border-bottom:1px solid #ccc}.will-kicker,.muted{color:#555;font-size:.85rem}.will-kicker{text-align:center;margin:-.5rem 0 1.5rem}.sig-line{margin:1.25rem 0}.validation-banner{border:1px solid #b45309;background:#fffbeb;padding:.75rem 1rem}.signing-guide{page-break-before:always}${DEPARTURE_CSS}</style>
</head><body>${renderOneWayHtml(opts)}${includeGuide ? renderOneWaySigningHtml() : ''}</body></html>`
}

export function runOneWayReview(text: string, draft: OneWayOptions, mode: { compareDraft?: boolean } = {}): DetectorFinding[] {
  if (!text.trim()) {
    return [{ id: 'empty', severity: 'clarify', title: 'No text provided', detail: 'Paste the agreement to run the checklist.' }]
  }
  const findings: DetectorFinding[] = []
  findings.push({
    id: 'signer-authority', severity: 'verify', title: 'Signer authority unverified', section: 'parties',
    detail: 'Confirm each signer can bind the named party. Extracted text does not show signing authority.',
  })
  const names = [draft.discloserName, draft.recipientName].map((name) => name.trim()).filter(Boolean)
  const named = names.length === 2 && names.every((name) => text.toLowerCase().includes(name.toLowerCase()))
  if (!named && !/\bbetween\b/i.test(text)) {
    findings.push({ id: 'parties-missing', severity: 'add', title: 'Both parties are not identified', section: 'parties', detail: 'Name the discloser and the recipient.' })
  }
  if (!/\bpurpose\b/i.test(text)) {
    findings.push({ id: 'purpose-missing', severity: 'add', title: 'No purpose detected', section: 'purpose', detail: 'State why the discloser is sharing information.' })
  }
  if (!/\b(confidential|non-public information)\b/i.test(text)) {
    findings.push({ id: 'confidentiality-missing', severity: 'add', title: 'No confidentiality duty detected', section: 'term', detail: 'State the recipient\'s confidentiality duty, its term, and the exclusions.' })
  }
  if (!/\bonly recipient owes this duty\b/i.test(text)) {
    findings.push({ id: 'direction-missing', severity: 'add', title: 'One-way duty not detected', section: 'term', detail: 'State that only the recipient owes the confidentiality duty.' })
  }
  if (!/\b(effective date|months)\b/i.test(text)) {
    findings.push({ id: 'term-missing', severity: 'add', title: 'No term detected', section: 'term', detail: 'State how long disclosures may be made and how long the duty survives.' })
  }
  if (!/\b(governing law|governed by the law|laws of)\b/i.test(text)) {
    findings.push({ id: 'governing-law-missing', severity: 'add', title: 'No governing law detected', section: 'closing', detail: 'Name the governing law. The checklist does not supply one.' })
  }
  const signatureHits = [...text.matchAll(/\b(?:signature|signed)\b|_{5,}|\/s\//gi)]
  if (signatureHits.length < 2) {
    const hit = signatureHits[0]
    findings.push({
      id: 'signatures-missing', severity: 'add', title: 'Two signature lines were not detected', section: 'closing',
      detail: 'Add a signature and date line for each party.',
      ...(hit ? { evidence: { start: hit.index, end: hit.index + hit[0].length, text: hit[0] } } : {}),
    })
  }
  findings.push(...departureFindings(text, onewayDepartures(oneWayTermSentence(draft))))
  if (mode.compareDraft) {
    for (const cue of oneWayPositionCues(draft)) {
      if (!text.toLowerCase().includes(cue.text.toLowerCase())) {
        findings.push({ id: cue.id, severity: 'update', title: cue.title, detail: cue.detail, section: cue.section })
      }
    }
  }
  const order: DetectorFinding['severity'][] = ['verify', 'update', 'clarify', 'add', 'soften']
  findings.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity))
  return findings
}
