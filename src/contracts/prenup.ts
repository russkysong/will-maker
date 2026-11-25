import type { ValidationIssue } from '../engine/validateOptions'
import type { DetectorFinding } from '../packs/schema'
import { DEPARTURE_CSS, departureFindings, type StandardDeparture } from './standardTerms'
import type { ServicesClause } from './schema'

export type PropertyMode = 'unset' | 'marital' | 'titled'
export type SupportMode = 'unset' | 'preserve' | 'waive'
export type DeathRightsMode = 'unset' | 'preserve' | 'waive'
export type DisclosureMode = 'unset' | 'schedules' | 'waive'

export interface PrenupOptions {
  partyAName: string
  partyBName: string
  governingLaw: string
  chosenCourts: string
  propertyMode: PropertyMode
  supportMode: SupportMode
  deathRightsMode: DeathRightsMode
  disclosureMode: DisclosureMode
  partyAAssets: string
  partyBAssets: string
  partyADebts: string
  partyBDebts: string
  customClauses: ServicesClause[]
}

export function createDefaultPrenup(): PrenupOptions {
  return {
    partyAName: '',
    partyBName: '',
    governingLaw: '',
    chosenCourts: '',
    propertyMode: 'unset',
    supportMode: 'unset',
    deathRightsMode: 'unset',
    disclosureMode: 'unset',
    partyAAssets: '',
    partyBAssets: '',
    partyADebts: '',
    partyBDebts: '',
    customClauses: [],
  }
}

export const PROPERTY_MARITAL_SENTENCE = 'Property a party owned before the marriage remains that party\'s separate property. Property a party receives by gift or inheritance during the marriage remains that party\'s separate property. Separate property becomes property of both parties only if the owning party puts it in both names by a signed writing. Other property acquired during the marriage is marital property.'
export const PROPERTY_TITLED_SENTENCE = 'Property a party owned before the marriage remains that party\'s separate property unless that party puts it in both names by a signed writing. Property acquired during the marriage belongs to the party in whose name it is titled. Property with no title belongs to the party who paid for it.'
export const PROPERTY_USUAL = 'The usual agreement keeps property owned before the marriage, and gifts and inheritances received during the marriage, separate. It treats other property acquired during the marriage as marital property.'

export const SUPPORT_PRESERVE_SENTENCE = 'Each party may seek spousal support to the extent the law allows when the parties separate or the marriage ends.'
export const SUPPORT_WAIVE_SENTENCE = 'Each party waives spousal support from the other. If that waiver would make a party eligible for public assistance at separation or when the marriage ends, a court may still require support to the extent needed to avoid that eligibility.'
export const SUPPORT_USUAL = 'The usual agreement leaves spousal support to the law that applies when the parties separate. A waiver does not control support needed to avoid public assistance.'

export const DEATH_PRESERVE_SENTENCE = 'This agreement does not waive either party\'s rights at the other\'s death, including a surviving spouse\'s elective share, homestead allowance, exempt property, and family allowance.'
export const DEATH_WAIVE_SENTENCE = 'Each party waives rights in the other\'s estate at death, including the elective share, homestead allowance, exempt property, and family allowance. This waiver does not change a beneficiary designation unless that designation is changed in the way the account or policy requires.'

export const DISCLOSURE_SCHEDULES_SENTENCE = 'The schedules at the end of this agreement list each party\'s assets and debts. Each party signs this agreement after reading those schedules.'
export const DISCLOSURE_WAIVE_SENTENCE = 'Each party expressly waives, in writing, any right to disclosure of the other party\'s property or financial obligations beyond the disclosure the other party has already given.'
export const DISCLOSURE_USUAL = 'The usual agreement attaches each party\'s schedule of assets and debts.'

export const CHILD_SUPPORT_SENTENCE = 'This agreement does not affect a child\'s right to support.'
export const DEBTS_SENTENCE = 'Each party remains solely responsible for debts that party incurred before the marriage and for debts that party incurs alone after the marriage. A debt in both names is the responsibility of both parties. Neither party will incur a debt in the other party\'s name without a signed writing.'
export const AMENDMENT_SENTENCE = 'A change to this agreement must be in a writing signed by both parties.'
export const ENTIRE_SENTENCE = 'This agreement, including its schedules, is the parties\' entire agreement about these subjects. It replaces earlier talks and writings about the same subjects.'

export function validatePrenupOptions(opts: PrenupOptions): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const add = (id: string, message: string) => issues.push({ id, level: 'incomplete', message })
  if (!opts.partyAName.trim()) add('party-a', 'First party name is blank.')
  if (!opts.partyBName.trim()) add('party-b', 'Second party name is blank.')
  if (opts.propertyMode === 'unset') add('property-mode', 'Property during the marriage is not selected.')
  if (opts.supportMode === 'unset') add('support-mode', 'Spousal support is not selected.')
  if (opts.deathRightsMode === 'unset') add('death-rights', 'Rights at death are not selected.')
  if (opts.disclosureMode === 'unset') add('disclosure-mode', 'Disclosure is not selected.')
  if (opts.disclosureMode === 'schedules') {
    if (!opts.partyAAssets.trim()) add('party-a-assets', 'First party assets are blank.')
    if (!opts.partyBAssets.trim()) add('party-b-assets', 'Second party assets are blank.')
    if (!opts.partyADebts.trim()) add('party-a-debts', 'First party debts are blank.')
    if (!opts.partyBDebts.trim()) add('party-b-debts', 'Second party debts are blank.')
  }
  if (!opts.governingLaw.trim()) add('governing-law', 'Governing law is blank.')
  for (const clause of opts.customClauses) {
    if (!clause.title.trim() || !clause.text.trim()) add(`custom-clause-${clause.id}`, 'Each custom article needs a title and text; complete or remove the article.')
  }
  return issues
}

function filled(value: string, placeholder: string): string {
  const text = value.trim()
  return text || placeholder
}

function esc(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function propertySentence(opts: PrenupOptions): string | null {
  if (opts.propertyMode === 'marital') return PROPERTY_MARITAL_SENTENCE
  if (opts.propertyMode === 'titled') return PROPERTY_TITLED_SENTENCE
  return null
}

export function supportSentence(opts: PrenupOptions): string | null {
  if (opts.supportMode === 'preserve') return SUPPORT_PRESERVE_SENTENCE
  if (opts.supportMode === 'waive') return SUPPORT_WAIVE_SENTENCE
  return null
}

export function deathSentence(opts: PrenupOptions): string | null {
  if (opts.deathRightsMode === 'preserve') return DEATH_PRESERVE_SENTENCE
  if (opts.deathRightsMode === 'waive') return DEATH_WAIVE_SENTENCE
  return null
}

export function disclosureSentence(opts: PrenupOptions): string | null {
  if (opts.disclosureMode === 'schedules') return DISCLOSURE_SCHEDULES_SENTENCE
  if (opts.disclosureMode === 'waive') return DISCLOSURE_WAIVE_SENTENCE
  return null
}

function lawSentence(opts: PrenupOptions): string | null {
  if (!opts.governingLaw.trim()) return null
  return `This agreement is governed by the law of ${opts.governingLaw.trim()}.`
}

function courtsSentence(opts: PrenupOptions): string | null {
  if (!opts.chosenCourts.trim()) return null
  return `The courts of ${opts.chosenCourts.trim()} decide disputes arising out of this agreement.`
}

export function prenupDepartures(opts: PrenupOptions): StandardDeparture[] {
  const departures: StandardDeparture[] = []
  if (opts.propertyMode === 'titled') {
    departures.push({
      id: 'prenup-property-usual',
      section: 'property',
      title: 'Property during the marriage differs from the usual agreement',
      usual: PROPERTY_USUAL,
      text: PROPERTY_TITLED_SENTENCE,
    })
  }
  if (opts.supportMode === 'waive') {
    departures.push({
      id: 'prenup-support-usual',
      section: 'support',
      title: 'Spousal support differs from the usual agreement',
      usual: SUPPORT_USUAL,
      text: SUPPORT_WAIVE_SENTENCE,
    })
  }
  if (opts.disclosureMode === 'waive') {
    departures.push({
      id: 'prenup-disclosure-usual',
      section: 'disclosure',
      title: 'Disclosure differs from the usual agreement',
      usual: DISCLOSURE_USUAL,
      text: DISCLOSURE_WAIVE_SENTENCE,
    })
  }
  return departures
}

interface Cue {
  id: string
  section: string
  title: string
  detail: string
  text: string
}

export function prenupPositionCues(opts: PrenupOptions): Cue[] {
  const cues: Cue[] = []
  const add = (id: string, section: string, title: string, detail: string, text: string | null) => {
    if (text) cues.push({ id, section, title, detail, text })
  }
  add('prenup-party-a', 'parties', 'Draft first party is missing from the text', `The draft names ${opts.partyAName.trim()}, and that name is not in the agreement text.`, opts.partyAName.trim() || null)
  add('prenup-party-b', 'parties', 'Draft second party is missing from the text', `The draft names ${opts.partyBName.trim()}, and that name is not in the agreement text.`, opts.partyBName.trim() || null)
  add('prenup-property', 'property', 'Draft property term is missing from the text', 'The property sentence in the draft does not appear in the agreement text.', propertySentence(opts))
  add('prenup-support', 'support', 'Draft support term is missing from the text', 'The spousal-support sentence in the draft does not appear in the agreement text.', supportSentence(opts))
  add('prenup-death', 'death', 'Draft death-rights term is missing from the text', 'The rights-at-death sentence in the draft does not appear in the agreement text.', deathSentence(opts))
  add('prenup-disclosure', 'disclosure', 'Draft disclosure term is missing from the text', 'The disclosure sentence in the draft does not appear in the agreement text.', disclosureSentence(opts))
  add('prenup-assets-a', 'disclosure', 'Draft first-party assets are missing from the text', 'An asset listed for the first party does not appear in the agreement text.', opts.disclosureMode === 'schedules' ? opts.partyAAssets.trim() || null : null)
  add('prenup-assets-b', 'disclosure', 'Draft second-party assets are missing from the text', 'An asset listed for the second party does not appear in the agreement text.', opts.disclosureMode === 'schedules' ? opts.partyBAssets.trim() || null : null)
  add('prenup-debts-a', 'disclosure', 'Draft first-party debts are missing from the text', 'A debt listed for the first party does not appear in the agreement text.', opts.disclosureMode === 'schedules' ? opts.partyADebts.trim() || null : null)
  add('prenup-debts-b', 'disclosure', 'Draft second-party debts are missing from the text', 'A debt listed for the second party does not appear in the agreement text.', opts.disclosureMode === 'schedules' ? opts.partyBDebts.trim() || null : null)
  add('prenup-governing-law', 'closing', 'Draft governing law is missing from the text', `The draft names ${opts.governingLaw.trim()}, and that governing law is not in the agreement text.`, lawSentence(opts))
  add('prenup-courts', 'closing', 'Draft court is missing from the text', `The draft names ${opts.chosenCourts.trim()}, and that court is not in the agreement text.`, courtsSentence(opts))
  return cues
}

function article(title: string, body: string, usual?: string): string {
  if (!usual) return `<h2>Article — ${esc(title)}</h2>\n<p>${esc(body)}</p>`
  return `<h2>Article — ${esc(title)}</h2>
<p class="departs"><span class="departs-label">Different from the usual standard</span> ${esc(body)}</p>
<p class="departs-note">${esc(usual)}</p>`
}

function schedule(title: string, body: string, placeholder: string): string {
  const lines = body.split(/\n+/).map((line) => line.trim()).filter(Boolean)
  const content = lines.length ? lines.map((line) => `<p>${esc(line)}</p>`).join('\n') : `<p>${esc(placeholder)}</p>`
  return `<h2>${esc(title)}</h2>\n${content}`
}

export function renderPrenupHtml(opts: PrenupOptions): string {
  const first = filled(opts.partyAName, '[FIRST PARTY]')
  const second = filled(opts.partyBName, '[SECOND PARTY]')
  const property = propertySentence(opts)
  const support = supportSentence(opts)
  const death = deathSentence(opts)
  const disclosure = disclosureSentence(opts)
  const departures = new Map(prenupDepartures(opts).map((item) => [item.text, item.usual]))
  const courts = courtsSentence(opts)
  const issues = validatePrenupOptions(opts)
  const banner = issues.length
    ? `<section class="validation-banner"><p><strong>Unresolved issues</strong></p><ul>${issues.map((issue) => `<li><strong>${esc(issue.level)}</strong> — ${esc(issue.message)}</li>`).join('\n')}</ul></section>`
    : ''
  const custom = opts.customClauses.map((clause) => article(clause.title.trim() || '[CUSTOM ARTICLE]', clause.text.trim() || '[CUSTOM ARTICLE TEXT]')).join('\n')
  const schedules = opts.disclosureMode === 'schedules'
    ? `${schedule(`Schedule A — ${first}'s assets`, opts.partyAAssets, '[FIRST PARTY ASSETS NOT LISTED]')}
${schedule(`Schedule B — ${first}'s debts`, opts.partyADebts, '[FIRST PARTY DEBTS NOT LISTED]')}
${schedule(`Schedule C — ${second}'s assets`, opts.partyBAssets, '[SECOND PARTY ASSETS NOT LISTED]')}
${schedule(`Schedule D — ${second}'s debts`, opts.partyBDebts, '[SECOND PARTY DEBTS NOT LISTED]')}`
    : ''
  return `<article class="will-doc" data-document="prenup">
${banner}
<h1>Premarital Agreement</h1>
<p class="will-kicker">Premarital agreement</p>
<p>This premarital agreement is between ${esc(first)} (“First Party”) and ${esc(second)} (“Second Party”). They intend to marry. This agreement is effective when they marry. It has no effect if they do not marry.</p>
${article('Property', property ?? '[PROPERTY DURING THE MARRIAGE NOT SELECTED]', property ? departures.get(property) : undefined)}
${article('Debts', DEBTS_SENTENCE)}
${article('Spousal Support', support ?? '[SPOUSAL SUPPORT NOT SELECTED]', support ? departures.get(support) : undefined)}
${article('Rights at Death', death ?? '[RIGHTS AT DEATH NOT SELECTED]')}
${article('Disclosure', disclosure ?? '[DISCLOSURE NOT SELECTED]', disclosure ? departures.get(disclosure) : undefined)}
${article('Child Support', CHILD_SUPPORT_SENTENCE)}
${article('Governing Law', lawSentence(opts) ?? '[GOVERNING LAW]')}
${courts ? article('Courts', courts) : ''}
${custom}
${article('Changes', AMENDMENT_SENTENCE)}
${article('Entire Agreement', ENTIRE_SENTENCE)}
<h2>Signatures</h2>
<p>Each party signs this agreement before the marriage.</p>
<div class="sig-line"><p>${esc(first)}</p><p>_______________________________</p><p class="muted">Signature</p><p class="muted">Date</p></div>
<div class="sig-line"><p>${esc(second)}</p><p>_______________________________</p><p class="muted">Signature</p><p class="muted">Date</p></div>
${schedules}
</article>`
}

export function renderPrenupSigningHtml(): string {
  return `<section class="signing-guide"><h1>Signing the premarital agreement</h1><ol><li>Finish the property, support, death-rights, and disclosure choices before signing.</li><li>If the agreement uses schedules, attach each party's assets and debts before signing.</li><li>Each party signs and dates before the marriage.</li><li>Each party keeps a signed copy.</li></ol></section>`
}

export function buildPrenupPrintDocument(opts: PrenupOptions, includeGuide: boolean): string {
  const titleName = esc(opts.partyAName.trim() || opts.partyBName.trim() || 'untitled')
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>Premarital agreement — ${titleName}</title>
<style>body{font-family:"Libre Caslon Text",Georgia,serif;color:#1a1a1a;line-height:1.45;max-width:720px;margin:2rem auto;padding:0 1.25rem}h1{text-align:center}h2{font-size:1.05rem;margin-top:1.4rem;border-bottom:1px solid #ccc}.will-kicker,.muted{color:#555;font-size:.85rem}.will-kicker{text-align:center;margin:-.5rem 0 1.5rem}.sig-line{margin:1.25rem 0}.validation-banner{border:1px solid #b45309;background:#fffbeb;padding:.75rem 1rem}.signing-guide{page-break-before:always}${DEPARTURE_CSS}</style>
</head><body>${renderPrenupHtml(opts)}${includeGuide ? renderPrenupSigningHtml() : ''}</body></html>`
}

export function runPrenupReview(text: string, draft: PrenupOptions, mode: { compareDraft?: boolean } = {}): DetectorFinding[] {
  if (!text.trim()) {
    return [{ id: 'empty', severity: 'clarify', title: 'No text provided', detail: 'Paste the agreement to run the checklist.' }]
  }
  const findings: DetectorFinding[] = []
  findings.push({
    id: 'signer-authority', severity: 'verify', title: 'Signers unverified', section: 'parties',
    detail: 'Confirm each person named in the agreement signs it. Extracted text does not show the signatures.',
  })
  if (!/\b(counsel|attorney|lawyer)\b/i.test(text)) {
    findings.push({
      id: 'counsel-not-named', severity: 'verify', title: 'Counsel for each party is not named', section: 'parties',
      detail: 'Record each party\'s lawyer if one represented that party. The draft does not state that a lawyer represented either party.',
    })
  }
  const names = [draft.partyAName, draft.partyBName].map((name) => name.trim()).filter(Boolean)
  const named = names.length === 2 && names.every((name) => text.toLowerCase().includes(name.toLowerCase()))
  if (!named && !/\bbetween\b/i.test(text)) {
    findings.push({ id: 'parties-missing', severity: 'add', title: 'Both parties are not identified', section: 'parties', detail: 'Name both people who intend to marry.' })
  }
  if (!/\b(separate property|marital property)\b/i.test(text)) {
    findings.push({ id: 'property-missing', severity: 'add', title: 'No property term detected', section: 'property', detail: 'State what stays separate and what is marital.' })
  }
  if (!/\bspousal support\b/i.test(text)) {
    findings.push({ id: 'support-missing', severity: 'add', title: 'No spousal support term detected', section: 'support', detail: 'State whether spousal support stays available or is waived.' })
  }
  if (!/\b(elective share|rights at the other's death|rights in the other's estate)\b/i.test(text)) {
    findings.push({ id: 'death-missing', severity: 'add', title: 'No rights at death detected', section: 'death', detail: 'State whether rights at death are kept or waived.' })
  }
  if (!/\b(schedules|right to disclosure)\b/i.test(text)) {
    findings.push({ id: 'disclosure-missing', severity: 'add', title: 'No disclosure term detected', section: 'disclosure', detail: 'Attach schedules of assets and debts, or state a written waiver of further disclosure.' })
  }
  if (!/\bright to support\b/i.test(text)) {
    findings.push({
      id: 'child-support-missing', severity: 'add', title: 'Child support limit not detected', section: 'closing',
      detail: 'State that the agreement does not affect a child\'s right to support.', statuteCite: 'Va. Code 20-150',
    })
  }
  if (!/\bdebts?\b/i.test(text)) {
    findings.push({ id: 'debts-missing', severity: 'add', title: 'No debt term detected', section: 'property', detail: 'State who remains responsible for debts incurred before the marriage and for later debts in one name.' })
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
      ...(hit?.index != null ? { evidence: { start: hit.index, end: hit.index + hit[0].length, text: hit[0] } } : {}),
    })
  }
  findings.push(...departureFindings(text, prenupDepartures(draft)).map((finding) => (
    finding.id === 'prenup-support-usual' ? { ...finding, statuteCite: 'Va. Code 20-151' } : finding
  )))
  if (mode.compareDraft) {
    const normalized = text.toLowerCase().replace(/\s+/g, ' ')
    for (const cue of prenupPositionCues(draft)) {
      if (!normalized.includes(cue.text.toLowerCase().replace(/\s+/g, ' '))) {
        findings.push({ id: cue.id, severity: 'update', title: cue.title, detail: cue.detail, section: cue.section })
      }
    }
  }
  const order: DetectorFinding['severity'][] = ['verify', 'update', 'clarify', 'add', 'soften']
  findings.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity))
  return findings
}
