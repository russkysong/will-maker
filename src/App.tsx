import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createWorkspace, loadRecovery, saveRecovery, clearRecovery, listMatters, saveMatter, deleteMatter, parseWorkspace, serializeWorkspace, type WorkspaceData, type StoredMatter } from './storage/workspace'
import { downloadFile, exportLicenseDocx, exportNdaDocx, exportOneWayDocx, exportPrenupDocx, exportSaasDocx, exportServicesDocx, exportWillDocx, safeFilename } from './engine/exportDocuments'
import { ClauseLibrary } from './components/ClauseLibrary'
import { DraftingLab } from './components/DraftingLab'
import { AnswerSummary } from './components/AnswerSummary'
import { LicenseSummary, LicenseWizard, OneWaySummary, OneWayWizard, SaasSummary, SaasWizard } from './components/CommercialWizards'
import { PrenupSummary, PrenupWizard } from './components/PrenupWizard'
import { NdaSummary, NdaWizard } from './components/NdaWizard'
import { ServicesSummary, ServicesWizard } from './components/ServicesWizard'
import { buildLicensePrintDocument, buildSaasPrintDocument, renderLicenseHtml, renderLicenseSigningHtml, renderSaasHtml, renderSaasSigningHtml, validateLicenseOptions, validateSaasOptions } from './contracts/commercial'
import { buildNdaPrintDocument, renderNdaHtml, renderNdaSigningHtml } from './contracts/nda'
import { validateNdaOptions } from './contracts/nda'
import { buildOneWayPrintDocument, renderOneWayHtml, renderOneWaySigningHtml, validateOneWayOptions } from './contracts/oneway'
import { buildPrenupPrintDocument, renderPrenupHtml, renderPrenupSigningHtml, validatePrenupOptions } from './contracts/prenup'
import { buildServicesPrintDocument, renderServicesHtml, renderServicesSigningHtml } from './contracts/renderServices'
import { validateServicesOptions } from './contracts/validateServices'
import { buildPrintDocument, renderSigningGuideHtml, renderWillHtml } from './engine/renderWill'
import { hasBlockingIssues, validateWillOptions } from './engine/validateOptions'
import { Wizard } from './components/Wizard'
import { DetectorPanel } from './components/DetectorPanel'
import { AgentInstructionsPanel } from './components/AgentInstructionsPanel'
import { LawWikiPanel } from './components/LawWikiPanel'
import type { LibraryClause } from './packs/schema'
import { getPack } from './packs'
import { DocumentSheet, type SheetAnchor } from './shell/DocumentSheet'
import { DOCUMENT_KINDS, issueAnchor, sectionForHeading, sectionForIssue, sectionsFor } from './shell/documentKinds'
import { Icon } from './shell/Icon'
import { fontFaceCss, installAppFonts } from './shell/fonts'
import './App.css'

installAppFonts()

type Tab = 'draft' | 'detector' | 'signing' | 'agent' | 'wiki' | 'library' | 'lab'

const STAGES: [Tab, string][] = [['draft', 'Draft'], ['detector', 'Review'], ['signing', 'Sign']]
const TOOLS: [Tab, string, string][] = [
  ['wiki', 'Sources', 'Statutes and doctrine behind each framework'],
  ['library', 'Clause library', 'Saved clauses to insert into a draft'],
  ['lab', 'Drafting Lab', 'Practice matter with worked examples'],
  ['agent', 'AI instructions', 'Prompt for your own model'],
]

function initialTab(): Tab {
  const h = location.hash.replace('#', '')
  if (h === 'wiki' || h === 'detector' || h === 'signing' || h === 'agent' || h === 'draft' || h === 'library' || h === 'lab') return h
  return 'draft'
}

function initialWorkspace() {
  try { return { workspace: loadRecovery(localStorage) || createWorkspace(), matters: listMatters(localStorage), error: '', ready: true } }
  catch (err) { return { workspace: createWorkspace(), matters: [] as StoredMatter[], error: err instanceof Error ? err.message : 'Could not read local saved data.', ready: false } }
}

function useDismiss(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close() }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open, close, ref])
}

export default function App() {
  const [initial] = useState(initialWorkspace)
  const [workspace, setWorkspace] = useState<WorkspaceData>(initial.workspace)
  const { options, review, library, services, nda, saas, license, oneway, prenup } = workspace
  const servicesMatter = workspace.documentKind === 'services'
  const ndaMatter = workspace.documentKind === 'nda'
  const saasMatter = workspace.documentKind === 'saas'
  const licenseMatter = workspace.documentKind === 'license'
  const onewayMatter = workspace.documentKind === 'oneway'
  const prenupMatter = workspace.documentKind === 'prenup'
  const agreementMatter = servicesMatter || ndaMatter || saasMatter || licenseMatter || onewayMatter || prenupMatter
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
  const mattersDialog = useRef<HTMLDialogElement>(null)
  const finalizeDialog = useRef<HTMLDialogElement>(null)
  const paletteDialog = useRef<HTMLDialogElement>(null)
  const [activeSection, setActiveSection] = useState<string>('')
  const [mobilePane, setMobilePane] = useState<'questions' | 'document'>('questions')
  const [menu, setMenu] = useState<'' | 'kind' | 'tools'>('')
  const [anchors, setAnchors] = useState<SheetAnchor[]>([])
  const [expandedNote, setExpandedNote] = useState('')
  const [openMark, setOpenMark] = useState<number | null>(null)
  const notesColumn = useRef<HTMLElement>(null)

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

  function editSection(section: string) { setShowSummary(false); setTab('draft'); setActiveSection(section); setMobilePane('questions'); setPendingSection({ id: section }) }

  function backupProject() {
    const label = prenupMatter ? (prenup.partyAName || prenup.partyBName) : onewayMatter ? (oneway.discloserName || oneway.recipientName) : licenseMatter ? (license.providerName || license.customerName) : saasMatter ? (saas.providerName || saas.customerName) : ndaMatter ? (nda.partyAName || nda.partyBName) : servicesMatter ? (services.providerName || services.clientName) : options.testatorFullName
    downloadFile(new Blob([serializeWorkspace(workspace)], { type: 'application/json' }), `${safeFilename(label || matterName || 'will-maker')}.will-maker.json`)
  }
  function saveNamed(asTemplate = false) {
    try {
      const name = matterName.trim() || options.testatorFullName.trim() || 'Untitled matter'
      const id = asTemplate ? crypto.randomUUID() : selectedMatter || crypto.randomUUID()
      saveMatter(localStorage, { id, name: asTemplate ? `Template · ${name}` : name, updatedAt: new Date().toISOString(), workspace })
      setMatters(listMatters(localStorage)); setSelectedMatter(asTemplate ? '' : id); setMatterName(name); setError(''); setSaveStatus(asTemplate ? 'Template saved on this browser.' : 'Matter saved on this browser.')
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save matter.') }
  }
  function openNamed(id = selectedMatter) {
    const matter = matters.find((m) => m.id === id)
    if (!matter || !window.confirm('Open this saved matter and replace the current workspace?')) return
    updateWorkspace(matter.workspace, true); setMatterName(matter.name.replace(/^Template · /, '')); setSelectedMatter(matter.name.startsWith('Template · ') ? '' : matter.id); setError(''); mattersDialog.current?.close()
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
    const copy = { id: crypto.randomUUID(), title: clause.title, text: clause.text }
    if (ndaMatter || onewayMatter) return
    if (prenupMatter) updateWorkspace({ ...workspace, prenup: { ...prenup, customClauses: [...prenup.customClauses, copy] } })
    else if (servicesMatter) updateWorkspace({ ...workspace, services: { ...services, customClauses: [...services.customClauses, copy] } })
    else if (saasMatter) updateWorkspace({ ...workspace, saas: { ...saas, customClauses: [...saas.customClauses, copy] } })
    else if (licenseMatter) updateWorkspace({ ...workspace, license: { ...license, customClauses: [...license.customClauses, copy] } })
    else setOptions({ ...options, customClauses: [...(options.customClauses || []), copy] })
  }
  async function wordExport(confirmIssues = true) {
    const currentIssues = prenupMatter ? validatePrenupOptions(prenup) : onewayMatter ? validateOneWayOptions(oneway) : licenseMatter ? validateLicenseOptions(license) : saasMatter ? validateSaasOptions(saas) : ndaMatter ? validateNdaOptions(nda) : servicesMatter ? validateServicesOptions(services) : validateWillOptions(options)
    if (confirmIssues && currentIssues.length && !window.confirm(`Export with ${currentIssues.length} unresolved items listed?`)) return
    setExporting(true); setError('')
    try {
      const file = prenupMatter ? await exportPrenupDocx(prenup) : onewayMatter ? await exportOneWayDocx(oneway) : licenseMatter ? await exportLicenseDocx(license) : saasMatter ? await exportSaasDocx(saas) : ndaMatter ? await exportNdaDocx(nda) : servicesMatter ? await exportServicesDocx(services) : await exportWillDocx(options)
      const name = prenupMatter ? (prenup.partyAName || prenup.partyBName || 'premarital-agreement') : onewayMatter ? (oneway.discloserName || oneway.recipientName || 'one-way-nondisclosure') : licenseMatter ? (license.providerName || license.customerName || 'software-license') : saasMatter ? (saas.providerName || saas.customerName || 'cloud-service-agreement') : ndaMatter ? (nda.partyAName || nda.partyBName || 'nondisclosure-agreement') : servicesMatter ? (services.providerName || services.clientName || 'services-agreement') : (options.testatorFullName || 'will')
      downloadFile(file, `${safeFilename(name)}.docx`)
    }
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

  const previewHtml = useMemo(() => prenupMatter ? renderPrenupHtml(prenup) : onewayMatter ? renderOneWayHtml(oneway) : licenseMatter ? renderLicenseHtml(license) : saasMatter ? renderSaasHtml(saas) : ndaMatter ? renderNdaHtml(nda) : servicesMatter ? renderServicesHtml(services) : renderWillHtml(options), [prenupMatter, prenup, onewayMatter, oneway, licenseMatter, license, saasMatter, saas, ndaMatter, nda, servicesMatter, services, options])
  const guideHtml = useMemo(() => prenupMatter ? renderPrenupSigningHtml() : onewayMatter ? renderOneWaySigningHtml() : licenseMatter ? renderLicenseSigningHtml() : saasMatter ? renderSaasSigningHtml() : ndaMatter ? renderNdaSigningHtml() : servicesMatter ? renderServicesSigningHtml(services) : renderSigningGuideHtml(options), [prenupMatter, onewayMatter, licenseMatter, saasMatter, ndaMatter, servicesMatter, services, options])
  const issues = useMemo(() => prenupMatter ? validatePrenupOptions(prenup) : onewayMatter ? validateOneWayOptions(oneway) : licenseMatter ? validateLicenseOptions(license) : saasMatter ? validateSaasOptions(saas) : ndaMatter ? validateNdaOptions(nda) : servicesMatter ? validateServicesOptions(services) : validateWillOptions(options), [prenupMatter, prenup, onewayMatter, oneway, licenseMatter, license, saasMatter, saas, ndaMatter, nda, servicesMatter, services, options])
  const pack = getPack(options.packId)
  const draftSections = sectionsFor(workspace.documentKind)
  const documentTitle = prenupMatter ? 'Premarital agreement' : onewayMatter ? 'One-way nondisclosure agreement' : licenseMatter ? 'Software license' : saasMatter ? 'Cloud service agreement' : ndaMatter ? 'Nondisclosure agreement' : servicesMatter ? 'Services agreement' : options.packId === 'us-upc-core' ? 'General' : pack.shortLabel

  function printExport(includeGuide: boolean, confirmIssues = true) {
    const nextIssues = prenupMatter ? validatePrenupOptions(prenup) : onewayMatter ? validateOneWayOptions(oneway) : licenseMatter ? validateLicenseOptions(license) : saasMatter ? validateSaasOptions(saas) : ndaMatter ? validateNdaOptions(nda) : servicesMatter ? validateServicesOptions(services) : validateWillOptions(options)
    if (confirmIssues && (hasBlockingIssues(nextIssues) || nextIssues.length)) {
      const summary = nextIssues.map((i) => `• [${i.level}] ${i.message}`).join('\n')
      const ok = window.confirm(
        `This document has unresolved issues:\n\n${summary}\n\nContinue to print with these issues listed?`,
      )
      if (!ok) return
    }
    const doc = prenupMatter ? buildPrenupPrintDocument(prenup, includeGuide) : onewayMatter ? buildOneWayPrintDocument(oneway, includeGuide) : licenseMatter ? buildLicensePrintDocument(license, includeGuide) : saasMatter ? buildSaasPrintDocument(saas, includeGuide) : ndaMatter ? buildNdaPrintDocument(nda, includeGuide) : servicesMatter ? buildServicesPrintDocument(services, includeGuide) : buildPrintDocument(options, includeGuide)
    const withFonts = doc.replace(/<style>/i, `<style>${fontFaceCss()}\n`)
    const blob = new Blob([withFonts], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const w = window.open(url, '_blank')
    if (!w) {
      URL.revokeObjectURL(url)
      return
    }
    w.addEventListener('load', () => {
      // Print once Caslon has loaded so the page is not set in the fallback serif.
      const ready = w.document.fonts?.ready ?? Promise.resolve()
      void ready.then(() => { w.focus(); w.print(); URL.revokeObjectURL(url) })
    })
  }

  const kind = workspace.documentKind
  const kindInfo = DOCUMENT_KINDS.find((k) => k.id === kind) || DOCUMENT_KINDS[0]
  const partyLabel = (prenupMatter ? prenup.partyAName : onewayMatter ? oneway.discloserName : licenseMatter ? license.providerName : saasMatter ? saas.providerName : ndaMatter ? nda.partyAName : servicesMatter ? services.providerName : options.testatorFullName) || ''
  const matterTitle = matterName.trim() || partyLabel.trim() || 'Untitled matter'
  const kindDetail = kind === 'will' ? `${pack.shortLabel} · ${pack.cites.execution.replace(/-/g, '\u2011')}` : kindInfo.detail
  const issuesBySection = useMemo(() => {
    const map = new Map<string, number>()
    for (const issue of issues) { const id = sectionForIssue(kind, issue.id); map.set(id, (map.get(id) || 0) + 1) }
    return map
  }, [issues, kind])
  const sectionLabel = (id: string) => draftSections.find(([s]) => s === id)?.[1] || id
  const currentSection = activeSection && draftSections.some(([s]) => s === activeSection) ? activeSection : draftSections[0][0]
  const sectionIndex = draftSections.findIndex(([s]) => s === currentSection)
  const guided = options.uiMode === 'consumer'
  const blocking = issues.filter((i) => i.level === 'block').length
  const docKey = `${kind}:${selectedMatter}`
  const kindMenu = useRef<HTMLDivElement>(null)
  const toolsMenu = useRef<HTMLDivElement>(null)
  const questionsPane = useRef<HTMLDivElement>(null)
  const closeMenu = useMemo(() => () => setMenu(''), [])
  useDismiss(menu === 'kind', closeMenu, kindMenu)
  useDismiss(menu === 'tools', closeMenu, toolsMenu)
  const [paletteQuery, setPaletteQuery] = useState('')
  const [paletteIndex, setPaletteIndex] = useState(0)

  // In lawyer mode every section is on the page; follow the one being read.
  useEffect(() => {
    const root = questionsPane.current
    if (!root || tab !== 'draft' || guided || showSummary) return
    const seen = new Map<string, number>()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0)
      let best = ''; let ratio = 0
      for (const [id, r] of seen) if (r > ratio) { best = id; ratio = r }
      if (best) setActiveSection(best)
    }, { root, threshold: [0, 0.15, 0.4, 0.75] })
    root.querySelectorAll('.module[id]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [tab, guided, showSummary, kind])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); setPaletteQuery(''); setPaletteIndex(0); paletteDialog.current?.showModal()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function goSection(id: string) {
    setShowSummary(false); setActiveSection(id); setMobilePane('questions')
    if (guided) questionsPane.current?.scrollTo({ top: 0 })
    else document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }
  function openFinalize() { setMenu(''); finalizeDialog.current?.showModal() }
  function openMatters() { setMenu(''); mattersDialog.current?.showModal() }
  function onSheetHeading(heading: string | null) {
    const id = heading ? sectionForHeading(kind, heading) : null
    editSection(id || draftSections[0][0])
  }

  const commands: { label: string; hint: string; run: () => void }[] = [
    ...draftSections.map(([id, label]) => ({ label: `Go to ${label}`, hint: issuesBySection.get(id) ? `${issuesBySection.get(id)} open` : 'Section', run: () => editSection(id) })),
    { label: 'Finalize and export', hint: issues.length ? `${issues.length} open` : 'Ready', run: openFinalize },
    { label: 'Print / PDF', hint: 'Export', run: () => printExport(false) },
    { label: 'Download Word (.docx)', hint: 'Export', run: () => void wordExport() },
    { label: 'Matters and backups', hint: 'Project', run: openMatters },
    ...STAGES.map(([id, label]) => ({ label: `Open ${label}`, hint: 'Stage', run: () => setTab(id) })),
    ...TOOLS.map(([id, label]) => ({ label: `Open ${label}`, hint: 'Tool', run: () => setTab(id) })),
    ...DOCUMENT_KINDS.map((k) => ({ label: `Switch to ${k.label}`, hint: 'Document', run: () => updateWorkspace({ ...workspace, documentKind: k.id }) })),
    { label: guided ? 'Switch to Lawyer mode' : 'Switch to Guided mode', hint: 'Mode', run: () => setOptions({ ...options, uiMode: guided ? 'lawyer' : 'consumer' }) },
  ]
  const q = paletteQuery.trim().toLowerCase()
  const filtered = q ? commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)) : commands
  function runCommand(index: number) {
    const cmd = filtered[index]; if (!cmd) return
    paletteDialog.current?.close(); cmd.run()
  }

  const wizard = prenupMatter ? <PrenupWizard prenup={prenup} uiMode={options.uiMode} onChange={(next) => updateWorkspace({ ...workspace, prenup: next })} />
    : onewayMatter ? <OneWayWizard oneway={oneway} uiMode={options.uiMode} onChange={(next) => updateWorkspace({ ...workspace, oneway: next })} />
    : licenseMatter ? <LicenseWizard license={license} uiMode={options.uiMode} onChange={(next) => updateWorkspace({ ...workspace, license: next })} />
    : saasMatter ? <SaasWizard saas={saas} uiMode={options.uiMode} onChange={(next) => updateWorkspace({ ...workspace, saas: next })} />
    : ndaMatter ? <NdaWizard nda={nda} uiMode={options.uiMode} onChange={(next) => updateWorkspace({ ...workspace, nda: next })} />
    : servicesMatter ? <ServicesWizard services={services} uiMode={options.uiMode} onChange={(next) => updateWorkspace({ ...workspace, services: next })} />
    : <Wizard options={options} onChange={setOptions} />
  const summary = prenupMatter ? <PrenupSummary prenup={prenup} issues={issues} onEdit={editSection} />
    : onewayMatter ? <OneWaySummary oneway={oneway} issues={issues} onEdit={editSection} />
    : licenseMatter ? <LicenseSummary license={license} issues={issues} onEdit={editSection} />
    : saasMatter ? <SaasSummary saas={saas} issues={issues} onEdit={editSection} />
    : ndaMatter ? <NdaSummary nda={nda} issues={issues} onEdit={editSection} />
    : servicesMatter ? <ServicesSummary services={services} issues={issues} onEdit={editSection} />
    : <AnswerSummary options={options} issues={issues} onEdit={editSection} />

  const placed = useMemo(() => {
    const title = anchors.find((a) => a.heading === null)?.top ?? 0
    return issues.map((issue) => {
      const sid = sectionForIssue(kind, issue.id)
      const hint = kind === 'will' ? issueAnchor(issue.id) : null
      const anchor = (hint && anchors.find((a) => a.heading !== null && hint.test(a.heading.toLowerCase())))
        || anchors.find((a) => a.heading !== null && sectionForHeading(kind, a.heading) === sid)
      return { issue, sid, top: anchor ? anchor.top : title }
    }).sort((a, b) => a.top - b.top)
  }, [issues, anchors, kind])
  const markGroups = useMemo(() => {
    const groups: { top: number; items: typeof placed }[] = []
    for (const p of placed) {
      const last = groups[groups.length - 1]
      if (last && last.top === p.top) last.items.push(p)
      else groups.push({ top: p.top, items: [p] })
    }
    return groups
  }, [placed])

  // Stack the notes so each sits level with its clause without overlapping the one above.
  useLayoutEffect(() => {
    const column = notesColumn.current
    if (!column) return
    let floor = 0
    column.querySelectorAll<HTMLElement>('.note').forEach((el) => {
      const top = Math.max(Number(el.dataset.top) || 0, floor)
      el.style.top = `${top}px`
      floor = top + el.offsetHeight + 12
    })
    column.style.minHeight = `${floor}px`
  }, [placed, expandedNote])

  const noteBody = (p: (typeof placed)[number]) => (
    <>
      <span className="note-level">{p.issue.level === 'block' ? 'Blocking' : 'Missing'} · {sectionLabel(p.sid)}</span>
      <p>{p.issue.message}</p>
      <button type="button" className="note-fix" onClick={() => { setOpenMark(null); editSection(p.sid) }}>Answer in {sectionLabel(p.sid)} <Icon name="arrow" size={13} /></button>
    </>
  )
  const notes = (
    <aside className="notes" aria-label={`Margin notes, ${issues.length} open`} ref={notesColumn}>
      {issues.length ? placed.map((p) => (
        <div key={p.issue.id} data-top={p.top} className={`note note-${p.issue.level}${expandedNote === p.issue.id ? ' is-open' : ''}`}
          onClick={(e) => { if ((e.target as HTMLElement).closest('.note-fix')) return; setExpandedNote(expandedNote === p.issue.id ? '' : p.issue.id) }}>
          {noteBody(p)}
        </div>
      )) : <p className="notes-clear"><Icon name="check" /> Every configured answer is in.</p>}
    </aside>
  )
  const marks = issues.length ? (
    <div className="margin-marks">
      {markGroups.map((g, i) => (
        <div key={g.top} className="mark-slot" style={{ top: g.top }}>
          <button type="button" className="mark" aria-expanded={openMark === i} aria-label={`${g.items.length} open ${g.items.length === 1 ? 'item' : 'items'} here`} onClick={() => setOpenMark(openMark === i ? null : i)}>{g.items.length}</button>
          {openMark === i ? <div className="mark-pop" role="dialog" aria-label="Margin notes">{g.items.map((p) => <div key={p.issue.id} className={`note-${p.issue.level}`}>{noteBody(p)}</div>)}</div> : null}
        </div>
      ))}
    </div>
  ) : null

  return (
    <div className={`app stage-${tab}`} data-pane={mobilePane}>
      <header className="bar">
        <a className="brand" href="/" aria-label="Contract Drafter home">
          <svg className="brand-mark" viewBox="0 0 28 28" aria-hidden="true"><rect x="5.5" y="3.5" width="17" height="21" rx="1" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M9 3.5v21M10.6 3.5v21" stroke="#b2464a" strokeWidth="0.9" /><path d="M13.5 9.5h6M13.5 13h6M13.5 16.5h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
          <span>Contract Drafter</span>
        </a>
        <p className="bar-matter" title={`${matterTitle} · ${kindInfo.label}`}><strong>{matterTitle}</strong><span>{kindInfo.label}</span></p>
        <nav className="stages" aria-label="Stage">
          {STAGES.map(([id, label]) => <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>{label}</button>)}
          <div className="menu" ref={toolsMenu}>
            <button type="button" aria-expanded={menu === 'tools'} aria-haspopup="menu" aria-current={TOOLS.some(([id]) => id === tab) ? 'page' : undefined} onClick={() => setMenu(menu === 'tools' ? '' : 'tools')}>
              {TOOLS.find(([id]) => id === tab)?.[1] || 'Tools'} <Icon name="chevron" size={14} />
            </button>
            {menu === 'tools' ? (
              <div className="menu-pop" role="menu">
                {TOOLS.map(([id, label, detail]) => <button key={id} role="menuitem" type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => { setTab(id); setMenu('') }}><strong>{label}</strong><span>{detail}</span></button>)}
              </div>
            ) : null}
          </div>
        </nav>
        <div className="bar-actions">
          <button type="button" className="bar-search" onClick={() => { setPaletteQuery(''); setPaletteIndex(0); paletteDialog.current?.showModal() }} aria-label="Search commands"><Icon name="search" /><kbd>⌘K</kbd></button>
          <button type="button" className="btn quiet" onClick={openMatters}><Icon name="folder" /> <span>Matters</span></button>
          <button type="button" className="btn ink" onClick={openFinalize}>Finalize{issues.length ? <span className="count">{issues.length}</span> : null}</button>
        </div>
      </header>

      {storageConflict ? <div className="app-error" role="alert"><span>Another tab changed the saved workspace. Autosave is paused in this tab.</span>
        <span><button className="text-button" onClick={() => {
          try { const latest = loadRecovery(localStorage); setWorkspace(latest || createWorkspace()); setStorageConflict(false); setRecoveryBlocked(false); setReady(true) }
          catch (err) { setError(err instanceof Error ? err.message : 'Could not load the other tab’s changes.') }
        }}>Load latest</button>
        <button className="text-button" onClick={() => setStorageConflict(false)}>Keep this tab’s copy</button></span>
      </div> : null}
      {error ? <p className="app-error" role="alert"><span>{error}</span><button className="text-button" onClick={() => setError('')}>Dismiss</button></p> : null}
      <input ref={fileInput} type="file" accept=".json" className="visually-hidden" aria-label="Open project file" onChange={async (e) => {
        const file = e.target.files?.[0]; e.target.value = ''; if (!file) return
        try {
          if (file.size > 5 * 1024 * 1024) throw new Error('Project file exceeds 5 MB.')
          const imported = parseWorkspace(await file.text())
          if (!window.confirm('Replace the current workspace with this project?')) return
          updateWorkspace(imported, true); setSelectedMatter(''); setMatterName(file.name.replace(/\.will-maker\.json$|\.json$/i, '')); setError(''); mattersDialog.current?.close()
        } catch (err) { setError(err instanceof Error ? err.message : 'Could not open project.') }
      }} />

      {tab === 'draft' ? (
        <main className="desk-layout">
          <nav className="spine" aria-label="Document and sections">
            <div className="menu kind-menu" ref={kindMenu}>
              <button type="button" className="kind-button" aria-expanded={menu === 'kind'} aria-haspopup="menu" onClick={() => setMenu(menu === 'kind' ? '' : 'kind')}>
                <span className="kind-label">{kindInfo.label}</span>
                <span className="kind-detail">{kindDetail}</span>
                <Icon name="chevron" size={14} />
              </button>
              {menu === 'kind' ? (
                <div className="menu-pop" role="menu" aria-label="Document type">
                  {DOCUMENT_KINDS.map((k) => <button key={k.id} role="menuitemradio" aria-checked={k.id === kind} type="button" onClick={() => { updateWorkspace({ ...workspace, documentKind: k.id }); setActiveSection(''); setMenu('') }}><strong>{k.label}</strong><span>{k.detail}</span></button>)}
                </div>
              ) : null}
            </div>
            <div className="spine-tabs" role="group" aria-label="View">
              <button type="button" aria-pressed={!showSummary} onClick={() => setShowSummary(false)}>Questions</button>
              <button type="button" aria-pressed={showSummary} onClick={() => setShowSummary(true)}>Summary</button>
            </div>
            <ol className="sections">
              {draftSections.map(([id, label], i) => {
                const n = issuesBySection.get(id) || 0
                return (
                  <li key={id}>
                    <button type="button" aria-current={!showSummary && currentSection === id ? 'step' : undefined} onClick={() => goSection(id)}>
                      <span className="sec-num">{String(i + 1)}</span>
                      <span className="sec-label">{label}</span>
                      {n ? <span className="sec-open" aria-label={`${n} open`}>{n}</span> : <span className="sec-done" aria-label="No open items"><Icon name="check" size={14} /></span>}
                    </button>
                  </li>
                )
              })}
            </ol>
            <div className="spine-foot">
              <div className="mode" role="group" aria-label="Question style">
                <button type="button" aria-pressed={!guided} onClick={() => setOptions({ ...options, uiMode: 'lawyer' })}>Lawyer</button>
                <button type="button" aria-pressed={guided} onClick={() => setOptions({ ...options, uiMode: 'consumer' })}>Guided</button>
              </div>
              <p className="save-status" role="status">{saveStatus}</p>
            </div>
          </nav>

          <div className="mobile-switch" role="group" aria-label="Pane">
            <button type="button" aria-pressed={mobilePane === 'questions' && !showSummary} onClick={() => { setMobilePane('questions'); setShowSummary(false) }}>Questions</button>
            <button type="button" aria-pressed={mobilePane === 'questions' && showSummary} onClick={() => { setMobilePane('questions'); setShowSummary(true) }}>Summary</button>
            <button type="button" aria-pressed={mobilePane === 'document'} onClick={() => setMobilePane('document')}>Document{issues.length ? <span className="count">{issues.length}</span> : null}</button>
          </div>

          <section className={`questions${guided && !showSummary ? ' is-guided' : ''}`} ref={questionsPane} aria-label={showSummary ? 'Answer summary' : 'Questions'}>
            {showSummary ? summary : (
              <>
                {guided ? <style>{`.questions.is-guided .module:not(#${CSS.escape(currentSection)}){display:none}`}</style> : null}
                <p className="questions-step">Section {sectionIndex + 1} of {draftSections.length}{issuesBySection.get(currentSection) ? <> · <span className="step-open">{issuesBySection.get(currentSection)} open</span></> : null}</p>
                {wizard}
                {guided ? (
                  <div className="guided-nav">
                    <button type="button" className="btn quiet" disabled={sectionIndex <= 0} onClick={() => goSection(draftSections[sectionIndex - 1][0])}><Icon name="back" /> {sectionIndex > 0 ? draftSections[sectionIndex - 1][1] : 'Back'}</button>
                    {sectionIndex < draftSections.length - 1
                      ? <button type="button" className="btn ink" onClick={() => goSection(draftSections[sectionIndex + 1][0])}>{draftSections[sectionIndex + 1][1]} <Icon name="arrow" /></button>
                      : <button type="button" className="btn ink" onClick={openFinalize}>Finalize <Icon name="arrow" /></button>}
                  </div>
                ) : null}
              </>
            )}
          </section>

          <section className="desk" aria-label={`${documentTitle} document`}>
            <div className="desk-inner">
              <div className="sheet">
                <DocumentSheet html={previewHtml} title={`${documentTitle} preview`} docKey={docKey} onSection={onSheetHeading} onAnchors={setAnchors} />
                {marks}
              </div>
              {notes}
            </div>
          </section>

          <div className="mobile-dock">
            <p className="save-status" role="status">{saveStatus}</p>
            <button type="button" className="btn ink" onClick={openFinalize}>Finalize{issues.length ? <span className="count">{issues.length}</span> : null}</button>
          </div>
        </main>
      ) : null}

      {tab === 'detector' ? (
        <main className="page-layout">
          <DetectorPanel documentKind={kind} draft={options} services={services} nda={nda} saas={saas} license={license} oneway={oneway} prenup={prenup} state={review} onStateChange={(next) => updateWorkspace({ ...workspace, review: next })} onEditSection={editSection} />
        </main>
      ) : null}

      {tab === 'signing' ? (
        <main className="sign-layout">
          <header className="sign-head">
            <h1>{agreementMatter ? 'Signing steps' : 'Signing guide'}</h1>
            <p>{agreementMatter ? <>{documentTitle}</> : <>{pack.shortLabel} · <cite>{pack.cites.execution.replace(/-/g, '\u2011')}</cite></>}{issues.length ? <> · <button type="button" className="text-button warn" onClick={openFinalize}>{issues.length} open {issues.length === 1 ? 'item' : 'items'} on the draft</button></> : null}</p>
            <button type="button" className="btn ink" onClick={() => printExport(true)}><Icon name="print" /> {agreementMatter ? 'Print agreement + signing steps' : 'Print will + signing guide'}</button>
          </header>
          <div className="sheet"><DocumentSheet html={guideHtml} title={agreementMatter ? 'Signing steps' : 'Signing guide'} docKey={`guide:${docKey}`} /></div>
        </main>
      ) : null}

      {tab === 'library' ? <main className="page-layout"><ClauseLibrary clauses={library} packId={kind === 'will' ? options.packId : kind} onChange={(next) => updateWorkspace({ ...workspace, library: next })} onInsert={insertClause} /></main> : null}
      <main hidden={tab !== 'lab'} className={tab === 'lab' ? 'page-layout' : undefined}><DraftingLab /></main>
      {tab === 'wiki' ? <main className="page-layout"><LawWikiPanel key={options.packId} packId={options.packId} /></main> : null}
      {tab === 'agent' ? <main className="page-layout"><AgentInstructionsPanel /></main> : null}

      <dialog ref={finalizeDialog} className="sheet-dialog" aria-labelledby="finalize-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
        <div className="dialog-body">
          <header className="dialog-head">
            <h2 id="finalize-title">Finalize {kind === 'will' ? 'will' : documentTitle.toLowerCase()}</h2>
            <button type="button" className="icon-button" aria-label="Close" onClick={() => finalizeDialog.current?.close()}><Icon name="close" /></button>
          </header>
          <p className="dialog-sub"><strong>{matterTitle}</strong> · {kindDetail}</p>
          {issues.length ? (
            <section className="final-issues">
              <h3>{issues.length} open {issues.length === 1 ? 'item' : 'items'}{blocking ? <> · {blocking} blocking</> : null}</h3>
              <p>Exports list open items at the top of the document.</p>
              <ol>
                {issues.map((issue) => {
                  const sid = sectionForIssue(kind, issue.id)
                  return <li key={issue.id} className={`note-${issue.level}`}><span>{issue.message}</span><button type="button" className="note-fix" onClick={() => { finalizeDialog.current?.close(); editSection(sid) }}>{sectionLabel(sid)} <Icon name="arrow" size={13} /></button></li>
                })}
              </ol>
            </section>
          ) : <p className="final-ready"><Icon name="check" /> Every configured answer is in.</p>}
          <div className="export-grid">
            <button type="button" className="export-option primary" onClick={() => { finalizeDialog.current?.close(); printExport(false, false) }}><Icon name="print" size={20} /><strong>Print / PDF</strong><span>The document alone</span></button>
            <button type="button" className="export-option" onClick={() => { finalizeDialog.current?.close(); printExport(true, false) }}><Icon name="guide" size={20} /><strong>Print with {agreementMatter ? 'signing steps' : 'signing guide'}</strong><span>For the signing meeting</span></button>
            <button type="button" className="export-option" disabled={exporting} onClick={() => void wordExport(false)}><Icon name="word" size={20} /><strong>{exporting ? 'Exporting…' : 'Word (.docx)'}</strong><span>Editable copy</span></button>
          </div>
        </div>
      </dialog>

      <dialog ref={mattersDialog} className="sheet-dialog side" aria-labelledby="matters-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
        <div className="dialog-body">
          <header className="dialog-head">
            <h2 id="matters-title">Matters</h2>
            <button type="button" className="icon-button" aria-label="Close" onClick={() => mattersDialog.current?.close()}><Icon name="close" /></button>
          </header>
          <p className="save-status" role="status">{saveStatus}</p>
          <section className="matters-current">
            <label className="field"><span className="field-label">This matter</span><input value={matterName} onChange={(e) => setMatterName(e.target.value)} placeholder={partyLabel || 'Untitled matter'} maxLength={200} /></label>
            <div className="row-actions"><button type="button" className="btn ink" onClick={() => saveNamed()}>Save matter</button><button type="button" className="btn quiet" onClick={() => saveNamed(true)}>Save as template</button></div>
          </section>
          <section>
            <h3 className="dialog-h3">Saved on this browser</h3>
            {matters.length ? (
              <ul className="matter-list">
                {matters.map((m) => (
                  <li key={m.id} aria-current={selectedMatter === m.id ? 'true' : undefined}>
                    <div><strong>{m.name}</strong><span>{new Date(m.updatedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span></div>
                    <button type="button" className="text-button" onClick={() => openNamed(m.id)}>Open</button>
                    <button type="button" className="text-button warn" onClick={() => {
                      if (!window.confirm(`Delete “${m.name}”? The open workspace is kept.`)) return
                      try { deleteMatter(localStorage, m.id); setMatters(listMatters(localStorage)); if (selectedMatter === m.id) setSelectedMatter('') } catch (err) { setError(err instanceof Error ? err.message : 'Delete failed.') }
                    }}>Delete</button>
                  </li>
                ))}
              </ul>
            ) : <p className="muted">Saved matters and templates appear here. Autosave keeps the open workspace either way.</p>}
          </section>
          <section>
            <h3 className="dialog-h3">Files</h3>
            <div className="row-actions">
              <button type="button" className="btn quiet" onClick={backupProject}>Download project</button>
              <button type="button" className="btn quiet" onClick={() => fileInput.current?.click()}>Open project file</button>
              <button type="button" className="btn quiet" onClick={() => { newMatter(); mattersDialog.current?.close() }}>New matter</button>
            </div>
            <button type="button" className="text-button warn" onClick={clearLocalData}>Clear local data</button>
          </section>
        </div>
      </dialog>

      <dialog ref={paletteDialog} className="palette" aria-label="Commands" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
        <div className="palette-input"><Icon name="search" /><input autoFocus value={paletteQuery} placeholder="Jump to a section, export, switch document…" aria-label="Command"
          onChange={(e) => { setPaletteQuery(e.target.value); setPaletteIndex(0) }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setPaletteIndex((i) => Math.min(i + 1, filtered.length - 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setPaletteIndex((i) => Math.max(i - 1, 0)) }
            if (e.key === 'Enter') { e.preventDefault(); runCommand(paletteIndex) }
          }} /></div>
        <ul className="palette-list" role="listbox" aria-label="Matching commands">
          {filtered.map((c, i) => <li key={c.label} role="option" aria-selected={i === paletteIndex}><button type="button" onMouseEnter={() => setPaletteIndex(i)} onClick={() => runCommand(i)}><span>{c.label}</span><small>{c.hint}</small></button></li>)}
          {filtered.length ? null : <li className="palette-empty">No command matches “{paletteQuery}”.</li>}
        </ul>
      </dialog>
    </div>
  )
}
