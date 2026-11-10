/**
 * Import Researchy's 50-state + DC holographic-will table into pack data.
 *
 * Source (copied verbatim from /workspace/research on 2026-10-08):
 *   docs/research/holographic-wills-50-state-2026-10-08.csv (+ .md memo)
 * Output:
 *   src/packs/data/holographic.generated.ts
 *
 * The CSV text is kept verbatim for display/provenance. The NORMALIZE table below turns
 * the memo's "Key variations" groupings into enums the engine can branch on.
 * Everything produced here is research data.
 *
 * Run:   node scripts/import-holographic.mjs          (writes the generated file)
 *        node scripts/import-holographic.mjs --check  (exit 1 if the generated file is stale)
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
export const CSV_PATH = join(root, 'docs/research/holographic-wills-50-state-2026-10-08.csv')
export const OUT_PATH = join(root, 'src/packs/data/holographic.generated.ts')

export const NAME_TO_CODE = {
  Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA', Colorado: 'CO',
  Connecticut: 'CT', Delaware: 'DE', 'District of Columbia': 'DC', Florida: 'FL', Georgia: 'GA',
  Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA', Kansas: 'KS', Kentucky: 'KY',
  Louisiana: 'LA', Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN',
  Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV', 'New Hampshire': 'NH',
  'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND',
  Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI',
  'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT', Vermont: 'VT',
  Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY',
}

const set = (s) => new Set(s.split(' '))
// Groupings transcribed from the memo's "Key variations at a glance" and "Drafter & review-mode implications".
const MATERIAL = set('AK AZ CA CO HI ID ME MI MT NE NV NJ ND SD TN UT')
const ENTIRELY = set('AR KY LA MS NC OK TX VA WV WY MD NY')
const SIGNATURE_ONLY = set('PA')
const DATE = {
  MI: 'required', NV: 'required', OK: 'required', LA: 'required-flexible',
  NE: 'expected-with-cures', CA: 'not-required-undated-risk',
}
const OUT_OF_STATE = {
  FL: 'excluded', CT: 'place-of-execution-only', NH: 'place-of-execution-only', PA: 'domicile-only',
  KY: 'nonresident-testators-only', VA: 'nonresident-testators-only', WV: 'nonresident-testators-only',
  OK: 'nonresident-testators-only', MD: 'signed-outside-state-only',
  // WY: the CSV row says 'already-probated-only' (§2-11-104). Corrected below (REPO_CORRECTIONS) to
  // 'broad-place-or-domicile' under Wyo. Stat. §2-6-116 (Researchy batch-05, Head 2026-10-08).
  GA: 'own-law-required', DC: 'unverified', MS: 'unverified',
}
const GROUP_A = MATERIAL // material-portions states (memo §2 Group A; MD/NY not included there)
const GROUP_B = set('AR KY LA MS NC OK TX VA WV WY')
const GROUP_C = set('NJ VA OR')
const GROUP_D = set('PA')
/**
 * Harmless-error statute per state, shown in the handwritten-additions sentence (QA round 3 F4; follow-up 2).
 * The cite must already be in Researchy's data, checked below:
 * - `section`: one of the holographic CSV row's cites (HI after REPO_CORRECTIONS, NJ, OR, VA), or
 * - `research`: the batch file (docs/research/will-state-packs/batch-NN.{json,md,csv}) must contain every
 *   needle verbatim (MT, SD, UT, CA, MI, MN, OH, DC). `official` is the official code page whose text was read on
 *   2026-10-08 to confirm the scope.
 * `scope`:
 * - 'document-or-addition': UPC §2-503 wording ("a document or writing added upon a document"), so the state
 *   is in amendment group C (added below when the memo groups did not have it; recorded in `corrections`).
 * - 'witnessing-only': CA §6110(c)(2) reaches only the witnessing requirement of a will the testator signed.
 * - 'hearing-witnessed-signature': OH R.C. 2107.24 — narrower: after a probate court hearing, clear and convincing
 *   evidence that the decedent prepared (or caused to be prepared) and signed the document, intending it as a will,
 *   in the conscious presence of two or more witnesses (official text read 2026-10-08; polish follow-up).
 * - 'electronic-wills-only': DC §18-906 — a record readable as text not executed under §18-905(a) (electronic wills,
 *   D.C. Code ch. 18-9); not paper wills (official text read 2026-10-08; polish follow-up).
 * `appliesFrom`: first execution date the statute covers (MN §524.2-503(b): on or after 2020-03-13).
 * Nothing here adds law that is not already in Researchy's files.
 */
export const HARMLESS_ERROR_CITE = {
  HI: { cite: 'HRS §560:2-503', section: '§560:2-503', scope: 'document-or-addition' },
  NJ: { cite: 'N.J.S.A. 3B:3-3', section: '3B:3-3', scope: 'document-or-addition' },
  OR: { cite: 'ORS 112.238', section: '112.238', scope: 'document-or-addition' },
  VA: { cite: 'Va. Code §64.2-404', section: '§64.2-404', scope: 'document-or-addition' },
  CA: {
    cite: 'Cal. Prob. Code §6110(c)(2)', scope: 'witnessing-only',
    research: { batch: '01', needles: ['harmless-error petition (§6110(c)(2))'] },
    official: 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=PROB&sectionNum=6110',
  },
  MI: {
    cite: 'MCL 700.2503', scope: 'document-or-addition',
    research: { batch: '01', needles: ['harmless-error petition (700.2503)', 'mcl-700-2503'] },
    official: 'https://www.legislature.mi.gov/Laws/MCL?objectName=mcl-700-2503',
  },
  MN: {
    cite: 'Minn. Stat. §524.2-503', scope: 'document-or-addition', appliesFrom: '2020-03-13',
    research: { batch: '02', needles: ['Minn. Stat. § 524.2-503', 'harmless error applies to documents signed on or after 2020-03-13 (§524.2-503)'] },
    official: 'https://www.revisor.mn.gov/statutes/cite/524.2-503',
  },
  UT: {
    cite: 'Utah Code §75-2-503', scope: 'document-or-addition',
    research: { batch: '03', needles: ['Utah Code §75-2-503 (harmless error)'] },
    official: 'https://le.utah.gov/xcode/Title75/Chapter2/C75-2-S503_1800010118000101.html',
  },
  MT: {
    cite: 'MCA 72-2-523', scope: 'document-or-addition',
    research: { batch: '05', needles: ['"cite": "MCA 72-2-523"', 'Harmless error: MCA 72-2-523'] },
    official: 'https://leg.mt.gov/bills/mca/title_0720/chapter_0020/part_0050/section_0230/0720-0020-0050-0230.html',
  },
  SD: {
    cite: 'SDCL 29A-2-503', scope: 'document-or-addition',
    research: { batch: '05', needles: ['"cite": "SDCL 29A-2-503"', 'Harmless error: SDCL 29A-2-503'] },
    official: 'https://sdlegislature.gov/api/Statutes/29A-2-503.html',
  },
  OH: {
    cite: 'R.C. 2107.24', scope: 'hearing-witnessed-signature',
    research: { batch: '01', needles: ['harmless-error hearing requires signature in conscious presence of 2 witnesses (2107.24)', 'https://codes.ohio.gov/ohio-revised-code/section-2107.24'] },
    official: 'https://codes.ohio.gov/ohio-revised-code/section-2107.24',
  },
  DC: {
    cite: 'D.C. Code §18-906', scope: 'electronic-wills-only',
    research: { batch: '05', needles: ['"cite": "D.C. Code §18-906"', '**DC §18-906** (electronic wills only)'] },
    official: 'https://code.dccouncil.gov/us/dc/council/code/sections/18-906',
  },
}
export const HARMLESS_ERROR_SCOPES = ['document-or-addition', 'witnessing-only', 'hearing-witnessed-signature', 'electronic-wills-only']
const researchText = (batch) =>
  ['json', 'md', 'csv'].map((ext) => readFileSync(join(root, `docs/research/will-state-packs/batch-${batch}.${ext}`), 'utf8')).join('\n')
const MILITARY = {
  NY: 'EPTL 3-2.2: valid only if made by (1) a member of the armed forces in actual service during a war or other armed conflict, (2) a person serving with or accompanying such forces, or (3) a mariner at sea. Lapses 1 year after discharge/ceasing service, or 3 years after making for mariners (extended for incapacity).',
  MD: 'Est. & Trusts §4-103: only for a testator serving in the U.S. armed services who signs outside the U.S., D.C., and territories. Void 1 year after discharge unless the testator died or lacked capacity.',
}
const POSSIBLE_MILITARY_PRIVILEGE = {
  RI: 'R.I. Gen. Laws §33-5-6 preserves a soldier/airman/mariner personal-estate privilege; whether it covers an unwitnessed handwritten will is UNVERIFIED (pre-statute common law).',
  VT: '14 V.S.A. §7(a) preserves an active-military privilege; whether it covers an unwitnessed handwritten will is UNVERIFIED.',
}

/**
 * Repo-side corrections applied over the verbatim CSV row (Head 2026-10-08, batch 5 + QA round 2).
 * The CSV copy in docs/research stays byte-identical to Researchy's file; each change is recorded on
 * the record's `corrections` list and in docs/research/DATA-CONFLICTS-2026-10-08.md. Holographic
 * status is never changed here.
 */
export const REPO_CORRECTIONS = {
  WY: (r) => {
    r.outOfStateRule = 'broad-place-or-domicile'
    r.text.outOfStateRecognition +=
      ' [Repo correction 2026-10-08 (Researchy batch-05, Head): Wyo. Stat. §2-6-116 — a written will is valid in Wyoming if executed under the law of the place where it was made or of the testator\'s domicile. Rule set to broad-place-or-domicile.]'
    r.cites.push('§2-6-116')
    return 'outOfStateRule already-probated-only → broad-place-or-domicile; cite §2-6-116 added (Researchy batch-05; Head 2026-10-08)'
  },
  HI: (r) => {
    // Same handling as VA §64.2-404 on the handwritten path: cite in the holographic row + group C
    // handwritten-additions warning (QA round 2 note 2). Status unchanged (valid).
    if (r.links.length !== r.cites.length) throw new Error('HI: cite/link pairing changed in the CSV; recheck this correction')
    r.cites.push('§560:2-503')
    r.links.push('https://www.capitol.hawaii.gov/hrscurrent/Vol12_Ch0501-0588/HRS0560/HRS_0560-0002-0503.htm')
    r.amendmentRiskGroups.push('C-harmless-error')
    return 'cite §560:2-503 (harmless error) added and amendment group C-harmless-error added, as for VA §64.2-404 (Researchy batch-04; QA round 2 note 2; Head 2026-10-08)'
  },
  OK: (r) => {
    const justia54 = 'https://law.justia.com/codes/oklahoma/title-84/section-84-54/'
    if (r.links[0] !== justia54) throw new Error('OK: CSV §54 link changed; recheck this correction')
    // Official OSCN page for 84 O.S. §54 ("Section 54 - Holographic Wills"), opened 2026-10-08.
    r.links[0] = 'https://www.oscn.net/applications/oscn/DeliverDocument.asp?CiteID=72958'
    r.linkType = 'official link for §54 (OSCN); secondary link (Justia) for §71 — official §71 link TODO'
    return '§54 link Justia → official OSCN CiteID=72958 (Researchy batch-03 said OSCN now loads; Head 2026-10-08); §71 still Justia'
  },
}

/** Minimal RFC-4180 CSV parser (quoted fields, doubled quotes, commas/newlines in quotes). */
export function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (c === '"') q = false
      else field += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field); field = ''
      if (row.some((f) => f !== '')) rows.push(row)
      row = []
    } else field += c
  }
  if (field !== '' || row.length) { row.push(field); if (row.some((f) => f !== '')) rows.push(row) }
  const [header, ...body] = rows
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? '').trim()])))
}

const splitCites = (s) =>
  s.split(';').map((x) => x.trim()).filter(Boolean)

const splitLinks = (s) =>
  s.split(/\s;\s|\s+;\s*/).map((x) => x.trim()).filter((x) => /^https?:\/\//.test(x))

export function buildRecords(csvText) {
  const rows = parseCsv(csvText)
  const out = {}
  for (const r of rows) {
    const code = NAME_TO_CODE[r.Jurisdiction]
    if (!code) throw new Error(`Unknown jurisdiction in CSV: ${r.Jurisdiction}`)
    const statusRaw = r.Status
    const status =
      statusRaw === 'valid' ? 'valid'
        : statusRaw === 'limited' ? 'limited-military'
          : statusRaw === 'not valid' ? 'not-valid'
            : null
    if (!status) throw new Error(`Unknown status for ${code}: ${statusRaw}`)
    const extent =
      status === 'not-valid' ? 'not-applicable'
        : SIGNATURE_ONLY.has(code) ? 'signature-only'
          : MATERIAL.has(code) ? 'material-portions'
            : ENTIRELY.has(code) ? 'entirely'
              : null
    if (!extent) throw new Error(`No handwriting-extent grouping for ${code}`)
    const typedText =
      extent === 'entirely' ? (code === 'NC' ? 'surplusage-tolerated' : 'invalidates')
        : extent === 'material-portions' ? 'tolerated-if-material-portions-handwritten'
          : 'not-applicable'
    const dateRule = status === 'not-valid' ? 'not-applicable' : DATE[code] ?? 'not-required'
    const signatureRule = code === 'PA' ? 'at-end' : code === 'LA' ? 'anywhere' : status === 'not-valid' ? 'not-applicable' : 'handwritten-signature'
    const groups = []
    if (GROUP_A.has(code)) groups.push('A-material-portions-codicil')
    if (GROUP_B.has(code)) groups.push('B-standalone-holographic-codicil')
    if (GROUP_C.has(code)) groups.push('C-harmless-error')
    if (GROUP_D.has(code)) groups.push('D-signature-only')
    // Execution witness count is only lifted where the CSV states it outright (the not-valid rows).
    const w = /\b(2|two)\+?\s+(?:attesting\s+|credible\s+)?witness(?:es)?\b/i.exec(r['What counts as handwritten'])
    const executionWitnesses =
      status === 'not-valid' && w
        ? { count: 2, cite: splitCites(r['Statute cite'])[0].replace(/\s*\(.*\)\s*$/, '') }
        : null
    out[code] = {
      code,
      name: r.Jurisdiction,
      status,
      statusRaw,
      handwritingExtent: extent,
      typedText,
      dateRule,
      signatureRule,
      outOfStateRule: OUT_OF_STATE[code] ?? 'broad-place-or-domicile',
      amendmentRiskGroups: groups,
      militaryConditions: MILITARY[code] ?? null,
      possibleMilitaryPrivilege: POSSIBLE_MILITARY_PRIVILEGE[code] ?? null,
      executionWitnesses,
      text: {
        whatCountsAsHandwritten: r['What counts as handwritten'],
        date: r['Date requirement / if missing'],
        signature: r['Signature requirement / placement'],
        probateProof: r['Proof at probate'],
        outOfStateRecognition: r['Out-of-state recognition'],
        changes2020to2026: r['2020-2026 changes noted'],
        verification: r.Verification,
      },
      cites: splitCites(r['Statute cite']),
      links: splitLinks(r['Link(s)']),
      linkType: r['Link type'],
    }
    const fix = REPO_CORRECTIONS[code]
    if (fix) out[code].corrections = [fix(out[code])]
    const he = HARMLESS_ERROR_CITE[code]
    if (he) {
      if (!HARMLESS_ERROR_SCOPES.includes(he.scope)) throw new Error(`${code}: unknown harmless-error scope ${he.scope}`)
      if (!!he.section === !!he.research) throw new Error(`${code}: harmless-error cite needs exactly one of section / research`)
      if (he.section && !out[code].cites.includes(he.section)) throw new Error(`${code}: harmless-error section ${he.section} is not in the row's cites`)
      if (he.research) {
        const text = researchText(he.research.batch)
        for (const n of he.research.needles) if (!text.includes(n)) throw new Error(`${code}: "${n}" not found in Researchy batch-${he.research.batch}`)
        if (he.appliesFrom && !he.research.needles.some((n) => n.includes(he.appliesFrom))) throw new Error(`${code}: appliesFrom ${he.appliesFrom} is not in the research needles`)
        if (!/^https:\/\//.test(he.official ?? '')) throw new Error(`${code}: official code page URL missing`)
      }
      const inC = out[code].amendmentRiskGroups.includes('C-harmless-error')
      if (he.scope === 'document-or-addition' && !inC) {
        out[code].amendmentRiskGroups.push('C-harmless-error')
        out[code].corrections = [
          ...(out[code].corrections ?? []),
          `amendment group C-harmless-error added: ${he.cite} covers "a document or writing added upon a document" (official text ${he.official}, read 2026-10-08; Researchy batch-${he.research.batch}; Head follow-up 2026-10-08)`,
        ]
      }
    }
    if ((he?.scope === 'document-or-addition') !== out[code].amendmentRiskGroups.includes('C-harmless-error')) throw new Error(`${code}: group C and HARMLESS_ERROR_CITE disagree`)
    out[code].harmlessErrorCite = he ? he.cite : null
    out[code].harmlessErrorScope = he ? he.scope : null
    out[code].harmlessErrorAppliesFrom = he?.appliesFrom ?? null
  }
  const codes = Object.keys(out)
  if (codes.length !== 51) throw new Error(`Expected 51 jurisdictions, got ${codes.length}`)
  return out
}

export function renderModule(records) {
  const sorted = Object.fromEntries(Object.keys(records).sort().map((k) => [k, records[k]]))
  return `// GENERATED by scripts/import-holographic.mjs from
// docs/research/holographic-wills-50-state-2026-10-08.csv (Researchy, fetched 2026-10-08 KST).
// Do not edit by hand: edit the CSV or the NORMALIZE groupings in the script, then re-run it.
import type { HolographicSource, StateCode } from '../schema'

export const HOLOGRAPHIC_SOURCE_FILE = 'docs/research/holographic-wills-50-state-2026-10-08.csv'

export const HOLOGRAPHIC_DATA: Record<StateCode, HolographicSource> = ${JSON.stringify(sorted, null, 2)}
`
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isMain) {
  const generated = renderModule(buildRecords(readFileSync(CSV_PATH, 'utf8')))
  if (process.argv.includes('--check')) {
    const current = readFileSync(OUT_PATH, 'utf8')
    if (current !== generated) {
      console.error('holographic.generated.ts is stale — run node scripts/import-holographic.mjs')
      process.exit(1)
    }
    console.log('holographic.generated.ts is in sync with the CSV')
  } else {
    writeFileSync(OUT_PATH, generated)
    console.log(`Wrote ${OUT_PATH}`)
  }
}
