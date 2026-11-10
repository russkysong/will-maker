import { useRef, useState } from 'react'
import { CLAUSE_TOPICS, PRECEDENTS, type ClauseVariant } from '../lab/precedents'

interface Props { answers: Record<string, string>; onAnswer: (key: string, text: string) => void }

function References({ variant }: { variant: ClauseVariant }) {
  return <div className="precedent-references">{variant.references.map(ref => {
    const source = PRECEDENTS.find(p => p.id === ref.precedentId)!
    return <a key={ref.precedentId} href={source.url} target="_blank" rel="noreferrer">Related reading: {source.jurisdiction} · {source.title} · {ref.location}</a>
  })}</div>
}

export function PrecedentLibrary({ answers, onAnswer }: Props) {
  const [view, setView] = useState<'forms' | 'clauses' | 'adapt'>('forms')
  const [query, setQuery] = useState('')
  const [jurisdiction, setJurisdiction] = useState('All')
  const [selectedId, setSelectedId] = useState('')
  const [topicId, setTopicId] = useState(CLAUSE_TOPICS[0].id)
  const [variantIndex, setVariantIndex] = useState(0)
  const [showPoints, setShowPoints] = useState(false)
  const detailRef = useRef<HTMLElement>(null)
  const topic = CLAUSE_TOPICS.find(t => t.id === topicId)!
  const variant = topic.variants[variantIndex]
  const key = `precedent:${topic.id}`
  const answer = answers[key] || ''
  const forms = PRECEDENTS.filter(p => (jurisdiction === 'All' || p.jurisdiction === jurisdiction) && `${p.title} ${p.jurisdiction} ${p.focus.map(f => `${f.section} ${f.note}`).join(' ')}`.toLowerCase().includes(query.toLowerCase().trim()))
  const selected = forms.find(p => p.id === selectedId)
  return <section className="precedent-library" aria-label="Precedent library">
    <h3>Precedent library</h3><p className="muted">8 complete original forms · 24 teaching variants · 6 adaptation exercises</p>
    <div className="lab-modes" role="group" aria-label="Precedent views">
      <button className="btn ghost" aria-pressed={view === 'forms'} onClick={() => setView('forms')}>Complete precedents</button>
      <button className="btn ghost" aria-pressed={view === 'clauses'} onClick={() => setView('clauses')}>Clause comparisons</button>
      <button className="btn ghost" aria-pressed={view === 'adapt'} onClick={() => setView('adapt')}>Adapt a precedent</button>
    </div>
    {view === 'forms' ? <>
      <div className="precedent-filters">
        <label className="field"><span>Search complete precedents</span><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Family situation, topic, or jurisdiction" /></label>
        <label className="field"><span>Reference jurisdiction</span><select value={jurisdiction} onChange={e => setJurisdiction(e.target.value)}><option value="All">All reference jurisdictions</option>{[...new Set(PRECEDENTS.map(p => p.jurisdiction))].map(j => <option key={j}>{j}</option>)}</select></label>
      </div>
      <div className="precedent-layout">
        <nav aria-label="Complete precedents">{forms.length ? forms.map(p => <button key={p.id} aria-current={selected?.id === p.id ? 'true' : undefined} onClick={() => {
          setSelectedId(p.id)
          if (window.matchMedia('(max-width: 900px)').matches) requestAnimationFrame(() => detailRef.current?.scrollIntoView({ block: 'start' }))
        }}><strong>{p.title}</strong><span>{p.jurisdiction} · {p.issuer}</span></button>) : <p>No precedents match. Try another topic or jurisdiction.</p>}</nav>
        <article ref={detailRef} className="precedent-detail" aria-label="Selected precedent">{selected ? <>
          <h4>{selected.title}</h4><p>{selected.jurisdiction} · {selected.issuer}</p><p className="muted">{selected.version}<br />Link checked {selected.checked}</p>
          <a className="btn" href={selected.url} target="_blank" rel="noreferrer">Read complete original</a>
          {selected.relatedUrl ? <p><a href={selected.relatedUrl} target="_blank" rel="noreferrer">{selected.relatedLabel}</a></p> : null}
          <h4>Reading guide</h4><dl>{selected.focus.map(f => <div key={f.section}><dt>{f.section}</dt><dd>{f.note}</dd></div>)}</dl>
          <p className="muted">Publisher’s original opens with its full wording, instructions and notices.</p>
        </> : <><h4>Choose a complete precedent</h4><p>Compare family situations, follow each gift through its alternatives, and read the source’s closing provisions.</p><p className="muted">Original forms stay at their publishers. The next view contains our separately authored teaching variants.</p></>}</article>
      </div>
    </> : <>
      <label className="field precedent-topic"><span>Drafting topic</span><select value={topic.id} onChange={e => { setTopicId(e.target.value); setVariantIndex(0); setShowPoints(false) }}>{CLAUSE_TOPICS.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
      <h4>{topic.question}</h4>
      {view === 'clauses' ? <>
        <p className="muted">Original teaching variants · compare wording and purpose, then follow the related source reading.</p>
        <div className="precedent-comparisons">{topic.variants.map(v => <section key={v.title}><h4>{v.title}</h4><blockquote>{v.text}</blockquote><p>{v.why}</p><p><strong>Check:</strong> {v.watch}</p><References variant={v} /></section>)}</div>
      </> : <div className="precedent-adaptation">
        <h4>Changed client instructions</h4><p>{topic.exercise}</p>
        <label className="field"><span>Starting variant</span><select value={variantIndex} onChange={e => setVariantIndex(Number(e.target.value))}>{topic.variants.map((v, i) => <option key={v.title} value={i}>{v.title}</option>)}</select></label>
        <blockquote>{variant.text}</blockquote><p className="muted">{variant.origin}</p><References variant={variant} />
        <button className="btn ghost" onClick={() => {
          if (answer.trim() && !window.confirm('Replace your current adaptation with this starting text? Your other exercise answers are kept.')) return
          onAnswer(key, variant.text); setShowPoints(false)
        }}>Use as starting text</button>
        <label className="field"><span>Your adaptation</span><textarea rows={9} maxLength={20000} value={answer} onChange={e => { onAnswer(key, e.target.value); setShowPoints(false) }} placeholder="Adapt the wording and record any facts or terms still to resolve." /></label>
        <button className="btn" disabled={!answer.trim()} onClick={() => setShowPoints(!showPoints)} aria-expanded={showPoints}>Review adaptation points</button>
        {showPoints ? <div className="lab-review" role="region" aria-label="Adaptation checkpoints"><h4>Compare your approach</h4><ul>{topic.checkpoints.map(point => <li key={point}>{point}</li>)}</ul><p>Different wording can carry out the same instructions. Trace each fallback against your revision.</p></div> : null}
      </div>}
    </>}
  </section>
}
