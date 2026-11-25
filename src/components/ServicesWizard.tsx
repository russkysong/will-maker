import type { ReactNode } from 'react'
import type { ServicesOptions } from '../contracts/schema'
import type { ValidationIssue } from '../engine/validateOptions'
import { servicesIssueSection } from './draftSections'

interface Props {
  services: ServicesOptions
  uiMode: 'lawyer' | 'consumer'
  onChange: (next: ServicesOptions) => void
}

function Field({ label, tip, children }: { label: string; tip?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {tip ? <span className="field-tip">{tip}</span> : null}
      {children}
    </label>
  )
}

export function ServicesWizard({ services, uiMode, onChange }: Props) {
  const guided = uiMode === 'consumer'
  const set = <K extends keyof ServicesOptions>(key: K, value: ServicesOptions[K]) => onChange({ ...services, [key]: value })
  const amount = (key: 'fixedFee' | 'hourlyRate' | 'paymentDays' | 'confidentialityMonths' | 'liabilityCapAmount' | 'terminationNoticeDays', raw: string) => {
    const value = raw === '' ? 0 : Number(raw)
    set(key, Number.isFinite(value) ? value : 0)
  }

  return (
    <div className="wizard">
      <section className="module" id="parties" aria-label="Parties">
        <h2>1. Parties</h2>
        <div className="grid-2">
          <Field label="Provider" tip={guided ? 'The party performing the services.' : undefined}>
            <input value={services.providerName} onChange={(e) => set('providerName', e.target.value)} />
          </Field>
          <Field label="Client" tip={guided ? 'The party receiving the services.' : undefined}>
            <input value={services.clientName} onChange={(e) => set('clientName', e.target.value)} />
          </Field>
          <Field label="Effective date">
            <input type="date" value={services.effectiveDate} onChange={(e) => set('effectiveDate', e.target.value)} />
          </Field>
        </div>
      </section>

      <section className="module" id="services" aria-label="Services">
        <h2>2. Services</h2>
        <Field label="Services description" tip={guided ? 'State the work the provider will perform.' : undefined}>
          <textarea rows={5} value={services.servicesDescription} onChange={(e) => set('servicesDescription', e.target.value)} />
        </Field>
      </section>

      <section className="module" id="fees" aria-label="Fees">
        <h2>3. Fees</h2>
        <div className="grid-2">
          <Field label="Fee" tip={guided ? 'Fixed fee writes one amount. Hourly writes a rate.' : undefined}>
            <select value={services.feeMode} onChange={(e) => set('feeMode', e.target.value as ServicesOptions['feeMode'])}>
              <option value="unset">Not selected</option>
              <option value="fixed">Fixed fee</option>
              <option value="hourly">Hourly rate</option>
            </select>
          </Field>
          {services.feeMode === 'fixed' ? (
            <Field label="Fixed fee amount">
              <input type="number" min={0} value={services.fixedFee || ''} onChange={(e) => amount('fixedFee', e.target.value)} />
            </Field>
          ) : null}
          {services.feeMode === 'hourly' ? (
            <Field label="Hourly rate">
              <input type="number" min={0} value={services.hourlyRate || ''} onChange={(e) => amount('hourlyRate', e.target.value)} />
            </Field>
          ) : null}
          <Field label="Payment days">
            <input type="number" min={0} value={services.paymentDays || ''} onChange={(e) => amount('paymentDays', e.target.value)} />
          </Field>
        </div>
      </section>

      <section className="module" id="term" aria-label="Term">
        <h2>4. Term</h2>
        <div className="grid-2">
          <Field label="Term">
            <select value={services.termMode} onChange={(e) => set('termMode', e.target.value as ServicesOptions['termMode'])}>
              <option value="unset">Not selected</option>
              <option value="dated">Ends on a date</option>
              <option value="until_terminated">Continues until terminated</option>
            </select>
          </Field>
          {services.termMode === 'dated' ? (
            <Field label="End date">
              <input type="date" value={services.endDate} onChange={(e) => set('endDate', e.target.value)} />
            </Field>
          ) : null}
        </div>
      </section>

      <section className="module" id="confidentiality" aria-label="Confidentiality">
        <h2>5. Confidentiality</h2>
        <Field label="Survival months" tip={guided ? 'How long the confidentiality duty lasts after the agreement ends.' : undefined}>
          <input type="number" min={0} value={services.confidentialityMonths || ''} onChange={(e) => amount('confidentialityMonths', e.target.value)} />
        </Field>
      </section>

      <section className="module" id="ip" aria-label="Intellectual property">
        <h2>6. Intellectual property</h2>
        <Field label="Deliverables">
          <select value={services.ipMode} onChange={(e) => set('ipMode', e.target.value as ServicesOptions['ipMode'])}>
            <option value="unset">Not selected</option>
            <option value="client_owns">Client owns the deliverables</option>
            <option value="provider_licenses">Provider owns the deliverables and licenses them</option>
          </select>
        </Field>
      </section>

      <section className="module" id="liability" aria-label="Liability">
        <h2>7. Liability</h2>
        <div className="grid-2">
          <Field label="Cap" tip={guided ? 'The draft states only the cap you select.' : undefined}>
            <select value={services.liabilityMode} onChange={(e) => set('liabilityMode', e.target.value as ServicesOptions['liabilityMode'])}>
              <option value="unset">Not selected</option>
              <option value="fees_paid">Cap at fees paid</option>
              <option value="stated_amount">Cap at a stated amount</option>
            </select>
          </Field>
          {services.liabilityMode === 'stated_amount' ? (
            <Field label="Cap amount">
              <input type="number" min={0} value={services.liabilityCapAmount || ''} onChange={(e) => amount('liabilityCapAmount', e.target.value)} />
            </Field>
          ) : null}
        </div>
      </section>

      <section className="module" id="closing" aria-label="Termination and governing law">
        <h2>8. Closing</h2>
        <div className="grid-2">
          <Field label="Termination notice days">
            <input type="number" min={0} value={services.terminationNoticeDays || ''} onChange={(e) => amount('terminationNoticeDays', e.target.value)} />
          </Field>
          <Field label="Governing law" tip={guided ? 'Type the law that governs. The draft does not choose one.' : undefined}>
            <input value={services.governingLaw} onChange={(e) => set('governingLaw', e.target.value)} />
          </Field>
          <Field label="Courts" tip={guided ? 'Leave blank until the parties name a court. The draft does not choose one.' : undefined}>
            <input value={services.chosenCourts} onChange={(e) => set('chosenCourts', e.target.value)} />
          </Field>
        </div>
        {(services.customClauses).map((clause, index) => (
          <div key={clause.id}>
            <Field label={`Custom article ${index + 1} title`}>
              <input value={clause.title} onChange={(e) => set('customClauses', services.customClauses.map((row) => row.id === clause.id ? { ...row, title: e.target.value } : row))} />
            </Field>
            <Field label={`Custom article ${index + 1} text`}>
              <textarea rows={4} value={clause.text} onChange={(e) => set('customClauses', services.customClauses.map((row) => row.id === clause.id ? { ...row, text: e.target.value } : row))} />
            </Field>
            <button type="button" onClick={() => set('customClauses', services.customClauses.filter((row) => row.id !== clause.id))}>Remove custom article {index + 1}</button>
          </div>
        ))}
      </section>
    </div>
  )
}

export function ServicesSummary({ services, issues, onEdit }: { services: ServicesOptions; issues: ValidationIssue[]; onEdit: (section: string) => void }) {
  const fee = services.feeMode === 'fixed' ? `Fixed ${services.fixedFee || 'amount missing'}` : services.feeMode === 'hourly' ? `Hourly ${services.hourlyRate || 'rate missing'}` : 'Fee not selected'
  const term = services.termMode === 'dated' ? services.endDate || 'End date missing' : services.termMode === 'until_terminated' ? 'Until terminated' : 'Term not selected'
  const ip = services.ipMode === 'client_owns' ? 'Client owns the deliverables' : services.ipMode === 'provider_licenses' ? 'Provider owns and licenses the deliverables' : 'Ownership not selected'
  const liability = services.liabilityMode === 'fees_paid' ? 'Cap at fees paid' : services.liabilityMode === 'stated_amount' ? `Cap at ${services.liabilityCapAmount || 'amount missing'}` : 'Cap not selected'
  const rows: [string, string, string][] = [
    ['parties', 'Parties', `${services.providerName || 'Provider missing'} and ${services.clientName || 'client missing'}${services.effectiveDate ? `; ${services.effectiveDate}` : ''}`],
    ['services', 'Services', services.servicesDescription || 'Description missing'],
    ['fees', 'Fees', `${fee}; payment days ${services.paymentDays || 'missing'}`],
    ['term', 'Term', term],
    ['confidentiality', 'Confidentiality', services.confidentialityMonths > 0 ? `${services.confidentialityMonths} months` : 'Survival period missing'],
    ['ip', 'Intellectual property', ip],
    ['liability', 'Liability', liability],
    ['closing', 'Closing', `${services.terminationNoticeDays || 'Notice missing'} days notice; ${services.governingLaw || 'governing law missing'}; ${services.chosenCourts || 'court not stated'}; ${services.customClauses.length} custom articles`],
  ]
  return <section className="answer-summary"><h2>Answers at a glance</h2>
    <dl>{rows.map(([id, title, value]) => <div key={id}><dt>{title}<button type="button" onClick={() => onEdit(id)}>Edit</button></dt><dd>{value}</dd></div>)}</dl>
    {issues.length ? <><h3>{issues.length} items to complete</h3><ul className="summary-issues">{issues.map((issue) => <li key={issue.id}><button onClick={() => onEdit(servicesIssueSection(issue.id))}>{issue.message}</button></li>)}</ul></> : <p className="save-status">All configured fields are complete.</p>}
  </section>
}
