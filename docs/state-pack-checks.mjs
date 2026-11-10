/**
 * State-pack + holographic regression checks (2026-10-08 restructure).
 * Asserts pack-driven behavior and the owner's holographic rules — not legal validity.
 * Run: npm test   (or: node docs/state-pack-checks.mjs)
 */
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { buildRecords, CSV_PATH, HARMLESS_ERROR_CITE, OUT_PATH, parseCsv, renderModule, REPO_CORRECTIONS } from '../scripts/import-holographic.mjs'
import { BATCHES, BATCH_OUT_PATH, BATCH_PATH, buildBatch, generateBatch, renderBatchModule } from '../scripts/import-batch.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const bundle = await build({
  stdin: {
    contents: `export * from './src/engine/defaults.ts';
export * from './src/engine/renderWill.ts';
export * from './src/engine/validateOptions.ts';
export * from './src/engine/jurisdiction.ts';
export * from './src/detector/runDetector.ts';
export * from './src/packs/index.ts';
export { holographicFor } from './src/packs/build.ts';
export { BATCH_01, BATCH_01_HOLOGRAPHIC_CONFLICTS, BATCH_01_NORMALIZATIONS } from './src/packs/data/batch-01.generated.ts';
export { BATCH_01_UNVERIFIED } from './src/packs/data/batch-01-unverified.ts';
export { BATCH_02, BATCH_02_HOLOGRAPHIC_CONFLICTS, BATCH_02_NORMALIZATIONS } from './src/packs/data/batch-02.generated.ts';
export { BATCH_02_UNVERIFIED } from './src/packs/data/batch-02-unverified.ts';
export { BATCH_03, BATCH_03_HOLOGRAPHIC_CONFLICTS, BATCH_03_NORMALIZATIONS } from './src/packs/data/batch-03.generated.ts';
export { BATCH_03_UNVERIFIED } from './src/packs/data/batch-03-unverified.ts';
export { BATCH_04, BATCH_04_HOLOGRAPHIC_CONFLICTS, BATCH_04_NORMALIZATIONS } from './src/packs/data/batch-04.generated.ts';
export { BATCH_04_UNVERIFIED } from './src/packs/data/batch-04-unverified.ts';
export { BATCH_05, BATCH_05_HOLOGRAPHIC_CONFLICTS, BATCH_05_NORMALIZATIONS } from './src/packs/data/batch-05.generated.ts';
export { BATCH_05_UNVERIFIED } from './src/packs/data/batch-05-unverified.ts';
export { stubPack } from './src/packs/build.ts';
export { plainRemoteNote, leftoversLayer } from './src/packs/states.ts';
export { CONFIRMED_RULINGS } from './src/packs/review.ts';
export { CLIENT_TODO_TEXT } from './src/packs/clientTodoText.ts';
export { Wizard } from './src/components/Wizard.tsx';
export { LawWikiPanel } from './src/components/LawWikiPanel.tsx';
export { renderToStaticMarkup } from 'react-dom/server';
export { createElement } from 'react';
export { parseAssistBody } from './functions/api/assist.ts';`,
    resolveDir: root,
  },
  bundle: true,
  jsx: 'automatic',
  // react-dom/server is CommonJS and requires Node built-ins; give the ESM bundle a require().
  banner: { js: `import { createRequire as __cr } from 'node:module'; const require = __cr(${JSON.stringify(root)});` },
  platform: 'node',
  format: 'esm',
  write: false,
})
const m = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`)
const {
  createDefaultOptions, renderWillHtml, renderSigningGuideHtml, statePackStatusHtml, validateWillOptions,
  evaluateJurisdiction, evaluateHolographic, allDraftIssues, hasBlockingIssues, runDetector,
  packs, getPack, listPacks, validateStatePack, STATE_CODES, parseAssistBody,
  holographicFor, BATCH_01, BATCH_01_HOLOGRAPHIC_CONFLICTS, BATCH_01_NORMALIZATIONS, BATCH_01_UNVERIFIED,
  renderAttestationHtml, openItemsNoticeText,
  BATCH_02, BATCH_02_HOLOGRAPHIC_CONFLICTS, BATCH_02_NORMALIZATIONS, BATCH_02_UNVERIFIED,
  BATCH_03, BATCH_03_HOLOGRAPHIC_CONFLICTS, BATCH_03_NORMALIZATIONS, BATCH_03_UNVERIFIED,
  BATCH_04, BATCH_04_HOLOGRAPHIC_CONFLICTS, BATCH_04_NORMALIZATIONS, BATCH_04_UNVERIFIED,
  BATCH_05, BATCH_05_HOLOGRAPHIC_CONFLICTS, BATCH_05_NORMALIZATIONS, BATCH_05_UNVERIFIED,
  Wizard, renderToStaticMarkup, createElement, stubPack, packsByCode, buildPrintDocument, todoDisplayText,
} = m
const APPROVED_11 = ['CA', 'FL', 'GA', 'IL', 'MI', 'NC', 'NY', 'OH', 'PA', 'TX', 'VA']
const BATCH2_10 = ['AZ', 'CO', 'IN', 'MA', 'MD', 'MN', 'MO', 'TN', 'WA', 'WI']
const BATCH3_10 = ['AL', 'CT', 'KY', 'LA', 'NJ', 'NV', 'OK', 'OR', 'SC', 'UT']
const BATCH4_10 = ['AR', 'HI', 'IA', 'ID', 'KS', 'MS', 'NE', 'NH', 'NM', 'WV']
const BATCH5_10 = ['AK', 'DC', 'DE', 'ME', 'MT', 'ND', 'RI', 'SD', 'VT', 'WY']
const APPROVED_51 = [...APPROVED_11, ...BATCH2_10, ...BATCH3_10, ...BATCH4_10, ...BATCH5_10].sort()
const batchOf = (code) =>
  APPROVED_11.includes(code)
    ? { label: 'batch-01', data: BATCH_01, unverified: BATCH_01_UNVERIFIED }
    : BATCH2_10.includes(code)
      ? { label: 'batch-02', data: BATCH_02, unverified: BATCH_02_UNVERIFIED }
      : BATCH3_10.includes(code)
        ? { label: 'batch-03', data: BATCH_03, unverified: BATCH_03_UNVERIFIED }
        : BATCH4_10.includes(code)
          ? { label: 'batch-04', data: BATCH_04, unverified: BATCH_04_UNVERIFIED }
          : { label: 'batch-05', data: BATCH_05, unverified: BATCH_05_UNVERIFIED }

const opts = (extra = {}) => ({ ...createDefaultOptions(), ...extra })
const holo = (packId, extra = {}) => opts({ packId, executionForm: 'holographic', ...extra })
const ids = (issues) => issues.map((i) => i.id)
const levelOf = (issues, id) => issues.find((i) => i.id === id)?.level
// HTML text escaping used by the renderer (statePackStatusHtml) and by React (also escapes the apostrophe).
const escHtml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const escReact = (t) => escHtml(t).replace(/'/g, '&#x27;')

/**
 * Synthetic TEST-ONLY packs (Head 2026-10-08): all 51 real packs are approved, but the draft code path
 * (Wizard banner, document marker, header "DRAFT", draft notice) is kept. These fixtures swap a pack into
 * the live registry for the duration of one callback and always restore the real pack.
 *  - syntheticStub(): the generated stub with no research layers (what an unresearched pack looks like).
 *  - syntheticDraftFull(): a fully researched pack whose approval was withdrawn (draft, completeness full).
 */
const syntheticStub = (code = 'MT') => stubPack(code)
const syntheticDraftFull = (code = 'MT') => structuredClone(packsByCode[code])
function withSyntheticPack(pack, fn) {
  const real = packs[pack.id]
  assert.ok(real && real.code === pack.code, 'synthetic pack must replace an existing pack id')
  packs[pack.id] = pack
  packsByCode[pack.code] = pack
  try {
    return fn(pack)
  } finally {
    packs[pack.id] = real
    packsByCode[pack.code] = real
  }
}

let passed = 0
async function check(label, fn) {
  await fn()
  console.log(`PASS ${++passed}: ${label}`)
}

// ---------------------------------------------------------------- registry + schema
await check('All 51 packs (50 states + DC) load, one per code, and validate against the schema', () => {
  const all = Object.values(packs)
  assert.equal(STATE_CODES.length, 51)
  assert.equal(all.length, 51)
  assert.equal(new Set(all.map((p) => p.code)).size, 51)
  for (const c of STATE_CODES) assert.ok(packs[`us-${c.toLowerCase()}`], `missing pack ${c}`)
  const problems = all.flatMap((p) => validateStatePack(p))
  assert.deepEqual(problems, [])
  assert.equal(listPacks().length, 51)
})

await check('No attorney-review flags (owner, 2026-10-13): no pack carries verified/reviewedBy/lastReviewed, every pack is full, open research items stay listed', () => {
  const all = Object.values(packs)
  assert.equal(all.length, 51)
  for (const p of all) {
    for (const k of ['verified', 'reviewedBy', 'lastReviewed']) assert.ok(!(k in p), `${p.code} still has ${k}`)
    assert.equal(p.completeness, 'full', p.code)
    assert.ok(p.todos.length > 0, `${p.code} keeps its open todos`)
  }
  for (const k of ['verified', 'reviewedBy', 'lastReviewed']) assert.ok(!(k in syntheticStub()), `stub has ${k}`)
})

// Banned review wording (owner, 2026-10-13): never anywhere in the repo. Scans every text file except node_modules/, dist/
// (scanned separately as the shipped site), .git/, the AGENTS.md attorney-rule text and the CONSTITUTION.md no-disclaimer rule section. Patterns below use [ ]/[-] so this file does not match itself.
const BANNED = /attorney(?:-|\s+)approved|attorney(?:-|\s+)reviewed|attorney(?:-|\s+)verified|attorney\s+review|sign[-]off|route\s+to\s+(?:a\s+)?lawyer|attorney\s+call|attorney\s+approval|for\s+attorney\s|not\s+legal\s+advice|consult\s+a\s+lawyer|still\s+unverified|no\s+validity\s+verdict|not\s+(?:a\s+)?validity\s+verdicts?|no\s+verdict|findings\s+only|gives\s+no\s+validity|not\s+a\s+complete\s+estate\s+plan|confirm\s+current\s+statute|not\s+a\s+substitute\s+for\s+(?:[\w-]+\s+){0,2}(?:advice|counsel|lawyer|attorney)|informational\s+purposes|obtain\w{0,3}\s+(?:[\w-]+\s+){0,2}(?:legal\s+)?counsel|\bhav\w{0,3}\s+(?:a\s+|an\s+|your\s+)?(?:[\w-]+\s+){0,2}(?:lawyer|attorney|counsel)\s+review|explanatory\s+draft\s+only|counsel(?:-|\s+)review(?:ed)?|legal\s+review\b|legal\s+advice\s+from\s+(?:a\s+|an\s+|your\s+)?(?:[\w-]+\s+){0,2}(?:lawyer|attorney|counsel)|\bhav\w{0,3}\s+(?:a\s+|an\s+|your\s+)?(?:[\w-]+\s+){0,2}(?:lawyer|attorney|counsel)\s+look\s+(?:at|over)|\bverif\w{0,4}\s+(?:\S+\s+){0,3}?with\s+(?:a\s+|an\s+|the\s+|your\s+)?(?:[\w-]+\s+){0,2}(?:(?<!power\s+of\s+)attorney|lawyer|counsel)|not\s+(?:a\s+|an\s+)?(?:(?:attorney|lawyer)[-\s]+)?certified\s+(?:[\w-]+\s+){0,2}?(?:intake|legal|advice|by\s+(?:a\s+|an\s+|the\s+)?(?:[\w-]+\s+){0,2}(?:attorney|lawyer|counsel))\b|obtain\w{0,3}\s+(?:[\w-]+\s+){0,3}?(?:legal|attorney|lawyer|counsel|independent)(?:['’]s)?[-\s]+(?:[\w-]+\s+){0,2}?review\b|not(?:\s|<[^>]*>|\{['\x22]\s*['\x22]\})+a(?:\s|<[^>]*>)+determination|not\s+(?:attorney|lawyer|bar)[-\s]+certified\b|\b(?:tool|app|application|site|website|service|product|software|platform|program)\s+is\s+not\s+certified\b|\bun-?reviewed\b|\bhav\w{0,3}\s+(?:a\s+|an\s+|your\s+)?(?:[\w-]+\s+){0,2}(?:lawyer|attorney|counsel)\s+check|does\s+not\s+cure\s+a\s+will|not\s+itself\s+a\s+contemporaneous\s+capacity\s+record|confirm\s+current\s+statutory\s+forms|route\s+to\s+(?:a\s+|an\s+|the\s+)?(?:[\w-]+\s+){0,3}(?:(?<!power\s+of\s+)attorney|lawyer|counsel)|\b(?:(?:see|ask|consult|hire|contact|call|use|retain|recommend|seek|get|find|engage)\w{0,3}|(?:talk|speak)\w{0,3}\s+(?:to|with)|(?:check|work)\w{0,3}\s+with|refer\w{0,3}(?:\s+(?:them|you|him|her|clients?|users?|the\s+testator))?\s+to)\s+(?:a\s+|an\s+|the\s+|your\s+)?(?:[\w-]+\s+){0,2}[\w-]*licensed\s+(?:(?<!power\s+of\s+)attorney|lawyer|counsel)|\b(?:(?:see|ask|consult|hire|contact|call|use|retain|recommend|seek|get|find|engage)\w{0,3}|(?:talk|speak)\w{0,3}\s+(?:to|with)|(?:check|work)\w{0,3}\s+with|refer\w{0,3}(?:\s+(?:them|you|him|her|clients?|users?|the\s+testator))?\s+to)\s+(?:a\s+|an\s+|the\s+|your\s+)?(?:[\w-]+\s+){0,2}(?:(?<!power\s+of\s+)attorney|lawyer|counsel)\b(?!-in-fact)/i
// Exact-passage allowance (not per line): Cal. Fam. Code § 1615(c) statutory sentences only. Each passage is
// matched as a whole span (whitespace-flexible, so it may cross lines) and blanked before the guard runs.
const ALLOWED_PASSAGES = [
  'The party against whom enforcement is sought was represented by independent legal counsel at the time of signing the agreement or, after being advised to seek independent legal counsel, expressly waived, in a separate writing, representation by independent legal counsel.',
  'The advisement to seek independent legal counsel shall be made at least seven calendar days before the final agreement is signed.',
  'For an agreement executed between January 1, 2002, and January 1, 2020, the party against whom enforcement is sought had not less than seven calendar days between the time that party was first presented with the final agreement and advised to seek independent legal counsel and the time the agreement was signed.',
].map((p) => new RegExp(p.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+'), 'g'))
const stripAllowed = (t) => ALLOWED_PASSAGES.reduce((s, re) => s.replace(re, (m) => m.replace(/[^\n]/g, ' ')), t)
// Soft hyphen (U+00AD) and zero-width chars (U+200B-U+200D, U+2060, U+FEFF) are invisible and must not split a phrase.
const norm = (t) => t.replace(/[\u00AD\u200B-\u200D\u2060\uFEFF]/g, '')
const bannedIn = (t) => BANNED.test(stripAllowed(norm(t)))
const ROOT = fileURLToPath(new URL('..', import.meta.url))
const TEXT_EXT = /\.(html?|js|mjs|cjs|ts|tsx|jsx|css|json|jsonc|md|txt|csv|tsv|xml|yml|yaml|toml|svg|webmanifest|sh|py)$/i
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git'])
const isExempt = (rel, line, inAttorneySection) =>
  (rel === 'AGENTS.md' && (inAttorneySection || line.startsWith('Packs carry no review or approval flags'))) ||
  (rel === 'CONSTITUTION.md' && inAttorneySection)
const textFiles = (dir, out = []) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) textFiles(join(dir, e.name), out) }
    else if (TEXT_EXT.test(e.name) || ['_headers', '_redirects', '.gitignore'].includes(e.name)) out.push(join(dir, e.name))
  }
  return out
}
const scan = (files) => {
  const hits = []
  for (const f of files) {
    const rel = relative(ROOT, f).split('\\').join('/')
    let inAttorneySection = false
    stripAllowed(norm(readFileSync(f, 'utf8'))).split('\n').forEach((line, i) => {
      if (/^#{1,6} /.test(line)) inAttorneySection = (rel === 'AGENTS.md' && /^#{1,6} .*attorney/i.test(line)) ||
        (rel === 'CONSTITUTION.md' && line === '## No-disclaimer rule (absolute, owner, 2026-10-13)')
      const m = line.match(BANNED)
      if (m && !isExempt(rel, line, inAttorneySection)) hits.push(`${rel}:${i + 1}: ${m[0]}`)
    })
  }
  return hits
}
await check('Wording guard (2026-10-13): 0 banned review phrases in any repo text file (excl. node_modules, dist, AGENTS.md attorney rule) and in built dist/ when present; MI/SC/VA facts kept', () => {
  const repo = textFiles(ROOT)
  const repoHits = scan(repo)
  const dist = existsSync(join(ROOT, 'dist')) ? textFiles(join(ROOT, 'dist')) : []
  const distHits = scan(dist)
  console.log(`    repo: scanned ${repo.length} text files, banned hits: ${repoHits.length}; dist: ${dist.length ? `scanned ${dist.length} files, banned hits: ${distHits.length}` : 'absent'}`)
  assert.deepEqual([...repoHits, ...distHits], [])
  assert.ok(getPack('us-sc').todos.some((t) => t.includes('not printed in statute — use a standard jurat.')), 'SC fact kept')
  assert.ok(getPack('us-mi').todos.some((t) => t.includes('current operation not analyzed.')), 'MI fact kept')
  assert.ok(getPack('us-va').todos.some((t) => t.includes('(batch-01: open question).')), 'VA fact kept')
  for (const id of ['us-mi', 'us-sc', 'us-va']) {
    const o = opts({ packId: id })
    assert.ok(!bannedIn(renderWillHtml(o) + renderToStaticMarkup(createElement(Wizard, { options: o, onChange: () => {} }))), id)
  }
  assert.ok(!getPack('us-va').sources.some((c) => bannedIn(c.cite)), 'VA source labels')
})

await check('Wording guard plants (2026-10-13): review-notice and attorney-routing phrasings are caught; ordinary text is not', () => {
  const j = (...w) => w.join(' ')
  const plants = [
    j('Rules-based review. It lists findings', 'only; it gives no', 'validity', 'verdict.'),
    j('Verify (not a validity', 'verdict)'),
    j('drafting-aid observations, not validity', 'verdicts.'),
    j('This tool gives no', 'verdict.'),
    j('1. Route to a Louisiana-licensed', 'attorney: a notarial testament'),
    j('Route to a', 'lawyer before signing.'),
    j('route to an estate-planning', 'attorney'),
    j('Ask a', 'licensed attorney.'),
    j('Use a New-York-licensed', 'lawyer.'),
    j('Consult a Texas-licensed', 'attorney.'),
    j('refer to a Louisiana-licensed', 'lawyer'),
    j('We recommend a Louisiana-licensed', 'attorney'),
    j('see an', 'attorney'),
    j('seek legal', 'counsel'),
    j('route to', 'counsel'),
    j('speak with an', 'attorney licensed in Louisiana'),
    'Route to a  Louisiana-licensed  ' + 'attorney',
    'consult a\nLouisiana-licensed\n' + 'attorney',
    'not legal\n' + 'advice',
    'see  an\t' + 'attorney',
    j('WORKING WILL DRAFT — not a complete estate', 'plan. Confirm current statutory', 'forms and facts before execution.'),
    j('not a complete estate', 'plan'),
    j('Confirm current statutory', 'forms'),
    j('Ceremony SOP supports proof and contest defense; it does not cure a', 'will that fails statutory execution.'),
    j('This guide is not itself a contemporaneous', 'capacity record.'),
    'does not  cure a\n' + 'will',
    j('You are advised to seek legal', 'counsel before signing.'),
    j('Users are advised to consult an', 'attorney.'),
    j('It is advised to see a', 'lawyer'),
    j('drafting aid — confirm current', 'statute text before execution'),
    j('This is not a substitute for legal', 'advice.'),
    j('not a substitute for legal', 'counsel'),
    j('not a substitute for practicing', 'coun' + 'sel review'),
    j('For informational', 'purposes.'),
    j('You should obtain legal', 'counsel.'),
    j('Check with a', 'lawyer.'),
    j('Work with an estate', 'attorney.'),
    j('Have a lawyer', 'review this draft.'),
    j('Have an attorney', 'review it.'),
    j('model output is explanatory draft', 'only'),
    j('The advisement to seek independent legal', 'counsel shall be made at least seven calendar days. See an', 'attorney.'),
    j('Consider a named nominal gift or rethink the clause — counsel', 'review required.'),
    'counsel-' + 'reviewed and off by default',
    j('Legal', 'review remains a future milestone'),
    j('Get legal advice from a', 'lawyer.'),
    j('Get legal advice from an estate', 'attorney.'),
    j('Have a lawyer look', 'at it.'),
    j('Have an attorney look', 'at it.'),
    j('Verify with an', 'attorney.'),
    j('Verify this with a', 'lawyer.'),
    j('synthetic examples labeled', 'un' + 'reviewed working drafts'),
    j('Manual scope sheet (not a', 'certified intake)'),
    j('not', 'certified legal advice'),
    j('For public consumer use, obtain independent legal', 'review of the product flow.'),
    'Obtain coun' + 'sel’s review first.',
    j('Findings are verification tasks — not a', 'determination that a will is valid.'),
    'tasks —{\' \'}\n<strong>not</strong> a ' + 'determination that a will is valid',
    '<strong>not</strong> <em>a</em> ' + 'determination',
    j('This is not attorney', 'certified.'),
    j('not lawyer-', 'certified').replace('- ', '-'),
    j('not bar-', 'certified').replace('- ', '-'),
    j('This tool is not', 'certified.'),
    'see an attor\u200Bney',
    'not\u200C legal advice'.replace('\u200C ', '\u200C '),
    'consult a law\u200Dyer',
    'not legal\u2060 ' + 'advice',
    'route to a\uFEFF ' + 'lawyer',
    j('Obtain an attorney', 'review before signing.'),
    'un-' + 'reviewed draft',
    'Un' + 'reviewed draft',
    j('Have a lawyer', 'check it.'),
    j('Have your estate attorney', 'check the draft.'),
    j('not a', 'certified intake'),
    j('not attorney-', 'certified advice'),
    j('This is not certified', 'by an attorney.'),
    'not legal\u00AD advice'.replace(' ', ' '),
    'see an attor\u00ADney',
    'legal\u00AD' + ' review',
    'counsel re\u00AD' + 'view required',
  ]
  for (const t of plants) assert.ok(bannedIn(t), `plant not caught: ${t}`)
  for (const t of ['The testator signs the testament before the notary (La. C.C. art. 1576(A)).', 'Findings', 'High risk: address this before signing.', 'Remote signing must be supervised by a Wisconsin-licensed attorney in good standing.', 'Remote signing must be supervised by a  Wisconsin-licensed\nattorney in good standing.', 'The principal may appoint an attorney-in-fact.', 'Working will draft. Pack:', 'The advisement to seek independent legal counsel shall be made at least seven calendar days before the final agreement is signed.', 'The party against whom enforcement is sought was represented by independent legal counsel at the time of signing the agreement or, after being advised to seek independent legal counsel, expressly waived, in a separate writing, representation by independent legal counsel.', 'The principal may use a power of attorney.', 'Sign a durable power of attorney; see a power of attorney form.', 'Verify before execution.', 'insert the statutory text before execution.', 'Unresolved = must be resolved before relying on the draft', 'Omission reasons are not a substitute for a deterrent gift.', 'This is not a certified copy of the original will.', 'a copy not certified by the clerk', 'He is not a certified public accountant.', 'Send it by regular, not certified mail.', 'The legal reviewability of the order is limited.', 'The executor must obtain a review of the accounts.', 'This copy is not certified.'])
    assert.ok(!bannedIn(t), `false positive: ${t}`)
})

await check('Field rename (2026-10-13): every pack has scopeNotes and no routeToLawyer; generated batch data and src use the new name', () => {
  for (const p of Object.values(packs)) {
    assert.ok(!('routeToLawyer' in p), `${p.code} still has routeToLawyer`)
    assert.ok(p.scopeNotes && typeof p.scopeNotes.always === 'boolean' && Array.isArray(p.scopeNotes.reasons), p.code)
  }
  for (const n of ['01', '02', '03', '04', '05']) {
    const gen = readFileSync(new URL(`../src/packs/data/batch-${n}.generated.ts`, import.meta.url), 'utf8')
    assert.ok(!gen.includes('routeToLawyer'), `batch-${n}.generated.ts`)
  }
  for (const f of ['schema.ts', 'states.ts', 'build.ts', 'us-va.ts', 'validatePack.ts']) {
    assert.ok(!readFileSync(new URL(`../src/packs/${f}`, import.meta.url), 'utf8').includes('routeToLawyer'), f)
  }
})

await check('Final sweep (2026-10-13): landing page has no review banner; displayed SC/MI/VA open items and VA source label carry no review wording', () => {
  const landing = readFileSync(new URL('../landing/index.html', import.meta.url), 'utf8')
  assert.ok(!/attorney[ ]review|not legal[ ]advice/i.test(landing), 'landing banner')
  const sc = getPack('us-sc')
  // Neutralized at the source (importer), facts and order kept (2026-10-13).
  assert.ok(sc.todos.some((t) => t.includes('not printed in statute — use a standard jurat.')), 'SC fact kept')
  assert.ok(!sc.todos.some((t) => /sign[-]off/i.test(t)), 'SC source text neutralized')
  for (const uiMode of ['lawyer', 'consumer']) {
    const o = opts({ packId: 'us-sc', uiMode })
    for (const v of [renderWillHtml(o), renderSigningGuideHtml(o), allDraftIssues(o).map((i) => i.message).join('\n'), renderToStaticMarkup(createElement(Wizard, { options: o, onChange: () => {} }))]) {
      assert.ok(!/attorney sign[-]off/i.test(v), `SC ${uiMode}`)
    }
  }
  assert.ok(!getPack('us-va').sources.some((c) => /attorney[ ]approval/i.test(c.cite)))
  for (const [id, re] of [['us-mi', /route[ ]to (a )?lawyer/i], ['us-va', /attorney[ ]call/i]]) {
    for (const uiMode of ['lawyer', 'consumer']) {
      const o = opts({ packId: id, uiMode })
      for (const v of [renderWillHtml(o), allDraftIssues(o).map((i) => i.message).join('\n'), renderToStaticMarkup(createElement(Wizard, { options: o, onChange: () => {} }))]) {
        assert.ok(!re.test(v), `${id} ${uiMode}`)
      }
    }
  }
})

await check('Schema validator rejects malformed packs (not vacuous)', () => {
  const va = structuredClone(getPack('us-va'))
  assert.deepEqual(validateStatePack(va), [])
  assert.ok(validateStatePack({ ...va, holographic: { ...va.holographic, status: 'maybe' } }).some((e) => /holographic.status/.test(e)))
  assert.ok(validateStatePack({ ...va, id: 'us-zz' }).some((e) => /id must be/.test(e)))
  // No real stub pack is left, so the stub is checked on the synthetic stub.
  const stub = syntheticStub()
  assert.deepEqual(validateStatePack(stub), [])
  // Batch-5 schema additions: enacted-not-yet-effective needs an ISO effectiveDate; primary must be boolean.
  const ew = va.electronicWills
  assert.ok(validateStatePack({ ...va, electronicWills: { ...ew, status: 'enacted-not-yet-effective' } }).some((e) => /requires effectiveDate/.test(e)))
  assert.ok(validateStatePack({ ...va, electronicWills: { ...ew, status: 'enacted-not-yet-effective', effectiveDate: 'Dec 2027' } }).some((e) => /effectiveDate must be/.test(e)))
  assert.deepEqual(validateStatePack({ ...va, electronicWills: { ...ew, status: 'enacted-not-yet-effective', effectiveDate: '2027-12-12' } }), [])
  assert.ok(validateStatePack({ ...va, electronicWills: { ...ew, status: 'pending' } }).some((e) => /electronicWills.status invalid/.test(e)))
  assert.ok(validateStatePack({ ...va, electronicWills: { ...ew, cites: [{ cite: 'x', primary: 'yes' }] } }).some((e) => /electronicWills.cites/.test(e)))
  assert.ok(validateStatePack({ ...va, selfProvingAffidavit: { ...va.selfProvingAffidavit, type: 'witness-only' } }).some((e) => /selfProvingAffidavit.type must be/.test(e)))
  assert.ok(validateStatePack({ ...va, selfProvingAffidavit: { ...va.selfProvingAffidavit, officerRequired: false } }).some((e) => /officerRequired false but jurat/.test(e)))
  assert.ok(validateStatePack({ ...va, remoteWitnessing: { ...va.remoteWitnessing, acknowledgmentForm: { label: 'x', cites: [], text: null } } }).some((e) => /acknowledgmentForm/.test(e)))
  assert.ok(validateStatePack({ ...va, attestation: { ...va.attestation, oathRequired: false, oathWording: 'x' } }).some((e) => /oathWording set/.test(e)))
})

await check('Holographic pack data is generated from Researchy CSV and in sync (27 valid / 2 limited / 22 not valid)', () => {
  const csv = readFileSync(CSV_PATH, 'utf8')
  const records = buildRecords(csv)
  assert.equal(readFileSync(OUT_PATH, 'utf8'), renderModule(records), 'run node scripts/import-holographic.mjs')
  const count = (s) => Object.values(packs).filter((p) => p.holographic.status === s).length
  assert.equal(count('valid'), 27)
  assert.equal(count('limited-military'), 2)
  assert.equal(count('not-valid'), 22)
  for (const p of Object.values(packs)) assert.equal(p.holographic.status, records[p.code].status, p.code)
  assert.deepEqual(Object.values(packs).filter((p) => p.holographic.status === 'limited-military').map((p) => p.code).sort(), ['MD', 'NY'])
  // Repo-side corrections over the verbatim CSV (batch 5 + QA round 2): exactly WY, HI, OK, recorded on
  // the record, and never a status change (status still equals the CSV row's Status column).
  assert.deepEqual(Object.keys(REPO_CORRECTIONS).sort(), ['HI', 'OK', 'WY'])
  // Follow-up 2: MI, MN, MT, SD, UT get amendment group C from their harmless-error statute (recorded as a correction).
  assert.deepEqual(Object.keys(records).filter((c) => records[c].corrections).sort(), ['HI', 'MI', 'MN', 'MT', 'OK', 'SD', 'UT', 'WY'])
  for (const c of ['MI', 'MN', 'MT', 'SD', 'UT']) {
    assert.equal(records[c].corrections.length, 1, c)
    assert.ok(records[c].corrections[0].startsWith(`amendment group C-harmless-error added: ${records[c].harmlessErrorCite} covers`), c)
  }
  const rows = Object.fromEntries(parseCsv(csv).map((r) => [r.Jurisdiction, r]))
  const statusOf = { valid: 'valid', limited: 'limited-military', 'not valid': 'not-valid' }
  for (const r of Object.values(records)) assert.equal(r.status, statusOf[rows[r.name].Status], r.code)
})

await check('No invented statute text: oath wording and statutory SPA text stay null unless loaded (only VA has SPA text)', () => {
  for (const p of Object.values(packs)) assert.equal(p.attestation.oathWording, null, p.code)
  assert.ok(getPack('us-md').selfProvingAffidavit.cites.some((c) => c.cite.includes('5-303')), 'MD none now cited by batch-02')
  // Batch-05: DC `none` (paper wills) now cites §18-908 (e-will self-proving); VT is one-step under
  // 14 V.S.A. §108 with NO statutory form text (left empty with a TODO, never invented).
  const dc = getPack('us-dc')
  assert.equal(dc.selfProvingAffidavit.type, 'none')
  assert.equal(dc.selfProvingAffidavit.statutoryText, null)
  assert.deepEqual(dc.selfProvingAffidavit.cites.map((c) => c.cite), ['D.C. Code §18-908'])
  const vt = getPack('us-vt')
  assert.equal(vt.selfProvingAffidavit.type, 'one-step')
  assert.equal(vt.selfProvingAffidavit.statutoryText, null)
  assert.equal(vt.selfProvingAffidavit.juratText, null)
  assert.deepEqual(vt.selfProvingAffidavit.cites.map((c) => c.cite), ['14 V.S.A. §108'])
  // Exactly one statutoryText open item for VT: the specific §108 item replaces the generic one (QA round 3).
  const vtText = vt.todos.filter((t) => t.startsWith('selfProvingAffidavit.statutoryText:'))
  assert.equal(vtText.length, 1)
  assert.ok(vtText[0].startsWith('selfProvingAffidavit.statutoryText: 14 V.S.A. § 108 lists the elements'))
  assert.deepEqual(Object.values(packs).filter((p) => p.selfProvingAffidavit.statutoryText).map((p) => p.code), ['VA'])
  // Approved batch packs whose statutory SPA form text is not in the batch keep it empty and say so.
  for (const c of ['TX', 'FL', 'NY', 'PA', 'GA', 'NC', 'MI', 'AZ', 'WA', 'MA', 'TN', 'IN', 'MO', 'WI', 'CO', 'MN', 'ME', 'MT', 'RI', 'DE', 'SD', 'ND', 'AK', 'WY']) {
    const p = getPack(`us-${c.toLowerCase()}`)
    assert.equal(p.selfProvingAffidavit.statutoryText, null, c)
    assert.ok(p.todos.includes('selfProvingAffidavit.statutoryText: statutory form text not loaded'), c)
  }
})

// ---------------------------------------------------------------- batch-01 / batch-02 fold-in
await check('Batch loader: batch-01..05 generated modules in sync; _flat, holographic and review fields dropped; 11 + 10 + 10 + 10 + 10 states filled', () => {
  const holoCsv = readFileSync(CSV_PATH, 'utf8')
  const built = buildBatch(readFileSync(BATCH_PATH, 'utf8'), holoCsv)
  assert.equal(readFileSync(BATCH_OUT_PATH, 'utf8'), renderBatchModule(built), 'run node scripts/import-batch.mjs')
  assert.deepEqual(BATCHES.map((b) => b.label), ['batch-01', 'batch-02', 'batch-03', 'batch-04', 'batch-05'])
  for (const b of BATCHES) assert.equal(readFileSync(b.out, 'utf8'), generateBatch(b, holoCsv), `${b.label} stale: run node scripts/import-batch.mjs`)
  assert.deepEqual(Object.keys(BATCH_01).sort(), APPROVED_11)
  assert.deepEqual(Object.keys(BATCH_02).sort(), BATCH2_10)
  assert.deepEqual(Object.keys(BATCH_03).sort(), BATCH3_10)
  assert.deepEqual(Object.keys(BATCH_04).sort(), BATCH4_10)
  assert.deepEqual(Object.keys(BATCH_05).sort(), BATCH5_10)
  for (const [label, data] of [['batch-01', BATCH_01], ['batch-02', BATCH_02], ['batch-03', BATCH_03], ['batch-04', BATCH_04], ['batch-05', BATCH_05]]) {
    for (const [code, rec] of Object.entries(data)) {
      for (const k of ['_flat', 'holographic', 'verified', 'lastReviewed', 'reviewedBy']) assert.ok(!(k in rec), `${code} kept ${k}`)
      assert.ok(rec.todos.every((t) => t.startsWith(`Researchy ${label}: `)), code)
    }
  }
  assert.deepEqual(BATCH_02_NORMALIZATIONS, [])
  assert.deepEqual(BATCH_03_NORMALIZATIONS, [], 'matches Researchy dry run: 0 normalizations')
  assert.deepEqual(BATCH_04_NORMALIZATIONS, [], 'matches Researchy dry run: clean')
  assert.deepEqual(BATCH_05_NORMALIZATIONS, [], 'batch-05: clean')
  // Batch-05 JSON carries verified/lastReviewed/reviewedBy; the loader drops them (review comes from review.ts).
  const raw5 = JSON.parse(readFileSync(BATCHES[4].json, 'utf8'))
  assert.ok(raw5.some((r) => 'verified' in r), 'batch-05 source really has review fields')
  assert.deepEqual(BATCH_01_NORMALIZATIONS, [
    'CA scopeNotes.reasons: re-joined "community property (will disposes only of testator\'s half" + "quasi-community property)"',
  ])
  assert.ok(getPack('us-ca').scopeNotes.reasons.includes("community property (will disposes only of testator's half, quasi-community property)"))
})

await check('Holographic data for batch-01..05 states still comes from holographicFor() (holographic CSV); no batch conflicts', () => {
  assert.deepEqual(BATCH_01_HOLOGRAPHIC_CONFLICTS, [])
  assert.deepEqual(BATCH_02_HOLOGRAPHIC_CONFLICTS, [])
  assert.deepEqual(BATCH_03_HOLOGRAPHIC_CONFLICTS, [], 'matches Researchy dry run: 0 conflicts')
  assert.deepEqual(BATCH_04_HOLOGRAPHIC_CONFLICTS, [], 'matches Researchy dry run: 0 conflicts')
  assert.deepEqual(BATCH_05_HOLOGRAPHIC_CONFLICTS, [], 'batch-05: 0 conflicts')
  for (const code of APPROVED_51) {
    assert.deepEqual(getPack(`us-${code.toLowerCase()}`).holographic, holographicFor(code), code)
  }
  // The loader really compares: a conflicting flat status is logged, not applied.
  const raw = JSON.parse(readFileSync(BATCH_PATH, 'utf8'))
  raw.find((r) => r.code === 'OH')._flat.holographic_status = 'valid — fake'
  raw.find((r) => r.code === 'TX').holographic = { status: 'not-valid' }
  const conflicts = buildBatch(JSON.stringify(raw), readFileSync(CSV_PATH, 'utf8')).conflicts
  assert.equal(conflicts.length, 2)
  assert.ok(conflicts.some((c) => c.startsWith('OH:') && c.includes('holographicFor() kept')))
  assert.ok(conflicts.some((c) => c.startsWith('TX:') && c.includes('ignored')))
  // Batch-02 JSON has no _flat: the loader compares the batch CSV's holographic_status instead.
  const b2 = BATCHES[1]
  const csv2 = readFileSync(b2.csv, 'utf8')
  const real = "valid — signature + material provisions in testator's handwriting (§14-2503)"
  assert.ok(csv2.includes(real))
  const faked = csv2.replace(real, 'not valid — fake')
  const c2 = buildBatch(readFileSync(b2.json, 'utf8'), readFileSync(CSV_PATH, 'utf8'), { label: 'batch-02', flatCsvText: faked }).conflicts
  assert.equal(c2.length, 1)
  assert.ok(c2[0].startsWith('AZ:') && c2[0].includes('holographicFor() kept'))
  assert.equal(getPack('us-az').holographic.status, 'valid')
})

await check('CA and IL: selfProvingAffidavit type none (with cites) and oathRequired false; IN oath false (IC 29-1-5-3(b)(2)); NV oath false (NRS 133.040), TODO closed', () => {
  const ca = getPack('us-ca')
  const il = getPack('us-il')
  for (const p of [ca, il]) {
    assert.equal(p.selfProvingAffidavit.type, 'none', p.code)
    assert.equal(p.attestation.oathRequired, false, p.code)
    assert.equal(p.attestation.oathWording, null, p.code)
    const html = renderWillHtml(opts({ packId: p.id, includeSelfProvingAffidavit: true }))
    assert.ok(!html.includes('<h2 class="closing">Self-Proving Affidavit</h2>'), p.code)
    assert.ok(!html.includes('OATH WORDING REQUIRED'), p.code)
    assert.ok(!ids(evaluateJurisdiction(opts({ packId: p.id }))).includes('attestation-oath-todo'), p.code)
  }
  assert.ok(ca.selfProvingAffidavit.cites.some((c) => c.cite === 'Cal. Prob. Code § 8220'))
  assert.ok(il.selfProvingAffidavit.cites.some((c) => c.cite.startsWith('755 ILCS 5/6-4(b)')))
  assert.ok(renderWillHtml(opts({ packId: 'us-ca', includeSelfProvingAffidavit: true })).includes('see Cal. Prob. Code § 8220'))
  assert.deepEqual(Object.values(packs).filter((p) => p.selfProvingAffidavit.type === 'none').map((p) => p.code).sort(), ['CA', 'DC', 'IL', 'MD', 'OH'])
  const nv = getPack('us-nv')
  assert.equal(nv.attestation.oathRequired, false)
  assert.ok(nv.attestation.cites.some((c) => c.cite === 'NRS 133.040'))
  assert.ok(!nv.todos.some((t) => t.startsWith('attestation.oathRequired: recheck')), 'NV oath TODO closed')
  assert.ok(!ids(evaluateJurisdiction(opts({ packId: 'us-nv' }))).includes('attestation-oath-todo'))
  assert.ok(!renderWillHtml(opts({ packId: 'us-nv' })).includes('OATH WORDING REQUIRED'))
  const ind = getPack('us-in')
  assert.equal(ind.attestation.oathRequired, false)
  assert.ok(!ind.todos.some((t) => t.startsWith('attestation.oathRequired')))
  assert.ok(ind.attestation.notes.some((n) => n.includes('IC 29-1-5-3(b)(2)')))
  assert.deepEqual(Object.values(packs).filter((p) => p.attestation.oathRequired === true).map((p) => p.code), [], 'no pack has a sourced oath requirement')
})

await check('FL community property = elective (Community Property Trust Act, Fla. Stat. §736.1502)', () => {
  const fl = getPack('us-fl')
  assert.equal(fl.communityProperty.regime, 'elective-community')
  assert.ok(fl.communityProperty.cites.some((c) => c.cite.includes('736.1502')))
})

await check('Statutory will forms: CA (Prob. Code §6240), ME (18-C M.R.S. §2-517), MI (MCL 700.2519) and WI (§853.55) present with cites; every other state false', () => {
  assert.equal(getPack('us-wi').statutoryWillForm.exists, true)
  assert.ok(getPack('us-wi').statutoryWillForm.cite.cite.startsWith('Wis. Stat. § 853.55'))
  assert.deepEqual(Object.values(packs).filter((p) => p.statutoryWillForm.exists === true).map((p) => p.code).sort(), ['CA', 'ME', 'MI', 'WI'])
  assert.equal(getPack('us-me').statutoryWillForm.cite.cite, '18-C M.R.S. §2-517')
  assert.deepEqual(getPack('us-ca').statutoryWillForm.exists, true)
  assert.equal(getPack('us-ca').statutoryWillForm.cite.cite, 'Cal. Prob. Code § 6240')
  assert.deepEqual(getPack('us-mi').statutoryWillForm.exists, true)
  assert.equal(getPack('us-mi').statutoryWillForm.cite.cite, 'MCL 700.2519')
  for (const c of APPROVED_51.filter((x) => !['CA', 'ME', 'MI', 'WI'].includes(x))) {
    const f = getPack(`us-${c.toLowerCase()}`).statutoryWillForm
    assert.equal(f.exists, false, c)
    assert.equal(f.cite, null, c)
  }
  assert.deepEqual(Object.values(packs).filter((p) => p.statutoryWillForm.exists === null).map((p) => p.code), [], 'no pack left unloaded')
})

await check('VA render: COUNTY/CITY caption, jurat with the exact § 64.2-452 date wording ("A.D."; follow-up 4b), no "20__", (SEAL) slot, no &nbsp; leak, interested witness keeps gift', () => {
  const html = renderWillHtml(opts({ packId: 'us-va', includeSelfProvingAffidavit: true, interestedWitnessWarning: true }))
  const spa = html.slice(html.indexOf('<h2 class="closing">Self-Proving Affidavit</h2>'))
  // § 64.2-452 caption blank is 21 underscores (leftovers item 2); the next character must close the paragraph.
  assert.ok(spa.includes(`<strong>STATE OF VIRGINIA</strong><br/>\nCOUNTY/CITY OF ${'_'.repeat(21)}</p>`))
  assert.ok(!spa.includes('CITY/COUNTY OF'))
  // § 64.2-452 (law.lis.virginia.gov, read 2026-10-08): "witnesses, this __________ day of _______________, A.D., __________."
  assert.ok(spa.includes('witnesses, this __________ day of _______________, A.D., __________.</p>'))
  assert.equal((spa.slice(0, spa.indexOf('</article>')).match(/A\.D\./g) ?? []).length, 1, 'A.D. only in the jurat')
  assert.ok(!spa.includes('witnesses, this ______ day of ____________________, ____________.'), 'old A.D.-less jurat gone')
  assert.ok(!spa.includes('20____'))
  // Officer block: § 64.2-452 lines verbatim (polish item 1), then the § 47.1-16(C) notary lines.
  assert.ok(spa.includes('<div class="sig-line"><p class="muted">SIGNED ________________________________________</p>\n<p class="muted">________________________________________</p>\n<p class="muted">(OFFICIAL CAPACITY OF OFFICER)</p>\n<p class="muted">My commission expires: ____________________</p>\n<p class="muted">(SEAL)</p></div>'))
  assert.ok(!spa.includes('Notary Public / Officer | Official capacity'), 'non-statutory officer label gone')
  assert.ok(!html.includes('&amp;nbsp;') && !html.includes('&nbsp;|&nbsp;'))
  assert.ok(html.includes('does NOT lose their gift'))
  assert.ok(html.includes('Va. Code § 64.2-405'))
})

await check('VA pack fixes: remote witnessing not-allowed (§64.2-403(C)), separate property, no statutory form, route reasons, no-contest copy (flag closed by the owner), step 5', () => {
  const va = getPack('us-va')
  assert.equal(va.remoteWitnessing.status, 'not-allowed')
  assert.ok(va.remoteWitnessing.cites.some((c) => c.cite === 'Va. Code § 64.2-403(C)'))
  assert.equal(va.communityProperty.regime, 'separate')
  assert.deepEqual(va.statutoryWillForm, { exists: false, cite: null })
  for (const cite of ['§ 64.2-302', '§ 64.2-422', '§§ 64.2-419, 64.2-420', '§ 64.2-404']) {
    assert.ok(va.scopeNotes.reasons.some((r) => r.includes(cite)), cite)
  }
  const topics = evaluateJurisdiction(opts({ packId: 'us-va' })).find((i) => i.id === 'scope-topics')
  assert.equal(topics.level, 'warn')
  assert.ok(topics.message.includes('§ 64.2-302'))
  assert.ok(va.explanations.contest.includes('no-contest'), 'no-contest copy kept, not deleted')
  // The owner confirmed the case-law wording 2026-10-08 (polish item 0): the flag is closed, not kept.
  assert.ok(!va.todos.some((t) => t.startsWith('FLAG FOR OWNER')), 'no-contest flag closed by the owner')
  const step5 = va.signingGuideSteps[5]
  assert.ok(step5.includes('not needed for the will to be valid') && step5.includes('§ 64.2-452 self-proving statement'))
})

await check('Every Researchy unverified item (batch-01..05 .md lists + JSON todos) is in that pack’s todos and in the rendered approval notice', () => {
  for (const code of APPROVED_51) {
    const p = getPack(`us-${code.toLowerCase()}`)
    const html = renderWillHtml(opts({ packId: p.id }))
    const { label, data, unverified } = batchOf(code)
    const expected = [
      ...(data[code].todos ?? []),
      ...(unverified[code] ?? []).map((t) => `Researchy ${label} unverified list: ${t}`),
    ]
    // NH is the only state Researchy reported with no open items (batch-04: "none"); it still has the
    // statutory-text TODO, so its approval notice is not empty.
    assert.ok(expected.length > 0 || (code === 'NH' && p.todos.length > 0), code)
    for (const t of expected) {
      assert.ok(p.todos.includes(t), `${code} todos missing: ${t}`)
      // Rendered through todoDisplayText (QA round 2 note 1: no literal "null"); the data stays verbatim.
      assert.ok(html.includes(statePackStatusHtml(p)) && statePackStatusHtml(p).includes(escHtml(todoDisplayText(t))), `${code} notice missing: ${t}`)
    }
  }
  // Every numbered item of each .md list is assigned to at least one pack.
  for (const [b, list, n] of [[BATCHES[0], BATCH_01_UNVERIFIED, 10], [BATCHES[1], BATCH_02_UNVERIFIED, 12]]) {
    const md = readFileSync(b.md, 'utf8')
    const listed = [...md.slice(md.indexOf('## Unverified / gaps (exact)')).matchAll(/^(\d+)\. /gm)].map((x) => Number(x[1]))
    assert.deepEqual(listed, Array.from({ length: n }, (_, i) => i + 1), b.label)
    const all = Object.values(list).flat().join('\n')
    for (const i of listed) assert.ok(all.includes(`item ${i}`), `${b.label} item ${i} not assigned`)
  }
  for (const c of BATCH2_10) assert.ok(BATCH_02_UNVERIFIED[c].some((t) => t.startsWith('item 12')), c)
  // Batch-03 lists one bullet per state (not numbered): each bullet is transcribed verbatim.
  const md3 = readFileSync(BATCHES[2].md, 'utf8')
  const sec3 = md3.slice(md3.indexOf('## Unverified / gaps (exact)'), md3.indexOf('## Sources'))
  const bullets = Object.fromEntries([...sec3.matchAll(/^- \*\*(\w\w):\*\* (.+)$/gm)].map((x) => [x[1], [x[2]]]))
  assert.deepEqual(Object.keys(bullets).sort(), BATCH3_10)
  assert.deepEqual(BATCH_03_UNVERIFIED, bullets)
  // Batch-04: same format; NH's bullet is "none. ..." and is deliberately not an open item.
  const md4 = readFileSync(BATCHES[3].md, 'utf8')
  const sec4 = md4.slice(md4.indexOf('## Unverified / gaps (exact)'), md4.indexOf('## Sources'))
  const b4 = Object.fromEntries([...sec4.matchAll(/^- \*\*(\w\w):\*\* (.+)$/gm)].map((x) => [x[1], [x[2]]]))
  assert.deepEqual(Object.keys(b4).sort(), BATCH4_10)
  assert.ok(b4.NH[0].startsWith('none.'))
  const { NH: _nh, ...b4open } = b4
  assert.deepEqual(BATCH_04_UNVERIFIED, b4open)
  assert.ok(!getPack('us-nh').todos.some((t) => t.includes('unverified list: none')))
  // Batch-05: same bullet format; all 10 bullets have content and are transcribed verbatim.
  const md5 = readFileSync(BATCHES[4].md, 'utf8')
  const sec5 = md5.slice(md5.indexOf('## Unverified / gaps (exact)'), md5.indexOf('## Sources'))
  const b5 = Object.fromEntries([...sec5.matchAll(/^- \*\*(\w\w):\*\* (.+)$/gm)].map((x) => [x[1], [x[2]]]))
  assert.deepEqual(Object.keys(b5).sort(), BATCH5_10)
  assert.deepEqual(BATCH_05_UNVERIFIED, b5)
})

await check('Pack with open todos renders "N open research items" + list, with no attorney-review wording (doc, guide, notices, Wizard) — all 51', () => {
  for (const code of APPROVED_51) {
    const p = getPack(`us-${code.toLowerCase()}`)
    const o = opts({ packId: p.id })
    const notice = `${p.todos.length} open research item${p.todos.length === 1 ? '' : 's'}.`
    assert.equal(openItemsNoticeText(p), notice)
    const status = statePackStatusHtml(p)
    assert.ok(status.includes(`data-open-todos="${p.todos.length}"`), code)
    assert.ok(status.includes(notice), code)
    assert.equal((status.match(/<li>/g) || []).length, p.todos.length, code)
    assert.ok(!/attorney|unverified/i.test(status.replace(/<ol[\s\S]*<\/ol>/, '')), code)
    const html = renderWillHtml(o)
    assert.ok(html.includes(notice) && html.includes('class="state-pack-status open-items"'), code)
    assert.ok(!html.includes('DRAFT STATE PACK'), code)
    assert.ok(renderSigningGuideHtml(o).includes(notice), code)
    const n = evaluateJurisdiction(o).find((i) => i.id === 'open-todos')
    assert.ok(n && n.level === 'warn' && n.message.includes(notice), code)
    assert.ok(!ids(evaluateJurisdiction(o)).includes('draft-state-pack'), code)
  }
  // A pack with no open items (synthetic) renders no status block.
  const clean = { ...structuredClone(getPack('us-va')), todos: [] }
  assert.equal(statePackStatusHtml(clean), '')
  const src = readFileSync(new URL('../src/components/Wizard.tsx', import.meta.url), 'utf8')
  assert.ok(src.includes('openItemsNoticeText(pack)') && src.includes('pack.todos.map((t) =>') && src.includes('{todoTextFor(pack.code, t, options.uiMode)}'))
  assert.ok(src.includes('data-open-todos={pack.todos.length}'))
})

await check('Header has no review badge (PackStatusBadge removed); Wizard open-items list is pack.todos in order (all 51)', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
  assert.ok(!app.includes('PackStatusBadge'), 'App header has no review badge')
  assert.ok(!/attorney[ ]review|legal advice|attorney[-]reviewed/i.test(app))
  for (const code of APPROVED_51) {
    const p = getPack(`us-${code.toLowerCase()}`)
    const wiz = renderToStaticMarkup(createElement(Wizard, { options: opts({ packId: p.id }), onChange: () => {} }))
    const wizItems = [...wiz.slice(wiz.indexOf('<ol class="open-todos">')).matchAll(/<li>(.*?)<\/li>/g)].map((x) => x[1]).slice(0, p.todos.length)
    assert.deepEqual(wizItems, p.todos.map((t) => escReact(todoDisplayText(t))), `${code}: Wizard list is pack.todos in order`)
    assert.ok(!/attorney[-]reviewed|attorney[-]approved|still[ ]unverified/i.test(wiz), code)
  }
})

await check('IN: self-proving clause has NO notary — own no-officer form (text TODO), never the notarized core model', () => {
  const ind = getPack('us-in')
  assert.equal(ind.selfProvingAffidavit.officerRequired, false)
  assert.equal(ind.selfProvingAffidavit.statutoryText, null, 'batch-02 has only the opening words; no text invented')
  assert.ok(ind.selfProvingAffidavit.cites.some((c) => c.cite.startsWith('Ind. Code § 29-1-5-3.1')))
  const o = opts({ packId: 'us-in', includeSelfProvingAffidavit: true, testatorFullName: 'Pat Doe' })
  const html = renderWillHtml(o)
  assert.ok(html.includes('<h2 class="closing">Self-Proving Clause</h2>'))
  const spa = html.slice(html.indexOf('<h2 class="closing">Self-Proving Clause</h2>'), html.indexOf('</article>'))
  assert.ok(spa.includes('data-spa="no-officer"') && spa.includes('NO notary or officer'))
  assert.ok(spa.includes('data-todo="selfProvingAffidavit.statutoryText"') && spa.includes('Ind. Code § 29-1-5-3.1'))
  assert.ok(!html.includes('data-spa="core-model"'))
  const scrubbed = spa.replace('NO notary or officer', '').replace('No notary or officer signs this clause', '')
  assert.ok(!/Notary|Official capacity|Subscribed, sworn|officer authorized/i.test(scrubbed))
  assert.equal((spa.match(/<p class="muted">Witness<\/p>/g) || []).length, 2)
  assert.ok(spa.includes('<p class="muted">Testator</p>'))
  assert.equal(levelOf(evaluateJurisdiction(o), 'spa-state-form-todo'), 'warn')
  assert.ok(!ids(evaluateJurisdiction(o)).includes('spa-model-form'))
  assert.ok(renderSigningGuideHtml(o).includes('included (no notary or officer)'))
})

await check('AZ interested-witness rule: beneficiary or beneficiary’s relative can’t witness unless the will is self-proved (A.R.S. §14-2505(B))', () => {
  const az = getPack('us-az')
  assert.ok(az.witnesses.interestedWitnessRule.includes("beneficiary's relative") && az.witnesses.interestedWitnessRule.includes('unless the will is self-proved'))
  assert.ok(az.witnesses.interestedWitnessCites.some((c) => c.cite === 'A.R.S. § 14-2505(B)'))
  assert.ok(renderWillHtml(opts({ packId: 'us-az', interestedWitnessWarning: true })).includes('A.R.S. § 14-2505(B)'))
  assert.ok(az.scopeNotes.reasons.some((r) => r.includes('14-2505(B)')))
})

await check('witness-affidavit SPA type: WA, TN, NY (batch 2), OR, CT, LA, NV (batch 3), AR, MS, WV (batch 4), RI (batch 5); witnesses-only placeholder renders, no testator acknowledgment', () => {
  assert.deepEqual(Object.values(packs).filter((p) => p.selfProvingAffidavit.type === 'witness-affidavit').map((p) => p.code).sort(), ['AR', 'CT', 'LA', 'MS', 'NV', 'NY', 'OR', 'RI', 'TN', 'WA', 'WV'])
  assert.ok(getPack('us-ri').selfProvingAffidavit.cites.some((x) => x.cite.includes('33-7-26')))
  assert.equal(getPack('us-ri').selfProvingAffidavit.officerRequired, true)
  for (const c of ['us-wa', 'us-tn', 'us-ny', 'us-or', 'us-ct', 'us-la', 'us-ar', 'us-wv', 'us-ri']) {
    const o = opts({ packId: c, includeSelfProvingAffidavit: true })
    const html = renderWillHtml(o)
    assert.ok(html.includes('<h2 class="closing">Self-Proving Affidavit of Attesting Witnesses</h2>'), c)
    assert.ok(html.includes('data-spa="witness-affidavit"'), c)
    assert.ok(html.includes('there is no testator acknowledgment'), c)
    assert.ok(!html.includes('data-spa="core-model"'), c)
    const spa = html.slice(html.indexOf('Self-Proving Affidavit of Attesting Witnesses'), html.indexOf('</article>'))
    assert.ok(!spa.includes('<p class="muted">Testator</p>'), `${c}: no testator signature on a witness-only affidavit`)
    assert.ok(spa.includes('Officer authorized to administer oaths'), c)
    assert.equal(levelOf(evaluateJurisdiction(o), 'spa-state-form-todo'), 'warn', c)
    assert.ok(renderSigningGuideHtml(o).includes('witnesses only; no testator acknowledgment'), c)
  }
  assert.ok(getPack('us-wa').selfProvingAffidavit.cites.some((x) => x.cite === 'RCW 11.20.020(2)'))
  assert.ok(getPack('us-tn').selfProvingAffidavit.cites.some((x) => x.cite.includes('32-2-110')))
  assert.ok(getPack('us-ny').selfProvingAffidavit.cites.some((x) => x.cite === 'N.Y. SCPA § 1406'))
  assert.ok(runDetector('Last Will. Residue to Pat. Executor Alex.', 'us-wa').some((f) => f.id === 'spa-missing'))
})

await check('Remote witnessing / e-will values from batch-02 + Head corrections (WA, AZ, CO, MO, MD, WI, IN, MA, TN, MN)', () => {
  const r = (c) => getPack(`us-${c}`).remoteWitnessing
  const e = (c) => getPack(`us-${c}`).electronicWills
  assert.equal(r('wa').status, 'allowed')
  assert.ok(r('wa').note.includes('Applies to all wills'))
  assert.equal(e('wa').status, 'recognized')
  assert.ok(e('wa').cites.some((x) => x.cite.startsWith('RCW 11.12.400')) && e('wa').note.includes('2022-01-01'))
  assert.ok(!e('wa').note.includes('UEEPDA'))
  for (const c of ['az', 'co', 'mo', 'md', 'wi', 'in']) assert.equal(r(c).status, 'allowed-with-conditions', c)
  for (const c of ['az', 'co', 'mo', 'md', 'in']) assert.equal(e(c).status, 'recognized', c)
  for (const c of ['ma', 'tn', 'mn']) assert.equal(r(c).status, 'not-allowed', c)
  assert.ok(r('az').note.includes('Electronic wills only'))
  assert.ok(r('az').cites.some((x) => x.cite === 'A.R.S. §§ 14-2518 to 14-2523'))
  assert.ok(e('az').cites.some((x) => x.cite === 'A.R.S. §§ 14-2518 to 14-2523'))
  assert.ok(e('co').cites.some((x) => x.cite === 'C.R.S. §§ 15-11-1301 to 15-11-1311'))
  assert.equal(getPack('us-co').witnesses.count, 2)
  assert.ok(getPack('us-co').witnesses.notes.some((n) => n.includes('notary') && n.includes('15-11-502(1)(c)(II)')))
  assert.ok(r('wi').note.includes('physically in Wisconsin') && r('wi').note.includes('supervising Wisconsin attorney'))
  assert.ok(r('ma').cites.some((x) => x.cite.includes('c. 222 § 28(c)')))
  const af = r('md').acknowledgmentForm
  // Leftovers item 6: the § 4-102(c)(5)(iii) text is loaded from the official page (asserted verbatim in "Leftovers 6").
  assert.ok(af && af.label.includes('§ 4-102(c)(5)(iii)') && typeof af.text === 'string')
  assert.ok(af.cites.some((x) => x.cite === 'Md. Code, Est. & Trusts § 4-102(c)(5)(iii)'))
  assert.ok(!getPack('us-md').todos.some((t) => t.startsWith('remoteWitnessing.acknowledgmentForm.text')))
  assert.ok(renderSigningGuideHtml(opts({ packId: 'us-md' })).includes('Remote / electronic execution only'))
  assert.deepEqual(Object.values(packs).filter((p) => p.remoteWitnessing.acknowledgmentForm).map((p) => p.code), ['MD'])
  assert.ok(getPack('us-mn').scopeNotes.reasons.some((x) => x.includes('524.2-503') && x.includes('2020-03-13')))
})

await check("officerRequired 'either' (NV NRS 133.050(2)/(3), OK 84 O.S. §55(5)(a)/(b)): both options shown, officer line marked Option A only, never the core model form", () => {
  assert.deepEqual(Object.values(packs).filter((p) => p.selfProvingAffidavit.officerRequired === 'either').map((p) => p.code).sort(), ['NV', 'OK'])
  for (const [c, type, witnessOnly, cites] of [['us-nv', 'witness-affidavit', true, 'NRS 133.050'], ['us-ok', 'two-step', false, '84 O.S. §55(5)']]) {
    const p = getPack(c)
    assert.equal(p.selfProvingAffidavit.type, type, c)
    assert.equal(p.selfProvingAffidavit.statutoryText, null, `${c}: statutory text not loaded (the owner to choose)`)
    const o = opts({ packId: c, includeSelfProvingAffidavit: true })
    const html = renderWillHtml(o)
    const h2 = witnessOnly ? 'Self-Proving Affidavit or Declaration of Attesting Witnesses' : 'Self-Proving Affidavit or Declaration'
    assert.ok(html.includes(`<h2 class="closing">${h2}</h2>`), c)
    const spa = html.slice(html.indexOf(`<h2 class="closing">${h2}</h2>`), html.indexOf('</article>'))
    assert.ok(spa.includes('data-spa="either"') && spa.includes('data-spa-options="2"'), c)
    assert.ok(spa.includes('Option A — sworn before an officer') && spa.includes('Option B — declaration, no officer'), c)
    assert.ok(spa.includes('declaration under penalty of perjury'), c)
    assert.ok(spa.includes('Option A only; leave blank for the Option B declaration'), c)
    assert.ok(spa.includes(cites), c)
    assert.ok(spa.includes('data-todo="selfProvingAffidavit.statutoryText"'), c)
    assert.equal(spa.includes('<p class="muted">Testator</p>'), !witnessOnly, `${c}: testator line only on the testator+witness form`)
    assert.equal((spa.match(/<p class="muted">Witness<\/p>/g) || []).length, 2, c)
    assert.ok(!html.includes('data-spa="core-model"'), c)
    const n = evaluateJurisdiction(o).find((i) => i.id === 'spa-state-form-todo')
    assert.ok(n && n.level === 'warn' && n.message.includes('declaration under penalty of perjury'), c)
    assert.ok(renderSigningGuideHtml(o).includes('choose ONE: sworn before an officer, or a declaration under penalty of perjury with no officer'), c)
  }
  // Validator accepts 'either' only with an affidavit type, and still rejects other values.
  const nv = structuredClone(getPack('us-nv'))
  assert.deepEqual(validateStatePack(nv), [])
  assert.ok(validateStatePack({ ...nv, selfProvingAffidavit: { ...nv.selfProvingAffidavit, type: 'none' } }).some((e) => /'either' needs an affidavit type/.test(e)))
  assert.ok(validateStatePack({ ...nv, selfProvingAffidavit: { ...nv.selfProvingAffidavit, officerRequired: 'maybe' } }).some((e) => /officerRequired must be/.test(e)))
})

await check('Batch-03 Head fixes: KY e-wills 2026-07-15 + elective CP (KRS 386.620); OK e-will §905; LA art. 1576 (Acts 2025 No. 30), art. 2887, forced heirship, always route', () => {
  const ky = getPack('us-ky')
  assert.equal(ky.electronicWills.status, 'recognized')
  assert.ok(ky.electronicWills.note.includes('effective 2026-07-15'))
  assert.ok(ky.electronicWills.note.includes('only §§124-125 delayed to 2028-01-01'))
  assert.ok(!/parts are effective 2028|LRC summary/.test(ky.electronicWills.note), 'old 2028 memo note replaced')
  assert.equal(ky.communityProperty.regime, 'elective-community')
  assert.ok(ky.communityProperty.cites.some((c) => c.cite.startsWith('KRS 386.620')))
  assert.deepEqual(Object.values(packs).filter((p) => p.communityProperty.regime === 'elective-community').map((p) => p.code).sort(), ['AK', 'FL', 'KY', 'SD', 'TN'])
  const ok = getPack('us-ok')
  assert.ok(ok.electronicWills.cites.some((c) => c.cite === '84 O.S. §905'))
  assert.ok(ok.electronicWills.note.includes('§§901-910'))
  assert.ok(!ok.electronicWills.note.includes('NLRG'), 'secondary memo note replaced')
  const la = getPack('us-la')
  assert.equal(la.scopeNotes.always, true)
  assert.ok(la.execution.cite.cite === 'La. C.C. art. 1576 (as amended by Acts 2025, No. 30)')
  assert.equal(la.execution.notaryRequired, true)
  assert.ok(la.selfProvingAffidavit.cites.some((c) => c.cite.startsWith('La. C.C.P. art. 2887')))
  assert.equal(la.selfProvingAffidavit.officerRequired, true)
  assert.ok(la.scopeNotes.reasons.some((r) => r.startsWith('Forced heirship') && r.includes('art. 1493') && r.includes('art. 1495')))
  assert.equal(la.communityProperty.regime, 'community')
  assert.equal(levelOf(evaluateJurisdiction(opts({ packId: 'us-la' })), 'scope-state'), 'warn')
  assert.ok(evaluateJurisdiction(opts({ packId: 'us-la' })).find((i) => i.id === 'scope-state').message.includes('Forced heirship'))
  const nv = getPack('us-nv')
  assert.equal(nv.communityProperty.regime, 'community')
  assert.ok(nv.electronicWills.cites.some((c) => c.cite === 'NRS 133.085'))
  // Harmless-error route topics recorded (same issue as VA § 64.2-404).
  for (const [c, cite] of [['us-nj', '3B:3-3'], ['us-or', '112.238'], ['us-ut', '75-2-503']]) {
    assert.ok(getPack(c).scopeNotes.reasons.some((r) => r.startsWith('Harmless error') && r.includes(cite)), c)
  }
})

await check('Batch-04 Head fixes: ID e-will official cites (no §15-2-1106) + U.S.-located remote witnesses; NM community + quasi-community, no harmless error; HI §560:2-503 pack-level; MS officerRequired unknown + TODO; WV affidavit not usable in a contest', () => {
  const id = getPack('us-id')
  assert.equal(id.electronicWills.status, 'recognized')
  assert.ok(id.electronicWills.cites[0].cite.startsWith('Idaho Code §§ 15-2-1101 to 15-2-1111'))
  assert.ok(id.electronicWills.note.includes('2023 Sess. Laws ch. 104') && id.electronicWills.note.includes('2020-01-01'))
  assert.ok(!id.electronicWills.note.includes('NLRG'), 'secondary memo note replaced')
  assert.ok(!id.electronicWills.cites.some((c) => c.cite.includes('15-2-1106')), 'no §15-2-1106 cite')
  assert.equal(id.remoteWitnessing.status, 'allowed-with-conditions')
  assert.ok(id.remoteWitnessing.note.startsWith('Electronic wills only') && id.remoteWitnessing.note.includes('located in a U.S. state'))
  assert.ok(id.todos.some((t) => t.startsWith('remoteWitnessing.note: Head (2026-10-08)')), 'resident-vs-located wording flagged')
  assert.equal(id.communityProperty.regime, 'community')
  const nm = getPack('us-nm')
  assert.equal(nm.communityProperty.regime, 'community')
  assert.ok(nm.communityProperty.note.includes('quasi-community') && nm.communityProperty.cites.some((c) => c.cite.includes('40-3-8')))
  assert.ok(nm.scopeNotes.reasons.some((r) => r.includes('No harmless-error rule') && r.includes('45-2-503')))
  assert.ok(!nm.scopeNotes.reasons.some((r) => r.startsWith('Harmless error:')))
  const hi = getPack('us-hi')
  assert.deepEqual(hi.holographic, holographicFor('HI'), 'holographic still only from holographicFor()')
  assert.ok(hi.sources.some((c) => c.cite.startsWith('HRS § 560:2-503')))
  assert.ok(hi.scopeNotes.reasons.some((r) => r.startsWith('Harmless error') && r.includes('560:2-503')))
  const hiHolo = evaluateJurisdiction(holo('us-hi', { holographicDated: true })).find((i) => i.id === 'scope-topics')
  assert.ok(hiHolo.message.includes('560:2-503'), 'harmless error shown on the HI holographic path')
  const ms = getPack('us-ms')
  assert.equal(ms.selfProvingAffidavit.officerRequired, null, 'MS officerRequired stays unknown even though approved')
  assert.ok(ms.todos.some((t) => t.startsWith('selfProvingAffidavit.officerRequired: unknown') && t.includes('91-7-7') && t.includes('91-7-9')))
  const msHtml = renderWillHtml(opts({ packId: 'us-ms', includeSelfProvingAffidavit: true }))
  assert.ok(msHtml.includes('data-todo="selfProvingAffidavit.officerRequired"') && msHtml.includes('requirement unresolved'))
  assert.ok(!msHtml.includes('swear, before an officer authorized to administer oaths'), 'no guessed officer for MS')
  assert.ok(!renderWillHtml(opts({ packId: 'us-wa', includeSelfProvingAffidavit: true })).includes('data-todo="selfProvingAffidavit.officerRequired"'), 'WA render unchanged')
  const wv = getPack('us-wv')
  assert.ok(wv.selfProvingAffidavit.formLabel.includes('cannot be used if the will is contested'))
  assert.ok(renderWillHtml(opts({ packId: 'us-wv', includeSelfProvingAffidavit: true })).includes('cannot be used if the will is contested'))
  assert.ok(wv.scopeNotes.reasons.some((r) => r.includes('41-5-15')))
})

await check('Batch-05 Head fixes: ND notary alternative (like CO); VT one-step §108 (no form); ME statutory will; WY out-of-state rule §2-6-116; CP statute cites (LA NV NM ID AK SD); primary e-will cites (UT ND DC); ID remote; NY enacted-not-yet-effective', () => {
  // (a) ND: notarized acknowledgment instead of witnesses, recorded like CO's alternative.
  const nd = getPack('us-nd')
  const co = getPack('us-co')
  const ndNote = nd.witnesses.notes.find((n) => n.startsWith('Alternative to witnesses:'))
  const coNote = co.witnesses.notes.find((n) => n.startsWith('Alternative to witnesses:'))
  assert.ok(coNote && coNote.includes('notary') && coNote.includes('15-11-502(1)(c)(II)'))
  assert.ok(ndNote && ndNote.includes('notary') && ndNote.includes('N.D.C.C. § 30.1-08-02(1)(c)(2)') && ndNote.includes('statute-checked'))
  assert.equal(nd.witnesses.count, 2)
  assert.ok(!nd.witnesses.notes.some((n) => /GoodTrust|NOT statute-checked/.test(n)), 'stale vendor-guide note gone')
  // (b) VT: one-step, §108, no form text; the none set is exactly CA, DC, IL, MD, OH.
  const vt = getPack('us-vt')
  assert.equal(vt.selfProvingAffidavit.type, 'one-step')
  assert.equal(vt.selfProvingAffidavit.officerRequired, true)
  assert.equal(vt.selfProvingAffidavit.statutoryText, null)
  assert.ok(vt.selfProvingAffidavit.notes.some((n) => n.includes('No statutory form text')))
  assert.deepEqual(Object.values(packs).filter((p) => p.selfProvingAffidavit.type === 'none').map((p) => p.code).sort(), ['CA', 'DC', 'IL', 'MD', 'OH'])
  for (const c of ['DC', 'MD', 'OH']) assert.ok(!packsByCode[c].selfProvingAffidavit.notes.some((n) => n.includes('the owner’s list applied')), c)
  // (c) ME statutory will.
  assert.deepEqual(getPack('us-me').statutoryWillForm, { exists: true, cite: { cite: '18-C M.R.S. §2-517', source: 'Researchy batch-05 2026-10-08', url: 'https://legislature.maine.gov/statutes/18-C/title18-Csec2-517.html' } })
  // (d) WY: out-of-state rule broad-place-or-domicile (§2-6-116), still only from holographicFor().
  const wy = getPack('us-wy')
  assert.deepEqual(wy.holographic, holographicFor('WY'))
  assert.equal(wy.holographic.status, 'valid')
  assert.equal(wy.holographic.outOfStateRecognition.rule, 'broad-place-or-domicile')
  assert.ok(wy.holographic.outOfStateRecognition.text.includes('§2-6-116'))
  assert.ok(wy.holographic.cites.some((c) => c.cite === '§2-6-116'))
  // WY recognizes handwritten wills on its own, so a WY domiciliary signing elsewhere gets the valid-state
  // warning (never a block); the WY rule cannot rescue a different domicile's invalid will.
  for (const signedIn of ['CA', 'OH', 'VA']) {
    const r = evaluateHolographic(holo('us-wy', { holographicSignedIn: signedIn, holographicDated: true }))
    assert.ok(!r.some((i) => i.level === 'block'), signedIn)
    assert.equal(levelOf(r, 'holo-valid-state'), 'warn', signedIn)
  }
  // (e) Community property: statute cites, never the memo "list".
  const cp = { LA: ['La. C.C. art. 2334', 'La. C.C. art. 2336'], NV: ['NRS 123.220', 'NRS 123.250'], NM: ['NMSA §40-3-8'], ID: ['Idaho Code §32-906'], AK: ['AS 34.77.030', 'AS 34.77.100'], SD: ['SDCL 55-17-1', 'SDCL 55-17-3'] }
  for (const [c, cites] of Object.entries(cp)) assert.deepEqual(packsByCode[c].communityProperty.cites.map((x) => x.cite), cites, c)
  assert.equal(packsByCode.AK.communityProperty.regime, 'elective-community')
  assert.equal(packsByCode.SD.communityProperty.regime, 'elective-community')
  for (const p of Object.values(packs)) {
    assert.ok(!p.communityProperty.cites.some((x) => /Community-property list/.test(x.cite)), p.code)
    if (p.communityProperty.regime === 'community' || p.communityProperty.regime === 'elective-community') assert.ok(p.communityProperty.cites.length > 0, p.code)
  }
  // (f) Primary e-will cites; ID remote allowed-with-conditions.
  const primaries = (c) => packsByCode[c].electronicWills.cites.filter((x) => x.primary === true).map((x) => x.cite)
  assert.deepEqual(primaries('UT'), ['Utah Code §75-2-1405'])
  assert.deepEqual(primaries('ND'), ['N.D.C.C. ch. 30.1-37'])
  assert.deepEqual(primaries('DC'), ['D.C. Code ch. 18-9 (§§ 18-901 to 18-911, D.C. Law 24-296)', 'D.C. Code §18-905', 'D.C. Code § 18-908 (electronic-will self-proving)'])
  assert.deepEqual(Object.values(packs).filter((p) => p.electronicWills.cites.some((x) => x.primary)).map((p) => p.code).sort(), ['DC', 'ND', 'UT'])
  for (const c of ['UT', 'ND', 'DC']) {
    assert.equal(packsByCode[c].electronicWills.status, 'recognized', c)
    assert.ok(!packsByCode[c].electronicWills.note.includes('NLRG'), `${c}: secondary memo note replaced`)
  }
  assert.equal(packsByCode.DC.remoteWitnessing.status, 'allowed-with-conditions')
  assert.equal(packsByCode.ID.remoteWitnessing.status, 'allowed-with-conditions')
  // (g) NY: enacted, not yet effective (2027-12-12).
  const ny = getPack('us-ny').electronicWills
  assert.equal(ny.status, 'enacted-not-yet-effective')
  assert.equal(ny.effectiveDate, '2027-12-12')
  assert.deepEqual(Object.values(packs).filter((p) => p.electronicWills.status === 'enacted-not-yet-effective').map((p) => p.code), ['NY'])
  // (h) Holographic links: OK §54 official OSCN link; AR/MS/NM keep Justia with an official-link TODO.
  const ok = getPack('us-ok').holographic.cites
  assert.equal(ok[0].cite, '84 O.S. §54')
  assert.equal(ok[0].url, 'https://www.oscn.net/applications/oscn/DeliverDocument.asp?CiteID=72958')
  assert.ok(!ok.some((x) => x.url === 'https://law.justia.com/codes/oklahoma/title-84/section-84-54/'))
  for (const c of ['AR', 'MS', 'NM']) {
    assert.ok(packsByCode[c].holographic.cites.some((x) => x.url?.includes('law.justia.com')), c)
    assert.ok(packsByCode[c].todos.some((t) => t.startsWith('holographic.cites: the holographic-row source links are Justia')), c)
  }
})

await check('QA round 2 note 1: no rendered UI or document text for any of the 51 packs contains "null" or "undefined" (will, guide, print, status, notices, Wizard; attested, SPA, holographic, both UI modes)', () => {
  const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'")
  const leak = /\b(null|undefined)\b/i
  let surfaces = 0
  for (const p of listPacks()) {
    for (const extra of [{}, { includeSelfProvingAffidavit: true }, { executionForm: 'holographic' }, { executionForm: 'holographic', holographicDated: true, holographicSignedIn: 'VA' }, { uiMode: 'consumer' }, { uiMode: 'lawyer' }]) {
      const o = opts({ packId: p.id, ...extra })
      const parts = {
        will: renderWillHtml(o),
        guide: renderSigningGuideHtml(o),
        print: buildPrintDocument(o, true),
        status: statePackStatusHtml(p),
        notices: allDraftIssues(o).map((i) => i.message).join('\n'),
        wizard: renderToStaticMarkup(createElement(Wizard, { options: o, onChange: () => {} })),
        detector: runDetector('Last Will and Testament. Residue to Pat.', p.id).map((f) => `${f.title} ${f.detail}`).join('\n'),
      }
      for (const [k, v] of Object.entries(parts)) {
        const hit = leak.exec(text(v))
        assert.ok(!hit, `${p.code} ${k} ${JSON.stringify(extra)}: "${hit && text(v).slice(Math.max(0, hit.index - 60), hit.index + 30)}"`)
        surfaces++
      }
    }
  }
  assert.equal(surfaces, 51 * 6 * 7)
  // The data keeps Researchy's wording verbatim; only the display layer rewrites it.
  assert.ok(getPack('us-ms').todos.some((t) => t.includes('officerRequired null')))
  assert.ok(getPack('us-nv').todos.some((t) => t.includes('statutoryText left null')))
  assert.equal(todoDisplayText('Researchy batch-03: statutoryText left null; text in md'), 'Researchy batch-03: statutoryText left empty (not yet confirmed); text in md')
  assert.equal(todoDisplayText('officerRequired null: x; `officerRequired` is null (see 3)'), 'officerRequired not yet confirmed: x; officerRequired is not yet confirmed (see 3)')
  assert.equal(todoDisplayText('undefined value'), 'not yet confirmed value')
  assert.equal(todoDisplayText('annulled nullify'), 'annulled nullify', 'whole words only')
})

await check('QA round 2 note 2: HI harmless error (HRS §560:2-503) surfaces on the handwritten path like VA §64.2-404 (holographic cite + handwritten-additions notice, in §8 notices and the guide)', () => {
  const issuesFor = (c) => allDraftIssues(holo(c, { holographicDated: true }))
  for (const [c, sec, name] of [['us-va', '§64.2-404', 'Virginia'], ['us-hi', '§560:2-503', 'Hawaii']]) {
    const p = getPack(c)
    assert.deepEqual(p.holographic, holographicFor(p.code), `${c}: holographic only from holographicFor()`)
    assert.ok(p.holographic.amendmentRiskGroups.includes('C-harmless-error'), c)
    assert.ok(p.holographic.cites.some((x) => x.cite === sec), c)
    const issues = issuesFor(c)
    assert.ok(issues.find((i) => i.id === 'holo-valid-state').message.includes(sec), `${c}: cite on the handwritten-path notice`)
    const amend = issues.find((i) => i.id === 'handwritten-amendment')
    assert.ok(amend.message.includes(`${name} has a harmless-error`), c)
    const html = renderWillHtml(holo(c, { holographicDated: true }))
    const sec8 = html.slice(html.indexOf('data-holographic='))
    assert.ok(sec8.includes(sec), `${c}: shown in the will's holographic section`)
    assert.ok(html.includes(`${name} has a harmless-error`), `${c}: §8 notices`)
    assert.ok(renderSigningGuideHtml(holo(c, { holographicDated: true })).includes(`${name} has a harmless-error`), `${c}: guide`)
  }
  assert.equal(getPack('us-hi').holographic.status, 'valid', 'status unchanged')
  assert.deepEqual(getPack('us-hi').holographic.amendmentRiskGroups, ['A-material-portions-codicil', 'C-harmless-error'])
  // Group C is exactly the memo's NJ VA OR plus HI, plus the follow-up-2 UPC §2-503 states MI MN MT SD UT.
  assert.deepEqual(Object.values(packs).filter((p) => p.holographic.amendmentRiskGroups.includes('C-harmless-error')).map((p) => p.code).sort(), ['HI', 'MI', 'MN', 'MT', 'NJ', 'OR', 'SD', 'UT', 'VA'])
})

await check('QA round 3 F3: e-will status rendered in readable words (Wizard §7 for every pack, both UI modes; signing guide where e-wills are not simply unrecognized) — NY "enacted, not yet effective (effective 2027-12-12)"', () => {
  const wizText = (o) => renderToStaticMarkup(createElement(Wizard, { options: o, onChange: () => {} })).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  const nyLine = 'Electronic wills: enacted, not yet effective (effective 2027-12-12). Sign on paper for now.'
  assert.equal(m.electronicWillStatusText(getPack('us-ny')), nyLine)
  for (const uiMode of ['lawyer', 'consumer']) {
    const w = wizText(opts({ packId: 'us-ny', uiMode }))
    assert.ok(w.includes('not yet effective') && w.includes('2027-12-12') && w.includes(nyLine), uiMode)
  }
  const nyGuide = renderSigningGuideHtml(opts({ packId: 'us-ny' }))
  assert.ok(nyGuide.includes('not yet effective') && nyGuide.includes('2027-12-12'))
  const expected = {
    recognized: (p) => `Electronic wills: recognized in ${p.name}`,
    'not-recognized': (p) => `Electronic wills: not recognized in ${p.name}. Sign on paper.`,
    'enacted-not-yet-effective': () => 'Electronic wills: enacted, not yet effective (effective ',
    unknown: (p) => `Electronic wills: status not confirmed for ${p.name}. Sign on paper.`,
  }
  const seen = new Set()
  for (const p of listPacks()) {
    const st = p.electronicWills.status
    seen.add(st)
    const line = m.electronicWillStatusText(p)
    assert.ok(line.startsWith(expected[st](p)), `${p.code} ${st}: ${line}`)
    const w = renderToStaticMarkup(createElement(Wizard, { options: opts({ packId: p.id, uiMode: 'consumer' }), onChange: () => {} }))
    assert.ok(w.includes(`<li data-fact="electronic-wills" data-status="${st}">`), p.code)
    assert.ok(w.includes('data-fact="remote-witnessing"'), p.code)
    assert.ok(w.includes(escReact(line)), p.code)
    const g = renderSigningGuideHtml(opts({ packId: p.id }))
    assert.equal(g.includes(escHtml(line)), st !== 'not-recognized', `${p.code}: guide e-will line only when not simply unrecognized`)
    if (st === 'recognized') for (const c of p.electronicWills.cites) assert.ok(line.includes(m.citeDisplayText(c.cite)), `${p.code} cite ${c.cite}`)
  }
  assert.deepEqual([...seen].sort(), ['enacted-not-yet-effective', 'not-recognized', 'recognized', 'unknown'], 'every status is exercised')
  assert.ok(!renderSigningGuideHtml(opts({ packId: 'us-va' })).includes('Electronic wills:'), 'VA guide unchanged (not-recognized)')
  assert.equal(m.remoteWitnessingStatusText(getPack('us-va')), 'Remote witnessing: not allowed; witnesses must be physically present (Va. Code § 64.2-403(C)).')
})

await check('QA round 3 F4: signing guide names the harmless-error statute for every pack with one on the handwritten path (HI §560:2-503, VA §64.2-404, NJ 3B:3-3, OR 112.238); will and notices keep the short sentence', () => {
  // The four whose cite is one of their holographic row's cites (follow-up 2 adds six research-sourced ones; tested below).
  const he = Object.values(packs).filter((p) => p.holographic.harmlessErrorCite && p.holographic.cites.some((c) => p.holographic.harmlessErrorCite.endsWith(c.cite))).map((p) => [p.code, p.holographic.harmlessErrorCite]).sort()
  assert.deepEqual(he, [['HI', 'HRS §560:2-503'], ['NJ', 'N.J.S.A. 3B:3-3'], ['OR', 'ORS 112.238'], ['VA', 'Va. Code §64.2-404']])
  for (const p of Object.values(packs)) {
    assert.equal(!!p.holographic.harmlessErrorCite, p.holographic.harmlessErrorScope !== null, p.code)
    assert.equal(p.holographic.harmlessErrorScope === 'document-or-addition', p.holographic.amendmentRiskGroups.includes('C-harmless-error'), p.code)
    assert.deepEqual(p.holographic, holographicFor(p.code), p.code)
  }
  for (const [code, cite] of he) {
    const p = packsByCode[code]
    for (const extra of [{}, { executionForm: 'holographic', holographicDated: true }]) {
      const guide = renderSigningGuideHtml(opts({ packId: p.id, ...extra }))
      assert.ok(guide.includes(`${p.name} has a harmless-error / “writing added upon a document” statute (${escHtml(cite)}): a handwritten addition`), `${code} guide`)
    }
    // The section is one of the holographic row's own cites (no new law added).
    assert.ok(p.holographic.cites.some((c) => cite.endsWith(c.cite)), code)
    const amend = evaluateJurisdiction(opts({ packId: p.id })).find((i) => i.id === 'handwritten-amendment')
    assert.ok(amend.message.includes(`${p.name} has a harmless-error / “writing added upon a document” statute: `), `${code}: notice sentence unchanged`)
  }
  assert.ok(renderSigningGuideHtml(opts({ packId: 'us-hi' })).includes('HRS §560:2-503'))
  assert.ok(renderSigningGuideHtml(opts({ packId: 'us-va' })).includes('Va. Code §64.2-404'))
  // Validator ties the cite to group C.
  const va = structuredClone(getPack('us-va'))
  assert.ok(validateStatePack({ ...va, holographic: { ...va.holographic, harmlessErrorCite: null } }).some((e) => /harmlessErrorCite ⇔/.test(e)))
})

await check('QA round 3 note: statutory will form flag renders the same way for all four (CA, ME, MI, WI), data-driven — notice, Wizard §7 and the document notices; no other state', () => {
  const forms = Object.values(packs).filter((p) => p.statutoryWillForm.exists === true)
  assert.deepEqual(forms.map((p) => p.code).sort(), ['CA', 'ME', 'MI', 'WI'])
  for (const p of Object.values(packs)) {
    const o = opts({ packId: p.id })
    const n = evaluateJurisdiction(o).find((i) => i.id === 'statutory-will-form')
    const wiz = renderToStaticMarkup(createElement(Wizard, { options: o, onChange: () => {} }))
    if (p.statutoryWillForm.exists === true) {
      const text = `${p.name} has a statutory will form (${p.statutoryWillForm.cite.cite}). This draft is a custom will, not that form; consider whether the statutory form suits this matter.`
      assert.equal(m.statutoryWillFormText(p), text, p.code)
      assert.ok(n && n.level === 'warn' && n.message === text, p.code)
      assert.ok(wiz.includes(`<li data-fact="statutory-will-form">${escReact(text)}</li>`), p.code)
      assert.ok(renderWillHtml(o).includes(escHtml(text)), `${p.code}: document notices`)
    } else {
      assert.equal(n, undefined, p.code)
      assert.ok(!wiz.includes('data-fact="statutory-will-form"'), p.code)
    }
  }
})

await check('QA round 3 note: no pack has duplicate open items (exact, or a generic "not loaded" item for a field that already has a specific item)', () => {
  for (const p of Object.values(packs)) {
    assert.equal(new Set(p.todos).size, p.todos.length, `${p.code}: exact duplicate open item`)
    const fieldOf = (t) => t.slice(0, t.indexOf(':'))
    const generic = p.todos.filter((t) => /^[\w.]+: (statutory form text not loaded|not loaded|statute cite not loaded|statutory oath text not loaded|oath statute cite not loaded|not loaded \(UPC core model form used\))$/.test(t))
    for (const g of generic) assert.ok(!p.todos.some((t) => t !== g && fieldOf(t) === fieldOf(g)), `${p.code}: generic "${g}" duplicates a specific item`)
  }
  assert.equal(getPack('us-vt').todos.filter((t) => t.startsWith('selfProvingAffidavit.statutoryText:')).length, 1)
  // The generic item still appears where there is no specific one (e.g. TX).
  assert.ok(getPack('us-tx').todos.includes('selfProvingAffidavit.statutoryText: statutory form text not loaded'))
})

await check('QA round 3 note: no stale "Virginia is the only full pack / others are draft stubs" scope wording in shipped copy (assist prompt, landing, agent instructions)', () => {
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
  const stale = /Virginia is the only full pack|every other state is a draft stub|Virginia full; others draft|other 9 states \+ DC are draft stubs|49 other states/i
  for (const f of ['functions/api/assist.ts', 'landing/index.html', 'shared/agent-instructions.txt', 'public/agent-instructions.txt', 'landing/agent-instructions.txt', 'README.md', 'docs/SUPPORTED-SCOPE.md']) {
    assert.ok(!stale.test(read(f)), f)
  }
  assert.ok(read('functions/api/assist.ts').includes('51 jurisdiction packs'))
  assert.equal(read('public/agent-instructions.txt'), read('shared/agent-instructions.txt'), 'sync:instructions output current')
  assert.equal(read('landing/agent-instructions.txt'), read('shared/agent-instructions.txt'), 'sync:instructions output current')
})

// ---- Follow-ups to PR #1 (Head 2026-10-08 15:24 KST) ----
const SURFACE_SETS = [{}, { includeSelfProvingAffidavit: true }, { executionForm: 'holographic', holographicDated: true }, { uiMode: 'consumer' }, { uiMode: 'lawyer' }]
const surfaceText = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ')
/** Every rendered view for one pack + option set, as plain text, keyed by view name. */
const renderedViews = (p, extra) => {
  const o = opts({ packId: p.id, testatorFullName: 'Pat Doe', ...extra })
  return {
    will: renderWillHtml(o), guide: renderSigningGuideHtml(o), print: buildPrintDocument(o, true), status: statePackStatusHtml(p),
    notices: allDraftIssues(o).map((i) => i.message).join('\n'),
    wizard: renderToStaticMarkup(createElement(Wizard, { options: o, onChange: () => {} })),
    detector: runDetector('Last Will and Testament. Residue to Pat.', p.id).map((f) => `${f.title} ${f.detail}`).join('\n'),
  }
}

await check('Follow-up 1: no rendered view says "see the pack note" unless that note is rendered in the same view; conditional remote-witnessing lines show the pack note (16 packs)', () => {
  const conditional = Object.values(packs).filter((p) => p.remoteWitnessing.status === 'allowed-with-conditions')
  assert.equal(conditional.length, 16)
  let views = 0
  for (const p of listPacks()) {
    for (const extra of SURFACE_SETS) {
      for (const [k, v] of Object.entries(renderedViews(p, extra))) {
        const t = surfaceText(v)
        if (/see the pack note/i.test(t)) assert.ok(p.remoteWitnessing.note && t.includes(todoDisplayText(p.remoteWitnessing.note)), `${p.code} ${k}: dangling "see the pack note"`)
        views++
      }
    }
  }
  assert.equal(views, 51 * SURFACE_SETS.length * 7)
  for (const p of conditional) {
    const line = m.remoteWitnessingStatusText(p)
    assert.ok(p.remoteWitnessing.note, `${p.code}: every conditional pack has a note today`)
    assert.ok(line.startsWith('Remote witnessing: allowed only under conditions'), p.code)
    // Full note text in the line; F5 (QA PR #2 r1) shows it with a capital first letter, nothing else changed.
    const noteShown = todoDisplayText(p.remoteWitnessing.note).trim().replace(/^\p{Ll}/u, (c) => c.toUpperCase())
    assert.ok(line.includes(`Conditions: ${noteShown}`), `${p.code}: note text in the line`)
    assert.ok(line.endsWith('This drafter assumes witnesses are physically present.'), p.code)
    assert.ok(!/see the pack note/i.test(line), p.code)
    for (const uiMode of ['lawyer', 'consumer']) {
      const w = renderToStaticMarkup(createElement(Wizard, { options: opts({ packId: p.id, uiMode }), onChange: () => {} }))
      assert.ok(w.includes(`<li data-fact="remote-witnessing" data-status="allowed-with-conditions">${escReact(line)}</li>`), `${p.code} ${uiMode}`)
    }
  }
  // No note → no reference to one.
  const nv = structuredClone(getPack('us-nv'))
  const noNote = m.remoteWitnessingStatusText({ ...nv, remoteWitnessing: { ...nv.remoteWitnessing, note: null } })
  assert.equal(noNote, 'Remote witnessing: allowed only under conditions (NRS 133.088; NRS 133.050(4)); the conditions are not described in this pack, so this drafter assumes witnesses are physically present.')
  // Other statuses unchanged.
  assert.equal(m.remoteWitnessingStatusText(getPack('us-va')), 'Remote witnessing: not allowed; witnesses must be physically present (Va. Code § 64.2-403(C)).')
})

await check('QA PR #2 r1 F5: every conditional remote-witnessing line ends the Conditions note with a full stop (or ! / ?) before "This drafter assumes…", and shows the note with a capital first letter (display only; pack notes unchanged)', () => {
  const conditional = Object.values(packs).filter((p) => p.remoteWitnessing.status === 'allowed-with-conditions')
  assert.equal(conditional.length, 16)
  const ENDED = /[.!?]["'”’)\]]?$/
  const TAIL = ' This drafter assumes witnesses are physically present.'
  for (const p of conditional) {
    const line = m.remoteWitnessingStatusText(p)
    const at = line.indexOf(' Conditions: ')
    assert.ok(at > 0 && line.endsWith(TAIL), p.code)
    const shown = line.slice(at + ' Conditions: '.length, line.length - TAIL.length)
    assert.match(shown, ENDED, `${p.code}: Conditions note not terminated before "This drafter…": …${shown.slice(-45)}`)
    assert.ok(!/^\p{Ll}/u.test(shown), `${p.code}: Conditions note starts lowercase: ${shown.slice(0, 30)}`)
    // Display-only change: the shown note is the pack note with at most the first letter upper-cased and a full stop added.
    const raw = todoDisplayText(p.remoteWitnessing.note).trim()
    const cap = raw.charAt(0).toUpperCase() + raw.slice(1)
    assert.ok(shown === cap || shown === `${cap}.`, `${p.code}: shown note differs from pack note beyond case/full stop`)
    assert.equal(shown === `${cap}.`, !ENDED.test(raw), `${p.code}: full stop added iff the pack note was unterminated`)
    // Every rendered view (all option sets) that carries the line has a terminated sentence before it.
    for (const extra of SURFACE_SETS) {
      for (const [k, v] of Object.entries(renderedViews(p, extra))) {
        const t = surfaceText(v)
        for (const mt of t.matchAll(/(\S{0,3}) This drafter assumes witnesses are physically present/g)) {
          assert.match(mt[1], ENDED, `${p.code} ${k} ${JSON.stringify(extra)}: "${mt[0]}"`)
        }
      }
    }
  }
  // Exact FL / IL lines (the two packs QA hit); pack data itself keeps its lowercase "permitted".
  assert.ok(packsByCode.FL.remoteWitnessing.note.startsWith('permitted for electronic wills'))
  assert.ok(packsByCode.IL.remoteWitnessing.note.startsWith('permitted — audio-video attestation'))
  assert.equal(m.remoteWitnessingStatusText(packsByCode.FL), 'Remote witnessing: allowed only under conditions (Fla. Stat. § 732.522(2); Fla. Stat. § 117.285). Conditions: Permitted for electronic wills — witnesses by audio-video technology supervised by a Florida online notary (§§732.522(2), 117.285); limits: vulnerable-adult screening questions, remote witnessing ineffective for a vulnerable adult (§117.285(5)(g)); remote witness must be in the U.S. (§117.285(4)). This drafter assumes witnesses are physically present.')
  // IL: the cite is shown once (polish item 5); the note no longer repeats it.
  assert.equal(m.remoteWitnessingStatusText(packsByCode.IL), 'Remote witnessing: allowed only under conditions (755 ILCS 6/15-10 (P.A. 102-167, eff. 7-26-21)). Conditions: Permitted — audio-video attestation of electronic or paper wills; will must designate Illinois as place of execution; witnesses in U.S.; separate signature pages attached within 10 business days. This drafter assumes witnesses are physically present.')
  // sentence() rules on synthetic notes: only . ! ? (optionally + closing quote/bracket) count as an existing end.
  const nv = structuredClone(getPack('us-nv'))
  const shownFor = (note) => {
    const l = m.remoteWitnessingStatusText({ ...nv, remoteWitnessing: { ...nv.remoteWitnessing, note } })
    return l.slice(l.indexOf(' Conditions: ') + 13, l.length - TAIL.length)
  }
  const cases = {
    'a (b)': 'A (b).', 'x (§1(4))': 'X (§1(4)).', 'x [y]': 'X [y].', plain: 'Plain.', 'ends.': 'Ends.', 'asks?': 'Asks?', 'wow!': 'Wow!',
    'quoted."': 'Quoted."', 'curly.”': 'Curly.”', 'paren.)': 'Paren.)', 'bracket.]': 'Bracket.]', "single.'": "Single.'", '2-way audio': '2-way audio.', 'Already Up.': 'Already Up.',
  }
  for (const [note, want] of Object.entries(cases)) assert.equal(shownFor(note), want, JSON.stringify(note))
})

await check('Follow-up 2: harmless-error sentences for MT, SD, UT, CA, MI, MN with their statute cites, data-driven from Researchy-sourced holographic.harmlessErrorCite (guide cited, notices uncited; CA witnessing-only; MN date limit)', () => {
  const he = Object.fromEntries(Object.values(packs).filter((p) => p.holographic.harmlessErrorCite).map((p) => [p.code, [p.holographic.harmlessErrorCite, p.holographic.harmlessErrorScope, p.holographic.harmlessErrorAppliesFrom]]))
  assert.deepEqual(he, {
    CA: ['Cal. Prob. Code §6110(c)(2)', 'witnessing-only', null],
    DC: ['D.C. Code §18-906', 'electronic-wills-only', null],
    HI: ['HRS §560:2-503', 'document-or-addition', null],
    MI: ['MCL 700.2503', 'document-or-addition', null],
    MN: ['Minn. Stat. §524.2-503', 'document-or-addition', '2020-03-13'],
    MT: ['MCA 72-2-523', 'document-or-addition', null],
    NJ: ['N.J.S.A. 3B:3-3', 'document-or-addition', null],
    OH: ['R.C. 2107.24', 'hearing-witnessed-signature', null],
    OR: ['ORS 112.238', 'document-or-addition', null],
    SD: ['SDCL 29A-2-503', 'document-or-addition', null],
    UT: ['Utah Code §75-2-503', 'document-or-addition', null],
    VA: ['Va. Code §64.2-404', 'document-or-addition', null],
  })
  const section = { MT: '72-2-523', SD: '29A-2-503', UT: '75-2-503', CA: '6110(c)(2)', MI: '700.2503', MN: '524.2-503' }
  for (const [code, sec] of Object.entries(section)) {
    const p = packsByCode[code]
    const [cite, scope, from] = he[code]
    assert.deepEqual(p.holographic, holographicFor(code), `${code}: holographic only from holographicFor()`)
    // The cite is already in the pack's own (Researchy) data: a scope reason names the same section.
    assert.ok(p.scopeNotes.reasons.some((r) => r.includes(sec)), `${code}: route reason carries ${sec}`)
    const sentence =
      scope === 'witnessing-only'
        ? `${p.name}'s harmless-error statute (${cite}) reaches only the witnessing requirement: a will the testator signed but that was not properly witnessed can be treated as validly executed on clear and convincing evidence that, when signing, the testator intended it as a will.`
        : `${p.name} has a harmless-error / “writing added upon a document” statute (${cite})${from ? ` for documents and writings executed on or after ${from}` : ''}: a handwritten addition can be given effect on clear and convincing evidence of intent.`
    for (const extra of [{}, { executionForm: 'holographic', holographicDated: true }]) {
      const guide = renderSigningGuideHtml(opts({ packId: p.id, ...extra }))
      assert.ok(guide.includes(escHtml(sentence)), `${code} guide: ${sentence}`)
    }
    const notice = evaluateJurisdiction(opts({ packId: p.id })).find((i) => i.id === 'handwritten-amendment').message
    assert.ok(notice.includes(sentence.replace(` (${cite})`, '')), `${code}: notice has the uncited sentence`)
    assert.ok(!notice.includes(cite), `${code}: notice uncited`)
    assert.ok(renderWillHtml(opts({ packId: p.id })).includes(escHtml(sentence.replace(` (${cite})`, ''))), `${code}: will §8 notices`)
  }
  // CA is not described as a "writing added upon a document" state; MN no longer gets the generic "no dispositive effect" text.
  assert.ok(!handwrittenText('us-ca').includes('writing added upon a document'))
  assert.ok(!getPack('us-ca').holographic.amendmentRiskGroups.includes('C-harmless-error'))
  assert.ok(!handwrittenText('us-mn').includes('likely have no dispositive effect'))
  assert.deepEqual(getPack('us-mn').holographic.amendmentRiskGroups, ['C-harmless-error'])
  // Importer refuses a cite that is not in Researchy's files, and a research entry without an official page.
  const saved = structuredClone(HARMLESS_ERROR_CITE.MT)
  try {
    HARMLESS_ERROR_CITE.MT.research.needles = ['"cite": "MCA 72-2-999"']
    assert.throws(() => buildRecords(readFileSync(CSV_PATH, 'utf8')), /MT: .* not found in Researchy batch-05/)
    HARMLESS_ERROR_CITE.MT.research.needles = saved.research.needles
    HARMLESS_ERROR_CITE.MT.official = undefined
    assert.throws(() => buildRecords(readFileSync(CSV_PATH, 'utf8')), /MT: official code page URL missing/)
    HARMLESS_ERROR_CITE.MT.official = saved.official
    // NJ is in the memo's group C, so a witnessing-only scope contradicts it.
    HARMLESS_ERROR_CITE.NJ.scope = 'witnessing-only'
    assert.throws(() => buildRecords(readFileSync(CSV_PATH, 'utf8')), /NJ: group C and HARMLESS_ERROR_CITE disagree/)
  } finally {
    Object.assign(HARMLESS_ERROR_CITE.MT, saved)
    HARMLESS_ERROR_CITE.NJ.scope = 'document-or-addition'
  }
  assert.doesNotThrow(() => buildRecords(readFileSync(CSV_PATH, 'utf8')))
  // Validator: cite ⇔ scope; document-or-addition ⇔ group C; appliesFrom format.
  const ca = structuredClone(getPack('us-ca'))
  const mn = structuredClone(getPack('us-mn'))
  assert.ok(validateStatePack({ ...ca, holographic: { ...ca.holographic, harmlessErrorScope: null } }).some((e) => /harmlessErrorCite ⇔ harmlessErrorScope/.test(e)))
  assert.ok(validateStatePack({ ...ca, holographic: { ...ca.holographic, harmlessErrorScope: 'document-or-addition' } }).some((e) => /document-or-addition ⇔ amendment group C/.test(e)))
  assert.ok(validateStatePack({ ...ca, holographic: { ...ca.holographic, harmlessErrorScope: 'any' } }).some((e) => /harmlessErrorScope invalid/.test(e)))
  assert.ok(validateStatePack({ ...mn, holographic: { ...mn.holographic, harmlessErrorAppliesFrom: 'March 13, 2020' } }).some((e) => /harmlessErrorAppliesFrom/.test(e)))
  assert.deepEqual(validateStatePack(ca), [])
  assert.deepEqual(validateStatePack(mn), [])
})
function handwrittenText(id) {
  return m.handwrittenAmendmentWarning(getPack(id), { withCite: true }).message
}

await check('Follow-up 3: no rendered view shows source/provenance tags in cite text ("(Justia 2023 reproduction)", "(Justia reproduction)", "(Justia 2025 reproduction)", "(Justia)"); the data keeps them', () => {
  const TAGS = [/\(Justia(?: \d{4})?(?: Code)? reproduction\)/i, /\(Justia(?: \d{4})?\)/i]
  let views = 0
  for (const p of listPacks()) {
    for (const extra of SURFACE_SETS) {
      for (const [k, v] of Object.entries(renderedViews(p, extra))) {
        const t = surfaceText(v)
        for (const re of TAGS) assert.ok(!re.test(t), `${p.code} ${k} ${JSON.stringify(extra)}: ${t.match(re)?.[0]}`)
        views++
      }
    }
  }
  const wiki = surfaceText(renderToStaticMarkup(createElement(m.LawWikiPanel)))
  for (const re of TAGS) assert.ok(!re.test(wiki), 'wiki')
  assert.equal(views, 51 * SURFACE_SETS.length * 7)
  // Provenance stays in the data (cite strings unchanged): CO, GA, IN, TN.
  const tagged = new Set()
  const walk = (o, code) => {
    if (Array.isArray(o)) o.forEach((x) => walk(x, code))
    else if (o && typeof o === 'object') {
      if (typeof o.cite === 'string' && TAGS[0].test(o.cite)) tagged.add(code)
      Object.values(o).forEach((x) => walk(x, code))
    }
  }
  for (const p of Object.values(packs)) walk(p, p.code)
  assert.deepEqual([...tagged].sort(), ['CO', 'GA', 'IN', 'TN'])
  assert.equal(getPack('us-co').execution.cite.cite, 'C.R.S. § 15-11-502 (Justia 2023 reproduction)')
  // The tag is gone from the displayed cite, which is otherwise unchanged.
  assert.equal(m.executionCiteText(getPack('us-co')), 'C.R.S. § 15-11-502')
  assert.equal(m.executionCiteText(getPack('us-ga')), 'O.C.G.A. § 53-4-20')
  assert.equal(m.spaCiteText(getPack('us-in')), 'Ind. Code § 29-1-5-3.1')
  assert.equal(m.executionCiteText(getPack('us-tn')), 'Tenn. Code Ann. § 32-1-104')
  // Only provenance tags are stripped; citation parentheticals stay.
  assert.equal(m.citeDisplayText('Idaho Code §§ 15-2-1101 to 15-2-1111 (2023 Sess. Laws ch. 104)'), 'Idaho Code §§ 15-2-1101 to 15-2-1111 (2023 Sess. Laws ch. 104)')
  assert.equal(m.citeDisplayText('O.C.G.A. § 53-4-20(d) (2020 EO savings clause only)'), 'O.C.G.A. § 53-4-20(d) (2020 EO savings clause only)')
  assert.equal(m.citeDisplayText('Va. Code § 64.2-403(C)'), 'Va. Code § 64.2-403(C)')
  assert.equal(m.citeDisplayText('X § 1 (Justia)'), 'X § 1')
})

await check('Follow-up 4: VA no-contest copy cites its case-law support (flag closed: The owner confirmed 2026-10-08); VA jurat restores the exact § 64.2-452 date wording with "A.D."', () => {
  const va = getPack('us-va')
  const c = va.explanations.contest
  for (const s of ['Virginia case law (no statute)', 'Womble v. Gunter, 198 Va. 522 (1956)', 'Keener v. Keener, 278 Va. 435 (2009)', 'Hunter v. Hunter, 298 Va. 414 (2020)', 'Butler v. Stegmaier, 77 Va. App. 115 (2023)', 'construes it strictly', 'Leave a real gift']) {
    assert.ok(c.includes(s), s)
  }
  // The open item for the owner is closed only because the ruling is recorded (polish item 0; asserted in detail below).
  assert.equal(va.todos.filter((t) => t.startsWith('FLAG FOR OWNER: explanations.contest')).length, 0)
  assert.ok(m.CONFIRMED_RULINGS.some((r) => r.code === 'VA' && r.field === 'explanations.contest' && r.confirmedBy === 'owner'))
  // Explanations are consumer-mode tips (Wizard §6 "Contest / hygiene").
  const wiz = (uiMode) => renderToStaticMarkup(createElement(Wizard, { options: opts({ packId: 'us-va', uiMode }), onChange: () => {} }))
  assert.ok(wiz('consumer').includes(`<p class="explain">${escReact(c)}</p>`), 'Wizard §6 consumer')
  assert.ok(!wiz('lawyer').includes(escReact(c)), 'lawyer mode shows no tips (unchanged)')
  // Jurat: § 64.2-452 reads "…sworn before me by_____________________ and …, witnesses, this __________ day of _______________, A.D., __________." (no space after "by" before a blank; leftovers item 2)
  assert.equal(va.selfProvingAffidavit.juratText, 'Subscribed, sworn and acknowledged before me by {{TESTATOR}}, the testator, and subscribed and sworn before me by_____________________ and _____________________, witnesses, this __________ day of _______________, A.D., __________.')
  assert.ok(!va.todos.some((t) => t.startsWith('Jurat: confirm dropping')), 'resolved jurat todo removed')
  assert.ok(!va.selfProvingAffidavit.notes.some((n) => n.startsWith('Jurat deviation')), 'deviation note removed')
  assert.ok(va.selfProvingAffidavit.notes.some((n) => n.startsWith('Jurat follows the § 64.2-452 date wording exactly')))
  const spa = renderWillHtml(opts({ packId: 'us-va', includeSelfProvingAffidavit: true, testatorFullName: 'Pat Doe' }))
  assert.ok(spa.includes('Subscribed, sworn and acknowledged before me by Pat Doe, the testator, and subscribed and sworn before me by_____________________ and _____________________, witnesses, this __________ day of _______________, A.D., __________.'))
})

// ---- Polish follow-up (Head 2026-10-08, after PR #2) ----
await check('Polish 0: The owner confirmed the VA no-contest case-law wording (2026-10-08) — FLAG item and the stale batch-01 sentence are gone, the ruling is recorded, and VA shows 6 open items everywhere (notice, Wizard, picker, badge)', () => {
  const va = getPack('us-va')
  const ruling = m.CONFIRMED_RULINGS.find((r) => r.code === 'VA' && r.field === 'explanations.contest')
  assert.ok(ruling && ruling.confirmedBy === 'owner' && ruling.date === '2026-10-08' && ruling.relayedBy === 'Head' && ruling.dataConflictsRow === 70)
  const dc = readFileSync(new URL('./research/DATA-CONFLICTS-2026-10-08.md', import.meta.url), 'utf8')
  const row = dc.split('\n').find((l) => l.startsWith('| 70 |'))
  assert.ok(row && row.includes('The owner confirmed the case-law wording, 2026-10-08') && row.includes('7 → **6**'), 'DATA-CONFLICTS row 70')
  assert.ok(!va.todos.some((t) => /FLAG FOR OWNER/.test(t)), 'flag closed')
  assert.ok(!va.todos.some((t) => /no-contest enforceability/i.test(t)), 'stale "not verified" sentence gone')
  // Item 7 is otherwise Researchy's text verbatim (batch-01.md list item 7 minus the resolved sentence).
  const md = readFileSync(BATCHES[0].md, 'utf8')
  const item7 = md.split('\n').find((l) => l.startsWith('7. **VA**: ')).slice('7. **VA**: '.length)
  assert.ok(item7.endsWith(' No-contest enforceability (explanations.contest) not verified.'), 'Researchy file unchanged')
  assert.equal(BATCH_01_UNVERIFIED.VA[0], `item 7: ${item7.replace(' No-contest enforceability (explanations.contest) not verified.', '')}`)
  // The copy itself is unchanged and still cites the cases.
  assert.ok(va.explanations.contest.startsWith('Virginia case law (no statute) enforces a no-contest clause'))
  // New VA open-item count = 6 on every surface.
  assert.equal(va.todos.length, 6)
  const notice = '6 open research items.'
  assert.equal(openItemsNoticeText(va), notice)
  assert.ok(statePackStatusHtml(va).includes('data-open-todos="6"'))
  for (const uiMode of ['lawyer', 'consumer']) {
    const w = renderToStaticMarkup(createElement(Wizard, { options: opts({ packId: 'us-va', uiMode }), onChange: () => {} }))
    assert.ok(w.includes('data-open-todos="6"') && w.includes(`Virginia pack — ${notice}`), uiMode)
    assert.ok(w.includes('>Virginia (VA) — researched pack</option>'), `${uiMode}: picker (6 open)`)
    // The picker on another pack's Wizard shows the same VA count.
    const tx = renderToStaticMarkup(createElement(Wizard, { options: opts({ packId: 'us-tx', uiMode }), onChange: () => {} }))
    assert.ok(tx.includes('>Virginia (VA) — researched pack</option>'), `${uiMode}: picker from TX`)
  }
  assert.ok(renderWillHtml(opts({ packId: 'us-va' })).includes(notice) && renderSigningGuideHtml(opts({ packId: 'us-va' })).includes(notice))
})

// § 64.2-452 as printed on law.lis.virginia.gov (read 2026-10-08; quoted in the polish receipt sources.md).
const VA_452 = {
  nameBlank: '_'.repeat(21),
  officerLines: ['SIGNED ' + '_'.repeat(40), '_'.repeat(40), '(OFFICIAL CAPACITY OF OFFICER)'],
}
await check('Polish 1: VA § 64.2-452 officer lines and name blanks match the statute exactly (21-underscore name blanks; "SIGNED" + 40, 40, "(OFFICIAL CAPACITY OF OFFICER)"); § 47.1-16(C) notary lines follow; validator requires the officer signature line first', () => {
  const s = getPack('us-va').selfProvingAffidavit
  // Name blanks: "personally appeared ___, ___, and ___" (testator = {{TESTATOR}}) and the jurat's two witness blanks.
  assert.ok(s.statutoryText.includes(`personally appeared {{TESTATOR}}, ${VA_452.nameBlank}, and ${VA_452.nameBlank}, known to me`))
  // Leftovers item 2: "sworn before me by_____" has no space, as in the statute.
  assert.ok(s.juratText.includes(`subscribed and sworn before me by${VA_452.nameBlank} and ${VA_452.nameBlank}, witnesses,`))
  for (const t of [s.statutoryText, s.juratText]) {
    for (const run of t.match(/_{16,}/g) ?? []) assert.equal(run.length, 21, `name blank of ${run.length} underscores`)
  }
  assert.deepEqual(s.officerLines.slice(0, 3), VA_452.officerLines)
  assert.deepEqual(s.officerLines.slice(3), ['My commission expires: ____________________', '(SEAL)'])
  assert.ok(s.notes.some((n) => n.startsWith('Officer block and name blanks follow § 64.2-452 exactly') && n.includes('§ 47.1-16(C)')))
  const html = renderWillHtml(opts({ packId: 'us-va', includeSelfProvingAffidavit: true }))
  const spa = html.slice(html.indexOf('<h2 class="closing">Self-Proving Affidavit</h2>'), html.indexOf('</article>'))
  const tail = spa.slice(spa.lastIndexOf('<div class="sig-line">'))
  const block = tail.slice(0, tail.indexOf('</div>') + 6)
  assert.equal(block, `<div class="sig-line">${[...VA_452.officerLines, 'My commission expires: ____________________', '(SEAL)'].map((l) => `<p class="muted">${l}</p>`).join('\n')}</div>`)
  assert.ok(spa.includes(`appeared [TESTATOR], ${VA_452.nameBlank}, and ${VA_452.nameBlank}, known to me`))
  // Packs without officer lines keep the generic officer line (unchanged).
  // (TX now has its own guide, so the core model form is checked on a synthetic TX without guide steps; QA/Head #6.)
  withSyntheticPack({ ...structuredClone(packsByCode.TX), signingGuideSteps: undefined }, () => {
    const tx = renderWillHtml(opts({ packId: 'us-tx', includeSelfProvingAffidavit: true }))
    assert.ok(tx.includes('<div class="sig-line"><p>_______________________________</p><p class="muted">(Official capacity of officer)</p></div>'))
  })
  // Validator: officer lines must start with the signature line.
  const va = structuredClone(getPack('us-va'))
  assert.ok(validateStatePack({ ...va, selfProvingAffidavit: { ...va.selfProvingAffidavit, officerLines: ['(OFFICIAL CAPACITY OF OFFICER)'] } }).some((e) => /officerLines: the first line must be the officer signature line/.test(e)))
  assert.deepEqual(validateStatePack(va), [])
  // No VA todo was about these blanks/lines (nothing to close); the formLabel adaptation todo stays open.
  assert.ok(getPack('us-va').todos.some((t) => t.startsWith('formLabel: confirm the gender-neutral adaptation')))
})

await check('Polish 2: harmless-error sentences for OH (R.C. 2107.24: narrower — probate court hearing, clear and convincing evidence, signed before two witnesses) and DC (§18-906: electronic wills only), Researchy-sourced; guide cited, notices uncited', () => {
  const want = {
    OH: "Ohio's harmless-error statute (R.C. 2107.24) is narrower: a document not executed with the required formalities is treated as a will only if a probate court, after a hearing, finds clear and convincing evidence that the testator prepared it (or had it prepared), signed it intending it as a will, and signed it in the conscious presence of two or more witnesses. A handwritten addition signed without two witnesses present does not meet that test.",
    DC: "The District of Columbia's harmless-error statute (D.C. Code §18-906) applies to electronic wills only: an electronic will not executed with the required formalities can be given effect on clear and convincing evidence that the decedent intended it as a will (or as an addition, change, revocation or revival). It does not apply to paper wills, so it does not save handwriting added to a paper will.",
  }
  for (const [code, sentence] of Object.entries(want)) {
    const p = packsByCode[code]
    const cite = p.holographic.harmlessErrorCite
    assert.deepEqual(p.holographic, holographicFor(code), `${code}: holographic only from holographicFor()`)
    assert.ok(!p.holographic.amendmentRiskGroups.includes('C-harmless-error'), `${code}: not a UPC "writing added upon a document" state`)
    // The section is already in the pack's own Researchy data (route reason / e-will cites).
    const sec = code === 'OH' ? '2107.24' : '18-906'
    assert.ok(JSON.stringify([p.scopeNotes.reasons, p.electronicWills]).includes(sec), `${code}: ${sec} in pack data`)
    for (const extra of [{}, { executionForm: 'holographic', holographicDated: true }, { uiMode: 'consumer' }]) {
      assert.ok(renderSigningGuideHtml(opts({ packId: p.id, ...extra })).includes(escHtml(sentence)), `${code} guide ${JSON.stringify(extra)}`)
    }
    const uncited = sentence.replace(` (${cite})`, '')
    const notice = evaluateJurisdiction(opts({ packId: p.id })).find((i) => i.id === 'handwritten-amendment').message
    assert.ok(notice.includes(uncited) && !notice.includes(cite), `${code}: notice uncited`)
    assert.ok(renderWillHtml(opts({ packId: p.id })).includes(escHtml(uncited)), `${code}: will §8 notices`)
  }
  assert.ok(want.OH.includes('probate court, after a hearing') && want.OH.includes('clear and convincing evidence') && want.OH.includes('narrower'))
  assert.ok(want.DC.includes('applies to electronic wills only') && want.DC.includes('does not apply to paper wills'))
  // Importer refuses OH/DC cites that are not in Researchy's files or lack the official page.
  const saved = { OH: structuredClone(HARMLESS_ERROR_CITE.OH), DC: structuredClone(HARMLESS_ERROR_CITE.DC) }
  try {
    HARMLESS_ERROR_CITE.OH.research.needles = ['(2107.99)']
    assert.throws(() => buildRecords(readFileSync(CSV_PATH, 'utf8')), /OH: .* not found in Researchy batch-01/)
    Object.assign(HARMLESS_ERROR_CITE.OH, structuredClone(saved.OH))
    HARMLESS_ERROR_CITE.DC.official = undefined
    assert.throws(() => buildRecords(readFileSync(CSV_PATH, 'utf8')), /DC: official code page URL missing/)
  } finally {
    Object.assign(HARMLESS_ERROR_CITE.OH, saved.OH)
    Object.assign(HARMLESS_ERROR_CITE.DC, saved.DC)
  }
  assert.doesNotThrow(() => buildRecords(readFileSync(CSV_PATH, 'utf8')))
  // Validator accepts the two new scopes and still rejects unknown ones.
  const oh = structuredClone(getPack('us-oh'))
  assert.deepEqual(validateStatePack(oh), [])
  assert.ok(validateStatePack({ ...oh, holographic: { ...oh.holographic, harmlessErrorScope: 'paper-only' } }).some((e) => /harmlessErrorScope invalid/.test(e)))
  assert.ok(validateStatePack({ ...oh, holographic: { ...oh.holographic, harmlessErrorScope: 'document-or-addition' } }).some((e) => /document-or-addition ⇔ amendment group C/.test(e)))
})

const conditionalShown = () =>
  Object.values(packs).filter((p) => p.remoteWitnessing.status === 'allowed-with-conditions').map((p) => {
    const line = m.remoteWitnessingStatusText(p)
    return { p, line, shown: line.slice(line.indexOf(' Conditions: ') + 13, line.length - ' This drafter assumes witnesses are physically present.'.length) }
  })
await check('Polish 3–5: remote-witnessing Conditions notes in plain words (no "=", "incl.", "route c/d", "RON"), none starts with a digit ("2-way"), and no note re-appends the line’s own cite (IL shows it once) — all 16 conditional packs, every view; NV MD MO WI IL exact', () => {
  const rows = conditionalShown()
  assert.equal(rows.length, 16)
  for (const { p, shown } of rows) {
    assert.ok(!/\s=\s/.test(shown), `${p.code}: "=" in note`)
    assert.ok(!/\bincl\./i.test(shown), `${p.code}: "incl." in note`)
    assert.ok(!/\broute [a-z]\b/i.test(shown), `${p.code}: "route x" in note`)
    assert.ok(!/\bRON\b/.test(shown), `${p.code}: "RON" in note`)
    assert.ok(!/^\d/.test(shown), `${p.code}: note starts with a digit: ${shown.slice(0, 12)}`)
    // Item 5: no note re-appends a cite the line already lists (IL ended "— 755 ILCS 6/15-10 (P.A. 102-167, eff. 7-26-21)").
    // Pinpoint repeats inside a clause (KY, NH, NV, OK) are asserted gone in "Leftovers 5".
    for (const c of p.remoteWitnessing.cites) {
      const t = m.citeDisplayText(c.cite)
      assert.ok(!shown.replace(/\.$/, '').endsWith(`— ${t}`), `${p.code}: note re-appends the line cite "${t}"`)
    }
    for (const extra of SURFACE_SETS) {
      for (const [k, v] of Object.entries(renderedViews(p, extra))) {
        const t = surfaceText(v)
        for (const bad of [/Conditions: [^.]*\s=\s/, /Conditions: \d/, /\(route [cd]\)/, /\bRON self-proving/]) assert.ok(!bad.test(t), `${p.code} ${k}: ${bad}`)
      }
    }
  }
  const exact = {
    // NV and MO updated by the leftovers follow-up (item 5: NV cites shown once; item 4: MO § 474.548.3 in plain words).
    NV: "People who can communicate by audio-video communication count as being in each other's presence 'for purposes of this title', expressly including witness affidavits and electronic-will proceedings. Whether this applies to paper wills is not confirmed.",
    MD: "Testator resident of or located in Maryland; remote witnesses U.S. residents located in the U.S.; either a supervising attorney (§ 4-102(c)) or the testator's certification before a notary (§ 4-102(d)).",
    MO: 'Electronic wills only: witnesses in physical or electronic presence; if no self-proving affidavit is signed at the same time as the will, each witness must be a resident of a state and physically located in a state when signing; self-proving by remote online notarization if fewer than two witnesses are physically present.',
    WI: "Two-way audiovisual 'conscious presence' with a supervising Wisconsin attorney; testator and remote witnesses physically in Wisconsin; paper originals routed to the attorney (§ 853.03(2)(c), 2023 Wis. Act 130).",
    IL: 'Permitted — audio-video attestation of electronic or paper wills; will must designate Illinois as place of execution; witnesses in U.S.; separate signature pages attached within 10 business days.',
  }
  for (const [code, text] of Object.entries(exact)) assert.equal(rows.find((r) => r.p.code === code).shown, text, code)
  const il = rows.find((r) => r.p.code === 'IL').line
  assert.equal(il.split('755 ILCS 6/15-10').length - 1, 1, 'IL § 7 line shows its cite once')
  assert.equal(il.split('P.A. 102-167').length - 1, 1, 'IL § 7 line shows the P.A. once')
  // Meaning and cites kept: every cite of these five packs is unchanged and still listed on the line.
  assert.deepEqual(packsByCode.NV.remoteWitnessing.cites.map((c) => c.cite), ['NRS 133.088', 'NRS 133.050(4)'])
  assert.deepEqual(packsByCode.MD.remoteWitnessing.cites.map((c) => c.cite), ['Md. Code, Est. & Trusts § 4-102'])
  assert.deepEqual(packsByCode.MO.remoteWitnessing.cites.map((c) => c.cite), ['RSMo § 474.548', 'RSMo § 474.550'])
  assert.deepEqual(packsByCode.WI.remoteWitnessing.cites.map((c) => c.cite), ['Wis. Stat. § 853.03'])
  assert.deepEqual(packsByCode.IL.remoteWitnessing.cites.map((c) => c.cite), ['755 ILCS 6/15-10 (P.A. 102-167, eff. 7-26-21)'])
  // The rewrite is pinned to the batch text: a changed batch note fails loudly instead of being overwritten.
  const savedMd = BATCH_02.MD.remoteWitnessing.note
  try {
    BATCH_02.MD.remoteWitnessing.note = `${savedMd} (changed)`
    assert.throws(() => m.plainRemoteNote('MD'), /MD: batch remoteWitnessing.note changed/)
  } finally {
    BATCH_02.MD.remoteWitnessing.note = savedMd
  }
  assert.equal(m.plainRemoteNote('VA'), null)
  for (const r of ['| 74 |', '| 75 |', '| 76 |']) assert.ok(readFileSync(new URL('./research/DATA-CONFLICTS-2026-10-08.md', import.meta.url), 'utf8').includes(r), `DATA-CONFLICTS ${r}`)
})

await check('Polish 6: Wizard picker has no unreachable "draft stub" fallback — every code is in an approved batch (type-checked in review.ts), so every pack is full; picker text unchanged for all 51', () => {
  const src = readFileSync(new URL('../src/components/Wizard.tsx', import.meta.url), 'utf8')
  assert.ok(!src.includes("' — draft stub'") && !src.includes("p.completeness === 'full' ?"), 'fallback removed')
  const review = readFileSync(new URL('../src/packs/review.ts', import.meta.url), 'utf8')
  assert.ok(!review.includes('APPROVED'), 'no approval batches left in review.ts')
  for (const p of listPacks()) assert.ok(p.completeness === 'full', p.code)
  const wiz = renderToStaticMarkup(createElement(Wizard, { options: opts({ packId: 'us-va' }), onChange: () => {} }))
  const options = [...wiz.matchAll(/<option value="(us-[a-z]{2})"[^>]*>(.*?)<\/option>/g)]
  assert.equal(options.length, 51)
  for (const [, id, text] of options) {
    const p = getPack(id)
    assert.equal(text, `${escReact(p.name)} (${p.code}) — researched pack`, p.code)
  }
})

// ---------------------------------------------------------------- leftovers follow-up (Head, relaying the owner, 2026-10-08)
const official = (f) => readFileSync(new URL(`./research/official/${f}`, import.meta.url), 'utf8')
const guideSteps = (html) => {
  const ol = html.slice(html.indexOf('<ol>'))
  return [...ol.slice(0, ol.indexOf('</ol>')).matchAll(/<li>(.*?)<\/li>/g)].map((x) => x[1])
}
const NO_SPA_CORE_BAD = [/self-proving affidavit as one packet/, /notary \(for the SPA\)/, /Complete the statutory self-proving affidavit/]

await check('Leftovers 1: OH and DC signing guides load their own steps from the official code (no "steps not loaded (TODO)", no "statute cite TODO" anywhere); no no-affidavit state (CA DC IL MD OH) gets the core affidavit/notary steps; OH cites R.C. 2107.18', () => {
  assert.deepEqual(listPacks().filter((p) => p.selfProvingAffidavit.type === 'none').map((p) => p.code).sort(), ['CA', 'DC', 'IL', 'MD', 'OH'])
  const need = {
    OH: ['R.C. 2107.03, 2107.06', 'R.C. 2107.15', '(R.C. 2107.03)', 'conscious presence', 'telephone, electronic or other distant communication', '(R.C. 2107.18)', '(R.C. 2107.07)'],
    DC: ['(D.C. Code § 18-103(2))', '(§ 18-104)', '(§ 18-103(1))', 'in the testator’s presence (§ 18-103(2))', '§ 18-908 procedure is for electronic wills'],
  }
  for (const [code, needles] of Object.entries(need)) {
    const p = packsByCode[code]
    assert.equal(p.signingGuideSteps?.length, 7, code)
    const joined = p.signingGuideSteps.join(' ')
    for (const n of needles) assert.ok(joined.includes(n), `${code} steps: ${n}`)
    // No affidavit or notary step: the only notary mention says none is needed.
    assert.ok(!joined.replace(/no notary is needed/g, '').includes('notary'), `${code}: notary step`)
    for (const extra of SURFACE_SETS) {
      const o = opts({ packId: p.id, ...extra })
      const g = renderSigningGuideHtml(o)
      assert.deepEqual(guideSteps(g), p.signingGuideSteps.map(escHtml), `${code} guide steps`)
      assert.ok(g.includes('skip the SPA step'), code)
      for (const [k, v] of Object.entries(renderedViews(p, extra))) {
        assert.ok(!/steps not loaded \(TODO\)/.test(v), `${code} ${k}: steps not loaded`)
        assert.ok(!/statute cite TODO/.test(v), `${code} ${k}: statute cite TODO`)
      }
    }
  }
  // OH: R.C. 2107.18 (admission to probate on the face of the will) replaces 'statute cite TODO'; the generic open item closes.
  const oh = packsByCode.OH
  assert.deepEqual(oh.selfProvingAffidavit.cites.map((c) => [c.cite, c.url]), [['Ohio Rev. Code § 2107.18', 'https://codes.ohio.gov/ohio-revised-code/section-2107.18']])
  assert.equal(m.spaNoneText(oh), 'Ohio has no self-proving affidavit procedure (see Ohio Rev. Code § 2107.18)')
  assert.ok(!oh.todos.some((t) => t.startsWith('selfProvingAffidavit.cites')))
  assert.ok(oh.todos.some((t) => t.includes("'No SPA'") && t.includes('absence')), 'absence-based no-SPA item stays open')
  assert.equal(oh.todos.length, 2)
  // No statute-cite TODO left in any pack's SPA text.
  for (const p of listPacks()) if (p.selfProvingAffidavit.type === 'none') assert.ok(!m.spaNoneText(p).includes('TODO'), p.code)
  // Signing batches 01-05 (2026-10-11): CA, IL and MD now load their own steps (checks "Signing batch 01" and
  // "Signing batches 02-05" below hold them to the QA F6 rule). Every no-affidavit state keeps saying so: step 1 and
  // step 6 say there is no affidavit and no notary, no in-person step calls for a notary, and the guide says
  // "skip the SPA step". MD's only notary mentions are in step 7's remote/electronic routes (§ 4-102(c)(5), (d)).
  for (const code of ['CA', 'IL', 'MD']) {
    const p = packsByCode[code]
    assert.equal(p.signingGuideSteps?.length, 7, code)
    assert.ok(/has no (notarized )?self-proving affidavit( for an in-person paper will)?, so there is no affidavit to print and no notary is needed/.test(p.signingGuideSteps[0]), `${code}: step 1 no affidavit`)
    assert.ok(p.signingGuideSteps[5].startsWith('No self-proving affidavit:'), `${code}: step 6 no affidavit`)
    const inPerson = code === 'MD' ? [...p.signingGuideSteps.slice(0, 6), p.signingGuideSteps[6].slice(0, p.signingGuideSteps[6].indexOf('Remote or electronic signing'))] : p.signingGuideSteps
    assert.ok(!inPerson.join(' ').replace(/no notary is needed|skip the notary step/g, '').includes('notary'), `${code}: notary step`)
    for (const extra of SURFACE_SETS) {
      const g = renderSigningGuideHtml(opts({ packId: p.id, ...extra }))
      const steps = guideSteps(g)
      assert.deepEqual(steps, p.signingGuideSteps.map(escHtml), `${code} guide steps`)
      for (const bad of NO_SPA_CORE_BAD) assert.ok(!steps.some((s) => bad.test(s)), `${code}: ${bad}`)
      assert.ok(g.includes(`not available in ${p.name} — skip the SPA step`), `${code}: skip the SPA step`)
      assert.ok(!g.includes('steps not loaded (TODO)'), `${code}: own steps, no core TODO marker`)
    }
  }
  // MD step 6 carries the pack's own no-affidavit sentence; the official § 4-102(c)(5)(iii) form text stays loaded.
  assert.ok(packsByCode.MD.signingGuideSteps[5].includes(m.spaNoneText(packsByCode.MD)), 'MD step 6 = spaNoneText')
  assert.equal(packsByCode.MD.remoteWitnessing.acknowledgmentForm.text, official('md-et-4-102-c5iii-2026-10-08.txt').trimEnd())
  // QA on #8: pin the official file itself, so a matching edit to both the file and the engine copy is caught
  // (sha256 of docs/research/official/md-et-4-102-c5iii-2026-10-08.txt as fetched from mgaleg.maryland.gov, 2026-10-08).
  assert.equal(createHash('sha256').update(readFileSync(new URL('./research/official/md-et-4-102-c5iii-2026-10-08.txt', import.meta.url))).digest('hex'), '7afda7b0ef969775547e017ce2dcc591bf0447cfaf2ab231a92d073b2da6fd38', 'MD official form file sha256')
  // Every pack now has its own steps: no core steps and no "steps not loaded (TODO)" marker anywhere.
  assert.deepEqual(listPacks().filter((p) => !p.signingGuideSteps?.length).map((p) => p.code), [])
  for (const p of listPacks()) for (const extra of SURFACE_SETS) for (const [k, v] of Object.entries(renderedViews(p, extra))) assert.ok(!/steps not loaded \(TODO\)/.test(v), `${p.code} ${k}: steps not loaded`)
  // The core fallback still works for a pack without steps: an affidavit state (VT, synthetic) gets the core
  // affidavit/notary steps and the TODO marker; a no-affidavit state (MD, synthetic) gets the no-affidavit core steps.
  withSyntheticPack({ ...structuredClone(packsByCode.VT), signingGuideSteps: undefined }, (vt) => {
    const g = renderSigningGuideHtml(opts({ packId: vt.id }))
    for (const bad of NO_SPA_CORE_BAD) assert.ok(guideSteps(g).some((s) => bad.test(s)), `VT core: ${bad}`)
    assert.ok(g.includes('Vermont-specific steps not loaded (TODO).'))
  })
  withSyntheticPack({ ...structuredClone(packsByCode.MD), signingGuideSteps: undefined }, (md) => {
    const g = renderSigningGuideHtml(opts({ packId: md.id }))
    const steps = guideSteps(g)
    for (const bad of NO_SPA_CORE_BAD) assert.ok(!steps.some((s) => bad.test(s)), `MD core: ${bad}`)
    assert.equal(steps[5], escHtml(`No self-proving affidavit: ${m.spaNoneText(md)}. Skip the affidavit step; no notary is needed for it. Keep each witness’s name and current address with the file in case the witnesses are needed to prove the will at probate.`))
    assert.ok(g.includes('Maryland-specific steps not loaded (TODO).'))
  })
  // VT keeps its 14 V.S.A. § 108 one-step acknowledgment in its own steps.
  assert.equal(packsByCode.VT.selfProvingAffidavit.type, 'one-step')
  assert.ok(packsByCode.VT.signingGuideSteps[5].startsWith('Self-proving:') && packsByCode.VT.signingGuideSteps[5].includes('§ 108'))
  assert.ok(packsByCode.TX.signingGuideSteps[5].startsWith('Self-proving affidavit') && packsByCode.TX.signingGuideSteps[5].includes('(§ 251.104(b)-(c))'))
  assert.ok(readFileSync(new URL('./research/DATA-CONFLICTS-2026-10-08.md', import.meta.url), 'utf8').includes('| 77 |'))
})

await check('Leftovers 2: VA § 64.2-452 caption blank (21), testator/witness signature lines (40) and "by_____" spacing match the official form text; every blank run in the rendered form follows the statute', () => {
  const s = getPack('us-va').selfProvingAffidavit
  const form = official('va-64.2-452-form-2026-10-08.txt').trimEnd()
  assert.deepEqual(s.venueCaption, form.split('\n').slice(0, 2))
  assert.equal(s.signatureLine, '_'.repeat(40))
  // Blank runs, in order: the statute's form with its three testator-name blanks replaced by the name token, vs the pack.
  const testatorBlanks = form.replace(/appeared _{21}, /, 'appeared {{TESTATOR}}, ').replace(/sworn, _{21}, the testator/, 'sworn, {{TESTATOR}}, the testator').replace(/before me by_{21}, the testator/, 'before me by {{TESTATOR}}, the testator')
  const runs = (t) => (t.match(/_+/g) ?? []).map((r) => r.length)
  const pack = [s.venueCaption.join('\n'), s.statutoryText, s.signatureLine, s.signatureLine, s.signatureLine, s.juratText, ...s.officerLines.slice(0, 3)].join('\n')
  assert.deepEqual(runs(pack), runs(testatorBlanks))
  // "by" directly before a blank has no space (statute: "sworn before me by_____________________ and").
  assert.deepEqual([...pack.matchAll(/\bby(\s*)_/g)].map((x) => x[1]), [...testatorBlanks.matchAll(/\bby(\s*)_/g)].map((x) => x[1]))
  assert.ok(s.juratText.includes('before me by {{TESTATOR}}, the testator') && s.juratText.includes(`sworn before me by${'_'.repeat(21)} and`))
  const html = renderWillHtml(opts({ packId: 'us-va', includeSelfProvingAffidavit: true }))
  const spa = html.slice(html.indexOf('<h2 class="closing">Self-Proving Affidavit</h2>'), html.indexOf('</article>'))
  const L40 = '_'.repeat(40)
  assert.ok(spa.includes(`<div class="sig-line"><p>${L40}</p><p class="muted">Testator</p></div>\n<div class="sig-line"><p>${L40}</p><p class="muted">Witness</p></div>\n<div class="sig-line"><p>${L40}</p><p class="muted">Witness</p></div>`))
  assert.ok(spa.includes(`COUNTY/CITY OF ${'_'.repeat(21)}</p>`))
  // Packs without a statutory signature line keep the generic 31-underscore lines (TX core model form).
  // (synthetic TX without guide steps, since TX's own guide now prints the form-not-loaded note; QA/Head #6)
  withSyntheticPack({ ...structuredClone(packsByCode.TX), signingGuideSteps: undefined }, () => {
    const tx = renderWillHtml(opts({ packId: 'us-tx', includeSelfProvingAffidavit: true }))
    assert.ok(tx.includes(`<div class="sig-line"><p>${'_'.repeat(31)}</p><p class="muted">Testator</p></div>`) && !tx.includes(L40))
  })
  // Validator: signatureLine must be underscores only.
  const va = structuredClone(getPack('us-va'))
  assert.ok(validateStatePack({ ...va, selfProvingAffidavit: { ...va.selfProvingAffidavit, signatureLine: 'Signature: ____' } }).some((e) => /signatureLine/.test(e)))
  assert.deepEqual(validateStatePack(va), [])
  // No VA open item was about these blanks; the count stays 6.
  assert.equal(getPack('us-va').todos.length, 6)
})

await check('Leftovers 3: no rendered view of any pack ends a rule with ".)." (DC "(§18-104).)" and 39 other interested-witness rules in the guide)', () => {
  let n = 0
  for (const p of listPacks()) {
    for (const extra of [...SURFACE_SETS, { interestedWitnessWarning: true }]) {
      for (const [k, v] of Object.entries(renderedViews(p, extra))) {
        assert.ok(!/\.\)\./.test(surfaceText(v)), `${p.code} ${k}: ".)."`)
        n++
      }
    }
  }
  assert.equal(n, 51 * (SURFACE_SETS.length + 1) * 7)
  const dc = renderSigningGuideHtml(opts({ packId: 'us-dc', interestedWitnessWarning: true }))
  assert.ok(dc.includes(`(practice preference; ${escHtml("Gift to an attesting witness is void except up to the witness's intestate share (§18-104)")}).</li>`))
  // The pack data is unchanged (display-only fix).
  assert.equal(packsByCode.DC.witnesses.interestedWitnessRule, "Gift to an attesting witness is void except up to the witness's intestate share (§18-104).")
})

await check('Leftovers 4: "RON" spelled out in the MO SPA cite and the MA route reason/remote note; MO § 474.548.3 witness rule in plain words; rewrites pinned to the batch text', () => {
  assert.deepEqual(packsByCode.MO.selfProvingAffidavit.cites.map((c) => c.cite), ['RSMo § 474.337', 'RSMo § 474.550 (electronic, remote online notarization)'])
  assert.equal(m.spaCiteText(packsByCode.MO), 'RSMo § 474.337; RSMo § 474.550 (electronic, remote online notarization)')
  assert.deepEqual(packsByCode.MA.scopeNotes.reasons, ['Spousal waiver/claim within six months of probate (M.G.L. c. 191 § 15).', 'Remote online notarization is barred for wills (c. 222 § 28(c)).'])
  assert.equal(packsByCode.MA.remoteWitnessing.note, 'No remote-witness statute; remote online notarization expressly barred for wills/codicils.')
  const mo = conditionalShown().find((r) => r.p.code === 'MO').shown
  assert.ok(mo.includes('if no self-proving affidavit is signed at the same time as the will, each witness must be a resident of a state and physically located in a state when signing'))
  assert.ok(!/residency\/location/.test(mo))
  // Outside Researchy's verbatim open items, no MO or MA view shows "RON".
  for (const code of ['MO', 'MA']) {
    const p = packsByCode[code]
    for (const extra of SURFACE_SETS) {
      for (const [k, v] of Object.entries(renderedViews(p, extra))) {
        let t = surfaceText(v)
        for (const todo of p.todos) t = t.split(todoDisplayText(todo)).join('')
        assert.ok(!/\bRON\b/.test(t), `${code} ${k}: RON`)
      }
    }
  }
  const saved = BATCH_02.MA.scopeNotes.reasons[1]
  try {
    BATCH_02.MA.scopeNotes.reasons[1] = `${saved} (changed)`
    assert.throws(() => m.leftoversLayer('MA'), /MA: batch scopeNotes.reasons\[1\] changed/)
  } finally {
    BATCH_02.MA.scopeNotes.reasons[1] = saved
  }
})

await check('Leftovers 5: KY, NV, NH and OK Conditions notes no longer repeat a cite the § 7 line already lists (IL still once); OK keeps §907(B)(1), which is not on the line', () => {
  const norm = (t) => t.replace(/§\s+/g, '§')
  const tokens = (cites) => cites.flatMap((c) => norm(m.citeDisplayText(c.cite)).match(/§\d[\w.:-]*|\b\d+[.:-]\d+(?:[.:-]\d+)*/g) ?? []).map((t) => t.replace(/[.:-]+$/, ''))
  const rows = conditionalShown()
  for (const code of ['KY', 'NV', 'NH', 'OK', 'IL']) {
    const { p, shown } = rows.find((r) => r.p.code === code)
    const toks = tokens(p.remoteWitnessing.cites)
    assert.ok(toks.length, code)
    for (const t of toks) assert.ok(!norm(shown).includes(t), `${code}: note repeats ${t}`)
  }
  const exact = {
    KY: "Electronic wills only: witnesses in the testator's electronic presence must be KY residents physically in KY; paper wills need physical presence.",
    NH: 'Sight-and-sound presence with a notarial officer who is the drafting NH attorney / supervised NH attorney / supervised paralegal; counterparts allowed; wills executed on/after 2020-03-23.',
    OK: 'Electronic wills only: witnesses in electronic presence, each a resident of a state and physically in a state at signing; remote online notary for self-proving (§907(B)(1)).',
  }
  for (const [code, text] of Object.entries(exact)) assert.equal(rows.find((r) => r.p.code === code).shown, text, code)
  // Line cites unchanged.
  assert.deepEqual(packsByCode.KY.remoteWitnessing.cites.map((c) => c.cite), ['2026 Ky. Acts ch. 134 §35', 'KRS 394.040'])
  assert.deepEqual(packsByCode.NH.remoteWitnessing.cites.map((c) => c.cite), ['RSA 551:2'])
  assert.deepEqual(packsByCode.OK.remoteWitnessing.cites.map((c) => c.cite), ['84 O.S. §905', '84 O.S. §902'])
  for (const code of ['KY', 'NH', 'OK']) assert.ok(m.plainRemoteNote(code), code)
})

await check('Leftovers 6: MD § 4-102(c)(5)(iii) acknowledgment form text loaded verbatim from the official page (both forms); "form not loaded" open item and guide TODO gone; MD shows 6 open items (+1 signing-steps item)', () => {
  const af = packsByCode.MD.remoteWitnessing.acknowledgmentForm
  assert.equal(af.text, official('md-et-4-102-c5iii-2026-10-08.txt').trimEnd())
  for (const n of ['(iii) An acknowledgement of the testator and the affidavits of the attesting witnesses before:', '1. A notary public, under seal,', 'The State of Maryland.', 'Before me, the undersigned notary public,', '__________ Seal ____________ Notary Public; or', '2. The supervising attorney,', 'Before me, the undersigned supervising attorney,', '____________ Supervising attorney.']) assert.ok(af.text.includes(n), n)
  assert.ok(!packsByCode.MD.todos.some((t) => t.startsWith('remoteWitnessing.acknowledgmentForm')))
  // Signing batches 02-05 add exactly one open item (Researchy's MD unverified line): 6 + 1.
  assert.equal(packsByCode.MD.todos.filter((t) => !t.startsWith('Researchy signing-steps batch-02-05 unverified list: ')).length, 6)
  assert.equal(packsByCode.MD.todos.length, 7)
  for (const extra of SURFACE_SETS) assert.ok(!renderSigningGuideHtml(opts({ packId: 'us-md', ...extra })).includes('Form text not loaded'))
  // A pack with a form label but no text still shows the TODO (renderer path kept).
  const md = structuredClone(packsByCode.MD)
  withSyntheticPack({ ...md, remoteWitnessing: { ...md.remoteWitnessing, acknowledgmentForm: { ...md.remoteWitnessing.acknowledgmentForm, text: null } } }, () => {
    assert.ok(renderSigningGuideHtml(opts({ packId: 'us-md' })).includes('Form text not loaded (TODO)'))
  })
  for (const r of ['| 77 |', '| 78 |', '| 79 |', '| 80 |', '| 81 |', '| 82 |', '| 83 |']) assert.ok(readFileSync(new URL('./research/DATA-CONFLICTS-2026-10-08.md', import.meta.url), 'utf8').includes(r), `DATA-CONFLICTS ${r}`)
})

// QA F6 (HR19 on PR #4 @ 90ee12d): OH 1, OH 3, DC 3, DC 6 and DC 7 had neither a cite nor a "(practice)" label.
// Every OH/DC step must carry a statute cite or a "(practice)" / "(practice; …)" label, and every section number a step
// cites must be one of the official sections fetched for this PR (no invented cites). CA, IL, MD: the no-affidavit step
// this PR added must carry the pack's own statute cite.
const F6_FETCHED = { OH: ['2107.03', '2107.06', '2107.07', '2107.15', '2107.18'], DC: ['18-103', '18-104', '18-908'] }
const F6_CITE = { OH: /\bR\.C\. \d{4}\.\d{2}\b/, DC: /§ ?18-\d{3}\b/ }
const F6_SECTION = { OH: /\b\d{4}\.\d{2}\b/g, DC: /\b\d{2}-\d{3}\b/g }
const F6_PRACTICE = /\(practice[;)]/
await check('QA F6: every OH and DC signing-guide step carries a statute cite (fetched official sections only) or a "(practice)" label; CA/IL/MD no-affidavit step carries the pack cite', () => {
  const bad = []
  for (const code of ['OH', 'DC']) {
    const steps = packsByCode[code].signingGuideSteps
    assert.equal(steps?.length, 7, code)
    steps.forEach((step, i) => {
      if (!F6_CITE[code].test(step) && !F6_PRACTICE.test(step)) bad.push(`${code} ${i + 1}: no cite or (practice): ${step.slice(0, 50)}…`)
      for (const sec of step.match(F6_SECTION[code]) ?? []) if (!F6_FETCHED[code].includes(sec)) bad.push(`${code} ${i + 1}: cites ${sec}, not a fetched official section`)
    })
    // The rendered guide shows exactly these steps.
    for (const extra of SURFACE_SETS) assert.deepEqual(guideSteps(renderSigningGuideHtml(opts({ packId: packsByCode[code].id, ...extra }))), steps.map(escHtml), code)
  }
  assert.deepEqual(bad, [])
  for (const code of ['CA', 'IL', 'MD']) {
    const p = packsByCode[code]
    const step = guideSteps(renderSigningGuideHtml(opts({ packId: p.id })))[5]
    assert.ok(step.startsWith('No self-proving affidavit:'), code)
    assert.ok(p.selfProvingAffidavit.cites.length > 0 && p.selfProvingAffidavit.cites.every((c) => step.includes(escHtml(c.cite))), `${code}: no-affidavit step carries the pack cite`)
  }
})

// Signing batch 01 (Researchy 2026-10-11; the owner approved 2026-10-11, relayed by Head).
// Extends QA F6 to CA, TX, FL, NY, PA, IL, GA, NC, MI: every step carries a statute cite or a "(practice)" label, and
// every section a step cites is one Researchy lists as read for this batch (docs/research/will-signing-steps/batch-01.md
// "Sources" lines). Also: the pack steps equal the research JSON; each unverified item is an open todo; the steps agree
// with the pack's affidavit type, remote-witnessing status and holographic blocks; MD/OH/DC guides are unchanged.
const SB01 = JSON.parse(readFileSync(new URL('./research/will-signing-steps/batch-01.json', import.meta.url), 'utf8'))
const SB01_UNVERIFIED = JSON.parse(readFileSync(new URL('./research/will-signing-steps/batch-01-unverified.json', import.meta.url), 'utf8'))
const SB01_FETCHED = {
  CA: ['6110', '6112', '8220'],
  TX: ['251.051', '251.103', '251.104', '251.1045', '254.002'],
  FL: ['732.502', '732.503', '732.504', '732.522', '117.285'],
  NY: ['3-2.1', '3-3.2', '3-6.6', '1406'],
  PA: ['2502', '3132', '3132.1'],
  IL: ['5/4-3', '5/4-6', '5/6-4', '6/5-5', '6/15-10'],
  GA: ['53-4-20', '53-4-22', '53-4-23', '53-4-24'],
  NC: ['31-3.3', '31-10', '31-11.6', '31-73'],
  MI: ['700.1202', '700.2502', '700.2504', '700.2505'],
}
const SB01_SECTION = {
  CA: /\b(?:6\d{3}|8\d{3})\b/g,
  TX: /\b25\d\.\d{3,4}\b/g,
  FL: /\b(?:732|117)\.\d{3}\b/g,
  NY: /\b3-\d\.\d+\b|\b1406\b/g,
  PA: /\b(?:2\d{3}|3\d{3})(?:\.\d+)?\b/g,
  IL: /\b[56]\/\d+-\d+\b/g,
  GA: /\b53-\d+-\d+\b/g,
  NC: /\b31-\d+(?:\.\d+)?\b/g,
  MI: /\b700\.\d{4}\b/g,
}
// Any "§ <number>" / "MCL <number>" / "ILCS <number>" token must also be caught by the state's section pattern.
const SB01_ANY_CITE = /(?:§|MCL|ILCS)\s?(\d[\w./-]*\d)/g
const OH_DC_GUIDES_SHA256 = 'c286eff69f8a874dc574ca49ff7b8aefa1dad4c82c4cccea6d11e118015044f1' // main a18cd50, all SURFACE_SETS (MD moved to batch 02; see Leftovers 1)
await check('Signing batch 01: CA TX FL NY PA IL GA NC MI load their own 7 steps (= research JSON); every step has a fetched statute cite or a "(practice)" label (QA F6 rule); unverified items stay open; steps agree with affidavit type, remote status and holographic blocks; OH/DC unchanged', async () => {
  const { createHash } = await import('node:crypto')
  assert.deepEqual(Object.keys(SB01).sort(), Object.keys(SB01_FETCHED).sort())
  const bad = []
  for (const [code, json] of Object.entries(SB01)) {
    const p = packsByCode[code]
    assert.deepEqual(p.signingGuideSteps, json, `${code}: pack steps = research JSON`)
    assert.equal(json.length, 7, code)
    json.forEach((step, i) => {
      const secs = step.match(SB01_SECTION[code]) ?? []
      if (!secs.length && !F6_PRACTICE.test(step)) bad.push(`${code} ${i + 1}: no cite or (practice): ${step.slice(0, 50)}…`)
      for (const sec of secs) if (!SB01_FETCHED[code].includes(sec)) bad.push(`${code} ${i + 1}: cites ${sec}, not a section read for the batch`)
      for (const [, tok] of step.matchAll(SB01_ANY_CITE)) {
        const base = tok.replace(/\(.*$/, '')
        if (!(base.match(SB01_SECTION[code]) ?? []).length) bad.push(`${code} ${i + 1}: cite token ${tok} outside the state's statutes`)
      }
      // No step speaks to handwritten wills (holographic blocks and the NY/MD military rule live in the engine).
      if (/holograph|handwritten will/i.test(step)) bad.push(`${code} ${i + 1}: mentions holographic wills`)
    })
    // Ask-aloud step is the shared, practice-labelled text.
    assert.equal(json[2], packsByCode.OH.signingGuideSteps[2], `${code}: shared ask-aloud step`)
    // Affidavit availability matches the pack.
    const spa = p.selfProvingAffidavit.type
    if (spa === 'none') assert.ok(json[5].startsWith('No self-proving affidavit') && json[0].includes('no affidavit to print and no notary is needed'), code)
    else if (spa === 'witness-affidavit') assert.ok(json[5].startsWith('Witness affidavit only'), code)
    else assert.ok(/^Self-pro(ving|of)\b/.test(json[5]), `${code}: step 6 is the affidavit step (${spa})`)
    // Remote/electronic sentence matches the pack's remote-witnessing status.
    const rw = p.remoteWitnessing.status
    if (rw === 'not-allowed') assert.ok(/Remote or electronic signing: not available/.test(json[6]), `${code}: remote ${rw}`)
    else assert.ok(/Remote or electronic signing (is available|only through)/.test(json[6]), `${code}: remote ${rw}`)
    // Unverified items stay open todos (FL: "None for the steps").
    const items = code === 'FL' ? [] : SB01_UNVERIFIED[code]
    assert.ok(code === 'FL' ? SB01_UNVERIFIED.FL[0].startsWith('None for the steps') : items.length > 0, code)
    for (const t of items) assert.ok(p.todos.includes(`Researchy signing-steps batch-01 unverified list: ${t}`), `${code}: open item ${t}`)
    assert.equal(p.todos.filter((t) => t.startsWith('Researchy signing-steps batch-01')).length, items.length, code)
    for (const extra of SURFACE_SETS) {
      const g = renderSigningGuideHtml(opts({ packId: p.id, ...extra }))
      assert.deepEqual(guideSteps(g), json.map(escHtml), `${code} guide`)
      assert.ok(!g.includes('steps not loaded (TODO)'), `${code}: core TODO marker`)
    }
  }
  assert.deepEqual(bad, [])
  // Witness ages stated in steps match the pack (TX, GA: 14).
  for (const code of ['TX', 'GA']) assert.ok(SB01[code][1].includes('14 or older') && /14/.test(packsByCode[code].witnesses.qualifications), code)
  // FL is still blocked for holographic wills; NY holographic still needs the military conditions.
  assert.equal(levelOf(evaluateHolographic(holo('us-fl', { holographicDated: true })), 'holo-block-florida'), 'block')
  assert.ok(hasBlockingIssues(allDraftIssues(holo('us-fl', { holographicDated: true }))))
  assert.equal(levelOf(evaluateHolographic(holo('us-ny', { holographicDated: true })), 'holo-block-military'), 'block')
  // OH and DC guides are byte-identical to main a18cd50 in every surface set.
  const guides = ['OH', 'DC'].map((c) => [c, SURFACE_SETS.map((s) => guideSteps(renderSigningGuideHtml(opts({ packId: packsByCode[c].id, ...s }))))])
  assert.equal(createHash('sha256').update(JSON.stringify(guides)).digest('hex'), OH_DC_GUIDES_SHA256)
  assert.ok(readFileSync(new URL('./research/SIGNING-STEPS-BATCH-01-2026-10-11.md', import.meta.url), 'utf8').includes('| S1 |'))
})

// Signing batches 02-05 (Researchy 2026-10-11; the owner approved 2026-10-11, relayed by Head):
// the other 39 states. Same rules as "Signing batch 01" (QA F6 extended): pack steps = research JSON (and batches 1-5
// together = all-48.json); every step has a statute cite or a "(practice)" label; every section token a step cites is
// in the state's list below (built from Researchy's per-state "Source:" line, saved as batch-02-05-sources.json) or in
// the FLAGGED list (cited by Researchy but not in that state's sources or marked "not reread"; reported for the owner, not
// edited); unverified items stay open; step 6 matches the affidavit type and officer rule; step 7 matches remote status.
const SB25 = Object.assign({}, ...['02', '03', '04', '05'].map((b) => JSON.parse(readFileSync(new URL(`./research/will-signing-steps/batch-${b}.json`, import.meta.url), 'utf8'))))
const SB25_UNVERIFIED = JSON.parse(readFileSync(new URL('./research/will-signing-steps/batch-02-05-unverified.json', import.meta.url), 'utf8'))
const SB25_SOURCES = JSON.parse(readFileSync(new URL('./research/will-signing-steps/batch-02-05-sources.json', import.meta.url), 'utf8'))
const ALL48 = JSON.parse(readFileSync(new URL('./research/will-signing-steps/all-48.json', import.meta.url), 'utf8'))
const SB25_ALLOWED = {"AZ": ["14-2502", "14-2504", "14-2505", "14-2518", "14-2519"], "WA": ["11.12.020", "11.12.160", "11.20.020"], "MA": ["2-502", "2-504", "2-505", "28"], "TN": ["32-1-103", "32-1-104", "32-2-110"], "IN": ["29-1-21-4", "29-1-5-2", "29-1-5-3", "29-1-5-3.1"], "MO": ["474.320", "474.330.2", "474.337", "474.548.1", "474.548.3", "474.550"], "MD": ["4-102", "5-303"], "WI": ["853.03", "853.04", "853.07"], "CO": ["15-11-1305", "15-11-502", "15-11-503", "15-11-504", "15-11-505"], "MN": ["524.2-502", "524.2-503", "524.2-504", "524.2-505"], "NJ": ["3B:3-2", "3B:3-3", "3B:3-4", "3B:3-5", "3B:3-8"], "KY": ["35", "37", "394.040", "394.210", "394.225"], "SC": ["62-2-502", "62-2-503", "62-2-504"], "AL": ["43-8-131", "43-8-132", "43-8-134"], "LA": ["1574", "1575", "1576", "1581", "2887", "2891", "35:623"], "OR": ["112.235", "112.238", "112.245", "113.055"], "OK": ["143", "144", "41", "55", "56", "905", "907"], "CT": ["45a-251", "45a-258", "45a-285"], "UT": ["75-2-1405", "75-2-502", "75-2-504", "75-2-505"], "NV": ["133.040", "133.050", "133.060", "133.085", "133.088"], "IA": ["633.279", "633.280", "633.281"], "AR": ["28-25-102", "28-25-103", "28-25-106"], "KS": ["59-604", "59-606"], "MS": ["91-5-1", "91-5-9", "91-7-7", "91-7-9"], "NM": ["45-2-502", "45-2-504", "45-2-505"], "NE": ["30-2327", "30-2329", "30-2330"], "ID": ["15-2-1105", "15-2-1108", "15-2-502", "15-2-504", "15-2-505"], "WV": ["41-1-3", "41-2-1", "41-5-15"], "HI": ["560:2-502", "560:2-503", "560:2-504", "560:2-505"], "NH": ["551:2", "551:3"], "ME": ["2-502", "2-503", "2-504"], "MT": ["72-2-522", "72-2-523", "72-2-524", "72-2-525"], "RI": ["33-5-5", "33-6-1", "33-7-26"], "DE": ["1305", "202", "203"], "SD": ["29A-2-502", "29A-2-503", "29A-2-504", "29A-2-505"], "ND": ["30.1-08-02", "30.1-08-04", "30.1-08-05", "30.1-37-04", "30.1-37-06"], "AK": ["13.12.502", "13.12.504", "13.12.505"], "VT": ["10", "108", "5"], "WY": ["2-6-112", "2-6-114"]}
const SB25_FLAGGED = {"KY": ["423.455"], "WA": ["11.12.400", "11.12.491"], "NJ": ["46:14-6.1"], "LA": ["1493", "1573", "1582", "2336"], "WI": ["1-11"]}
const SB25_TOK = /\d+[A-Za-z]?(?:[.:\-/]\d+[A-Za-z]?)+/g
const SB25_SING = /(?:§§?|arts?\.)\s?(\d+[A-Za-z]?)\b(?![.:\-/]\d)/g
const sb25Tokens = (step) => [...(step.match(SB25_TOK) ?? []).filter((t) => !/^\d{4}-\d{2}-\d{2}$/.test(t)), ...[...step.matchAll(SB25_SING)].map((x) => x[1])]
await check('Signing batches 02-05: the other 39 states load their own 7 steps (= research JSON; batches 1-5 = all-48.json); every step has a statute cite from the state\'s listed sources (or a pinned flagged cite) or a "(practice)" label; unverified items stay open; steps agree with affidavit type, officer rule, remote status and holographic blocks', () => {
  assert.equal(Object.keys(SB25).length, 39)
  assert.deepEqual({ ...SB01, ...SB25 }, ALL48)
  assert.deepEqual(Object.keys(ALL48).sort(), STATE_CODES.filter((c) => !['VA', 'OH', 'DC'].includes(c)).sort())
  assert.deepEqual(Object.keys(SB25_SOURCES).sort(), Object.keys(SB25).sort())
  const bad = []
  for (const [code, json] of Object.entries(SB25)) {
    const p = packsByCode[code]
    // LA step 1 is shown without the attorney routing (owner, 2026-10-13); every other step equals the research JSON.
    assert.deepEqual(p.signingGuideSteps, json, `${code}: pack steps = research JSON`)
    assert.equal(json.length, 7, code)
    json.forEach((step, i) => {
      const toks = sb25Tokens(step)
      if (!toks.length && !F6_PRACTICE.test(step)) bad.push(`${code} ${i + 1}: no cite or (practice): ${step.slice(0, 50)}…`)
      for (const t of toks) if (!SB25_ALLOWED[code].includes(t) && !(SB25_FLAGGED[code] ?? []).includes(t)) bad.push(`${code} ${i + 1}: cites ${t}, not in the state's sources`)
      if (/holograph|handwritten will/i.test(step)) bad.push(`${code} ${i + 1}: mentions holographic wills`)
    })
    for (const t of SB25_ALLOWED[code]) if (!/^\d{1,3}$/.test(t)) assert.ok(SB25_SOURCES[code].includes(t) || SB25_SOURCES[code].includes(t.replace(/[.-][^.-]*$/, '')) || SB25_SOURCES[code].match(/ch\.|chapter|Title|to -|-\.\d|, -/i), `${code}: allowed ${t} not traceable to the Source line`)
    // LA (notarial testament, civil law) uses step 3 for the dating rule (art. 1576); every other state shares ask-aloud.
    if (code === 'LA') assert.ok(json[2].startsWith('The testament must be in writing and dated (La. C.C. art. 1576)'))
    else assert.equal(json[2], packsByCode.OH.signingGuideSteps[2], `${code}: shared ask-aloud step`)
    const spa = p.selfProvingAffidavit
    if (spa.type === 'none') assert.ok(json[5].startsWith('No self-proving affidavit') && json[0].includes('no affidavit to print and no notary is needed'), code)
    else if (spa.type === 'witness-affidavit') assert.ok(/^(Witness (affidavit|statement) only|Self-proving declaration)/.test(json[5]), `${code}: witness affidavit`)
    else assert.ok(/^Self-proving\b/.test(json[5]), `${code}: step 6 is the affidavit step (${spa.type})`)
    if (spa.officerRequired === 'either') assert.ok(/penalty of perjury/.test(json[5]) && /(officer|administer oaths)/.test(json[5]), `${code}: officer either`)
    if (spa.officerRequired === false) assert.ok(json[5].includes('no notary or officer'), `${code}: no officer`)
    const rw = p.remoteWitnessing.status
    if (rw === 'not-allowed') assert.ok(/Remote( or electronic)? signing: not available/.test(json[6]), `${code}: remote ${rw}`)
    else if (rw !== 'unknown') assert.ok(!/Remote( or electronic)? signing: not available/.test(json[6]), `${code}: remote ${rw}`)
    const items = SB25_UNVERIFIED[code] ?? []
    assert.ok(code === 'NH' ? !SB25_UNVERIFIED.NH : items.length === 1, code)
    for (const t of items) assert.ok(p.todos.includes(`Researchy signing-steps batch-02-05 unverified list: ${t}`), `${code}: open item`)
    assert.equal(p.todos.filter((t) => t.startsWith('Researchy signing-steps batch-02-05')).length, items.length, code)
    for (const extra of SURFACE_SETS) assert.deepEqual(guideSteps(renderSigningGuideHtml(opts({ packId: p.id, ...extra }))), json.map(escHtml), `${code} guide`)
  }
  assert.deepEqual(bad, [])
  // Officer "either" stays for NV and OK; VT keeps its § 108 one-step acknowledgment.
  assert.deepEqual(['NV', 'OK'].map((c) => packsByCode[c].selfProvingAffidavit.officerRequired), ['either', 'either'])
  assert.equal(packsByCode.VT.selfProvingAffidavit.type, 'one-step')
  // Holographic blocks unchanged in batch 2-5 states that block (e.g. AL, MA, CT): every not-valid pack still blocks.
  for (const code of Object.keys(SB25)) if (packsByCode[code].holographic.status === 'not-valid') assert.ok(hasBlockingIssues(allDraftIssues(holo(packsByCode[code].id, { holographicDated: true }))), `${code}: holo block`)
  assert.equal(levelOf(evaluateHolographic(holo('us-md', { holographicDated: true })), 'holo-block-military'), 'block')
  assert.ok(readFileSync(new URL('./research/SIGNING-STEPS-BATCH-02-05-2026-10-11.md', import.meta.url), 'utf8').includes('| S4 |'))
})

// QA/Head rulings on PR #6 (2026-10-11): (1) FL step 7 follows Fla. Stat. § 117.285(4); (2) no state whose guide
// names its own self-proving form prints the generic UPC model affidavit, and no guide contradicts its printed
// affidavit; (3) CA, GA and NY keep a "Cloudflare challenge page" open item until Researchy refetches.
const FL_117_285_4 = 'Each remote witness must verbally confirm being a resident of, and physically located in, the United States or a U.S. territory at the time of witnessing (§ 117.285(4)).'
await check('QA/Head #6: FL step 7 pins § 117.285(4) wording; no own-guide state prints the generic model affidavit and no guide contradicts its printed affidavit; CA/GA/NY challenge-page items open', () => {
  const fl = packsByCode.FL.signingGuideSteps[6]
  assert.ok(fl.endsWith(FL_117_285_4), 'FL step 7 § 117.285(4) wording')
  assert.ok(!fl.includes('confirms being in the United States'))
  for (const p of listPacks()) {
    const spa = p.selfProvingAffidavit
    const will = renderWillHtml(opts({ packId: p.id, includeSelfProvingAffidavit: true }))
    const steps = p.signingGuideSteps ?? []
    if (!steps.length) continue
    // Own guide => never the generic UPC model form.
    assert.ok(!will.includes('data-spa="core-model"'), `${p.code}: generic model affidavit printed under an own guide`)
    const affidavitStep = steps.find((s) => /^(Self-pro|Witness (affidavit|statement) only|No self-proving affidavit|Self-proving declaration)/.test(s)) ?? ''
    if (spa.type === 'none') {
      assert.ok(will.includes('data-spa="none"') && !will.includes('<h2 class="closing">Self-Proving'), `${p.code}: no-affidavit state prints an affidavit`)
    } else {
      assert.ok(/<h2 class="closing">Self-Proving/.test(will) && !will.includes('data-spa="none"'), `${p.code}: affidavit state prints none`)
      if (affidavitStep) assert.ok(!affidavitStep.startsWith('No self-proving affidavit'), `${p.code}: guide says no affidavit, will prints one`)
      // The "form not loaded" note names the same statute the guide's affidavit step cites.
      if (will.includes('data-spa="form-not-loaded"')) {
        const sec = (spa.cites[0]?.cite.match(/\d[\d.:-]*\d/g) ?? []).pop()
        assert.ok(sec && steps.join(' ').includes(sec), `${p.code}: note cite ${sec} not in guide`)
        assert.ok(will.includes(`${p.name} self-proving affidavit form not loaded — use the statutory form named in the signing guide (`), p.code)
        const note = will.slice(will.indexOf('data-spa="form-not-loaded"'), will.indexOf('</p>', will.indexOf('data-spa="form-not-loaded"')))
        assert.ok(note.includes(`(${escHtml(m.citeListText(spa.cites))})`), `${p.code}: note cites the pack SPA cites`)
      }
    }
  }
  for (const code of ['TX', 'FL', 'GA', 'NC', 'MI', 'PA']) assert.ok(renderWillHtml(opts({ packId: packsByCode[code].id, includeSelfProvingAffidavit: true })).includes('data-spa="form-not-loaded"'), `${code}: form-not-loaded note`)
  for (const code of ['CA', 'GA', 'NY']) assert.ok(packsByCode[code].todos.includes('Signing-steps batch-01 cites not independently checked: snapshot was a Cloudflare challenge page (keep until Researchy refetches).'), code)
  for (const code of ['TX', 'FL', 'PA', 'IL', 'NC', 'MI']) assert.ok(!packsByCode[code].todos.some((t) => t.includes('Cloudflare challenge page')), code)
})

// QA HR19 on #8 @ cfadc89: 2025 La. Acts No. 30 removed the testator's declaration from La. C.C. art. 1576; the
// declaration matters only for the C.C.P. art. 2887(A)(1) self-proving form. LA step 4 must not cite 1576 for it.
await check('QA #8: LA step 4 ties the testator\'s declaration to the self-proving form (La. C.C.P. art. 2887(A)(1)), not to La. C.C. art. 1576', () => {
  const step = packsByCode.LA.signingGuideSteps[3]
  const sentences = step.split(/(?<=\)\.|[a-z]{3}\.)\s+(?=[A-Z])/) // sentence ends: "…)." or a 3+-letter word; not "La.", "No.", "C.C."
  const decl = sentences.filter((x) => /declares or signifies/.test(x))
  assert.equal(decl.length, 1, 'one declaration sentence')
  assert.ok(decl[0].includes('needed only for the self-proving form') && decl[0].includes('(La. C.C.P. art. 2887(A)(1))'), 'declaration -> 2887(A)(1)')
  assert.ok(!/1576/.test(decl[0]), 'declaration must not cite art. 1576')
  assert.ok(sentences[0].startsWith('The testator signs the testament before the notary') && sentences[0].includes('(La. C.C. art. 1576(A))'))
  assert.ok(!/declare/.test(sentences[0]), 'the 1576(A) sentence has no declaration requirement')
  assert.ok(readFileSync(new URL('./research/SIGNING-STEPS-BATCH-02-05-2026-10-11.md', import.meta.url), 'utf8').includes('| S10 |'))
})

await check('PA: witnesses.count 0 for validity, but the drafter recommends 2 and does not block at 2', () => {
  const pa = getPack('us-pa')
  assert.equal(pa.witnesses.count, 0)
  const o = opts({ packId: 'us-pa' })
  assert.equal(o.witnessCount, 2)
  assert.ok(!ids(evaluateJurisdiction(o)).includes('witness-below-floor'))
  assert.ok(m.recommendedWitnessCount(pa) === 2 && m.effectiveWitnessCount(pa) === 0)
})

// ---------------------------------------------------------------- holographic: blocks
await check('Holographic BLOCK in a not-valid state (Ohio) — rendered as blocked', () => {
  const o = holo('us-oh', { holographicDated: true })
  const issues = evaluateHolographic(o)
  assert.equal(levelOf(issues, 'holo-block-not-valid'), 'block')
  assert.ok(hasBlockingIssues(allDraftIssues(o)))
  const html = renderWillHtml(o)
  assert.ok(html.includes('data-holographic="blocked"'))
  assert.ok(html.includes('HOLOGRAPHIC PATH BLOCKED — Ohio'))
})

await check('Holographic ALWAYS blocked in Florida (domicile FL; FL signed in a valid state; VA domiciliary signing in FL)', () => {
  for (const o of [
    holo('us-fl', { holographicDated: true }),
    holo('us-fl', { holographicSignedIn: 'VA', holographicDated: true }),
    holo('us-va', { holographicSignedIn: 'FL', holographicDated: true }),
  ]) {
    const issues = evaluateHolographic(o)
    assert.deepEqual(ids(issues), ['holo-block-florida'])
    assert.equal(issues[0].level, 'block')
    assert.ok(issues[0].message.includes('§732.502(2)'))
  }
})

await check('NY and MD: blocked without military conditions; strong warning (no block) when met', () => {
  for (const c of ['us-ny', 'us-md']) {
    const without = evaluateHolographic(holo(c, { holographicDated: true }))
    assert.equal(levelOf(without, 'holo-block-military'), 'block', c)
    const withMil = evaluateHolographic(holo(c, { holographicDated: true, holographicMilitaryConditionsMet: true }))
    assert.equal(levelOf(withMil, 'holo-military-strong'), 'warn-strong', c)
    assert.ok(!withMil.some((i) => i.level === 'block'), c)
    const mil = withMil.find((i) => i.id === 'holo-military-strong').message
    assert.ok(mil.includes('discharge'), c)
    // The owner, 2026-10-13: only the review sentence is removed; the rest of the warning is unchanged.
    assert.ok(!/Attorney sign[-]off required/.test(mil), c)
    assert.match(mil, /^STRONG WARNING \([^)]+\): handwritten will relies on the military\/mariner exception and expires on its own terms\. .+ \[[^\]]+\]$/, c)
  }
})

await check('Other-state-route holographic warning (owner, 2026-10-13): only the review phrase is removed; the rest is unchanged', () => {
  for (const [c, at] of [['us-il', 'VA'], ['us-ct', 'CA']]) {
    const m = evaluateHolographic(holo(c, { holographicSignedIn: at, holographicDated: true })).find((i) => i.id === 'holo-other-state-route').message
    assert.ok(!/sign[-]off/i.test(m), c)
    assert.match(m, /^STRONG WARNING: .+ does not recognize handwritten wills on its own\. This one could be valid only through .+'s rule recognizing wills valid where executed \(.+\): .+ Limits apply \(e\.g\. narrower savers and real property elsewhere\)\. \[[^\]]+\]$/, c)
  }
})

// ---------------------------------------------------------------- holographic: other-state route
await check('STRONG WARNING when valid only via another state’s recognition rule (IL←VA, CT←CA); GA/DC stay blocked', () => {
  const il = evaluateHolographic(holo('us-il', { holographicSignedIn: 'VA', holographicDated: true }))
  assert.equal(levelOf(il, 'holo-other-state-route'), 'warn-strong')
  assert.ok(!il.some((i) => i.level === 'block'))
  assert.ok(ids(il).includes('holo-probate-proof'), 'checks run against the signing state law')
  const ct = evaluateHolographic(holo('us-ct', { holographicSignedIn: 'CA', holographicDated: true }))
  assert.equal(levelOf(ct, 'holo-other-state-route'), 'warn-strong')
  const ga = evaluateHolographic(holo('us-ga', { holographicSignedIn: 'VA', holographicDated: true }))
  assert.equal(levelOf(ga, 'holo-block-not-valid'), 'block')
  assert.ok(ga[0].message.includes('own-law-required'))
  const dc = evaluateHolographic(holo('us-dc', { holographicSignedIn: 'VA', holographicDated: true }))
  assert.equal(levelOf(dc, 'holo-block-not-valid'), 'block')
  // Kept per Head 2026-10-08 (pending the owner): DC/GA/RI/VT holographic wills block on their own law. RI and VT
  // block even though an unverified military privilege exists (no military warn path for them).
  for (const c of ['us-dc', 'us-ga', 'us-ri', 'us-vt']) {
    const r = evaluateHolographic(holo(c, { holographicDated: true, holographicMilitaryConditionsMet: true }))
    assert.equal(levelOf(r, 'holo-block-not-valid'), 'block', c)
    assert.ok(!r.some((i) => i.level === 'warn-strong'), c)
  }
  for (const c of ['us-ri', 'us-vt']) {
    assert.ok(evaluateHolographic(holo(c, { holographicDated: true })).find((i) => i.id === 'holo-block-not-valid').message.includes('UNVERIFIED'), c)
    // QA N1, ruled by Head 2026-10-08 (relaying the owner): signed in a valid state, RI/VT get the STRONG WARNING
    // through their recognition statutes (RI §33-5-7, VT 14 V.S.A. §112), not a block.
    const elsewhere = evaluateHolographic(holo(c, { holographicSignedIn: 'VA', holographicDated: true }))
    assert.equal(levelOf(elsewhere, 'holo-other-state-route'), 'warn-strong', c)
    assert.ok(!elsewhere.some((i) => i.level === 'block'), c)
  }
  assert.ok(evaluateHolographic(holo('us-ri', { holographicSignedIn: 'VA', holographicDated: true })).find((i) => i.id === 'holo-other-state-route').message.includes('33-5-7'))
  assert.ok(evaluateHolographic(holo('us-vt', { holographicSignedIn: 'VA', holographicDated: true })).find((i) => i.id === 'holo-other-state-route').message.includes('112'))
  // Other-state route never rescues a typed-text defect under the signing state's entirely-handwritten rule.
  const ilTyped = evaluateHolographic(holo('us-il', { holographicSignedIn: 'VA', holographicDated: true, holographicHasTypedText: true }))
  assert.equal(levelOf(ilTyped, 'holo-typed-text'), 'block')
})

// ---------------------------------------------------------------- holographic: valid-state warnings
await check('Valid-state WARN with date, typed-text, signature and probate-proof checks', () => {
  const va = evaluateHolographic(holo('us-va', { holographicDated: true }))
  assert.equal(levelOf(va, 'holo-valid-state'), 'warn')
  assert.ok(!va.some((i) => i.level === 'block'))
  assert.ok(va.find((i) => i.id === 'holo-probate-proof').message.includes('two disinterested witnesses'))
  assert.equal(levelOf(evaluateHolographic(holo('us-va', { holographicDated: true, holographicHasTypedText: true })), 'holo-typed-text'), 'block')
  assert.equal(levelOf(evaluateHolographic(holo('us-mi')), 'holo-date-missing'), 'block')
  assert.equal(levelOf(evaluateHolographic(holo('us-nv')), 'holo-date-missing'), 'block')
  assert.equal(levelOf(evaluateHolographic(holo('us-ok')), 'holo-date-missing'), 'block')
  assert.equal(levelOf(evaluateHolographic(holo('us-ca')), 'holo-date-missing'), 'warn')
  assert.equal(levelOf(evaluateHolographic(holo('us-ne')), 'holo-date-missing'), 'warn')
  assert.equal(levelOf(evaluateHolographic(holo('us-ca', { holographicDated: true, holographicHasTypedText: true })), 'holo-typed-text'), 'warn')
  assert.equal(levelOf(evaluateHolographic(holo('us-nc', { holographicDated: true, holographicHasTypedText: true })), 'holo-typed-text'), 'warn')
  assert.equal(levelOf(evaluateHolographic(holo('us-pa', { holographicDated: true })), 'holo-signature-at-end'), 'warn')
  assert.ok(!evaluateHolographic(holo('us-va', { holographicDated: false })).some((i) => i.id === 'holo-date-missing'))
  assert.equal(levelOf(evaluateHolographic(holo('us-va', { holographicDated: false })), 'holo-date-advisable'), 'warn')
  assert.deepEqual(evaluateHolographic(opts({ packId: 'us-oh' })), [], 'attested path has no holographic flags')
  const html = renderWillHtml(holo('us-va', { holographicDated: true }))
  assert.ok(html.includes('data-holographic="allowed-with-warnings"'))
})

await check('QA F2: undated handwritten will in a valid state with no statutory date rule gets the "date advisable" warning (TX, AZ, all 21); dated does not; CA/NE warn and MI/NV/OK block unchanged', () => {
  const tx = evaluateHolographic(holo('us-tx'))
  const adv = tx.find((i) => i.id === 'holo-date-advisable')
  assert.ok(adv && adv.level === 'warn')
  assert.ok(adv.message.includes("No date isn't fatal here") && adv.message.includes('conflicts between multiple wills') && adv.message.includes('capacity'))
  assert.ok(!ids(tx).includes('holo-date-missing'))
  assert.ok(!ids(evaluateHolographic(holo('us-tx', { holographicDated: true }))).includes('holo-date-advisable'), 'TX dated: no advisory')
  assert.equal(levelOf(evaluateHolographic(holo('us-az')), 'holo-date-advisable'), 'warn')
  assert.equal(levelOf(evaluateHolographic(holo('us-ca')), 'holo-date-missing'), 'warn', 'CA keeps its own date warning')
  assert.ok(!ids(evaluateHolographic(holo('us-ca'))).includes('holo-date-advisable'), 'no double date notice in CA')
  assert.equal(levelOf(evaluateHolographic(holo('us-mi')), 'holo-date-missing'), 'block', 'MI still blocks')
  assert.ok(hasBlockingIssues(allDraftIssues(holo('us-mi'))))
  // Every valid state: exactly one date notice when undated, none when dated.
  const valid = Object.values(packs).filter((p) => p.holographic.status === 'valid' && p.code !== 'FL')
  let advisory = 0
  for (const p of valid) {
    const undated = evaluateHolographic(holo(p.id))
    const dateIds = ids(undated).filter((i) => i.startsWith('holo-date-'))
    assert.equal(dateIds.length, 1, p.code)
    if (p.holographic.dateRule === 'not-required') {
      assert.deepEqual(dateIds, ['holo-date-advisable'], p.code)
      advisory++
    } else assert.deepEqual(dateIds, ['holo-date-missing'], p.code)
    assert.ok(!ids(evaluateHolographic(holo(p.id, { holographicDated: true }))).some((i) => i.startsWith('holo-date-')), p.code)
  }
  assert.equal(valid.length, 27)
  assert.equal(advisory, 21)
  // Signed-elsewhere route: the advisory follows the signing state's law (IL signed in VA).
  assert.equal(levelOf(evaluateHolographic(holo('us-il', { holographicSignedIn: 'VA' })), 'holo-date-advisable'), 'warn')
})

await check('owner ruling 2026-10-08: Louisiana undated handwritten will WARNS (not a block); MI, NV, OK still block', () => {
  assert.deepEqual([...m.DATE_BLOCK_DOWNGRADED_TO_WARN], ['LA'])
  assert.equal(getPack('us-la').holographic.dateRule, 'required-flexible', 'holographic data unchanged (holographicFor())')
  const la = evaluateHolographic(holo('us-la'))
  const d = la.find((i) => i.id === 'holo-date-missing')
  assert.equal(d.level, 'warn')
  assert.ok(d.message.includes("Per the 2026-10-08 ruling") && d.message.includes('art. 1575'))
  assert.ok(!la.some((i) => i.level === 'block'), 'LA undated: no holographic block')
  assert.ok(!ids(la).includes('holo-date-advisable'))
  for (const c of ['us-mi', 'us-nv', 'us-ok']) {
    assert.equal(levelOf(evaluateHolographic(holo(c)), 'holo-date-missing'), 'block', c)
    assert.ok(!ids(evaluateHolographic(holo(c, { holographicDated: true }))).includes('holo-date-missing'), c)
  }
  // LA no longer routes to a lawyer (owner, 2026-10-13): the scope-state notice is a warning, not a block.
  assert.equal(levelOf(allDraftIssues(holo('us-la')), 'scope-state'), 'warn')
})

await check('Handwritten-additions WARN (can become valid amendments) on every draft, state-specific text, in doc + guide', () => {
  for (const c of STATE_CODES) {
    const issues = evaluateJurisdiction(opts({ packId: `us-${c.toLowerCase()}` }))
    const w = issues.find((i) => i.id === 'handwritten-amendment')
    assert.ok(w && w.level === 'warn', c)
    assert.ok(w.message.includes('Handwritten additions to a typed will can become valid amendments'), c)
  }
  const nj = evaluateJurisdiction(opts({ packId: 'us-nj' })).find((i) => i.id === 'handwritten-amendment')
  assert.ok(nj.message.includes('material portions') && nj.message.includes('harmless-error'))
  const oh = evaluateJurisdiction(opts({ packId: 'us-oh' })).find((i) => i.id === 'handwritten-amendment')
  assert.ok(oh.message.includes('likely have no dispositive effect'))
  assert.ok(renderWillHtml(opts()).includes('data-issue="handwritten-amendment"'))
  assert.ok(renderSigningGuideHtml(opts({ packId: 'us-nj' })).includes('can become valid amendments'))
})

// ---------------------------------------------------------------- pack-driven rendering
await check('Pack-driven rendering: VA statutory affidavit text comes from the VA pack', () => {
  const html = renderWillHtml(opts({ packId: 'us-va', includeSelfProvingAffidavit: true }))
  assert.ok(html.includes('<h2 class="closing">Self-Proving Affidavit</h2>'))
  assert.ok(html.includes('data-spa="two-step"'))
  assert.ok(html.includes('STATE OF VIRGINIA'))
  assert.ok(html.includes('sound and disposing mind and memory'))
  assert.ok(html.includes('Va. Code § 64.2-452'))
  assert.ok(!html.includes('data-spa="core-model"'))
})

await check('No-affidavit states (OH, DC, MD, CA, IL) omit the affidavit even when requested; VT (14 V.S.A. §108) no longer does', () => {
  const vt = renderWillHtml(opts({ packId: 'us-vt', includeSelfProvingAffidavit: true }))
  assert.ok(!vt.includes('data-spa="none"') && vt.includes('<h2 class="closing">Self-Proving Affidavit</h2>'), 'VT renders its affidavit')
  assert.ok(!renderSigningGuideHtml(opts({ packId: 'us-vt', includeSelfProvingAffidavit: true })).includes('skip the SPA step'))
  for (const c of ['us-oh', 'us-dc', 'us-md', 'us-ca', 'us-il']) {
    const o = opts({ packId: c, includeSelfProvingAffidavit: true })
    const html = renderWillHtml(o)
    assert.ok(!html.includes('<h2 class="closing">Self-Proving Affidavit</h2>'), c)
    assert.ok(html.includes('data-spa="none"'), c)
    assert.ok(!html.includes('STATE OF VIRGINIA'), c)
    assert.equal(levelOf(evaluateJurisdiction(o), 'spa-not-available'), 'warn', c)
    assert.ok(renderSigningGuideHtml(o).includes('skip the SPA step'), c)
  }
})

await check('Oath wording renders exactly when a pack has oathRequired true (real packs + synthetic fixtures)', () => {
  const marker = 'OATH WORDING REQUIRED'
  for (const p of Object.values(packs)) {
    const att = renderAttestationHtml(opts({ packId: p.id }), p)
    assert.equal(att.includes('attestation-oath'), p.attestation.oathRequired === true, p.code)
    assert.equal(ids(evaluateJurisdiction(opts({ packId: p.id }))).includes('attestation-oath-todo'), p.attestation.oathRequired === true && !p.attestation.oathWording, p.code)
  }
  // No real pack qualifies today (CA/IL corrected to false; NV/IN unconfirmed), so use synthetic fixtures.
  const base = structuredClone(getPack('us-mt'))
  const todo = { ...base, attestation: { ...base.attestation, oathRequired: true, oathWording: null, cites: [{ cite: 'Fixture Code § 1', source: 'test' }] } }
  const t = renderAttestationHtml(opts({ packId: 'us-mt' }), todo)
  assert.ok(t.includes(marker) && t.includes('cite: Fixture Code § 1'))
  assert.ok(t.indexOf(marker) > t.indexOf('<h2 class="closing">Attestation</h2>'))
  const worded = { ...base, attestation: { ...base.attestation, oathRequired: true, oathWording: 'We swear <fixture> oath.', cites: [] } }
  const w = renderAttestationHtml(opts({ packId: 'us-mt' }), worded)
  assert.ok(w.includes('<p class="attestation-oath">We swear &lt;fixture&gt; oath.</p>') && !w.includes(marker))
  for (const off of [false, null]) {
    const n = { ...base, attestation: { ...base.attestation, oathRequired: off, oathWording: null } }
    assert.ok(!renderAttestationHtml(opts({ packId: 'us-mt' }), n).includes('attestation-oath'), String(off))
  }
})

await check('Packs without statutory SPA text use the shared UPC core model form, marked TODO (synthetic stub MT, approved VT §108 and approved TX)', () => {
  withSyntheticPack(syntheticStub('MT'), () => {
    const st = renderWillHtml(opts({ packId: 'us-mt', includeSelfProvingAffidavit: true }))
    assert.ok(st.includes('data-spa="core-model"'))
    assert.ok(st.includes('Montana statutory self-proving text not loaded (TODO)'))
    assert.ok(st.includes('[Montana execution statute cite pending — TODO]'))
    assert.ok(!st.includes('training baseline'))
  })
  assert.equal(getPack('us-mt').completeness, 'full', 'real MT restored after the fixture')
  // VT (batch-05): one-step under 14 V.S.A. §108, which lists elements but prescribes no form.
  // (VT has its own guide since signing batches 02-05, so it prints the form-not-loaded note; the core model form is
  // checked on a synthetic VT without guide steps.)
  withSyntheticPack({ ...structuredClone(packsByCode.VT), signingGuideSteps: undefined }, () => {
    const v = renderWillHtml(opts({ packId: 'us-vt', includeSelfProvingAffidavit: true }))
    assert.ok(v.includes('data-spa="core-model"') && v.includes('Vermont statutory self-proving text not loaded (TODO)') && v.includes('14 V.S.A. §108'))
  })
  const vt = renderWillHtml(opts({ packId: 'us-vt', includeSelfProvingAffidavit: true }))
  assert.ok(vt.includes('data-spa="form-not-loaded"') && !vt.includes('data-spa="core-model"'))
  assert.ok(vt.includes('14 V.S.A. §108'))
  assert.ok(!vt.includes('data-spa="none"'))
  // TX: with its own guide (signing batch 01) it prints the "form not loaded" note, not the core model (QA/Head #6);
  // a synthetic TX without guide steps still gets the core model form.
  withSyntheticPack({ ...structuredClone(packsByCode.TX), signingGuideSteps: undefined }, () => {
    const tx = renderWillHtml(opts({ packId: 'us-tx', includeSelfProvingAffidavit: true }))
    assert.ok(tx.includes('data-spa="core-model"'))
    assert.ok(tx.includes('Texas statutory self-proving text not loaded (TODO)'))
    assert.ok(tx.includes('Tex. Est. Code § 251.051'))
  })
  const tx = renderWillHtml(opts({ packId: 'us-tx', includeSelfProvingAffidavit: true }))
  assert.ok(!tx.includes('data-spa="core-model"') && tx.includes('data-spa="form-not-loaded"'))
})

await check('Renderer has no VA-or-UPC branch and no hard-coded witness floor', () => {
  const src = readFileSync(new URL('../src/engine/renderWill.ts', import.meta.url), 'utf8')
  assert.ok(!src.includes("'us-va'"))
  assert.ok(!src.includes('vaSelfProving') && !src.includes('upcSelfProving'))
  const schema = readFileSync(new URL('../src/packs/schema.ts', import.meta.url), 'utf8')
  assert.ok(!/witnessFloor\s*:\s*2/.test(schema))
  assert.ok(!schema.includes("'us-upc-core'"))
})

// ---------------------------------------------------------------- no attorney-review path
await check('No draft/approval path (owner, 2026-10-13): no document marker, notice, Wizard banner or header badge reads draft or carries approval/review/disclaimer wording, including synthetic stub packs', () => {
  const forbidden = /not attorney[-]approved|attorney[-]approved|attorney[-]reviewed|attorney[ ]review|still[ ]unverified|not legal[ ]advice|DRAFT STATE PACK|data-verified/i
  for (const synthetic of [syntheticStub('MT'), syntheticDraftFull('WY'), syntheticDraftFull('VA')]) {
    withSyntheticPack(synthetic, (p) => {
      const tag = `${p.code}/${p.completeness}`
      assert.deepEqual(validateStatePack(p), [], tag)
      for (const uiMode of ['lawyer', 'consumer']) {
        const o = opts({ packId: p.id, uiMode })
        const views = {
          will: renderWillHtml(o), guide: renderSigningGuideHtml(o), print: buildPrintDocument(o, true),
          notices: allDraftIssues(o).map((i) => i.message).join('\n'),
          wizard: renderToStaticMarkup(createElement(Wizard, { options: o, onChange: () => {} })),
        }
        for (const [k, v] of Object.entries(views)) assert.ok(!forbidden.test(v), `${tag} ${uiMode} ${k}: ${v.match(forbidden)?.[0]}`)
        assert.ok(!ids(allDraftIssues(o)).includes('draft-state-pack'), tag)
      }
    })
  }
  for (const f of ['src/App.tsx', 'src/components/Wizard.tsx', 'src/engine/renderWill.ts', 'src/engine/jurisdiction.ts', 'src/review/reviewDocument.ts', 'src/prenup/matter.ts', 'src/components/ReviewPanel.tsx', 'shared/agent-instructions.txt', 'functions/api/assist.ts']) {
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
    assert.ok(!forbidden.test(src), `${f}: ${src.match(forbidden)?.[0]}`)
    assert.ok(!/pack\.verified|reviewedBy|lastReviewed|PackStatusBadge/.test(src), `${f} still reads review flags`)
  }
})

await check('Witness floor comes from the pack; unloaded counts use the core default with a TODO marker', () => {
  assert.equal(levelOf(evaluateJurisdiction(opts({ packId: 'us-va', witnessCount: 1 })), 'witness-below-floor'), 'block')
  assert.ok(!ids(evaluateJurisdiction(opts({ packId: 'us-oh' }))).includes('witness-count-core-default'), 'OH count loaded from research')
  assert.equal(getPack('us-oh').witnesses.count, 2)
  // No real pack has an unloaded count any more (MT: batch-05), so the core-default path uses the synthetic stub.
  assert.deepEqual(Object.values(packs).filter((p) => p.witnesses.count === null).map((p) => p.code), [])
  assert.ok(!ids(evaluateJurisdiction(opts({ packId: 'us-mt' }))).includes('witness-count-core-default'), 'MT count loaded from batch-05')
  withSyntheticPack(syntheticStub('MT'), (p) => {
    assert.equal(p.witnesses.count, null)
    assert.equal(levelOf(evaluateJurisdiction(opts({ packId: 'us-mt' })), 'witness-count-core-default'), 'warn')
    assert.ok(renderWillHtml(opts({ packId: 'us-mt' })).includes('data-todo="witnesses.count"'))
  })
  assert.ok(!ids(evaluateJurisdiction(opts({ packId: 'us-tx' }))).includes('witness-count-core-default'), 'TX count loaded from batch-01')
  assert.ok(renderWillHtml(opts({ packId: 'us-va', witnessCount: 3 })).includes('Witness 3'))
})

await check('No attorney routing (owner, 2026-10-13): Louisiana, multi-state real estate and property abroad give neutral scope warnings, never a block; no "licensed attorney" / "routes to a lawyer" text', () => {
  const la = allDraftIssues(opts({ packId: 'us-la' }))
  assert.equal(levelOf(la, 'scope-state'), 'warn')
  assert.ok(la.find((i) => i.id === 'scope-state').message.includes('are not modelled by the shared core'), 'scope fact kept')
  assert.ok(!hasBlockingIssues(la), 'LA alone does not block export')
  const re = evaluateJurisdiction(opts({ packId: 'us-va', ownsRealEstateInOtherStates: true, ownsPropertyAbroad: true }))
  assert.equal(levelOf(re, 'scope-multi-state-real-estate'), 'warn')
  assert.equal(levelOf(re, 'scope-property-abroad'), 'warn')
  assert.ok(re.find((i) => i.id === 'scope-multi-state-real-estate').message.includes('ancillary probate'))
  assert.ok(re.find((i) => i.id === 'scope-property-abroad').message.includes('foreign succession law'))
  assert.ok(!hasBlockingIssues(re))
  const forbidden = /route to a|routes to a lawyer|call for a licensed[ ]attorney|Louisiana-licensed|consider a trust or local counsel|also need a lawyer/i
  for (const c of STATE_CODES) {
    for (const extra of [{}, { ownsRealEstateInOtherStates: true, ownsPropertyAbroad: true }]) {
      const o = opts({ packId: `us-${c.toLowerCase()}`, ...extra })
      for (const i of allDraftIssues(o)) {
        assert.notEqual(i.level, 'route-to-lawyer', `${c} ${i.id}`)
        assert.ok(!i.id.startsWith('route-'), `${c} ${i.id}`)
      }
      const views = [renderWillHtml(o), renderSigningGuideHtml(o), allDraftIssues(o).map((i) => i.message).join('\n'), renderToStaticMarkup(createElement(Wizard, { options: o, onChange: () => {} }))]
      for (const v of views) assert.ok(!forbidden.test(v), `${c}: ${v.match(forbidden)?.[0]}`)
    }
  }
  assert.equal(getPack('us-la').signingGuideSteps[0], ALL48.LA[0], 'LA step 1 = Researchy all-48 text, no attorney routing')
  for (const cite of ['La. C.C. art. 1573', 'La. C.C. art. 1574', 'La. C.C. art. 1575', 'La. C.C. art. 1576']) assert.ok(getPack('us-la').signingGuideSteps[0].includes(cite), `LA step 1 cites ${cite}`)
  // QA 2026-10-13: La. C.C. art. 1575(B) (Acts 2025, No. 30) lets the olographic signature appear anywhere.
  assert.ok(!/signed at the end/i.test(getPack('us-la').signingGuideSteps[0]), 'LA step 1 must not say the olographic testament is "signed at the end"')
  assert.ok(!/signed at the end/i.test(ALL48.LA[0]), 'all-48.json LA step 1 must not say "signed at the end"')
  assert.ok(renderWillHtml(opts({ packId: 'us-la' })).includes('data-issue="scope-state"'))
})

await check('Every state renders (will + guide) with its name and no undefined/null leaks; detector runs per pack', () => {
  for (const p of listPacks()) {
    const o = opts({ packId: p.id, executionForm: 'holographic', holographicDated: true })
    const html = renderWillHtml(o) + renderSigningGuideHtml(o)
    assert.ok(html.includes(p.name), p.code)
    assert.ok(!/\bundefined\b|>null<|: null\b/.test(html), `${p.code} leaks undefined/null`)
    const f = runDetector('Last Will and Testament. Residue to Pat.', p.id)
    assert.ok(f.some((x) => x.id === 'unverified-execution'), p.code)
  }
  assert.ok(!runDetector('Last Will. Residue to Pat. Executor Alex.', 'us-oh').some((f) => f.id === 'spa-missing'), 'no SPA nag where none exists')
  assert.ok(runDetector('Last Will. Residue to Pat. Executor Alex.', 'us-tx').some((f) => f.id === 'spa-missing'))
})

await check('Core validation unchanged by pack notices (validateWillOptions stays core-only)', () => {
  const v = validateWillOptions(opts({ packId: 'us-la', executionForm: 'holographic' }))
  assert.ok(!v.some((i) => i.id.startsWith('holo-') || i.id.startsWith('scope-') || i.id === 'draft-state-pack'))
})

await check('Assist API accepts any state pack id and rejects unknown/legacy ids', () => {
  assert.equal(parseAssistBody(JSON.stringify({ brief: 'x', packId: 'us-dc' })).packId, 'us-dc')
  assert.equal(parseAssistBody(JSON.stringify({ brief: 'x', packId: 'us-upc-core' })).ok, false)
  assert.equal(parseAssistBody(JSON.stringify({ brief: 'x', packId: 'us-zz' })).ok, false)
  assert.equal(parseAssistBody(JSON.stringify({ brief: 'x' })).packId, null)
})

// Client notes (Head 2026-10-11, QA PR #4 note): the OH and DC consumer views showed raw research notes in the
// open-item list ("'No SPA' and 'no e-will' = absence in Ch. 2107 scan."). Consumer mode shows plain client
// text from CLIENT_TODO_TEXT; lawyer mode keeps the full raw notes byte-identical.
await check('Client notes: OH and DC consumer views list open items in plain English (no raw-note markers, no raw note); lawyer views still list every full raw note; raw pack.todos unchanged', () => {
  const C = m.CLIENT_TODO_TEXT ?? {}
  const un = (h) => h.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
  const items = (h) => [...h.matchAll(/<ol class="open-todos">([\s\S]*?)<\/ol>/g)].flatMap((x) => [...x[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((y) => un(y[1])))
  const MARKER = /=|\bSPA\b|\bRON\b|Researchy|absence|\be-wills?\b|\bbatch-\d|\bch\. \d|\bscan\b|unverified list|\bnot exhaustive\b|'none'|"none"/i
  const RAW = {
    OH: [
      "Researchy batch-01: All read on codes.ohio.gov. 'No SPA' and 'no e-will' = absence in Ch. 2107 scan.",
      'Researchy batch-01 unverified list: item 6 (absence-based, no exhaustive code search): electronic wills "none" for OH.',
    ],
    DC: [
      "Researchy batch-05: Paper self-proving 'none' is absence-based (Title 18 ch. 1 only; Title 16 probate procedure not searched).",
      'Researchy batch-05: Out-of-state execution rule for paper wills still not located.',
      'Researchy batch-05: Elective share §19-113 not read.',
      'Researchy batch-05 unverified list: "no self-proving affidavit" for paper wills is absence-based within Title 18 ch. 1 (Title 16 probate procedure was not searched). §19-113 (elective share) was not read.',
    ],
  }
  assert.deepEqual(Object.keys(C).sort(), ['DC', 'OH'], 'client text only for OH and DC')
  for (const code of ['OH', 'DC']) {
    const p = listPacks().find((x) => x.code === code)
    assert.deepEqual(p.todos, RAW[code], `${code} raw pack.todos unchanged`)
    assert.deepEqual(Object.keys(C[code]), RAW[code], `${code}: one client string per raw note, keyed by the exact raw text`)
    const client = RAW[code].map((t) => C[code][t])
    for (const c of client) {
      assert.ok(c && c.startsWith('Not confirmed'), `${code}: client text says plainly it is not confirmed: ${c}`)
      assert.ok(/\bnot (?:yet )?(?:searched|read|found|search)|did not|have not|has not/.test(c), `${code}: client text says why: ${c}`)
      assert.ok(!MARKER.test(c), `${code}: client text has a raw-note marker: ${c}`)
    }
    for (const [label, extra] of [['consumer', { uiMode: 'consumer' }], ['nocontestconsumer', { uiMode: 'consumer', includeNoContest: true, noContestNominalRecipient: 'Sam Doe' }], ['holoconsumer', { uiMode: 'consumer', executionForm: 'holographic', holographicDated: false }], ['lawyer', { uiMode: 'lawyer' }]]) {
      const o = opts({ packId: p.id, testatorFullName: 'Pat Doe', ...extra })
      const lists = {
        will: items(renderWillHtml(o)), guide: items(renderSigningGuideHtml(o)), status: items(statePackStatusHtml(p, o.uiMode)),
        wizard: items(m.renderToStaticMarkup(m.createElement(m.Wizard, { options: o, onChange: () => {} }))),
      }
      const notice = allDraftIssues(o).find((i) => i.id === 'open-todos')?.message ?? ''
      const want = label === 'lawyer' ? RAW[code].map((t) => todoDisplayText(t)) : client
      for (const [v, li] of Object.entries(lists)) {
        assert.deepEqual(li, want, `${code} ${label} ${v} open items`)
        if (label !== 'lawyer') for (const x of li) assert.ok(!MARKER.test(x), `${code} ${label} ${v} leaks a raw note: ${x}`)
      }
      want.forEach((w, i) => assert.ok(notice.includes(`(${i + 1}) ${w}`), `${code} ${label} notice item ${i + 1}`))
      if (label !== 'lawyer') for (const t of RAW[code]) assert.ok(!notice.includes(t), `${code} ${label} notice shows raw note`)
      if (label === 'lawyer') for (const c of client) assert.ok(!notice.includes(c), `${code} lawyer notice shows client text`)
    }
  }
  // Other states: consumer mode falls back to the same text as lawyer mode (no change outside OH/DC).
  for (const p of listPacks()) if (!['OH', 'DC'].includes(p.code)) for (const t of p.todos) assert.equal(m.todoTextFor(p.code, t, 'consumer'), todoDisplayText(t), p.code)
})

console.log(`${passed} state-pack checks passed.`)
