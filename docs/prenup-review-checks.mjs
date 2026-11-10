/**
 * Prenup drafter + review mode checks (cut WM-2026-10-11-prenup-and-review): one check per AC
 * (A-AC1..A-AC7, B-AC1..B-AC7), each driven by fixtures/prenup-review/<AC id>.json, plus honesty
 * rules H-1..H-4 and verbatim-statute checks. Asserts app behaviour, not legal validity.
 * Run: npm test   (or: node docs/prenup-review-checks.mjs)
 * PRENUP_PROOF_DIR=<dir> also writes API JSON / export proof files there.
 */
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, relative } from 'node:path'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('../', import.meta.url))
const bundle = await build({
  stdin: {
    contents: `export * from './src/prenup/matter.ts';
export * from './src/prenup/ca.ts';
export * from './src/prenup/schema.ts';
export * from './src/review/reviewDocument.ts';
export { handlePrenupApi, PRENUP_API_ENABLED, onRequestGet as prenupOnRequestGet } from './functions/api/prenup.ts';
export { listPacks, getPackByCode, STATE_CODES } from './src/packs/index.ts';
export { stubPack } from './src/packs/build.ts';
export { PrenupPanel } from './src/components/PrenupPanel.tsx';
export { ReviewPanel } from './src/components/ReviewPanel.tsx';
export { renderToStaticMarkup } from 'react-dom/server';
export { createElement } from 'react';`,
    resolveDir: root,
  },
  bundle: true,
  jsx: 'automatic',
  loader: { '.css': 'empty' },
  banner: { js: `import { createRequire as __cr } from 'node:module'; const require = __cr(${JSON.stringify(root)});` },
  platform: 'node',
  format: 'esm',
  write: false,
})
const m = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`)
const fx = (id) => JSON.parse(readFileSync(join(root, 'fixtures/prenup-review', `${id}.json`), 'utf8'))
const PROOF = process.env.PRENUP_PROOF_DIR
if (PROOF) mkdirSync(PROOF, { recursive: true })
const proof = (name, data) => PROOF && writeFileSync(join(PROOF, name), typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n')
const T = (iso) => Date.parse(iso)

let passed = 0
async function check(label, fn) {
  await fn()
  console.log(`PASS ${++passed}: ${label}`)
}
const throws403 = (fn) => assert.throws(fn, (e) => e instanceof m.AccessDenied && e.status === 403)

/** A matter with both lawyers seated, both disclosures in. */
function readyMatter(state = 'CA') {
  let x = m.createMatter('fx', state, 'Partner A', 'Partner B')
  x = m.inviteLawyer(x, 'partnerA', { name: 'Lawyer A', email: 'a@example.invalid' })
  x = m.inviteLawyer(x, 'partnerB', { name: 'Lawyer B', email: 'b@example.invalid' })
  for (const s of ['partnerA', 'partnerB']) {
    x = m.setDisclosure(x, s, { assets: [], debts: [], annualIncome: 1, uploads: [] })
    x = m.submitDisclosure(x, s)
  }
  return x
}

// ---------------- A: prenup drafter ----------------
await check('A-AC1: separate questionnaires — each sees only their own until both submit, then the difference list', () => {
  const f = fx('A-AC1-separate-questionnaires')
  let x = m.createMatter(f.id, f.state, 'Partner A', 'Partner B')
  for (const [side, seat] of [['A', 'partnerA'], ['B', 'partnerB']])
    for (const [q, a] of Object.entries(f.answers[side])) x = m.answerQuestion(x, seat, q, a)
  assert.deepEqual(m.readQuestionnaire(x, 'partnerA', 'A').answers, f.answers.A)
  throws403(() => m.readQuestionnaire(x, 'partnerA', 'B'))
  throws403(() => m.readQuestionnaire(x, 'partnerB', 'A'))
  assert.equal(m.questionnaireDifferences(x), null)
  x = m.submitQuestionnaire(x, 'partnerA')
  throws403(() => m.readQuestionnaire(x, 'partnerA', 'B')) // A submitted, B not yet
  throws403(() => m.readQuestionnaire(x, 'partnerB', 'A'))
  assert.equal(m.questionnaireDifferences(x), null)
  x = m.submitQuestionnaire(x, 'partnerB')
  assert.deepEqual(m.readQuestionnaire(x, 'partnerA', 'B').answers, f.answers.B)
  assert.deepEqual(m.questionnaireDifferences(x).map((d) => d.question), f.expectDifferences)
  proof('A-AC1-differences.json', m.questionnaireDifferences(x))
})

await check('A-AC2: no draft without both financial disclosures (assets, debts, income, uploads)', () => {
  const f = fx('A-AC2-disclosure-gate')
  let x = m.createMatter(f.id, f.state, 'Partner A', 'Partner B')
  assert.throws(() => m.generateDraft(x, 'partnerA'), /Partner A has not submitted/)
  x = m.setDisclosure(x, 'partnerA', f.disclosureA)
  x = m.submitDisclosure(x, 'partnerA')
  assert.deepEqual(m.draftBlocks(x).map((b) => b.message), [f.expectBlockedMessage])
  assert.throws(() => m.generateDraft(x, 'partnerA'), new RegExp(f.expectBlockedMessage))
  x = m.setDisclosure(x, 'partnerB', f.disclosureB)
  assert.throws(() => m.generateDraft(x, 'partnerB'), /Partner B has not submitted/) // saved but not submitted
  x = m.submitDisclosure(x, 'partnerB')
  assert.deepEqual(m.draftBlocks(x), [])
  assert.match(m.generateDraft(x, 'partnerA').sharedDraft, /PREMARITAL AGREEMENT/)
  const html = m.renderToStaticMarkup(m.createElement(m.PrenupPanel, { initialStep: 'disclosure-blocked' }))
  assert.match(html, /Draft blocked: Partner B has not submitted their financial disclosure\./)
})

await check('A-AC3: CA signing blocked on day 6, allowed on day 7; a text edit restarts the clock (test clock)', () => {
  const f = fx('A-AC3-seven-day-clock')
  let x = readyMatter(f.state)
  x = m.recordLanguage(x, 'partnerA', 'English', 'proficient', T(f.presentedAt))
  x = m.recordLanguage(x, 'partnerB', 'English', 'proficient', T(f.presentedAt))
  x = m.presentFinalText(x, 'lawyerA', 'FINAL v1', T(f.presentedAt))
  const ids = (when) => m.signingBlocks(x, 'A', T(when)).map((b) => b.ruleId)
  assert.equal(m.daysSincePresented(x, T(f.day6)), 6)
  assert.deepEqual(ids(f.day6), ['ca-1615c2B-7-day'])
  assert.throws(() => m.sign(x, 'partnerA', T(f.day6)), /day 6 of 7/)
  assert.equal(m.daysSincePresented(x, T(f.day7)), 7)
  assert.deepEqual(ids(f.day7), [])
  assert.equal(m.sign(x, 'partnerA', T(f.day7)).signatures.length, 1)
  // same text re-presented: clock keeps running
  assert.equal(m.presentFinalText(x, 'lawyerB', 'FINAL v1', T(f.editAt)), x)
  // edit on day 3 restarts the clock
  x = m.presentFinalText(x, 'lawyerB', 'FINAL v2', T(f.editAt))
  assert.equal(x.finalTextHistory.length, 2)
  assert.deepEqual(ids(f.day7), ['ca-1615c2B-7-day'])
  assert.deepEqual(ids(f.afterEditDay6), ['ca-1615c2B-7-day'])
  assert.deepEqual(ids(f.afterEditDay7), [])
  proof('A-AC3-clock.json', { presentedAt: f.presentedAt, editAt: f.editAt, history: x.finalTextHistory.map((h) => ({ ...h, presentedAt: new Date(h.presentedAt).toISOString() })) })
})

await check('A-AC4: CA spousal-support waiver blocked without counsel for that partner; certificate unblocks it', () => {
  const f = fx('A-AC4-support-waiver-counsel')
  let x = m.createMatter(f.id, f.state, 'Partner A', 'Partner B')
  for (const s of ['partnerA', 'partnerB']) {
    x = m.setDisclosure(x, s, { assets: [], debts: [], annualIncome: 1, uploads: [] })
    x = m.submitDisclosure(x, s)
  }
  x = m.setSupportWaiver(x, 'partnerA', true, f.enforcedAgainst, 0)
  assert.deepEqual(m.supportWaiverBlocks(x).map((b) => [b.ruleId, b.cite]), [['ca-1612c-support-counsel', 'Cal. Fam. Code § 1612(c)']])
  // no lawyer for B yet → cannot certify; A's lawyer cannot certify B
  throws403(() => m.issueCounselCertificate(x, 'lawyerB', 0))
  x = m.inviteLawyer(x, 'partnerA', { name: 'Lawyer A', email: 'a@example.invalid' })
  x = m.issueCounselCertificate(x, 'lawyerA', 0)
  assert.equal(m.supportWaiverBlocks(x).length, 1, "A's certificate does not cover B")
  throws403(() => m.issueCounselCertificate(x, 'partnerB', 0))
  x = m.inviteLawyer(x, 'partnerB', f.lawyerB) // A4: any lawyer, no network list
  x = m.issueCounselCertificate(x, 'lawyerB', 0)
  assert.deepEqual(m.supportWaiverBlocks(x), [])
})

await check('A-AC5: an unrepresented partner cannot sign without the language confirmation (record kept)', () => {
  const f = fx('A-AC5-language-confirmation')
  let x = m.createMatter(f.id, f.state, 'Partner A', 'Partner B')
  for (const s of ['partnerA', 'partnerB']) {
    x = m.setDisclosure(x, s, { assets: [], debts: [], annualIncome: 1, uploads: [] })
    x = m.submitDisclosure(x, s)
  }
  x = m.presentFinalText(x, 'partnerA', 'FINAL', T('2026-11-01T12:00:00-08:00'))
  const day8 = T('2026-11-09T12:00:00-08:00')
  assert.deepEqual(m.signingBlocks(x, 'B', day8).map((b) => b.ruleId), ['ca-1615c3-language'])
  assert.throws(() => m.sign(x, 'partnerB', day8), /not confirmed the language/)
  x = m.recordLanguage(x, 'partnerB', f.agreementLanguage, 'translation-needed', day8)
  assert.throws(() => m.sign(x, 'partnerB', day8), /translation is needed/)
  x = m.recordLanguage(x, 'partnerB', f.agreementLanguage, 'proficient', day8)
  assert.equal(m.sign(x, 'partnerB', day8).signatures[0].side, 'B')
  assert.equal(x.languageRecords.length, 2, 'both records kept')
  // represented partner (certificate) does not need it
  let y = m.inviteLawyer(x, 'partnerA', { name: 'L', email: 'l@example.invalid' })
  y = m.issueCounselCertificate(y, 'lawyerA', day8)
  assert.deepEqual(m.signingBlocks(y, 'A', day8), [])
})

await check('A-AC6: Lawyer for A cannot read B private notes (and reverse) — engine + API JSON 403', async () => {
  const f = fx('A-AC6-private-notes-403')
  let x = m.createMatter('fx-ac6', f.state, 'Partner A', 'Partner B')
  x = m.inviteLawyer(x, 'partnerA', f.lawyerA)
  x = m.inviteLawyer(x, 'partnerB', f.lawyerB)
  x = m.addPrivateNote(x, 'partnerA', 'A', f.noteA)
  x = m.addPrivateNote(x, 'lawyerB', 'B', f.noteB)
  throws403(() => m.readPrivateNotes(x, 'lawyerA', 'B'))
  throws403(() => m.readPrivateNotes(x, 'lawyerB', 'A'))
  throws403(() => m.addPrivateNote(x, 'lawyerA', 'B', 'x'))
  assert.equal(m.readPrivateNotes(x, 'lawyerA', 'A')[0].text, f.noteA)
  x = m.addRedline(x, 'lawyerA', 'Strike 4.2')
  const store = new Map([[x.id, x]])
  const get = async (seat, path) => {
    const r = await m.handlePrenupApi(store, new Request(`https://app.invalid/api/prenup/${x.id}/${path}`, { headers: { 'x-seat': seat } }))
    return { status: r.status, body: await r.json() }
  }
  const out = {}
  for (const [seat, path, want] of [
    ['lawyerA', 'notes/B', 403], ['lawyerB', 'notes/A', 403], ['partnerA', 'notes/B', 403], ['partnerB', 'notes/A', 403],
    ['lawyerA', 'notes/A', 200], ['lawyerB', 'notes/B', 200],
    ['partnerA', 'shared', 200], ['partnerB', 'shared', 200], ['lawyerA', 'shared', 200], ['lawyerB', 'shared', 200],
  ]) {
    const r = await get(seat, path)
    assert.equal(r.status, want, `${seat} GET ${path}`)
    if (want === 403) assert.equal(r.body.error, 'forbidden')
    if (want === 403) assert.ok(!JSON.stringify(r.body).includes(path.endsWith('B') ? f.noteB : f.noteA), 'note text not leaked')
    if (path === 'shared') assert.equal(r.body.redlines.length, 1)
    out[`${seat} GET /api/prenup/${x.id}/${path}`] = r
  }
  proof('A-AC6-api.json', out)
  const disabled = await m.prenupOnRequestGet()
  assert.equal(disabled.status, 503, 'deployed endpoint stays disabled in this cut')
})

await check('A-AC7: CA prenup shows its pack label and no attorney-review label; other states "Not supported yet"', () => {
  const f = fx('A-AC7-ca-pack-label')
  for (const k of ['verified', 'reviewedBy', 'lastReviewed']) assert.ok(!(k in m.CA_PRENUP_PACK), `no ${k} flag`)
  assert.equal(m.prenupPackLabel(f.state), f.expectLabel)
  assert.equal(m.prenupPackLabel(f.otherState), f.expectOther)
  assert.deepEqual(Object.keys(m.PRENUP_PACKS), ['CA'], 'CA is the only prenup pack')
  for (const step of ['questionnaire', 'disclosure-blocked', 'signing', 'seats']) {
    const html = m.renderToStaticMarkup(m.createElement(m.PrenupPanel, { initialStep: step }))
    assert.match(html, /CA prenup pack: California/, `prenup screen ${step}`)
    assert.doesNotMatch(html, /attorney[-]approved|attorney[-]reviewed/i, `prenup screen ${step}`)
  }
  const tx = m.renderToStaticMarkup(m.createElement(m.PrenupPanel, { initialState: 'TX' }))
  assert.match(tx, /Not supported yet/)
  let x = readyMatter('CA')
  const draft = m.generateDraft(x, 'partnerA').sharedDraft
  assert.match(draft, /^PREMARITAL AGREEMENT \(working draft; California\)/, 'generated draft output')
  assert.doesNotMatch(draft, /attorney[-]approved|attorney drafting/i)
  x = m.createMatter('tx', 'TX', 'A', 'B')
  assert.match(m.draftBlocks(x)[0].message, /Not supported yet/)
})

// ---------------- B: review mode ----------------
await check('B-AC1: same document → same findings across runs, AI on or off (API JSON diff empty)', () => {
  const f = fx('B-AC1-deterministic')
  const off = m.reviewDocument(f)
  const runs = Array.from({ length: f.runs }, () => m.reviewDocument(f))
  for (const r of runs) assert.deepEqual(r, off)
  // "AI on": writers that try to add / drop / re-tier findings can only change explanation text
  const writers = [
    (fd) => `AI plain English for ${fd.ruleId}.`,
    (fd) => { try { fd.tier = 'Info' } catch { /* frozen */ } return 'tries to retier' },
    () => { throw new Error('model down') },
    () => 42,
  ]
  for (const w of writers) {
    const on = m.explainFindings(off, w)
    assert.deepEqual(m.findingsFingerprint(on), m.findingsFingerprint(off))
    assert.equal(on.findings.length, off.findings.length)
  }
  assert.ok(m.explainFindings(off, writers[0]).findings.every((x) => x.explanation.startsWith('AI plain English')))
  for (const d of fx('B-AC2-rule-id-and-cite').docs) assert.deepEqual(m.findingsFingerprint(m.explainFindings(m.reviewDocument(d), writers[0])), m.findingsFingerprint(m.reviewDocument(d)))
  proof('B-AC1-ai-off.json', off)
  proof('B-AC1-ai-on.json', m.explainFindings(off, writers[0]))
  proof('B-AC1-fingerprint-diff.txt', JSON.stringify(m.findingsFingerprint(off)) === JSON.stringify(m.findingsFingerprint(m.explainFindings(off, writers[0]))) ? 'IDENTICAL (0 differences)\n' : 'DIFFERENT\n')
})

await check('B-AC2: every finding names its rule id and a cite (no reviewer stamp)', () => {
  const f = fx('B-AC2-rule-id-and-cite')
  const all = []
  for (const d of f.docs) for (const code of d.docType === 'will' ? m.STATE_CODES : ['CA']) {
    const r = m.reviewDocument({ ...d, state: code })
    assert.ok(r.findings.length > 1)
    for (const x of r.findings) {
      assert.match(x.ruleId, /^[a-z0-9-]+$/)
      assert.ok(typeof x.cite === 'string' && x.cite.trim().length > 3, `${code} ${x.ruleId} cite`)
      assert.ok(!/undefined|null/.test(x.cite))
      assert.ok(!('reviewed' in x), 'no reviewer stamp on findings')
      assert.ok(m.RISK_TIERS.includes(x.tier))
    }
    if (code === 'TX' || d.docType === 'prenup') all.push(r)
  }
  const seen = new Set()
  for (const d of f.docs) for (const x of m.reviewDocument(d).findings) seen.add(x.ruleId)
  assert.deepEqual(f.expectRuleIds.filter((id) => !seen.has(id)), [], 'every rule fires in at least one fixture doc')
  const pn = all.find((r) => r.docType === 'prenup')
  assert.ok(pn.findings.some((x) => x.ruleId === 'prenup-child-support-affected' && x.cite === 'Cal. Fam. Code § 1612(b)'))
  assert.ok(pn.findings.some((x) => x.ruleId === 'prenup-support-waiver-no-counsel' && x.cite === 'Cal. Fam. Code § 1612(c)'))
  proof('B-AC2-api.json', all)
})

await check('B-AC3: a will missing a residuary clause gets rule will-residuary-missing at tier High', () => {
  const f = fx('B-AC3-will-missing-residuary')
  for (const code of m.STATE_CODES) {
    const r = m.reviewDocument({ docType: 'will', state: code, text: f.text })
    const hit = r.findings.filter((x) => x.ruleId === f.expectRule)
    assert.equal(hit.length, 1, code)
    assert.equal(hit[0].tier, f.expectTier)
    assert.ok(r.missingClauses.includes('Residuary clause'))
    assert.ok(!m.reviewDocument({ docType: 'will', state: code, text: f.controlText }).findings.some((x) => x.ruleId === f.expectRule), `${code} control`)
  }
})

await check('B-AC4: holographic will shows a jurisdiction-specific warning in all 51 jurisdictions, incl. states that allow it', () => {
  const f = fx('B-AC4-holographic-every-state')
  const titles = new Set()
  const rows = []
  for (const p of m.listPacks()) {
    for (const flag of [true, false]) {
      const r = m.reviewDocument({ docType: 'will', state: p.code, text: f.text, handwritten: flag })
      const w = r.findings.filter((x) => x.ruleId === 'will-holographic-jurisdiction-warning')
      assert.equal(w.length, 1, `${p.code} handwritten=${flag}`)
      assert.ok(w[0].title.includes(p.name), `${p.code} names the jurisdiction`)
      assert.ok(!/\bis valid\b|guaranteed/i.test(w[0].title), `${p.code} never silently valid`)
      assert.ok(['High', 'Medium'].includes(w[0].tier))
      if (flag) { titles.add(w[0].title); rows.push({ code: p.code, holographic: p.holographic.status, tier: w[0].tier, cite: w[0].cite }) }
    }
  }
  assert.equal(titles.size, 51, 'every warning is specific to its jurisdiction')
  const valid = rows.filter((r) => m.getPackByCode(r.code).holographic.status === 'valid')
  assert.ok(valid.length > 10, 'states that allow holographic wills are covered')
  const html = m.renderToStaticMarkup(m.createElement(m.ReviewPanel, { initialInput: { docType: 'will', state: 'CA', text: f.text, handwritten: true } }))
  assert.match(html, /Handwritten will — California/)
  proof('B-AC4-holographic-51.json', rows)
})

await check('B-AC5: external export never contains internal comments', () => {
  const f = fx('B-AC5-external-export')
  const r = m.reviewDocument(f)
  const ext = m.exportExternal(r, f.comments)
  const internal = f.comments.filter((c) => c.layer === 'internal')
  for (const c of internal) assert.ok(!ext.includes(c.text), 'internal text leaked')
  assert.ok(!/INTERNAL/.test(ext))
  for (const c of f.comments.filter((c) => c.layer === 'external')) assert.ok(ext.includes(c.text))
  assert.deepEqual(m.visibleComments(f.comments, 'client').map((c) => c.layer), ['external'])
  assert.equal(m.visibleComments(f.comments, 'lawyer').length, 2)
  proof('B-AC5-external-export.txt', ext)
})

await check('B-AC6: review results carry the pack name and no attorney-review label', () => {
  const f = fx('B-AC6-no-approval-label')
  for (const c of f.cases) {
    const resolver = c.syntheticDraftPack ? (code) => m.stubPack(code) : undefined
    if (c.syntheticDraftPack) assert.ok(!('verified' in m.stubPack(c.state)))
    const r = m.reviewDocument(c, resolver)
    assert.equal(r.packLabel, c.expectLabel, `${c.docType} ${c.state}`)
    assert.ok(!('approvalLabel' in r))
    const out = m.exportExternal(r, [])
    assert.doesNotMatch(out, /attorney|lawyer|not reviewed|reviewed:/i)
  }
  const html = m.renderToStaticMarkup(m.createElement(m.ReviewPanel, { initialInput: f.cases[0] }))
  assert.doesNotMatch(html, /attorney[-]approved|attorney[-]reviewed|Reviewed<\/th>|not reviewed/i)
})

await check('B-AC7: no code from contract-review-agent in the repo (name grep + line-overlap scan when the reference clone is present)', () => {
  const f = fx('B-AC7-no-contract-review-agent-code')
  const skip = new Set(['node_modules', '.git', 'dist'])
  const files = []
  const walk = (d) => { for (const n of readdirSync(d)) { if (skip.has(n)) continue; const p = join(d, n); const s = statSync(p); if (s.isDirectory()) walk(p); else if (s.size < 2_000_000) files.push(p) } }
  walk(root)
  const hits = files.filter((p) => { const t = readFileSync(p, 'utf8'); return f.forbiddenPatterns.some((x) => t.includes(x)) }).map((p) => relative(root, p))
  assert.deepEqual(hits.filter((h) => !f.allowedFiles.includes(h)), [], 'only the cut, the design note and this check may name it')
  const REF = process.env.CONTRACT_REVIEW_AGENT_DIR ?? '/workspace/ref/contract-review-agent'
  if (existsSync(REF)) {
    // normalise: trim, drop leading comment markers, collapse spaces, so a commented-out copy still counts
    const norm = (l) => l.trim().replace(/^(\/\/+|#+|\*+|\/\*+)\s*/, '').replace(/\s+/g, ' ')
    const refLines = new Set()
    const rf = []
    const walkRef = (d) => { for (const n of readdirSync(d)) { if (n === '.git' || n === 'node_modules') continue; const p = join(d, n); const s = statSync(p); if (s.isDirectory()) walkRef(p); else if (s.size < 2_000_000 && /\.(py|ts|js|mjs|md|json|ya?ml|txt)$/.test(n)) rf.push(p) } }
    walkRef(REF)
    for (const p of rf) for (const l of readFileSync(p, 'utf8').split('\n')) { const t = norm(l); if (t.length >= 30) refLines.add(t) }
    const mine = files.map((p) => relative(root, p)).filter((p) => /^(src|functions|scripts)\/.*\.(ts|tsx|mjs|js)$/.test(p))
    const overlap = mine.flatMap((p) => readFileSync(join(root, p), 'utf8').split('\n').map(norm).filter((t) => t.length >= 30 && refLines.has(t)).map((t) => `${p}: ${t}`))
    proof('B-AC7-overlap.txt', `reference: ${REF} (${rf.length} files, ${refLines.size} distinct lines >= 30 chars)\noverlapping lines: ${overlap.length}\n${overlap.join('\n')}\n`)
    assert.deepEqual(overlap, [])
  } else {
    console.log('  note: contract-review-agent reference clone not present; line-overlap scan skipped (name grep still ran)')
  }
})

// ---------------- honesty rules + statute text ----------------
await check('H-3/statute: CA prenup rule text is verbatim from the leginfo snapshots, with official cites', () => {
  const snap = {
    1615: readFileSync(join(root, 'docs/research/ca-prenup/fam-1615.txt'), 'utf8'),
    1612: readFileSync(join(root, 'docs/research/ca-prenup/fam-1612.txt'), 'utf8'),
  }
  for (const r of Object.values(m.CA_PRENUP_PACK.rules)) {
    const sec = r.cite.cite.match(/§ (\d+)/)[1]
    assert.ok(snap[sec].includes(r.officialText), `${r.id} text not verbatim in fam-${sec}.txt`)
    assert.match(r.cite.url, /^https:\/\/leginfo\.legislature\.ca\.gov\//)
    assert.equal(r.cite.primary, true)
  }
  assert.ok(snap[1615].includes('not less than seven calendar days'))
})

await check('H-4: no prenup/review output says "guaranteed valid" or offers "legal advice"', () => {
  const outs = [
    ...['questionnaire', 'disclosure-blocked', 'signing', 'seats'].map((s) => m.renderToStaticMarkup(m.createElement(m.PrenupPanel, { initialStep: s }))),
    m.renderToStaticMarkup(m.createElement(m.ReviewPanel, {})),
    m.exportExternal(m.reviewDocument(fx('B-AC1-deterministic')), []),
    m.generateDraft(readyMatter(), 'partnerA').sharedDraft,
  ]
  for (const o of outs) {
    assert.ok(!/guarantee/i.test(o), o.match(/.{60}guarantee.{60}/i)?.[0])
    assert.ok(!/\b(is|are) (legally )?valid\b/i.test(o), o.match(/.{80}\b(is|are) (legally )?valid.{40}/i)?.[0])
    assert.ok(!/(?<!not )legal advice/i.test(o))
  }
})

// ---------------- QA 2026-10-11 fixes (house rule 14) ----------------
await check('QA fix 1 (B-AC3): residuary check handles negation and common residue phrasings, both directions', () => {
  const f = fx('B-AC3-residuary-phrasings')
  const flagged = (t) => m.reviewDocument({ docType: 'will', state: f.state, text: f.prefix + t }).findings.find((x) => x.ruleId === 'will-residuary-missing')
  for (const t of f.present) assert.equal(flagged(t), undefined, `false positive: ${t}`)
  for (const t of f.negated) {
    const hit = flagged(t)
    assert.ok(hit, `false negative: ${t}`)
    assert.equal(hit.tier, 'High')
    assert.match(hit.title, /expressly declined/)
  }
  for (const t of f.absent) assert.equal(flagged(t)?.title, 'No residuary clause found')
})

await check('QA fix 2: a support-waiver change by one side clears signatures and blocks the other partner until they acknowledge it', () => {
  const f = fx('A-shared-change-consent')
  const d8 = T('2026-11-10T12:00:00-08:00')
  let x = readyMatter(f.state)
  x = m.issueCounselCertificate(x, 'lawyerA', 0)
  x = m.issueCounselCertificate(x, 'lawyerB', 0)
  x = m.presentFinalText(x, 'lawyerA', 'FINAL', T('2026-11-02T10:00:00-08:00'))
  x = m.sign(x, f.other, d8)
  assert.equal(x.signatures.length, 1)
  const y = m.setSupportWaiver(x, f.changer, true, ['A', 'B'], d8)
  assert.deepEqual(y.signatures, [], 'earlier signatures reset')
  assert.equal(y.changeLog.length, 1)
  assert.equal(y.changeLog[0].mustAcknowledge, 'B')
  assert.deepEqual(m.signingBlocks(y, 'B', d8).map((b) => b.ruleId), ['pending-change'])
  assert.deepEqual(m.signingBlocks(y, 'A', d8), [], 'the changer is not blocked')
  assert.throws(() => m.sign(y, f.other, d8), /must review a change/)
  assert.throws(() => m.acknowledgeChanges(y, 'lawyerB', d8), (e) => e.status === 403)
  const z = m.acknowledgeChanges(y, f.other, d8)
  assert.deepEqual(m.signingBlocks(z, 'B', d8), [])
  assert.equal(z.changeLog[0].acknowledgedAt, d8, 'audit log kept')
  assert.equal(m.setSupportWaiver(z, f.changer, true, ['B', 'A'], d8), z, 'no-op change is not logged')
  const off = m.setSupportWaiver(z, 'lawyerB', false, [], d8)
  assert.equal(off.changeLog.at(-1).mustAcknowledge, 'A', "a lawyer's change goes to the other partner")
})

await check('QA fix 3: the draft states exactly what each partner disclosed (no claim of schedules)', () => {
  const f = fx('A-draft-disclosure-text')
  let x = m.createMatter('d', f.state, 'Partner A', 'Partner B')
  x = m.submitDisclosure(m.setDisclosure(x, 'partnerA', f.full), 'partnerA')
  x = m.submitDisclosure(m.setDisclosure(x, 'partnerB', f.empty), 'partnerB')
  const draft = m.generateDraft(x, 'partnerA').sharedDraft
  assert.ok(draft.includes(f.expectFull), draft)
  assert.ok(draft.includes(f.expectEmpty), draft)
  for (const bad of f.forbidden) assert.ok(!draft.includes(bad), bad)
})

console.log(`${passed} prenup/review checks passed.`)
