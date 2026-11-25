import type { ReactNode } from 'react'
import type { NdaOptions } from '../contracts/nda'
import type { ValidationIssue } from '../engine/validateOptions'
import { ndaIssueSection } from './draftSections'

function Field({ label, tip, children }: { label: string; tip?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {tip ? <span className="field-tip">{tip}</span> : null}
      {children}
    </label>
  )
}

export function NdaWizard({ nda, uiMode, onChange }: { nda: NdaOptions; uiMode: 'lawyer' | 'consumer'; onChange: (next: NdaOptions) => void }) {
  const guided = uiMode === 'consumer'
  const set = <K extends keyof NdaOptions>(key: K, value: NdaOptions[K]) => onChange({ ...nda, [key]: value })
  const months = (key: 'termMonths' | 'confidentialityMonths', raw: string) => {
    const value = raw === '' ? 0 : Number(raw)
    set(key, Number.isFinite(value) ? value : 0)
  }
  return (
    <div className="wizard">
      <section className="module" id="parties" aria-label="Parties">
        <h2>1. Parties</h2>
        <div className="grid-2">
          <Field label="First party"><input value={nda.partyAName} onChange={(e) => set('partyAName', e.target.value)} /></Field>
          <Field label="Second party"><input value={nda.partyBName} onChange={(e) => set('partyBName', e.target.value)} /></Field>
          <Field label="Effective date"><input type="date" value={nda.effectiveDate} onChange={(e) => set('effectiveDate', e.target.value)} /></Field>
        </div>
      </section>
      <section className="module" id="purpose" aria-label="Purpose">
        <h2>2. Purpose</h2>
        <Field label="Purpose" tip={guided ? 'Why the parties are sharing information.' : undefined}>
          <textarea rows={4} value={nda.purpose} onChange={(e) => set('purpose', e.target.value)} />
        </Field>
      </section>
      <section className="module" id="term" aria-label="Term">
        <h2>3. Term</h2>
        <div className="grid-2">
          <Field label="Disclosure term in months" tip={guided ? 'How long the parties may share information.' : undefined}>
            <input type="number" min={0} value={nda.termMonths || ''} onChange={(e) => months('termMonths', e.target.value)} />
          </Field>
          <Field label="Survival months" tip={guided ? 'How long the duty lasts after the term ends.' : undefined}>
            <input type="number" min={0} value={nda.confidentialityMonths || ''} onChange={(e) => months('confidentialityMonths', e.target.value)} />
          </Field>
        </div>
      </section>
      <section className="module" id="closing" aria-label="Governing law">
        <h2>4. Closing</h2>
        <div className="grid-2">
          <Field label="Governing law" tip={guided ? 'Type the law that governs. The draft does not choose one.' : undefined}>
            <input value={nda.governingLaw} onChange={(e) => set('governingLaw', e.target.value)} />
          </Field>
          <Field label="Courts" tip={guided ? 'Leave blank until the parties name a court.' : undefined}>
            <input value={nda.chosenCourts} onChange={(e) => set('chosenCourts', e.target.value)} />
          </Field>
        </div>
      </section>
    </div>
  )
}

export function NdaSummary({ nda, issues, onEdit }: { nda: NdaOptions; issues: ValidationIssue[]; onEdit: (section: string) => void }) {
  const rows: [string, string, string][] = [
    ['parties', 'Parties', `${nda.partyAName || 'First party missing'} and ${nda.partyBName || 'second party missing'}${nda.effectiveDate ? `; ${nda.effectiveDate}` : ''}`],
    ['purpose', 'Purpose', nda.purpose || 'Purpose missing'],
    ['term', 'Term', `${nda.termMonths || 'Disclosure term missing'} months; survival ${nda.confidentialityMonths || 'missing'} months`],
    ['closing', 'Closing', `${nda.governingLaw || 'governing law missing'}; ${nda.chosenCourts || 'court not stated'}`],
  ]
  return <section className="answer-summary"><h2>Answers at a glance</h2>
    <dl>{rows.map(([id, title, value]) => <div key={id}><dt>{title}<button type="button" onClick={() => onEdit(id)}>Edit</button></dt><dd>{value}</dd></div>)}</dl>
    {issues.length ? <><h3>{issues.length} items to complete</h3><ul className="summary-issues">{issues.map((issue) => <li key={issue.id}><button onClick={() => onEdit(ndaIssueSection(issue.id))}>{issue.message}</button></li>)}</ul></> : <p className="save-status">All configured fields are complete.</p>}
  </section>
}
