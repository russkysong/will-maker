import { CORE_SCOPE_TRIGGERS } from '../core/upcCore'
import { HOLOGRAPHIC_DATA, HOLOGRAPHIC_SOURCE_FILE } from './data/holographic.generated'
import type { HolographicRules, PackId, SourceCite, StateCode, StatePack } from './schema'

export const RESEARCH_HOLO = 'Researchy holographic table 2026-10-08 (docs/research/holographic-wills-50-state-2026-10-08.csv)'
export const RESEARCH_HANDLING = 'Researchy 50-state handling memo 2026-10-08 (/workspace/research/will-prenup-50-state-handling-2026-10-08.md §3, §6)'

export function packIdFor(code: StateCode): PackId {
  return `us-${code.toLowerCase()}` as PackId
}

/** Holographic block for any state, straight from the generated CSV import (draft data). */
export function holographicFor(code: StateCode): HolographicRules {
  const h = HOLOGRAPHIC_DATA[code]
  const cites: SourceCite[] = h.cites.map((cite, i) => ({
    cite,
    url: h.links[i],
    source: `${HOLOGRAPHIC_SOURCE_FILE} (${h.linkType})`,
  }))
  return {
    status: h.status,
    handwritingExtent: h.handwritingExtent,
    typedText: h.typedText,
    dateRule: h.dateRule,
    signatureRule: h.signatureRule,
    probateProof: h.text.probateProof,
    outOfStateRecognition: { rule: h.outOfStateRule, text: h.text.outOfStateRecognition },
    militaryConditions: h.militaryConditions,
    possibleMilitaryPrivilege: h.possibleMilitaryPrivilege,
    amendmentRiskGroups: h.amendmentRiskGroups,
    harmlessErrorCite: h.harmlessErrorCite,
    harmlessErrorScope: h.harmlessErrorScope,
    harmlessErrorAppliesFrom: h.harmlessErrorAppliesFrom,
    notes: {
      whatCountsAsHandwritten: h.text.whatCountsAsHandwritten,
      date: h.text.date,
      signature: h.text.signature,
      changes2020to2026: h.text.changes2020to2026,
      verification: h.text.verification,
    },
    cites,
  }
}

type DeepPartial<T> = { [K in keyof T]?: T[K] extends (infer U)[] ? U[] : T[K] extends object ? DeepPartial<T[K]> : T[K] }

/** Partial pack data merged over a stub (research overrides, batch imports). */
export type PackOverride = DeepPartial<StatePack>

/**
 * Stub pack: every field not supplied by research is `null`/empty (= TODO), and the renderer falls back
 * to the shared UPC core with a visible marker.
 */
export function stubPack(code: StateCode, ...overrides: PackOverride[]): StatePack {
  const h = HOLOGRAPHIC_DATA[code]
  const name = h.name
  const w = h.executionWitnesses
  const base: StatePack = {
    id: packIdFor(code),
    code,
    name,
    label: name,
    shortLabel: name,
    completeness: 'stub',
    execution: {
      cite: w ? { cite: w.cite, source: RESEARCH_HOLO } : null,
      attestationRequiredByStatute: null,
      notaryRequired: null,
      notaryCites: [],
    },
    witnesses: {
      count: w ? w.count : null,
      countCite: w ? { cite: w.cite, source: RESEARCH_HOLO } : null,
      qualifications: null,
      interestedWitnessRule: null,
      interestedWitnessCites: [],
      notes: [],
    },
    attestation: { oathRequired: null, oathWording: null, cites: [], notes: [] },
    selfProvingAffidavit: {
      type: null,
      formLabel: null,
      venueCaption: [],
      venueNote: null,
      statutoryText: null,
      juratText: null,
      officerLines: [],
      witnessSlotsOnForm: null,
      officerRequired: null,
      cites: [],
      notes: [],
    },
    holographic: holographicFor(code),
    electronicWills: { status: 'unknown', note: null, cites: [] },
    remoteWitnessing: { status: 'unknown', note: null, cites: [], acknowledgmentForm: null },
    communityProperty: { regime: null, note: null, cites: [] },
    statutoryWillForm: { exists: null, cite: null },
    scopeNotes: { always: false, reasons: [], matterTriggers: [...CORE_SCOPE_TRIGGERS] },
    sources: [{ cite: 'Holographic-will row', source: RESEARCH_HOLO }],
    todos: [],
  }
  // Later overrides win (research memo overrides first, then batch data).
  const merged = overrides.reduce<StatePack>((acc, o) => mergePack(acc, o), base)
  // A generic "not loaded" item is skipped when a layer already carries a specific open item for the same
  // field (QA round 3: VT had both its §108 item and the generic statutoryText item).
  const field = (t: string) => t.slice(0, t.indexOf(':'))
  const specific = new Set(merged.todos.map(field))
  merged.todos = [...merged.todos, ...stubTodos(merged).filter((t) => !specific.has(field(t)))]
  return merged
}

export function mergePack(base: StatePack, o: PackOverride): StatePack {
  const out = structuredClone(base) as unknown as Record<string, unknown>
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined) continue
    const cur = out[k]
    if (k === 'todos' && Array.isArray(cur) && Array.isArray(v)) {
      // TODOs accumulate across layers so no unverified item from an earlier source is lost.
      out[k] = [...cur, ...v]
    } else if (cur && typeof cur === 'object' && !Array.isArray(cur) && v && typeof v === 'object' && !Array.isArray(v)) {
      out[k] = { ...(cur as object), ...(v as object) }
    } else {
      out[k] = v
    }
  }
  return out as unknown as StatePack
}

/** Auto-generated TODO list: every unresearched field is named so nothing hides behind a default. */
export function stubTodos(p: StatePack): string[] {
  const t: string[] = []
  if (!p.execution.cite) t.push('execution.cite: execution statute not loaded')
  if (p.witnesses.count === null) t.push('witnesses.count: not loaded (core default used)')
  if (!p.witnesses.qualifications) t.push('witnesses.qualifications: not loaded')
  if (!p.witnesses.interestedWitnessRule) t.push('witnesses.interestedWitnessRule: not loaded')
  if (p.execution.notaryRequired === null) t.push('execution.notaryRequired: not loaded')
  if (p.selfProvingAffidavit.type === null) t.push('selfProvingAffidavit.type: not loaded (UPC core model form used)')
  if (p.selfProvingAffidavit.type && p.selfProvingAffidavit.type !== 'none' && !p.selfProvingAffidavit.statutoryText)
    t.push('selfProvingAffidavit.statutoryText: statutory form text not loaded')
  if (p.selfProvingAffidavit.type && !p.selfProvingAffidavit.cites.length)
    t.push('selfProvingAffidavit.cites: statute cite not loaded')
  if (p.attestation.oathRequired === null) t.push('attestation.oathRequired: not loaded')
  if (p.attestation.oathRequired && !p.attestation.oathWording) t.push('attestation.oathWording: statutory oath text not loaded')
  if (p.attestation.oathRequired && !p.attestation.cites.length) t.push('attestation.cites: oath statute cite not loaded')
  if (p.electronicWills.status === 'unknown') t.push('electronicWills: not loaded')
  if (p.remoteWitnessing.status === 'unknown') t.push('remoteWitnessing: not loaded')
  if (p.communityProperty.regime === null) t.push('communityProperty.regime: not loaded')
  if (p.statutoryWillForm.exists === null) t.push('statutoryWillForm: not loaded')
  return t
}
