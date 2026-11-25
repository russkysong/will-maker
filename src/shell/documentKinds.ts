import type { DocumentKind } from '../storage/workspace'
import { DRAFT_SECTIONS, LICENSE_SECTIONS, NDA_SECTIONS, PRENUP_SECTIONS, SAAS_SECTIONS, SERVICES_SECTIONS, commercialIssueSection, issueSection, ndaIssueSection, oneWayIssueSection, prenupIssueSection, servicesIssueSection } from '../components/draftSections'

export interface DocumentKindInfo { id: DocumentKind; label: string; detail: string }

export const DOCUMENT_KINDS: DocumentKindInfo[] = [
  { id: 'will', label: 'Will', detail: 'Virginia, D.C. or general UPC-model will' },
  { id: 'services', label: 'Services agreement', detail: 'Short professional services agreement' },
  { id: 'nda', label: 'Mutual NDA', detail: 'Two-way nondisclosure agreement' },
  { id: 'saas', label: 'Cloud service agreement', detail: 'Hosted service, fees, term, liability cap' },
  { id: 'license', label: 'Software license', detail: 'Software the customer receives' },
  { id: 'oneway', label: 'One-way NDA', detail: 'Discloser to recipient, one direction' },
  { id: 'prenup', label: 'Premarital agreement', detail: 'Property, support, rights at death' },
]

export type Section = readonly [string, string]

export function sectionsFor(kind: DocumentKind): readonly Section[] {
  switch (kind) {
    case 'prenup': return PRENUP_SECTIONS
    case 'oneway': case 'nda': return NDA_SECTIONS
    case 'license': return LICENSE_SECTIONS
    case 'saas': return SAAS_SECTIONS
    case 'services': return SERVICES_SECTIONS
    default: return DRAFT_SECTIONS
  }
}

export function sectionForIssue(kind: DocumentKind, id: string): string {
  switch (kind) {
    case 'prenup': return prenupIssueSection(id)
    case 'oneway': return oneWayIssueSection(id)
    case 'nda': return ndaIssueSection(id)
    case 'saas': case 'license': return commercialIssueSection(id)
    case 'services': return servicesIssueSection(id)
    default: return issueSection(id)
  }
}

const WILL_HEADING_RULES: [RegExp, string][] = [
  [/famil|child|spouse|issue/, 'family'],
  [/executor|personal representative|fiduciar|guardian|trust|custodian|administration|power/, 'fiduciaries'],
  [/gift|residu|bequest|devise|charit|property|digital/, 'gifts'],
  [/surviv|lapse|backup|fallback|simultaneous/, 'contingency'],
  [/contest|omission|disinherit/, 'contest'],
  [/sign|attest|witness|affidavit|testimon|execution/, 'closing'],
  [/debt|mortgage|funeral|tax|expense|custom|additional/, 'planning'],
]

/** Best-effort map from a heading in the rendered document to the question section that writes it. */
export function sectionForHeading(kind: DocumentKind, heading: string): string | null {
  const text = heading.toLowerCase()
  const sections = sectionsFor(kind)
  for (const [id, label] of sections) if (text.includes(label.toLowerCase())) return id
  if (kind === 'will') for (const [rule, id] of WILL_HEADING_RULES) if (rule.test(text)) return id
  if (/sign|execut|witness|governing|notice|general|miscellan/.test(text)) return 'closing'
  return null
}

const ISSUE_ANCHORS: [RegExp, RegExp][] = [
  [/residue|fallback|charity|future-minor|survivorship/, /residu/],
  [/alt-executor|^executor/, /executor|personal representative/],
  [/guardian|property-fiduciary|property-path|trust/, /guardian|custodian|trust/],
  [/gift-|personal-property/, /gift|tangible|personal property/],
  [/debt|mortgage/, /debt|mortgage/],
]

/** A heading pattern that names the clause an issue concerns more precisely than its question section. */
export function issueAnchor(id: string): RegExp | null {
  for (const [rule, heading] of ISSUE_ANCHORS) if (rule.test(id)) return heading
  return null
}
