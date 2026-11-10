/**
 * Researchy's "Unverified / gaps (exact)" list from docs/research/will-state-packs/batch-03.md.
 * Batch 03 lists one bullet per state (not numbered); each bullet is copied here verbatim.
 * docs/state-pack-checks.mjs asserts every bullet equals this entry and lands in the pack's todos.
 */
import type { StateCode } from '../schema'

export const BATCH_03_UNVERIFIED: Partial<Record<StateCode, string[]>> = {
  NJ: ["statute text is from Justia 2025 (secondary), cross-checked against the official P.L.2004 c.132; the P.L.2005 c.160 amendments were not opened. E-will and remote \"not\" values are absence-based. A 2026 e-will bill (S1336/A3229) was seen only in a search synthesis. 3B:8-1 not read."],
  KY: ["the codified KRS numbers for Acts 2026 ch. 134 §§32-40 were not found. The 2026-07-15 effective date is inferred (no emergency or delayed clause in the act, plus the LRC table and OAG 26-03, seen as search snippets). KRS 386.620-386.624 seen only in search snippets of official pages. KRS 392.020 not read."],
  SC: ["e-will and remote \"not\" values are absence-based. The officer-certificate wording for 62-2-503(a) is not printed in the statute."],
  AL: ["e-will and remote \"not\" values are absence-based. SB275 (2021 remote notarization, §36-20-73.1) seen only in a search snippet; not checked whether it can be used for a §43-8-132 self-proving affidavit."],
  LA: ["C.C.P. arts. 2887 and 2891 taken from the enrolled Act 30 PDF; the current Law.aspx pages were not opened. E-will \"not-recognized\" is absence-based; the La. UETA testament exclusion was not checked. Disinherison (arts. 1617-1626) and the spousal usufruct (art. 890) were not read."],
  OR: ["remote \"not-allowed\" is absence-based. Elective-share sections were only skimmed."],
  OK: ["84 O.S. §44 (spouse's share of joint-industry property) not read. §910 (effective-date section) not opened; the history notes say eff. 2024-11-01."],
  CT: ["§45a-285, §1-268, §3-95b(i) and EO 7Q seen only in search snippets (official pages plus Justia). §45a-436 not read. 2025 amendments in the 2026 Supplement not checked. The box's curl failed TLS on cga.ct.gov, so the page was read through the fetch tool."],
  UT: ["§75-2-503, -504 and -505 from Justia (secondary); le.utah.gov failed the certificate check in the box browser and curl. HB 6001 enrolled PDF seen only as a search result. §75-2-202 not read."],
  NV: ["whether NRS 133.088 audio-video presence applies to paper wills under 133.040 is interpretation, not confirmed."],
}
