import type { DetectorFinding } from '../packs/schema'
import { confidentialitySentence, liabilitySentence, servicesPositionCues } from './renderServices'
import type { ServicesOptions } from './schema'
import { departureFindings, servicesDepartures } from './standardTerms'

function push(
  out: DetectorFinding[],
  id: string,
  severity: DetectorFinding['severity'],
  title: string,
  detail: string,
  section?: string,
  evidence?: DetectorFinding['evidence'],
) {
  out.push({ id, severity, title, detail, section, ...(evidence ? { evidence } : {}) })
}

function locate(text: string, pattern: RegExp): DetectorFinding['evidence'] | undefined {
  const match = text.match(pattern)
  if (!match || match.index === undefined) return undefined
  return { start: match.index, end: match.index + match[0].length, text: match[0] }
}

/**
 * Deterministic services checklist. Observations only; it does not edit the text
 * or supply a missing cap, forum, or governing law.
 */
export function runServicesReview(
  text: string,
  draft: ServicesOptions,
  mode: { compareDraft?: boolean } = {},
): DetectorFinding[] {
  if (!text.trim()) {
    return [{
      id: 'empty',
      severity: 'clarify',
      title: 'No text provided',
      detail: 'Paste the agreement to run the checklist.',
    }]
  }

  const findings: DetectorFinding[] = []
  push(findings, 'signer-authority', 'verify', 'Signer authority unverified',
    'Confirm each signer can bind the named party. Extracted text does not show signing authority.', 'parties')
  push(findings, 'master-agreement', 'verify', 'Check for a controlling master agreement',
    'Check whether a master agreement, order form, or earlier contract controls these services.', 'parties')

  const providerHit = locate(text, /\bprovider\b/i)
  const clientHit = locate(text, /\bclient\b/i)
  if (!providerHit || !clientHit) {
    push(findings, 'parties-missing', 'add', 'Provider and client are not both identified',
      'Identify the provider and the client. This checklist looks for both roles in the text.',
      'parties', providerHit || clientHit)
  }
  if (!/\b(will perform|shall perform|shall provide|following services|scope of work)\b/i.test(text)) {
    push(findings, 'services-missing', 'add', 'No services description detected',
      'Describe the services the provider will perform.', 'services')
  }
  if (!/\b(fixed fee|per hour|hourly rate|receiving an invoice)\b/i.test(text)) {
    push(findings, 'fees-missing', 'add', 'No fee terms detected',
      'State the fee and when it is paid.', 'fees')
  }
  if (!/\b(effective date|continues until|ends on|expiration)\b/i.test(text)) {
    push(findings, 'term-missing', 'add', 'No term detected',
      'State when the agreement ends, or that it continues until a party terminates it.', 'term')
  }
  if (!/\b(confidential|non-public information|nondisclosure)\b/i.test(text)) {
    push(findings, 'confidentiality-missing', 'add', 'No confidentiality duty detected',
      'State the confidentiality duty and how long it survives.', 'confidentiality')
  }
  if (!/\b(intellectual property|deliverables|work product)\b/i.test(text)) {
    push(findings, 'ip-missing', 'add', 'No deliverable-ownership terms detected',
      'State who owns the deliverables.', 'ip')
  }
  if (!/\bliabilit/i.test(text)) {
    push(findings, 'liability-missing', 'add', 'No liability cap detected',
      'State the liability cap. The checklist does not supply one.', 'liability')
  }
  if (!/\bterminate this agreement\b/i.test(text)) {
    push(findings, 'termination-missing', 'add', 'No termination terms detected',
      'State how a party terminates the agreement.', 'closing')
  }
  if (!/\b(governing law|governed by the law|laws of)\b/i.test(text)) {
    push(findings, 'governing-law-missing', 'add', 'No governing law detected',
      'Name the governing law. The checklist does not supply one.', 'closing')
  }

  const signatureHits = [...text.matchAll(/\b(?:signature|signed)\b|_{5,}|\/s\//gi)]
  if (signatureHits.length < 2) {
    const hit = signatureHits[0]
    push(findings, 'signatures-missing', 'add', 'Two signature lines were not detected',
      'Add a signature and date line for the provider and for the client.', 'closing',
      hit ? { start: hit.index, end: hit.index + hit[0].length, text: hit[0] } : undefined)
  }

  findings.push(...departureFindings(text, servicesDepartures({
    confidentiality: confidentialitySentence(draft),
    liability: liabilitySentence(draft),
    liabilityMode: draft.liabilityMode,
  })))

  if (mode.compareDraft) {
    for (const cue of servicesPositionCues(draft)) {
      if (!text.toLowerCase().includes(cue.text.toLowerCase())) {
        push(findings, cue.id, 'update', cue.title, cue.detail, cue.section)
      }
    }
  }

  const order: DetectorFinding['severity'][] = ['verify', 'update', 'clarify', 'add', 'soften']
  findings.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity))
  return findings
}
