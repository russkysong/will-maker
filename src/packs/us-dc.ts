import type { PackOverride } from './build'

/**
 * D.C. consumer-mode explanations, ported from the Mac pack (wip/mac-2026-10-26 src/packs/us-dc.ts) in the
 * 2026-10-28 reconcile. Main's D.C. pack (src/packs/states.ts: stub + batch-05 + Head corrections + leftovers
 * signing steps) stays the source for execution rules, cites and signing steps; only these explanations, which
 * main did not have (D.C. used the shared core text), are layered on top. The Mac's own D.C. signing steps were
 * not ported because they differ from main's leftovers steps (listed in the reconcile PR body).
 */
export const DC_EXPLANATIONS: Record<string, string> = {
  matter: 'Use the District of Columbia framework for a D.C. matter. Record actual domicile and signing location; D.C. is distinct from Washington State.',
  family: 'D.C. Code §§ 19-112–19-115 protect surviving spouses and qualifying domestic partners. Identify actual relationship status and define children, including adopted and future children, expressly.',
  fiduciaries: 'Nominate a personal representative and alternate under § 20-303. A bond waiver remains subject to § 20-502. Guardianship of the person under § 21-102 is separate from guardianship of inherited property under §§ 21-105–21-106 or a UTMA custodianship.',
  gifts: 'D.C. Code § 18-308 can substitute a deceased beneficiary’s surviving issue, unless the will directs otherwise; failed gifts generally pass to residue. Name backups and coordinate any power of appointment under §§ 18-108 and 18-303.',
  contingency: 'D.C. Code §§ 19-502–19-503 generally require survival by 120 hours. Section 19-506 permits an express different survival period; this will states the selected period.',
  contest: 'Record capacity and voluntary intent at execution (§ 18-102). Review omissions against spouse and domestic-partner rights (§ 19-113); a no-contest clause does not eliminate those rights.',
  closing: 'For this paper packet, § 18-103 requires a signed writing and at least two credible witnesses who attest and subscribe in the testator’s presence. Use disinterested witnesses: § 18-104 can void a witness’s gift. Paper-will probate proof is addressed by §§ 20-312 and 20-324; § 18-908 self-proof applies to electronic wills.',
}

export function dcExplanationsLayer(): PackOverride {
  return { explanations: DC_EXPLANATIONS }
}
