import assert from 'node:assert/strict'
import { build } from 'esbuild'
const bundle=await build({stdin:{contents:"export * from './src/lab/precedents.ts'; export * from './src/lab/lessons.ts'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',write:false})
const {PRECEDENTS,CLAUSE_TOPICS,createLabProgress,parseLabProgress,saveLabProgress,loadLabProgress,formatLabNotes,LAB_KEY}=await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`)
assert.equal(PRECEDENTS.length,8)
assert.equal(new Set(PRECEDENTS.map(p=>p.id)).size,8)
assert.equal(CLAUSE_TOPICS.length,6)
assert.equal(CLAUSE_TOPICS.reduce((n,t)=>n+t.variants.length,0),24)
for(const source of PRECEDENTS){
 assert.ok(source.issuer && source.version && source.checked && source.focus.length)
 assert.ok(source.url.startsWith('https://'))
 assert.equal(source.access,'publisher-original')
}
for(const topic of CLAUSE_TOPICS){
 assert.ok(topic.exercise && topic.checkpoints.length>=3)
 assert.equal(topic.variants.length,4)
 for(const variant of topic.variants){
  assert.ok(variant.text && variant.why && variant.watch)
  assert.equal(variant.origin,'Original teaching variant')
  assert.ok(variant.references.length)
  for(const ref of variant.references) assert.ok(PRECEDENTS.some(p=>p.id===ref.precedentId) && ref.location)
 }
}
const old=createLabProgress()
assert.deepEqual(parseLabProgress(JSON.stringify({version:1,progress:old})),old)
const progress={...old,answers:{'practice:intake':'Existing notes','precedent:residue':'Alternative gift wording <script>example</script>'}}
const data=new Map([['will-maker:recovery:v1','client matter']])
const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
saveLabProgress(storage,progress)
assert.deepEqual(loadLabProgress(storage),progress)
assert.equal(data.get('will-maker:recovery:v1'),'client matter')
assert.equal(data.has(LAB_KEY),true)
assert.ok(formatLabNotes(progress).includes('Alternative gift wording <script>example</script>'))
assert.ok(formatLabNotes(progress).includes('Existing notes'))
assert.throws(()=>parseLabProgress(JSON.stringify({version:1,progress:{...progress,answers:{'precedent:unknown':'x'}}})))
assert.throws(()=>parseLabProgress(JSON.stringify({version:1,progress:{...progress,choices:{'precedent:residue':0}}})))
console.log('PASS: eight attributed original-form links; 24 original variants; six adaptation exercises; legacy and isolated exercise recovery')
