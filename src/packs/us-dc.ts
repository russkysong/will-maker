import type { JurisdictionPack } from './schema'

export const usDcPack: JurisdictionPack = {
  id: 'us-dc',
  label: 'Washington, D.C.',
  shortLabel: 'D.C.',
  witnessFloor: 2,
  recommendsSpa: false,
  attestationRequiredByStatute: true,
  cites: {
    execution: 'D.C. Code § 18-103',
    selfProving: 'D.C. Code §§ 20-312, 20-324 (paper-will proof); § 18-908 (electronic wills)',
  },
  explanations: {
    matter: 'Use the District of Columbia framework for a D.C. matter. Record actual domicile and signing location; D.C. is distinct from Washington State.',
    family: 'D.C. Code §§ 19-112–19-115 protect surviving spouses and qualifying domestic partners. Identify actual relationship status and define children, including adopted and future children, expressly.',
    fiduciaries: 'Nominate a personal representative and alternate under § 20-303. A bond waiver remains subject to § 20-502. Guardianship of the person under § 21-102 is separate from guardianship of inherited property under §§ 21-105–21-106 or a UTMA custodianship.',
    gifts: 'D.C. Code § 18-308 can substitute a deceased beneficiary’s surviving issue, unless the will directs otherwise; failed gifts generally pass to residue. Name backups and coordinate any power of appointment under §§ 18-108 and 18-303.',
    contingency: 'D.C. Code §§ 19-502–19-503 generally require survival by 120 hours. Section 19-506 permits an express different survival period; this will states the selected period.',
    contest: 'Record capacity and voluntary intent at execution (§ 18-102). Review omissions against spouse and domestic-partner rights (§ 19-113); a no-contest clause does not eliminate those rights.',
    closing: 'For this paper packet, § 18-103 requires a signed writing and at least two credible witnesses who attest and subscribe in the testator’s presence. Use disinterested witnesses: § 18-104 can void a witness’s gift. Paper-will probate proof is addressed by §§ 20-312 and 20-324; § 18-908 self-proof applies to electronic wills.',
  },
  signingGuideSteps: [
    'Print the complete will and attestation. Fill the page-count blank and keep the pages together. This packet uses paper execution under D.C. Code § 18-103.',
    'Confirm the testator is at least 18, of sound and disposing mind, and capable of executing a valid deed or contract at signing or acknowledgment (§ 18-102). Record observations without filling in facts before they occur.',
    'Gather the testator and at least two credible, disinterested witnesses in the same room. Section 18-104 can void a gift to an attesting witness, subject to its limited exceptions; a third witness does not itself preserve that gift.',
    'Ask the testator to identify the document as their will, confirm that it reflects their wishes, and request the witnesses to attest. Have the testator sign while both witnesses watch; a directed signature must be made in the testator’s presence and by express direction (§ 18-103).',
    'Have each witness attest and sign in the testator’s presence. Keep everyone together through signing as a ceremony practice and complete witness names and addresses. The attestation records the actual ceremony for probate proof (§ 20-312).',
    'Use the signed attestation and available execution records for paper-will probate proof. Section 20-312 allows additional verified proof; formal probate uses witness affidavits under § 20-324. Section 18-908 concerns electronic wills and is not the affidavit procedure for this paper packet.',
    'Record the ceremony and original-document custody. Under § 18-111, a custodian must deliver the will to the Probate Court, Register of Wills, or named executor within 90 days after learning of the testator’s death.',
    'Lifetime deposits in the statutory will registry begin January 1, 2028 (§ 18-1002); do not treat that service as already available.',
  ],
}
