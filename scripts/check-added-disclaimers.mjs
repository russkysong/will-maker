#!/usr/bin/env node
// Added-lines disclaimer / lawyer-routing wording check (owner, 2026-10-13).
// Diffs `git diff <base>...HEAD` (default base origin/main), looks only at added (+) lines, and exits 1 if any
// added text contains disclaimer or lawyer-routing wording. Contiguous added lines in a hunk are joined so a
// phrase split across lines still matches. Soft hyphen (U+00AD) is removed; zero-width chars become a space.
//
// Allowed: exact spans listed in scripts/disclaimer-allowlist.json ("spans", whitespace-flexible, e.g. the
// holographic-will validity warnings) and code identifiers such as routeToLawyer / route_to_lawyer.
// This file is the allowlisted checker: every pattern is written with \s / [-] escapes and every planted test
// phrase is built at runtime, so the source text itself never contains a banned phrase.
//
// Usage: node scripts/check-added-disclaimers.mjs [--base <ref>]   check the branch diff
//        node scripts/check-added-disclaimers.mjs --self-test      planted-phrase + clean-diff proof
//        node scripts/check-added-disclaimers.mjs --stdin          check text on stdin
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const LAWYER = '(?:(?<!power\\s+of\\s+)attorney|lawyer|counsel|solicitor)'
const ASK = '(?:(?:see|ask|consult|hire|contact|call|retain|recommend|seek|get|find|engage)\\w{0,3}|(?:talk|speak)\\w{0,3}\\s+(?:to|with)|(?:check|work)\\w{0,3}\\s+with|refer\\w{0,3}(?:\\s+(?:them|you|him|her|clients?|users?))?\\s+to)'
// Words separated by whitespace and/or inline tags (e.g. a word wrapped in <em>).
const T = '(?:\\s|<[^>]*>)+'
const PATTERNS = [
  'not\\s+(?:a\\s+(?:form\\s+of\\s+|substitute\\s+for\\s+)?)?legal\\s+advice',
  'does\\s+not\\s+(?:constitute|provide|give|offer)\\s+legal\\s+advice',
  'no\\s+legal\\s+advice',
  'not\\s+(?:a\\s+)?legal\\s+determination',
  'not\\s+a\\s+substitute\\s+for\\s+(?:[\\w-]+\\s+){0,2}(?:advice|' + LAWYER + ')',
  '\\b' + ASK + '\\s+(?:a\\s+|an\\s+|the\\s+|your\\s+|with\\s+)?(?:[\\w-]+\\s+){0,2}' + LAWYER + '\\b(?!-in-fact)',
  'route\\w{0,3}\\s+(?:it\\s+|this\\s+|them\\s+)?to\\s+(?:a\\s+|an\\s+|the\\s+|your\\s+)?(?:[\\w-]+\\s+){0,3}' + LAWYER,
  '(?:attorney|lawyer|counsel)[-\\s]+(?:sign[-\\s]?off|approv(?:al|ed)|review(?:ed)?|verified|check(?:ed)?)',
  '\\bsign[-]off\\b',
  'reviewed\\s+by\\s+(?:a\\s+|an\\s+|your\\s+)?(?:[\\w-]+\\s+){0,2}' + LAWYER,
  '\\blegal\\s+review\\b',
  'educational\\s+(?:use|purposes)\\s+only',
  'for\\s+(?:educational|informational)\\s+purposes',
  'informational\\s+purposes',
  'study\\s+aid\\s+only',
  'sample\\s+only',
  'for\\s+reference\\s+only',
  'not\\s+(?:a\\s+|an\\s+)?(?:(?:attorney|lawyer|bar)[-\\s]+)?certified\\s+(?:[\\w-]+\\s+){0,2}?(?:intake|legal|advice|by\\s+(?:a\\s+|an\\s+|the\\s+)?(?:[\\w-]+\\s+){0,2}' + LAWYER + ')\\b',
  'not\\s+(?:attorney|lawyer|bar)[-\\s]+certified\\b',
  '\\b(?:tool|app|application|site|website|service|product|software|platform|program|output)\\s+is\\s+not\\s+certified\\b',
  'not(?:\\s|<[^>]*>)+a(?:\\s|<[^>]*>)+determination',
  'no\\s+(?:validity\\s+)?verdict',
  'not\\s+(?:a\\s+)?validity\\s+verdicts?',
  'still\\s+unverified',
  '\\bhav\\w{0,3}\\s+(?:a\\s+|an\\s+|your\\s+)?(?:[\\w-]+\\s+){0,2}' + LAWYER + '\\s+(?:review|check|look\\s+(?:at|over))',
  'obtain\\w{0,3}\\s+(?:[\\w-]+\\s+){0,3}?(?:legal|attorney|lawyer|counsel|independent)(?:[\'’]s)?[-\\s]+(?:[\\w-]+\\s+){0,2}?(?:review|counsel)\\b',
  'i\\s+am\\s+not\\s+a\\s+lawyer',
  '\\bnot\\s+a\\s+(?:law\\s+firm|lawyer|attorney)\\b',
  'no\\s+attorney[-\\s]client\\s+relationship',
  // Digital-assets disclosure hedge removed from the will text under the owner's no-disclaimer rule: the bracketed
  // muted line under the Digital Assets article and close variants (planted copies are in the self-test).
  'remains\\s+subject\\s+to\\s+(?:all\\s+)?applicable\\s+laws?\\b',
  'subject' + T + 'to' + T + '(?:(?:applicable' + T + 'laws?,?|the)' + T + ')?(?:the' + T + ')?custodians?(?:[\'’]s?)?' + T + '(?:requirements|terms|polic(?:y|ies)|rules)\\b',
  '\\bremains?' + T + 'subject' + T + 'to' + T + '(?:(?:the|its|their|each|any)' + T + ')?(?:custodian|provider|platform|service|terms|polic(?:y|ies)|applicable' + T + 'laws?|(?:state|local)' + T + 'laws?)',
  // Hedge forms only: the guarantee needs a hedge object and "not guaranteed" a hedge subject, so operative text
  // ("The Executor does not guarantee the debts", "Gifts are not guaranteed to pass") is not flagged (QA r2 on PR #18).
  '\\b(?:(?:does|do|will|can)(?:\\s|<[^>]*>)*(?:not|n[\'’]t)|(?:won|can)[\'’]t)' + T + 'guarantee\\w{0,2}' + T + '(?:(?:any|the|your|its)' + T + ')?(?:access|validity|enforceab\\w*|acceptance|accuracy|completeness|results?|outcomes?|anything|it|this|that)\\b',
  '\\b(?:access|validity|enforceability|acceptance|accuracy|completeness|results?|outcomes?)' + T + '(?:is|are)' + T + 'not' + T + 'guaranteed\\b',
  'no\\s+guarantee\\s+of\\s+(?:access|validity|enforceability|acceptance)\\b',
  // Shared Rule 24 list reused from the repos' existing no-disclaimer guards (legaldoomscrolling, PolicyEcho, ...).
  'for\\s+study\\s+only',
  'study\\s+aids?\\s+only',
  'always\\s+verify\\s+(?:the\\s+|your\\s+|all\\s+|generated\\s+)?outputs?',
  '(?:not\\s+yet|pending)\\s+attorney',
  'sign[-\\s]*off\\s+required',
  'needs?\\s+(?:an?\\s+)?(?:attorney\\s+|lawyer\\s+)?sign[-\\s]*off',
  'reviewed\\s+by\\s*:',
  'no\\s+validity\\s+verdict',
  'gives\\s+no\\s+validity',
  'findings\\s+only',
  'explanatory\\s+draft\\s+only',
  'counsel[-\\s]+review(?:ed)?',
  // "primary sources control" style deferral lines (QA r1 on PR #17, landing/index.html; QA r1 on PR #18,
  // /workspace/qa-runs/WILLMAKER-PR18-2026-10-26-qa/qa.md): authority/official/statutory variants, the future-tense
  // and precedence forms, with tags allowed between words. Tied to authority subjects so operative clauses ("the codicil
  // will control", "Statutory law controls the order of abatement", "specific gifts take precedence") pass (QA r2 on PR #18).
  '(?:(?:primary|official|controlling|statutory)' + T + '(?:legal' + T + ')?(?:sources?|authorit(?:y|ies)|texts?)|primary' + T + 'law)' + T + '(?:will' + T + '|shall' + T + '|always' + T + ')?(?:control|govern|prevail)\\w{0,3}',
  '(?:primary|official|controlling|statutory)' + T + '(?:legal' + T + ')?(?:sources?|authorit(?:y|ies)|texts?)' + T + '(?:always' + T + ')?tak(?:e|es|ing)' + T + 'precedence\\b',
  '법률\\s*자문이\\s*아닙니다',
  '법률\\s*(?:자문|조언)이\\s*아님',
  '법률\\s*(?:자문|조언)을\\s*대체하지',
  '(?:교육|학습)\\s*목적으로만',
  '(?:교육|학습)용으로만',
  '변호사(?:와|에게|와의)?\\s*(?:상담|문의)',
]
const BANNED = new RegExp(PATTERNS.join('|'), 'gi')
// Code identifiers (camelCase / snake_case / kebab data keys) that merely name a field: routeToLawyer, needs_attorney_review.
const IDENT = /\b[a-z][a-z0-9]*(?:[A-Z][a-z0-9]*)+\b|\b[A-Za-z0-9]+(?:_[A-Za-z0-9]+)+\b/g
const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function loadAllow() {
  const f = join(HERE, 'disclaimer-allowlist.json')
  const spans = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).spans || [] : []
  return spans.map((p) => new RegExp(p.trim().split(/\s+/).map(esc).join('\\s+'), 'g'))
}
const ALLOW = loadAllow()
const blank = (m) => m.replace(/[^\n]/g, ' ')
export const norm = (t) => t.replace(/\u00AD/g, '').replace(/&nbsp;?|&#0*160;?|&#x0*a0;?|<br\s*\/?>|\\u00a0|\\n/gi, ' ').replace(/[\u200B-\u200D\u2060\uFEFF\u180E]/g, ' ')
export function findHits(text) {
  let t = norm(text)
  for (const re of ALLOW) t = t.replace(re, blank)
  t = t.replace(IDENT, blank)
  return [...t.matchAll(BANNED)].map((m) => ({ index: m.index, match: m[0].replace(/\s+/g, ' ') }))
}

// Parse `git diff -U0` into blocks of contiguous added lines.
export function addedBlocks(diff) {
  const blocks = []
  let file = null, cur = null, line = 0
  for (const l of diff.split('\n')) {
    if (l.startsWith('+++ ')) { file = l.slice(4).replace(/^b\//, ''); cur = null; continue }
    if (l.startsWith('--- ') || l.startsWith('diff --git')) { cur = null; continue }
    const h = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(l)
    if (h) { line = +h[1]; cur = null; continue }
    if (file && file !== '/dev/null' && l.startsWith('+')) {
      if (!cur) { cur = { file, start: line, lines: [] }; blocks.push(cur) }
      cur.lines.push(l.slice(1)); line++
    } else if (l.startsWith('-')) { /* removed line: keeps block contiguous */ } else { cur = null }
  }
  return blocks
}
const SELF = 'scripts/check-added-disclaimers.mjs'
export function checkDiff(diff) {
  const hits = []
  for (const b of addedBlocks(diff)) {
    if (b.file === SELF) continue
    const text = b.lines.join('\n')
    for (const h of findHits(text)) {
      const ln = b.start + text.slice(0, h.index).split('\n').length - 1
      hits.push(`${b.file}:${ln}: "${h.match}"`)
    }
  }
  return hits
}
const git = (args, cwd) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 })

function selfTest() {
  const d = mkdtempSync(join(tmpdir(), 'disc-check-'))
  const g = (...a) => git(['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], d)
  let fails = 0
  const expect = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); if (!ok) fails++ }
  try {
    g('init', '-q', '-b', 'main'); writeFileSync(join(d, 'a.md'), 'Clean base text.\n'); g('add', '.'); g('commit', '-qm', 'base')
    g('checkout', '-qb', 'feat')
    expect('clean diff (no changes) passes', checkDiff(g('diff', '-U0', 'main...HEAD')).length === 0)
    const sp = ' '
    const hedgePlants = [
      '<p class="muted">[Disclosure remains subject' + sp + 'to applicable law, custodian requirements, and controlling online-tool directions; this clause does not' + sp + 'guarantee access.]</p>',
      '[Disclosure remains subject' + sp + 'to applicable law, custodian' + sp + 'requirements, and controlling online-tool directions.]',
      'This clause does not' + sp + 'guarantee access.', 'This will cannot' + sp + 'guarantee validity.', 'Access remains subject to applicable' + sp + 'law.',
      'Disclosure is subject to custodian' + sp + 'requirements.', 'There is no guarantee' + sp + 'of access.', 'remains subject\nto applicable' + sp + 'law',
      'This clause does <em>not</em>' + sp + 'guarantee access.', 'The map does not' + sp + 'guarantee anything.', 'We can\u2019t' + sp + 'guarantee it.',
      'Access is not' + sp + 'guaranteed.', 'Acceptance is <strong>not</strong>' + sp + 'guaranteed.',
      'Disclosure is subject to custodian' + sp + 'terms.', 'subject to the custodian\u2019s' + sp + 'policies', 'subject to applicable law, custodian' + sp + 'policies',
      'Accounts remain subject' + sp + 'to custodian terms.', 'Access remains subject to the provider' + sp + 'policies.',
    ]
    const plants = [
      'This is not' + sp + 'legal advice.', 'Please consult' + sp + 'a lawyer first.', 'Route this to' + sp + 'an attorney.',
      'Needs attorney' + sp + 'sign' + '-off.', 'Attorney' + '-reviewed template.', 'For educational' + sp + 'use only.',
      'Study aid' + sp + 'only.', 'Sample' + sp + 'only.', 'not\u00AD legal' + sp + 'advice', 'not\u200Blegal' + sp + 'advice',
      'not\n' + 'legal  advice', 'not <strong>a</strong>' + sp + 'determination',
      'Primary' + sp + 'sources control; the map and packs organize them.', '. Primary' + sp + 'sources control.',
      'Primary' + sp + 'sources\ngovern.', 'Primary sources will' + sp + 'control.', 'Primary authority' + sp + 'controls.',
      'Official sources' + sp + 'control.', 'Statutory text' + sp + 'controls.', 'Primary sources <b>will</b>' + sp + 'control.',
      'Primary sources take' + sp + 'precedence.', 'Official sources always take' + sp + 'precedence.',
    ]
    plants.concat(hedgePlants).forEach((p, i) => {
      writeFileSync(join(d, `p${i}.md`), `ok line\n${p}\n`); g('add', '.'); g('commit', '-qm', `p${i}`)
      const hits = checkDiff(g('diff', '-U0', 'main...HEAD'))
      expect(`planted phrase fires: ${JSON.stringify(p)} -> ${hits.join('; ')}`, hits.length > 0)
      g('reset', '-q', '--hard', 'main')
    })
    const negatives = [
      'const routeToLawyer = pack.routeToLawyer', 'needs_attorney_review: false', 'Appoint an agent under a power of' + sp + 'attorney.',
      'A handwritten will is valid only if signed and dated in the testator\u2019s handwriting.', 'Obtain a review of the accounts.',
      'Each rule cites its primary source.', 'If two wills conflict, the later will controls.',
      'The account passes to the joint owner but remains subject to the naming of the designated beneficiary.',
      'My Executor may hold any custodian account.', 'The beneficiary is guaranteed nothing beyond this gift.',
      // Operative will clauses from QA r2 on PR #18 (qa-r2.md synthetic probe): none is a disclaimer.
      'The law of Virginia will control the validity and construction of this will.', 'the law of Virginia will control',
      'If this will and any codicil conflict, the codicil will control.', 'My specific gifts take precedence over the residuary gift.',
      'A later instrument takes precedence over an earlier one.', 'Federal law takes precedence over state law.',
      'The terms of a trust will control over this will.', 'The beneficiary designation will control over this will.',
      'Statutory law controls the order of abatement.', 'Gifts are not guaranteed to pass if the beneficiary predeceases me.',
      'The Executor does not guarantee the debts of the estate.', 'A personal representative is not guaranteed compensation.',
    ]
    writeFileSync(join(d, 'n.md'), negatives.join('\n') + '\n'); g('add', '.'); g('commit', '-qm', 'neg')
    const nh = checkDiff(g('diff', '-U0', 'main...HEAD'))
    expect(`negatives (identifiers, power of attorney, holographic wording) pass ${nh.join('; ')}`, nh.length === 0)
    g('reset', '-q', '--hard', 'main')
    const clause = [
      'I authorize my Executor to access, manage, distribute, and dispose of my digital assets to the fullest extent permitted by applicable law, including any Revised Uniform Fiduciary Access to Digital Assets Act as enacted in the governing jurisdiction.',
      'I expressly consent to custodians disclosing to my Executor the content of electronic communications sent or received by me, to the extent permitted by applicable law and subject to any controlling direction I made through a custodian\u2019s online tool.',
      '[No express message-content disclosure consent selected. The digital-assets authorization does not itself grant consent to disclose the content of electronic communications.]',
    ]
    writeFileSync(join(d, 'c.md'), clause.join('\n') + '\n'); g('add', '.'); g('commit', '-qm', 'clause')
    const ch = checkDiff(g('diff', '-U0', 'main...HEAD'))
    expect(`harmless digital-assets clause wording passes ${ch.join('; ')}`, ch.length === 0)
    g('reset', '-q', '--hard', 'main')
    writeFileSync(join(d, 'a.md'), 'Clean base text.\nThis is not' + sp + 'legal advice.\n'); g('commit', '-qam', 'x'); g('checkout', '-q', 'main')
    g('merge', '-q', 'feat'); g('checkout', '-qb', 'feat2'); writeFileSync(join(d, 'b.md'), 'more clean text\n'); g('add', '.'); g('commit', '-qm', 'b')
    expect('only added lines vs base count (old text on main is not re-flagged)', checkDiff(g('diff', '-U0', 'main...HEAD')).length === 0)
    for (const s of ALLOW) expect(`allowlisted span is ignored: ${s.source.slice(0, 50)}...`, findHits(s.source.replace(/\\s\+/g, ' ').replace(/\\(.)/g, '$1')).length === 0)
  } finally { rmSync(d, { recursive: true, force: true }) }
  console.log(fails ? `self-test FAILED (${fails})` : 'self-test OK')
  return fails === 0
}

function main() {
const args = process.argv.slice(2)
if (args.includes('--self-test')) return process.exit(selfTest() ? 0 : 1)
if (args.includes('--stdin')) {
  const hits = findHits(readFileSync(0, 'utf8'))
  for (const h of hits) console.log(`stdin: "${h.match}"`)
  return process.exit(hits.length ? 1 : 0)
}
const bi = args.indexOf('--base')
const base = bi >= 0 ? args[bi + 1] : process.env.DISCLAIMER_BASE || 'origin/main'
let diff
try { git(['rev-parse', '--verify', '-q', base]); diff = git(['diff', '-U0', '--no-color', '--no-ext-diff', `${base}...HEAD`]) }
catch { console.error(`check-added-disclaimers: base ref ${base} not found (fetch it first)`); process.exit(2) }
const hits = checkDiff(diff)
if (hits.length) {
  console.error(`Disclaimer / lawyer-routing wording in added lines vs ${base}:`)
  for (const h of hits) console.error('  ' + h)
  process.exit(1)
}
console.log(`check-added-disclaimers: OK (no banned wording in lines added vs ${base})`)
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
