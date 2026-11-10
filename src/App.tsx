import { useEffect, useMemo, useRef, useState } from 'react'
import { createWorkspace, loadRecovery, saveRecovery, clearRecovery, listMatters, saveMatter, deleteMatter, parseWorkspace, serializeWorkspace, type WorkspaceData, type StoredMatter } from './storage/workspace'
import { downloadFile, exportWillDocx, safeFilename } from './engine/exportDocuments'
import { ClauseLibrary } from './components/ClauseLibrary'
import { DraftingLab } from './components/DraftingLab'
import { AnswerSummary } from './components/AnswerSummary'
import { DRAFT_SECTIONS } from './components/draftSections'
import { buildPrintDocument, renderSigningGuideHtml, renderWillHtml } from './engine/renderWill'
import { hasBlockingIssues, isUnresolved } from './engine/validateOptions'
import { allDraftIssues, executionCiteText } from './engine/jurisdiction'
import { Wizard } from './components/Wizard'
import { DetectorPanel } from './components/DetectorPanel'
import { AgentInstructionsPanel } from './components/AgentInstructionsPanel'
import { LawWikiPanel } from './components/LawWikiPanel'
import { PrenupPanel } from './components/PrenupPanel'
import { ReviewPanel } from './components/ReviewPanel'
import type { LibraryClause } from './packs/schema'
import { getPack } from './packs'
import './App.css'

type Tab = 'draft' | 'detector' | 'signing' | 'agent' | 'wiki' | 'library' | 'lab' | 'prenup' | 'review'

function initialTab(): Tab {
  const h = location.hash.replace('#', '')
  if (h === 'wiki' || h === 'detector' || h === 'signing' || h === 'agent' || h === 'draft' || h === 'library' || h === 'lab' || h === 'prenup' || h === 'review') return h
  return 'draft'
}

function HtmlFrame({ html, title }: { html: string; title: string }) {
  return (
    <iframe
      className="preview-frame"
      title={title}
      sandbox=""
      srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8"/><style>
        body{font-family:Georgia,"Iowan Old Style",Palatino,serif;font-size:18px;color:#111827;line-height:1.6;margin:0;padding:1.5rem;background:#fff;overflow-wrap:break-word}
        h1{text-align:center;font-size:1.35rem;font-weight:600}
        h2{font-size:1.02rem;margin-top:1.25rem;border-bottom:1px solid #e5e7eb;padding-bottom:.2rem}
        .will-kicker,.muted{color:#4b5563;font-size:.85rem}
        .sig-line{margin:1.1rem 0}
        .warn-inline{color:#9a3412;font-size:.9rem}
        .validation-banner{border:1px solid #b45309;background:#fffbeb;padding:.75rem 1rem;margin-bottom:1rem;font-size:.9rem}
        .state-pack-status.draft{border:2px solid #b91c1c;background:#fef2f2;color:#7f1d1d;padding:.6rem .9rem;margin-bottom:1rem;font-size:.9rem}
        .state-pack-status.approved{border:1px solid #15803d;background:#f0fdf4;padding:.4rem .8rem;font-size:.85rem}
        .state-pack-status.approved-open{border:2px solid #b45309;background:#fffbeb;color:#78350f;padding:.6rem .9rem;margin-bottom:1rem;font-size:.85rem}
        .pack-notices{border:1px solid #d1d5db;background:#f9fafb;padding:.6rem .9rem;margin-bottom:1rem;font-size:.85rem}
        .holographic-path{border:1px solid #9a3412;background:#fff7ed;padding:.6rem .9rem;margin-bottom:1rem;font-size:.9rem}
        .holographic-path.blocked{border:2px solid #b91c1c;background:#fef2f2}
        .todo{color:#9a3412}
      </style></head><body>${html}</body></html>`}
    />
  )
}

function initialWorkspace() {
  try { return { workspace: loadRecovery(localStorage) || createWorkspace(), matters: listMatters(localStorage), error: '', ready: true } }
  catch (err) { return { workspace: createWorkspace(), matters: [] as StoredMatter[], error: err instanceof Error ? err.message : 'Could not read local saved data.', ready: false } }
}

export default function App() {
  const [initial] = useState(initialWorkspace)
  const [workspace, setWorkspace] = useState<WorkspaceData>(initial.workspace)
  const { options, review, library } = workspace
  const [tab, setTab] = useState<Tab>(initialTab)
  const [ready, setReady] = useState(initial.ready)
  const [recoveryBlocked, setRecoveryBlocked] = useState(!initial.ready)
  const [storageConflict, setStorageConflict] = useState(false)
  const [saveStatus, setSaveStatus] = useState(initial.ready ? 'Saving locally…' : 'Recovery unavailable. Existing saved data is kept until you choose a replacement.')
  const [error, setError] = useState(initial.error)
  const [matters, setMatters] = useState<StoredMatter[]>(initial.matters)
  const [matterName, setMatterName] = useState('')
  const [selectedMatter, setSelectedMatter] = useState('')
  const [showSummary, setShowSummary] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [pendingSection, setPendingSection] = useState<{ id: string } | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const projectMenu = useRef<HTMLDetailsElement>(null)

  function updateWorkspace(next: WorkspaceData, replaceRecovery = false) {
    setWorkspace(next)
    setReady(!recoveryBlocked || replaceRecovery)
    if (replaceRecovery) setRecoveryBlocked(false)
  }
  const setOptions = (next: WorkspaceData['options']) => updateWorkspace({ ...workspace, options: next })

  useEffect(() => {
    if (!ready || storageConflict) return
    try {
      saveRecovery(localStorage, workspace)
      // eslint-disable-next-line react/set-state-in-effect -- expose the result of synchronizing browser storage
      setSaveStatus(`Saved on this browser · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`)
    } catch (err) {
      setSaveStatus(`Not saved: ${err instanceof Error ? err.message : 'Browser storage unavailable'}. Download a project backup.`)
    }
  }, [workspace, ready, storageConflict])

  useEffect(() => {
    const changed = (event: StorageEvent) => {
      if (event.storageArea !== localStorage) return
      if (event.key === 'will-maker:recovery:v1') setStorageConflict(true)
      if (event.key === 'will-maker:matters:v1') {
        try { setMatters(listMatters(localStorage)) } catch (err) { setError(err instanceof Error ? err.message : 'Saved matters could not be refreshed.') }
      }
    }
    window.addEventListener('storage', changed)
    return () => window.removeEventListener('storage', changed)
  }, [])

  useEffect(() => {
    if (!pendingSection || tab !== 'draft' || showSummary) return
    const section = document.getElementById(pendingSection.id)
    if (section) { section.scrollIntoView({ block: 'start' }); section.querySelector<HTMLElement>('input,select,textarea')?.focus({ preventScroll: true }) }
  }, [pendingSection, tab, showSummary])

  function editSection(section: string) { setShowSummary(false); setTab('draft'); setPendingSection({ id: section }) }

  function backupProject() {
    downloadFile(new Blob([serializeWorkspace(workspace)], { type: 'application/json' }), `${safeFilename(options.testatorFullName || matterName || 'will-maker')}.will-maker.json`)
  }
  function saveNamed(asTemplate = false) {
    try {
      const name = matterName.trim() || options.testatorFullName.trim() || 'Untitled matter'
      const id = asTemplate ? crypto.randomUUID() : selectedMatter || crypto.randomUUID()
      saveMatter(localStorage, { id, name: asTemplate ? `Template · ${name}` : name, updatedAt: new Date().toISOString(), workspace })
      setMatters(listMatters(localStorage)); setSelectedMatter(asTemplate ? '' : id); setMatterName(name); setError(''); setSaveStatus(asTemplate ? 'Template saved on this browser.' : 'Matter saved on this browser.')
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save matter.') }
  }
  function openNamed() {
    const matter = matters.find((m) => m.id === selectedMatter)
    if (!matter || !window.confirm('Open this saved matter and replace the current workspace?')) return
    updateWorkspace(matter.workspace, true); setMatterName(matter.name.replace(/^Template · /, '')); setSelectedMatter(matter.name.startsWith('Template · ') ? '' : matter.id); setError(''); if (projectMenu.current) projectMenu.current.open = false
  }
  function newMatter() {
    if (!window.confirm('Start a new matter? Download a project backup first if you want another copy of the current work.')) return
    updateWorkspace({ ...createWorkspace(), library }, true); setSelectedMatter(''); setMatterName(''); setError('')
  }
  function clearLocalData() {
    if (!window.confirm('Clear this app’s recovery data and all named matters from this browser? Download a project backup first to keep a copy.')) return
    try {
      clearRecovery(localStorage)
      localStorage.removeItem('will-maker:matters:v1')
      setWorkspace(createWorkspace()); setMatters([]); setSelectedMatter(''); setMatterName(''); setReady(false); setRecoveryBlocked(false); setError(''); setSaveStatus('Local data cleared. Saving resumes when you edit.')
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not clear local data.') }
  }
  function insertClause(clause: LibraryClause) {
    setOptions({ ...options, customClauses: [...(options.customClauses || []), { id: crypto.randomUUID(), title: clause.title, text: clause.text }] })
  }
  async function wordExport() {
    const currentIssues = allDraftIssues(options).filter(isUnresolved)
    if (currentIssues.length && !window.confirm(`Export with ${currentIssues.length} unresolved items listed?`)) return
    setExporting(true); setError('')
    try { downloadFile(await exportWillDocx(options), `${safeFilename(options.testatorFullName || 'will')}.docx`) }
    catch (err) { setError(err instanceof Error ? err.message : 'Word export failed.') }
    finally { setExporting(false) }
  }

  useEffect(() => {
    const onHash = () => setTab(initialTab())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (location.hash.replace('#', '') !== tab) {
      history.replaceState(null, '', `#${tab}`)
    }
  }, [tab])

  const previewHtml = useMemo(() => renderWillHtml(options), [options])
  const guideHtml = useMemo(() => renderSigningGuideHtml(options), [options])
  const issues = useMemo(() => allDraftIssues(options).filter(isUnresolved), [options])
  const pack = getPack(options.packId)

  function printExport(includeGuide: boolean) {
    const nextIssues = allDraftIssues(options).filter(isUnresolved)
    if (hasBlockingIssues(nextIssues) || nextIssues.length) {
      const summary = nextIssues.map((i) => `• [${i.level}] ${i.message}`).join('\n')
      const ok = window.confirm(
        `This export is a working draft with unresolved issues:\n\n${summary}\n\nContinue to print a marked working draft?`,
      )
      if (!ok) return
    }
    const doc = buildPrintDocument(options, includeGuide)
    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const w = window.open(url, '_blank')
    if (!w) {
      URL.revokeObjectURL(url)
      return
    }
    w.addEventListener('load', () => {
      w.focus()
      w.print()
      URL.revokeObjectURL(url)
    })
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand-row">
          <span className="brand-sigil" aria-hidden="true">
            §
          </span>
          <div>
            <h1><a className="home-link" href="/">Will Maker</a></h1>
          </div>
        </div>
        <div className="top-controls">
          <div className="seg" role="group" aria-label="UI mode">
            <button
              type="button"
              aria-pressed={options.uiMode === 'lawyer'}
              className={options.uiMode === 'lawyer' ? 'active' : ''}
              onClick={() => setOptions({ ...options, uiMode: 'lawyer' })}
            >
              Lawyer
            </button>
            <button
              type="button"
              aria-pressed={options.uiMode === 'consumer'}
              className={options.uiMode === 'consumer' ? 'active' : ''}
              onClick={() => setOptions({ ...options, uiMode: 'consumer' })}
            >
              Guided
            </button>
          </div>
          <nav className="seg workspace-nav" aria-label="Workspace">
            <button type="button" aria-current={tab === 'draft' ? 'page' : undefined} className={tab === 'draft' ? 'active' : ''} onClick={() => setTab('draft')}>
              Draft
            </button>
            <button type="button" aria-current={tab === 'wiki' ? 'page' : undefined} className={tab === 'wiki' ? 'active' : ''} onClick={() => setTab('wiki')}>
              Sources
            </button>
            <button type="button" aria-current={tab === 'detector' ? 'page' : undefined} className={tab === 'detector' ? 'active' : ''} onClick={() => setTab('detector')}>
              Review
            </button>
            <button type="button" aria-current={tab === 'lab' ? 'page' : undefined} className={tab === 'lab' ? 'active' : ''} onClick={() => setTab('lab')}>Drafting Lab</button>
            <button type="button" aria-current={tab === 'signing' ? 'page' : undefined} className={tab === 'signing' ? 'active' : ''} onClick={() => setTab('signing')}>
              Signing
            </button>
            <button type="button" aria-current={tab === 'library' ? 'page' : undefined} className={tab === 'library' ? 'active' : ''} onClick={() => setTab('library')}>Library</button>
            <button type="button" aria-current={tab === 'agent' ? 'page' : undefined} className={tab === 'agent' ? 'active' : ''} onClick={() => setTab('agent')}>
              AI instructions
            </button>
            <button type="button" aria-current={tab === 'prenup' ? 'page' : undefined} className={tab === 'prenup' ? 'active' : ''} onClick={() => setTab('prenup')}>
              Prenup
            </button>
            <button type="button" aria-current={tab === 'review' ? 'page' : undefined} className={tab === 'review' ? 'active' : ''} onClick={() => setTab('review')}>
              Document review
            </button>
          </nav>
        </div>
      </header>

      {storageConflict ? <div className="app-error" role="alert">Another tab changed the saved workspace. Autosave is paused in this tab.
        <button className="text-button" onClick={() => {
          try { const latest = loadRecovery(localStorage); setWorkspace(latest || createWorkspace()); setStorageConflict(false); setRecoveryBlocked(false); setReady(true) }
          catch (err) { setError(err instanceof Error ? err.message : 'Could not load the other tab’s changes.') }
        }}>Load latest</button>
        <button className="text-button" onClick={() => setStorageConflict(false)}>Keep this tab’s copy</button>
      </div> : null}
      {error ? <p className="app-error" role="alert">{error}<button className="text-button" onClick={() => setError('')}>Dismiss</button></p> : null}
      <input ref={fileInput} type="file" accept=".json" className="visually-hidden" aria-label="Open project file" onChange={async (e) => {
        const file = e.target.files?.[0]; e.target.value = ''; if (!file) return
        try {
          if (file.size > 5 * 1024 * 1024) throw new Error('Project file exceeds 5 MB.')
          const imported = parseWorkspace(await file.text())
          if (!window.confirm('Replace the current workspace with this project?')) return
          updateWorkspace(imported, true); setSelectedMatter(''); setMatterName(file.name.replace(/\.will-maker\.json$|\.json$/i, '')); setError('')
        } catch (err) { setError(err instanceof Error ? err.message : 'Could not open project.') }
      }} />
      {tab !== 'draft' && tab !== 'lab' ? <p className="matter-status">
        Framework ·{' '}
        <strong>{pack.shortLabel}</strong> ({executionCiteText(pack)}).
        {tab === 'signing' && issues.length ? (
          <>
            {' '}
            · <strong>{issues.length} unresolved issue{issues.length === 1 ? '' : 's'}</strong> on this draft
          </>
        ) : null}
      </p> : null}

      {tab === 'draft' ? (
        <div className="split">
          <section className="panel preview-wrap">
            <div className="preview-toolbar">
              <p className="preview-meta" title={executionCiteText(pack)}>
                <strong>{pack.shortLabel}</strong>
                {issues.length ? <span> · {issues.length} issues</span> : null}
              </p>
              <div className="toolbar-actions">
                <details className="project-menu" ref={projectMenu}>
                  <summary className="btn ghost">Project</summary>
                  <div className="project-popover">
                    <p className="save-status" role="status">{saveStatus}</p>
                    <label className="field"><span>Matter name</span><input value={matterName} onChange={(e) => setMatterName(e.target.value)} placeholder={options.testatorFullName || 'Untitled matter'} maxLength={200} /></label>
                    <div className="toolbar-actions"><button className="btn" onClick={() => saveNamed()}>Save matter</button><button className="btn ghost" onClick={() => saveNamed(true)}>Save template</button></div>
                    <label className="field"><span>Saved matters & templates</span><select value={selectedMatter} onChange={(e) => setSelectedMatter(e.target.value)}><option value="">Select a saved matter</option>{matters.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
                    <div className="toolbar-actions"><button className="btn ghost" disabled={!selectedMatter} onClick={openNamed}>Open saved</button><button className="btn ghost" disabled={!selectedMatter} onClick={() => {
                      if (!window.confirm('Delete this saved matter? The current open workspace is kept.')) return
                      try { deleteMatter(localStorage, selectedMatter); setMatters(listMatters(localStorage)); setSelectedMatter('') } catch (err) { setError(err instanceof Error ? err.message : 'Delete failed.') }
                    }}>Delete saved</button></div>
                    <div className="project-file-actions"><button className="btn ghost" onClick={backupProject}>Download project</button><button className="btn ghost" onClick={() => fileInput.current?.click()}>Open project file</button><button className="btn ghost" onClick={newMatter}>New matter</button><button className="text-button" onClick={clearLocalData}>Clear local data</button></div>
                  </div>
                </details>
                <button type="button" className="btn ghost" disabled={exporting} onClick={() => void wordExport()}>{exporting ? 'Exporting…' : 'Word'}</button>
                <button type="button" className="btn" onClick={() => printExport(false)}>
                  Print / PDF
                </button>
                <button type="button" className="btn ghost" title="Print document with signing guide" aria-label="Print with signing guide" onClick={() => printExport(true)}>
                  + Guide
                </button>
              </div>
            </div>
            <HtmlFrame html={previewHtml} title="Will preview" />
          </section>
          <aside className="panel scroll" aria-label="Draft answers">
            <div className="draft-navigation">
              <div className="toolbar-actions"><button className="btn ghost" aria-pressed={!showSummary} onClick={() => setShowSummary(false)}>Questions</button><button className="btn ghost" aria-pressed={showSummary} onClick={() => setShowSummary(true)}>Summary</button></div>
              <nav aria-label="Draft sections">{DRAFT_SECTIONS.map(([id, label]) => <button key={id} onClick={() => editSection(id)}>{label}</button>)}</nav>
              <p className="save-status" role="status">{saveStatus}</p>
            </div>
            {showSummary ? <AnswerSummary options={options} issues={issues} onEdit={editSection} /> : <Wizard options={options} onChange={setOptions} />}
          </aside>
        </div>
      ) : null}

      {tab === 'library' ? <div className="single"><ClauseLibrary clauses={library} packId={options.packId} onChange={(next) => updateWorkspace({ ...workspace, library: next })} onInsert={insertClause} /></div> : null}
      <div hidden={tab !== 'lab'} className={tab === 'lab' ? 'single' : undefined}><DraftingLab /></div>

      {tab === 'wiki' ? (
        <div className="single">
          <LawWikiPanel key={options.packId} packId={options.packId} />
        </div>
      ) : null}

      {tab === 'detector' ? (
        <div className="single">
          <DetectorPanel
            draft={options}
            state={review}
            onStateChange={(next) => updateWorkspace({ ...workspace, review: next })}
            onEditSection={editSection}
          />
        </div>
      ) : null}

      {tab === 'signing' ? (
        <div className="single">
          <HtmlFrame html={guideHtml} title="Signing guide" />
          <button type="button" className="btn" onClick={() => printExport(true)}>
            Print draft + signing guide
          </button>
        </div>
      ) : null}

      {tab === 'prenup' ? (
        <div className="single">
          <PrenupPanel />
        </div>
      ) : null}

      {tab === 'review' ? (
        <div className="single">
          <ReviewPanel />
        </div>
      ) : null}

      {tab === 'agent' ? (
        <div className="single">
          <AgentInstructionsPanel />
        </div>
      ) : null}
    </div>
  )
}
