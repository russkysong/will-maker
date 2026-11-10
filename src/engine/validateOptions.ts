import type { WillOptions } from '../packs/schema'

/** block / incomplete come from core drafting checks; the rest from pack-driven checks (jurisdiction.ts). */
export type ValidationLevel = 'block' | 'incomplete' | 'warn-strong' | 'warn'

export interface ValidationIssue {
  id: string
  level: ValidationLevel
  message: string
}

/** Shared readiness checks for preview banners and every export path. */
export function validateWillOptions(opts: WillOptions): ValidationIssue[] {
  const issues: ValidationIssue[] = []

  if (opts.packId === 'us-dc' && opts.includeSelfProvingAffidavit) {
    issues.push({ id: 'dc-paper-spa', level: 'block', message: 'Turn off the self-proving affidavit for the D.C. paper packet. D.C. Code § 18-908 applies to electronic wills; paper-will proof follows §§ 20-312 and 20-324.' })
  }

  if (opts.debtsPolicy !== undefined && !['omit', 'residue'].includes(opts.debtsPolicy)) {
    issues.push({ id: 'debts-policy', level: 'block', message: 'Select a supported debt payment instruction.' })
  }
  if (opts.mortgagePolicy !== undefined && !['omit', 'subject_to', 'discharge'].includes(opts.mortgagePolicy)) {
    issues.push({ id: 'mortgage-policy', level: 'block', message: 'Select a supported mortgage and encumbrance instruction.' })
  }
  if (opts.personalPropertyPlan !== undefined && !['omit', 'residue', 'named'].includes(opts.personalPropertyPlan)) {
    issues.push({ id: 'personal-property-plan', level: 'block', message: 'Select a supported tangible personal property plan.' })
  }
  if (opts.personalPropertyPlan === 'named' && !opts.personalPropertyRecipient?.trim()) {
    issues.push({ id: 'personal-property-recipient', level: 'incomplete', message: 'Name the tangible personal property recipient.' })
  }
  for (const clause of opts.customClauses ?? []) {
    if (!clause.title.trim() || !clause.text.trim()) {
      issues.push({ id: `custom-clause-${clause.id}`, level: 'incomplete', message: 'Each custom article needs a title and text; complete or remove the article.' })
    }
  }

  const familyResidue = opts.residueMode === 'spouse_then_children' || opts.residueMode === 'children_equal'
  if (familyResidue && !opts.hasMinorChildren) {
    issues.push({
      id: 'future-minor-beneficiaries',
      level: 'incomplete',
      message: 'Family residue can pass to a future minor child or descendant by representation. No minor inheritance management provisions are generated while the minor-children option is off; resolve that contingency before relying on the draft.',
    })
  }
  if (!opts.alternateResidueName.trim() && !opts.charityFallbackName.trim()) {
    issues.push({
      id: 'ultimate-fallback',
      level: 'incomplete',
      message: 'No final backup residue beneficiary is named. If every residue gift fails, property may pass under intestacy rules; name a backup or document that intended result before relying on the draft.',
    })
  }

  if (!opts.testatorFullName.trim()) {
    issues.push({ id: 'testator', level: 'incomplete', message: 'Testator full legal name is blank.' })
  }
  if (!opts.executorName.trim()) {
    issues.push({ id: 'executor', level: 'incomplete', message: 'Executor is blank.' })
  }
  if (!opts.alternateExecutorName.trim()) {
    issues.push({ id: 'alt-executor', level: 'incomplete', message: 'Alternate executor is blank.' })
  }

  if (opts.hasSpouse && !opts.spouseName.trim()) {
    issues.push({
      id: 'spouse-name',
      level: 'incomplete',
      message: opts.partnerIsLegalSpouse
        ? 'Legal spouse is selected but the spouse name is blank.'
        : 'Partner is selected but the partner name is blank.',
    })
  }

  if (opts.hasMinorChildren) {
    if (!opts.guardianOfPersonName.trim()) {
      issues.push({
        id: 'guardian',
        level: 'incomplete',
        message: 'Minor children flagged but guardian of the person is blank.',
      })
    }
    if (opts.propertyPath === 'trust') {
      issues.push({
        id: 'trust-underspecified',
        level: 'block',
        message:
          'Minor property path “trust” is not a supported trust workflow — trust provisions must be completed before treating this as ready.',
      })
    } else if (opts.propertyPath === 'none') {
      issues.push({
        id: 'property-path-none',
        level: 'incomplete',
        message:
          'Minor children flagged but no property path is selected — custody nomination alone does not manage inherited funds.',
      })
    }
    if (opts.propertyPath !== 'none' && !opts.propertyFiduciaryName.trim()) {
      issues.push({
        id: 'property-fiduciary',
        level: 'incomplete',
        message: 'Property path selected but trustee/custodian/conservator name is blank.',
      })
    }
  }

  for (const g of opts.specificGifts) {
    const d = g.description.trim()
    const b = g.beneficiary.trim()
    if ((d && !b) || (!d && b)) {
      issues.push({
        id: `gift-${g.id}`,
        level: 'incomplete',
        message: `Specific gift is incomplete (description: “${d || '…'}”, beneficiary: “${b || '…'}”).`,
      })
    }
  }

  if (opts.residueMode === 'named_percent') {
    const rows = opts.residueNamed.filter((r) => r.name.trim() || r.percent !== 0)
    if (!rows.length) {
      issues.push({
        id: 'residue-empty',
        level: 'block',
        message: 'Named-percentage residue selected but no takers are listed.',
      })
    } else {
      let sum = 0
      for (const r of rows) {
        if (!r.name.trim()) {
          issues.push({
            id: 'residue-name',
            level: 'incomplete',
            message: 'A named residue row is missing a name.',
          })
        }
        if (!Number.isFinite(r.percent) || r.percent <= 0) {
          issues.push({
            id: 'residue-pct',
            level: 'block',
            message: `Residue percent for “${r.name || '…'}” must be a finite number greater than 0.`,
          })
        } else {
          sum += r.percent
        }
      }
      if (Number.isFinite(sum) && Math.abs(sum - 100) > 0.01) {
        issues.push({
          id: 'residue-total',
          level: 'block',
          message: `Named residue percentages total ${sum}%, not 100%.`,
        })
      }
    }
  }

  if (opts.residueMode === 'charity' && !opts.residueCharityName.trim()) {
    issues.push({ id: 'charity', level: 'incomplete', message: 'Charity residue selected but charity name is blank.' })
  }

  if (opts.residueMode === 'spouse_then_children' && !opts.hasSpouse && !opts.children.length) {
    issues.push({
      id: 'residue-family',
      level: 'incomplete',
      message: 'Spouse-then-children residue selected but no spouse/partner or children are named.',
    })
  }

  if (opts.residueMode === 'children_equal' && !opts.children.length && !opts.includeAfterBornLanguage) {
    issues.push({
      id: 'residue-children',
      level: 'incomplete',
      message:
        'Children-equal residue selected but no children are named and after-born language is off — residue takers are unresolved.',
    })
  }

  if (opts.includeNoContest && opts.noContestNominalGift) {
    if (!opts.noContestNominalRecipient.trim()) {
      issues.push({
        id: 'nominal-recipient',
        level: 'block',
        message:
          'Nominal no-contest gift is enabled but no named recipient is set — unidentified class gifts are suspended.',
      })
    }
    if (!Number.isFinite(opts.nominalGiftAmount) || opts.nominalGiftAmount <= 0) {
      issues.push({
        id: 'nominal-amount',
        level: 'block',
        message: 'Nominal gift amount must be a finite number greater than 0.',
      })
    }
  }

  if (!Number.isFinite(opts.simultaneousDeathDays) || opts.simultaneousDeathDays < 0) {
    issues.push({
      id: 'survivorship',
      level: 'block',
      message: 'Survivorship days must be a finite number ≥ 0.',
    })
  }

  return issues
}

export function hasBlockingIssues(issues: ValidationIssue[]): boolean {
  return issues.some((i) => i.level === 'block')
}

/** Unresolved = must be resolved before relying on the draft (warnings are listed separately). */
export function isUnresolved(i: ValidationIssue): boolean {
  return i.level === 'block' || i.level === 'incomplete'
}
