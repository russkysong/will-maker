/** Run: node tests/storage-features-repro.mjs */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('../', import.meta.url))
const bundle = await build({
  entryPoints: [root + 'src/storage/workspace.ts'],
  bundle: true, platform: 'node', format: 'esm', write: false,
})
const {
  createWorkspace, parseWorkspace, serializeWorkspace, loadRecovery, saveRecovery,
  clearRecovery, listMatters, saveMatter, deleteMatter,
} = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`)

const recoveryKey = 'will-maker:recovery:v1'
const mattersKey = 'will-maker:matters:v1'
const values = new Map()
const storage = {
  getItem: (key) => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, value),
  removeItem: (key) => values.delete(key),
}
const project = (workspace) => JSON.stringify({ format: 'will-maker-project', version: 1, workspace })
const workspace = createWorkspace()
assert.equal(workspace.options.packId, 'us-upc-core')
assert.equal(workspace.review.text, '')
assert.deepEqual(workspace.library, [])
workspace.options.testatorFullName = 'Client One'
workspace.options.customClauses = [{ id: 'clause-1', title: 'Wish', text: 'Preserve this text.' }]
workspace.review = { text: 'Original will', packId: 'us-va', executionType: 'typed', baselineText: 'First text', hasRun: true, compareDraft: false, sourceName: 'will.txt' }
workspace.library = [{ id: 'library-1', title: 'Local provision', text: 'Clause text', source: 'Firm', version: '1', packId: 'general', updatedAt: '2026-10-21T00:00:00.000Z' }]
assert.deepEqual(parseWorkspace(serializeWorkspace(workspace)), workspace)
assert.equal(loadRecovery(storage), null)
saveRecovery(storage, workspace)
assert.deepEqual(loadRecovery(storage), workspace)
clearRecovery(storage)
assert.equal(loadRecovery(storage), null)

const oldOptions = JSON.parse(readFileSync(new URL('../fixtures/va-simple-nuclear/matter.json', import.meta.url)))
const migrated = parseWorkspace(project({ ...workspace, options: oldOptions }))
assert.equal(migrated.options.testatorFullName, oldOptions.testatorFullName)
assert.equal(migrated.options.consentToDigitalContentDisclosure, false)
assert.equal(migrated.options.debtsPolicy, 'omit')
assert.deepEqual(migrated.options.customClauses, [])
const unknown = parseWorkspace(project({ ...workspace, junk: true, options: { ...workspace.options, junk: true } }))
assert.ok(!('junk' in unknown) && !('junk' in unknown.options))

const invalidOptions = [
  { packId: 'unknown' }, { testatorFullName: 42 }, { hasSpouse: 'true' },
  { children: [{ name: 42 }] }, { children: {} }, { children: Array(501).fill({ name: 'A' }) },
  { specificGifts: [{ id: 'g', description: 'Watch', beneficiary: null }] },
  { residueNamed: [{ name: 'A', percent: '100' }] },
  { residueNamed: [{ name: 'A', percent: Infinity }] },
  { witnessCount: 4 }, { mortgagePolicy: 'invented' }, { consentToDigitalContentDisclosure: null },
  { customClauses: [{ id: 'c', title: 'Title', text: 42 }] },
  { nonProbateAssets: [{ id: 'n', description: 'Policy', beneficiary: 'A' }] },
]
for (const patch of invalidOptions) assert.throws(() => parseWorkspace(project({ ...workspace, options: { ...workspace.options, ...patch } })))
const missing = { ...workspace.options }
delete missing.executorName
assert.throws(() => parseWorkspace(project({ ...workspace, options: missing })), /executorName/)
assert.throws(() => parseWorkspace(project({ ...workspace, review: { ...workspace.review, executionType: 'other' } })), /executionType/)
assert.throws(() => parseWorkspace(project({ ...workspace, review: { ...workspace.review, text: 'x'.repeat(2 * 1024 * 1024 + 1) } })), /text/)
assert.throws(() => parseWorkspace(project({ ...workspace, library: [workspace.library[0], workspace.library[0]] })), /duplicate/i)
assert.throws(() => parseWorkspace(project({ ...workspace, library: {} })), /library/)
assert.throws(() => parseWorkspace(project({ ...workspace, library: [{ ...workspace.library[0], packId: 'unknown' }] })), /packId/)
assert.throws(() => parseWorkspace('{"format":"will-maker-project","version":1,"workspace":{"__proto__":{}}}'), /unsafe/i)
assert.throws(() => parseWorkspace(JSON.stringify({ format: 'will-maker-project', version: 2, workspace })), /version/i)
assert.throws(() => parseWorkspace('null'))
assert.throws(() => parseWorkspace('{'), /JSON/i)
assert.throws(() => parseWorkspace(' '.repeat(5 * 1024 * 1024 + 1)), /5 MB/)
assert.throws(() => parseWorkspace(project({ ...workspace, review: { ...workspace.review, text: '가'.repeat(2 * 1024 * 1024) } })), /5 MB/)
assert.equal(parseWorkspace(project({ ...workspace, options: { ...workspace.options, residueNamed: [{ name: 'A', percent: -1 }] } })).options.residueNamed[0].percent, -1)

const matter = { id: 'matter-1', name: 'Client One', updatedAt: '2026-10-21T00:00:00.000Z', workspace }
assert.deepEqual(listMatters(storage), [])
saveMatter(storage, matter)
assert.deepEqual(listMatters(storage), [matter])
const changed = { ...matter, name: 'Client One revised', workspace: { ...workspace, options: { ...workspace.options, executorName: 'New Executor' } } }
saveMatter(storage, changed)
assert.deepEqual(listMatters(storage), [changed])
saveMatter(storage, { ...matter, id: 'matter-2', name: 'Client Two' })
assert.equal(listMatters(storage).length, 2)
assert.equal(listMatters(storage).find((m) => m.id === 'matter-1').workspace.options.executorName, 'New Executor')
deleteMatter(storage, 'matter-1')
assert.equal(listMatters(storage)[0].id, 'matter-2')
deleteMatter(storage, 'matter-2')
assert.deepEqual(listMatters(storage), [])

for (const key of [recoveryKey, mattersKey]) {
  values.set(key, '{broken')
  assert.throws(() => key === recoveryKey ? loadRecovery(storage) : listMatters(storage), /JSON/i)
  assert.equal(values.get(key), '{broken')
}
assert.throws(() => saveMatter(storage, matter), /JSON/i)
assert.throws(() => deleteMatter(storage, 'matter-1'), /JSON/i)
assert.equal(values.get(mattersKey), '{broken')
for (const payload of [
  { format: 'will-maker-matters', version: 2, matters: [] },
  { format: 'will-maker-matters', version: 1, matters: {} },
  { format: 'will-maker-matters', version: 1, matters: [matter, matter] },
  { format: 'will-maker-matters', version: 1, matters: [{ ...matter, name: 42 }] },
]) {
  const raw = JSON.stringify(payload)
  values.set(mattersKey, raw)
  assert.throws(() => listMatters(storage))
  assert.throws(() => saveMatter(storage, matter))
  assert.equal(values.get(mattersKey), raw)
}
values.delete(mattersKey)
saveMatter(storage, matter)
const before = values.get(mattersKey)
assert.throws(() => saveMatter(storage, { ...matter, workspace: { ...workspace, options: { ...workspace.options, packId: 'bad' } } }))
assert.equal(values.get(mattersKey), before)
for (const method of ['getItem', 'setItem', 'removeItem']) {
  const failed = { ...storage, [method]: () => { throw new Error('Storage blocked') } }
  const action = method === 'getItem' ? () => loadRecovery(failed) : method === 'setItem' ? () => saveRecovery(failed, workspace) : () => clearRecovery(failed)
  assert.throws(action, /Storage blocked/)
}
console.log('PASS: portable workspace validation, old optional defaults, recovery, matter save/reopen/delete, and preserved corrupt storage')
