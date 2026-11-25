import { diffWordsWithSpace } from 'diff'
import { createDefaultLicense, createDefaultSaas, type LicenseOptions, type SaasOptions, runLicenseReview, runSaasReview } from '../contracts/commercial'
import { createDefaultNda, type NdaOptions, runNdaReview } from '../contracts/nda'
import { createDefaultOneWay, type OneWayOptions, runOneWayReview } from '../contracts/oneway'
import { createDefaultPrenup, type PrenupOptions, runPrenupReview } from '../contracts/prenup'
import { createDefaultServices, type ServicesOptions } from '../contracts/schema'
import { runServicesReview } from '../contracts/reviewServices'
import type { DetectorFinding, ReviewState, WillOptions } from '../packs/schema'
import type { DocumentKind } from '../storage/workspace'
import { runDetector } from './runDetector'

export interface ReviewContext {
  documentKind?: DocumentKind
  services?: ServicesOptions
  nda?: NdaOptions
  saas?: SaasOptions
  license?: LicenseOptions
  oneway?: OneWayOptions
  prenup?: PrenupOptions
}

const CONTRACT_COPY: Partial<Record<DocumentKind, { title: string; line: string }>> = {
  services: { title: '# Services review', line: 'Document: services agreement' },
  nda: { title: '# Nondisclosure review', line: 'Document: mutual nondisclosure agreement' },
  saas: { title: '# Cloud service review', line: 'Document: cloud service agreement' },
  license: { title: '# Software license review', line: 'Document: software license' },
  oneway: { title: '# One-way nondisclosure review', line: 'Document: one-way nondisclosure agreement' },
  prenup: { title: '# Premarital agreement review', line: 'Document: premarital agreement' },
}

export function createReviewReport(state: ReviewState, draft?: WillOptions, context: ReviewContext = {}) {
  const documentKind = context.documentKind ?? 'will'
  const services = context.services ?? createDefaultServices()
  const nda = context.nda ?? createDefaultNda()
  const saas = context.saas ?? createDefaultSaas()
  const license = context.license ?? createDefaultLicense()
  const oneway = context.oneway ?? createDefaultOneWay()
  const prenup = context.prenup ?? createDefaultPrenup()
  const mode = { executionType: state.executionType, compareDraft: state.compareDraft }
  const reviewText = (text: string) => documentKind === 'services'
    ? runServicesReview(text, services, mode)
    : documentKind === 'nda'
      ? runNdaReview(text, nda, mode)
      : documentKind === 'saas'
        ? runSaasReview(text, saas, mode)
        : documentKind === 'license'
          ? runLicenseReview(text, license, mode)
          : documentKind === 'oneway'
            ? runOneWayReview(text, oneway, mode)
            : documentKind === 'prenup'
              ? runPrenupReview(text, prenup, mode)
              : runDetector(text, state.packId, draft, mode)
  const findings = reviewText(state.text)
  const baseline = state.baselineText.trim() ? reviewText(state.baselineText) : []
  const previous = new Map(baseline.map(f => [f.id, f]))
  const current = new Set(findings.map(f => f.id))
  const same = (f: DetectorFinding) => {
    const before = previous.get(f.id)
    return before && before.detail === f.detail && before.evidence?.text === f.evidence?.text
  }
  const diff = state.baselineText.trim()
    ? diffWordsWithSpace(state.baselineText, state.text, { timeout: 1000, maxEditLength: 20_000 })
    : undefined
  return {
    formatVersion: 1,
    documentKind,
    source: { name: state.sourceName || 'Pasted text', characters: state.text.length, text: state.text },
    framework: state.packId,
    executionType: state.executionType,
    compareDraft: state.compareDraft,
    findings,
    comparison: state.baselineText.trim() ? {
      baseline: { name: 'Baseline text', characters: state.baselineText.length, text: state.baselineText },
      baselineFindings: baseline,
      changed: findings.filter(f => !same(f)),
      resolved: baseline.filter(f => !current.has(f.id)),
      remaining: findings.filter(f => same(f)),
      diffLimited: !diff,
      diff: diff || [{ value: state.baselineText, removed: true, added: false }, { value: state.text, added: true, removed: false }],
    } : null,
  }
}

export type ReviewReport = ReturnType<typeof createReviewReport>
export const reviewReportJson = (report: ReviewReport) => JSON.stringify(report, null, 2)

const escapeMarkdown = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\\`*_[\]{}()!|#]/g, '\\$&')
function findingMarkdown(f: DetectorFinding) {
  return `- **${escapeMarkdown(f.severity)}: ${escapeMarkdown(f.title)}** (${f.id})\n  ${escapeMarkdown(f.detail)}${f.statuteCite ? `\n  Source: ${escapeMarkdown(f.statuteCite)}` : ''}${f.evidence ? `\n  Excerpt [${f.evidence.start}, ${f.evidence.end}): “${escapeMarkdown(f.evidence.text)}”` : ''}`
}

export function reviewReportMarkdown(report: ReviewReport): string {
  const copy = CONTRACT_COPY[report.documentKind]
  const lines = [
    copy?.title ?? '# Will review',
    '',
    `Source: ${escapeMarkdown(report.source.name)}`,
    copy?.line ?? `Framework: ${report.framework}`,
    ...(copy ? [] : [`Execution type: ${report.executionType}`]),
    `Compared with current draft: ${report.compareDraft ? 'yes' : 'no'}`,
    '',
    '## Findings',
    '',
    ...report.findings.map(findingMarkdown),
  ]
  if (report.comparison) {
    const comparison = report.comparison
    lines.push('', '## Version comparison', '', `Changed / new: ${comparison.changed.length}; resolved: ${comparison.resolved.length}; remaining: ${comparison.remaining.length}.`)
    for (const [label, findings] of [['Changed / new', comparison.changed], ['Resolved', comparison.resolved], ['Remaining', comparison.remaining]] as const) {
      lines.push('', `### ${label}`, '', ...findings.map(findingMarkdown))
    }
    lines.push('', '### Text changes', '', ...(comparison.diffLimited ? ['Large change: full before / after shown.'] : []), ...comparison.diff.map(part => `${part.added ? 'ADDED' : part.removed ? 'REMOVED' : 'UNCHANGED'}: ${escapeMarkdown(part.value)}`))
  }
  return lines.join('\n') + '\n'
}
