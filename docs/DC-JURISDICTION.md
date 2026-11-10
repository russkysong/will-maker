# Washington, D.C. jurisdiction pack

Added October 23, 2026, at the user's request. Pack ID: `us-dc`. Select **Washington, D.C.** in Draft or Review; General remains the new-matter default.

## Drafting behavior

- Paper execution under [D.C. Code § 18-103](https://code.dccouncil.gov/us/dc/council/code/sections/18-103): signed writing and at least two credible witnesses attesting and subscribing in the testator’s presence. The guide keeps everyone together as a ceremony practice; it does not label witness-to-witness presence as an additional statutory requirement.
- The paper packet includes attestation. It omits the Virginia/UPC self-proving affidavit, switches that option off when selected, and blocks a stale or imported request for that affidavit. Paper probate proof follows [§ 20-312](https://code.dccouncil.gov/us/dc/council/code/sections/20-312) and [§ 20-324](https://code.dccouncil.gov/us/dc/council/code/sections/20-324). The electronic-will procedure in [§ 18-908](https://code.dccouncil.gov/us/dc/council/code/sections/18-908) is documented separately in Sources.
- Witness notes and review findings identify the gift risk under [§ 18-104](https://code.dccouncil.gov/us/dc/council/code/sections/18-104), including that another witness does not itself preserve an interested witness’s gift.
- Review distinguishes a handwritten instrument from an exception to witness requirements; handwriting alone does not replace D.C. attestation. It also prompts verification of spouse/qualifying domestic-partner rights without asserting a relationship status from a beneficiary label.
- Minor-property options generate either a D.C. UTMA authorization terminating at 18 (or earlier death), or a nomination of a guardian of the estate subject to court approval. The existing `conservator` storage value is retained for compatibility and displayed using D.C. terminology. An express age-21 UTMA extension is described in Sources but is not a new wizard option.
- Bond-waiver language preserves the court’s authority under § 20-502. Digital authorization names D.C.’s enacted statute; message-content disclosure still requires the separate opt-in.
- The selected express survivorship period remains operative under the will; Sources describes the 120-hour default and the § 19-506 exceptions. Beneficiary outcomes, statutory survivor shares, anti-lapse, and tax liabilities are not calculated by the text renderer.

## Source coverage

The 75 D.C. statute entries in `src/wiki/dcLaws.ts` each contain a direct D.C. Council primary-source link and a drafting-stage summary. The Sources tab filters them by the active pack and searches citations, topics, and summaries. UPC model provisions and the generic pretermitted-child entry do not appear as D.C. authorities.

| Topic | Authorities included |
| --- | --- |
| Capacity, paper execution, witnesses, revocation, original custody | Title 18, §§ 18-102–18-112 |
| Gifts, land, appointments, pour-over references, satisfaction, anti-lapse | §§ 18-301, 18-303–18-308 |
| Electronic wills, presence, choice of law, harmless error, self-proof, certified copies, transition | §§ 18-901–18-911 |
| Future will registry | §§ 18-1001–18-1003 |
| Family allowances and survivor elections | §§ 19-101.01–19-101.05, 19-112–19-115 |
| Intestacy, representation, children, parentage, slayer bar | §§ 19-301–19-302, 19-306–19-307, 19-314, 19-316, 19-320; § 16-312 |
| Survival periods | §§ 19-502–19-503, 19-506 |
| Personal representative appointment, contest, proof, bond, powers, debts, minor distributions | §§ 20-303, 20-305, 20-312, 20-324, 20-502, 20-741, 20-906, 20-1106 |
| Guardians and UTMA | §§ 21-102, 21-105–21-106, 21-305, 21-309, 21-320 |
| Digital directions and disclosure | §§ 21-2504, 21-2507–21-2508 |
| Future interests and animal trusts | §§ 19-901, 19-1304.08 |
| Estate-tax definitions, resident tax, filing and payment | §§ 47-3701, 47-3702, 47-3705 |

This is the statutory reference coverage for the app’s drafting and review workflow. Electronic execution, oral-will execution, deed preparation, trust instruments, tax calculation, and probate filing are separate workflows.

## Operative dates

- Sources checked against the Council’s published code on October 23, 2026.
- [§ 20-312](https://code.dccouncil.gov/us/dc/council/code/sections/20-312) currently includes a temporary amendment expiring March 27, 2027. The source entry flags that date; the app does not implement a probate admission decision.
- Lifetime registry deposits under [§ 18-1002](https://code.dccouncil.gov/us/dc/council/code/sections/18-1002) begin January 1, 2028. The guide does not direct users to deposit a will now.

## Verification

`node docs/dc-jurisdiction-repro.mjs` checks the synthetic `fixtures/dc-simple-family/matter.json` through drafting, signing guidance, print markup, validation, review, storage round trips, API parsing, pack selectors, and statute coverage. The export regression suite checks D.C. Word output against the rendered packet. `npm test`, `npm run build`, and `npm run lint` cover the integrated application.
