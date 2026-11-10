/**
 * Pack-driven jurisdiction checks: open items, scope notices, witness floor, SPA/oath gaps,
 * and the owner's holographic rules. Messages are drafting-aid observations.
 */
import { CORE_DEFAULT_WITNESS_COUNT } from '../core/upcCore'
import { getPack, packsByCode } from '../packs'
import type { StatePack, WillOptions } from '../packs/schema'
import { validateWillOptions } from './validateOptions'
import type { ValidationIssue } from './validateOptions'
import { citeDisplayText, citeListText, todoDisplayText, todoTextFor } from './displayText'

export { citeDisplayText, citeListText, todoDisplayText, todoTextFor }

export function effectiveWitnessCount(pack: StatePack): number {
  return pack.witnesses.count ?? CORE_DEFAULT_WITNESS_COUNT
}

export function executionCiteText(pack: StatePack): string {
  return pack.execution.cite ? citeDisplayText(pack.execution.cite.cite) : `[${pack.name} execution statute cite pending — TODO]`
}

/** Recommended witness count for the drafter: the statutory floor, but never below the core default (PA has 0). */
export function recommendedWitnessCount(pack: StatePack): number {
  return Math.max(effectiveWitnessCount(pack), CORE_DEFAULT_WITNESS_COUNT)
}

/** Open research items for a pack (pack.todos), listed as plain open items. */
export function openTodos(pack: StatePack): string[] {
  return pack.todos
}

export function openItemsNoticeText(pack: StatePack): string {
  const n = pack.todos.length
  return `${n} open research item${n === 1 ? '' : 's'}.`
}

/** Text used when a pack has no self-proving affidavit procedure; cites it when the pack has a cite. */
export function spaNoneText(pack: StatePack): string {
  const s = pack.selfProvingAffidavit
  const c = citeListText(s.cites)
  return `${pack.name} has no self-proving affidavit procedure (${c ? `see ${c}` : 'statute cite TODO'})`
}

export function spaCiteText(pack: StatePack): string {
  const s = pack.selfProvingAffidavit
  if (s.type === 'none') return `none — ${spaNoneText(pack)}`
  if (s.cites.length) return citeListText(s.cites)
  return 'UPC § 2-504 model form (state statutory form TODO)'
}

const cite = (p: StatePack) => citeListText(p.holographic.cites)

const EXTENT_TEXT: Record<string, string> = {
  'material-portions': 'the signature and the material portions must be in the testator’s handwriting',
  entirely: 'the entire will and the signature must be in the testator’s handwriting',
  'signature-only': 'there is no handwriting rule, but the will must be signed at the end',
  'not-applicable': 'handwritten wills are not a recognized form',
}

/**
 * States whose statutory missing-date block is downgraded to a warning by the owner's ruling. LA only
 * (Owner ruling 2026-10-08; logged in docs/research/DATA-CONFLICTS-2026-10-08.md). MI, NV and OK still block.
 */
export const DATE_BLOCK_DOWNGRADED_TO_WARN: readonly string[] = ['LA']

/** Checks inside the WARN tier, evaluated against the rules of the state whose law validates the will. */
function validStateChecks(opts: WillOptions, law: StatePack, issues: ValidationIssue[]) {
  const h = law.holographic
  const dated = opts.holographicDated ?? false
  const typed = opts.holographicHasTypedText ?? false

  if (!dated) {
    if (DATE_BLOCK_DOWNGRADED_TO_WARN.includes(law.code) && (h.dateRule === 'required' || h.dateRule === 'required-flexible')) {
      // Owner ruling 2026-10-08 (LA only): missing date is a warning, not a block.
      issues.push({
        id: 'holo-date-missing',
        level: 'warn',
        message: `${law.name}: date the handwritten will. ${h.notes.date.replace(/[.\s]+$/, '')}. Per the 2026-10-08 ruling a missing or incomplete date is a warning here, not a block, but the statute still lists the date as an element, so an undated handwritten will remains at risk. [${cite(law)}]`,
      })
    } else if (h.dateRule === 'required' || h.dateRule === 'required-flexible') {
      issues.push({
        id: 'holo-date-missing',
        level: 'block',
        message: `${law.name}: a holographic will must be dated (${h.notes.date}). Undated handwritten will fails a statutory element. [${cite(law)}]`,
      })
    } else if (h.dateRule === 'expected-with-cures' || h.dateRule === 'not-required-undated-risk') {
      issues.push({
        id: 'holo-date-missing',
        level: 'warn',
        message: `${law.name}: date the handwritten will. ${h.notes.date} [${cite(law)}]`,
      })
    } else if (h.dateRule !== 'not-applicable') {
      // F2 (QA round 1): no statutory date rule, but an undated will is still worse evidence.
      issues.push({
        id: 'holo-date-advisable',
        level: 'warn',
        message: `${law.name}: date the handwritten will. No date isn't fatal here, but a date helps resolve conflicts between multiple wills and questions about the testator's capacity when it was written. [${cite(law)}]`,
      })
    }
  }
  if (typed) {
    if (h.typedText === 'invalidates') {
      issues.push({
        id: 'holo-typed-text',
        level: 'block',
        message: `${law.name} requires the will to be entirely handwritten: typed or pre-printed dispositive text defeats the holographic form. [${cite(law)}]`,
      })
    } else if (h.typedText === 'surplusage-tolerated') {
      issues.push({
        id: 'holo-typed-text',
        level: 'warn',
        message: `${law.name}: non-handwritten words are tolerated only if they do not affect the meaning. Keep all dispositive text handwritten. [${cite(law)}]`,
      })
    } else if (h.typedText === 'tolerated-if-material-portions-handwritten') {
      issues.push({
        id: 'holo-typed-text',
        level: 'warn',
        message: `${law.name}: typed text is tolerated only if the material portions and signature are handwritten. [${cite(law)}]`,
      })
    }
  }
  if (h.signatureRule === 'at-end') {
    issues.push({
      id: 'holo-signature-at-end',
      level: 'warn',
      message: `${law.name}: the will must be signed at the end. ${h.notes.signature} [${cite(law)}]`,
    })
  }
  issues.push({
    id: 'holo-probate-proof',
    level: 'warn',
    message: `${law.name} probate proof for a handwritten will: ${h.probateProof || 'not located in research'}. [${cite(law)}]`,
  })
}

export function evaluateHolographic(opts: WillOptions): ValidationIssue[] {
  if ((opts.executionForm ?? 'attested') !== 'holographic') return []
  const issues: ValidationIssue[] = []
  const dom = getPack(opts.packId)
  const signedIn = opts.holographicSignedIn ? packsByCode[opts.holographicSignedIn] : dom
  const h = dom.holographic

  // The owner's hard rule: ALWAYS block Florida (domicile or place of signing).
  if (dom.code === 'FL' || signedIn.code === 'FL') {
    issues.push({
      id: 'holo-block-florida',
      level: 'block',
      message:
        'Holographic path BLOCKED (Florida): Florida does not accept handwritten wills, and Fla. Stat. §732.502(2) refuses out-of-state holographic wills even when valid where made. Use the attested will with two witnesses.',
    })
    return issues
  }

  if (h.status === 'limited-military') {
    if (!opts.holographicMilitaryConditionsMet) {
      issues.push({
        id: 'holo-block-military',
        level: 'block',
        message: `Holographic path BLOCKED (${dom.name}): handwritten wills are valid only under military/mariner conditions, which are not marked as met. ${h.militaryConditions} [${cite(dom)}]`,
      })
      return issues
    }
    issues.push({
      id: 'holo-military-strong',
      level: 'warn-strong',
      message: `STRONG WARNING (${dom.name}): handwritten will relies on the military/mariner exception and expires on its own terms. ${h.militaryConditions} [${cite(dom)}]`,
    })
    validStateChecks(opts, dom, issues)
    return issues
  }

  if (h.status === 'not-valid') {
    const routeOk =
      signedIn.code !== dom.code &&
      signedIn.holographic.status === 'valid' &&
      (h.outOfStateRecognition.rule === 'broad-place-or-domicile' || h.outOfStateRecognition.rule === 'place-of-execution-only')
    if (!routeOk) {
      const why =
        signedIn.code !== dom.code && signedIn.holographic.status === 'valid'
          ? ` ${dom.name}'s recognition rule does not save it (${h.outOfStateRecognition.rule}): ${h.outOfStateRecognition.text}`
          : ''
      const military = h.possibleMilitaryPrivilege ? ` Note: ${h.possibleMilitaryPrivilege}` : ''
      issues.push({
        id: 'holo-block-not-valid',
        level: 'block',
        message: `Holographic path BLOCKED (${dom.name}): handwritten (holographic) wills are not valid here.${why}${military} Use the attested will. [${cite(dom)}]`,
      })
      return issues
    }
    issues.push({
      id: 'holo-other-state-route',
      level: 'warn-strong',
      message: `STRONG WARNING: ${dom.name} does not recognize handwritten wills on its own. This one could be valid only through ${dom.name}'s rule recognizing wills valid where executed (${signedIn.name}): ${h.outOfStateRecognition.text} Limits apply (e.g. narrower savers and real property elsewhere). [${cite(dom)}]`,
    })
    validStateChecks(opts, signedIn, issues)
    return issues
  }

  // valid
  issues.push({
    id: 'holo-valid-state',
    level: 'warn',
    message: `${dom.name} recognizes handwritten wills: ${EXTENT_TEXT[h.handwritingExtent]}. A typed, witnessed will is still recommended. [${cite(dom)}]`,
  })
  validStateChecks(opts, dom, issues)
  return issues
}

const AMENDMENT_TEXT: Record<string, (n: string, heCite?: string | null, appliesFrom?: string | null) => string> = {
  'A-material-portions-codicil': (n) => `In ${n}, a signed handwritten note on a typed will can itself qualify as a holographic codicil if its material portions and signature are handwritten (highest risk).`,
  'B-standalone-holographic-codicil': (n) => `In ${n}, a handwritten addition that stands alone as a complete, wholly handwritten, signed instrument can operate as a codicil.`,
  'C-harmless-error': (n, heCite, appliesFrom) =>
    `${n} has a harmless-error / “writing added upon a document” statute${heCite ? ` (${heCite})` : ''}${appliesFrom ? ` for documents and writings executed on or after ${appliesFrom}` : ''}: a handwritten addition can be given effect on clear and convincing evidence of intent.`,
  'D-signature-only': (n) => `In ${n}, no witnesses are needed for a will signed at the end, so a signed handwritten addition may operate as a codicil (inference).`,
}

/**
 * Handwritten-additions warning. `withCite` (signing guide, QA round 3 F4) names the harmless-error statute
 * (pack.holographic.harmlessErrorCite) in the group C sentence; notices and the will keep the shorter
 * sentence because the same cite already appears in their handwritten-path notices.
 */
/**
 * Sentence for a harmless-error statute that reaches only the witnessing requirement (CA Prob. Code
 * §6110(c)(2): "If a will was not executed in compliance with paragraph (1) [witnessing] … at the time the
 * testator signed the will, the testator intended the will to constitute the testator's will").
 */
function harmlessErrorWitnessingOnlyText(pack: StatePack, heCite: string | null): string {
  return `${pack.name}'s harmless-error statute${heCite ? ` (${heCite})` : ''} reaches only the witnessing requirement: a will the testator signed but that was not properly witnessed can be treated as validly executed on clear and convincing evidence that, when signing, the testator intended it as a will.`
}

/**
 * OH R.C. 2107.24(A) (codes.ohio.gov, read 2026-10-08): a document not executed under § 2107.03 is treated as a
 * will only if a probate court, after a hearing, finds clear and convincing evidence that the decedent (1) prepared
 * it or caused it to be prepared, (2) signed it intending it as a will, and (3) signed it in the conscious presence
 * of two or more witnesses. An addition signed without two witnesses present fails element (3).
 */
function harmlessErrorHearingText(pack: StatePack, heCite: string | null): string {
  return `${pack.name}'s harmless-error statute${heCite ? ` (${heCite})` : ''} is narrower: a document not executed with the required formalities is treated as a will only if a probate court, after a hearing, finds clear and convincing evidence that the testator prepared it (or had it prepared), signed it intending it as a will, and signed it in the conscious presence of two or more witnesses. A handwritten addition signed without two witnesses present does not meet that test.`
}

/**
 * DC § 18-906 (code.dccouncil.gov, read 2026-10-08): a record readable as text not executed under § 18-905(a)
 * (electronic wills, D.C. Code ch. 18-9) is deemed compliant on clear and convincing evidence of the decedent's intent.
 */
function harmlessErrorElectronicOnlyText(pack: StatePack, heCite: string | null): string {
  return `The ${pack.name}'s harmless-error statute${heCite ? ` (${heCite})` : ''} applies to electronic wills only: an electronic will not executed with the required formalities can be given effect on clear and convincing evidence that the decedent intended it as a will (or as an addition, change, revocation or revival). It does not apply to paper wills, so it does not save handwriting added to a paper will.`
}

const HARMLESS_ERROR_SCOPE_TEXT: Partial<Record<NonNullable<StatePack['holographic']['harmlessErrorScope']>, (pack: StatePack, heCite: string | null) => string>> = {
  'witnessing-only': harmlessErrorWitnessingOnlyText,
  'hearing-witnessed-signature': harmlessErrorHearingText,
  'electronic-wills-only': harmlessErrorElectronicOnlyText,
}

export function handwrittenAmendmentWarning(pack: StatePack, { withCite = false }: { withCite?: boolean } = {}): ValidationIssue {
  const h = pack.holographic
  const groups = h.amendmentRiskGroups
  const heCite = withCite ? h.harmlessErrorCite : null
  const base = groups.length
    ? groups.map((g) => AMENDMENT_TEXT[g](pack.name, heCite, h.harmlessErrorAppliesFrom)).join(' ')
    : `In ${pack.name}, unwitnessed handwritten additions after signing likely have no dispositive effect, but strikeouts can raise partial-revocation questions (general inference, not verified state by state).`
  const scopeText = h.harmlessErrorScope ? HARMLESS_ERROR_SCOPE_TEXT[h.harmlessErrorScope] : undefined
  const specific = scopeText ? `${base} ${scopeText(pack, heCite)}` : base
  return {
    id: 'handwritten-amendment',
    level: 'warn',
    message: `Handwritten additions to a typed will can become valid amendments. ${specific} Do not handwrite on or mark up the signed will; to change it, sign a new will or codicil with the required formalities.`,
  }
}

const EWILL_TEXT: Record<StatePack['electronicWills']['status'], (p: StatePack) => string> = {
  recognized: (p) =>
    `Electronic wills: recognized in ${p.name}${p.electronicWills.cites.length ? ` (${citeListText(p.electronicWills.cites)})` : ''}. This drafter prepares a paper will; electronic signing is not supported here.`,
  'not-recognized': (p) => `Electronic wills: not recognized in ${p.name}. Sign on paper.`,
  'enacted-not-yet-effective': (p) =>
    `Electronic wills: enacted, not yet effective (effective ${p.electronicWills.effectiveDate ?? '[date missing]'}). Sign on paper for now.`,
  unknown: (p) => `Electronic wills: status not confirmed for ${p.name}. Sign on paper.`,
}

/** Readable e-will status (QA round 3 F3), e.g. "Electronic wills: enacted, not yet effective (effective 2027-12-12). Sign on paper for now." */
export function electronicWillStatusText(pack: StatePack): string {
  return EWILL_TEXT[pack.electronicWills.status](pack)
}

const REMOTE_TEXT: Record<Exclude<StatePack['remoteWitnessing']['status'], 'allowed-with-conditions'>, string> = {
  allowed: 'allowed',
  'not-allowed': 'not allowed; witnesses must be physically present',
  unknown: 'not confirmed; use witnesses who are physically present',
}

/**
 * Close a sentence: only `.`, `!` or `?` (optionally followed by one closing quote or bracket) count as an
 * existing end, so a note ending in a cite like "(§117.285(4))" still gets its full stop (QA PR #2 r1 F5).
 */
const sentence = (t: string) => (/[.!?]["'”’)\]]?$/.test(t.trim()) ? t.trim() : `${t.trim()}.`)

/** Display-only: upper-case the first character if it is a lowercase letter (pack data is not changed). */
const capitalizeFirst = (t: string) => t.replace(/^\p{Ll}/u, (c) => c.toUpperCase())

/**
 * Readable remote-witnessing status, e.g. "Remote witnessing: not allowed; witnesses must be physically present."
 * Conditional states show the conditions from the pack note in the same line (follow-up 1: no dangling
 * "see the pack note"); without a note the line says the conditions are not described.
 */
export function remoteWitnessingStatusText(pack: StatePack): string {
  const r = pack.remoteWitnessing
  const cites = r.cites.length ? ` (${citeListText(r.cites)})` : ''
  if (r.status === 'allowed-with-conditions') {
    const note = r.note?.trim()
    return note
      ? `Remote witnessing: allowed only under conditions${cites}. Conditions: ${sentence(capitalizeFirst(todoDisplayText(note).trim()))} This drafter assumes witnesses are physically present.`
      : `Remote witnessing: allowed only under conditions${cites}; the conditions are not described in this pack, so this drafter assumes witnesses are physically present.`
  }
  return `Remote witnessing: ${REMOTE_TEXT[r.status]}${cites}.`
}

/** Readable statutory-will-form flag, data-driven from statutoryWillForm (CA, ME, MI, WI today); null when none. */
export function statutoryWillFormText(pack: StatePack): string | null {
  const f = pack.statutoryWillForm
  if (f.exists !== true) return null
  return `${pack.name} has a statutory will form${f.cite ? ` (${citeDisplayText(f.cite.cite)})` : ''}. This draft is a custom will, not that form; consider whether the statutory form suits this matter.`
}

/** All pack-driven notices for the current matter (in addition to validateWillOptions). */
export function evaluateJurisdiction(opts: WillOptions): ValidationIssue[] {
  const pack = getPack(opts.packId)
  const issues: ValidationIssue[] = []

  if (pack.todos.length) {
    issues.push({
      id: 'open-todos',
      level: 'warn',
      message: `${pack.name}: ${openItemsNoticeText(pack)} ${pack.todos.map((t, i) => `(${i + 1}) ${todoTextFor(pack.code, t, opts.uiMode)}`).join(' ')}`,
    })
  }
  // Scope facts only (owner, 2026-10-13): no routing to an attorney and no export gating.
  if (pack.scopeNotes.always) {
    issues.push({ id: 'scope-state', level: 'warn', message: pack.scopeNotes.reasons.join(' ') })
  } else if (pack.scopeNotes.reasons.length) {
    issues.push({
      id: 'scope-topics',
      level: 'warn',
      message: `${pack.name} topics this draft does not model, if they apply to this matter: ${pack.scopeNotes.reasons.map((r) => r.replace(/[.;\s]+$/, '')).join('; ')}.`,
    })
  }
  if (opts.ownsRealEstateInOtherStates && pack.scopeNotes.matterTriggers.includes('multi-state-real-estate')) {
    issues.push({
      id: 'scope-multi-state-real-estate',
      level: 'warn',
      message: 'Real estate in more than one state can require ancillary probate and other states’ law.',
    })
  }
  if (opts.ownsPropertyAbroad && pack.scopeNotes.matterTriggers.includes('property-abroad')) {
    issues.push({
      id: 'scope-property-abroad',
      level: 'warn',
      message: 'Property outside the United States may be governed by foreign succession law and formalities.',
    })
  }

  const floor = effectiveWitnessCount(pack)
  if (!Number.isFinite(opts.witnessCount) || opts.witnessCount < floor) {
    issues.push({
      id: 'witness-below-floor',
      level: 'block',
      message: `${pack.name} needs at least ${floor} witnesses${pack.witnesses.count === null ? ' (shared core default; state count not loaded)' : ''}; draft is set to ${opts.witnessCount}.`,
    })
  }
  if (pack.witnesses.count === null) {
    issues.push({
      id: 'witness-count-core-default',
      level: 'warn',
      message: `${pack.name} execution witness count is not loaded; the shared core default (${floor}, UPC § 2-502) is used. Verify before execution.`,
    })
  }
  const s = pack.selfProvingAffidavit
  if (opts.includeSelfProvingAffidavit && s.type === 'none') {
    issues.push({
      id: 'spa-not-available',
      level: 'warn',
      message: `${spaNoneText(pack)}. The affidavit is omitted; witnesses may need to testify or the state’s other proof procedure used.`,
    })
  } else if (opts.includeSelfProvingAffidavit && !s.statutoryText && (s.type === 'witness-affidavit' || s.officerRequired === false || s.officerRequired === 'either')) {
    const kind =
      s.officerRequired === 'either'
        ? `self-proving ${s.type === 'witness-affidavit' ? 'witness affidavit' : 'affidavit'} (either sworn before an officer or a declaration under penalty of perjury with no officer; choose one)`
        : s.type === 'witness-affidavit'
          ? 'witness-only affidavit (no testator acknowledgment)'
          : 'self-proving clause (no notary or officer)'
    issues.push({
      id: 'spa-state-form-todo',
      level: 'warn',
      message: `${pack.name} ${kind}: statutory wording is not loaded. A placeholder with signature lines is shown; insert the statutory text before execution.`,
    })
  } else if (opts.includeSelfProvingAffidavit && !s.statutoryText) {
    issues.push({
      id: 'spa-model-form',
      level: 'warn',
      message: `${pack.name} statutory self-proving affidavit text is not loaded. The UPC § 2-504 model form from the shared core is shown; substitute the state form before execution.`,
    })
  }
  if (pack.attestation.oathRequired && !pack.attestation.oathWording) {
    issues.push({
      id: 'attestation-oath-todo',
      level: 'warn',
      message: `${pack.name} attestation needs witness oath / sworn-declaration wording. Statutory text is not loaded; insert it before execution.`,
    })
  }

  const form = statutoryWillFormText(pack)
  if (form) issues.push({ id: 'statutory-will-form', level: 'warn', message: form })

  issues.push(...evaluateHolographic(opts))
  issues.push(handwrittenAmendmentWarning(pack))
  return issues
}

/** Core drafting checks + pack-driven notices, in display order. */
export function allDraftIssues(opts: WillOptions): ValidationIssue[] {
  return [...validateWillOptions(opts), ...evaluateJurisdiction(opts)]
}
