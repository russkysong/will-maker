/**
 * Researchy's "Unverified / gaps (exact)" list from docs/research/will-state-packs/batch-02.md,
 * split per state. Item numbers refer to that list. Hand-transcribed (the .md is prose, not data);
 * docs/state-pack-checks.mjs asserts every item lands in the matching pack's todos.
 */
import type { StateCode } from '../schema'

const JUSTIA = 'item 1: all text comes from Justia (secondary)'
const AGE = 'item 12 (absence-based): "no statutory age" for witnesses'

export const BATCH_02_UNVERIFIED: Partial<Record<StateCode, string[]>> = {
  TN: [
    `${JUSTIA}. TN §32-1-107: a secondary source reports a 2026 amendment (Pub. Acts ch. 616, eff. 2026-07-01), not verified.`,
    'item 10: e-will and remote "none" come from secondary sources. Elective share §31-4-101 not fetched.',
    `${AGE} (TN).`,
  ],
  IN: [
    `${JUSTIA}.`,
    'item 3: effective date of IC 29-1-21 not verified. Elective share IC 29-1-3-1 not fetched.',
    `${AGE} (IN).`,
  ],
  CO: [
    `${JUSTIA}; CO comes from the 2023 edition, so 2024–26 amendments weren't checked.`,
    'item 11: elective share §15-11-201 not fetched.',
    `${AGE} (CO).`,
  ],
  AZ: [
    'item 2: e-will effective date (after 2019-06-30) seen only in a search snippet of the azleg.gov chaptered law. The date the remote/ID text was added wasn\'t traced.',
    `${AGE} (AZ).`,
  ],
  MD: [
    'item 4: no interested-witness statute found. ET §3-203 returned "File Not Found". The effective date of §4-102(c)-(e) wasn\'t verified.',
    `${AGE} (MD).`,
  ],
  WI: [
    'item 5: effective date of 2023 Wis. Act 130 not verified. §856.16 not read.',
    `${AGE} (WI).`,
  ],
  WA: [
    'item 6: definition of "electronic presence" not fetched. UEWA sections beyond .400–.420 not read.',
    `${AGE} (WA).`,
  ],
  MO: ['item 7: RSMo §486.1165 (RON requirements) not fetched.', `${AGE} (MO).`],
  MN: [
    'item 8: e-will and remote "none" is based only on absence. Whether RON (§358.645) can satisfy the §524.2-504 officer presence is unverified.',
    `${AGE} (MN).`,
  ],
  MA: [
    'item 9: e-will "none" is based on absence plus UEWA bill text (SD2927). Current-session bill status not checked.',
    `${AGE} (MA).`,
  ],
}
