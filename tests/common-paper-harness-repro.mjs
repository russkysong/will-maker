// Run: node tests/common-paper-harness-repro.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('../', import.meta.url))
const scorecard = JSON.parse(readFileSync(new URL('../fixtures/common-paper/scorecard.json', import.meta.url), 'utf8'))
const servicesMatter = JSON.parse(readFileSync(new URL('../fixtures/common-paper/services-matter.json', import.meta.url), 'utf8'))
const ndaMatter = JSON.parse(readFileSync(new URL('../fixtures/common-paper/nda-matter.json', import.meta.url), 'utf8'))
const saasMatter = JSON.parse(readFileSync(new URL('../fixtures/common-paper/saas-matter.json', import.meta.url), 'utf8'))
const licenseMatter = JSON.parse(readFileSync(new URL('../fixtures/common-paper/license-matter.json', import.meta.url), 'utf8'))
const onewayMatter = JSON.parse(readFileSync(new URL('../fixtures/common-paper/oneway-matter.json', import.meta.url), 'utf8'))
const readme = readFileSync(new URL('../fixtures/common-paper/README.md', import.meta.url), 'utf8')

const bundle = await build({
  stdin: {
    contents: `export * from './src/contracts/schema.ts';
export * from './src/contracts/validateServices.ts';
export * from './src/contracts/renderServices.ts';
export * from './src/contracts/reviewServices.ts';
export * from './src/contracts/nda.ts';
export * from './src/contracts/commercial.ts';
export * from './src/contracts/oneway.ts';
export * from './src/storage/workspace.ts';`,
    resolveDir: root,
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
})
const api = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`)

function visible(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
}

assert.ok(readme.includes(scorecard.attribution))
assert.ok(readme.includes('CC BY 4.0'))

const servicesHtml = visible(api.renderServicesHtml(servicesMatter))
for (const marker of scorecard.servicesMustInclude) assert.ok(servicesHtml.includes(marker), `services missing ${marker}`)
for (const marker of scorecard.mustNotInclude) assert.ok(!servicesHtml.includes(marker), `services invented ${marker}`)
assert.equal(api.validateServicesOptions(servicesMatter).length, 0)
assert.deepEqual(api.runServicesReview(servicesHtml, servicesMatter, { compareDraft: true }).map((finding) => finding.id), [
  'signer-authority',
  'master-agreement',
  'services-confidentiality-usual',
  'services-liability-usual',
  'services-performance-usual',
  'services-indemnity-usual',
])

const blankServices = visible(api.renderServicesHtml(api.createDefaultServices()))
assert.ok(!blankServices.includes('Delaware'))
assert.ok(!blankServices.includes('courts of'))
assert.ok(blankServices.includes('[GOVERNING LAW]'))

const ndaHtml = visible(api.renderNdaHtml(ndaMatter))
for (const marker of scorecard.ndaMustInclude) assert.ok(ndaHtml.includes(marker), `nda missing ${marker}`)
for (const marker of scorecard.mustNotInclude) assert.ok(!ndaHtml.includes(marker), `nda invented ${marker}`)
assert.equal(api.validateNdaOptions(ndaMatter).length, 0)
assert.deepEqual(api.runNdaReview(ndaHtml, ndaMatter, { compareDraft: true }).map((finding) => finding.id), ['signer-authority', 'nda-confidentiality-usual'])

const blankNda = visible(api.renderNdaHtml(api.createDefaultNda()))
assert.ok(!blankNda.includes('Delaware'))
assert.ok(blankNda.includes('[GOVERNING LAW]'))
assert.ok(blankNda.includes('[CONFIDENTIALITY TERM NOT SELECTED]'))

function checkDraft(label, html, matter, validate, review, markers, gold) {
  const text = visible(html)
  for (const marker of markers) assert.ok(text.includes(marker), `${label} missing ${marker}`)
  for (const marker of scorecard.mustNotInclude) assert.ok(!text.includes(marker), `${label} invented ${marker}`)
  assert.equal(validate(matter).length, 0)
  assert.deepEqual(review(text, matter, { compareDraft: true }).map((finding) => finding.id), gold)
}

checkDraft('saas', api.renderSaasHtml(saasMatter), saasMatter, api.validateSaasOptions, api.runSaasReview, scorecard.saasMustInclude, [
  'signer-authority',
  'master-agreement',
  'saas-confidentiality-usual',
  'saas-liability-usual',
  'saas-term-usual',
  'saas-indemnity-usual',
])
checkDraft('license', api.renderLicenseHtml(licenseMatter), licenseMatter, api.validateLicenseOptions, api.runLicenseReview, scorecard.licenseMustInclude, [
  'signer-authority',
  'master-agreement',
  'license-confidentiality-usual',
  'license-liability-usual',
  'license-term-usual',
  'license-indemnity-usual',
])
checkDraft('oneway', api.renderOneWayHtml(onewayMatter), onewayMatter, api.validateOneWayOptions, api.runOneWayReview, scorecard.onewayMustInclude, [
  'signer-authority',
  'oneway-confidentiality-usual',
])

for (const [label, html] of [
  ['saas', visible(api.renderSaasHtml(api.createDefaultSaas()))],
  ['license', visible(api.renderLicenseHtml(api.createDefaultLicense()))],
  ['oneway', visible(api.renderOneWayHtml(api.createDefaultOneWay()))],
]) {
  assert.ok(html.includes('[GOVERNING LAW]'), label)
  assert.ok(!html.includes('courts of'), label)
  for (const marker of scorecard.mustNotInclude) assert.ok(!html.includes(marker), `${label} invented ${marker}`)
}
assert.ok(visible(api.renderSaasHtml(api.createDefaultSaas())).includes('[SERVICE NOT STATED]'))
assert.ok(visible(api.renderSaasHtml(api.createDefaultSaas())).includes('[FEE NOT SELECTED]'))
assert.ok(visible(api.renderLicenseHtml(api.createDefaultLicense())).includes('[USE LIMITS NOT STATED]'))
assert.ok(visible(api.renderOneWayHtml(api.createDefaultOneWay())).includes('[CONFIDENTIALITY TERM NOT SELECTED]'))

const workspace = { ...api.createWorkspace(), documentKind: 'saas', saas: saasMatter, license: licenseMatter, oneway: onewayMatter }
const opened = api.parseWorkspace(api.serializeWorkspace(workspace))
assert.equal(opened.documentKind, 'saas')
assert.equal(opened.saas.serviceDescription, saasMatter.serviceDescription)
assert.equal(opened.license.useLimits, licenseMatter.useLimits)
assert.equal(opened.oneway.discloserName, onewayMatter.discloserName)
console.log('Common Paper cover-page harness: services, NDA, SaaS, software license, and one-way NDA keep blanks blank and carry the CC BY 4.0 credit.')
