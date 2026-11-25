/**
 * Mike Ardley Will v6 — D.C. professional draft.
 * Run: node fixtures/dc-ardley-family/generate-professional-wills.mjs
 */
import { writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  AlignmentType,
  Document,
  Footer,
  Packer,
  PageNumber,
  Paragraph,
  TabStopType,
  TextRun,
} from 'docx'

const root = dirname(fileURLToPath(import.meta.url))
const BLACK = '000000'
/** Usable page width in twips (letter 12240 minus 1440" side margins). */
const CONTENT_WIDTH = 9360
const FOOTER_CENTER = Math.round(CONTENT_WIDTH / 2)
const FOOTER_RIGHT = CONTENT_WIDTH
/** Nonbreaking hyphen / space — keep cites and compounds from wrapping mid-token. */
const NBH = '\u2011'
const NBS = '\u00a0'
const SIG_LINE = '________________________________'

const COMPOUND_HYPHENS = [
  'payable-on-death',
  'transfer-on-death',
  'then-remaining',
  'then-living',
  'then-serving',
  'next-named',
  'last-serving',
  'twenty-five',
  'twenty-one',
  'thirty-five',
  'thirty-one',
]

/** Prevent awkward wraps: compounds, code cites, Section/Article numbers. */
function polish(text) {
  let t = String(text)
  for (const compound of COMPOUND_HYPHENS) {
    if (t.includes(compound)) t = t.split(compound).join(compound.replaceAll('-', NBH))
  }
  t = t.replace(/(\d+)-(\d+(?:\.\d+)?)/g, `$1${NBH}$2`)
  t = t.replace(/Section (\d+\.\d+)/g, `Section${NBS}$1`)
  t = t.replace(/Article ([IVX]+)/g, `Article${NBS}$1`)
  t = t.replace(/Code section (\d)/g, `Code section${NBS}$1`)
  return t
}

function run(text, extras = {}) {
  return new TextRun({ text: polish(text), font: 'Times New Roman', size: 24, color: BLACK, ...extras })
}

function titleLine(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 60 },
    children: [run(text, { bold: true, size: 32 })],
  })
}

function articleHeading(roman, name, opts = {}) {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      // ~12 pt before each ARTICLE by default.
      spacing: { before: opts.before ?? 240, after: 40 },
      keepNext: true,
      children: [run(`ARTICLE${NBS}${roman}`, { bold: true })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: opts.captionAfter ?? 140 },
      keepNext: true,
      children: [run(name, { bold: true })],
    }),
  ]
}

/** Bold run-in section heading + body, justified. */
function section(num, heading, body, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.BOTH,
    // 6 pt after sections to free room for an unbroken § 11.8 on page 7.
    spacing: { after: opts.after ?? 120, line: 264 },
    indent: { firstLine: 360 },
    keepNext: opts.keepNext,
    keepLines: opts.keepLines,
    pageBreakBefore: opts.pageBreakBefore,
    children: [
      run(`${num}. ${heading}. `, { bold: true }),
      run(body),
    ],
  })
}

function plain(text, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.BOTH,
    spacing: { after: opts.after ?? 160, line: 264, before: opts.before },
    keepNext: opts.keepNext,
    keepLines: opts.keepLines,
    children: opts.children || [run(text, opts.run || {})],
  })
}

function sigLine(label, opts = {}) {
  return [
    new Paragraph({
      // ~36 pt above the line so a handwritten signature fits.
      spacing: { before: opts.before ?? 720, after: 40 },
      keepNext: true,
      keepLines: true,
      children: [run(SIG_LINE)],
    }),
    plain(label, {
      after: 80,
      keepNext: opts.keepNext ?? true,
      keepLines: true,
      align: AlignmentType.LEFT,
    }),
  ]
}

function witnessBlock(n, last = false) {
  // Witness 1 keeps full ~36 pt signing space; later witnesses may be tighter
  // so the execution block fits on one page.
  const before = optsBeforeForWitness(n)
  return [
    new Paragraph({
      spacing: { before, after: 20 },
      keepNext: true,
      keepLines: true,
      children: [run(SIG_LINE)],
    }),
    plain(`Witness ${n}`, { after: 20, keepNext: true, keepLines: true, align: AlignmentType.LEFT }),
    plain(`Print name: ${SIG_LINE}`, { after: 20, keepNext: true, keepLines: true, align: AlignmentType.LEFT }),
    plain(`Address: ${SIG_LINE}`, {
      after: last ? 0 : 20,
      keepNext: !last,
      keepLines: true,
      align: AlignmentType.LEFT,
    }),
  ]
}

function optsBeforeForWitness(n) {
  return n === 1 ? 720 : 480
}

export function createMikeArdleyDocument() {
  return mikeWill()
}

function mikeWill() {
  const children = [
    titleLine('LAST WILL AND TESTAMENT'),
    titleLine('OF'),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 360 },
      children: [run('MIKE ARDLEY', { bold: true, size: 32 })],
    }),

    ...articleHeading('I', 'Family and Residence'),
    section('1.1', 'Will', 'I, Mike Ardley, of 12675 Summer Lane, Washington, District of Columbia, being of sound mind, make this instrument as my Last Will and Testament and revoke all prior wills and codicils.'),
    section('1.2', 'Family', 'I am married to Maggie Ardley (“Maggie”). I have one child, Robert Ardley. References in this Will to my children include Robert Ardley and any child hereafter born to or adopted by me, subject to Section 11.2.'),

    ...articleHeading('II', 'Debts, Expenses, and Death Taxes'),
    section('2.1', 'Unsecured debts and expenses', 'I direct my Personal Representative to pay from my residuary estate my enforceable unsecured debts, funeral and burial expenses, and the expenses of administering my estate, subject to applicable law and creditor priorities. My Personal Representative may sell estate property as needed to make those payments.'),
    section('2.2', 'Mortgage on Summer Lane', 'No mortgage, deed of trust, or other debt secured by the real property at 12675 Summer Lane, Washington, District of Columbia, shall be paid off or satisfied from my estate, however that property passes, whether by this Will, by right of survivorship, by deed, or otherwise. The recipient shall take the property subject to all securing liens. This direction does not forbid my Personal Representative from making ordinary installment payments that become due during administration when doing so is reasonably necessary to preserve the property for the estate or for a beneficiary.'),
    section('2.3', 'Death Taxes', 'Death Taxes (as defined in Section 11.4) imposed on property that passes under this Will shall be paid from my residuary estate without apportionment among Will beneficiaries, except as applicable law otherwise requires. Death Taxes imposed on nonprobate property shall be borne by the recipient of that property, except as applicable law otherwise requires.'),

    ...articleHeading('III', 'Gifts of Tangible Personal Property'),
    section('3.1', 'Tractor', 'I give my John Deere tractor, together with any attachments and accessories used with it, to Tom Smith, if Tom Smith survives me. If Tom Smith does not survive me, this gift shall lapse and become part of my residuary estate. If I do not own that tractor at my death, this gift fails.'),
    section('3.2', 'Other tangible personal property', 'I give all of my household furnishings, clothing, jewelry, automobiles, and other tangible personal property, other than the property given in Section 3.1, to Maggie, if she survives me. If Maggie does not survive me, I give that property to my Trustee under Article V, to be held and administered as part of the Children’s Trust under Article V, or if no child or issue of mine survives me, that property shall become part of my residuary estate. My Trustee may deliver any such tangible property to the guardian of a child’s person for that child’s use and enjoyment, or may sell any such property and add the proceeds to the trust, and need not retain tangible items in kind.', { keepLines: true }),
    section('3.3', 'Delivery costs', 'The costs of storing, insuring, packing, shipping, and delivering tangible personal property to a beneficiary shall be paid from my residuary estate as an expense of administration.'),
    section('3.4', 'Optional list', 'I may leave a signed list expressing my wishes for particular items of tangible personal property. I request, but do not require, that the recipient of the property honor it.'),

    ...articleHeading('IV', 'Residuary Estate'),
    section('4.1', 'To spouse', 'I give all the rest of my probate estate (“my residuary estate”) to Maggie, if she survives me.'),
    section('4.2', 'To Children’s Trust', 'If Maggie does not survive me, I give my residuary estate to my Trustee under Article V, to be held, administered, and distributed as the Children’s Trust under Article V for the benefit of my children.'),
    section('4.3', 'Ultimate takers', 'If neither Maggie nor any issue of mine survives me, I give my residuary estate one-half to those persons who would take my intestate estate under District of Columbia law as if I had died unmarried and without descendants on the date of distribution, and one-half to those persons who would take Maggie’s intestate estate under District of Columbia law as if she had died unmarried and without descendants on the date of distribution, in the shares provided by that law. If either half has no takers, that half passes to the takers of the other half.'),

    ...articleHeading('V', 'Trust for My Children'),
    section('5.1', 'Establishment', 'My Trustee shall hold property passing under this Article, and any property received as provided in Section 5.2, as a single trust for the benefit of my children (the “Children’s Trust”).'),
    section('5.2', 'Property from any source', 'My Trustee may accept and hold as part of the Children’s Trust life insurance proceeds, retirement-account and employee-benefit proceeds, payable-on-death or transfer-on-death proceeds, and any other property payable or transferred to the Trustee of the trust under Article V of my Will, from any source, and shall administer that property under this Article.'),
    section('5.3', 'Pot-trust distributions', 'Until the youngest of my then-living children reaches age twenty-five (25), my Trustee may distribute to or for the benefit of any one or more of my children and the issue of any deceased child of mine so much of the net income and principal as my Trustee considers appropriate for that beneficiary’s health, education, support, and maintenance, without any duty to equalize distributions, taking into account other resources known to my Trustee. Undistributed income shall be added to principal.'),
    section('5.4', 'No living child before division', 'If at any time before division no child of mine is living, my Trustee shall distribute the trust property to the then-living issue of my deceased children by right of representation, subject to Section 5.8, or if none, to the persons described in Section 4.3, determined as if I had died on that date.'),
    section('5.5', 'Division into shares', 'When the youngest of my then-living children reaches age twenty-five (25), my Trustee shall divide the remaining trust property into equal shares, one share for each child of mine then living and one share for each deceased child of mine who has issue then living. Each share for a living child shall be held as a separate trust for that child under Section 5.6. Each share for a deceased child shall be distributed to that deceased child’s then-living issue, by right of representation, subject to Section 5.8.'),
    section('5.6', 'Separate trusts; ages already reached', 'As to each separate trust for a child of mine: when that child reaches age twenty-five (25), my Trustee shall distribute one-third of the then-remaining principal of that child’s trust to that child; when that child reaches age thirty (30), my Trustee shall distribute one-half of the then-remaining principal to that child; and when that child reaches age thirty-five (35), my Trustee shall distribute the balance to that child and that child’s trust shall terminate. Any distribution tied to an age that child has already reached when the separate trust is created, or when property is added, shall be made immediately. Until a separate trust terminates, my Trustee may distribute to or for the child so much of the net income and principal as the Trustee considers appropriate for the child’s health, education, support, and maintenance. Undistributed income is added to principal, and “principal” includes accumulated income.'),
    section('5.7', 'Death of a child after division', 'If a child of mine dies before that child’s separate trust is fully distributed, leaving surviving issue, my Trustee shall distribute the remaining property of that child’s trust to that child’s then-living issue, by right of representation, subject to Section 5.8. If a child dies before full distribution without surviving issue, that child’s remaining trust property shall be added equally to the trusts or shares for my other children then provided for under this Article, or if none, shall be distributed to the persons, and in the shares, described in Section 4.3, determined as if I had died on the date of that child’s death.'),
    section('5.8', 'Property for descendants under age twenty-five', 'If any property becomes distributable outright under this Will to a descendant of mine who has not reached twenty-five (25), my Personal Representative or Trustee, as the case may be, may deliver it to my Trustee, and my Trustee shall hold it as a separate trust for that descendant under this Section, applying the health, education, support, and maintenance standard, and shall distribute the remaining property to that descendant at age twenty-five (25). If that descendant is under age eighteen (18), my Personal Representative or Trustee may instead transfer the property to a custodian for that descendant under the District of Columbia Uniform Transfers to Minors Act (21). The transferring fiduciary may designate as custodian any adult or trust company eligible to serve under that Act, including the transferring fiduciary where the Act permits. If that descendant dies before reaching twenty-five (25), the property passes to that descendant’s then-living issue by right of representation, or if none, to the persons described in Section 4.3, determined as if I had died on the date of that descendant’s death. This Section does not apply to Maggie or to any beneficiary who is not my descendant.'),
    section('5.9', 'Spendthrift trust', 'Each trust under this Will is a spendthrift trust. No beneficiary’s interest in income or principal shall be subject to anticipation, assignment, creditor claims, or process, or to the claims of a spouse in divorce or separation, before actual receipt by the beneficiary, to the fullest extent permitted by District of Columbia law.'),
    section('5.10', 'Payments for a child', 'My Trustee may pay any authorized amount for a child directly to the guardian of that child’s person, to a parent or other person caring for the child, or to a provider of goods or services for the child. If the Trustee is also serving as guardian of a child’s person, the Trustee may make those payments to the Trustee as guardian without court approval, and shall keep written records of the amounts and purposes. My Trustee may postpone or withhold an otherwise required principal distribution, and instead continue to hold and apply the property under the health, education, support, and maintenance standard, while the beneficiary is incapacitated, is abusing drugs or alcohol in a manner that endangers the beneficiary, or is a party to a pending divorce or legal separation, for so long as my Trustee reasonably considers necessary.'),
    section('5.11', 'Residence and small trusts', 'My Trustee may retain any residence that becomes trust property for occupancy by my children and their guardian, may pay its taxes, insurance, repairs, and mortgage installments (subject to Section 2.2), or may sell it. My Trustee may terminate any trust under this Article if its value is too small to justify continued administration, and distribute the property to the beneficiary for whom the trust is held, or if more than one, in equal shares, subject to Section 5.8.'),

    ...articleHeading('VI', 'Trustees'),
    section('6.1', 'Nomination', 'I nominate Pam Lee as Trustee. If Pam Lee fails or ceases to serve, I nominate Agnes Ardley. If Agnes Ardley fails or ceases to serve, I nominate Collier Chinn of Washington, District of Columbia.'),
    section('6.2', 'Further succession', 'If no nominated Trustee is able and willing to serve, a majority of my children who have reached age eighteen (18) may designate a successor Trustee by a signed writing delivered to the resigning or last-serving Trustee. If no such designation is made within a reasonable time, a court of competent jurisdiction may appoint a successor.'),
    section('6.3', 'Resignation', 'Any Trustee may resign by giving thirty (30) days’ written notice to the next-named successor Trustee and to the qualified beneficiaries of the trust.'),
    section('6.4', 'Successor powers', 'Each successor Trustee has all the title, powers, and discretions of the original Trustee without any conveyance.'),
    section('6.5', 'Bond, compensation, and accounting', 'No bond shall be required of any Trustee. Each Trustee is entitled to reasonable compensation for services and to reimbursement of proper expenses. Unless a court directs otherwise, the Trustee shall account at least annually to each adult beneficiary then eligible to receive discretionary distributions and to the guardian of each minor beneficiary. If the Trustee is also the guardian, the Trustee shall also account to the next-named successor Trustee.'),
    section('6.6', 'Principal place of administration', 'My Trustee may transfer the principal place of administration of any trust under this Will only by following District of Columbia Code section 19‑1301.08, including its notice and beneficiary-objection procedures. District of Columbia law continues to govern the validity and construction of each such trust and the perpetuities period under Section 11.8.'),

    ...articleHeading('VII', 'Personal Representative'),
    section('7.1', 'Nomination', 'I nominate Maggie as Personal Representative of my estate. If Maggie fails or ceases to serve, I nominate Collier Chinn of Washington, District of Columbia. If Collier Chinn fails or ceases to serve, I nominate Agnes Ardley.'),
    section('7.2', 'Nonresident personal representative', 'Any Personal Representative who is not a resident of the District of Columbia shall, before qualifying, file with the Register of Wills an irrevocable power of attorney designating the Register of Wills and the Register’s successors in office as the person upon whom all notices and process issued by a competent court in the District of Columbia may be served with the same effect as personal service in matters pertaining to the estate.'),
    section('7.3', 'Unsupervised administration and bond', 'I request that my estate be administered as an unsupervised estate to the fullest extent permitted by District of Columbia law. I waive bond for every Personal Representative, subject to the court’s authority.'),

    ...articleHeading('VIII', 'Provisions Applicable to Fiduciaries'),
    section('8.1', 'Powers', 'My Personal Representative and my Trustee shall have all powers conferred by District of Columbia law for their respective offices, including power to sell, mortgage, lease, or otherwise dispose of real and personal property without court order, to settle claims, to distribute property in cash or in kind, to employ advisers, and, as to my Personal Representative, to access, manage, distribute, and dispose of my digital assets to the fullest extent permitted by District of Columbia law, including the content of my electronic communications, and I consent to their disclosure to my Personal Representative under D.C. Code section 21-2507.'),
    section('8.2', 'Dealings between fiduciaries', 'My Personal Representative and my Trustee may deal with each other, including by purchase, sale, loan, or exchange on fair terms, even if the same individual serves in both capacities.'),
    section('8.3', 'Tax elections', 'My Personal Representative may make any tax election available to my estate, including an election to allow my surviving spouse to use my unused federal estate tax exclusion amount, without adjustment among beneficiaries.'),
    section('8.4', 'Standard of liability', 'No individual serving as Personal Representative or Trustee shall be liable for any act or omission in that capacity except for that individual’s own bad faith or reckless indifference to the purposes of this Will or the interests of the beneficiaries, or as otherwise prohibited by applicable law. No successor fiduciary has any duty to inquire into the acts of a predecessor. No person dealing with my Personal Representative or Trustee need see to the application of money or property delivered to either.'),
    section('8.5', 'Receipt as discharge', 'The written receipt of any person to whom my Trustee makes a payment for a beneficiary under Section 5.10 fully discharges my Trustee for that payment.'),
    section('8.6', 'No self-interested distribution decisions', 'No individual Trustee shall participate in any decision to make a discretionary distribution to that Trustee individually or in discharge of that Trustee’s personal legal obligation of support. The next-named successor Trustee, or if none, a Trustee appointed by the court, shall make that decision. A payment to the Trustee as guardian under Section 5.10 is not a distribution to the Trustee individually.'),
    section('8.7', 'Disclaimer', 'Any interest under this Will that a beneficiary disclaims passes as though that beneficiary had predeceased me. My Personal Representative may disclaim, in whole or in part, any interest that would pass to me or my estate under another instrument or by law.'),

    ...articleHeading('IX', 'Guardian'),
    section('9.1', 'Guardian of the person', 'If Maggie is deceased or is unable to care for a minor child of mine at my death or afterward, I nominate Pam Lee of Jasper, Alabama, as guardian of the person of each such minor child. If Pam Lee fails or ceases to serve, I nominate Agnes Ardley of Mentone, Alabama.'),
    section('9.2', 'Guardian of property', 'Property passing for a child of mine under this Will shall be held under Article V rather than delivered to a guardian of the property as personal funds. If a guardian of a minor child’s property is nonetheless required, I nominate the then-serving Trustee under Article VI for that role.'),
    section('9.3', 'Bond and residence', 'I waive bond for every guardian nominated in this Will, subject to the court’s authority. I expressly authorize any guardian of the person to remove a minor child’s residence to Alabama or to any other jurisdiction the guardian considers in that child’s best interests, and to retain that residence there.'),

    ...articleHeading('X', 'Survivorship'),
    section('10.1', 'Survival periods', 'For gifts of property under this Will, Maggie shall be deemed to survive me only if she survives me by thirty (30) days, and any other beneficiary who fails to survive me by five (5) days shall be treated as having predeceased me. These periods apply only to property passing under this Will. They do not control Article IX, and they do not change any different survival period that applies by law or by contract to jointly held property, life insurance, or other nonprobate transfers.'),

    // Tighter Article XI seam so keepLines § 11.8 still finishes on page 7.
    ...articleHeading('XI', 'Definitions and General Provisions', { before: 120, captionAfter: 80 }),
    section('11.1', 'Residuary estate, survival, and fiduciaries', '“My residuary estate” has the meaning given in Section 4.1. “Survive me” and “survives me,” when used for property gifts under this Will, mean that the person is living after my death and satisfies any survival period stated in Article X. “Personal Representative” and “Trustee” include any successor serving under this Will or by court appointment.', { after: 100 }),
    section('11.2', 'Children, issue, and adoption', '“Issue” means descendants by blood or by lawful adoption as limited in this Section. An individual adopted before reaching age eighteen (18), and that individual’s descendants, are treated as descendants of the adopting parent. An individual adopted at or after age eighteen (18) is not. A child in gestation at any time relevant under this Will who is later born alive is treated as living at that time.', { after: 100 }),
    section('11.3', 'Right of representation', '“By right of representation” means that the property is divided into as many equal shares as there are living members of the nearest generation of issue then living and deceased members of that generation who left issue then living, with one share for each living member of that generation and one share for the issue of each deceased member, that share to be divided in the same manner among that deceased member’s issue.', { after: 100 }),
    section('11.4', 'Death Taxes', '“Death Taxes” means estate, inheritance, succession, and similar taxes payable by reason of my death, including interest and penalties.', { after: 100 }),
    section('11.5', 'Governing law', 'District of Columbia law governs the validity and construction of this Will.', { after: 100 }),
    section('11.6', 'Dissolution of marriage', 'If at my death my marriage to Maggie has been dissolved or annulled, or a decree of legal separation is in effect, Maggie is treated as having died before me for all purposes of this Will, including as a fiduciary.', { after: 100 }),
    section('11.7', 'Captions and severability', 'Headings are for convenience only. If any provision of this Will is held invalid, the remaining provisions shall continue in effect.', { after: 80 }),
    // Keep 11.8 intact; lock 11.9 through Witness 3 as one execution block.
    section('11.8', 'Rule against perpetuities', 'Each trust under this Will shall terminate, if it has not earlier terminated, no later than twenty-one (21) years after the death of the last survivor of Maggie and my issue living at my death, and the remaining property of that trust shall then be distributed to the persons then entitled to receive income or discretionary distributions from it, in equal shares, or for a pot of beneficiaries, by right of representation, or if none, to the persons described in Section 4.3, determined as if I had died on that date.', { keepLines: true, after: 100 }),
    section('11.9', 'Signing', 'I sign this Will, consisting of 8 pages including the page bearing the witnesses’ signatures, on November 13, 2026, at Washington, District of Columbia. I declare to the witnesses that this instrument is my Will, that I sign it willingly as my free and voluntary act, that I am eighteen (18) years of age or older and of sound mind, and that I am under no constraint or undue influence. I ask the persons who sign below to attest and subscribe this Will as witnesses. I have initialed each page.', { keepNext: true, keepLines: true }),

    ...sigLine('Mike Ardley, Testator', { before: 720, keepNext: true }),

    plain('', {
      before: 480,
      after: 60,
      keepNext: true,
      keepLines: true,
      align: AlignmentType.BOTH,
      children: [
        run('Attestation. ', { bold: true }),
        run('Each of the undersigned witnesses states: (a) Mike Ardley, the Testator, signed this instrument in our presence on the date written above and declared it to be his Will; (b) he signed it willingly as his free and voluntary act and asked us to attest and subscribe it as witnesses; (c) at his request, in his presence, and in the presence of each other, we attested this Will and subscribed our names below as witnesses; (d) each of us was present when the Testator signed and when each other witness signed; (e) to the best of our knowledge, the Testator was then at least eighteen (18) years old, of sound mind, acting willingly, and under no constraint or undue influence; and (f) each of us is at least eighteen (18) years old and is a disinterested witness. We make this attestation so that this Will may be admitted to probate upon the recital of these facts of due execution.'),
      ],
    }),
    ...witnessBlock(1),
    ...witnessBlock(2),
    ...witnessBlock(3, true),
  ]

  return new Document({
    title: 'Last Will and Testament of Mike Ardley',
    styles: {
      default: {
        document: {
          run: { font: 'Times New Roman', size: 24, color: BLACK },
        },
      },
    },
    sections: [{
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        },
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              tabStops: [
                { type: TabStopType.CENTER, position: FOOTER_CENTER },
                { type: TabStopType.RIGHT, position: FOOTER_RIGHT },
              ],
              children: [
                new TextRun({ text: '\t', font: 'Times New Roman', size: 18, color: BLACK }),
                run('Page ', { size: 18 }),
                new TextRun({ children: [PageNumber.CURRENT], font: 'Times New Roman', size: 18, color: BLACK }),
                run(' of ', { size: 18 }),
                new TextRun({ children: [PageNumber.TOTAL_PAGES], font: 'Times New Roman', size: 18, color: BLACK }),
                new TextRun({ text: '\t', font: 'Times New Roman', size: 18, color: BLACK }),
                run('Initials: ________', { size: 18 }),
              ],
            }),
          ],
        }),
      },
      children,
    }],
  })
}

const invokedDirectly = resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)
if (invokedDirectly) {
  const willBuf = await Packer.toBuffer(createMikeArdleyDocument())
  writeFileSync(join(root, 'Mike-Ardley-will.docx'), willBuf)
  console.log('Wrote', join(root, 'Mike-Ardley-will.docx'), `(${willBuf.length} bytes)`)
}
