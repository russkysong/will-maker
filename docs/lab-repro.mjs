import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { createRequire } from 'node:module'
const bundle = await build({ stdin: { contents: "export * from './src/lab/lessons.ts'", resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'esm', write: false })
const { LESSONS, createLabProgress, parseLabProgress, saveLabProgress, loadLabProgress, LAB_KEY, canReview, isReviewed } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`)
assert.equal(LESSONS.length, 5)
assert.equal(new Set(LESSONS.map(l => l.id)).size, 5)
for (const lesson of LESSONS) {
  assert.ok(lesson.prompt && lesson.repair && lesson.hint)
  assert.ok(lesson.example.length && lesson.points.length && lesson.sources.length)
  assert.equal(lesson.question.choices.filter(c => c.recommended).length, 1)
  assert.ok(lesson.question.choices.every(c => c.feedback))
  assert.ok(lesson.sources.every(s => s.href.startsWith('https://')))
}
let progress = createLabProgress()
assert.equal(progress.mode, 'practice')
assert.equal(canReview('   '), false)
assert.equal(canReview('My alternative formulation'), true)
progress.answers['practice:fiduciaries'] = 'I appoint Alex Rivera; Sam Patel will serve if Alex cannot.'
progress.reviewed.push('practice:fiduciaries')
assert.equal(isReviewed(progress, 'practice:fiduciaries'), true)
assert.equal(isReviewed(progress, 'repair:fiduciaries'), false)
const values = new Map([['will-maker:recovery:v1', 'CLIENT DATA']])
const storage = { getItem: k => values.get(k) ?? null, setItem: (k,v) => values.set(k,v), removeItem:k=>values.delete(k) }
saveLabProgress(storage, progress)
assert.deepEqual(loadLabProgress(storage), progress)
assert.equal(values.get('will-maker:recovery:v1'), 'CLIENT DATA')
assert.notEqual(LAB_KEY, 'will-maker:recovery:v1')
for (const bad of ['{', '{}', JSON.stringify({ version: 2, progress }), JSON.stringify({ version: 1, progress: {...progress, mode:'unknown'} }), JSON.stringify({ version:1, progress:{...progress, answers:{'practice:fiduciaries':55}} }), JSON.stringify({version:1,progress:{...progress,reviewed:['unknown:key']}})]) {
  assert.throws(() => parseLabProgress(bad))
}
values.set(LAB_KEY, '{broken')
assert.throws(() => loadLabProgress(storage))
assert.equal(values.get(LAB_KEY), '{broken')
const brokenStorage = {...storage, setItem:()=>{throw new Error('Quota exceeded')}}
assert.throws(() => saveLabProgress(brokenStorage, progress), /Quota/)
assert.throws(() => parseLabProgress(JSON.stringify({version:1,progress:{...progress,answers:{'practice:intake':'a'.repeat(20001)}}})))
console.log('PASS: Drafting Lab lessons, flexible attempts, isolated recovery, malformed/oversize/quota handling and reviewed progress')
const ui = await build({ stdin:{contents:"export {DraftingLab} from './src/components/DraftingLab.tsx'; export {renderToStaticMarkup} from 'react-dom/server'; export {createElement} from 'react'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',write:false,jsx:'automatic',packages:'bundle' })
const compiled={exports:{}}
new Function('require','module','exports',ui.outputFiles[0].text)(createRequire(import.meta.url),compiled,compiled.exports)
const {DraftingLab,renderToStaticMarkup,createElement}=compiled.exports
globalThis.localStorage=storage
const attempt=createLabProgress()
attempt.answers['practice:intake']='<script>UNTRUSTED ATTEMPT</script>'
saveLabProgress(storage,attempt)
let html=renderToStaticMarkup(createElement(DraftingLab))
assert.ok(html.includes('&lt;script&gt;UNTRUSTED ATTEMPT&lt;/script&gt;'))
assert.ok(!html.includes('<script>UNTRUSTED ATTEMPT</script>'))
assert.ok(!html.includes('One drafting approach'))
attempt.mode='example'
saveLabProgress(storage,attempt)
html=renderToStaticMarkup(createElement(DraftingLab))
assert.ok(html.includes('One drafting approach'))
assert.ok(!html.includes('type="radio"'))
assert.ok(!html.includes('UNTRUSTED ATTEMPT'))
console.log('PASS: attempts rendered as escaped text; worked examples show annotations and do not expose draft answers or unsupported response keys')
