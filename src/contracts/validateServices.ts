import type { ValidationIssue } from '../engine/validateOptions'
import type { ServicesOptions } from './schema'

/** Missing-input checks for the services draft. Does not supply a cap, forum, or governing law. */
export function validateServicesOptions(opts: ServicesOptions): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const add = (id: string, message: string) => issues.push({ id, level: 'incomplete', message })

  if (!opts.providerName.trim()) add('provider', 'Provider name is blank.')
  if (!opts.clientName.trim()) add('client', 'Client name is blank.')
  if (!opts.effectiveDate.trim()) add('effective-date', 'Effective date is blank.')
  if (!opts.servicesDescription.trim()) add('services', 'Services description is blank.')

  if (opts.feeMode === 'unset') add('fee-mode', 'Select a fixed fee or an hourly rate.')
  else if (opts.feeMode === 'fixed' && !(opts.fixedFee > 0)) add('fee-amount', 'Fixed fee amount is blank.')
  else if (opts.feeMode === 'hourly' && !(opts.hourlyRate > 0)) add('fee-amount', 'Hourly rate is blank.')
  if (opts.feeMode !== 'unset' && !(opts.paymentDays > 0)) add('payment-days', 'Payment period is blank.')

  if (opts.termMode === 'unset') add('term-mode', 'Select a dated end or continuation until termination.')
  else if (opts.termMode === 'dated' && !opts.endDate.trim()) add('end-date', 'End date is blank.')

  if (!(opts.confidentialityMonths > 0)) add('confidentiality', 'Confidentiality survival period is blank.')
  if (opts.ipMode === 'unset') add('ip-mode', 'Select who owns the deliverables.')
  if (opts.liabilityMode === 'unset') add('liability-mode', 'Select a liability cap.')
  else if (opts.liabilityMode === 'stated_amount' && !(opts.liabilityCapAmount > 0)) add('liability-amount', 'Liability cap amount is blank.')
  if (!(opts.terminationNoticeDays > 0)) add('termination', 'Termination notice period is blank.')
  if (!opts.governingLaw.trim()) add('governing-law', 'Governing law is blank.')

  for (const clause of opts.customClauses) {
    if (!clause.title.trim() || !clause.text.trim()) {
      add(`custom-clause-${clause.id}`, 'Each custom article needs a title and text; complete or remove the article.')
    }
  }
  return issues
}
