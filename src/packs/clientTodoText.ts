/**
 * Plain-English client (consumer-mode) wording for open items whose raw research note is not readable by a
 * client (QA PR #4 note, Head 2026-10-11). Keyed by state code, then by the EXACT raw todo string in
 * pack.todos. The raw note itself is never edited: lawyer mode keeps showing it verbatim, and a check fails
 * if a raw key here no longer matches a todo (so a reworded note cannot silently fall back to raw text).
 * Each entry keeps the meaning: what is not confirmed, and why.
 */
export const CLIENT_TODO_TEXT: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  OH: {
    "Researchy batch-01: All read on codes.ohio.gov. 'No SPA' and 'no e-will' = absence in Ch. 2107 scan.":
      "Not confirmed: that Ohio has no self-proving affidavit procedure and no law allowing electronic wills. We read Ohio's will statutes (Ohio Revised Code Chapter 2107) on the official state website and found neither, but we did not search the rest of Ohio's laws, so one could exist elsewhere.",
    'Researchy batch-01 unverified list: item 6 (absence-based, no exhaustive code search): electronic wills "none" for OH.':
      "Not confirmed: that Ohio has no law allowing electronic wills. We did not find one, but we have not searched all of Ohio's laws.",
  },
  DC: {
    "Researchy batch-05: Paper self-proving 'none' is absence-based (Title 18 ch. 1 only; Title 16 probate procedure not searched).":
      "Not confirmed: that DC has no self-proving affidavit for a paper will. We found none in DC's main wills law (D.C. Code Title 18, chapter 1), but we have not searched DC's probate court procedure law (Title 16), where one could appear.",
    'Researchy batch-05: Out-of-state execution rule for paper wills still not located.':
      'Not confirmed: whether DC accepts a paper will that was signed in another state or country. We have not yet found the DC rule on this.',
    'Researchy batch-05: Elective share §19-113 not read.':
      "Not confirmed: the rules on a surviving spouse's right to take a set share of the estate instead of what the will gives them (D.C. Code § 19-113). We have not yet read that law.",
    'Researchy batch-05 unverified list: "no self-proving affidavit" for paper wills is absence-based within Title 18 ch. 1 (Title 16 probate procedure was not searched). §19-113 (elective share) was not read.':
      "Not confirmed (same as items 1 and 3): that DC has no self-proving affidavit for a paper will, because DC's probate court procedure law (Title 16) has not been searched; and the surviving spouse's share rules (D.C. Code § 19-113), which we have not yet read.",
  },
}
