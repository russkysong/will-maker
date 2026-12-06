/** Run: node tests/contract-features-repro.mjs */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('../', import.meta.url))
const bundle = await build({
  stdin: {
    contents: `export * from './src/contracts/schema.ts';
export * from './src/contracts/renderServices.ts';
export * from './src/contracts/validateServices.ts';
export * from './src/contracts/reviewServices.ts';
export * from './src/engine/defaults.ts';
export * from './src/engine/renderWill.ts';
export * from './src/engine/exportDocuments.ts';
export * from './src/storage/workspace.ts';
export * from './src/contracts/prenup.ts';`,
    resolveDir: root,
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
})
const api = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`)

function visible(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

const workspace = api.createWorkspace()
assert.equal(workspace.documentKind, 'will')
assert.equal(workspace.services.feeMode, 'unset')
assert.equal(api.renderWillHtml(workspace.options), api.renderWillHtml(api.createDefaultOptions()))
assert.equal(api.renderWillHtml(api.createDefaultOptions()).includes('Professional Services Agreement'), false)

const fixture = JSON.parse(readFileSync(new URL('../fixtures/va-simple-nuclear/matter.json', import.meta.url)))
const legacy = JSON.stringify({
  format: 'will-maker-project',
  version: 1,
  workspace: {
    options: fixture,
    review: { text: 'Last Will', packId: 'us-va', executionType: 'typed', baselineText: '', hasRun: false, compareDraft: false, sourceName: 'old.txt' },
    library: [{ id: 'lib-1', title: 'Local', text: 'Kept', source: 'Firm', version: '1', packId: 'us-va', updatedAt: '2026-01-01T00:00:00.000Z' }],
  },
})
const opened = api.parseWorkspace(legacy)
assert.equal(opened.documentKind, 'will')
assert.equal(opened.services.providerName, '')
assert.equal(opened.saas.feeMode, 'unset')
assert.equal(opened.license.useLimits, '')
assert.equal(opened.oneway.discloserName, '')
assert.equal(opened.prenup.partyAName, '')
assert.equal(opened.prenup.propertyMode, 'unset')
assert.equal(opened.services.ipMode, 'unset')
assert.equal(opened.options.testatorFullName, 'Jordan Avery Lee')
assert.equal(api.renderWillHtml(opened.options).includes('Jordan Avery Lee'), true)
assert.equal(api.renderWillHtml(opened.options).includes('Professional Services Agreement'), false)

const blankIssues = api.validateServicesOptions(api.createDefaultServices()).map((issue) => issue.id)
for (const id of ['provider', 'client', 'effective-date', 'services', 'fee-mode', 'term-mode', 'confidentiality', 'ip-mode', 'liability-mode', 'termination', 'governing-law']) {
  assert.ok(blankIssues.includes(id), id)
}
const partial = { ...api.createDefaultServices(), feeMode: 'fixed', fixedFee: 0, paymentDays: 15 }
assert.ok(api.validateServicesOptions(partial).some((issue) => issue.id === 'fee-amount'))
assert.equal(api.validateServicesOptions(partial).some((issue) => issue.id === 'fee-mode'), false)

const agreement = {
  ...api.createDefaultServices(),
  providerName: '<Provider & Co>',
  clientName: 'Harbor Clinic',
  effectiveDate: '2026-11-24',
  servicesDescription: 'Draft the clinic intake notes.',
  feeMode: 'fixed',
  fixedFee: 1500,
  paymentDays: 15,
  termMode: 'dated',
  endDate: '2027-03-01',
  confidentialityMonths: 24,
  ipMode: 'client_owns',
  liabilityMode: 'stated_amount',
  liabilityCapAmount: 5000,
  terminationNoticeDays: 30,
  governingLaw: 'New York',
  chosenCourts: '',
  customClauses: [{ id: 'extra', title: 'Records', text: 'Keep the work papers.' }],
}
const html = api.renderServicesHtml(agreement)
assert.equal(html.includes('<Provider'), false)
assert.equal(html.includes('&lt;Provider &amp; Co&gt;'), true)
assert.equal(html.includes('a fixed fee of $1,500'), true)
assert.equal(html.includes('Client owns the deliverables'), true)
assert.equal(html.includes('limited to $5,000'), true)
assert.equal(html.includes('<script>'), false)
assert.equal(api.validateServicesOptions(agreement).length, 0)
const blocks = api.htmlToDocumentBlocks(html)
assert.ok(blocks.some((block) => block.kind === 'h1' && block.text === 'Professional Services Agreement'))
assert.ok(blocks.some((block) => block.text.includes('a fixed fee of $1,500')))

const thin = 'Agreement\n\nProvider will perform work for Client.'
const thinIds = api.runServicesReview(thin, agreement).map((finding) => finding.id)
for (const id of ['signer-authority', 'master-agreement', 'fees-missing', 'term-missing', 'confidentiality-missing', 'ip-missing', 'liability-missing', 'termination-missing', 'governing-law-missing', 'signatures-missing']) {
  assert.ok(thinIds.includes(id), id)
}
assert.equal(thinIds.includes('parties-missing'), false)
assert.equal(thinIds.includes('services-missing'), false)
const oneSignature = `${thin}\nSignature`
const signatureFinding = api.runServicesReview(oneSignature, agreement).find((finding) => finding.id === 'signatures-missing')
assert.equal(oneSignature.slice(signatureFinding.evidence.start, signatureFinding.evidence.end), signatureFinding.evidence.text)

const rendered = visible(html)
const reviewed = api.runServicesReview(rendered, agreement, { compareDraft: true })
const reviewedIds = reviewed.map((finding) => finding.id)
assert.deepEqual(reviewedIds, [
  'signer-authority',
  'master-agreement',
  'services-confidentiality-usual',
  'services-liability-usual',
  'services-performance-usual',
  'services-indemnity-usual',
])
for (const finding of reviewed) {
  if (finding.evidence) assert.equal(rendered.slice(finding.evidence.start, finding.evidence.end), finding.evidence.text)
}
const compared = api.runServicesReview(thin, agreement, { compareDraft: true })
assert.ok(compared.some((finding) => finding.id === 'draft-provider'))
assert.ok(compared.some((finding) => finding.id === 'draft-fee' && finding.section === 'fees'))

const saved = {
  ...workspace,
  documentKind: 'services',
  services: agreement,
  library: [{ id: 'svc-1', title: 'Records', text: 'Keep the work papers.', source: 'Firm form', version: '1', packId: 'services', updatedAt: '2026-11-24T00:00:00.000Z' }],
}
assert.deepEqual(api.parseWorkspace(api.serializeWorkspace(saved)), saved)
assert.equal(api.parseWorkspace(JSON.stringify({ format: 'will-maker-project', version: 1, workspace: { ...saved, documentKind: 'nda' } })).documentKind, 'nda')

const prenup = {
  ...api.createDefaultPrenup(),
  partyAName: 'Avery Chen',
  partyBName: 'Jordan Hale',
  propertyMode: 'titled',
  supportMode: 'waive',
  deathRightsMode: 'preserve',
  disclosureMode: 'schedules',
  partyAAssets: 'House on Pine Street',
  partyBAssets: 'Savings account',
  partyADebts: 'Car loan',
  partyBDebts: 'Student loan',
  governingLaw: 'Virginia',
}
const prenupHtml = api.renderPrenupHtml(prenup)
const prenupText = visible(prenupHtml)
assert.equal(api.validatePrenupOptions(prenup).length, 0)
assert.equal(prenupHtml.includes('departs'), true)
assert.equal((prenupHtml.match(/class="departs"/g) || []).length, 2)
assert.equal(prenupText.includes('House on Pine Street'), true)
assert.equal(prenupText.includes('courts of'), false)
assert.equal(prenupText.includes('notary'), false)
assert.equal(prenupText.includes('attorney'), false)
assert.equal(prenupText.includes('lawyer'), false)
const prenupIds = api.runPrenupReview(prenupText, prenup, { compareDraft: true }).map((finding) => finding.id)
assert.deepEqual(prenupIds, ['signer-authority', 'counsel-not-named', 'prenup-property-usual', 'prenup-support-usual'])
const supportFinding = api.runPrenupReview(prenupText, prenup, { compareDraft: true }).find((finding) => finding.id === 'prenup-support-usual')
assert.equal(prenupText.slice(supportFinding.evidence.start, supportFinding.evidence.end), supportFinding.evidence.text)
assert.equal(supportFinding.statuteCite, 'Va. Code 20-151')

const blankPrenup = visible(api.renderPrenupHtml(api.createDefaultPrenup()))
for (const marker of ['[FIRST PARTY]', '[SECOND PARTY]', '[PROPERTY DURING THE MARRIAGE NOT SELECTED]', '[SPOUSAL SUPPORT NOT SELECTED]', '[RIGHTS AT DEATH NOT SELECTED]', '[DISCLOSURE NOT SELECTED]', '[GOVERNING LAW]']) {
  assert.equal(blankPrenup.includes(marker), true, marker)
}
assert.equal(blankPrenup.includes("child's right to support"), true)
assert.equal(api.renderPrenupHtml(api.createDefaultPrenup()).includes('class="departs"'), false)
for (const banned of ['Delaware', 'notary', 'attorney', 'lawyer', 'courts of', 'Common Paper']) {
  assert.equal(blankPrenup.includes(banned), false, banned)
}

const waived = { ...api.createDefaultPrenup(), ...prenup, disclosureMode: 'waive', partyAAssets: '', partyBAssets: '', partyADebts: '', partyBDebts: '' }
assert.equal(api.validatePrenupOptions(waived).length, 0)
assert.ok(api.runPrenupReview(visible(api.renderPrenupHtml(waived)), waived).some((finding) => finding.id === 'prenup-disclosure-usual'))
assert.equal(visible(api.renderPrenupHtml(waived)).includes('[FIRST PARTY ASSETS NOT LISTED]'), false)

const prenupWorkspace = { ...api.createWorkspace(), documentKind: 'prenup', prenup }
const { chosenCourts, ...withoutCourts } = prenup
assert.equal(api.parseWorkspace(JSON.stringify({
  format: 'will-maker-project', version: 1,
  workspace: { ...prenupWorkspace, prenup: withoutCourts },
})).prenup.chosenCourts, '')
assert.deepEqual(api.parseWorkspace(api.serializeWorkspace(prenupWorkspace)), prenupWorkspace)

console.log('Services agreement drafting, checklist, legacy will projects, and round-trip checks passed.')
