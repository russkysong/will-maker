/** Shared option schema used by wizard, renderer, and detector. */

/** 50 states + DC. The registry in ./index.ts holds exactly one StatePack per code. */
export const STATE_CODES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS',
  'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC',
  'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
] as const

export type StateCode = (typeof STATE_CODES)[number]

/** Pack id = `us-` + lowercase state code (e.g. `us-va`, `us-dc`). */
export type PackId = `us-${Lowercase<StateCode>}`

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

/** How the testator intends to execute. The engine always renders a typed (attested) instrument. */
export type ExecutionForm = 'attested' | 'holographic'

export interface WillOptions {
  /** Governing (domicile) state pack. */
  packId: PackId
  /** Lawyer vs consumer skin — same options underneath. */
  uiMode: 'lawyer' | 'consumer'

  // Matter
  testatorFullName: string
  testatorCounty: string
  testatorCity: string
  domicileState: string
  revokePriorWills: boolean
  /** Route-to-lawyer triggers (core, every state). Optional so older matters stay loadable. */
  ownsRealEstateInOtherStates?: boolean
  ownsPropertyAbroad?: boolean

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
  /** Must be ≥ the pack's execution witness count (or the core default when the pack has none yet). */
  witnessCount: number
  interestedWitnessWarning: boolean
  includeSelfProvingAffidavit: boolean
  executionDate: string

  // Holographic path (optional; absent = attested typed will)
  executionForm?: ExecutionForm
  /** State where the handwritten will is/was written and signed. Empty = same as domicile pack. */
  holographicSignedIn?: StateCode | ''
  /** NY/MD military or mariner conditions are met (see pack.holographic.militaryConditions). */
  holographicMilitaryConditionsMet?: boolean
  /** Handwritten instrument carries a date. */
  holographicDated?: boolean
  /** Any typed or pre-printed dispositive text on the handwritten instrument. */
  holographicHasTypedText?: boolean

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
  packId: PackId | 'general'
  updatedAt: string
}

/** Checklist observation labels. */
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

/* ------------------------------------------------------------------------------------------------
 * State pack schema (documented in docs/STATE-PACK-SCHEMA.md — keep the two in sync).
 * `null` always means "not yet researched / not loaded" — never "no requirement".
 * ---------------------------------------------------------------------------------------------- */

export interface SourceCite {
  /** Citation text exactly as researched, e.g. "Va. Code § 64.2-403". */
  cite: string
  url?: string
  /** Where this datum came from (repo file, research memo, statute site). */
  source?: string
  /**
   * true = confirmed on the official (primary) code text, not a secondary summary (Head 2026-10-08,
   * batch 5: UT, ND and DC e-will cites). Absent = not marked either way.
   */
  primary?: boolean
}

/**
 * `witness-affidavit` (added 2026-10-08, batch 2): only the attesting witnesses swear an affidavit
 * before an officer; there is no testator acknowledgment (WA RCW 11.20.020(2), TN §32-2-110, NY SCPA 1406).
 */
export type SelfProvingAffidavitType = 'none' | 'one-step' | 'two-step' | 'witness-affidavit'

export type HolographicStatus = 'valid' | 'limited-military' | 'not-valid'

export type HandwritingExtent = 'material-portions' | 'entirely' | 'signature-only' | 'not-applicable'

export type HolographicTypedTextRule =
  | 'invalidates'
  | 'surplusage-tolerated'
  | 'tolerated-if-material-portions-handwritten'
  | 'not-applicable'

export type HolographicDateRule =
  | 'required'
  | 'required-flexible'
  | 'expected-with-cures'
  | 'not-required-undated-risk'
  | 'not-required'
  | 'not-applicable'

export type HolographicSignatureRule = 'at-end' | 'anywhere' | 'handwritten-signature' | 'not-applicable'

/** How this state treats a holographic will that was valid where/when it was made. */
export type OutOfStateRecognitionRule =
  | 'broad-place-or-domicile'
  | 'place-of-execution-only'
  | 'domicile-only'
  | 'nonresident-testators-only'
  | 'signed-outside-state-only'
  | 'already-probated-only'
  | 'own-law-required'
  | 'excluded'
  | 'unverified'

export type AmendmentRiskGroup =
  | 'A-material-portions-codicil'
  | 'B-standalone-holographic-codicil'
  | 'C-harmless-error'
  | 'D-signature-only'

/** Shape of one generated row from Researchy's holographic CSV (see scripts/import-holographic.mjs). */
export interface HolographicSource {
  code: StateCode
  name: string
  status: HolographicStatus
  statusRaw: string
  handwritingExtent: HandwritingExtent
  typedText: HolographicTypedTextRule
  dateRule: HolographicDateRule
  signatureRule: HolographicSignatureRule
  outOfStateRule: OutOfStateRecognitionRule
  amendmentRiskGroups: AmendmentRiskGroup[]
  militaryConditions: string | null
  possibleMilitaryPrivilege: string | null
  executionWitnesses: { count: number; cite: string } | null
  text: {
    whatCountsAsHandwritten: string
    date: string
    signature: string
    probateProof: string
    outOfStateRecognition: string
    changes2020to2026: string
    verification: string
  }
  cites: string[]
  links: string[]
  linkType: string
  /** Repo-side corrections over the verbatim CSV row (scripts/import-holographic.mjs REPO_CORRECTIONS). */
  corrections?: string[]
  /** Full cite of the harmless-error statute (HARMLESS_ERROR_CITE); else null. */
  harmlessErrorCite: string | null
  harmlessErrorScope: HarmlessErrorScope | null
  harmlessErrorAppliesFrom: string | null
}

/**
 * Reach of a state's harmless-error statute on the handwritten path:
 * - 'document-or-addition': UPC §2-503 wording ("a document or writing added upon a document"); amendment group C.
 * - 'witnessing-only': saves a will the testator signed that was not properly witnessed (CA Prob. Code §6110(c)(2)).
 * - 'hearing-witnessed-signature': narrower rule after a probate court hearing — clear and convincing evidence that
 *   the decedent prepared and signed the document as a will in the conscious presence of two witnesses (OH R.C. 2107.24).
 * - 'electronic-wills-only': applies only to electronic wills, not paper wills (DC D.C. Code §18-906).
 */
export type HarmlessErrorScope = 'document-or-addition' | 'witnessing-only' | 'hearing-witnessed-signature' | 'electronic-wills-only'

export interface HolographicRules {
  status: HolographicStatus
  handwritingExtent: HandwritingExtent
  typedText: HolographicTypedTextRule
  dateRule: HolographicDateRule
  signatureRule: HolographicSignatureRule
  /** Plain text: what must be proved at probate (from research). */
  probateProof: string
  outOfStateRecognition: { rule: OutOfStateRecognitionRule; text: string }
  /** NY/MD: conditions under which a limited holographic will is valid. */
  militaryConditions: string | null
  /** RI/VT: unverified military privilege note (still treated as not-valid). */
  possibleMilitaryPrivilege: string | null
  /** Where handwritten additions to a typed will may operate as amendments. */
  amendmentRiskGroups: AmendmentRiskGroup[]
  /** Harmless-error statute cite (e.g. "Va. Code §64.2-404"); null when none is in the research. */
  harmlessErrorCite: string | null
  /** What the harmless-error statute reaches; non-null exactly when harmlessErrorCite is. */
  harmlessErrorScope: HarmlessErrorScope | null
  /** First execution date the statute covers (YYYY-MM-DD; MN 2020-03-13); null = no date limit recorded. */
  harmlessErrorAppliesFrom: string | null
  /** Research text kept verbatim for display. */
  notes: { whatCountsAsHandwritten: string; date: string; signature: string; changes2020to2026: string; verification: string }
  cites: SourceCite[]
}

/**
 * `enacted-not-yet-effective` (added 2026-10-08, batch 5): an e-will statute is enacted but its
 * effective date is in the future (NY EPTL Part 6, eff. 2027-12-12). Requires electronicWills.effectiveDate.
 * E-wills are still not usable for this state until that date.
 */
export type ElectronicWillStatus = 'recognized' | 'not-recognized' | 'enacted-not-yet-effective' | 'unknown'
export type RemoteWitnessingStatus = 'allowed' | 'allowed-with-conditions' | 'not-allowed' | 'unknown'
export type MaritalPropertyRegime = 'community' | 'elective-community' | 'separate'
export type ScopeNoteTrigger = 'multi-state-real-estate' | 'property-abroad'

export interface StatePack {
  id: PackId
  code: StateCode
  name: string
  label: string
  shortLabel: string
  /** 'full' = researched pack usable as a reference; 'stub' = mostly core defaults + loaded research. */
  completeness: 'full' | 'stub'

  execution: {
    /** Execution statute cite (null = TODO). */
    cite: SourceCite | null
    /** Attestation clause required by statute (null = unknown). */
    attestationRequiredByStatute: boolean | null
    /** Notary required for the will itself to be valid (not just for the SPA). */
    notaryRequired: boolean | null
    notaryCites: SourceCite[]
  }

  witnesses: {
    /** Execution witness count; null = not loaded → renderer uses CORE default and marks it. */
    count: number | null
    countCite: SourceCite | null
    qualifications: string | null
    interestedWitnessRule: string | null
    interestedWitnessCites: SourceCite[]
    notes: string[]
  }

  attestation: {
    /** Witness oath / sworn declaration wording required in the attestation clause. null = unknown. */
    oathRequired: boolean | null
    /** Statutory oath wording. null + oathRequired=true renders a TODO slot (never invented text). */
    oathWording: string | null
    cites: SourceCite[]
    notes: string[]
  }

  selfProvingAffidavit: {
    /** null = not loaded → renderer uses the UPC core model form with a TODO marker. */
    type: SelfProvingAffidavitType | null
    /** Line printed above the form, e.g. "Substantially in the form of …". */
    formLabel: string | null
    /** Caption lines (venue). Venue must be the actual notarization place, never the domicile. */
    venueCaption: string[]
    venueNote: string | null
    /** Statutory body text; tokens: {{TESTATOR}}. null = not loaded. */
    statutoryText: string | null
    /** Jurat text; tokens: {{TESTATOR}}. */
    juratText: string | null
    officerLines: string[]
    /** Testator/witness signature line as printed on the statutory form (underscores only), e.g. VA § 64.2-452's 40. Default: the renderer's generic line. */
    signatureLine?: string
    /** Witness signature slots the statutory form shows (for 3-witness caveats). */
    witnessSlotsOnForm: number | null
    /**
     * Whether a notary / officer takes the affidavit. false = no officer (IN self-proving clause,
     * IC 29-1-5-3.1): the renderer never falls back to the notarized core model form. 'either' = the
     * statute allows a sworn form before an officer OR a declaration under penalty of perjury with no
     * officer (NV NRS 133.050(2)/(3), OK 84 O.S. §55(5)(a)/(b)): the renderer shows both options and
     * never the core model form. null = not loaded.
     */
    officerRequired: boolean | 'either' | null
    cites: SourceCite[]
    notes: string[]
    /** Optional detector check that pasted SPA text tracks this state's form. */
    detectorCheck?: { citePattern: string; substancePattern: string; title: string; detail: string }
  }

  holographic: HolographicRules

  electronicWills: {
    status: ElectronicWillStatus
    note: string | null
    cites: SourceCite[]
    /** YYYY-MM-DD. Required when status is enacted-not-yet-effective; optional otherwise. */
    effectiveDate?: string | null
  }
  remoteWitnessing: {
    status: RemoteWitnessingStatus
    note: string | null
    cites: SourceCite[]
    /** Statutory acknowledgment form required for remote/electronic execution (e.g. MD ET §4-102(c)(5)(iii)). text null = not loaded. */
    acknowledgmentForm: { label: string; cites: SourceCite[]; text: string | null } | null
  }
  communityProperty: { regime: MaritalPropertyRegime | null; note: string | null; cites: SourceCite[] }
  statutoryWillForm: { exists: boolean | null; cite: SourceCite | null }

  scopeNotes: {
    /** State-level scope fact always shown as a notice (e.g. Louisiana civil-law forms). */
    always: boolean
    reasons: string[]
    /** Matter facts that add a scope notice in this state (core default: both). */
    matterTriggers: ScopeNoteTrigger[]
  }

  /** Optional content overrides; stubs inherit the UPC core text. */
  explanations?: Record<string, string>
  signingGuideSteps?: string[]

  sources: SourceCite[]
  /** Open research items. */
  todos: string[]
}
