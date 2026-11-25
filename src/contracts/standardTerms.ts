import type { DetectorFinding } from '../packs/schema'
import type { LiabilityMode } from './schema'

/** Preview and print rules for a sentence that takes a different position from the usual standard terms. */
export const DEPARTURE_CSS = '.departs{background:#fff4cc;box-shadow:inset 3px 0 0 #b45309;padding:.45rem .7rem}.departs-label{display:block;font-family:system-ui,sans-serif;font-size:.72rem;font-weight:700;letter-spacing:.01em;color:#9a3412;margin-bottom:.2rem}.departs-note{font-family:system-ui,sans-serif;font-size:.82rem;color:#7c2d12;margin:.35rem 0 1rem}'

export interface StandardDeparture {
  id: string
  section: string
  title: string
  /** What the usual standard does, in this app's words. */
  usual: string
  /** Exact sentence in the draft. The review marks this span. */
  text: string
}

export const PERFORMANCE_SENTENCE = 'Provider will perform the services in a professional manner. If Provider does not, Client will give Provider notice with enough detail to understand the problem. Provider will perform the affected services again. If Provider cannot, Client may end the affected work and Provider will refund amounts Client paid for that work. Those steps are Client\'s only remedy for that failure.'

export const INDEMNITY_SENTENCE = 'Each party will defend the other against a third-party claim that materials it supplied, or deliverables it created, infringe a copyright, trademark, or trade secret, and will pay damages awarded on that claim or a settlement it agrees to. The defended party must give prompt notice and leave control of the defense to the defending party. This duty does not cover a claim caused by the other party\'s materials or by changes the other party made.'

export const AUTHORITY_SENTENCE = 'Each party represents that it has authority to sign this Agreement and that it will follow the law that applies to its performance.'

export const DISCLAIMER_SENTENCE = 'Except for the duties stated in this Agreement, each party disclaims implied warranties, including merchantability and fitness for a particular purpose, to the extent the law allows.'

export const DAMAGES_SENTENCE = 'Neither party is liable for lost profits or for consequential, special, indirect, or incidental damages arising out of this Agreement, even if it was told those damages were possible.'

export const RETURN_SENTENCE = 'When this Agreement ends, the receiving party will stop using the other party\'s non-public information and, on written request, return or destroy it, except for copies kept in ordinary backups or as the law requires. The duty continues to cover those copies.'

export const SUBCONTRACT_SENTENCE = 'Provider may use another person to perform the services only with Client\'s prior permission, except that Provider may use its own affiliates. Provider remains responsible for that person\'s work and for paying that person.'

export const ASSIGNMENT_SENTENCE = 'Neither party may assign this Agreement without the other party\'s prior written consent, except that a party may assign it with notice when it sells all or substantially all of the business this Agreement covers. Any other assignment is void.'

export const ENTIRE_SENTENCE = 'This Agreement is the whole agreement about its subject and replaces earlier discussions about that subject. A change must be in writing and signed by both parties. If a court holds one part unenforceable, the rest remains in effect.'

export const NOTICES_SENTENCE = 'Notices under this Agreement must be in writing and are effective when the other party receives them.'

export const SURVIVAL_SENTENCE = 'Confidentiality, return of information, intellectual property, liability, damages, performance, the warranty disclaimer, indemnity, assignment, and this survival sentence continue after this Agreement ends.'

export const NDA_RETURN_SENTENCE = 'When this agreement ends, or sooner if the other party asks in writing, each party will stop using the other\'s non-public information and return or destroy it, except for copies kept in ordinary backups or as the law requires. The duty continues to cover those copies.'

export const NDA_LICENSE_SENTENCE = 'Disclosure of non-public information does not grant a license to it. The party that disclosed it keeps its rights.'

export const NDA_AS_IS_SENTENCE = 'Non-public information is provided as-is, without a warranty of title, merchantability, or fitness for a particular purpose.'

export const NDA_INJUNCTION_SENTENCE = 'A breach of this agreement may cause harm that money does not fix. The party whose information was disclosed may ask a court for an injunction as well as any other remedy.'

export const NDA_ASSIGNMENT_SENTENCE = 'Neither party may assign this agreement without the other party\'s prior written consent, except in connection with a merger or a sale of all or substantially all of its assets. Any other assignment is void.'

export const NDA_ENTIRE_SENTENCE = 'This agreement is the whole agreement about its subject. A change must be in writing and signed by both parties. Notices must be in writing. Neither party has to disclose information or proceed with a transaction.'

const PERFORMANCE_USUAL = 'The usual performance warranty gives the client a set number of days to report the problem and the provider the same number of days to perform the work again. One widely used form uses 45 days. Another uses 30. This draft requires notice and reperformance and does not state a number of days.'

const INDEMNITY_USUAL = 'The usual indemnity defends the claims named for that purpose on the cover page, and that list can be widened. This draft defends only an intellectual-property claim in the words written here.'

const CONFIDENTIALITY_USUAL = 'The usual exclusions also cover information the receiving party rightfully received from someone else, and a disclosure compelled by law comes with a duty to give notice when the law allows notice. This draft stops at public information, information already known, and information independently developed.'

const FEES_CAP_USUAL = 'The usual cap, when no amount is written on the cover page, is the fees paid or payable during the 12 months before the claim. This draft caps liability at all fees Client has paid under the agreement.'

const STATED_CAP_USUAL = 'The usual silent cap is the fees paid or payable during the 12 months before the claim. This draft uses a stated dollar amount instead.'

const NDA_CONFIDENTIALITY_USUAL = 'The usual exceptions also cover information the receiving party rightfully received from someone else. A disclosure compelled by law is a separate duty to give notice when the law allows it, not only an exclusion. This draft treats a legally required disclosure as an exclusion and does not require that notice.'

export function servicesDepartures(input: {
  confidentiality: string | null
  liability: string | null
  liabilityMode: LiabilityMode
}): StandardDeparture[] {
  const departures: StandardDeparture[] = []
  if (input.confidentiality) {
    departures.push({
      id: 'services-confidentiality-usual',
      section: 'confidentiality',
      title: 'Confidentiality exclusions differ from the usual standard',
      usual: CONFIDENTIALITY_USUAL,
      text: input.confidentiality,
    })
  }
  if (input.liability && input.liabilityMode === 'fees_paid') {
    departures.push({
      id: 'services-liability-usual',
      section: 'liability',
      title: 'Liability cap differs from the usual standard',
      usual: FEES_CAP_USUAL,
      text: input.liability,
    })
  }
  if (input.liability && input.liabilityMode === 'stated_amount') {
    departures.push({
      id: 'services-liability-usual',
      section: 'liability',
      title: 'Liability cap differs from the usual standard',
      usual: STATED_CAP_USUAL,
      text: input.liability,
    })
  }
  departures.push({
    id: 'services-performance-usual',
    section: 'closing',
    title: 'Performance remedy differs from the usual standard',
    usual: PERFORMANCE_USUAL,
    text: PERFORMANCE_SENTENCE,
  })
  departures.push({
    id: 'services-indemnity-usual',
    section: 'closing',
    title: 'Indemnity scope differs from the usual standard',
    usual: INDEMNITY_USUAL,
    text: INDEMNITY_SENTENCE,
  })
  return departures
}

export const COMMERCIAL_CONFIDENTIALITY = 'Each party will use the other party\'s non-public information only to perform this Agreement and will not disclose it except to people who need it for that purpose and are bound to keep it confidential. It does not cover information that is or becomes public through no fault of the receiving party, that the receiving party already knew without a duty to keep it confidential, or that the receiving party independently developed.'

const TERM_USUAL = 'The usual order form renews for a further period unless a party gives notice. This draft ends when the stated period ends and does not renew itself.'

const CUSTOMER_FEES_CAP_USUAL = 'The usual cap, when no amount is written on the cover page, is the fees paid or payable during the 12 months before the claim. This draft caps liability at all fees Customer has paid under the agreement.'

export function commercialDepartures(prefix: 'saas' | 'license', input: {
  liability: string | null
  liabilityMode: LiabilityMode
  term: string | null
}): StandardDeparture[] {
  const departures: StandardDeparture[] = [{
    id: `${prefix}-confidentiality-usual`,
    section: 'confidentiality',
    title: 'Confidentiality exclusions differ from the usual standard',
    usual: CONFIDENTIALITY_USUAL,
    text: COMMERCIAL_CONFIDENTIALITY,
  }]
  if (input.liability && input.liabilityMode === 'fees_paid') {
    departures.push({
      id: `${prefix}-liability-usual`,
      section: 'liability',
      title: 'Liability cap differs from the usual standard',
      usual: CUSTOMER_FEES_CAP_USUAL,
      text: input.liability,
    })
  }
  if (input.liability && input.liabilityMode === 'stated_amount') {
    departures.push({
      id: `${prefix}-liability-usual`,
      section: 'liability',
      title: 'Liability cap differs from the usual standard',
      usual: STATED_CAP_USUAL,
      text: input.liability,
    })
  }
  if (input.term) {
    departures.push({
      id: `${prefix}-term-usual`,
      section: 'term',
      title: 'Term does not renew',
      usual: TERM_USUAL,
      text: input.term,
    })
  }
  departures.push({
    id: `${prefix}-indemnity-usual`,
    section: 'closing',
    title: 'Indemnity scope differs from the usual standard',
    usual: INDEMNITY_USUAL,
    text: INDEMNITY_SENTENCE,
  })
  return departures
}

export function ndaDepartures(confidentiality: string | null): StandardDeparture[] {
  if (!confidentiality) return []
  return [{
    id: 'nda-confidentiality-usual',
    section: 'term',
    title: 'Confidentiality exclusions differ from the usual standard',
    usual: NDA_CONFIDENTIALITY_USUAL,
    text: confidentiality,
  }]
}

export function onewayDepartures(confidentiality: string | null): StandardDeparture[] {
  if (!confidentiality) return []
  return [{
    id: 'oneway-confidentiality-usual',
    section: 'term',
    title: 'Confidentiality exclusions differ from the usual standard',
    usual: NDA_CONFIDENTIALITY_USUAL,
    text: confidentiality,
  }]
}

export function departureFindings(text: string, departures: StandardDeparture[]): DetectorFinding[] {
  const findings: DetectorFinding[] = []
  for (const departure of departures) {
    const start = text.indexOf(departure.text)
    if (start < 0) continue
    findings.push({
      id: departure.id,
      severity: 'update',
      title: departure.title,
      detail: departure.usual,
      section: departure.section,
      evidence: { start, end: start + departure.text.length, text: departure.text },
    })
  }
  return findings
}
