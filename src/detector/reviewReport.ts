import { diffWordsWithSpace } from 'diff'
import type { DetectorFinding, ReviewState, WillOptions } from '../packs/schema'
import { runDetector } from './runDetector'

export function createReviewReport(state: ReviewState, draft?: WillOptions) {
  const mode = { executionType: state.executionType, compareDraft: state.compareDraft }
  const findings = runDetector(state.text, state.packId, draft, mode)
  const baseline = state.baselineText.trim() ? runDetector(state.baselineText, state.packId, draft, mode) : []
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
  const lines = ['# Will review', '', `Source: ${escapeMarkdown(report.source.name)}`, `Framework: ${report.framework}`, `Execution type: ${report.executionType}`, `Compared with wizard draft: ${report.compareDraft ? 'yes' : 'no'}`, '', '## Findings', '', ...report.findings.map(findingMarkdown)]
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
