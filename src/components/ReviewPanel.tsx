import { useMemo, useState } from 'react'
import { STATE_CODES } from '../packs/schema'
import { exportExternal, reviewDocument, visibleComments } from '../review/reviewDocument'
import type { DocType, ReviewComment, ReviewInput } from '../review/reviewDocument'

export function ReviewPanel({ initialInput }: { initialInput?: ReviewInput }) {
  const [input, setInput] = useState<ReviewInput>(initialInput ?? { docType: 'will', state: 'CA', text: '', handwritten: false })
  const [viewer, setViewer] = useState<'lawyer' | 'client'>('lawyer')
  const [comments, setComments] = useState<ReviewComment[]>([])
  const [draft, setDraft] = useState({ findingId: '', layer: 'external' as ReviewComment['layer'], text: '' })
  const result = useMemo(() => reviewDocument(input), [input])
  const shown = visibleComments(comments, viewer)

  function download() {
    const blob = new Blob([exportExternal(result, comments)], { type: 'text/plain;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `review-${result.docType}-${result.state}-external.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="review-panel">
      <h2>Review an existing document</h2>
      <div className="row">
        <label>
          Type{' '}
          <select value={input.docType} onChange={(e) => setInput({ ...input, docType: e.target.value as DocType })}>
            <option value="will">Will</option>
            <option value="prenup">Prenup (California only)</option>
          </select>
        </label>{' '}
        <label>
          State{' '}
          <select value={input.state} onChange={(e) => setInput({ ...input, state: e.target.value })}>
            {STATE_CODES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>{' '}
        <label>
          <input type="checkbox" checked={!!input.handwritten} onChange={(e) => setInput({ ...input, handwritten: e.target.checked })} /> Handwritten document
        </label>{' '}
        <label>
          Viewing as{' '}
          <select value={viewer} onChange={(e) => setViewer(e.target.value as 'lawyer' | 'client')}>
            <option value="lawyer">Lawyer (internal + external comments)</option>
            <option value="client">Client (external comments only)</option>
          </select>
        </label>
      </div>
      <textarea rows={8} style={{ width: '100%' }} placeholder="Paste the will or prenup text" value={input.text} onChange={(e) => setInput({ ...input, text: e.target.value })} />
      <input type="file" accept=".txt,text/plain" aria-label="Load document text from a .txt file" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setInput({ ...input, text: await f.text() }) }} />
      <p className="state-pack-status" data-testid="review-pack">
        <strong>{result.state} {result.docType} rules: {result.packLabel}</strong>
      </p>
      {!result.supported ? <p>{result.state} {result.docType}: Not supported yet.</p> : (
        <>
          {result.missingClauses.length ? <p>Missing clauses: {result.missingClauses.join(', ')}</p> : null}
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Review findings table (scrolls sideways)">
            <table className="review-findings" data-testid="review-findings">
              <thead><tr><th>Tier</th><th>Finding</th><th>Rule</th><th>Cite</th></tr></thead>
              <tbody>
                {result.findings.map((f) => (
                  <tr key={f.id}>
                    <td>{f.tier}</td>
                    <td>{f.title}<br /><span className="muted">{f.explanation}</span>
                      {shown.filter((c) => c.findingId === f.id).map((c, i) => <div key={i} className={`comment ${c.layer}`}>[{c.layer}] {c.author}: {c.text}</div>)}
                    </td>
                    <td><code>{f.ruleId}</code></td>
                    <td>{f.cite}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {viewer === 'lawyer' ? (
            <div className="row">
              <select aria-label="Finding to comment on" value={draft.findingId} onChange={(e) => setDraft({ ...draft, findingId: e.target.value })}>
                <option value="">Comment on…</option>
                {result.findings.map((f) => <option key={f.id} value={f.id}>{f.title.slice(0, 60)}</option>)}
              </select>{' '}
              <select aria-label="Comment visibility" value={draft.layer} onChange={(e) => setDraft({ ...draft, layer: e.target.value as ReviewComment['layer'] })}>
                <option value="external">External (client-safe)</option>
                <option value="internal">Internal (lawyer only)</option>
              </select>{' '}
              <input aria-label="Comment text" value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} />{' '}
              <button type="button" className="btn ghost" disabled={!draft.findingId || !draft.text} onClick={() => { setComments([...comments, { ...draft, author: 'Lawyer' }]); setDraft({ ...draft, text: '' }) }}>Add comment</button>
            </div>
          ) : null}
          <button type="button" className="btn" onClick={download}>Export client-safe (external) review</button>
        </>
      )}
    </div>
  )
}
