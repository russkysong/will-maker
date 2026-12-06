/**
 * Regression checks converted from the October 2, 2026 audit reproductions.
 * Asserts safe behavior after drafting/detector fixes — not legal validity.
 * Run: npm test   (or: node tests/audit-repro.mjs)
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('../', import.meta.url))
const bundle = await build({
  stdin: {
    contents: `export * from './src/engine/defaults.ts';
export * from './src/engine/renderWill.ts';
export * from './src/engine/validateOptions.ts';
export * from './src/detector/runDetector.ts';
export * from './functions/api/assist.ts';`,
    resolveDir: root,
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
})
const mod = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`
)
const {
  createDefaultOptions,
  renderWillHtml,
  renderSigningGuideHtml,
  buildPrintDocument,
  validateWillOptions,
  runDetector,
  extractTextFromFile,
  htmlToVisibleText,
  onRequestPost,
  handleAssistPost,
  parseAssistBody,
  ASSIST_RATE_LIMIT,
  ASSIST_RATE_WINDOW_MS,
  resetAssistRateLimitForTests,
} = mod

const opts = (extra = {}) => ({ ...createDefaultOptions(), ...extra })
let passed = 0
async function check(label, fn) {
  await fn()
  console.log(`PASS ${++passed}: ${label}`)
}

const keywords =
  'Last Will and Testament. I revoke prior wills. Executor Alex; alternate executor Sam. Residue to Pat. Witness witness. Self-proving affidavit Va. Code 64.2-452.'

const request = (body) =>
  new Request('https://audit.invalid/api/assist', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })

await check('General output and review do not inherit Virginia-specific text', () => {
  const draft = opts({ hasMinorChildren: true, propertyPath: 'utma', propertyFiduciaryName: 'Sam' })
  const output = renderWillHtml(draft) + renderSigningGuideHtml(draft)
  assert.ok(!/Virginia|Va\. Code|64\.2-/.test(output))
  const findings = runDetector('Last Will and Testament. My executor is Sam.', 'us-upc-core')
  assert.ok(!findings.some((f) => /Virginia|Va\. Code|64\.2-/.test(f.detail + (f.statuteCite || ''))))
})

await check('New matters start with the general framework and no assumed domicile', () => {
  const draft = createDefaultOptions()
  assert.equal(draft.packId, 'us-upc-core')
  assert.equal(draft.domicileState, '')
})

await check('Future minor takers and missing final backup remain visible', () => {
  const draft = opts({ hasMinorChildren: false, children: [{ name: 'Adult Child' }], includeAfterBornLanguage: false })
  assert.ok(validateWillOptions(draft).some((i) => i.id === 'future-minor-beneficiaries'))
  assert.ok(validateWillOptions(draft).some((i) => i.id === 'ultimate-fallback'))
  assert.ok(buildPrintDocument(draft, false).includes('future minor'))
  assert.ok(!validateWillOptions({ ...draft, alternateResidueName: 'Chosen Backup' }).some((i) => i.id === 'ultimate-fallback'))
  assert.ok(!validateWillOptions({ ...draft, residueMode: 'charity', residueCharityName: 'Charity' }).some((i) => i.id === 'future-minor-beneficiaries'))
})

await check('Digital message-content disclosure requires explicit opt-in', () => {
  const draft = opts({ includeDigitalAssetsNote: true })
  assert.ok(!renderWillHtml(draft).includes('I expressly consent'))
  assert.ok(!renderWillHtml(draft).includes('does not itself grant consent'))
  assert.ok(!renderWillHtml(draft).includes('[Disclosure remains subject'))
  assert.ok(renderWillHtml({ ...draft, consentToDigitalContentDisclosure: true }).includes('I expressly consent'))
  assert.ok(!renderWillHtml({ ...draft, includeDigitalAssetsNote: false, consentToDigitalContentDisclosure: true }).includes('I expressly consent'))
})

await check('Generated documents omit disclaimer copy while retaining validation', () => {
  const html = buildPrintDocument(opts(), true)
  for (const phrase of ['not legal advice', 'not a complete estate plan', 'for attorney review', 'not an attorney-reviewed export', 'disclaimer']) {
    assert.ok(!html.toLowerCase().includes(phrase), phrase)
  }
  assert.ok(html.includes('Unresolved issues'))
  assert.ok(html.includes('Executor is blank'))
})

await check('Document body escapes HTML in names', () => {
  assert.ok(renderWillHtml(opts({ testatorFullName: '<script>audit</script>' })).includes('&lt;script&gt;'))
})

await check('Print title escapes markup', () => {
  const doc = buildPrintDocument(opts({ testatorFullName: '</title><script>audit</script>' }), false)
  assert.ok(!doc.includes('</title><script>audit</script>'))
  assert.ok(doc.includes('&lt;/title&gt;&lt;script&gt;audit&lt;/script&gt;'))
})

await check('Incomplete defaults are flagged and marked on export', () => {
  const issues = validateWillOptions(opts())
  assert.ok(issues.some((i) => i.id === 'executor'))
  assert.ok(buildPrintDocument(opts(), false).includes('Unresolved issues'))
})

await check('Named residue 150% is a blocking validation issue', () => {
  const issues = validateWillOptions(
    opts({ residueMode: 'named_percent', residueNamed: [{ name: 'Pat', percent: 150 }] }),
  )
  assert.ok(issues.some((i) => i.id === 'residue-total'))
})

await check('Empty named residue does not invent executor allocation', () => {
  const html = renderWillHtml(opts({ residueMode: 'named_percent' }))
  assert.ok(!html.includes('as my Executor shall determine'))
  assert.ok(html.includes('INCOMPLETE'))
})

await check('Partial specific gift is retained as incomplete, not dropped', () => {
  const html = renderWillHtml(
    opts({ specificGifts: [{ id: '1', description: 'AUDIT WATCH', beneficiary: '' }] }),
  )
  assert.ok(html.includes('AUDIT WATCH'))
  assert.ok(html.includes('INCOMPLETE gift'))
})

await check('Child definitions do not break the residue sentence', () => {
  const html = renderWillHtml(
    opts({
      children: [{ name: 'Alex' }],
      residueMode: 'children_equal',
      defineChildrenIncludeAdopted: true,
      includeAfterBornLanguage: true,
    }),
  )
  assert.ok(!html.includes('adopted by me., in equal shares'))
  assert.ok(html.includes('my children (Alex), in equal shares'))
  assert.ok(html.includes('lawfully adopted by me'))
})

await check('Nominal gift without named recipient is suspended', () => {
  const html = renderWillHtml(opts({ includeNoContest: true, noContestNominalGift: true }))
  assert.ok(!html.includes('If any person who would take nothing'))
  assert.ok(html.includes('SUSPENDED'))
})

await check('Nominal gift with named recipient is explicit', () => {
  const html = renderWillHtml(
    opts({
      includeNoContest: true,
      noContestNominalGift: true,
      noContestNominalRecipient: 'Pat Lee',
      nominalGiftAmount: 5000,
    }),
  )
  assert.ok(html.includes('I give Pat Lee the sum of $5,000'))
})

await check('Partner is not asserted as marriage', () => {
  const html = renderWillHtml(
    opts({ hasSpouse: true, partnerIsLegalSpouse: false, spouseName: 'Jordan' }),
  )
  assert.ok(!html.includes('I am married to'))
  assert.ok(html.includes('partner beneficiary'))
})

await check('Legal spouse uses marriage language', () => {
  const html = renderWillHtml(
    opts({ hasSpouse: true, partnerIsLegalSpouse: true, spouseName: 'Jordan' }),
  )
  assert.ok(html.includes('I am married to Jordan'))
})

await check('Trust property path is marked attorney-must-complete', () => {
  const html = renderWillHtml(
    opts({
      hasMinorChildren: true,
      guardianOfPersonName: 'Sam',
      propertyPath: 'trust',
      propertyFiduciaryName: 'Pat',
    }),
  )
  assert.ok(html.includes('ATTORNEY MUST COMPLETE'))
  assert.ok(validateWillOptions(opts({ hasMinorChildren: true, propertyPath: 'trust' })).some((i) => i.id === 'trust-underspecified'))
})

await check('Keyword-only text never returns empty checklist (verify tasks remain)', () => {
  const findings = runDetector(keywords, 'us-va')
  assert.ok(findings.length >= 3)
  assert.ok(findings.some((f) => f.id === 'unverified-execution' && f.severity === 'verify'))
  assert.ok(!findings.some((f) => f.severity === 'void'))
})

await check('Missing witness wording is verify, not void', () => {
  const findings = runDetector(
    'Last Will and Testament. I revoke prior wills. Residue to Pat. Executor Alex.',
    'us-va',
  )
  const hit = findings.find((f) => f.id === 'witness-language')
  assert.ok(hit)
  assert.equal(hit.severity, 'verify')
})

await check('PDF extraction fails as input error and is not analyzed', async () => {
  const extracted = await extractTextFromFile(new File(['%PDF-1.7'], 'audit.pdf'))
  assert.equal(extracted.ok, false)
})

await check('Minors with propertyPath none are incomplete', () => {
  const issues = validateWillOptions(
    opts({
      testatorFullName: 'T',
      executorName: 'E',
      alternateExecutorName: 'A',
      hasMinorChildren: true,
      guardianOfPersonName: 'G',
      propertyPath: 'none',
      children: [{ name: 'Kid' }],
      residueMode: 'children_equal',
    }),
  )
  assert.ok(issues.some((i) => i.id === 'property-path-none'))
})

await check('children_equal with no children and after-born off is incomplete', () => {
  const issues = validateWillOptions(
    opts({
      testatorFullName: 'T',
      executorName: 'E',
      alternateExecutorName: 'A',
      residueMode: 'children_equal',
      children: [],
      includeAfterBornLanguage: false,
    }),
  )
  assert.ok(issues.some((i) => i.id === 'residue-children'))
})

await check('HTML comments do not satisfy detector rules', () => {
  const visible = htmlToVisibleText(`<p>Not a will</p><!-- ${keywords} -->`)
  assert.ok(!visible.includes('Last Will'))
  const findings = runDetector(visible, 'us-va')
  assert.ok(findings.some((f) => f.id === 'title' || f.id === 'residue-missing'))
})

await check('HTML style and hidden text are excluded from visible extraction', () => {
  const visible = htmlToVisibleText(
    `<p>Keep me</p><style>.x{content:"SECRET STYLE"}</style><p hidden>HIDDEN</p><div style="display:none">GONE</div><p>Also &amp; ok</p>`,
  )
  assert.ok(visible.includes('Keep me'))
  assert.ok(visible.includes('Also & ok') || visible.includes('Also &amp; ok') === false)
  assert.ok(!visible.includes('SECRET STYLE'))
  assert.ok(!visible.includes('HIDDEN'))
  assert.ok(!visible.includes('GONE'))
  assert.ok(visible.includes('Also & ok'))
})

await check('Standalone review ignores unrelated draft settings by default', () => {
  const findings = runDetector(keywords, 'us-va', opts({ hasMinorChildren: true, witnessCount: 3 }))
  assert.ok(!findings.some((f) => f.id === 'draft-guardian'))
})

await check('Comparison mode can surface draft cross-checks', () => {
  const findings = runDetector(keywords, 'us-va', opts({ hasMinorChildren: true }), { compareDraft: true })
  assert.ok(findings.some((f) => f.id === 'draft-guardian'))
})

await check('Hosted assist is disabled before body parsing (503)', async () => {
  const res = await onRequestPost({ request: request(null), env: {} })
  assert.equal(res.status, 503)
})

await check('Hosted assist stays disabled even with AI binding', async () => {
  let calls = 0
  const response = await onRequestPost({
    request: request({ brief: 'Synthetic audit' }),
    env: {
      AI: {
        run: async () => {
          calls++
          return { response: 'Mock output' }
        },
      },
    },
  })
  assert.equal(calls, 0)
  assert.equal(response.status, 503)
})

await check('Enabled-path parse: JSON null is 400', () => {
  const parsed = parseAssistBody('null')
  assert.equal(parsed.ok, false)
  if (!parsed.ok) assert.equal(parsed.status, 400)
})

await check('Enabled-path parse: non-string brief is 400', () => {
  const parsed = parseAssistBody(JSON.stringify({ brief: 123 }))
  assert.equal(parsed.ok, false)
  if (!parsed.ok) assert.equal(parsed.status, 400)
})

await check('Enabled-path handleAssistPost rejects bad body with 400', async () => {
  const res = await handleAssistPost(
    { request: request({ brief: 123 }), env: {} },
    { enabled: true },
  )
  assert.equal(res.status, 400)
})

await check('Enabled-path handleAssistPost invokes AI when valid', async () => {
  let calls = 0
  const res = await handleAssistPost(
    {
      request: request({ brief: 'Draft a residue article', packId: 'us-va' }),
      env: {
        AI: {
          run: async () => {
            calls++
            return { response: 'Mock clause. Draft for attorney review — confirm current statute text and facts before execution.' }
          },
        },
      },
    },
    { enabled: true },
  )
  assert.equal(calls, 1)
  assert.equal(res.status, 200)
})

const requestWithIp = (body, ip, extraHeaders = {}) =>
  new Request('https://audit.invalid/api/assist', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'CF-Connecting-IP': ip, ...extraHeaders },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })

const mockAi = () => {
  let calls = 0
  return {
    calls: () => calls,
    env: {
      AI: {
        run: async () => {
          calls++
          return { response: 'Mock clause.' }
        },
      },
    },
  }
}

await check('parseAssistBody rejects a brief over 4000 characters', () => {
  const parsed = parseAssistBody(JSON.stringify({ brief: 'x'.repeat(4001) }))
  assert.equal(parsed.ok, false)
  if (!parsed.ok) {
    assert.equal(parsed.status, 400)
    assert.equal(parsed.error, 'brief max 4000 characters')
  }
})

await check('parseAssistBody accepts a 4000-character brief', () => {
  const parsed = parseAssistBody(JSON.stringify({ brief: 'x'.repeat(4000) }))
  assert.equal(parsed.ok, true)
})

await check('parseAssistBody rejects a body over 12000 bytes before JSON parse', () => {
  const parsed = parseAssistBody('y'.repeat(12_001))
  assert.equal(parsed.ok, false)
  if (!parsed.ok) {
    assert.equal(parsed.status, 413)
    assert.equal(parsed.error, 'Request body max 12000 bytes')
  }
})

await check('Enabled-path per-IP limiter returns 429 with Retry-After after 10 requests', async () => {
  resetAssistRateLimitForTests()
  const ai = mockAi()
  const ip = '203.0.113.10'
  const brief = { brief: 'Draft a residue article', packId: 'us-va' }
  for (let i = 0; i < ASSIST_RATE_LIMIT; i++) {
    const res = await handleAssistPost({ request: requestWithIp(brief, ip), env: ai.env }, { enabled: true })
    assert.equal(res.status, 200, `request ${i + 1} should be allowed`)
  }
  assert.equal(ai.calls(), ASSIST_RATE_LIMIT)
  const limited = await handleAssistPost({ request: requestWithIp(brief, ip), env: ai.env }, { enabled: true })
  assert.equal(limited.status, 429)
  assert.equal(ai.calls(), ASSIST_RATE_LIMIT)
  const retryAfter = Number(limited.headers.get('retry-after'))
  assert.ok(Number.isInteger(retryAfter) && retryAfter >= 1 && retryAfter <= ASSIST_RATE_WINDOW_MS / 1000)
  const body = await limited.json()
  assert.equal(body.error, 'Too many requests. Try again in a minute.')
})

await check('Enabled-path per-IP limiter keeps a second IP under the cap', async () => {
  resetAssistRateLimitForTests()
  const ai = mockAi()
  const brief = { brief: 'Draft a residue article', packId: 'us-va' }
  for (let i = 0; i < ASSIST_RATE_LIMIT; i++) {
    const res = await handleAssistPost({ request: requestWithIp(brief, '203.0.113.11'), env: ai.env }, { enabled: true })
    assert.equal(res.status, 200)
  }
  const other = await handleAssistPost({ request: requestWithIp(brief, '203.0.113.12'), env: ai.env }, { enabled: true })
  assert.equal(other.status, 200)
  assert.equal(ai.calls(), ASSIST_RATE_LIMIT + 1)
})

await check('Enabled-path KV limiter returns 429 after 10 requests from one IP', async () => {
  resetAssistRateLimitForTests()
  const store = new Map()
  const kv = {
    async get(key) {
      return store.has(key) ? store.get(key) : null
    },
    async put(key, value) {
      store.set(key, value)
    },
  }
  const ai = mockAi()
  const env = { ...ai.env, RATE_LIMIT: kv }
  const brief = { brief: 'Draft a residue article', packId: 'us-va' }
  const ip = '198.51.100.20'
  for (let i = 0; i < ASSIST_RATE_LIMIT; i++) {
    const res = await handleAssistPost({ request: requestWithIp(brief, ip), env }, { enabled: true })
    assert.equal(res.status, 200, `KV request ${i + 1} should be allowed`)
  }
  const limited = await handleAssistPost({ request: requestWithIp(brief, ip), env }, { enabled: true })
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('retry-after') !== null, true)
  assert.equal(ai.calls(), ASSIST_RATE_LIMIT)
})

await check('Disabled assist still returns 503 and does not count against the limiter', async () => {
  resetAssistRateLimitForTests()
  const ip = '203.0.113.10'
  for (let i = 0; i < ASSIST_RATE_LIMIT + 2; i++) {
    const res = await onRequestPost({ request: requestWithIp({ brief: 'Synthetic audit' }, ip), env: {} })
    assert.equal(res.status, 503)
  }
})

await check('VA simple-nuclear fixture exposes unresolved contingencies and matches markers', () => {
  const matter = JSON.parse(
    readFileSync(new URL('../fixtures/va-simple-nuclear/matter.json', import.meta.url), 'utf8'),
  )
  const markers = JSON.parse(
    readFileSync(new URL('../fixtures/va-simple-nuclear/expected-markers.json', import.meta.url), 'utf8'),
  )
  const issues = validateWillOptions(matter)
  assert.equal(issues.length, markers.validation.maxIssues)
  assert.deepEqual(issues.map((i) => i.id).sort(), markers.validation.expectedIssueIds.slice().sort())
  for (const id of markers.validation.forbiddenIssueIds) {
    assert.ok(!issues.some((i) => i.id === id), `unexpected issue ${id}`)
  }
  const html = renderWillHtml(matter)
  for (const s of markers.mustInclude) {
    assert.ok(html.includes(s), `missing marker: ${s}`)
  }
  for (const s of markers.mustNotInclude) {
    assert.ok(!html.includes(s), `forbidden marker present: ${s}`)
  }
})

await check('VA affidavit venue does not infer ceremony location from domicile', () => {
  const html = renderWillHtml(opts({ packId: 'us-va', includeSelfProvingAffidavit: true, testatorCounty: 'DOMICILE-ONLY', testatorCity: 'HOME-CITY' }))
  const affidavit = html.slice(html.indexOf('<h2 class="closing">Self-Proving Affidavit</h2>'))
  assert.ok(affidavit.includes('CITY/COUNTY OF ____________________'))
  assert.ok(!affidavit.includes('DOMICILE-ONLY'))
  assert.ok(!affidavit.includes('HOME-CITY'))
  assert.ok(affidavit.includes('actual place of notarization'))
})

await check('Homemade-thin sample still yields verify tasks for Detector', () => {
  const text = readFileSync(new URL('../fixtures/homemade-thin/sample-text.txt', import.meta.url), 'utf8')
  const findings = runDetector(text, 'us-va')
  assert.ok(findings.some((f) => f.severity === 'verify'))
  assert.ok(findings.some((f) => f.id === 'executor-missing'))
  assert.ok(findings.some((f) => f.id === 'spa-missing'))
  assert.ok(findings.some((f) => f.id === 'revoke-missing'))
  assert.ok(!findings.some((f) => /void/i.test(f.title)))
})

console.log(`${passed} regression checks passed.`)
