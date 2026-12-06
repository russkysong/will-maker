/** Run: node tests/drafting-features-repro.mjs */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('../', import.meta.url))
const bundle = await build({
  stdin: {
    contents: `export * from './src/engine/defaults.ts';
export * from './src/engine/renderWill.ts';
export * from './src/engine/validateOptions.ts';`,
    resolveDir: root,
  },
  bundle: true, platform: 'node', format: 'esm', write: false,
})
const { createDefaultOptions, renderWillHtml, validateWillOptions } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`,
)
const opts = (extra = {}) => ({ ...createDefaultOptions(), ...extra })
const optionalHeadings = /Article — (Debts and Encumbrances|Tangible Personal Property|Funeral Wishes|Administration Powers)/
const fixture = JSON.parse(readFileSync(new URL('../fixtures/va-simple-nuclear/matter.json', import.meta.url)))
assert.ok(!optionalHeadings.test(renderWillHtml(opts())))
assert.ok(!optionalHeadings.test(renderWillHtml(fixture)))
assert.equal(renderWillHtml(fixture), renderWillHtml({
  ...fixture, debtsPolicy: 'omit', mortgagePolicy: 'omit', personalPropertyPlan: 'omit',
  personalPropertyRecipient: '', funeralWishes: '', includeAdministrationPowers: false,
  customClauses: [], nonProbateAssets: [],
}))

const html = renderWillHtml(opts({
  debtsPolicy: 'residue', mortgagePolicy: 'subject_to', personalPropertyPlan: 'named',
  personalPropertyRecipient: '<Recipient & Co>', funeralWishes: '<flowers> & music\nSecond wish',
  includeAdministrationPowers: true,
  customClauses: [{ id: 'c1', title: '<Article>', text: '<script>alert(1)</script>\nSecond paragraph' }],
  nonProbateAssets: [{ id: 'n1', description: 'PRIVATE POLICY INVENTORY', beneficiary: 'INVENTORY BENEFICIARY', notes: 'NOT A WILL GIFT' }],
}))
for (const heading of ['Debts and Encumbrances', 'Tangible Personal Property', 'Funeral Wishes', 'Administration Powers']) {
  assert.ok(html.includes(`Article — ${heading}`), heading)
}
assert.ok(html.includes('&lt;Recipient &amp; Co&gt;'))
assert.ok(html.includes('&lt;flowers&gt; &amp; music<br/>Second wish'))
assert.ok(html.includes('Article — &lt;Article&gt;'))
assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;<br/>Second paragraph'))
assert.ok(!html.includes('<script>'))
assert.ok(!/PRIVATE POLICY INVENTORY|INVENTORY BENEFICIARY|NOT A WILL GIFT/.test(html))
assert.ok(html.includes('subject to any mortgage or other encumbrance'))
assert.ok(renderWillHtml(opts({ mortgagePolicy: 'discharge' })).includes('discharge mortgages'))
assert.ok(renderWillHtml(opts({ personalPropertyPlan: 'residue' })).includes('tangible personal property'))

const issues = validateWillOptions(opts({
  debtsPolicy: 'invalid', mortgagePolicy: 'invalid', personalPropertyPlan: 'named',
  customClauses: [{ id: 'incomplete', title: 'Only title', text: '' }],
}))
for (const id of ['debts-policy', 'mortgage-policy', 'personal-property-recipient', 'custom-clause-incomplete']) {
  assert.ok(issues.some((issue) => issue.id === id), id)
}
assert.ok(validateWillOptions(opts({ personalPropertyPlan: 'invalid' })).some((issue) => issue.id === 'personal-property-plan'))
assert.ok(validateWillOptions(opts()).some((issue) => issue.id === 'future-minor-beneficiaries'))
console.log('PASS: optional drafting clauses, old fixture compatibility, escaping, validation, and inventory isolation')
