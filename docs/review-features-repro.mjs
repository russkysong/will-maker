import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { Document, Packer, Paragraph } from 'docx'
const root = fileURLToPath(new URL('../', import.meta.url))
const result = await build({ stdin: { contents: `export * from './src/detector/runDetector.ts'; export * from './src/detector/reviewReport.ts';`, resolveDir: root }, bundle: true, platform: 'node', format: 'esm', write: false, plugins: [{ name: 'browser-import-test', setup(build) {
  build.onResolve({ filter: /^pdfjs-dist$/ }, () => ({ path: import.meta.resolve('pdfjs-dist/legacy/build/pdf.mjs'), external: true }))
  build.onResolve({ filter: /pdf\.worker\.min\.mjs\?url$/ }, () => ({ path: 'worker-url', namespace: 'fixture' }))
  build.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: `export default ${JSON.stringify(import.meta.resolve('pdfjs-dist/build/pdf.worker.min.mjs'))}`, loader: 'js' }))
  build.onResolve({ filter: /^mammoth$/ }, () => ({ path: fileURLToPath(new URL('../node_modules/mammoth/mammoth.browser.js', import.meta.url)) }))
} }] })
const api = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`)
const text = '😀 Last Will and Testament\r\nTo my children. My guardian is Jo. Executor Lee. Residue to Jo. I revoke prior wills.'
const typed = api.runDetector(text, 'us-va', undefined, { executionType: 'typed' })
const hand = api.runDetector(text, 'us-va', undefined, { executionType: 'holographic' })
assert.ok(typed.some(f => f.id === 'witness-language'))
assert.ok(!hand.some(f => /witness-language|witness-count-thin|spa-missing/.test(f.id)))
assert.ok(hand.some(f => f.id === 'holograph-handwriting'))
assert.ok(hand.some(f => f.id === 'holograph-original'))
assert.ok(hand.some(f => f.id === 'unverified-signatures'))
const unknown = api.runDetector(text, 'us-upc-core', undefined, { executionType: 'unsure' })
assert.ok(unknown.some(f => f.id === 'execution-type'))
assert.ok(!unknown.some(f => /witness-language|spa-missing/.test(f.id)))
for (const f of typed) if (f.evidence) assert.equal(text.slice(f.evidence.start, f.evidence.end), f.evidence.text)
const child = typed.find(f => f.id === 'children-def')
assert.equal(child.evidence.start, text.indexOf('To my children'))
assert.ok(!typed.find(f => f.id === 'spa-missing').evidence)
assert.ok(!api.runDetector(text, 'us-upc-core').some(f => /Virginia|64\.2-|Va\. Code/.test(JSON.stringify(f))))
for (const file of [new File(['%PDF-1.7'], 'bad.pdf'), new File(['\0invalid'], 'bad.txt'), new File([new Uint8Array([0xff, 0xfe])], 'bad-utf8.txt'), new File(['bad'], 'bad.docx'), new File(['text'], 'bad.exe'), new File([''], 'empty.txt')]) {
  assert.equal((await api.extractTextFromFile(file)).ok, false, file.name)
}
const plain = await api.extractTextFromFile(new File([text], 'will.txt'))
assert.equal(plain.text, text)
assert.equal((await api.extractTextFromFile(new File(['I give $1,234.56 to Sam.\nExecutor Lee.'], 'amounts.txt'))).ok, true)
const html = await api.extractTextFromFile(new File(['<p>Keep</p><script>alert(1)</script><p hidden>Secret</p>'], 'will.html'))
assert.equal(html.text, 'Keep')
const state = { text, baselineText: 'Last Will. To my children.', packId: 'us-va', executionType: 'typed', compareDraft: false, hasRun: true, sourceName: '<script>source</script>.txt' }
const report = api.createReviewReport(state)
assert.ok(report.comparison.diff.some(d => d.added))
assert.ok(report.comparison.resolved.some(f => f.id === 'residue-missing'))
assert.ok(report.comparison.remaining.some(f => f.id === 'children-def'))
assert.ok(report.comparison.changed.some(f => f.id === 'alt-executor'))
assert.deepEqual(JSON.parse(api.reviewReportJson(report)).findings, JSON.parse(JSON.stringify(report.findings)))
assert.ok(api.reviewReportMarkdown(report).includes('&lt;script&gt;source&lt;/script&gt;.txt'))
assert.ok(!api.reviewReportMarkdown(report).includes('<script>'))
assert.ok(api.reviewReportMarkdown({ ...report, source: { ...report.source, name: '[link](javascript:alert(1))' } }).includes('\\[link\\]\\('))
assert.ok(report.findings.some(f => f.evidence?.text === 'To my children'))
console.log('Review import, execution selection, evidence, comparison, and report checks passed.')

// Real browser Mammoth bundle and PDF.js parser; the Node harness maps only the worker URL / legacy compatibility entry.
const docx = await Packer.toBuffer(new Document({ sections: [{ children: [new Paragraph('Last Will and Testament. Residue to Jo.')] }] }))
const importedDocx = await api.extractTextFromFile(new File([docx], 'real.docx'))
assert.equal(importedDocx.ok, true, importedDocx.ok ? '' : importedDocx.error.slice(0, 300))
assert.ok(importedDocx.text.includes('Residue to Jo.'))
function makePdf(stream) {
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>', `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
  let output = '%PDF-1.4\n'
  const offsets = []
  for (let n = 0; n < objects.length; n++) { offsets.push(output.length); output += `${n + 1} 0 obj\n${objects[n]}\nendobj\n` }
  const xref = output.length
  output += `xref\n0 6\n0000000000 65535 f \n${offsets.map(n => String(n).padStart(10, '0') + ' 00000 n ').join('\n')}\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return output
}
const importedPdf = await api.extractTextFromFile(new File([makePdf('BT /F1 12 Tf 40 720 Td (Last Will and Testament. Residue to Jo.) Tj ET')], 'real.pdf'))
assert.equal(importedPdf.ok, true, importedPdf.ok ? '' : importedPdf.error.slice(0, 300))
assert.ok(importedPdf.text.includes('Residue to Jo.'))
const scan = await api.extractTextFromFile(new File([makePdf('')], 'scan.pdf'))
assert.equal(scan.ok, false)
assert.match(scan.error, /No readable text|scanned/)
const bomb = Buffer.from(docx)
const directory = bomb.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]))
bomb.writeUInt32LE(31 * 1024 * 1024, directory + 24)
const expansion = await api.extractTextFromFile(new File([bomb], 'oversized.docx'))
assert.equal(expansion.ok, false)
assert.match(expansion.error, /30 MB/)
console.log('Real DOCX/PDF text extraction, textless PDF error, and DOCX expansion limit passed.')
