import { getPack } from '../packs'
import type { WillOptions } from '../packs/schema'
import { validateWillOptions } from './validateOptions'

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
      property = `<p class="warn-inline">[ATTORNEY MUST COMPLETE — “trust” path is not a supported trust instrument in this engine. Identify the trust, distribution ages, successors, and remainder before relying on this paragraph.]</p>
<p>Placeholder intention only: property passing to a minor under this Will is intended to be held by ${nameOrBlank(opts.propertyFiduciaryName, '[TRUSTEE]')} under a separately completed trust arrangement, rather than delivered to a guardian of the person as personal funds.</p>`
    } else if (opts.propertyPath === 'utma') {
      property = opts.packId === 'us-dc'
        ? `<p>I authorize my Executor to transfer property passing to a minor under this Will to ${nameOrBlank(opts.propertyFiduciaryName, '[CUSTODIAN]')}, as custodian for that minor under the District of Columbia Uniform Transfers to Minors Act, D.C. Code §§ 21-301 et seq., with an express direction under § 21-309(d) that the custodianship continue until the minor reaches 21 years of age. The custodianship shall terminate when the minor reaches 21 years of age or on the minor’s earlier death, as provided in § 21-320.</p>`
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
      giftNote = `<p class="warn-inline">[Lawyer note: no-contest without a real gift may give a disinherited contestant little to lose. Omission reasons are not a substitute for a deterrent gift.]</p>`
    }
    html += `<h2>Article — No-Contest</h2>
${giftNote}
<p>If any beneficiary under this Will shall contest or seek to invalidate this Will, any share or gift given to that beneficiary shall be revoked in full, and that beneficiary shall be treated as having predeceased me without surviving issue for purposes of this Will.</p>`
  }
  return html
}

function witnessLines(opts: WillOptions, detailed: boolean): string {
  return Array.from({ length: opts.witnessCount }, (_, i) => {
    const identity = detailed
      ? `<p>_______________________________</p>
<p>Print name: _______________________________</p>
<p>Address: _______________________________</p>`
      : `<p>_______________________________ &nbsp;&nbsp; residing at _______________________________</p>`
    return `<div class="sig-line">
${identity}
<p class="muted">Witness ${i + 1}</p>
</div>`
  }).join('\n')
}

function attestationBlock(opts: WillOptions): string {
  const t = nameOrBlank(opts.testatorFullName, '[TESTATOR]')
  const date = opts.executionDate.trim() || '____________'
  if (opts.packId === 'us-dc') {
    return `<h2 class="closing">Attestation</h2>
<p>Each of the undersigned witnesses states: (a) ${esc(t)}, the Testator, signed this instrument in our presence on ${esc(date)} and declared it to be the Testator’s Will; (b) the Testator signed it willingly as a free and voluntary act and asked us to attest and subscribe it as witnesses; (c) at the Testator’s request, in the Testator’s presence, and in the presence of each other, we attested this Will and subscribed our names below as witnesses; (d) each of us was present when the Testator signed and when each other witness signed; (e) to the best of our knowledge, the Testator was then at least eighteen (18) years old, of sound mind, acting willingly, and under no constraint or undue influence; and (f) each of us is at least eighteen (18) years old and is a disinterested witness. We make this attestation so that this Will may be admitted to probate upon the recital of these facts of due execution.</p>
${witnessLines(opts, true)}
${opts.interestedWitnessWarning ? '<p class="muted">[Use disinterested witnesses. D.C. Code § 18-104 can void a gift to an attesting witness, subject to limited exceptions; adding a third witness does not itself preserve that gift.]</p>' : ''}`
  }
  return `<h2 class="closing">Attestation</h2>
<p>The foregoing instrument was signed, published, and declared by ${t} as ${t.includes('[') ? 'his/her' : 'the Testator’s'} Last Will and Testament in our presence on ${esc(date)}, and we, at the Testator’s request, in the Testator’s presence, and in the presence of each other, have signed our names as witnesses. Each of us declares that, in our opinion, the Testator is of sound mind and under no constraint or undue influence.</p>
${witnessLines(opts, false)}
${opts.interestedWitnessWarning ? (opts.packId === 'us-va' ? '<p class="muted">[Practice preference: use disinterested witnesses. Va. Code § 64.2-405 addresses interested-witness competence; it is not a universal three-witness statutory cure.]</p>' : '<p class="muted">[Use disinterested witnesses; apply the selected state’s interested-witness rules.]</p>') : ''}`
}

function vaSelfProving(opts: WillOptions): string {
  const t = nameOrBlank(opts.testatorFullName, '[TESTATOR]')
  const spaWitnessNote =
    opts.witnessCount === 3
      ? '<p class="muted">[Note: this statutory form shows two attesting witnesses. If three witnesses signed the will, identify which two appear on the affidavit or obtain counsel direction — do not assume all three are covered.]</p>'
      : ''
  return `<h2 class="closing">Self-Proving Affidavit</h2>
<p class="muted">Va. Code § 64.2-452.</p>
${spaWitnessNote}
<p><strong>STATE OF VIRGINIA</strong><br/>
CITY/COUNTY OF ____________________</p>
<p class="muted">[Officer: complete the actual place of notarization, not the Testator’s domicile. This caption assumes notarization in Virginia; if performed elsewhere, adapt the venue and certificate to the actual location before use.]</p>
<p>Before me, the undersigned authority, on this day personally appeared ${t}, ____________________, and ____________________, known to me to be the testator and the witnesses, respectively, whose names are signed to the attached or foregoing instrument and, all of these persons being by me first duly sworn, ${t}, the testator, declared to me and to the witnesses in my presence that said instrument is his/her last will and testament and that he/she had willingly signed or directed another to sign the same for him/her, and executed it in the presence of said witnesses as his/her free and voluntary act for the purposes therein expressed; that said witnesses stated before me that the foregoing will was executed and acknowledged by the testator as his/her last will and testament in the presence of said witnesses who, in his/her presence and at his/her request, and in the presence of each other, did subscribe their names thereto as attesting witnesses on the day of the date of said will, and that the testator, at the time of the execution of said will, was over the age of eighteen years and of sound and disposing mind and memory.</p>
<div class="sig-line"><p>_______________________________</p><p class="muted">Testator</p></div>
<div class="sig-line"><p>_______________________________</p><p class="muted">Witness</p></div>
<div class="sig-line"><p>_______________________________</p><p class="muted">Witness</p></div>
<p>Subscribed, sworn and acknowledged before me by ${t}, the testator, and subscribed and sworn before me by ____________________ and ____________________, witnesses, this ______ day of ____________________, 20____.</p>
<div class="sig-line"><p>_______________________________</p><p class="muted">Notary Public / Officer &nbsp;|&nbsp; Official capacity: ____________________</p>
<p class="muted">My commission expires: ____________________</p></div>`
}

function upcSelfProving(opts: WillOptions): string {
  const t = nameOrBlank(opts.testatorFullName, '[TESTATOR]')
  return `<h2 class="closing">Self-Proving Affidavit</h2>
<p class="muted">UPC § 2-504–style combined form (model). Swap in local statutory text for the governing state.</p>
<p>I, ${t}, the testator, sign my name to this instrument this ______ day of ____________________, 20____, and being first duly sworn, do hereby declare to the undersigned authority that I sign and execute this instrument as my will and that I sign it willingly (or willingly direct another to sign for me), that I execute it as my free and voluntary act for the purposes therein expressed, and that I am 18 years of age or older, of sound mind, and under no constraint or undue influence.</p>
<div class="sig-line"><p>_______________________________</p><p class="muted">Testator</p></div>
<p>We, the witnesses, sign our names to this instrument, being first duly sworn, and do hereby declare to the undersigned authority that the testator signs and executes this instrument as the testator’s will and that the testator signs it willingly (or willingly directs another to sign), and that each of us, in the presence and hearing of the testator, hereby signs this will as witness to the testator’s signing, and that to the best of our knowledge the testator is 18 years of age or older, of sound mind, and under no constraint or undue influence.</p>
<div class="sig-line"><p>_______________________________</p><p class="muted">Witness</p></div>
<div class="sig-line"><p>_______________________________</p><p class="muted">Witness</p></div>
<p>State of ____________________ &nbsp;&nbsp; County of ____________________</p>
<p>Subscribed, sworn to and acknowledged before me by ${t}, the testator, and subscribed and sworn to before me by ____________________ and ____________________, witnesses, this ______ day of ____________________, 20____.</p>
<div class="sig-line"><p>_______________________________</p><p class="muted">(Official capacity of officer)</p></div>`
}

function validationBanner(opts: WillOptions): string {
  const issues = validateWillOptions(opts)
  if (!issues.length) {
    return ''
  }
  const items = issues.map((i) => `<li><strong>${esc(i.level)}</strong> — ${esc(i.message)}</li>`).join('\n')
  return `<section class="validation-banner">
<p><strong>Unresolved issues</strong></p>
<ul>${items}</ul>
</section>`
}

export function renderWillHtml(opts: WillOptions): string {
  const pack = getPack(opts.packId)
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
  : ''}`
    : ''

  const pet = opts.includePetCare && opts.petCareText.trim()
    ? `<h2>Article — Care of Animals</h2>
<p>${esc(opts.petCareText.trim())}</p>`
    : ''

  const contingency = `<h2>Article — Survivorship</h2>
<p>For purposes of this Will, a beneficiary who fails to survive me by ${opts.simultaneousDeathDays} days shall be treated as having predeceased me.</p>
${opts.alternateResidueName.trim() ? `<p>If no residue taker under the residue article survives me, I give the residue to ${esc(opts.alternateResidueName.trim())}.</p>` : ''}
${opts.charityFallbackName.trim() ? `<p>If all named residue takers fail, I give the residue to ${esc(opts.charityFallbackName.trim())} for its general charitable purposes.</p>` : ''}`

  const spa =
    opts.includeSelfProvingAffidavit && opts.packId !== 'us-dc'
      ? opts.packId === 'us-va'
        ? vaSelfProving(opts)
        : upcSelfProving(opts)
      : ''

  return `<article class="will-doc" data-pack="${esc(pack.id)}">
${validationBanner(opts)}
<h1>Last Will and Testament<br/>of<br/>${t}</h1>
<p class="will-kicker">${esc(pack.label)} · <span class="nowrap">${esc(pack.cites.execution)}</span></p>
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
<p>Headings are for convenience only. If any provision is unenforceable, the remainder shall be given effect. Governing formalities: ${esc(pack.cites.execution)}; ${opts.packId === 'us-dc' ? 'paper-will probate proof: D.C. Code §§ 20-312, 20-324' : `self-proving: ${esc(pack.cites.selfProving)}`}.</p>

<p class="in-witness">IN WITNESS WHEREOF, I have signed this Will on ${opts.executionDate.trim() ? esc(opts.executionDate.trim()) : '____________________'}, which is typewritten on ______ pages (including this signature page). For identification, I have also signed or initialed each preceding page.</p>
<div class="sig-line"><p>_______________________________</p><p class="muted">${t}, Testator</p></div>

${attestationBlock(opts)}
${spa}

</article>`
}

export function renderSigningGuideHtml(opts: WillOptions): string {
  const pack = getPack(opts.packId)
  const steps = pack.signingGuideSteps.map((s) => `<li>${esc(s)}</li>`).join('\n')
  return `<section class="signing-guide">
<h1>Signing ceremony guide — ${esc(pack.shortLabel)}</h1>
<p class="muted">${esc(pack.cites.execution)} · ${esc(pack.cites.selfProving)}</p>
<ol>${steps}</ol>
<ul>
<li>Witnesses selected: <strong>${opts.witnessCount}</strong> (statutory floor ${pack.witnessFloor}).</li>
${opts.packId === 'us-dc' ? '<li>Paper-will proof: signed witness attestation and, if required, verified proof or witness affidavits (D.C. Code §§ 20-312, 20-324).</li>' : `<li>Self-proving affidavit: <strong>${opts.includeSelfProvingAffidavit ? 'included' : 'omitted'}</strong>${pack.recommendsSpa && !opts.includeSelfProvingAffidavit ? ' (pack recommends including SPA)' : ''}.</li>`}
${opts.interestedWitnessWarning ? (opts.packId === 'us-dc' ? '<li>Use disinterested witnesses; D.C. Code § 18-104 can void an attesting witness’s gift, subject to its exceptions.</li>' : opts.packId === 'us-va' ? '<li>Prefer disinterested witnesses (practice preference; see Va. Code § 64.2-405 for interested-witness competence rules).</li>' : '<li>Use disinterested witnesses and check the applicable state’s interested-witness rules.</li>') : ''}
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
  body { font-family: "Libre Caslon Text", Georgia, serif; color: #1a1a1a; line-height: 1.45; max-width: 720px; margin: 2rem auto; padding: 0 1.25rem; }
  h1 { text-align: center; font-size: 1.45rem; font-weight: 600; }
  h2 { font-size: 1.05rem; margin-top: 1.4rem; border-bottom: 1px solid #ccc; padding-bottom: 0.2rem; }
  h2.closing { margin-top: 2rem; }
  .will-kicker, .muted { color: #555; font-size: 0.85rem; }
  .will-kicker { text-align: center; margin: -0.5rem 0 1.5rem; }
  .nowrap { white-space: nowrap; }
  .sig-line { margin: 1.25rem 0; }
  .warn-inline { color: #9a3412; font-size: 0.9rem; }
  .validation-banner { border: 1px solid #b45309; background: #fffbeb; padding: 0.75rem 1rem; margin-bottom: 1.25rem; font-size: 0.9rem; }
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
