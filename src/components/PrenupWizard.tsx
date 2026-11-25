import type { ReactNode } from 'react'
import type { PrenupOptions } from '../contracts/prenup'
import type { ServicesClause } from '../contracts/schema'
import type { ValidationIssue } from '../engine/validateOptions'
import { prenupIssueSection } from './draftSections'

function Field({ label, tip, children }: { label: string; tip?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {tip ? <span className="field-tip">{tip}</span> : null}
      {children}
    </label>
  )
}

export function PrenupWizard({ prenup, uiMode, onChange }: { prenup: PrenupOptions; uiMode: 'lawyer' | 'consumer'; onChange: (next: PrenupOptions) => void }) {
  const guided = uiMode === 'consumer'
  const set = <K extends keyof PrenupOptions>(key: K, value: PrenupOptions[K]) => onChange({ ...prenup, [key]: value })
  return (
    <div className="wizard">
      <section className="module" id="parties" aria-label="Parties">
        <h2>1. Parties</h2>
        <div className="grid-2">
          <Field label="First party"><input value={prenup.partyAName} onChange={(e) => set('partyAName', e.target.value)} /></Field>
          <Field label="Second party"><input value={prenup.partyBName} onChange={(e) => set('partyBName', e.target.value)} /></Field>
        </div>
      </section>
      <section className="module" id="property" aria-label="Property">
        <h2>2. Property</h2>
        <Field label="Property during the marriage" tip={guided ? 'Title-based ownership is marked. The usual agreement treats other property acquired during the marriage as marital property.' : undefined}>
          <select value={prenup.propertyMode} onChange={(e) => set('propertyMode', e.target.value as PrenupOptions['propertyMode'])}>
            <option value="unset">Not selected</option>
            <option value="marital">Premarital property, gifts, and inheritances stay separate</option>
            <option value="titled">Property follows title, or who paid if there is no title</option>
          </select>
        </Field>
      </section>
      <section className="module" id="support" aria-label="Spousal support">
        <h2>3. Spousal support</h2>
        <Field label="Spousal support" tip={guided ? 'A waiver keeps the public-assistance limit in the draft. The draft does not state an amount.' : undefined}>
          <select value={prenup.supportMode} onChange={(e) => set('supportMode', e.target.value as PrenupOptions['supportMode'])}>
            <option value="unset">Not selected</option>
            <option value="preserve">Leave support to the law at separation</option>
            <option value="waive">Waive support</option>
          </select>
        </Field>
      </section>
      <section className="module" id="death" aria-label="Rights at death">
        <h2>4. Rights at death</h2>
        <Field label="Rights at death" tip={guided ? 'A waiver does not change a beneficiary designation on an account or policy.' : undefined}>
          <select value={prenup.deathRightsMode} onChange={(e) => set('deathRightsMode', e.target.value as PrenupOptions['deathRightsMode'])}>
            <option value="unset">Not selected</option>
            <option value="preserve">Keep rights at death</option>
            <option value="waive">Waive rights at death</option>
          </select>
        </Field>
      </section>
      <section className="module" id="disclosure" aria-label="Disclosure">
        <h2>5. Disclosure</h2>
        <Field label="Disclosure" tip={guided ? 'Leave a schedule blank until that party lists it. A waiver of further disclosure is marked.' : undefined}>
          <select value={prenup.disclosureMode} onChange={(e) => set('disclosureMode', e.target.value as PrenupOptions['disclosureMode'])}>
            <option value="unset">Not selected</option>
            <option value="schedules">Attach schedules of assets and debts</option>
            <option value="waive">Waive further disclosure</option>
          </select>
        </Field>
        {prenup.disclosureMode === 'schedules' ? (
          <div className="grid-2">
            <Field label="First party assets"><textarea rows={4} value={prenup.partyAAssets} onChange={(e) => set('partyAAssets', e.target.value)} /></Field>
            <Field label="First party debts"><textarea rows={4} value={prenup.partyADebts} onChange={(e) => set('partyADebts', e.target.value)} /></Field>
            <Field label="Second party assets"><textarea rows={4} value={prenup.partyBAssets} onChange={(e) => set('partyBAssets', e.target.value)} /></Field>
            <Field label="Second party debts"><textarea rows={4} value={prenup.partyBDebts} onChange={(e) => set('partyBDebts', e.target.value)} /></Field>
          </div>
        ) : null}
      </section>
      <section className="module" id="closing" aria-label="Closing">
        <h2>6. Closing</h2>
        <div className="grid-2">
          <Field label="Governing law" tip={guided ? 'Type the law that governs. The draft does not choose one.' : undefined}>
            <input value={prenup.governingLaw} onChange={(e) => set('governingLaw', e.target.value)} />
          </Field>
          <Field label="Courts" tip={guided ? 'Leave blank until the parties name a court.' : undefined}>
            <input value={prenup.chosenCourts} onChange={(e) => set('chosenCourts', e.target.value)} />
          </Field>
        </div>
        {prenup.customClauses.map((clause, index) => (
          <div key={clause.id}>
            <Field label={`Custom article ${index + 1} title`}>
              <input value={clause.title} onChange={(e) => set('customClauses', prenup.customClauses.map((row) => row.id === clause.id ? { ...row, title: e.target.value } : row))} />
            </Field>
            <Field label={`Custom article ${index + 1} text`}>
              <textarea rows={4} value={clause.text} onChange={(e) => set('customClauses', prenup.customClauses.map((row) => row.id === clause.id ? { ...row, text: e.target.value } : row))} />
            </Field>
            <button type="button" onClick={() => set('customClauses', prenup.customClauses.filter((row) => row.id !== clause.id))}>Remove custom article {index + 1}</button>
          </div>
        ))}
        <button type="button" onClick={() => set('customClauses', [...prenup.customClauses, { id: crypto.randomUUID(), title: '', text: '' } satisfies ServicesClause])}>Add custom article</button>
      </section>
    </div>
  )
}

export function PrenupSummary({ prenup, issues, onEdit }: { prenup: PrenupOptions; issues: ValidationIssue[]; onEdit: (section: string) => void }) {
  const property = prenup.propertyMode === 'marital' ? 'Separate property stays separate' : prenup.propertyMode === 'titled' ? 'Follows title' : 'Property not selected'
  const support = prenup.supportMode === 'preserve' ? 'Left to the law at separation' : prenup.supportMode === 'waive' ? 'Waived' : 'Support not selected'
  const death = prenup.deathRightsMode === 'preserve' ? 'Kept' : prenup.deathRightsMode === 'waive' ? 'Waived' : 'Rights at death not selected'
  const disclosure = prenup.disclosureMode === 'schedules' ? 'Schedules' : prenup.disclosureMode === 'waive' ? 'Further disclosure waived' : 'Disclosure not selected'
  return (
    <section className="answer-summary">
      <h2>Answers at a glance</h2>
      <dl>{([
        ['parties', 'Parties', `${prenup.partyAName || 'First party missing'} and ${prenup.partyBName || 'second party missing'}`],
        ['property', 'Property', property],
        ['support', 'Support', support],
        ['death', 'Death', death],
        ['disclosure', 'Disclosure', disclosure],
        ['closing', 'Closing', `${prenup.governingLaw || 'governing law missing'}; ${prenup.chosenCourts || 'court not stated'}`],
      ] as [string, string, string][]).map(([id, label, value]) => <div key={id}><dt>{label}<button type="button" onClick={() => onEdit(id)}>Edit</button></dt><dd>{value}</dd></div>)}</dl>
      {issues.length ? <><h3>{issues.length} items to complete</h3><ul className="summary-issues">{issues.map((issue) => <li key={issue.id}><button onClick={() => onEdit(prenupIssueSection(issue.id))}>{issue.message}</button></li>)}</ul></> : <p className="save-status">All configured fields are complete.</p>}
    </section>
  )
}
