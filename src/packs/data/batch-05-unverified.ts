/**
 * Researchy's "Unverified / gaps (exact)" list from docs/research/will-state-packs/batch-05.md.
 * One bullet per state (not numbered); each bullet is copied here verbatim (all 10 have content).
 * docs/state-pack-checks.mjs asserts every bullet equals this entry and lands in the pack's todos.
 */
import type { StateCode } from '../schema'

export const BATCH_05_UNVERIFIED: Partial<Record<StateCode, string[]>> = {
  ME: ["e-will and remote \"not\" values are absence-based. PL 2021 c.337 (temporary remote witnessing, expired 2023-01-01) and 4 M.R.S. §1915 (RON) were seen only in snippets. Elective share (§2-201 ff.) was not read."],
  MT: ["e-will and remote \"not\" values are absence-based. In re Beck (2024) was seen only through a secondary case-law host and search text. Elective share (72-2-221 ff.) was not read."],
  RI: ["whether §33-5-6 (\"as he or she might heretofore have done\") permits an unwitnessed holographic will was not confirmed from case law. FindLaw (secondary) says yes. E-will and remote \"not\" values are absence-based. §33-25-2 was not read."],
  DE: ["§3550 (e-execution of trust documents excludes wills) was seen only in a law-firm PDF and on will.com. E-will, remote and community-property \"not\" values are absence-based. In the §1305 HTML some inline blanks were lost. Ch. 9 (elective share) was not read."],
  SD: ["e-will and remote \"not\" values are absence-based. Elective share (29A-2-202) was not read."],
  ND: ["the session law and effective date of the UEWA (ch. 30.1-37) are not shown in the code PDF and were not confirmed. Remote \"not-allowed\" is absence-based. Ch. 30.1-05 was not read."],
  AK: ["e-will and remote \"not\" values are absence-based. SB 90 (2021) status is from an akleg.gov search result. AS 13.12.202 was not read."],
  DC: ["\"no self-proving affidavit\" for paper wills is absence-based within Title 18 ch. 1 (Title 16 probate procedure was not searched). §19-113 (elective share) was not read."],
  VT: ["the end of the Emergency Remote Notarial Rules (reportedly 2025-02-26) was seen only in a search snippet, so remote is `unknown`. The scope of §7(a) for holographic wills was not confirmed by case law. legislature.vermont.gov is an unofficial online copy. §319 was not read."],
  WY: ["the enactment of §2-6-112(b) (2023 SF0099, Laws 2023 ch. 170, eff. 2023-07-01) was seen only in search results for wyoleg.gov pages. E-will `unknown`: the testator's e-signature or an all-electronic will is not addressed."],
}
