/**
 * Prenup matter engine (cut WM-2026-10-11-prenup-and-review, part A). Pure functions over a plain
 * Matter object; every time-dependent call takes `now` (ms since epoch) so fixtures drive a test clock.
 * Access is enforced here and surfaced as HTTP 403 by functions/api/prenup.ts.
 */
import { getPrenupPack, CA_PRENUP_PACK } from './ca'
import { NOT_SUPPORTED_YET } from './schema'
import type { PrenupPack, PrenupRuleId } from './schema'

export type Side = 'A' | 'B'
export type Seat = 'partnerA' | 'partnerB' | 'lawyerA' | 'lawyerB'
export const SEATS: readonly Seat[] = ['partnerA', 'partnerB', 'lawyerA', 'lawyerB']

export const QUESTIONS = [
  { id: 'separateProperty', label: 'Property each of you owns before marriage stays separate' },
  { id: 'earningsDuringMarriage', label: 'Earnings during marriage' },
  { id: 'homeOwnership', label: 'Ownership of the family home' },
  { id: 'spousalSupport', label: 'Spousal support if the marriage ends' },
  { id: 'debts', label: 'Responsibility for each person’s premarital debts' },
] as const
export type QuestionId = (typeof QUESTIONS)[number]['id']

export interface Disclosure {
  assets: { description: string; value: number }[]
  debts: { description: string; amount: number }[]
  annualIncome: number | null
  uploads: { name: string; sha256: string }[]
  submitted: boolean
}

export interface CounselCertificate {
  side: Side
  lawyerName: string
  issuedAt: number
}

export interface LanguageRecord {
  side: Side
  agreementLanguage: string
  outcome: 'proficient' | 'translation-needed'
  recordedAt: number
}

export interface Matter {
  id: string
  state: string
  partners: Record<Side, { name: string }>
  lawyers: Partial<Record<Side, { name: string; email: string; invitedBy: Side }>>
  questionnaires: Record<Side, { answers: Partial<Record<QuestionId, string>>; submitted: boolean }>
  disclosures: Record<Side, Disclosure>
  privateNotes: Record<Side, { author: Seat; text: string }[]>
  sharedDraft: string | null
  redlines: { author: Seat; text: string }[]
  clauses: { spousalSupportWaiver: { enabled: boolean; enforcedAgainst: Side[] } }
  finalText: { text: string; presentedAt: number } | null
  /** Every presentation of a new final text (kept so the clock reset is auditable). */
  finalTextHistory: { text: string; presentedAt: number }[]
  certificates: CounselCertificate[]
  languageRecords: LanguageRecord[]
  signatures: { side: Side; at: number }[]
  /**
   * Shared-term changes the other partner has not yet seen (QA 2026-10-11 #2). A change by one side voids
   * every signature and blocks the other partner's signing until they acknowledge it. Kept as an audit log.
   */
  changeLog: SharedChange[]
}

export interface SharedChange {
  field: 'spousalSupportWaiver'
  summary: string
  by: Seat
  at: number
  /** Partner who must acknowledge before signing (the side opposite the seat that made the change). */
  mustAcknowledge: Side
  acknowledgedAt: number | null
}

export class AccessDenied extends Error {
  readonly status = 403
  constructor(message: string) {
    super(message)
  }
}

export interface Block {
  ruleId: PrenupRuleId | 'pending-change' | 'disclosure-gate' | 'questionnaire-gate' | 'no-final-text' | 'unsupported-state'
  cite: string | null
  message: string
}

const emptyDisclosure = (): Disclosure => ({ assets: [], debts: [], annualIncome: null, uploads: [], submitted: false })

export function createMatter(id: string, state: string, partnerA: string, partnerB: string): Matter {
  return {
    id,
    state,
    partners: { A: { name: partnerA }, B: { name: partnerB } },
    lawyers: {},
    questionnaires: { A: { answers: {}, submitted: false }, B: { answers: {}, submitted: false } },
    disclosures: { A: emptyDisclosure(), B: emptyDisclosure() },
    privateNotes: { A: [], B: [] },
    sharedDraft: null,
    redlines: [],
    clauses: { spousalSupportWaiver: { enabled: false, enforcedAgainst: [] } },
    finalText: null,
    finalTextHistory: [],
    certificates: [],
    languageRecords: [],
    signatures: [],
    changeLog: [],
  }
}

export const sideOf = (seat: Seat): Side => (seat === 'partnerA' || seat === 'lawyerA' ? 'A' : 'B')
export const isLawyer = (seat: Seat) => seat === 'lawyerA' || seat === 'lawyerB'
const other = (s: Side): Side => (s === 'A' ? 'B' : 'A')

/** Pack label: the pack name, or "Not supported yet" for states without a prenup pack. */
export function prenupPackLabel(state: string): string {
  const pack = getPrenupPack(state)
  return pack ? pack.name : NOT_SUPPORTED_YET
}

function packFor(m: Matter): PrenupPack | null {
  return getPrenupPack(m.state)
}

// ---- A4: bring your own lawyer (any name/email; no network list) ----
export function inviteLawyer(m: Matter, by: Seat, lawyer: { name: string; email: string }): Matter {
  if (isLawyer(by)) throw new AccessDenied('Only a partner can invite their own lawyer.')
  const side = sideOf(by)
  return { ...m, lawyers: { ...m.lawyers, [side]: { ...lawyer, invitedBy: side } } }
}

function requireSeated(m: Matter, seat: Seat) {
  if (isLawyer(seat) && !m.lawyers[sideOf(seat)]) throw new AccessDenied(`No lawyer is seated for Partner ${sideOf(seat)}.`)
}

// ---- A1: separate questionnaires ----
export function answerQuestion(m: Matter, seat: Seat, q: QuestionId, answer: string): Matter {
  if (isLawyer(seat)) throw new AccessDenied('Only the partner answers their own questionnaire.')
  const side = sideOf(seat)
  if (m.questionnaires[side].submitted) throw new Error('Questionnaire already submitted.')
  const qn = m.questionnaires[side]
  return { ...m, questionnaires: { ...m.questionnaires, [side]: { ...qn, answers: { ...qn.answers, [q]: answer } } } }
}

export function submitQuestionnaire(m: Matter, seat: Seat): Matter {
  if (isLawyer(seat)) throw new AccessDenied('Only the partner submits their own questionnaire.')
  const side = sideOf(seat)
  return { ...m, questionnaires: { ...m.questionnaires, [side]: { ...m.questionnaires[side], submitted: true } } }
}

const bothSubmitted = (m: Matter) => m.questionnaires.A.submitted && m.questionnaires.B.submitted

/** What a seat may see of one side's questionnaire. Throws AccessDenied (403) for the other side before both submit. */
export function readQuestionnaire(m: Matter, seat: Seat, side: Side) {
  requireSeated(m, seat)
  if (sideOf(seat) !== side && !bothSubmitted(m)) {
    throw new AccessDenied(`Partner ${side}'s answers stay hidden until both partners submit.`)
  }
  return m.questionnaires[side]
}

/** Differences list; null until both partners submit. */
export function questionnaireDifferences(m: Matter) {
  if (!bothSubmitted(m)) return null
  return QUESTIONS.filter((q) => (m.questionnaires.A.answers[q.id] ?? '') !== (m.questionnaires.B.answers[q.id] ?? '')).map((q) => ({
    question: q.id,
    label: q.label,
    A: m.questionnaires.A.answers[q.id] ?? '',
    B: m.questionnaires.B.answers[q.id] ?? '',
  }))
}

// ---- A2: financial disclosure gate ----
export function setDisclosure(m: Matter, seat: Seat, d: Omit<Disclosure, 'submitted'>): Matter {
  if (isLawyer(seat)) throw new AccessDenied('Only the partner files their own disclosure.')
  const side = sideOf(seat)
  return { ...m, disclosures: { ...m.disclosures, [side]: { ...d, submitted: false } } }
}

export function submitDisclosure(m: Matter, seat: Seat): Matter {
  if (isLawyer(seat)) throw new AccessDenied('Only the partner submits their own disclosure.')
  const side = sideOf(seat)
  const d = m.disclosures[side]
  if (d.annualIncome === null) throw new Error('Income is required before the disclosure can be submitted.')
  return { ...m, disclosures: { ...m.disclosures, [side]: { ...d, submitted: true } } }
}

export function draftBlocks(m: Matter): Block[] {
  const out: Block[] = []
  if (!packFor(m)) out.push({ ruleId: 'unsupported-state', cite: null, message: `${m.state}: ${NOT_SUPPORTED_YET}` })
  for (const s of ['A', 'B'] as const) {
    if (!m.disclosures[s].submitted)
      out.push({ ruleId: 'disclosure-gate', cite: null, message: `Draft blocked: Partner ${s} has not submitted their financial disclosure.` })
  }
  return out
}

export function generateDraft(m: Matter, seat: Seat): Matter {
  requireSeated(m, seat)
  const blocks = draftBlocks(m)
  if (blocks.length) throw new Error(blocks.map((b) => b.message).join(' '))
  const lines = [
    `PREMARITAL AGREEMENT (working draft; ${prenupPackLabel(m.state)})`,
    `Parties: ${m.partners.A.name} ("Partner A") and ${m.partners.B.name} ("Partner B").`,
    ...(['A', 'B'] as const).map((s) => disclosureLine(s, m.disclosures[s])),
    m.clauses.spousalSupportWaiver.enabled
      ? `Spousal support: [ATTORNEY TO DRAFT waiver clause; enforced against Partner ${m.clauses.spousalSupportWaiver.enforcedAgainst.join(' and ')}].`
      : 'Spousal support: no waiver clause selected.',
  ]
  return { ...m, sharedDraft: lines.join('\n') }
}

const usd = (n: number) => `$${n.toLocaleString('en-US')}`

/** Draft wording that states exactly what was disclosed (QA 2026-10-11 #3): no claim of schedules that do not exist. */
export function disclosureLine(side: Side, d: Disclosure): string {
  const assets = d.assets.length
    ? `${d.assets.length} asset${d.assets.length === 1 ? '' : 's'} totalling ${usd(d.assets.reduce((t, a) => t + a.value, 0))}`
    : 'no assets'
  const debts = d.debts.length
    ? `${d.debts.length} debt${d.debts.length === 1 ? '' : 's'} totalling ${usd(d.debts.reduce((t, a) => t + a.amount, 0))}`
    : 'no debts'
  const income = d.annualIncome === null ? 'no annual income stated' : `annual income of ${usd(d.annualIncome)}`
  const uploads = d.uploads.length ? `${d.uploads.length} supporting document${d.uploads.length === 1 ? '' : 's'} uploaded` : 'no supporting documents uploaded'
  return `Disclosure, Partner ${side}: listed ${assets}, ${debts}, ${income}; ${uploads}.`
}

// ---- A5: seats, shared draft, redlines, private notes ----
export function addRedline(m: Matter, seat: Seat, text: string): Matter {
  requireSeated(m, seat)
  return { ...m, redlines: [...m.redlines, { author: seat, text }] }
}

export function readShared(m: Matter, seat: Seat) {
  requireSeated(m, seat)
  return { draft: m.sharedDraft, redlines: m.redlines, finalText: m.finalText }
}

/** Private notes for one client. Only that client and their own lawyer. */
export function addPrivateNote(m: Matter, seat: Seat, client: Side, text: string): Matter {
  requireSeated(m, seat)
  if (sideOf(seat) !== client) throw new AccessDenied(`Seat ${seat} cannot write Partner ${client}'s private notes.`)
  return { ...m, privateNotes: { ...m.privateNotes, [client]: [...m.privateNotes[client], { author: seat, text }] } }
}

export function readPrivateNotes(m: Matter, seat: Seat, client: Side) {
  requireSeated(m, seat)
  if (sideOf(seat) !== client) throw new AccessDenied(`Seat ${seat} cannot read Partner ${client}'s private notes.`)
  return m.privateNotes[client]
}

export function issueCounselCertificate(m: Matter, seat: Seat, now: number): Matter {
  if (!isLawyer(seat)) throw new AccessDenied('Only a lawyer can issue an independent-counsel certificate.')
  requireSeated(m, seat)
  const side = sideOf(seat)
  const lawyer = m.lawyers[side]!
  return { ...m, certificates: [...m.certificates.filter((c) => c.side !== side), { side, lawyerName: lawyer.name, issuedAt: now }] }
}

export const hasCounsel = (m: Matter, side: Side) => m.certificates.some((c) => c.side === side)

// ---- A3: counsel rules as code ----
/**
 * Turning the waiver on or off (or changing whom it binds) is a shared change: it voids all signatures
 * and the other partner cannot sign until they acknowledge it (QA 2026-10-11 #2).
 */
export function setSupportWaiver(m: Matter, seat: Seat, enabled: boolean, enforcedAgainst: Side[], now: number): Matter {
  requireSeated(m, seat)
  const next = { enabled, enforcedAgainst: enabled ? [...enforcedAgainst].sort() : [] }
  const prev = m.clauses.spousalSupportWaiver
  if (prev.enabled === next.enabled && prev.enforcedAgainst.join() === next.enforcedAgainst.join()) return m
  const change: SharedChange = {
    field: 'spousalSupportWaiver',
    summary: next.enabled
      ? `Spousal-support waiver turned ON (binds Partner ${next.enforcedAgainst.join(' and ')})`
      : 'Spousal-support waiver turned OFF',
    by: seat,
    at: now,
    mustAcknowledge: other(sideOf(seat)),
    acknowledgedAt: null,
  }
  return { ...m, clauses: { spousalSupportWaiver: next }, changeLog: [...m.changeLog, change], signatures: [] }
}

export const pendingChanges = (m: Matter, side: Side) => m.changeLog.filter((c) => c.mustAcknowledge === side && c.acknowledgedAt === null)

export function acknowledgeChanges(m: Matter, seat: Seat, now: number): Matter {
  if (isLawyer(seat)) throw new AccessDenied('Only the partner can acknowledge a change to their agreement.')
  const side = sideOf(seat)
  return { ...m, changeLog: m.changeLog.map((c) => (c.mustAcknowledge === side && c.acknowledgedAt === null ? { ...c, acknowledgedAt: now } : c)) }
}

export function supportWaiverBlocks(m: Matter): Block[] {
  const pack = packFor(m)
  const w = m.clauses.spousalSupportWaiver
  if (!pack || !w.enabled) return []
  const rule = pack.rules['ca-1612c-support-counsel']
  return w.enforcedAgainst
    .filter((s) => !hasCounsel(m, s))
    .map((s) => ({
      ruleId: rule.id,
      cite: rule.cite.cite,
      message: `Spousal-support waiver blocked: Partner ${s} (against whom it would be enforced) has no independent-counsel certificate.`,
    }))
}

/** Present (or re-present) the final text. A changed text restarts the clock; the same text keeps it. */
export function presentFinalText(m: Matter, seat: Seat, text: string, now: number): Matter {
  requireSeated(m, seat)
  if (m.finalText && m.finalText.text === text) return m
  const ft = { text, presentedAt: now }
  return { ...m, finalText: ft, finalTextHistory: [...m.finalTextHistory, ft], signatures: [] }
}

export function recordLanguage(m: Matter, seat: Seat, agreementLanguage: string, outcome: LanguageRecord['outcome'], now: number): Matter {
  if (isLawyer(seat)) throw new AccessDenied('The partner records their own language confirmation.')
  const side = sideOf(seat)
  return { ...m, languageRecords: [...m.languageRecords, { side, agreementLanguage, outcome, recordedAt: now }] }
}

const dayFmt = new Map<string, Intl.DateTimeFormat>()
function localDayNumber(ms: number, tz: string): number {
  let f = dayFmt.get(tz)
  if (!f) {
    f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' })
    dayFmt.set(tz, f)
  }
  const [y, mo, d] = f.format(ms).split('-').map(Number)
  return Math.round(Date.UTC(y, mo - 1, d) / 86_400_000)
}

/** Calendar days since the current final text was presented (0 on the presentation day). */
export function daysSincePresented(m: Matter, now: number): number | null {
  const pack = packFor(m) ?? CA_PRENUP_PACK
  if (!m.finalText) return null
  return localDayNumber(now, pack.clockTimeZone) - localDayNumber(m.finalText.presentedAt, pack.clockTimeZone)
}

export function signingBlocks(m: Matter, side: Side, now: number): Block[] {
  const pack = packFor(m)
  if (!pack) return [{ ruleId: 'unsupported-state', cite: null, message: `${m.state}: ${NOT_SUPPORTED_YET}` }]
  const out: Block[] = [...draftBlocks(m), ...supportWaiverBlocks(m)]
  for (const c of pendingChanges(m, side))
    out.push({ ruleId: 'pending-change', cite: null, message: `Partner ${side} must review a change before signing: ${c.summary}.` })
  if (!m.finalText) {
    out.push({ ruleId: 'no-final-text', cite: null, message: 'No final text has been presented yet.' })
  } else {
    const rule = pack.rules['ca-1615c2B-7-day']
    const days = daysSincePresented(m, now)!
    if (days < pack.signingWaitCalendarDays)
      out.push({
        ruleId: rule.id,
        cite: rule.cite.cite,
        message: `Signing locked: day ${days} of ${pack.signingWaitCalendarDays} since the final text was presented.`,
      })
  }
  if (!hasCounsel(m, side)) {
    const rule = pack.rules['ca-1615c3-language']
    const rec = [...m.languageRecords].reverse().find((r) => r.side === side)
    if (!rec || rec.outcome !== 'proficient')
      out.push({
        ruleId: rule.id,
        cite: rule.cite.cite,
        message: rec
          ? `Partner ${side} is unrepresented and recorded that a translation is needed; signing stays locked.`
          : `Partner ${side} is unrepresented and has not confirmed the language of the agreement.`,
      })
  }
  return out
}

export function sign(m: Matter, seat: Seat, now: number): Matter {
  if (isLawyer(seat)) throw new AccessDenied('Only a partner signs.')
  const side = sideOf(seat)
  const blocks = signingBlocks(m, side, now)
  if (blocks.length) throw new Error(blocks.map((b) => b.message).join(' '))
  return { ...m, signatures: [...m.signatures.filter((s) => s.side !== side), { side, at: now }] }
}

export { other as otherSide }
