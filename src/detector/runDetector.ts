import { getPack } from '../packs'
import type { DetectorFinding, ExecutionType, PackId, WillOptions } from '../packs/schema'

export type ExtractResult =
  | { ok: true; text: string; note: string }
  | { ok: false; error: string }

function push(
  out: DetectorFinding[],
  id: string,
  severity: DetectorFinding['severity'],
  title: string,
  detail: string,
  statuteCite?: string,
) {
  out.push({ id, severity, title, detail, statuteCite })
}

/** Best-effort visible text for checklist analysis — not a full layout engine. */
export function htmlToVisibleText(html: string): string {
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    for (const sel of ['script', 'style', 'noscript', 'template']) {
      doc.querySelectorAll(sel).forEach((el) => el.remove())
    }
    doc.querySelectorAll('[hidden], [aria-hidden="true"]').forEach((el) => el.remove())
    doc.querySelectorAll('[style]').forEach((el) => {
      const style = el.getAttribute('style') || ''
      if (/display\s*:\s*none/i.test(style) || /visibility\s*:\s*hidden/i.test(style)) {
        el.remove()
      }
    })
    return (doc.body?.textContent || '').replace(/\s+/g, ' ').trim()
  }

  // Node / no-DOMParser fallback: strip non-content blocks, then tags; decode common entities.
  let s = html.replace(/<!--[\s\S]*?-->/g, ' ')
  s = s.replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ')
  s = s.replace(/<[^>]*\bhidden\b[^>]*>[\s\S]*?<\/[^>]+>/gi, ' ')
  s = s.replace(/<[^>]*aria-hidden\s*=\s*["']true["'][^>]*>[\s\S]*?<\/[^>]+>/gi, ' ')
  s = s.replace(/<[^>]*style\s*=\s*["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden)[^"']*["'][^>]*>[\s\S]*?<\/[^>]+>/gi, ' ')
  s = s.replace(/<[^>]+>/g, ' ')
  s = s
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
  return s.replace(/\s+/g, ' ').trim()
}

export type DetectorMode = {
  /** When true, cross-check against wizard options for the same matter. Default false. */
  compareDraft?: boolean
  executionType?: ExecutionType
}

/**
 * Text review checklist — observations and verification tasks only.
 * Does not establish execution validity, signature authenticity, or capacity.
 */
export function runDetector(
  text: string,
  packId: PackId,
  draft?: WillOptions,
  mode: DetectorMode = {},
): DetectorFinding[] {
  const pack = getPack(packId)
  const t = text
  const executionType = mode.executionType ?? 'typed'
  const findings: DetectorFinding[] = []

  if (!t.trim()) {
    push(findings, 'empty', 'clarify', 'No text provided', 'Paste will text to run the checklist.')
    return findings
  }

  // Always-open verification tasks (even when keyword checks are quiet)
  push(
    findings,
    'unverified-execution',
    'verify',
    'Execution ceremony unverified',
    executionType === 'typed'
      ? 'Confirm the signing sequence, required witness presence, and signatures against the original and signing record.'
      : 'Confirm the execution and proof requirements for this instrument type against the original and available records.',
    pack.cites.execution,
  )
  push(
    findings,
    'unverified-signatures',
    'verify',
    'Signature authenticity unverified',
    'Confirm original signatures and identity of signers from the physical/electronic instrument — not from extracted text alone.',
  )
  push(
    findings,
    'unverified-capacity',
    'verify',
    'Capacity / undue influence unverified',
    'No checklist hit establishes testamentary capacity or freedom from undue influence. Use counsel observation and contemporaneous notes if those issues are live.',
  )

  if (packId === 'us-dc') {
    push(findings, 'dc-interested-witness', 'verify', 'Check whether an attesting witness receives a gift',
      'Identify every attesting witness and compare against beneficiaries. D.C. Code § 18-104 can void an interested witness’s gift, with limited exceptions; the witness remains competent. Adding a third witness does not itself preserve the gift.',
      'D.C. Code § 18-104')
    push(findings, 'dc-family-rights', 'verify', 'Confirm spouse and domestic-partner rights',
      'Confirm legal marriage or qualifying domestic-partner status and any agreement or election affecting the survivor’s statutory share. Do not infer status from the word “partner” or assume an omission clause waives those rights.',
      'D.C. Code §§ 19-112–19-115')
  }

  if (executionType === 'holographic' && packId === 'us-dc') {
    push(findings, 'dc-handwritten-witnesses', 'verify', 'Check D.C. witness requirements for a handwritten will',
      'Handwriting alone does not replace the two credible attesting witnesses required by § 18-103. Inspect signatures and the signing record, and identify any separate governing execution law.',
      'D.C. Code § 18-103')
    push(findings, 'holograph-original', 'verify', 'Locate and inspect the handwritten original',
      'Check every page, signature, alteration, and any printed or typed additions against the transcription.')
  } else if (executionType === 'holographic') {
    push(findings, 'holograph-handwriting', 'verify', 'Verify handwriting and proof witnesses',
      packId === 'us-va'
        ? 'Confirm the will is wholly in the testator’s handwriting and signed by the testator; identify at least two disinterested witnesses who can prove those facts.'
        : 'Confirm which handwriting, signature, and proof requirements apply in the governing jurisdiction, and identify people familiar with the testator’s handwriting.',
      pack.cites.execution)
    push(findings, 'holograph-original', 'verify', 'Locate and inspect the handwritten original',
      'Record where the original is kept. Check every page, signature, alteration, and any printed or typed additions against the transcription.')
  } else if (executionType === 'unsure') {
    push(findings, 'execution-type', 'clarify', 'Identify the instrument’s execution type',
      'Inspect the original to determine whether it is typed or wholly handwritten before applying the corresponding signing and proof checklist.')
  }

  if (!/\b(last will|testament)\b/i.test(t)) {
    push(
      findings,
      'title',
      'clarify',
      'Instrument title unclear',
      'Text does not clearly identify itself as a last will and testament. Confirm instrument type.',
    )
  }

  const dcDueExecution =
    /\bin our presence\b/i.test(t) &&
    /\bsound mind\b/i.test(t) &&
    /\bdisinterested witness\b/i.test(t) &&
    /\bdue execution\b/i.test(t)
  if (packId === 'us-dc' && executionType === 'typed' && /\b(witness|attestation)\b/i.test(t) && !dcDueExecution) {
    push(
      findings,
      'dc-due-execution',
      'update',
      'D.C. attestation does not recite due execution',
      'State that the testator signed in the witnesses’ presence, was of sound mind and acting freely, and that the witnesses are disinterested. That recital is what a D.C. paper attestation uses for probate proof. It is not a statutory form, and it is not a self-proving affidavit.',
      'D.C. Code §§ 18-103, 20-312',
    )
  }

  if (executionType === 'typed' && !/\b(witness|attesting|attestation)\b/i.test(t)) {
    push(
      findings,
      'witness-language',
      'verify',
      'No witness / attestation wording in text',
      `Pack ${pack.shortLabel} typically uses an attested will (≥ ${pack.witnessFloor} witnesses). Confirm witness signatures and execution details on the original instrument.${packId === 'us-dc' ? ' Handwriting alone does not dispense with D.C. witnesses.' : ' Holographic wills follow a separate proof path.'}`,
      pack.cites.execution,
    )
  }

  const witnessLineHits = (t.match(/\bwitness\b/gi) || []).length
  if (executionType === 'typed' && witnessLineHits > 0 && witnessLineHits < 2) {
    push(
      findings,
      'witness-count-thin',
      'verify',
      'Few “witness” word hits in text',
      `Word-count heuristic only (not signature lines). Statutory floor is often ${pack.witnessFloor} witnesses — confirm signature blocks on the instrument.`,
      pack.cites.execution,
    )
  }

  if (executionType === 'typed' && /\bholograph/i.test(t) && /\bwitness/i.test(t)) {
    push(
      findings,
      'holograph-mix',
      'clarify',
      'Holograph language mixed with witness formalities',
      'Holographic and attested wills follow different proof paths. Clarify which execution theory applies.',
    )
  }

  const hasSpa = /\bself-?prov/i.test(t) || /\baffidavit\b/i.test(t)
  if (packId === 'us-dc' && /\bself-?prov/i.test(t)) {
    push(findings, 'dc-paper-proof', 'clarify', 'Identify the instrument before applying self-proof',
      'For a D.C. paper will, apply §§ 20-312 and 20-324 for probate proof. Section 18-908 applies to electronic wills; a Virginia or UPC affidavit does not establish that procedure for this paper packet.',
      'D.C. Code §§ 20-312, 20-324; § 18-908')
  }
  if (executionType === 'typed' && pack.recommendsSpa && !hasSpa) {
    push(
      findings,
      'spa-missing',
      'add',
      'No self-proving affidavit wording detected',
      'Pack recommends a statutory self-proving affidavit to ease probate proof. Absence from text is not the same as an invalid will.',
      pack.cites.selfProving,
    )
  }
  if (packId !== 'us-dc' && executionType === 'typed' && hasSpa && /notary\s*$/im.test(t) && !/subscribed,\s*sworn/i.test(t) && !/before me/i.test(t)) {
    push(
      findings,
      'spa-thin',
      'update',
      'Self-proving block looks incomplete in text',
      'A bare “Notary” signature line is weaker than a statutory officer’s certificate (venue, appearances, subscribed/sworn acknowledgment).',
      pack.cites.selfProving,
    )
  }
  if (
    executionType === 'typed' &&
    packId === 'us-va' &&
    hasSpa &&
    !/64\.2-452|64\.2-453/i.test(t) &&
    !/sound and disposing mind/i.test(t)
  ) {
    push(
      findings,
      'spa-va-form',
      'update',
      'SPA text may not track Virginia statutory form',
      'Virginia self-proving affidavits should substantially follow Va. Code § 64.2-452 (or § 64.2-453). A statute cite alone is not enough; look for the officer certificate substance.',
      pack.cites.selfProving,
    )
  }

  if (/\bresidue|rest,? residue|rest and residue\b/i.test(t) === false) {
    push(
      findings,
      'residue-missing',
      'add',
      'No clear residuary clause in text',
      'Without a residue article, leftover assets may pass by intestacy — confirm disposition on the instrument.',
    )
  }
  if (/\bto my children\b/i.test(t) && !/\badopt/i.test(t) && !/\bafter-?born|hereafter born|pretermitt/i.test(t)) {
    push(
      findings,
      'children-def',
      'clarify',
      '“To my children” without definition cues',
      'Consider defining children (including adopted) and after-born / pretermitted language.',
    )
  }

  if (!/\bexecutor|personal representative\b/i.test(t)) {
    push(
      findings,
      'executor-missing',
      'add',
      'No executor / personal representative wording',
      'Nominate an executor and preferably an alternate — confirm on the instrument.',
    )
  } else if (!/\balternate executor|successor executor|if .+ fails or ceases|substitute executor\b/i.test(t)) {
    push(
      findings,
      'alt-executor',
      'add',
      'No alternate executor wording detected',
      'Add a successor executor if the primary cannot serve.',
    )
  }

  if (/\bguardian\b/i.test(t) && !/\b(custodian|utma|trust|conservator)\b/i.test(t) && !(packId === 'us-dc' && /\bguardian of (?:the |a minor[’']s )?estate\b/i.test(t))) {
    push(
      findings,
      'guardian-property',
      'clarify',
      'Guardian named without clear property path cues',
      'Guardian of the person ≠ money manager. Specify trust, UTMA custodian, or conservatorship for a minor’s property.',
    )
  }

  if (/\bno-?contest|in terrorem|shall contest\b/i.test(t)) {
    if (!/\$\s*\d|sum of|nominal|five thousand|\$5,000/i.test(t) && /\bdisinherit|I have intentionally|omit\b/i.test(t)) {
      push(
        findings,
        'no-contest-no-gift',
        'soften',
        'No-contest clause may lack deterrent gift cues',
        'A disinherited contestant with nothing to lose has little incentive to respect an in terrorem clause. Consider a named nominal gift or rethink the clause — counsel review required.',
      )
    }
    if (/\bany proceeding|any challenge whatsoever|in any manner\b/i.test(t)) {
      push(
        findings,
        'no-contest-overbroad',
        'soften',
        'No-contest language may be overbroad',
        'Overbroad forfeiture clauses can invite construction fights or limited enforceability. Narrow to contests seeking to invalidate the will.',
      )
    }
  }

  if (!/\brevoke\b/i.test(t)) {
    push(
      findings,
      'revoke-missing',
      'update',
      'No express revocation wording detected',
      'Add an express revocation of prior wills and codicils unless intentional coordination requires otherwise.',
    )
  }

  // Draft-blank years only — do not imply an executed will “expires.”
  if (/\b20(0\d|1\d|2[0-2])\b/.test(t) && /_{3,}|\[[^\]]*\]|blank|handout|template/i.test(t)) {
    push(
      findings,
      'stale-year-blank',
      'update',
      'Possible stale year in a draft blank/template',
      'If this is an unexecuted template with an old printed year, update blanks to the intended execution date. Do not alter the date on an already-executed instrument.',
    )
  }

  if (/\bcondition that .{0,40}(divorce|marry|not marry|change religion)\b/i.test(t)) {
    push(
      findings,
      'suspect-condition',
      'soften',
      'Condition may be unenforceable or contested',
      'Some marital/religious conditions are limited or void as against public policy. Check whether this condition is enforceable before relying on it.',
    )
  }

  if (mode.compareDraft && draft) {
    if (draft.hasMinorChildren && !/\bguardian\b/i.test(t)) {
      push(
        findings,
        'draft-guardian',
        'add',
        'Current draft flags minors but pasted text lacks guardian cues',
        'Comparison mode: wizard indicates minor children; nominate a guardian of the person and a property path.',
      )
    }
    if (packId !== 'us-dc' && executionType === 'typed' && draft.includeSelfProvingAffidavit && !hasSpa) {
      push(
        findings,
        'draft-spa',
        'add',
        'Current draft expects SPA but pasted text has none',
        'Comparison mode: align the uploaded will with the draft’s self-proving setting.',
        pack.cites.selfProving,
      )
    }
    if (executionType === 'typed' && draft.witnessCount === 3 && !/\bwitness 3\b|\bthird witness\b/i.test(t)) {
      push(
        findings,
        'draft-three-witness',
        'update',
        'Current draft set for three witnesses',
        'Comparison mode: confirm three witness signature lines appear on the instrument.',
      )
    }
  }

  const order: DetectorFinding['severity'][] = ['verify', 'update', 'clarify', 'add', 'soften']
  for (const finding of findings) {
    finding.section = findingSection(finding.id)
    const pattern = evidencePatterns[finding.id]
    const match = pattern ? text.match(pattern) : null
    if (match?.index != null) finding.evidence = { start: match.index, end: match.index + match[0].length, text: match[0] }
  }
  findings.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity))
  return findings
}

export { extractTextFromFile } from './extractText'

const evidencePatterns: Record<string, RegExp> = {
  'children-def': /\bto my children\b/i,
  'guardian-property': /\bguardian\b/i,
  'alt-executor': /\bexecutor|personal representative\b/i,
  'witness-count-thin': /\bwitness\b/i,
  'holograph-mix': /\bholograph\w*/i,
  'spa-thin': /notary\s*$/im,
  'spa-va-form': /\bself-?prov\w*|\baffidavit\b/i,
  'no-contest-no-gift': /\bno-?contest|in terrorem|shall contest\b/i,
  'no-contest-overbroad': /\bany proceeding|any challenge whatsoever|in any manner\b/i,
  'stale-year-blank': /\b20(0\d|1\d|2[0-2])\b/,
  'suspect-condition': /\bcondition that .{0,40}(divorce|marry|not marry|change religion)\b/i,
}
function findingSection(id: string): string {
  if (id === 'dc-family-rights') return 'family'
  if (/executor|guardian/.test(id)) return 'fiduciaries'
  if (/children/.test(id)) return 'family'
  if (/residue/.test(id)) return 'gifts'
  if (/contest|condition/.test(id)) return 'contest'
  if (/revoke|title/.test(id)) return 'matter'
  return 'closing'
}
