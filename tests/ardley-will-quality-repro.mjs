// Run: node tests/ardley-will-quality-repro.mjs
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import mammoth from 'mammoth'
import JSZip from 'jszip'
import { Packer } from 'docx'
import { createMikeArdleyDocument } from '../fixtures/dc-ardley-family/generate-professional-wills.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const markers = JSON.parse(readFileSync(new URL('../fixtures/dc-ardley-family/expected-markers.json', import.meta.url), 'utf8'))

function flatten(text) {
  return text
    .replace(/\u2011/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const buffer = await Packer.toBuffer(createMikeArdleyDocument())
const text = flatten((await mammoth.extractRawText({ buffer })).value)
for (const marker of markers.mustInclude) {
  assert.ok(text.includes(marker), `missing quality marker: ${marker}`)
}
for (const marker of markers.mustNotInclude) {
  assert.ok(!text.includes(marker), `forbidden quality marker: ${marker}`)
}
const footerXml = Object.values((await JSZip.loadAsync(buffer)).files)
  .filter((file) => file.name.startsWith('word/footer'))
  .map((file) => file.async('string'))
const footer = flatten(await Promise.all(footerXml).then((parts) => parts.join('\n')))
for (const marker of markers.footerMustInclude) {
  assert.ok(footer.includes(marker), `missing footer marker: ${marker}`)
}

const temporary = mkdtempSync(join(tmpdir(), 'ardley-quality-'))
try {
  await build({
    stdin: {
      contents: `export { runDetector } from './src/detector/runDetector.ts';`,
      resolveDir: root,
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: join(temporary, 'detector.mjs'),
  })
  const { runDetector } = await import(pathToFileURL(join(temporary, 'detector.mjs')).href)
  const findings = runDetector(text, 'us-dc')
  assert.ok(!findings.some((finding) => finding.id === 'dc-due-execution'))
  assert.ok(!findings.some((finding) => finding.id === 'dc-paper-proof'))
  assert.ok(!findings.some((finding) => finding.id === 'witness-language'))
  assert.ok(findings.some((finding) => finding.id === 'dc-interested-witness'))
} finally {
  rmSync(temporary, { recursive: true, force: true })
}
console.log(`Mike Ardley will quality: ${markers.mustInclude.length} markers, no foreign affidavit, due-execution recital present.`)
