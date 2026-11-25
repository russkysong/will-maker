import { useEffect, useMemo, useRef, useState } from 'react'
import type { LicenseOptions, SaasOptions } from '../contracts/commercial'
import type { NdaOptions } from '../contracts/nda'
import type { OneWayOptions } from '../contracts/oneway'
import type { PrenupOptions } from '../contracts/prenup'
import type { ServicesOptions } from '../contracts/schema'
import type { DetectorFinding, ExecutionType, PackId, ReviewState, WillOptions } from '../packs/schema'
import type { DocumentKind } from '../storage/workspace'
import { extractTextFromFile } from '../detector/runDetector'
import { MAX_TEXT_LENGTH } from '../detector/extractText'
import { createReviewReport, reviewReportJson, reviewReportMarkdown } from '../detector/reviewReport'

interface Props {
  documentKind: DocumentKind
  draft: WillOptions
  services: ServicesOptions
  nda: NdaOptions
  saas: SaasOptions
  license: LicenseOptions
  oneway: OneWayOptions
  prenup: PrenupOptions
  state: ReviewState
  onStateChange: (state: ReviewState) => void
  onEditSection?: (section: string) => void
}
const severityLabel: Record<DetectorFinding['severity'], string> = {
  verify: 'Verify', update: 'Update', clarify: 'Clarify', add: 'Add', soften: 'Remove / soften',
}
function download(content: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const CONTRACT_LABEL: Record<Exclude<DocumentKind, 'will'>, string> = {
  services: 'services agreement',
  nda: 'nondisclosure agreement',
  saas: 'cloud service agreement',
  license: 'software license',
  oneway: 'one-way nondisclosure agreement',
  prenup: 'premarital agreement',
}

export function DetectorPanel({ documentKind, draft, services, nda, saas, license, oneway, prenup, state, onStateChange, onEditSection }: Props) {
  const [uploadError, setUploadError] = useState('')
  const [note, setNote] = useState('')
  const [pending, setPending] = useState<{ target: 'text' | 'baselineText'; text: string; name: string; note: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<DetectorFinding | null>(null)
  const revision = useRef(0)
  const latest = useRef(state)
  useEffect(() => { latest.current = state }, [state])
  const evidenceRef = useRef<HTMLElement>(null)
  const textTooLong = state.text.length > MAX_TEXT_LENGTH || state.baselineText.length > MAX_TEXT_LENGTH
  const contractReview = documentKind !== 'will'
  const contractLabel = contractReview ? CONTRACT_LABEL[documentKind] : ''
  const reviewFile = documentKind === 'will' ? 'will-review' : `${documentKind}-review`
  const report = useMemo(() => state.hasRun && !textTooLong ? createReviewReport(state, draft, { documentKind, services, nda, saas, license, oneway, prenup }) : null, [state, draft, textTooLong, documentKind, services, nda, saas, license, oneway, prenup])

  function update(patch: Partial<ReviewState>) {
    revision.current++
    setLoading(false)
    setPending(null)
    setSelected(null)
    onStateChange({ ...latest.current, ...patch, hasRun: false })
  }
  async function importFile(file: File, target: 'text' | 'baselineText') {
    const request = ++revision.current
    const startingState = latest.current
    setLoading(true)
    setUploadError('')
    setPending(null)
    const extracted = await extractTextFromFile(file)
    if (request !== revision.current) return
    if (latest.current !== startingState) { setLoading(false); return }
    setLoading(false)
    if (!extracted.ok) { setUploadError(extracted.error); return }
    setPending({ target, text: extracted.text, name: file.name, note: extracted.note })
  }
  function showEvidence(finding: DetectorFinding) {
    setSelected(finding)
    requestAnimationFrame(() => evidenceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }
  const evidence = selected?.evidence
  return (
    <div className="detector">
      <h2 className="workspace-title">{contractReview ? `Review a ${contractLabel}` : 'Review a will'}</h2>
      <p className="lede-sm">Paste the {contractReview ? 'agreement' : 'will'} or import PDF, DOCX, text, Markdown, or HTML. Check extracted text before running the review.</p>
      {contractReview ? null : <div className="detector-actions">
        <label>Review framework{' '}<select aria-label="Review framework" value={state.packId} onChange={e => update({ packId: e.target.value as PackId })}>
          <option value="us-upc-core">General will · UPC structure</option><option value="us-va">Virginia</option><option value="us-dc">Washington, D.C.</option>
        </select></label>
        <label>Execution type{' '}<select aria-label="Execution type" value={state.executionType} onChange={e => update({ executionType: e.target.value as ExecutionType })}>
          <option value="unsure">Unsure — inspect original</option><option value="typed">Typed / attested</option><option value="holographic">Handwritten / holographic</option>
        </select></label>
      </div>}
      <div className="detector-actions">
        {(['text', 'baselineText'] as const).map(target => <label key={target} className="file-btn">{target === 'text' ? (contractReview ? 'Import current agreement' : 'Import current will') : 'Import baseline'}<input type="file" accept=".pdf,.docx,.txt,.md,.html,.htm" onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void importFile(file, target) }} /></label>)}
        <button type="button" className="btn" disabled={!state.text.trim() || loading || !!pending || textTooLong} onClick={() => { revision.current++; setSelected(null); onStateChange({ ...state, hasRun: true }) }}>Run review</button>
        <button type="button" className="btn ghost" onClick={() => { update({ text: '', sourceName: '' }); setUploadError(''); setNote('') }}>Clear current text</button>
      </div>
      {loading ? <p role="status">Extracting text…</p> : null}
      {uploadError ? <p className="assist-error" role="alert">{uploadError}</p> : null}
      {pending ? <div className="muted-box">
        <h3>Check extracted {pending.target === 'text' ? 'current' : 'baseline'} text</h3>
        <p>{pending.note}</p>
        <textarea className="detector-input" rows={10} aria-label="Correct extracted text" value={pending.text} onChange={e => setPending({ ...pending, text: e.target.value })} />
        <p className="muted">Correct reading order and transcription here, then use this text. PDF imports are limited to 100 pages; files to 12 MB; text to 200,000 characters.</p>
        <button type="button" className="btn" disabled={!pending.text.trim() || pending.text.length > MAX_TEXT_LENGTH} onClick={() => { const accepted = pending; update({ [accepted.target]: accepted.text, ...(accepted.target === 'text' ? { sourceName: accepted.name } : {}) }); setNote(accepted.note) }}>Use corrected text</button>{' '}
        <button type="button" className="btn ghost" onClick={() => { revision.current++; setPending(null) }}>Cancel import</button>
      </div> : null}
      <label className="check"><input type="checkbox" checked={state.compareDraft} onChange={e => update({ compareDraft: e.target.checked })} />Compare to current {contractReview ? 'agreement' : 'will'} draft (same matter only)</label>
      {note ? <p className="muted">{note}</p> : null}
      <label htmlFor="review-current">Current {contractReview ? 'agreement' : 'will'} text{state.sourceName ? ` · ${state.sourceName}` : ''}</label>
      <textarea id="review-current" className="detector-input" rows={12} aria-label={contractReview ? 'Agreement text to review' : 'Will text to review'} placeholder={contractReview ? 'Paste the agreement here…' : 'Paste the will here…'} value={state.text} onChange={e => { update({ text: e.target.value, sourceName: 'Pasted / edited text' }); setUploadError(''); setNote('') }} />
      <details open={!!state.baselineText}>
        <summary>Compare with an earlier version</summary>
        <label htmlFor="review-baseline">Baseline text</label>
        <textarea id="review-baseline" className="detector-input" rows={7} value={state.baselineText} placeholder="Paste an earlier version, or import a baseline above…" onChange={e => update({ baselineText: e.target.value })} />
        <button type="button" className="btn ghost" onClick={() => update({ baselineText: state.text })} disabled={!state.text.trim()}>Use current text as baseline</button>{' '}
        <button type="button" className="btn ghost" onClick={() => update({ baselineText: '' })}>Clear baseline</button>
      </details>
      {textTooLong ? <p className="assist-error" role="alert">Current or baseline text exceeds the 200,000 character limit. Shorten it before running.</p> : null}
      {!state.text.trim() && !uploadError ? <div className="review-empty"><h3>Start with the {contractReview ? 'agreement' : 'will'} you have.</h3><p>{contractReview ? 'Paste a transcription or import a document.' : 'Paste a transcription or import a document. Select its framework and execution type above.'}</p></div> : null}
      {report ? <>
        <div className="detector-actions"><button type="button" className="btn ghost" onClick={() => download(reviewReportMarkdown(report), `${reviewFile}.md`, 'text/markdown;charset=utf-8')}>Export review Markdown</button><button type="button" className="btn ghost" onClick={() => download(reviewReportJson(report), `${reviewFile}.json`, 'application/json')}>Export review JSON</button></div>
        {report.comparison ? <div className="muted-box">
          <h3>Version comparison</h3>
          <p>{report.comparison.changed.length} changed / new findings · {report.comparison.resolved.length} resolved · {report.comparison.remaining.length} remaining</p>
          <p className="muted">Resolved means the text no longer triggers that rule. Verification tasks remain open.</p>
          {(['changed', 'resolved', 'remaining'] as const).map(group => <details key={group}><summary>{group === 'changed' ? 'Changed / new' : group === 'resolved' ? 'Resolved' : 'Remaining'} ({report.comparison![group].length})</summary><ul>{report.comparison![group].map(f => <li key={f.id}>{f.title}</li>)}</ul></details>)}
          <details><summary>Word changes</summary>{report.comparison.diffLimited ? <p>Large change: full before / after shown.</p> : null}<p><span>Added text is underlined; removed text is struck through.</span></p><div className="detector-source" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{report.comparison.diff.map((part, index) => part.added ? <ins key={index}>{part.value}</ins> : part.removed ? <del key={index}>{part.value}</del> : <span key={index}>{part.value}</span>)}</div></details>
        </div> : null}
        <ul className="findings">{report.findings.map(f => <li key={f.id} className={`finding sev-${f.severity}`}>
          <strong>{severityLabel[f.severity]}</strong><span className="finding-title">{f.title}</span><p>{f.detail}</p>{f.statuteCite ? <code>{f.statuteCite}</code> : null}
          <div className="detector-actions">{f.evidence ? <button type="button" className="btn ghost" onClick={() => showEvidence(f)}>Show source excerpt</button> : <span className="muted">{f.severity === 'verify' ? 'Verify against the original / records.' : 'No matching source excerpt.'}</span>}{state.compareDraft && f.section && onEditSection ? <button type="button" className="btn ghost" onClick={() => onEditSection(f.section!)}>Edit draft section</button> : null}</div>
        </li>)}</ul>
        {evidence && state.text.slice(evidence.start, evidence.end) === evidence.text ? <section aria-label="Selected source evidence" aria-live="polite"><h3>{selected?.title} · source excerpt</h3><p>Characters {evidence.start}–{evidence.end}</p><pre className="detector-source" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{state.text.slice(Math.max(0, evidence.start - 220), evidence.start)}<mark ref={evidenceRef}>{evidence.text}</mark>{state.text.slice(evidence.end, evidence.end + 220)}</pre></section> : null}
      </> : null}
    </div>
  )
}
