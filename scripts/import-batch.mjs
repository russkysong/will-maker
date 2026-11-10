/**
 * Import Researchy's state-pack batch JSON files into pack data.
 *
 * Sources (copied verbatim from /workspace/research/will-state-packs on 2026-10-08):
 *   docs/research/will-state-packs/batch-NN.json (+ .csv, .md)
 * Output:
 *   src/packs/data/batch-NN.generated.ts
 *
 * Loader rules (documented in docs/STATE-PACK-SCHEMA.md):
 *  - `_flat` (the CSV row) is dropped.
 *  - `holographic` is dropped if present: holographic data always comes from holographicFor()
 *    (the holographic CSV). The flat `holographic_status` (from `_flat`, or from the batch CSV when
 *    the JSON has no `_flat`) is compared with that CSV; mismatches go to BATCH_NN_HOLOGRAPHIC_CONFLICTS.
 *  - empty strings are normalized to null ("not loaded"), logged in BATCH_NN_NORMALIZATIONS.
 *  - `verified`, `lastReviewed`, `reviewedBy` in the research JSON are dropped (packs carry no review flags).
 *  - `todos` are kept, prefixed with the batch name.
 *  - research `routeToLawyer` is written as `scopeNotes`; its reasons items split by the CSV on a comma inside parentheses are re-joined
 *    (recorded in BATCH_01_NORMALIZATIONS).
 *
 * Run:   node scripts/import-batch.mjs          (writes the generated file)
 *        node scripts/import-batch.mjs --check  (exit 1 if stale)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildRecords, CSV_PATH as HOLO_CSV_PATH } from './import-holographic.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const batchPaths = (nn) => ({
  nn,
  label: `batch-${nn}`,
  json: join(root, `docs/research/will-state-packs/batch-${nn}.json`),
  csv: join(root, `docs/research/will-state-packs/batch-${nn}.csv`),
  md: join(root, `docs/research/will-state-packs/batch-${nn}.md`),
  out: join(root, `src/packs/data/batch-${nn}.generated.ts`),
})
export const BATCHES = [batchPaths('01'), batchPaths('02'), batchPaths('03'), batchPaths('04'), batchPaths('05')]
export const BATCH_PATH = BATCHES[0].json
export const BATCH_OUT_PATH = BATCHES[0].out

const STATUS_WORD = (s) => {
  const t = s.trim().toLowerCase()
  if (t.startsWith('not valid')) return 'not-valid'
  if (t.startsWith('limited')) return 'limited-military'
  if (t.startsWith('valid')) return 'valid'
  return `unparsed:${s}`
}

function rejoinSplitReasons(reasons) {
  const out = []
  const fixes = []
  for (const r of reasons) {
    const prev = out[out.length - 1]
    const unbalanced = prev !== undefined && (prev.match(/\(/g) || []).length > (prev.match(/\)/g) || []).length
    if (unbalanced) {
      out[out.length - 1] = `${prev}, ${r}`
      fixes.push(`re-joined "${prev}" + "${r}"`)
    } else out.push(r)
  }
  return { out, fixes }
}

function parseCsv(text) {
  const rows = []
  let row = []
  let cur = ''
  let q = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++ }
      else if (ch === '"') q = false
      else cur += ch
    } else if (ch === '"') q = true
    else if (ch === ',') { row.push(cur); cur = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cur); rows.push(row); row = []; cur = ''
    } else cur += ch
  }
  if (cur || row.length) { row.push(cur); rows.push(row) }
  const [head, ...body] = rows.filter((r) => r.length > 1)
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])))
}

function nullEmptyStrings(v, path, log) {
  if (v === '') { log.push(`${path}: "" -> null`); return null }
  if (Array.isArray(v)) return v.map((x, i) => nullEmptyStrings(x, `${path}[${i}]`, log))
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, nullEmptyStrings(x, `${path}.${k}`, log)]))
  return v
}

export function buildBatch(batchText, holoCsvText, { label = 'batch-01', flatCsvText = null } = {}) {
  const batch = JSON.parse(batchText)
  const holo = buildRecords(holoCsvText)
  const flatRows = flatCsvText ? Object.fromEntries(parseCsv(flatCsvText).map((r) => [r.state, r])) : {}
  const packs = {}
  const conflicts = []
  const normalizations = []
  for (const raw of batch) {
    const rec = nullEmptyStrings(raw, raw.code, normalizations)
    const { _flat, holographic, verified, lastReviewed, reviewedBy, ...data } = rec
    void verified; void lastReviewed; void reviewedBy
    const code = data.code
    if (!holo[code]) throw new Error(`Unknown code in batch: ${code}`)
    if (data.id !== `us-${code.toLowerCase()}`) throw new Error(`Bad id for ${code}: ${data.id}`)
    if (holographic !== undefined) conflicts.push(`${code}: batch supplied a holographic object; ignored (holographicFor() wins)`)
    const flatStatus = _flat?.holographic_status ?? flatRows[code]?.holographic_status
    if (flatStatus) {
      const parsed = STATUS_WORD(flatStatus)
      if (parsed !== holo[code].status) {
        conflicts.push(`${code}: batch holographic_status "${flatStatus}" (${parsed}) vs holographic CSV "${holo[code].status}" — holographicFor() kept`)
      }
    }
    if (data.routeToLawyer?.reasons) {
      const { out, fixes } = rejoinSplitReasons(data.routeToLawyer.reasons)
      data.routeToLawyer = { ...data.routeToLawyer, reasons: out }
      for (const f of fixes) normalizations.push(`${code} scopeNotes.reasons: ${f}`)
    }
    data.todos = (data.todos ?? []).map((t) => `Researchy ${label}: ${t}`)
    // The research JSON says `routeToLawyer`; packs call it `scopeNotes` (2026-10-13). Key position is kept.
    packs[code] = Object.fromEntries(Object.entries(data).map(([k, v]) => [k === 'routeToLawyer' ? 'scopeNotes' : k, v]))
  }
  return { packs, conflicts, normalizations }
}

export function renderBatchModule({ packs, conflicts, normalizations }, nn = '01') {
  const sorted = Object.fromEntries(Object.keys(packs).sort().map((k) => [k, packs[k]]))
  return `// GENERATED by scripts/import-batch.mjs from docs/research/will-state-packs/batch-${nn}.json
// (Researchy, 2026-10-08 KST). Do not edit by hand: edit the JSON or the loader, then re-run it.
import type { PackOverride } from '../build'
import type { StateCode } from '../schema'

export const BATCH_${nn}_SOURCE_FILE = 'docs/research/will-state-packs/batch-${nn}.json'

export const BATCH_${nn}_HOLOGRAPHIC_CONFLICTS: string[] = ${JSON.stringify(conflicts, null, 2)}

export const BATCH_${nn}_NORMALIZATIONS: string[] = ${JSON.stringify(normalizations, null, 2)}

export const BATCH_${nn}: Partial<Record<StateCode, PackOverride>> = ${JSON.stringify(sorted, null, 2)}
`
}

export function generateBatch(b, holoCsvText) {
  const flatCsvText = existsSync(b.csv) ? readFileSync(b.csv, 'utf8') : null
  return renderBatchModule(buildBatch(readFileSync(b.json, 'utf8'), holoCsvText, { label: b.label, flatCsvText }), b.nn)
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isMain) {
  const holoCsv = readFileSync(HOLO_CSV_PATH, 'utf8')
  let stale = false
  for (const b of BATCHES) {
    const generated = generateBatch(b, holoCsv)
    if (process.argv.includes('--check')) {
      if (readFileSync(b.out, 'utf8') !== generated) {
        console.error(`${b.label}.generated.ts is stale — run node scripts/import-batch.mjs`)
        stale = true
      } else console.log(`${b.label}.generated.ts is in sync with ${b.label}.json`)
    } else {
      writeFileSync(b.out, generated)
      console.log(`Wrote ${b.out}`)
    }
  }
  if (stale) process.exit(1)
}
