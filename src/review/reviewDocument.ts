/**
 * Review mode (cut WM-2026-10-11-prenup-and-review, part B). Rules decide every finding: id, tier,
 * kind and cite. The optional AI writer (explainFindings) may only fill the plain-English
 * `explanation` of a finding the rules already made; it cannot add, drop or re-tier anything.
 * Pattern sources and the no-copied-code check: docs/PRENUP-AND-REVIEW.md (B5/B7).
 */
import { createDefaultOptions } from '../engine/defaults'
import { evaluateHolographic, executionCiteText, handwrittenAmendmentWarning } from '../engine/jurisdiction'
import { getPackByCode, STATE_CODES } from '../packs'
import type { StateCode, StatePack } from '../packs/schema'
import { getPrenupPack } from '../prenup/ca'
import { NOT_SUPPORTED_YET } from '../prenup/schema'
import type { PrenupPack, PrenupRuleId } from '../prenup/schema'

export type RiskTier = 'High' | 'Medium' | 'Low' | 'Info'
export const RISK_TIERS: readonly RiskTier[] = ['High', 'Medium', 'Low', 'Info']
export type DocType = 'will' | 'prenup'
export type FindingKind = 'missing-clause' | 'execution-defect' | 'risk' | 'jurisdiction-warning' | 'info'

export interface ReviewFinding {
  id: string
  ruleId: string
  tier: RiskTier
  kind: FindingKind
  title: string
  cite: string
  /** Plain-English explanation. Written from a template, or by the AI writer if one is supplied. */
  explanation: string
}

export interface ReviewInput {
  docType: DocType
  state: string
  text: string
  /** User-declared: the document is handwritten (holographic). Text mentioning "handwritten"/"holograph" also counts. */
  handwritten?: boolean
}

export interface ReviewResult {
  docType: DocType
  state: string
  supported: boolean
  /** Pack label: the jurisdiction name, or "Not supported yet". */
  packLabel: string
  findings: ReviewFinding[]
  missingClauses: string[]
}

/** Missing-clause lists per document type (B3). */
export const MISSING_CLAUSE_LIST: Record<DocType, { ruleId: string; label: string }[]> = {
  will: [
    { ruleId: 'will-residuary-missing', label: 'Residuary clause' },
    { ruleId: 'will-executor-missing', label: 'Executor appointment' },
    { ruleId: 'will-guardian-missing', label: 'Guardian for minor children (when minors are mentioned)' },
    { ruleId: 'will-revocation-missing', label: 'Revocation of prior wills' },
  ],
  prenup: [
    { ruleId: 'prenup-disclosure-missing', label: 'Financial disclosure' },
    { ruleId: 'prenup-support-clause-missing', label: 'Spousal-support provision (or waiver)' },
    { ruleId: 'prenup-counsel-missing', label: 'Independent counsel or written waiver of counsel' },
    { ruleId: 'prenup-seven-day-missing', label: 'Seven-day review acknowledgment' },
  ],
}

type PackResolver = (code: StateCode) => StatePack

const PRACTICE = '(practice) Will Maker review rule, no statute'

const isStateCode = (s: string): s is StateCode => (STATE_CODES as readonly string[]).includes(s)

function holographicFinding(pack: StatePack): Omit<ReviewFinding, 'explanation'> {
  const opts = { ...createDefaultOptions(), packId: pack.id, executionForm: 'holographic' as const, holographicDated: true }
  const issues = evaluateHolographic(opts)
  const msgs = issues.length ? issues.map((i) => i.message) : [handwrittenAmendmentWarning(pack, { withCite: true }).message]
  const severe = issues.some((i) => i.level === 'block' || i.level === 'warn-strong')
  const cites = pack.holographic.cites.map((c) => c.cite)
  return {
    id: `holographic-${pack.code}`,
    ruleId: 'will-holographic-jurisdiction-warning',
    tier: severe || pack.holographic.status !== 'valid' ? 'High' : 'Medium',
    kind: 'jurisdiction-warning',
    title: `Handwritten will — ${pack.name}: ${msgs.join(' ')}`,
    cite: cites.length ? cites.join('; ') : `${pack.name} holographic rule: cite not loaded [TODO]`,
  }
}

function willFindings(text: string, pack: StatePack, handwritten: boolean) {
  const f: Omit<ReviewFinding, 'explanation'>[] = []
  const has = (re: RegExp) => re.test(text)
  if (handwritten) f.push(holographicFinding(pack))
  const residuary = residuaryClauseStatus(text)
  if (residuary !== 'present')
    f.push({
      id: 'residuary',
      ruleId: 'will-residuary-missing',
      tier: 'High',
      kind: 'missing-clause',
      title: residuary === 'negated' ? 'Residuary gift expressly declined (no residuary clause)' : 'No residuary clause found',
      cite: PRACTICE,
    })
  if (!has(/\b(executor|executrix|personal representative)\b/i))
    f.push({ id: 'executor', ruleId: 'will-executor-missing', tier: 'Medium', kind: 'missing-clause', title: 'No executor / personal representative named', cite: PRACTICE })
  if (has(/\b(minor|under (the age of )?(18|eighteen))\b/i) && !has(/\bguardian\b/i))
    f.push({ id: 'guardian', ruleId: 'will-guardian-missing', tier: 'Medium', kind: 'missing-clause', title: 'Minor children mentioned but no guardian named', cite: PRACTICE })
  if (!has(/\brevok/i))
    f.push({ id: 'revocation', ruleId: 'will-revocation-missing', tier: 'Low', kind: 'missing-clause', title: 'No revocation of prior wills', cite: PRACTICE })
  if (!handwritten && !has(/\b(witness|witnesses|attest)/i))
    f.push({ id: 'attestation', ruleId: 'will-attestation-missing', tier: 'Medium', kind: 'execution-defect', title: `No witness / attestation wording (${pack.name})`, cite: executionCiteText(pack) })
  if (!has(/\b(signed|signature|subscribed)\b/i))
    f.push({ id: 'signature', ruleId: 'will-signature-missing', tier: 'Medium', kind: 'execution-defect', title: 'No signature line or signing wording found', cite: executionCiteText(pack) })
  f.push({ id: 'unverified', ruleId: 'review-text-only', tier: 'Info', kind: 'info', title: 'Text review only: execution ceremony, signatures and capacity are not checked', cite: PRACTICE })
  return f
}

function prenupFindings(text: string, pack: PrenupPack) {
  const f: Omit<ReviewFinding, 'explanation'>[] = []
  const has = (re: RegExp) => re.test(text)
  const c = (id: PrenupRuleId) => pack.rules[id].cite.cite
  const counsel = has(/\bindependent (legal )?counsel\b/i)
  if (!has(/\bdisclos/i))
    f.push({ id: 'disclosure', ruleId: 'prenup-disclosure-missing', tier: 'High', kind: 'missing-clause', title: 'No financial disclosure clause or schedules', cite: 'Cal. Fam. Code § 1615(a)(2)' })
  if (!has(/\bspousal support\b/i))
    f.push({ id: 'support', ruleId: 'prenup-support-clause-missing', tier: 'Low', kind: 'missing-clause', title: 'No spousal-support provision', cite: c('ca-1612c-support-counsel') })
  else if (has(/\bwaive|waiver\b/i) && !counsel)
    f.push({ id: 'support-waiver-counsel', ruleId: 'prenup-support-waiver-no-counsel', tier: 'High', kind: 'risk', title: 'Spousal-support waiver with no independent counsel recited', cite: c('ca-1612c-support-counsel') })
  if (!counsel)
    f.push({ id: 'counsel', ruleId: 'prenup-counsel-missing', tier: 'Medium', kind: 'missing-clause', title: 'No independent counsel or written waiver of counsel recited', cite: c('ca-1615c1-counsel-advisement') })
  if (!has(/\b(seven|7)[ -]?(calendar )?days?\b/i))
    f.push({ id: 'seven-day', ruleId: 'prenup-seven-day-missing', tier: 'Medium', kind: 'missing-clause', title: 'No seven-day review acknowledgment', cite: c('ca-1615c2B-7-day') })
  if (has(/\bchild support\b/i) && has(/\b(waive|waiver|limit|shall not exceed)\b/i))
    f.push({ id: 'child-support', ruleId: 'prenup-child-support-affected', tier: 'High', kind: 'risk', title: 'Agreement appears to limit or waive child support', cite: 'Cal. Fam. Code § 1612(b)' })
  f.push({ id: 'unverified', ruleId: 'review-text-only', tier: 'Info', kind: 'info', title: 'Text review only: voluntariness, timing and signatures are not checked', cite: PRACTICE })
  return f
}

/** Common residue phrasings (QA 2026-10-11): residue/residuary, rest/remainder/balance of my estate or property, everything else I own, all my remaining property, all other property. */
const RESIDUE_ALTS = String.raw`residue|residuary|(?:rest|remainder|balance)\s+of\s+(?:my|the)\s+(?:estate|property|assets)|all\s+(?:the\s+)?rest\s+of\s+my\s+\w+|everything\s+else\s+(?:that\s+)?I\s+(?:own|have|possess)|all\s+(?:of\s+)?my\s+remaining\s+(?:estate|property|assets)|all\s+other\s+property`
const RESIDUE_PHRASE = new RegExp(String.raw`\b(?:${RESIDUE_ALTS})\b`, 'i')
/** A negation word within three words before the residue phrase ("I make no residuary gift", "I do not dispose of the residue"). */
const NEGATED_RESIDUE = new RegExp(String.raw`\b(?:no|not|never|without|none)\b(?:\W+\w+){0,3}?\W+(?:${RESIDUE_ALTS})\b`, 'i')

/** 'present' = at least one sentence makes a residue gift that is not negated; 'negated' = residue is mentioned only in negated form. */
export function residuaryClauseStatus(text: string): 'present' | 'negated' | 'absent' {
  const sentences = text.split(/(?<=[.;!?])\s+|\n+/)
  let mentioned = false
  for (const s of sentences) {
    if (!RESIDUE_PHRASE.test(s)) continue
    mentioned = true
    if (!NEGATED_RESIDUE.test(s)) return 'present'
  }
  return mentioned ? 'negated' : 'absent'
}

const TEMPLATE: Record<RiskTier, string> = {
  High: 'High risk: address this before signing.',
  Medium: 'Medium risk: confirm or fix this.',
  Low: 'Low risk: worth tidying up.',
  Info: 'For information.',
}

/** The rules pass. Same input → same findings; no AI involved. */
export function reviewDocument(input: ReviewInput, resolvePack: PackResolver = getPackByCode): ReviewResult {
  const text = input.text.replace(/\r/g, '')
  const handwritten = !!input.handwritten || /\b(handwritten|holograph|in my own hand)/i.test(text)
  const base = { docType: input.docType, state: input.state }
  let raw: Omit<ReviewFinding, 'explanation'>[]
  let packLabel: string
  if (input.docType === 'prenup') {
    const pack = getPrenupPack(input.state)
    if (!pack) return { ...base, supported: false, packLabel: NOT_SUPPORTED_YET, findings: [], missingClauses: [] }
    raw = prenupFindings(text, pack)
    packLabel = pack.name
  } else {
    if (!isStateCode(input.state)) return { ...base, supported: false, packLabel: NOT_SUPPORTED_YET, findings: [], missingClauses: [] }
    const pack = resolvePack(input.state)
    raw = willFindings(text, pack, handwritten)
    packLabel = pack.name
  }
  const findings = raw.map((r) => ({ ...r, explanation: `${TEMPLATE[r.tier]} ${r.title}.` }))
  const missing = new Set(findings.filter((x) => x.kind === 'missing-clause').map((x) => x.ruleId))
  return {
    ...base,
    supported: true,
    packLabel,
    findings,
    missingClauses: MISSING_CLAUSE_LIST[input.docType].filter((m) => missing.has(m.ruleId)).map((m) => m.label),
  }
}

/** Optional AI writer: given a frozen copy of one finding, returns explanation text only. */
export type ExplanationWriter = (finding: Readonly<ReviewFinding>) => string

/** Fill explanations with the writer. Every rule-owned field is copied from the rules pass, never from the writer. */
export function explainFindings(result: ReviewResult, writer?: ExplanationWriter): ReviewResult {
  if (!writer) return result
  return {
    ...result,
    findings: result.findings.map((f) => {
      let text: unknown
      try {
        text = writer(Object.freeze({ ...f }))
      } catch {
        text = null
      }
      return { ...f, explanation: typeof text === 'string' && text.trim() ? text.trim() : f.explanation }
    }),
  }
}

/** Rule-owned view of a result (drops the explanation text) — used to prove AI on/off gives the same findings. */
export function findingsFingerprint(result: ReviewResult) {
  return result.findings.map(({ explanation: _e, ...rest }) => rest)
}

// ---- B4: two comment layers ----
export type CommentLayer = 'internal' | 'external'
export interface ReviewComment {
  findingId: string
  layer: CommentLayer
  author: string
  text: string
}

export function visibleComments(comments: readonly ReviewComment[], viewer: 'lawyer' | 'client'): ReviewComment[] {
  return viewer === 'lawyer' ? [...comments] : comments.filter((c) => c.layer === 'external')
}

/** Client-safe export: findings + external comments only. */
export function exportExternal(result: ReviewResult, comments: readonly ReviewComment[]): string {
  const ext = comments.filter((c) => c.layer === 'external')
  const lines = [
    `Document review — ${result.docType}, ${result.state} — ${result.packLabel}`,
    '',
    ...result.findings.flatMap((f) => [
      `[${f.tier}] ${f.title} (rule ${f.ruleId}; ${f.cite})`,
      `  ${f.explanation}`,
      ...ext.filter((c) => c.findingId === f.id).map((c) => `  Comment (${c.author}): ${c.text}`),
    ]),
  ]
  return lines.join('\n') + '\n'
}
