import type { ReactNode } from 'react'
import type { LicenseOptions, SaasOptions } from '../contracts/commercial'
import type { OneWayOptions } from '../contracts/oneway'
import type { ServicesClause } from '../contracts/schema'
import type { ValidationIssue } from '../engine/validateOptions'
import { commercialIssueSection, oneWayIssueSection } from './draftSections'

function Field({ label, tip, children }: { label: string; tip?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {tip ? <span className="field-tip">{tip}</span> : null}
      {children}
    </label>
  )
}

function money(raw: string): number {
  const value = raw === '' ? 0 : Number(raw)
  return Number.isFinite(value) ? value : 0
}

function CommercialFields({
  value,
  guided,
  subjectLabel,
  subject,
  onSubject,
  onChange,
}: {
  value: SaasOptions | LicenseOptions
  guided: boolean
  subjectLabel: string
  subject: string
  onSubject: (next: string) => void
  onChange: (next: SaasOptions | LicenseOptions) => void
}) {
  const set = <K extends keyof SaasOptions & keyof LicenseOptions>(key: K, next: (SaasOptions & LicenseOptions)[K]) => onChange({ ...value, [key]: next })
  return (
    <div className="wizard">
      <section className="module" id="parties" aria-label="Parties">
        <h2>1. Parties</h2>
        <div className="grid-2">
          <Field label="Provider"><input value={value.providerName} onChange={(e) => set('providerName', e.target.value)} /></Field>
          <Field label="Customer"><input value={value.customerName} onChange={(e) => set('customerName', e.target.value)} /></Field>
          <Field label="Effective date"><input type="date" value={value.effectiveDate} onChange={(e) => set('effectiveDate', e.target.value)} /></Field>
        </div>
      </section>
      <section className="module" id="subject" aria-label={subjectLabel}>
        <h2>2. {subjectLabel}</h2>
        <Field label={subjectLabel} tip={guided ? 'Describe what is being provided. Leave a user cap blank.' : undefined}>
          <textarea rows={4} value={subject} onChange={(e) => onSubject(e.target.value)} />
        </Field>
        {'useLimits' in value ? (
          <Field label="Use limits" tip={guided ? 'Leave blank until the parties state a limit.' : undefined}>
            <textarea rows={3} value={value.useLimits} onChange={(e) => onChange({ ...value, useLimits: e.target.value })} />
          </Field>
        ) : null}
      </section>
      <section className="module" id="fees" aria-label="Fees">
        <h2>3. Fees</h2>
        <div className="grid-2">
          <Field label="Fee">
            <select value={value.feeMode} onChange={(e) => set('feeMode', e.target.value as SaasOptions['feeMode'])}>
              <option value="unset">Not selected</option>
              <option value="fixed">Fixed fee</option>
              <option value="recurring">Recurring fee</option>
            </select>
          </Field>
          {value.feeMode === 'fixed' ? <Field label="Fixed fee"><input inputMode="decimal" value={value.fixedFee || ''} onChange={(e) => set('fixedFee', money(e.target.value))} /></Field> : null}
          {value.feeMode === 'recurring' ? <Field label="Recurring fee"><input inputMode="decimal" value={value.recurringFee || ''} onChange={(e) => set('recurringFee', money(e.target.value))} /></Field> : null}
          <Field label="Payment days"><input inputMode="numeric" value={value.paymentDays || ''} onChange={(e) => set('paymentDays', money(e.target.value))} /></Field>
        </div>
      </section>
      <section className="module" id="term" aria-label="Term">
        <h2>4. Term</h2>
        <div className="grid-2">
          <Field label="Term" tip={guided ? 'The draft ends on the date you enter. It does not add a renewal.' : undefined}>
            <select value={value.termMode} onChange={(e) => set('termMode', e.target.value as SaasOptions['termMode'])}>
              <option value="unset">Not selected</option>
              <option value="months">Number of months</option>
              <option value="dated">Ends on a date</option>
            </select>
          </Field>
          {value.termMode === 'months' ? <Field label="Months"><input inputMode="numeric" value={value.termMonths || ''} onChange={(e) => set('termMonths', money(e.target.value))} /></Field> : null}
          {value.termMode === 'dated' ? <Field label="End date"><input type="date" value={value.endDate} onChange={(e) => set('endDate', e.target.value)} /></Field> : null}
        </div>
      </section>
      <section className="module" id="liability" aria-label="Liability">
        <h2>5. Liability</h2>
        <div className="grid-2">
          <Field label="Cap">
            <select value={value.liabilityMode} onChange={(e) => set('liabilityMode', e.target.value as SaasOptions['liabilityMode'])}>
              <option value="unset">Not selected</option>
              <option value="fees_paid">Cap at fees paid</option>
              <option value="stated_amount">Cap at a stated amount</option>
            </select>
          </Field>
          {value.liabilityMode === 'stated_amount' ? <Field label="Cap amount"><input inputMode="decimal" value={value.liabilityCapAmount || ''} onChange={(e) => set('liabilityCapAmount', money(e.target.value))} /></Field> : null}
        </div>
      </section>
      <section className="module" id="closing" aria-label="Closing">
        <h2>6. Closing</h2>
        <div className="grid-2">
          <Field label="Governing law" tip={guided ? 'Type the law that governs. The draft does not choose one.' : undefined}>
            <input value={value.governingLaw} onChange={(e) => set('governingLaw', e.target.value)} />
          </Field>
          <Field label="Courts" tip={guided ? 'Leave blank until the parties name a court.' : undefined}>
            <input value={value.chosenCourts} onChange={(e) => set('chosenCourts', e.target.value)} />
          </Field>
        </div>
        {value.customClauses.map((clause, index) => (
          <div key={clause.id}>
            <Field label={`Custom article ${index + 1} title`}>
              <input value={clause.title} onChange={(e) => set('customClauses', value.customClauses.map((row) => row.id === clause.id ? { ...row, title: e.target.value } : row))} />
            </Field>
            <Field label={`Custom article ${index + 1} text`}>
              <textarea rows={4} value={clause.text} onChange={(e) => set('customClauses', value.customClauses.map((row) => row.id === clause.id ? { ...row, text: e.target.value } : row))} />
            </Field>
            <button type="button" onClick={() => set('customClauses', value.customClauses.filter((row) => row.id !== clause.id))}>Remove custom article {index + 1}</button>
          </div>
        ))}
        <button type="button" onClick={() => set('customClauses', [...value.customClauses, { id: crypto.randomUUID(), title: '', text: '' } satisfies ServicesClause])}>Add custom article</button>
      </section>
    </div>
  )
}

export function SaasWizard({ saas, uiMode, onChange }: { saas: SaasOptions; uiMode: 'lawyer' | 'consumer'; onChange: (next: SaasOptions) => void }) {
  return <CommercialFields value={saas} guided={uiMode === 'consumer'} subjectLabel="Hosted service" subject={saas.serviceDescription} onSubject={(next) => onChange({ ...saas, serviceDescription: next })} onChange={(next) => onChange(next as SaasOptions)} />
}

export function LicenseWizard({ license, uiMode, onChange }: { license: LicenseOptions; uiMode: 'lawyer' | 'consumer'; onChange: (next: LicenseOptions) => void }) {
  return <CommercialFields value={license} guided={uiMode === 'consumer'} subjectLabel="Software" subject={license.softwareDescription} onSubject={(next) => onChange({ ...license, softwareDescription: next })} onChange={(next) => onChange(next as LicenseOptions)} />
}

function feeLabel(value: SaasOptions | LicenseOptions): string {
  if (value.feeMode === 'fixed') return `Fixed ${value.fixedFee || 'amount missing'}`
  if (value.feeMode === 'recurring') return `Recurring ${value.recurringFee || 'amount missing'}`
  return 'Fee not selected'
}

function termLabel(value: SaasOptions | LicenseOptions): string {
  if (value.termMode === 'months') return value.termMonths > 0 ? `${value.termMonths} months` : 'Months missing'
  if (value.termMode === 'dated') return value.endDate || 'End date missing'
  return 'Term not selected'
}

function Summary({ title, rows, issues, onEdit }: { title: string; rows: [string, string, string][]; issues: ValidationIssue[]; onEdit: (section: string) => void }) {
  return <section className="answer-summary"><h2>{title}</h2>
    <dl>{rows.map(([id, label, value]) => <div key={id}><dt>{label}<button type="button" onClick={() => onEdit(id)}>Edit</button></dt><dd>{value}</dd></div>)}</dl>
    {issues.length ? <><h3>{issues.length} items to complete</h3><ul className="summary-issues">{issues.map((issue) => <li key={issue.id}><button onClick={() => onEdit(commercialIssueSection(issue.id))}>{issue.message}</button></li>)}</ul></> : <p className="save-status">All configured fields are complete.</p>}
  </section>
}

export function SaasSummary({ saas, issues, onEdit }: { saas: SaasOptions; issues: ValidationIssue[]; onEdit: (section: string) => void }) {
  const liability = saas.liabilityMode === 'fees_paid' ? 'Cap at fees paid' : saas.liabilityMode === 'stated_amount' ? `Cap at ${saas.liabilityCapAmount || 'amount missing'}` : 'Cap not selected'
  return <Summary title="Answers at a glance" onEdit={onEdit} issues={issues} rows={[
    ['parties', 'Parties', `${saas.providerName || 'Provider missing'} and ${saas.customerName || 'customer missing'}`],
    ['subject', 'Service', saas.serviceDescription || 'Description missing'],
    ['fees', 'Fees', feeLabel(saas)],
    ['term', 'Term', termLabel(saas)],
    ['liability', 'Liability', liability],
    ['closing', 'Closing', `${saas.governingLaw || 'governing law missing'}; ${saas.chosenCourts || 'court not stated'}`],
  ]} />
}

export function LicenseSummary({ license, issues, onEdit }: { license: LicenseOptions; issues: ValidationIssue[]; onEdit: (section: string) => void }) {
  const liability = license.liabilityMode === 'fees_paid' ? 'Cap at fees paid' : license.liabilityMode === 'stated_amount' ? `Cap at ${license.liabilityCapAmount || 'amount missing'}` : 'Cap not selected'
  return <Summary title="Answers at a glance" onEdit={onEdit} issues={issues} rows={[
    ['parties', 'Parties', `${license.providerName || 'Provider missing'} and ${license.customerName || 'customer missing'}`],
    ['subject', 'Software', license.softwareDescription || 'Description missing'],
    ['fees', 'Fees', feeLabel(license)],
    ['term', 'Term', termLabel(license)],
    ['liability', 'Liability', liability],
    ['closing', 'Closing', `${license.governingLaw || 'governing law missing'}; ${license.useLimits || 'use limits not stated'}; ${license.chosenCourts || 'court not stated'}`],
  ]} />
}

export function OneWayWizard({ oneway, uiMode, onChange }: { oneway: OneWayOptions; uiMode: 'lawyer' | 'consumer'; onChange: (next: OneWayOptions) => void }) {
  const guided = uiMode === 'consumer'
  const set = <K extends keyof OneWayOptions>(key: K, value: OneWayOptions[K]) => onChange({ ...oneway, [key]: value })
  const months = (key: 'termMonths' | 'confidentialityMonths', raw: string) => {
    const value = raw === '' ? 0 : Number(raw)
    set(key, Number.isFinite(value) ? value : 0)
  }
  return (
    <div className="wizard">
      <section className="module" id="parties" aria-label="Parties">
        <h2>1. Parties</h2>
        <div className="grid-2">
          <Field label="Discloser"><input value={oneway.discloserName} onChange={(e) => set('discloserName', e.target.value)} /></Field>
          <Field label="Recipient"><input value={oneway.recipientName} onChange={(e) => set('recipientName', e.target.value)} /></Field>
          <Field label="Effective date"><input type="date" value={oneway.effectiveDate} onChange={(e) => set('effectiveDate', e.target.value)} /></Field>
        </div>
      </section>
      <section className="module" id="purpose" aria-label="Purpose">
        <h2>2. Purpose</h2>
        <Field label="Purpose" tip={guided ? 'Why the discloser is sharing information.' : undefined}>
          <textarea rows={4} value={oneway.purpose} onChange={(e) => set('purpose', e.target.value)} />
        </Field>
      </section>
      <section className="module" id="term" aria-label="Term">
        <h2>3. Term</h2>
        <div className="grid-2">
          <Field label="Disclosure months"><input inputMode="numeric" value={oneway.termMonths || ''} onChange={(e) => months('termMonths', e.target.value)} /></Field>
          <Field label="Survival months"><input inputMode="numeric" value={oneway.confidentialityMonths || ''} onChange={(e) => months('confidentialityMonths', e.target.value)} /></Field>
        </div>
      </section>
      <section className="module" id="closing" aria-label="Closing">
        <h2>4. Closing</h2>
        <div className="grid-2">
          <Field label="Governing law" tip={guided ? 'Type the law that governs. The draft does not choose one.' : undefined}>
            <input value={oneway.governingLaw} onChange={(e) => set('governingLaw', e.target.value)} />
          </Field>
          <Field label="Courts" tip={guided ? 'Leave blank until the parties name a court.' : undefined}>
            <input value={oneway.chosenCourts} onChange={(e) => set('chosenCourts', e.target.value)} />
          </Field>
        </div>
      </section>
    </div>
  )
}

export function OneWaySummary({ oneway, issues, onEdit }: { oneway: OneWayOptions; issues: ValidationIssue[]; onEdit: (section: string) => void }) {
  return <section className="answer-summary"><h2>Answers at a glance</h2>
    <dl>{([
      ['parties', 'Parties', `${oneway.discloserName || 'Discloser missing'} and ${oneway.recipientName || 'recipient missing'}`],
      ['purpose', 'Purpose', oneway.purpose || 'Purpose missing'],
      ['term', 'Term', `${oneway.termMonths || 'disclosure missing'} / ${oneway.confidentialityMonths || 'survival missing'} months`],
      ['closing', 'Closing', `${oneway.governingLaw || 'governing law missing'}; ${oneway.chosenCourts || 'court not stated'}`],
    ] as [string, string, string][]).map(([id, label, value]) => <div key={id}><dt>{label}<button type="button" onClick={() => onEdit(id)}>Edit</button></dt><dd>{value}</dd></div>)}</dl>
    {issues.length ? <><h3>{issues.length} items to complete</h3><ul className="summary-issues">{issues.map((issue) => <li key={issue.id}><button onClick={() => onEdit(oneWayIssueSection(issue.id))}>{issue.message}</button></li>)}</ul></> : <p className="save-status">All configured fields are complete.</p>}
  </section>
}
