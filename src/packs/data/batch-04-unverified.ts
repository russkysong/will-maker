/**
 * Researchy's "Unverified / gaps (exact)" list from docs/research/will-state-packs/batch-04.md.
 * One bullet per state (not numbered); each bullet is copied here verbatim. NH's bullet reads
 * "none. ..." (nothing unverified), so it is not turned into an open item.
 * docs/state-pack-checks.mjs asserts every bullet equals this entry and lands in the pack's todos.
 */
import type { StateCode } from '../schema'

export const BATCH_04_UNVERIFIED: Partial<Record<StateCode, string[]>> = {
  IA: ["e-will \"not-recognized\" is absence-based. The effective date of 2023 Acts ch. 133 (which added §633.279(3)-(5)) was not opened; July 1, 2023 is assumed."],
  AR: ["all text comes from Justia 2025 (secondary host; there is no free official code). E-will and remote \"not\" values are absence-based. UETA §25-32-103(b)(1) was seen only in a secondary source. Dower and curtesy (§28-11-301 ff.) were not read."],
  KS: ["59-6a202 (elective share) was not read because the fetch failed. E-will and remote \"not\" values are absence-based. K.S.A. 16-1603 and 53-5a15 were seen only in search snippets."],
  MS: ["all text comes from Justia 2025 (secondary). E-will and remote \"not\" values are absence-based. The failure of the video-will bills HB 1153 (2025) and HB 400 (2026) was seen only in search snippets. `officerRequired` is null (see conflict 3)."],
  NM: ["all text comes from Justia 2025 (secondary); nmonesource.com was not checked. E-will and remote \"not\" values are absence-based."],
  NE: ["e-will and remote \"not\" values are absence-based. UETA §86-630(2)(a) and online-notary §64-418(2)(a) exclusions were seen only in a secondary source."],
  ID: ["quasi-community property (§15-2-201 ff.) was not read. The missing §15-2-1106 was not investigated (UEWA §6 is the optional harmless-error section)."],
  WV: ["e-will and remote \"not\" values are absence-based. UETA §39A-1-3(b)(1) and remote notary §§39-4-37/38 were seen only in search snippets of official PDFs. §42-3-1 (elective share) was not read."],
  HI: ["e-will and remote \"not\" values are absence-based. UETA §489E-3(b)(1) was seen only in a secondary source, and ch. 456 remote notary (Act 54, SLH 2020) only in snippets. §560:2-202 (elective share) was not read. Box curl got a block page, so official pages were read through the fetch tool."],
}
