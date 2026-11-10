// Run: node docs/export-features-repro.mjs
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import mammoth from 'mammoth'
import JSZip from 'jszip'

const root = fileURLToPath(new URL('../', import.meta.url))
const temporary = mkdtempSync(join(root, '.export-repro-'))
let passed = 0
const normalize = (text) => text.replace(/\s+/g, ' ').trim()
async function check(label, fn) {
  await fn()
  console.log(`PASS ${++passed}: ${label}`)
}

try {
  await build({
    stdin: {
      contents: `export * from './src/engine/defaults.ts';
export * from './src/engine/renderWill.ts';
export * from './src/engine/exportDocuments.ts';`,
      resolveDir: root,
    },
    bundle: true,
    packages: 'external',
    platform: 'node',
    format: 'esm',
    outfile: join(temporary, 'export.mjs'),
  })
  const { createDefaultOptions, exportWillDocx, htmlToDocumentBlocks, renderWillHtml, renderSigningGuideHtml, safeFilename, downloadFile } = await import(pathToFileURL(join(temporary, 'export.mjs')).href)
  const fixture = JSON.parse(readFileSync(new URL('../fixtures/va-simple-nuclear/matter.json', import.meta.url), 'utf8'))
  const draft = { ...createDefaultOptions(), ...fixture }
  // Mammoth's raw-text reader omits inline breaks; their XML is checked separately.
  const expectedText = (html) => normalize(htmlToDocumentBlocks(html).map((block) => `${block.marker ? `${block.marker} ` : ''}${block.text.replace(/\n/g, '')}`).join('\n'))
  const readDocument = async (blob) => {
    assert.equal(blob.type, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    const buffer = Buffer.from(await blob.arrayBuffer())
    const text = (await mammoth.extractRawText({ buffer })).value
    const zip = await JSZip.loadAsync(buffer)
    const xml = await zip.file('word/document.xml').async('string')
    return { text, xml }
  }

  await check('Filenames remove path/control characters and handle blank, Unicode, and reserved names', () => {
    assert.equal(safeFilename(' Alice / Bob: "Estate" '), 'Alice-Bob-Estate')
    assert.equal(safeFilename('../..'), 'untitled')
    assert.equal(safeFilename('  '), 'untitled')
    assert.equal(safeFilename('CON'), '_CON')
    assert.equal(safeFilename('LPT1.txt'), '_LPT1.txt')
    assert.equal(safeFilename('김민수'), '김민수')
    assert.equal(safeFilename('A\nB\u0000C'), 'A-B-C')
    assert.ok(safeFilename('a'.repeat(200)).length <= 100)
  })

  await check('Rendered blocks retain line breaks, list order, and decode text exactly once without DOMParser', () => {
    assert.equal(typeof DOMParser, 'undefined')
    const blocks = htmlToDocumentBlocks('<h1>A<br/>B</h1><ol><li>One &amp; &lt;x&gt;</li><li>Two</li></ol><ul><li>Bullet</li></ul><ol><li>Reset</li></ol><p>&amp;lt;literal&amp;gt; &quot;quote&quot;</p>')
    assert.equal(blocks[0].text, 'A\nB')
    assert.deepEqual(blocks.slice(1, 5).map((block) => block.marker), ['1.', '2.', '•', '1.'])
    assert.equal(blocks[1].text, 'One & <x>')
    assert.equal(blocks.at(-1).text, '&lt;literal&gt; "quote"')
  })

  await check('Virginia DOCX matches every preview paragraph in order with headings and signature space', async () => {
    const { text, xml } = await readDocument(await exportWillDocx(draft))
    assert.equal(normalize(text), expectedText(renderWillHtml(draft)))
    assert.ok(text.includes('Last Will and Testament'))
    assert.ok(text.includes(draft.testatorFullName))
    const markers = JSON.parse(readFileSync(new URL('../fixtures/va-simple-nuclear/expected-markers.json', import.meta.url), 'utf8'))
    for (const marker of markers.mustInclude) assert.ok(text.includes(marker), `missing fixture text: ${marker}`)
    const headings = ['Article — Family', 'Article — Residue', 'Article — Executor', 'Article — Survivorship', 'Article — Miscellaneous', 'Attestation', 'Self-Proving Affidavit']
    for (let index = 1; index < headings.length; index++) assert.ok(text.indexOf(headings[index]) > text.indexOf(headings[index - 1]), `wrong clause order: ${headings[index]}`)
    assert.ok(!text.includes('Signing ceremony guide'))
    assert.match(xml, /w:pStyle w:val="Title"/)
    assert.match(xml, /w:pStyle w:val="Heading1"/)
    assert.ok((xml.match(/<w:br\/>/g) || []).length >= 3)
    assert.match(xml, /w:before="280"/)
    assert.match(xml, /w:pgMar[^>]*w:top="1440"/)
    assert.match(xml, /w:pgSz[^>]*w:w="12240"[^>]*w:h="15840"/)
    assert.ok(!xml.includes('<w:numPr>'))
  })

  await check('Optional signing guide follows the will and starts on a new page', async () => {
    const { text, xml } = await readDocument(await exportWillDocx(draft, true))
    assert.equal(normalize(text), expectedText(renderWillHtml(draft) + renderSigningGuideHtml(draft)))
    assert.ok(text.indexOf('Signing ceremony guide') > text.indexOf('Self-Proving Affidavit'))
    assert.match(xml, /w:pageBreakBefore/)
  })

  await check('D.C. DOCX retains paper attestation and guide without a foreign self-proving affidavit', async () => {
    const fixture = JSON.parse(readFileSync(new URL('../fixtures/dc-simple-family/matter.json', import.meta.url), 'utf8'))
    const dc = { ...createDefaultOptions(), ...fixture }
    const { text, xml } = await readDocument(await exportWillDocx(dc, true))
    assert.equal(normalize(text), expectedText(renderWillHtml(dc) + renderSigningGuideHtml(dc)))
    assert.ok(text.includes('D.C. Code § 18-103'))
    assert.ok(text.includes('Attestation'))
    assert.ok(text.includes('Witness 2'))
    assert.ok(!/Self-Proving Affidavit|Virginia|Va\. Code|UPC/.test(text))
    assert.match(xml, /w:pageBreakBefore/)
  })

  await check('Unresolved issues, incomplete gifts, and escaped user markup remain plain document text', async () => {
    const unsafe = {
      ...createDefaultOptions(),
      testatorFullName: 'Alex & "Pat" <script>alert(1)</script> &lt;literal&gt;',
      specificGifts: [{ id: 'incomplete', description: '<img src=x onerror=alert(1)> & watch', beneficiary: '' }],
    }
    const { text, xml } = await readDocument(await exportWillDocx(unsafe))
    assert.ok(text.includes(unsafe.testatorFullName))
    assert.ok(text.includes(unsafe.specificGifts[0].description))
    assert.ok(text.includes('Working draft — unresolved issues'))
    assert.ok(text.includes('INCOMPLETE gift'))
    assert.equal(normalize(text), expectedText(renderWillHtml(unsafe)))
    assert.ok(!xml.includes('<script>'))
    assert.ok(!xml.includes('<img '))
    assert.ok(xml.includes('&lt;script&gt;'))
    assert.ok(xml.includes('&amp;lt;literal&amp;gt;'))
  })

  await check('Download creates and cleans up the browser link and object URL', () => {
    const originalDocument = globalThis.document
    const originalCreate = URL.createObjectURL
    const originalRevoke = URL.revokeObjectURL
    const originalTimeout = globalThis.setTimeout
    const calls = []
    const link = { click() { calls.push('click') }, remove() { calls.push('remove') } }
    globalThis.document = {
      createElement(tag) { assert.equal(tag, 'a'); return link },
      body: { appendChild(value) { assert.equal(value, link); calls.push('append') } },
    }
    URL.createObjectURL = () => 'blob:export-test'
    URL.revokeObjectURL = (url) => calls.push(url)
    globalThis.setTimeout = (fn) => { fn(); return 0 }
    try {
      downloadFile(new Blob(['test']), 'will.docx')
      assert.equal(link.href, 'blob:export-test')
      assert.equal(link.download, 'will.docx')
      assert.deepEqual(calls, ['append', 'click', 'remove', 'blob:export-test'])
    } finally {
      globalThis.document = originalDocument
      URL.createObjectURL = originalCreate
      URL.revokeObjectURL = originalRevoke
      globalThis.setTimeout = originalTimeout
    }
  })

  console.log(`${passed} export checks passed.`)
} finally {
  rmSync(temporary, { recursive: true, force: true })
}
