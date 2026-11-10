import { useEffect, useState } from 'react'
import { downloadFile } from '../engine/exportDocuments'
import { CASE_FACTS, LESSONS, LAB_KEY, createLabProgress, loadLabProgress, saveLabProgress, formatLabNotes, canReview, isReviewed, type LabMode, type LabProgress } from '../lab/lessons'
import { PrecedentLibrary } from './PrecedentLibrary'

function initialProgress() {
  try { return { progress: loadLabProgress(localStorage), error: '', blocked: false } }
  catch { return { progress: createLabProgress(), error: 'Saved exercises could not be read. Existing exercise data is kept; reset exercises to replace it.', blocked: true } }
}

export function DraftingLab() {
  const [initial] = useState(initialProgress)
  const [progress, setProgress] = useState(initial.progress)
  const [blocked, setBlocked] = useState(initial.blocked)
  const [error, setError] = useState(initial.error)
  const [status, setStatus] = useState('Exercise progress saves in this browser, separately from client matters.')
  const [reviewKey, setReviewKey] = useState('')
  const [exampleKey, setExampleKey] = useState('')
  const [factsOpen, setFactsOpen] = useState(() => typeof window === 'undefined' || window.matchMedia('(min-width: 901px)').matches)
  const [workspace, setWorkspace] = useState<'exercises' | 'precedents'>('exercises')
  const lesson = LESSONS.find(l => l.id === progress.lessonId)!
  const index = LESSONS.indexOf(lesson)
  const key = `${progress.mode}:${lesson.id}`
  const answer = progress.answers[key] || ''
  const workedExample = progress.mode === 'example'
  const reviewed = isReviewed(progress, key)
  const reviewing = reviewKey === key || reviewed
  const response = lesson.question.choices[progress.choices[key]]
  const completed = LESSONS.filter(l => isReviewed(progress, `${progress.mode}:${l.id}`)).length

  useEffect(() => {
    function changed(event: StorageEvent) {
      if (event.storageArea !== localStorage || (event.key !== LAB_KEY && event.key !== null)) return
      setBlocked(true)
      setError('Another tab changed saved exercises. Saving is paused here so your attempts are not overwritten.')
      setStatus('Exercise saving paused.')
    }
    window.addEventListener('storage', changed)
    return () => window.removeEventListener('storage', changed)
  }, [])

  function update(next: LabProgress) {
    setProgress(next)
    if (blocked) return
    try { saveLabProgress(localStorage, next); setStatus('Exercise progress saved on this browser.'); setError('') }
    catch { setError('Exercise progress could not be saved. Your answers remain open here; download your exercise notes before closing.'); setStatus('Not saved on this browser.') }
  }
  function changeLesson(id: string) {
    update({ ...progress, lessonId: id }); setReviewKey(''); setExampleKey('')
  }
  function changeMode(mode: LabMode) {
    update({ ...progress, mode }); setReviewKey(''); setExampleKey('')
  }
  function downloadNotes() {
    downloadFile(new Blob([formatLabNotes(progress)], { type: 'text/plain;charset=utf-8' }), 'drafting-lab-exercise-notes.txt')
  }

  return <section className="drafting-lab" aria-labelledby="lab-title">
    <header className="lab-header">
      <div><h2 id="lab-title">Drafting Lab</h2><p>Will drafting through practical exercises.</p></div>
      <button className="btn ghost" onClick={downloadNotes}>Download exercise notes</button>
    </header>
    <div className="lab-modes" role="group" aria-label="Lab workspace">
      <button className="btn ghost" aria-pressed={workspace === 'exercises'} onClick={() => setWorkspace('exercises')}>Exercises</button>
      <button className="btn ghost" aria-pressed={workspace === 'precedents'} onClick={() => setWorkspace('precedents')}>Precedent library</button>
    </div>
    {workspace === 'exercises' ? <div className="lab-modes" role="group" aria-label="Exercise format">
      <button className="btn ghost" aria-pressed={progress.mode === 'practice'} onClick={() => changeMode('practice')}>Draft a matter</button>
      <button className="btn ghost" aria-pressed={workedExample} onClick={() => changeMode('example')}>Worked example</button>
      <button className="btn ghost" aria-pressed={progress.mode === 'repair'} onClick={() => changeMode('repair')}>Repair a will</button>
    </div> : null}
    {error ? <p className="assist-error" role="alert">{error}</p> : null}
    {blocked ? <div className="lab-actions">
      <button className="btn ghost" onClick={() => {
        if (!window.confirm('Replace the open exercises with the saved copy? Download exercise notes first to keep these attempts.')) return
        try { setProgress(loadLabProgress(localStorage)); setBlocked(false); setError(''); setReviewKey(''); setExampleKey(''); setStatus('Saved exercises loaded.') }
        catch { setError('The saved exercises could not be read. Your open attempts are kept.') }
      }}>Load saved exercises</button>
      <button className="btn ghost" onClick={() => {
        if (!window.confirm('Replace the saved exercises with this tab’s copy?')) return
        try { saveLabProgress(localStorage, progress); setBlocked(false); setError(''); setStatus('This copy of the exercises is saved.') }
        catch { setError('Saving failed. Your open attempts are kept; download exercise notes before closing.') }
      }}>Keep this copy</button>
    </div> : null}
    <div hidden={workspace !== 'precedents'}><PrecedentLibrary answers={progress.answers} onAnswer={(answerKey, text) => update({ ...progress, answers: { ...progress.answers, [answerKey]: text } })} /></div>
    {workspace === 'exercises' ? <div className="lab-layout">
      <aside className="lab-matter" aria-label="Exercise matter">
        <h3>Rowan Ellis</h3>
        <p className="muted">Fictional matter · General drafting</p>
        <details className="lab-facts" open={factsOpen} onToggle={e => setFactsOpen(e.currentTarget.open)}><summary>Client instructions</summary><ul>{CASE_FACTS.map(fact => <li key={fact}>{fact}</li>)}</ul></details>
        <nav aria-label="Lab lessons">{LESSONS.map((l, i) => <button key={l.id} aria-current={l.id === lesson.id ? 'step' : undefined} onClick={() => changeLesson(l.id)}>
          <span>{i + 1}. {l.title}</span>{!workedExample && isReviewed(progress, `${progress.mode}:${l.id}`) ? <small>Reviewed</small> : null}
        </button>)}</nav>
        {!workedExample ? <p className="save-status">{completed} of {LESSONS.length} sections reviewed</p> : null}
      </aside>
      <article className="lab-exercise" aria-label="Current exercise">
        <h3>{lesson.title}</h3>
        <p className="lab-prompt">{lesson.prompt}</p>
        {progress.mode === 'repair' ? <div className="lab-repair"><h4>Passage to repair</h4><blockquote>{lesson.repair}</blockquote></div> : null}
        {!workedExample ? <>
          <details className="lab-hint"><summary>Show a drafting hint</summary><p>{lesson.hint}</p></details>
          <label className="field"><span>{progress.mode === 'repair' ? 'Your revised section' : lesson.id === 'intake' || lesson.id === 'signing' ? 'Your planning notes' : 'Your draft section'}</span>
            <textarea rows={9} maxLength={20000} value={answer} onChange={e => {
              update({ ...progress, answers: { ...progress.answers, [key]: e.target.value }, reviewed: progress.reviewed.filter(k => k !== key) }); setReviewKey(''); setExampleKey('')
            }} placeholder="Write your own approach. Use the client instructions alongside this exercise." />
          </label>
          <div className="lab-actions"><button className="btn" disabled={!canReview(answer)} onClick={() => setReviewKey(key)}>Review drafting points</button>
            <button className="btn ghost" disabled={!canReview(answer)} aria-expanded={exampleKey === key} onClick={() => setExampleKey(exampleKey === key ? '' : key)}>{exampleKey === key ? 'Hide annotated example' : 'Reveal annotated example'}</button>
          </div>
          {!canReview(answer) ? <p className="muted">Make an attempt to unlock the review points and example.</p> : null}
        </> : null}
        {(workedExample || reviewing) ? <section className="lab-review" aria-label="Drafting checkpoints">
          <h4>Drafting checkpoints</h4><p>Compare your wording against each point. Different wording can carry out the same instructions.</p>
          <ul>{lesson.points.map(point => <li key={point}>{point}</li>)}</ul>
          {!workedExample ? <><fieldset className="lab-question"><legend>{lesson.question.prompt}</legend>{lesson.question.choices.map((choice, i) => <label className="check" key={choice.label}>
            <input type="radio" name={`lab-${key}`} checked={progress.choices[key] === i} onChange={() => update({ ...progress, choices: { ...progress.choices, [key]: i }, reviewed: progress.reviewed.filter(k => k !== key) })} />{choice.label}
          </label>)}</fieldset>
          {response ? <p className="lab-feedback" role="status">{response.feedback}</p> : null}
          {!workedExample ? <label className="check"><input type="checkbox" checked={reviewed} disabled={!response?.recommended || !canReview(answer)} onChange={e => update({ ...progress, reviewed: e.target.checked ? [...progress.reviewed, key] : progress.reviewed.filter(k => k !== key) })} />I have checked my wording and revised this section.</label> : null}
          {!response?.recommended ? <p className="muted">Work through the scenario question before marking this section reviewed.</p> : null}</> : null}
        </section> : null}
        {(workedExample || exampleKey === key) ? <section className="lab-example" aria-label="Annotated example"><h4>One drafting approach</h4>{lesson.example.map(part => <div className="lab-annotation" key={part.text}><blockquote>{part.text}</blockquote><p>{part.why}</p></div>)}</section> : null}
        <footer className="lab-sources"><h4>Reference sources</h4>{lesson.sources.map(source => <a key={source.href} href={source.href} target="_blank" rel="noreferrer">{source.label}</a>)}</footer>
        <div className="lab-actions lab-step-actions"><button className="btn ghost" disabled={index === 0} onClick={() => changeLesson(LESSONS[index - 1].id)}>Previous section</button>
          {index < LESSONS.length - 1 ? <button className="btn ghost" onClick={() => changeLesson(LESSONS[index + 1].id)}>Next section</button> : <p className="muted">Review any section again using the lesson navigation.</p>}
        </div>
      </article>
    </div> : null}
    <footer className="lab-footer"><p className="save-status" role="status">{status}</p><button className="text-button" onClick={() => {
      if (!window.confirm('Reset Drafting Lab exercises in this browser? Download your exercise notes first to keep your attempts. Client matters are kept.')) return
      const next = createLabProgress()
      setProgress(next); setBlocked(false); setReviewKey(''); setExampleKey('')
      try { saveLabProgress(localStorage, next); setError(''); setStatus('Exercises reset. Client matters are kept.') }
      catch { setError('Exercises were reset here, but browser storage could not be updated.'); setStatus('Not saved on this browser.') }
    }}>Reset exercises</button></footer>
  </section>
}
