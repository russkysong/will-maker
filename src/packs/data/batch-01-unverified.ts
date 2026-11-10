/**
 * Researchy's "Unverified / gaps (exact)" list from docs/research/will-state-packs/batch-01.md,
 * split per state. Item numbers refer to that list. Hand-transcribed (the .md is prose, not data);
 * docs/state-pack-checks.mjs asserts every item lands in the matching pack's todos.
 */
import type { StateCode } from '../schema'

const ABSENCE = 'item 6 (absence-based, no exhaustive code search)'

export const BATCH_01_UNVERIFIED: Partial<Record<StateCode, string[]>> = {
  GA: [
    "item 1: all statute text is from Justia (secondary), not the official O.C.G.A.; year's support (§53-3-1) not fetched.",
    `${ABSENCE}: electronic wills "none" for GA.`,
    `${ABSENCE}: remote witnessing "none" for GA.`,
  ],
  CA: [
    'item 2: §6240 statutory will witness-declaration wording not retrievable ("incomplete text" on leginfo). Civ. Code §1633.3 (UETA excludes wills) and AB 1667 seen only in search text. Quasi-community property cite not fetched.',
    `${ABSENCE}: electronic wills "none" for CA.`,
    `${ABSENCE}: witness age "none stated" for CA.`,
  ],
  FL: [
    'item 3: e-will effective date (Jan 1, 2020, ch. 2019-71) from secondary sources only. Homestead (Const. art. X §4(c)) and elective share (§732.201) not fetched. leg.state.fl.us timed out; flsenate.gov used.',
    `${ABSENCE}: witness age "none stated" for FL.`,
  ],
  NY: [
    'item 4: enacting chapter number for EPTL Part 6 not verified (only the official "NB Effective December 12, 2027"). Elective share EPTL 5-1.1-A not fetched.',
    `${ABSENCE}: witness age "none stated" for NY.`,
  ],
  NC: [
    'item 5: effective date of S.L. 2025-33 (31-72/73 electronic storage) not checked.',
    `${ABSENCE}: electronic wills "none" for NC.`,
    `${ABSENCE}: remote witnessing "none" for NC.`,
    `${ABSENCE}: witness age "none stated" for NC.`,
  ],
  VA: [
    // Item 7's last sentence ("No-contest enforceability (explanations.contest) not verified.") is dropped:
    // The owner confirmed the case-law wording on 2026-10-08 (review.ts CONFIRMED_RULINGS; DATA-CONFLICTS row 70).
    'item 7: HB 133 (2026) failure is secondary (vpap.org). Acceptability of a remotely notarized §64.2-452 certificate not verified.',
    `${ABSENCE}: electronic wills "none" for VA.`,
    `${ABSENCE}: remote witnessing "none" for VA.`,
    `${ABSENCE}: witness age "none stated" for VA.`,
  ],
  TX: [
    'item 8: whether an online-notarized self-proving affidavit is acceptable not verified.',
    `${ABSENCE}: electronic wills "none" for TX.`,
    `${ABSENCE}: remote witnessing "none" for TX.`,
  ],
  IL: [
    'item 9: ilga.gov disclaims "official" status (it is the General Assembly\'s own database). Other 755 ILCS 6 sections (e-will probate/paper copies) not read.',
    `${ABSENCE}: witness age "none stated" for IL.`,
  ],
  MI: [
    'item 10: MCL 700.2202 text reviewed shows a gendered "surviving widow" election; current operation not analyzed.',
    `${ABSENCE}: electronic wills "none" for MI.`,
    `${ABSENCE}: witness age "none stated" for MI.`,
  ],
  PA: [
    `${ABSENCE}: electronic wills "none" for PA.`,
    `${ABSENCE}: remote witnessing "none" for PA.`,
  ],
  OH: [`${ABSENCE}: electronic wills "none" for OH.`],
}
