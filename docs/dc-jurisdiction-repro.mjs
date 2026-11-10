import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('../', import.meta.url))
const bundle = await build({
  stdin: { contents: `export * from './src/packs/index.ts';
export * from './src/engine/defaults.ts';
export * from './src/engine/renderWill.ts';
export * from './src/engine/validateOptions.ts';
export * from './src/detector/runDetector.ts';
export * from './src/storage/workspace.ts';
export * from './src/wiki/lawMap.ts';
export * from './functions/api/assist.ts';`, resolveDir: root },
  bundle: true, platform: 'node', format: 'esm', write: false,
})
const api = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`)
assert.equal(api.getPack('us-dc')?.label, 'District of Columbia')
const matter = JSON.parse(readFileSync(new URL('../fixtures/dc-simple-family/matter.json', import.meta.url), 'utf8'))
const opts = { ...api.createDefaultOptions(), ...matter }
assert.deepEqual(api.validateWillOptions(opts), [])
const html = api.renderWillHtml(opts)
const guide = api.renderSigningGuideHtml(opts)
assert.match(html, /D\.C\. Code §\s?18-103/)
assert.match(html, /Witness 1/)
assert.match(html, /Witness 2/)
assert.match(html, /§\s?18-104/)
assert.match(html, /District of Columbia Uniform Transfers to Minors Act/)
assert.match(html, /18 years/)
assert.ok(!/Specify the applicable state|Virginia|Va\. Code|UPC/.test(html))
assert.ok(!/notary/i.test(html))
assert.ok(!html.includes('<h2 class="closing">Self-Proving Affidavit'))
assert.ok(!/Virginia|Va\. Code|UPC|complete the statutory SPA/i.test(guide))
assert.match(api.buildPrintDocument(opts, true), /data-pack="us-dc"/)
const badSpa = { ...opts, includeSelfProvingAffidavit: true }
assert.ok(api.validateWillOptions(badSpa).some(i => i.id === 'dc-paper-spa' && i.level === 'block'))
assert.ok(!api.renderWillHtml(badSpa).includes('<h2 class="closing">Self-Proving Affidavit'))
assert.match(api.renderWillHtml({ ...opts, propertyPath: 'conservator' }), /guardian of the estate/)
assert.ok(!api.runDetector(api.htmlToVisibleText(api.renderWillHtml({ ...opts, propertyPath: 'conservator', includeDigitalAssetsNote: false })), 'us-dc').some(f => f.id === 'guardian-property'))
const findings = api.runDetector(api.htmlToVisibleText(html), 'us-dc', opts, { compareDraft: true })
assert.ok(!findings.some(f => /spa-missing|draft-spa|spa-va-form/.test(f.id)))
assert.ok(findings.some(f => f.id === 'dc-interested-witness' && f.statuteCite.includes('18-104')))
// dc-paper-proof names Virginia/UPC affidavits only to say they do not apply to the D.C. paper packet.
assert.ok(!/Virginia|Va\. Code|UPC|64\.2-/.test(JSON.stringify(findings.filter(f => f.id !== 'dc-paper-proof'))))
const handwritten = api.runDetector('Last Will and Testament. I give my estate to Jo.', 'us-dc', undefined, { executionType: 'holographic' })
assert.ok(handwritten.some(f => f.id === 'dc-handwritten-witnesses' && f.statuteCite.includes('18-103')))
assert.ok(!handwritten.some(f => f.id === 'holograph-handwriting'))
const foreignSpa = api.runDetector('Last Will and Testament. Self-proving affidavit. UPC 2-504.', 'us-dc')
assert.ok(foreignSpa.some(f => f.id === 'dc-paper-proof'))
const workspace = api.createWorkspace()
workspace.options = opts
workspace.review.packId = 'us-dc'
workspace.library = [{ id: 'dc-clause', title: 'DC clause', text: 'Example', source: 'D.C. Code', version: '1', packId: 'us-dc', updatedAt: '2026-10-23T00:00:00Z' }]
assert.deepEqual(api.parseWorkspace(api.serializeWorkspace(workspace)), workspace)
assert.equal(api.parseAssistBody(JSON.stringify({ brief: 'Draft an article', packId: 'us-dc' })).packId, 'us-dc')
const laws = api.LAW_MAP.filter(e => e.packs.includes('us-dc'))
for (const section of ['18-102', '18-103', '18-104', '18-109', '18-308', '18-905', '18-908', '18-1002', '19-113', '19-302', '19-506', '20-312', '20-324', '21-102', '21-305', '21-320', '21-2504']) {
  assert.ok(laws.some(e => e.href?.endsWith('/' + section)), section)
}
assert.ok(laws.every(e => e.family === 'statute' && e.href?.startsWith('https://code.dccouncil.gov/')))
assert.equal(new Set(api.LAW_MAP.map(e => e.id)).size, api.LAW_MAP.length)
assert.ok(api.listPacks().some(p => p.id === 'us-dc'))
// Main keeps UPC § 2-502 on the shared UPC core for every pack (packs ['upc-core', 'all']), so the D.C. Sources tab lists it.
const upc502 = api.LAW_MAP.find(e => e.id === 'upc-502')
assert.ok(upc502, 'upc-502 law-map entry exists')
assert.equal(upc502.cite, 'UPC § 2-502')
assert.deepEqual(upc502.packs, ['upc-core', 'all'])
assert.ok(api.LAW_MAP.filter(e => e.packs.includes('all') || e.packs.includes('us-dc')).some(e => e.id === 'upc-502'), 'upc-502 shown for us-dc')
for (const file of ['src/components/Wizard.tsx', 'src/components/DetectorPanel.tsx', 'src/components/ClauseLibrary.tsx']) {
  assert.ok(readFileSync(new URL('../' + file, import.meta.url), 'utf8').includes('listPacks().map'), file)
}
assert.ok(readFileSync(new URL('../shared/agent-instructions.txt', import.meta.url), 'utf8').includes('us-dc'))
console.log(`D.C. drafting, proof, review, persistence, API, selectors, and ${laws.length} statute entries passed.`)
