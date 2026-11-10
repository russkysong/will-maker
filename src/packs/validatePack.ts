import { STATE_CODES } from './schema'
import type { StatePack } from './schema'

const HOLO_STATUS = ['valid', 'limited-military', 'not-valid']
const EXTENT = ['material-portions', 'entirely', 'signature-only', 'not-applicable']
const TYPED = ['invalidates', 'surplusage-tolerated', 'tolerated-if-material-portions-handwritten', 'not-applicable']
const DATE = ['required', 'required-flexible', 'expected-with-cures', 'not-required-undated-risk', 'not-required', 'not-applicable']
const SIG = ['at-end', 'anywhere', 'handwritten-signature', 'not-applicable']
const OOS = [
  'broad-place-or-domicile', 'place-of-execution-only', 'domicile-only', 'nonresident-testators-only',
  'signed-outside-state-only', 'already-probated-only', 'own-law-required', 'excluded', 'unverified',
]
const SPA = ['none', 'one-step', 'two-step', 'witness-affidavit']
const EWILL = ['recognized', 'not-recognized', 'enacted-not-yet-effective', 'unknown']
const REMOTE = ['allowed', 'allowed-with-conditions', 'not-allowed', 'unknown']
const CP = ['community', 'elective-community', 'separate']
const TRIGGERS = ['multi-state-real-estate', 'property-abroad']

const isNullableBool = (v: unknown) => v === null || typeof v === 'boolean'
const isStrArr = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === 'string')
const isCiteArr = (v: unknown) =>
  Array.isArray(v) &&
  v.every(
    (c) =>
      c &&
      typeof c === 'object' &&
      typeof (c as { cite: unknown }).cite === 'string' &&
      ((c as { primary?: unknown }).primary === undefined || typeof (c as { primary?: unknown }).primary === 'boolean'),
  )

/** Runtime schema check (mirrors docs/STATE-PACK-SCHEMA.md). Returns a list of problems; [] = valid. */
export function validateStatePack(p: StatePack): string[] {
  const e: string[] = []
  const need = (ok: boolean, msg: string) => { if (!ok) e.push(`${p?.id ?? '?'}: ${msg}`) }
  need(STATE_CODES.includes(p.code), 'code must be a known state/DC code')
  need(p.id === `us-${String(p.code).toLowerCase()}`, 'id must be us-<lowercase code>')
  need(typeof p.name === 'string' && !!p.name, 'name required')
  need(p.completeness === 'full' || p.completeness === 'stub', 'completeness must be full|stub')

  need(p.execution && (p.execution.cite === null || typeof p.execution.cite.cite === 'string'), 'execution.cite must be null or SourceCite')
  need(isNullableBool(p.execution?.attestationRequiredByStatute), 'execution.attestationRequiredByStatute must be boolean|null')
  need(isNullableBool(p.execution?.notaryRequired), 'execution.notaryRequired must be boolean|null')
  need(isCiteArr(p.execution?.notaryCites), 'execution.notaryCites must be SourceCite[]')

  const w = p.witnesses
  need(w && (w.count === null || (Number.isInteger(w.count) && w.count >= 0 && w.count <= 5)), 'witnesses.count must be null or an integer 0–5')
  need(w && (w.count === null) === (w.countCite === null), 'witnesses.count and witnesses.countCite must be both set or both null')
  need(w && (w.qualifications === null || typeof w.qualifications === 'string'), 'witnesses.qualifications must be string|null')
  need(w && (w.interestedWitnessRule === null || typeof w.interestedWitnessRule === 'string'), 'witnesses.interestedWitnessRule must be string|null')
  need(isCiteArr(w?.interestedWitnessCites) && isStrArr(w?.notes), 'witnesses.interestedWitnessCites/notes malformed')

  const a = p.attestation
  need(a && isNullableBool(a.oathRequired), 'attestation.oathRequired must be boolean|null')
  need(a && (a.oathWording === null || typeof a.oathWording === 'string'), 'attestation.oathWording must be string|null')
  need(a && !(a.oathRequired !== true && a.oathWording), 'attestation.oathWording set but oathRequired is not true')
  need(isCiteArr(a?.cites) && isStrArr(a?.notes), 'attestation.cites/notes malformed')

  const s = p.selfProvingAffidavit
  need(s && (s.type === null || SPA.includes(s.type)), 'selfProvingAffidavit.type must be none|one-step|two-step|witness-affidavit|null')
  need(s && (isNullableBool(s.officerRequired) || s.officerRequired === 'either'), "selfProvingAffidavit.officerRequired must be boolean|'either'|null")
  need(s && !(s.officerRequired === 'either' && (s.type === 'none' || s.type === null)), "selfProvingAffidavit: officerRequired 'either' needs an affidavit type")
  need(s && !(s.officerRequired === false && (s.juratText || s.officerLines.length)), 'selfProvingAffidavit: officerRequired false but jurat/officer lines set')
  need(s && !(s.type === 'none' && s.statutoryText), 'selfProvingAffidavit.statutoryText must be empty when type is none')
  need(s && !(s.statutoryText && !s.cites.length), 'selfProvingAffidavit.statutoryText requires at least one cite')
  need(s && !(s.statutoryText && s.type === null), 'selfProvingAffidavit.statutoryText requires a type')
  need(isStrArr(s?.venueCaption) && isStrArr(s?.officerLines) && isStrArr(s?.notes) && isCiteArr(s?.cites), 'selfProvingAffidavit arrays malformed')
  need(s && !(isStrArr(s.officerLines) && s.officerLines.length && !/_{10,}/.test(s.officerLines[0])), 'selfProvingAffidavit.officerLines: the first line must be the officer signature line (a blank of 10+ underscores)')
  need(s?.signatureLine === undefined || (typeof s.signatureLine === 'string' && /^_{10,}$/.test(s.signatureLine)), 'selfProvingAffidavit.signatureLine: must be a blank of 10+ underscores')
  need(s && (s.witnessSlotsOnForm === null || Number.isInteger(s.witnessSlotsOnForm)), 'selfProvingAffidavit.witnessSlotsOnForm must be integer|null')

  const h = p.holographic
  need(h && HOLO_STATUS.includes(h.status), 'holographic.status invalid')
  need(h && EXTENT.includes(h.handwritingExtent), 'holographic.handwritingExtent invalid')
  need(h && TYPED.includes(h.typedText), 'holographic.typedText invalid')
  need(h && DATE.includes(h.dateRule), 'holographic.dateRule invalid')
  need(h && SIG.includes(h.signatureRule), 'holographic.signatureRule invalid')
  need(h && OOS.includes(h.outOfStateRecognition?.rule), 'holographic.outOfStateRecognition.rule invalid')
  need(h && typeof h.probateProof === 'string', 'holographic.probateProof must be string')
  need(h && (h.status === 'not-valid') === (h.handwritingExtent === 'not-applicable'), 'holographic: not-valid ⇔ handwritingExtent not-applicable')
  need(h && (h.status !== 'limited-military' || !!h.militaryConditions), 'holographic: limited-military requires militaryConditions')
  need(h && h.cites.length > 0, 'holographic.cites required (research row)')
  need(h && (h.harmlessErrorCite === null || (typeof h.harmlessErrorCite === 'string' && !!h.harmlessErrorCite)), 'holographic.harmlessErrorCite must be a non-empty string or null')
  need(h && (h.harmlessErrorScope === null || ['document-or-addition', 'witnessing-only', 'hearing-witnessed-signature', 'electronic-wills-only'].includes(h.harmlessErrorScope)), 'holographic.harmlessErrorScope invalid')
  need(h && (h.harmlessErrorCite !== null) === (h.harmlessErrorScope !== null && h.harmlessErrorScope !== undefined), 'holographic: harmlessErrorCite ⇔ harmlessErrorScope')
  need(h && (h.harmlessErrorScope === 'document-or-addition') === (h.amendmentRiskGroups ?? []).includes('C-harmless-error'), 'holographic: harmlessErrorScope document-or-addition ⇔ amendment group C-harmless-error')
  need(h && (h.harmlessErrorAppliesFrom === null || (h.harmlessErrorCite !== null && typeof h.harmlessErrorAppliesFrom === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(h.harmlessErrorAppliesFrom))), 'holographic.harmlessErrorAppliesFrom must be null or YYYY-MM-DD with a harmlessErrorCite')

  need(EWILL.includes(p.electronicWills?.status), 'electronicWills.status invalid')
  need(isCiteArr(p.electronicWills?.cites), 'electronicWills.cites must be SourceCite[]')
  const ed = p.electronicWills?.effectiveDate
  need(ed === undefined || ed === null || /^\d{4}-\d{2}-\d{2}$/.test(ed), 'electronicWills.effectiveDate must be YYYY-MM-DD|null')
  need(p.electronicWills?.status !== 'enacted-not-yet-effective' || !!ed, 'electronicWills: enacted-not-yet-effective requires effectiveDate')
  need(REMOTE.includes(p.remoteWitnessing?.status), 'remoteWitnessing.status invalid')
  const af = p.remoteWitnessing?.acknowledgmentForm
  need(af === null || (!!af && typeof af.label === 'string' && isCiteArr(af.cites) && af.cites.length > 0 && (af.text === null || typeof af.text === 'string')), 'remoteWitnessing.acknowledgmentForm must be null or { label, cites (non-empty), text|null }')
  need(p.communityProperty && (p.communityProperty.regime === null || CP.includes(p.communityProperty.regime)), 'communityProperty.regime invalid')
  need(p.statutoryWillForm && isNullableBool(p.statutoryWillForm.exists), 'statutoryWillForm.exists must be boolean|null')

  const r = p.scopeNotes
  need(r && typeof r.always === 'boolean' && isStrArr(r.reasons), 'scopeNotes.always/reasons malformed')
  need(r && !(r.always && !r.reasons.length), 'scopeNotes.always requires a reason')
  need(r && TRIGGERS.every((t) => r.matterTriggers.includes(t as never)), 'scopeNotes.matterTriggers must keep the core triggers')

  need(isCiteArr(p.sources) && p.sources.length > 0, 'sources required')
  need(isStrArr(p.todos), 'todos must be string[]')
  return e
}
