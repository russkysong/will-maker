export type FeeMode = 'unset' | 'fixed' | 'hourly'
export type TermMode = 'unset' | 'dated' | 'until_terminated'
export type IpMode = 'unset' | 'client_owns' | 'provider_licenses'
export type LiabilityMode = 'unset' | 'fees_paid' | 'stated_amount'

export interface ServicesClause {
  id: string
  title: string
  text: string
}

/** Answers for the short professional services agreement. Unset choices stay blank in the draft. */
export interface ServicesOptions {
  providerName: string
  clientName: string
  effectiveDate: string
  servicesDescription: string
  feeMode: FeeMode
  fixedFee: number
  hourlyRate: number
  paymentDays: number
  termMode: TermMode
  endDate: string
  confidentialityMonths: number
  ipMode: IpMode
  liabilityMode: LiabilityMode
  liabilityCapAmount: number
  terminationNoticeDays: number
  governingLaw: string
  /** Empty until stated. The draft does not choose a court. */
  chosenCourts: string
  customClauses: ServicesClause[]
}

export function createDefaultServices(): ServicesOptions {
  return {
    providerName: '',
    clientName: '',
    effectiveDate: '',
    servicesDescription: '',
    feeMode: 'unset',
    fixedFee: 0,
    hourlyRate: 0,
    paymentDays: 0,
    termMode: 'unset',
    endDate: '',
    confidentialityMonths: 0,
    ipMode: 'unset',
    liabilityMode: 'unset',
    liabilityCapAmount: 0,
    terminationNoticeDays: 0,
    governingLaw: '',
    chosenCourts: '',
    customClauses: [],
  }
}
