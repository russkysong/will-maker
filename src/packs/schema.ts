/** Shared option schema used by wizard, renderer, and detector. */

export type PackId = 'us-va' | 'us-dc' | 'us-upc-core'

export type PropertyPath = 'trust' | 'utma' | 'conservator' | 'none'

export type ResidueMode = 'spouse_then_children' | 'children_equal' | 'named_percent' | 'charity'

export interface PersonRef {
  name: string
  relationship?: string
}

export interface SpecificGift {
  id: string
  description: string
  beneficiary: string
}

export interface WillOptions {
  packId: PackId
  /** Lawyer vs consumer skin — same options underneath. */
  uiMode: 'lawyer' | 'consumer'

  // Matter
  testatorFullName: string
  testatorCounty: string
  testatorCity: string
  domicileState: string
  revokePriorWills: boolean

  // Family
  /** Whether a spouse or partner is named in the draft (not by itself a marriage assertion). */
  hasSpouse: boolean
  /** When hasSpouse: true only if the named person is a legal spouse. */
  partnerIsLegalSpouse: boolean
  spouseName: string
  children: PersonRef[]
  includeAfterBornLanguage: boolean
  defineChildrenIncludeAdopted: boolean

  // Fiduciaries
  executorName: string
  alternateExecutorName: string
  waiveBond: boolean
  hasMinorChildren: boolean
  guardianOfPersonName: string
  alternateGuardianName: string
  propertyPath: PropertyPath
  propertyFiduciaryName: string

  // Gifts
  specificGifts: SpecificGift[]
  includeDigitalAssetsNote: boolean
  /** Explicit opt-in; absent in older matters means no express content-disclosure consent. */
  consentToDigitalContentDisclosure?: boolean
  includePetCare: boolean
  petCareText: string
  residueMode: ResidueMode
  residueNamed: { name: string; percent: number }[]
  residueCharityName: string

  // Contingency
  simultaneousDeathDays: number
  alternateResidueName: string
  charityFallbackName: string

  // Contest / hygiene
  includeNoContest: boolean
  noContestNominalGift: boolean
  /** Required when noContestNominalGift — unidentified class gifts are not generated. */
  noContestNominalRecipient: string
  nominalGiftAmount: number
  expressOmissionReasons: string
  includeRadicalDepartureRecital: boolean

  // Closing
  witnessCount: 2 | 3
  interestedWitnessWarning: boolean
  includeSelfProvingAffidavit: boolean
  executionDate: string

  debtsPolicy?: 'omit' | 'residue'
  mortgagePolicy?: 'omit' | 'subject_to' | 'discharge'
  personalPropertyPlan?: 'omit' | 'residue' | 'named'
  personalPropertyRecipient?: string
  funeralWishes?: string
  includeAdministrationPowers?: boolean
  customClauses?: { id: string; title: string; text: string }[]
  nonProbateAssets?: { id: string; description: string; beneficiary: string; notes: string }[]
}

export type ExecutionType = 'typed' | 'holographic' | 'unsure'

export interface ReviewState {
  text: string
  packId: PackId
  executionType: ExecutionType
  baselineText: string
  hasRun: boolean
  compareDraft: boolean
  sourceName: string
}

export interface LibraryClause {
  id: string
  title: string
  text: string
  source: string
  version: string
  packId: PackId | 'general' | 'services' | 'nda' | 'saas' | 'license' | 'oneway' | 'prenup'
  updatedAt: string
}

/** Checklist observation labels — not a validity verdict. */
export type FindingSeverity =
  | 'verify'
  | 'update'
  | 'clarify'
  | 'add'
  | 'soften'

export interface DetectorFinding {
  id: string
  severity: FindingSeverity
  title: string
  detail: string
  statuteCite?: string
  evidence?: { start: number; end: number; text: string }
  section?: string
}

export interface JurisdictionPack {
  id: PackId
  label: string
  shortLabel: string
  witnessFloor: 2
  recommendsSpa: boolean
  attestationRequiredByStatute: boolean
  cites: {
    execution: string
    selfProving: string
  }
  /** Consumer-facing one-liners keyed by option module. */
  explanations: Record<string, string>
  signingGuideSteps: string[]
}
