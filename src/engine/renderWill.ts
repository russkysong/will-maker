import { CORE_ATTESTATION_TEXT, CORE_DEFAULT_WITNESS_COUNT, CORE_MODEL_SPA, CORE_SIGNING_STEPS, CORE_SIGNING_STEPS_NO_SPA } from '../core/upcCore'
import { getPack } from '../packs'
import type { StatePack, WillOptions } from '../packs/schema'
import {
  allDraftIssues,
  effectiveWitnessCount,
  electronicWillStatusText,
  executionCiteText,
  handwrittenAmendmentWarning,
  openItemsNoticeText,
  openTodos,
  spaCiteText,
  spaNoneText,
} from './jurisdiction'
import { isUnresolved } from './validateOptions'
import { citeListText, todoTextFor } from './displayText'
import type { ValidationIssue } from './validateOptions'

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function nameOrBlank(s: string, placeholder = '[NAME]'): string {
  const t = s.trim()
  return t ? esc(t) : placeholder
}

/** Short class reference for gift sentences — definitions stay in the family article. */
function childrenClassRef(opts: WillOptions): string {
  const named = opts.children.map((c) => c.name.trim()).filter(Boolean)
  if (named.length) {
    return `my children (${named.map(esc).join(', ')})`
  }
  return 'my children'
}

function familyDefinitions(opts: WillOptions): string {
  const parts: string[] = []
  if (opts.defineChildrenIncludeAdopted) {
    parts.push('For purposes of this Will, “children” and “issue” include children lawfully adopted by me.')
  }
  if (opts.includeAfterBornLanguage) {
    parts.push('References to my children include any child hereafter born to or adopted by me.')
  }
  return parts.join(' ')
}

function familyArticle(opts: WillOptions): string {
  const named = opts.children.map((c) => c.name.trim()).filter(Boolean)
  const defs = familyDefinitions(opts)
  const childrenLine = named.length
    ? `My children are: ${named.map(esc).join(', ')}.`
    : opts.includeAfterBornLanguage || opts.defineChildrenIncludeAdopted
      ? ''
      : ''

  if (opts.hasSpouse) {
    const name = nameOrBlank(opts.spouseName, opts.partnerIsLegalSpouse ? '[SPOUSE]' : '[PARTNER]')
    const status = opts.partnerIsLegalSpouse
      ? `I am married to ${name}.`
      : `I name ${name} as a partner beneficiary under this Will (not asserted here as a legal spouse).`
    const body = [status, childrenLine, defs].filter(Boolean).join(' ')
    return `<h2>Article — Family</h2>\n<p>${body}</p>`
  }

  if (childrenLine || defs) {
    return `<h2>Article — Family</h2>\n<p>${[childrenLine, defs].filter(Boolean).join(' ')}</p>`
  }
  return ''
}

function residueArticle(opts: WillOptions): string {
  const spouse = nameOrBlank(opts.spouseName, opts.partnerIsLegalSpouse ? '[SPOUSE]' : '[PARTNER]')
  const kids = childrenClassRef(opts)
  switch (opts.residueMode) {
    case 'spouse_then_children':
      if (opts.hasSpouse) {
        return `I give the residue of my estate to ${spouse}, if ${spouse} survives me. If ${spouse} does not survive me, I give the residue to ${kids}, in equal shares, by right of representation.`
      }
      return `I give the residue of my estate to ${kids}, in equal shares, by right of representation.`
    case 'children_equal':
      return `I give the residue of my estate to ${kids}, in equal shares, by right of representation.`
    case 'named_percent': {
      const rows = opts.residueNamed.filter((r) => r.name.trim() || r.percent !== 0)
      if (!rows.length) {
        return '[INCOMPLETE — named residue percentages not provided. Residue is not allocated by this draft.]'
      }
      return `I give the residue of my estate as follows: ${rows
        .map((r) => {
          const pct = Number.isFinite(r.percent) ? `${r.percent}%` : '[invalid %]'
          const name = r.name.trim() ? esc(r.name.trim()) : '[NAME]'
          return `${pct} to ${name}`
        })
        .join('; ')}.`
    }
    case 'charity':
      return `I give the residue of my estate to ${nameOrBlank(opts.residueCharityName, '[CHARITY]')}, for its general charitable purposes.`
  }
}

function specificGiftsArticle(opts: WillOptions): string {
  const gifts = opts.specificGifts.filter((g) => g.description.trim() || g.beneficiary.trim())
  if (!gifts.length) return ''
  const items = gifts
    .map((g) => {
      const d = g.description.trim()
      const b = g.beneficiary.trim()
      if (d && b) return `<li>I give ${esc(d)} to ${esc(b)}.</li>`
      return `<li class="warn-inline">[INCOMPLETE gift — description: “${esc(d || '…')}”; beneficiary: “${esc(b || '…')}”.]</li>`
    })
    .join('\n')
  return `<h2>Article — Specific Gifts</h2>\n<ol class="gifts">${items}</ol>`
}

function planningArticles(opts: WillOptions): string {
  const articles: string[] = []
  const debts: string[] = []
  if (opts.debtsPolicy === 'residue') {
    debts.push('I direct my Executor to pay my legally enforceable unsecured debts and the expenses of administering my estate from the residue of my probate estate, subject to applicable law and creditor priorities.')
  }
  if (opts.mortgagePolicy === 'subject_to') {
    debts.push('Property given under this Will shall pass subject to any mortgage or other encumbrance securing a debt on that property, without payment of that secured debt from the residue of my estate, except as applicable law requires.')
  } else if (opts.mortgagePolicy === 'discharge') {
    debts.push('I direct my Executor to discharge mortgages and other debts secured by property given under this Will from the residue of my probate estate to the extent funds are available, subject to applicable law and creditor priorities.')
  }
  if (debts.length) articles.push(`<h2>Article — Debts and Encumbrances</h2>\n<p>${debts.join(' ')}</p>`)
  if (opts.personalPropertyPlan === 'named') {
    articles.push(`<h2>Article — Tangible Personal Property</h2>\n<p>I give my household furnishings, clothing, jewelry, and other tangible personal property not otherwise specifically given by this Will to ${nameOrBlank(opts.personalPropertyRecipient ?? '', '[PERSONAL PROPERTY RECIPIENT]')}, if that recipient survives me. Any such property not passing under this gift shall become part of my residuary estate.</p>`)
  } else if (opts.personalPropertyPlan === 'residue') {
    articles.push('<h2>Article — Tangible Personal Property</h2>\n<p>My tangible personal property not otherwise specifically given by this Will shall become part of my residuary estate.</p>')
  }
  if (opts.funeralWishes?.trim()) {
    articles.push(`<h2>Article — Funeral Wishes</h2>\n<p>I express the following wishes concerning my funeral and disposition of my remains:</p>\n<p>${esc(opts.funeralWishes.trim()).replace(/\r?\n/g, '<br/>')}</p>`)
  }
  if (opts.includeAdministrationPowers) {
    articles.push('<h2>Article — Administration Powers</h2>\n<p>Subject to applicable law, I authorize my Executor to collect and safeguard estate property; retain or sell estate assets; pay proper estate expenses and enforceable claims; settle claims; employ and compensate professional advisers; and distribute estate property in cash or in kind. These powers shall be exercised for the administration of my estate and do not change the beneficial gifts made by this Will.</p>')
  }
  for (const clause of opts.customClauses ?? []) {
    articles.push(`<h2>Article — ${nameOrBlank(clause.title, '[CUSTOM ARTICLE TITLE]')}</h2>\n<p>${clause.text.trim() ? esc(clause.text.trim()).replace(/\r?\n/g, '<br/>') : '[CUSTOM ARTICLE TEXT REQUIRED]'}</p>`)
  }
  return articles.join('\n')
}

function fiduciariesArticles(opts: WillOptions): string {
  const exec = nameOrBlank(opts.executorName, '[EXECUTOR]')
  const alt = opts.alternateExecutorName.trim()
    ? ` If ${exec} fails or ceases to serve, I nominate ${esc(opts.alternateExecutorName.trim())} as Executor.`
    : ''
  const bond = opts.waiveBond
    ? opts.packId === 'us-dc'
      ? ' I waive bond for my Executor, subject to the Court’s authority under D.C. Code § 20-502.'
      : ' I direct that no surety bond be required of any Executor.'
    : ''

  let guardian = ''
  if (opts.hasMinorChildren) {
    const g = nameOrBlank(opts.guardianOfPersonName, '[GUARDIAN OF THE PERSON]')
    const ag = opts.alternateGuardianName.trim()
      ? ` If ${g} fails or ceases to serve, I nominate ${esc(opts.alternateGuardianName.trim())}.`
      : ''
    let property = ''
    if (opts.propertyPath === 'trust') {
      property = `<p class="warn-inline">[MUST BE COMPLETED — “trust” path is not a supported trust instrument in this engine. Identify the trust, distribution ages, successors, and remainder before relying on this paragraph.]</p>
<p>Placeholder intention only: property passing to a minor under this Will is intended to be held by ${nameOrBlank(opts.propertyFiduciaryName, '[TRUSTEE]')} under a separately completed trust arrangement, rather than delivered to a guardian of the person as personal funds.</p>`
    } else if (opts.propertyPath === 'utma') {
      property = opts.packId === 'us-dc'
        ? `<p>I authorize my Executor to transfer property passing to a minor under this Will to ${nameOrBlank(opts.propertyFiduciaryName, '[CUSTODIAN]')}, as custodian for that minor under the District of Columbia Uniform Transfers to Minors Act, D.C. Code §§ 21-301 et seq. The custodianship shall terminate when the minor reaches 18 years of age or on the minor’s earlier death, as provided in § 21-320.</p>`
        : `<p>I authorize transfers to a custodian for a minor under the Uniform Transfers to Minors Act, with ${nameOrBlank(opts.propertyFiduciaryName, '[CUSTODIAN]')} as custodian. [Specify the applicable state’s custodianship terms and transfer age.]</p>`
    } else if (opts.propertyPath === 'conservator') {
      property = opts.packId === 'us-dc'
        ? `<p>I nominate ${nameOrBlank(opts.propertyFiduciaryName, '[GUARDIAN OF THE ESTATE]')} as guardian of the estate of each minor child who receives property from me, subject to court approval under D.C. Code §§ 21-105–21-106.</p>`
        : `<p>If a conservatorship of a minor’s estate becomes necessary, I nominate ${nameOrBlank(opts.propertyFiduciaryName, '[CONSERVATOR]')} (understanding court supervision applies).</p>`
    } else {
      property = `<p class="warn-inline">[No property path specified for minors — custody nomination alone does not manage inherited funds.]</p>`
    }
    guardian = `<h2>Article — Guardian of the Person</h2>
<p>If I am the sole surviving parent of a minor child, I nominate ${g} as guardian of the person of each minor child.${ag}</p>
${property}`
  }

  return `<h2>Article — Executor</h2>
<p>I nominate ${exec} as Executor of this Will.${alt}${bond}</p>
${guardian}`
}

function contestArticles(opts: WillOptions): string {
  let html = ''
  if (opts.expressOmissionReasons.trim()) {
    html += `<h2>Article — Intentional Omissions</h2>
<p>${esc(opts.expressOmissionReasons.trim())}</p>`
  }
  if (opts.includeRadicalDepartureRecital) {
    html += `<h2>Article — Recital</h2>
<p>I have carefully considered my family and prior estate plans. Any departure from prior instruments or from expectations of relatives is intentional.</p>`
  }
  if (opts.includeNoContest) {
    const recipient = opts.noContestNominalRecipient.trim()
    let giftNote = ''
    if (opts.noContestNominalGift && recipient && opts.nominalGiftAmount > 0) {
      giftNote = `<p>I give ${esc(recipient)} the sum of $${opts.nominalGiftAmount.toLocaleString('en-US')}, subject to the following forfeiture clause.</p>`
    } else if (opts.noContestNominalGift) {
      giftNote = `<p class="warn-inline">[SUSPENDED — nominal no-contest gift requires an expressly identified recipient and amount. Unidentified “any person” class gifts are not generated.]</p>`
    } else {
      giftNote = `<p class="warn-inline">[Note: no-contest without a real gift may give a disinherited contestant little to lose. Omission reasons are not a substitute for a deterrent gift.]</p>`
    }
    html += `<h2>Article — No-Contest</h2>
${giftNote}
<p>If any beneficiary under this Will shall contest or seek to invalidate this Will, any share or gift given to that beneficiary shall be revoked in full, and that beneficiary shall be treated as having predeceased me without surviving issue for purposes of this Will.</p>`
  }
  return html
}

function pronounFor(t: string): string {
  return t.includes('[') ? 'his/her' : 'the Testator’s'
}

function fill(text: string, t: string): string {
  return text.replace(/\{\{TESTATOR\}\}/g, t)
}

export function renderAttestationHtml(opts: WillOptions, pack: StatePack): string {
  const t = nameOrBlank(opts.testatorFullName, '[TESTATOR]')
  const date = opts.executionDate.trim() || '____________'
  const lines = Array.from({ length: Math.max(0, Math.floor(opts.witnessCount)) }, (_, i) => {
    return `<div class="sig-line">
<p>_______________________________ &nbsp;&nbsp; residing at _______________________________</p>
<p class="muted">Witness ${i + 1}</p>
</div>`
  }).join('\n')
  const body = CORE_ATTESTATION_TEXT.replace(/\{\{TESTATOR\}\}/g, t)
    .replace('{{PRONOUN}}', pronounFor(t))
    .replace('{{DATE}}', esc(date))
  const a = pack.attestation
  const oath = a.oathRequired
    ? a.oathWording
      ? `<p class="attestation-oath">${esc(a.oathWording)}</p>`
      : `<p class="warn-inline attestation-oath-todo" data-todo="attestation.oathWording">[OATH WORDING REQUIRED — ${esc(pack.name)} attestation must include the witnesses’ oath / sworn declaration. Statutory wording not loaded (TODO); cite: ${a.cites.length ? esc(citeListText(a.cites)) : 'pending'}. An attorney must insert it before execution.]</p>`
    : ''
  const countTodo =
    pack.witnesses.count === null
      ? `<p class="muted todo" data-todo="witnesses.count">[TODO — ${esc(pack.name)} execution witness count not loaded; shared core default of ${CORE_DEFAULT_WITNESS_COUNT} (UPC § 2-502) used. Verify before execution.]</p>`
      : ''
  const interested = opts.interestedWitnessWarning
    ? pack.witnesses.interestedWitnessRule
      ? `<p class="muted">[Practice preference: use disinterested witnesses. ${esc(pack.witnesses.interestedWitnessRule)}]</p>`
      : `<p class="muted" data-todo="witnesses.interestedWitnessRule">[Practice preference: use disinterested witnesses. ${esc(pack.name)} interested-witness rule not loaded (TODO).]</p>`
    : ''
  return `<h2 class="closing">Attestation</h2>
<p>${body}</p>
${oath}
${lines}
${countTodo}
${interested}`
}

function selfProvingBlock(opts: WillOptions, pack: StatePack): string {
  if (!opts.includeSelfProvingAffidavit) return ''
  const s = pack.selfProvingAffidavit
  const t = nameOrBlank(opts.testatorFullName, '[TESTATOR]')
  if (s.type === 'none') {
    return `<p class="muted spa-none" data-spa="none">[No self-proving affidavit: ${esc(spaNoneText(pack))}. Witness testimony or the state’s other proof procedure may be needed at probate.]</p>`
  }
  const slots = s.witnessSlotsOnForm ?? 2
  const slotNote =
    opts.witnessCount > slots
      ? `<p class="muted">[Note: this statutory form shows ${slots} attesting witnesses. If ${opts.witnessCount} witnesses signed the will, identify which ${slots} appear on the affidavit — do not assume all ${opts.witnessCount} are covered.]</p>`
      : ''
  if (s.statutoryText) {
    const caption = s.venueCaption.length
      ? `<p><strong>${esc(s.venueCaption[0])}</strong>${s.venueCaption.slice(1).map((l) => `<br/>\n${esc(l)}`).join('')}</p>`
      : ''
    // Signature lines as printed on the statutory form (VA § 64.2-452: 40 underscores; leftovers item 2).
    const sigLine = s.signatureLine ?? '_______________________________'
    const witnessSigs = Array.from({ length: slots }, () => `<div class="sig-line"><p>${sigLine}</p><p class="muted">Witness</p></div>`).join('\n')
    // Pack officer lines carry their own signature line (validator: the first line has a blank), so the
    // statutory officer block renders verbatim (VA § 64.2-452: "SIGNED ____…", polish 2026-10-08).
    const officer = s.officerLines.length
      ? `<div class="sig-line">${s.officerLines.map((l) => `<p class="muted">${esc(l)}</p>`).join('\n')}</div>`
      : '<div class="sig-line"><p>_______________________________</p><p class="muted">(Official capacity of officer)</p></div>'
    return `<h2 class="closing">Self-Proving Affidavit</h2>
<p class="muted" data-spa="${esc(s.type ?? '')}">${esc(s.formLabel ?? `Statutory form — ${citeListText(s.cites)}`)}</p>
${slotNote}
${caption}
${s.venueNote ? `<p class="muted">[${esc(s.venueNote)}]</p>` : ''}
<p>${fill(esc(s.statutoryText), t)}</p>
<div class="sig-line"><p>${sigLine}</p><p class="muted">Testator</p></div>
${witnessSigs}
${s.juratText ? `<p>${fill(esc(s.juratText), t)}</p>` : ''}
${officer}`
  }
  const sigs = (n: number) => Array.from({ length: n }, () => '<div class="sig-line"><p>_______________________________</p><p class="muted">Witness</p></div>').join('\n')
  const citeList = esc(citeListText(s.cites) || 'statute cite TODO')
  if (s.officerRequired === 'either') {
    // Statute allows a sworn form before an officer OR an unsworn declaration under penalty of perjury
    // (NV NRS 133.050(2)/(3), OK 84 O.S. §55(5)(a)/(b)). Show both options; never the core model form.
    const witnessOnly = s.type === 'witness-affidavit'
    const who = witnessOnly ? 'the attesting witnesses' : 'the testator and the attesting witnesses'
    return `<h2 class="closing">${witnessOnly ? 'Self-Proving Affidavit or Declaration of Attesting Witnesses' : 'Self-Proving Affidavit or Declaration'}</h2>
<p class="muted" data-spa="either">${esc(s.formLabel ?? `Officer affidavit or declaration under penalty of perjury — ${citeListText(s.cites)}`)}</p>
<p class="muted todo" data-todo="selfProvingAffidavit.statutoryText">[TODO — ${esc(pack.name)} allows either of two self-proving options. Use ONE, and insert that option's statutory wording from ${citeList} before use (wording not loaded).${witnessOnly ? ' There is no testator acknowledgment.' : ''}]</p>
<ol class="spa-options" data-spa-options="2">
<li><strong>Option A — sworn before an officer:</strong> ${who} swear to the statement before an officer authorized to administer oaths, who signs on the officer line.</li>
<li><strong>Option B — declaration, no officer:</strong> ${who} sign the statement as a declaration under penalty of perjury. No notary or officer signs; leave the officer line blank.</li>
</ol>
${slotNote}
${witnessOnly ? '' : '<div class="sig-line"><p>_______________________________</p><p class="muted">Testator</p></div>\n'}${sigs(slots)}
<div class="sig-line"><p>_______________________________</p><p class="muted">(Officer authorized to administer oaths — Option A only; leave blank for the Option B declaration)</p></div>`
  }
  if (s.type === 'witness-affidavit') {
    // Witness-only affidavit: no testator acknowledgment, so the combined UPC model form would be wrong.
    // officerUnknown: the pack records an unresolved officer requirement (MS §91-7-7 vs §91-7-9).
    const officerUnknown = s.officerRequired === null && pack.todos.some((t) => t.startsWith('selfProvingAffidavit.officerRequired: unknown'))
    return `<h2 class="closing">Self-Proving Affidavit of Attesting Witnesses</h2>
<p class="muted" data-spa="witness-affidavit">${esc(s.formLabel ?? `Witness-only affidavit — ${citeListText(s.cites)}`)}</p>
<p class="muted todo" data-todo="selfProvingAffidavit.statutoryText">[TODO — ${esc(pack.name)} witness affidavit: only the attesting witnesses swear${officerUnknown ? '' : ', before an officer authorized to administer oaths'}; there is no testator acknowledgment. Statutory wording not loaded; insert the affidavit text required by ${citeList} before use.]</p>
${officerUnknown ? `<p class="muted todo" data-todo="selfProvingAffidavit.officerRequired">[TODO — whether an officer must take this affidavit is unresolved in ${esc(pack.name)} law (officerRequired unknown). Do not rely on the officer line until it is resolved.]</p>\n` : ''}${slotNote}
${sigs(slots)}
${s.officerRequired === false ? '' : `<div class="sig-line"><p>_______________________________</p><p class="muted">${officerUnknown ? '(Officer — only if required; requirement unresolved, see TODO)' : '(Officer authorized to administer oaths — official capacity)'}</p></div>`}`
  }
  if (s.officerRequired === false) {
    // No-officer self-proving clause (e.g. IN): never fall back to the notarized core model form.
    return `<h2 class="closing">Self-Proving Clause</h2>
<p class="muted" data-spa="no-officer">${esc(s.formLabel ?? `Self-proving clause without notary — ${citeListText(s.cites)}`)}</p>
<p class="muted todo" data-todo="selfProvingAffidavit.statutoryText">[TODO — ${esc(pack.name)} self-proving clause text not loaded; insert the statutory clause from ${citeList} before use. No notary or officer signs this clause.]</p>
${slotNote}
<div class="sig-line"><p>_______________________________</p><p class="muted">Testator</p></div>
${sigs(slots)}`
  }
  if (pack.signingGuideSteps) {
    // QA/Head on PR #6 (2026-10-11): a state whose signing guide names its own self-proving form must not print the
    // generic UPC model affidavit. Until the official form text is loaded, print an honest note pointing to it.
    return `<h2 class="closing">Self-Proving Affidavit</h2>
<p class="muted todo" data-spa="form-not-loaded" data-todo="selfProvingAffidavit.statutoryText">[${esc(pack.name)} self-proving affidavit form not loaded — use the statutory form named in the signing guide (${citeList}).]</p>`
  }
  return `<h2 class="closing">Self-Proving Affidavit</h2>
<p class="muted todo" data-spa="core-model" data-todo="selfProvingAffidavit.statutoryText">UPC § 2-504–style combined model form from the shared will core — ${esc(pack.name)} statutory self-proving text not loaded (TODO). Substitute the state’s statutory form before execution.</p>
${slotNote}
<p>${fill(CORE_MODEL_SPA.testatorText, t)}</p>
<div class="sig-line"><p>_______________________________</p><p class="muted">Testator</p></div>
<p>${CORE_MODEL_SPA.witnessText}</p>
<div class="sig-line"><p>_______________________________</p><p class="muted">Witness</p></div>
<div class="sig-line"><p>_______________________________</p><p class="muted">Witness</p></div>
<p>State of ____________________ &nbsp;&nbsp; County of ____________________</p>
<p>${fill(CORE_MODEL_SPA.juratText, t)}</p>
<div class="sig-line"><p>_______________________________</p><p class="muted">(Official capacity of officer)</p></div>`
}

/** Open research items for the state pack (pack.todos); nothing is rendered when there are none. */
export function statePackStatusHtml(pack: StatePack, uiMode?: 'lawyer' | 'consumer'): string {
  const open = openTodos(pack)
  if (!open.length) return ''
  return `<section class="state-pack-status open-items" data-open-todos="${open.length}">
<p><strong>State pack: ${esc(pack.name)} — ${esc(openItemsNoticeText(pack))}</strong></p>
<ol class="open-todos">${open.map((t) => `<li>${esc(todoTextFor(pack.code, t, uiMode))}</li>`).join('')}</ol>
</section>`
}

function holographicSection(opts: WillOptions, pack: StatePack, issues: ValidationIssue[]): string {
  if ((opts.executionForm ?? 'attested') !== 'holographic') return ''
  const holo = issues.filter((i) => i.id.startsWith('holo-'))
  const blocked = holo.some((i) => i.level === 'block')
  const items = holo.map((i) => `<li data-issue="${esc(i.id)}"><strong>${esc(i.level)}</strong> — ${esc(i.message)}</li>`).join('\n')
  if (blocked) {
    return `<section class="holographic-path blocked" data-holographic="blocked">
<p><strong>HOLOGRAPHIC PATH BLOCKED — ${esc(pack.name)}.</strong> Do not rely on a handwritten will. Execute the typed will below with the attested formalities.</p>
<ul>${items}</ul>
</section>`
  }
  return `<section class="holographic-path" data-holographic="allowed-with-warnings">
<p><strong>HOLOGRAPHIC PATH — copy guide only.</strong> This typed text is not itself a holographic will. Requirements: ${esc(pack.holographic.notes.whatCountsAsHandwritten)}</p>
<ul>${items}</ul>
</section>`
}

function validationBanner(issues: ValidationIssue[]): string {
  const unresolved = issues.filter(isUnresolved)
  const notices = issues.filter((i) => !isUnresolved(i))
  const noticeHtml = notices.length
    ? `<section class="pack-notices">
<p><strong>State-pack notices</strong></p>
<ul>${notices.map((i) => `<li data-issue="${esc(i.id)}"><strong>${esc(i.level)}</strong> — ${esc(i.message)}</li>`).join('\n')}</ul>
</section>`
    : ''
  if (!unresolved.length) {
    return `<p class="muted">Working will draft.</p>
${noticeHtml}`
  }
  const items = unresolved.map((i) => `<li data-issue="${esc(i.id)}"><strong>${esc(i.level)}</strong> — ${esc(i.message)}</li>`).join('\n')
  return `<section class="validation-banner">
<p><strong>Working draft — unresolved issues</strong> (preview/export allowed with markings).</p>
<ul>${items}</ul>
</section>
${noticeHtml}`
}

export function renderWillHtml(opts: WillOptions): string {
  const pack = getPack(opts.packId)
  const issues = allDraftIssues(opts)
  const t = nameOrBlank(opts.testatorFullName, '[TESTATOR FULL LEGAL NAME]')
  const place = [opts.testatorCity, opts.testatorCounty, opts.domicileState]
    .map((x) => x.trim())
    .filter(Boolean)
    .join(', ')

  const digital = opts.includeDigitalAssetsNote
    ? `<h2>Article — Digital Assets</h2>
<p>I authorize my Executor to access, manage, distribute, and dispose of my digital assets to the fullest extent permitted by applicable law, including ${opts.packId === 'us-dc' ? 'the District of Columbia Uniform Fiduciary Access to Digital Assets Act, D.C. Code §§ 21-2501 et seq' : 'any Revised Uniform Fiduciary Access to Digital Assets Act as enacted in the governing jurisdiction'}.</p>
${opts.consentToDigitalContentDisclosure
  ? '<p>I expressly consent to custodians disclosing to my Executor the content of electronic communications sent or received by me, to the extent permitted by applicable law and subject to any controlling direction I made through a custodian’s online tool.</p>'
  : '<p class="muted">[No express message-content disclosure consent selected. The digital-assets authorization does not itself grant consent to disclose the content of electronic communications.]</p>'}`
    : ''

  const pet = opts.includePetCare && opts.petCareText.trim()
    ? `<h2>Article — Care of Animals</h2>
<p>${esc(opts.petCareText.trim())}</p>`
    : ''

  const contingency = `<h2>Article — Survivorship</h2>
<p>For purposes of this Will, a beneficiary who fails to survive me by ${opts.simultaneousDeathDays} days shall be treated as having predeceased me.</p>
${opts.alternateResidueName.trim() ? `<p>If no residue taker under the residue article survives me, I give the residue to ${esc(opts.alternateResidueName.trim())}.</p>` : ''}
${opts.charityFallbackName.trim() ? `<p>If all named residue takers fail, I give the residue to ${esc(opts.charityFallbackName.trim())} for its general charitable purposes.</p>` : ''}`

  const spa = selfProvingBlock(opts, pack)

  return `<article class="will-doc" data-pack="${esc(pack.id)}">
${statePackStatusHtml(pack, opts.uiMode)}
${validationBanner(issues)}
${holographicSection(opts, pack, issues)}
<p class="will-kicker">${esc(pack.label)} · ${esc(executionCiteText(pack))}</p>
<h1>Last Will and Testament<br/>of<br/>${t}</h1>
<p>I, ${t}, of ${place ? esc(place) : '[city / county], [state]'}, being of sound mind, make this instrument as my Last Will and Testament${opts.revokePriorWills ? ' and revoke all prior wills and codicils' : ''}.</p>

${familyArticle(opts)}

${specificGiftsArticle(opts)}
${digital}
${pet}

<h2>Article — Residue</h2>
<p>${residueArticle(opts)}</p>

${fiduciariesArticles(opts)}
${contingency}
${contestArticles(opts)}
${planningArticles(opts)}

<h2>Article — Miscellaneous</h2>
<p>Headings are for convenience only. If any provision is unenforceable, the remainder shall be given effect. Governing formalities: ${esc(executionCiteText(pack))}; self-proving: ${esc(spaCiteText(pack))}.</p>

<p class="in-witness">IN WITNESS WHEREOF, I have signed this Will on ${opts.executionDate.trim() ? esc(opts.executionDate.trim()) : '____________________'}, which is typewritten on ______ pages (including this signature page). For identification, I have also signed or initialed each preceding page.</p>
<div class="sig-line"><p>_______________________________</p><p class="muted">${t}, Testator</p></div>

${renderAttestationHtml(opts, pack)}
${spa}

</article>`
}

export function renderSigningGuideHtml(opts: WillOptions): string {
  const pack = getPack(opts.packId)
  const spaType = pack.selfProvingAffidavit.type
  // Leftovers item 1: a no-affidavit state never gets the core affidavit/notary steps.
  const coreSteps = spaType === 'none' ? CORE_SIGNING_STEPS_NO_SPA.map((s) => s.replace('{{NO_SPA}}', spaNoneText(pack))) : CORE_SIGNING_STEPS
  const steps = (pack.signingGuideSteps ?? coreSteps).map((s) => `<li>${esc(s)}</li>`).join('\n')
  const floor = effectiveWitnessCount(pack)
  // Leftovers item 3: the rule sits inside "(practice preference; …)", so its own closing full stop is dropped
  // (DC rendered "(§18-104).)."; 40 packs' rules end in a full stop).
  const iwRule = pack.witnesses.interestedWitnessRule?.trim().replace(/\.$/, '')
  return `<section class="signing-guide" data-pack="${esc(pack.id)}">
<h1>Signing ceremony guide — ${esc(pack.shortLabel)}</h1>
${statePackStatusHtml(pack, opts.uiMode)}
<p class="muted">${esc(executionCiteText(pack))} · ${esc(spaCiteText(pack))}</p>
${pack.signingGuideSteps ? '' : `<p class="muted todo">[Shared core ceremony steps — ${esc(pack.name)}-specific steps not loaded (TODO).]</p>`}
<ol>${steps}</ol>
<ul>
<li>Witnesses selected: <strong>${opts.witnessCount}</strong> (statutory floor ${floor}${pack.witnesses.count === null ? ', shared core default — state count not loaded' : ''}).</li>
${pack.electronicWills.status !== 'not-recognized' ? `<li>${esc(electronicWillStatusText(pack))}</li>\n` : ''}${pack.remoteWitnessing.acknowledgmentForm ? `<li>Remote / electronic execution only: ${esc(pack.remoteWitnessing.acknowledgmentForm.label)}${pack.remoteWitnessing.acknowledgmentForm.text ? '' : ' Form text not loaded (TODO) — load it before any remote signing.'}</li>\n` : ''}<li>Self-proving affidavit: <strong>${spaType === 'none' ? `not available in ${esc(pack.name)} — skip the SPA step` : opts.includeSelfProvingAffidavit ? (pack.selfProvingAffidavit.officerRequired === 'either' ? `included (choose ONE: sworn before an officer, or a declaration under penalty of perjury with no officer${spaType === 'witness-affidavit' ? '; witnesses only' : ''})` : spaType === 'witness-affidavit' ? 'included (witnesses only; no testator acknowledgment)' : pack.selfProvingAffidavit.officerRequired === false ? 'included (no notary or officer)' : 'included') : 'omitted'}</strong>${spaType !== 'none' && !opts.includeSelfProvingAffidavit ? ' (shared core recommends including SPA where the state has one)' : ''}.</li>
${pack.attestation.oathRequired ? `<li>${esc(pack.name)}: witnesses’ oath / sworn declaration belongs in the attestation${pack.attestation.oathWording ? '' : ' (statutory wording not loaded — TODO)'}.</li>` : ''}
${opts.interestedWitnessWarning ? `<li>Prefer disinterested witnesses (practice preference${iwRule ? `; ${esc(iwRule)}` : `; ${esc(pack.name)} interested-witness rule not loaded — TODO`}).</li>` : ''}
<li>${esc(handwrittenAmendmentWarning(pack, { withCite: true }).message)}</li>
</ul>
</section>`
}

export function buildPrintDocument(opts: WillOptions, includeGuide: boolean): string {
  const will = renderWillHtml(opts)
  const guide = includeGuide ? renderSigningGuideHtml(opts) : ''
  const titleName = esc(opts.testatorFullName.trim() || 'untitled')
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>Will draft — ${titleName}</title>
<style>
  body { font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; color: #1a1a1a; line-height: 1.45; max-width: 720px; margin: 2rem auto; padding: 0 1.25rem; }
  h1 { text-align: center; font-size: 1.45rem; font-weight: 600; }
  h2 { font-size: 1.05rem; margin-top: 1.4rem; border-bottom: 1px solid #ccc; padding-bottom: 0.2rem; }
  h2.closing { margin-top: 2rem; }
  .will-kicker, .muted { color: #555; font-size: 0.85rem; }
  .sig-line { margin: 1.25rem 0; }
  .warn-inline { color: #9a3412; font-size: 0.9rem; }
  .validation-banner { border: 1px solid #b45309; background: #fffbeb; padding: 0.75rem 1rem; margin-bottom: 1.25rem; font-size: 0.9rem; }
  .state-pack-status.open-items { border: 2px solid #b45309; background: #fffbeb; color: #78350f; padding: 0.6rem 0.9rem; margin-bottom: 1rem; font-size: 0.85rem; }
  .pack-notices { border: 1px solid #d1d5db; padding: 0.6rem 0.9rem; margin-bottom: 1rem; font-size: 0.85rem; }
  .holographic-path { border: 1px solid #9a3412; padding: 0.6rem 0.9rem; margin-bottom: 1rem; font-size: 0.9rem; }
  .holographic-path.blocked { border: 2px solid #b91c1c; }
  .todo { color: #9a3412; }
  .signing-guide { page-break-before: always; margin-top: 3rem; }
  @media print { body { margin: 0; max-width: none; } }
</style>
</head>
<body>
${will}
${guide}
</body>
</html>`
}
