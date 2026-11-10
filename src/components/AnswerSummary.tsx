import type { WillOptions } from '../packs/schema'
import type { ValidationIssue } from '../engine/validateOptions'
import { getPack } from '../packs'

import { issueSection } from './draftSections'

export function AnswerSummary({ options, issues, onEdit }: { options: WillOptions; issues: ValidationIssue[]; onEdit: (section: string) => void }) {
  const rows: [string, string, string][] = [
    ['matter', 'Matter', `${options.testatorFullName || 'Name not entered'} · ${getPack(options.packId).shortLabel} · ${options.domicileState || 'Domicile not entered'}`],
    ['family', 'Family', [options.hasSpouse ? options.spouseName || 'Spouse/partner name missing' : 'No spouse/partner named', ...options.children.map((c) => c.name)].join('; ')],
    ['fiduciaries', 'Executor & guardians', [options.executorName || 'Executor missing', options.alternateExecutorName ? `Alternate: ${options.alternateExecutorName}` : 'Alternate missing', options.hasMinorChildren ? `Guardian: ${options.guardianOfPersonName || 'missing'}; property: ${options.propertyPath}` : 'No current minor children selected'].join('; ')],
    ['gifts', 'Gifts & residue', `${options.specificGifts.length} specific gifts; ${options.residueMode.replaceAll('_', ' ')}${options.residueNamed.length ? ': ' + options.residueNamed.map((r) => `${r.name} ${r.percent}%`).join(', ') : ''}${options.residueCharityName ? ': ' + options.residueCharityName : ''}`],
    ['contingency', 'Contingencies', `${options.simultaneousDeathDays} days survivorship; backup: ${options.alternateResidueName || options.charityFallbackName || 'not selected'}`],
    ['contest', 'Contest & omissions', `${options.includeNoContest ? 'No-contest included' : 'No-contest off'}${options.expressOmissionReasons ? '; ' + options.expressOmissionReasons : ''}`],
    ['closing', 'Signing', `${options.witnessCount} witnesses; affidavit ${options.includeSelfProvingAffidavit ? 'included' : 'off'}${options.executionDate ? '; ' + options.executionDate : ''}`],
    ['planning', 'Additional provisions', [`Debts: ${options.debtsPolicy || 'omit'}`, `Mortgages: ${options.mortgagePolicy || 'omit'}`, `Personal property: ${options.personalPropertyPlan || 'omit'}`, options.funeralWishes ? 'Funeral wishes included' : '', options.includeAdministrationPowers ? 'Administration powers included' : '', `${options.customClauses?.length || 0} custom clauses`].filter(Boolean).join('; ')],
  ]
  return <section className="answer-summary"><h2>Answers at a glance</h2>
    <dl>{rows.map(([id, title, value]) => <div key={id}><dt>{title}<button type="button" onClick={() => onEdit(id)}>Edit</button></dt><dd>{value}</dd></div>)}</dl>
    <h3>Assets outside the will</h3>
    {options.nonProbateAssets?.length ? <ul>{options.nonProbateAssets.map((a) => <li key={a.id}><strong>{a.description || 'Description missing'}</strong> — {a.beneficiary || 'Beneficiary not recorded'}{a.notes ? `; ${a.notes}` : ''}</li>)}</ul> : <p className="muted">No beneficiary-designated or jointly held assets recorded.</p>}
    {issues.length ? <><h3>{issues.length} items to complete</h3><ul className="summary-issues">{issues.map((issue) => <li key={issue.id}><button onClick={() => onEdit(issueSection(issue.id))}>{issue.message}</button></li>)}</ul></> : <p className="save-status">All configured fields are complete.</p>}
  </section>
}
