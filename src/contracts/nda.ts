import type { ValidationIssue } from '../engine/validateOptions'
import type { DetectorFinding } from '../packs/schema'
import {
  DEPARTURE_CSS,
  NDA_AS_IS_SENTENCE,
  NDA_ASSIGNMENT_SENTENCE,
  NDA_ENTIRE_SENTENCE,
  NDA_INJUNCTION_SENTENCE,
  NDA_LICENSE_SENTENCE,
  NDA_RETURN_SENTENCE,
  departureFindings,
  ndaDepartures,
} from './standardTerms'

export interface NdaOptions {
  partyAName: string
  partyBName: string
  purpose: string
  effectiveDate: string
  /** Months during which the parties may disclose information. 0 means unset. */
  termMonths: number
  /** Months the duty survives after the term. 0 means unset. */
  confidentialityMonths: number
  governingLaw: string
  /** Empty until stated. The draft does not choose a court. */
  chosenCourts: string
}

export function createDefaultNda(): NdaOptions {
  return {
    partyAName: '',
    partyBName: '',
    purpose: '',
    effectiveDate: '',
    termMonths: 0,
    confidentialityMonths: 0,
    governingLaw: '',
    chosenCourts: '',
  }
}

export function validateNdaOptions(opts: NdaOptions): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const add = (id: string, message: string) => issues.push({ id, level: 'incomplete', message })
  if (!opts.partyAName.trim()) add('party-a', 'First party name is blank.')
  if (!opts.partyBName.trim()) add('party-b', 'Second party name is blank.')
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

export interface NdaCue {
  id: string
  section: string
  title: string
  detail: string
  text: string
}

function termSentence(opts: NdaOptions): string | null {
  if (!(opts.termMonths > 0) || !(opts.confidentialityMonths > 0)) return null
  return `This agreement begins on the effective date and lasts ${opts.termMonths} months. Each party will use the other's non-public information only for the purpose stated above and will not disclose it except to people who need it for that purpose and are bound to keep it confidential. This duty survives for ${opts.confidentialityMonths} months after this agreement ends. It does not cover information that is or becomes public through no fault of the receiving party, that the receiving party already knew without a duty to keep it confidential, that the receiving party independently developed, or that the receiving party must disclose by law.`
}

function lawSentence(opts: NdaOptions): string | null {
  if (!opts.governingLaw.trim()) return null
  return `This agreement is governed by the law of ${opts.governingLaw.trim()}.`
}

function courtsSentence(opts: NdaOptions): string | null {
  if (!opts.chosenCourts.trim()) return null
  return `The courts of ${opts.chosenCourts.trim()} decide disputes arising out of this agreement.`
}

export function ndaPositionCues(opts: NdaOptions): NdaCue[] {
  const cues: NdaCue[] = []
  const add = (id: string, section: string, title: string, detail: string, text: string | null) => {
    if (text) cues.push({ id, section, title, detail, text })
  }
  add('draft-party-a', 'parties', 'Draft first party is missing from the text', `The draft names ${opts.partyAName.trim()}, and that name is not in the agreement text.`, opts.partyAName.trim() || null)
  add('draft-party-b', 'parties', 'Draft second party is missing from the text', `The draft names ${opts.partyBName.trim()}, and that name is not in the agreement text.`, opts.partyBName.trim() || null)
  add('draft-purpose', 'purpose', 'Draft purpose is missing from the text', 'The purpose in the draft does not appear in the agreement text.', opts.purpose.trim() || null)
  add('draft-effective-date', 'parties', 'Draft effective date is missing from the text', `The draft uses ${opts.effectiveDate.trim()}, and that date is not in the agreement text.`, opts.effectiveDate.trim() ? `as of ${opts.effectiveDate.trim()}` : null)
  add('draft-term', 'term', 'Draft confidentiality term is missing from the text', 'The confidentiality sentence in the draft does not appear in the agreement text.', termSentence(opts))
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

export function renderNdaHtml(opts: NdaOptions): string {
  const a = filled(opts.partyAName, '[PARTY A]')
  const b = filled(opts.partyBName, '[PARTY B]')
  const date = filled(opts.effectiveDate, '[EFFECTIVE DATE]')
  const purpose = filled(opts.purpose, '[PURPOSE]')
  const term = termSentence(opts) ?? '[CONFIDENTIALITY TERM NOT SELECTED]'
  const law = lawSentence(opts) ?? '[GOVERNING LAW]'
  const courts = courtsSentence(opts)
  const usual = ndaDepartures(termSentence(opts))[0]?.usual
  const issues = validateNdaOptions(opts)
  const banner = issues.length
    ? `<section class="validation-banner"><p><strong>Unresolved issues</strong></p><ul>${issues.map((issue) => `<li><strong>${esc(issue.level)}</strong> — ${esc(issue.message)}</li>`).join('\n')}</ul></section>`
    : ''
  return `<article class="will-doc" data-document="nda">
${banner}
<h1>Mutual Nondisclosure Agreement</h1>
<p class="will-kicker">Mutual nondisclosure agreement</p>
<p>This mutual nondisclosure agreement is entered into as of ${esc(date)} between ${esc(a)} and ${esc(b)}.</p>
${article('Purpose', `The parties may disclose non-public information to each other only for this purpose: ${purpose}`)}
${article('Confidentiality', term, termSentence(opts) ? usual : undefined)}
${article('Return of Information', NDA_RETURN_SENTENCE)}
${article('No License', NDA_LICENSE_SENTENCE)}
${article('Information As Provided', NDA_AS_IS_SENTENCE)}
${article('Governing Law', law)}
${courts ? article('Courts', courts) : ''}
${article('Injunction', NDA_INJUNCTION_SENTENCE)}
${article('Assignment', NDA_ASSIGNMENT_SENTENCE)}
${article('Entire Agreement', NDA_ENTIRE_SENTENCE)}
<h2>Signatures</h2>
<p>The parties sign this agreement as of the effective date.</p>
<div class="sig-line"><p>${esc(a)}</p><p>_______________________________</p><p class="muted">Signature</p><p class="muted">Date</p></div>
<div class="sig-line"><p>${esc(b)}</p><p>_______________________________</p><p class="muted">Signature</p><p class="muted">Date</p></div>
</article>`
}

export function renderNdaSigningHtml(): string {
  return `<section class="signing-guide"><h1>Signing the nondisclosure agreement</h1><ol><li>Print the agreement.</li><li>Each party signs and dates its own signature block.</li><li>Each party keeps a signed copy.</li></ol></section>`
}

export function buildNdaPrintDocument(opts: NdaOptions, includeGuide: boolean): string {
  const titleName = esc(opts.partyAName.trim() || opts.partyBName.trim() || 'untitled')
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>Nondisclosure agreement — ${titleName}</title>
<style>body{font-family:"Libre Caslon Text",Georgia,serif;color:#1a1a1a;line-height:1.45;max-width:720px;margin:2rem auto;padding:0 1.25rem}h1{text-align:center}h2{font-size:1.05rem;margin-top:1.4rem;border-bottom:1px solid #ccc}.will-kicker,.muted{color:#555;font-size:.85rem}.will-kicker{text-align:center;margin:-.5rem 0 1.5rem}.sig-line{margin:1.25rem 0}.validation-banner{border:1px solid #b45309;background:#fffbeb;padding:.75rem 1rem}.signing-guide{page-break-before:always}${DEPARTURE_CSS}</style>
</head><body>${renderNdaHtml(opts)}${includeGuide ? renderNdaSigningHtml() : ''}</body></html>`
}

export function runNdaReview(text: string, draft: NdaOptions, mode: { compareDraft?: boolean } = {}): DetectorFinding[] {
  if (!text.trim()) {
    return [{ id: 'empty', severity: 'clarify', title: 'No text provided', detail: 'Paste the agreement to run the checklist.' }]
  }
  const findings: DetectorFinding[] = []
  findings.push({
    id: 'signer-authority', severity: 'verify', title: 'Signer authority unverified', section: 'parties',
    detail: 'Confirm each signer can bind the named party. Extracted text does not show signing authority.',
  })
  const names = [draft.partyAName, draft.partyBName].map((name) => name.trim()).filter(Boolean)
  const named = names.length === 2 && names.every((name) => text.toLowerCase().includes(name.toLowerCase()))
  if (!named && !/\bbetween\b/i.test(text)) {
    findings.push({
      id: 'parties-missing', severity: 'add', title: 'Both parties are not identified', section: 'parties',
      detail: 'Name both parties to the nondisclosure agreement.',
    })
  }
  if (!/\b(purpose|in order to|to evaluate|to discuss)\b/i.test(text)) {
    findings.push({ id: 'purpose-missing', severity: 'add', title: 'No purpose detected', section: 'purpose', detail: 'State why the parties are sharing information.' })
  }
  if (!/\b(confidential|non-public information)\b/i.test(text)) {
    findings.push({ id: 'confidentiality-missing', severity: 'add', title: 'No confidentiality duty detected', section: 'term', detail: 'State the confidentiality duty, its term, and the exclusions.' })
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
  findings.push(...departureFindings(text, ndaDepartures(termSentence(draft))))
  if (mode.compareDraft) {
    for (const cue of ndaPositionCues(draft)) {
      if (!text.toLowerCase().includes(cue.text.toLowerCase())) {
        findings.push({ id: cue.id, severity: 'update', title: cue.title, detail: cue.detail, section: cue.section })
      }
    }
  }
  const order: DetectorFinding['severity'][] = ['verify', 'update', 'clarify', 'add', 'soften']
  findings.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity))
  return findings
}
