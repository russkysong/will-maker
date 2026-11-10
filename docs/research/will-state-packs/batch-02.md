# Will state packs: Batch 2 (AZ, WA, MA, TN, IN, MO, MD, WI, CO, MN)
Researchy, 2026-10-08 (KST). Draft data for the owner's approval. Nothing was sent externally, and the repo was not edited.

**Schema:** `docs/STATE-PACK-SCHEMA.md` on `origin/feat/state-packs-50` at commit **`106d0320e089c03657456c5aafab0e75e59616e0`** (2026-10-08 13:56:43 KST). I re-fetched it at the start and at the end of this batch, and there was no newer commit.

**Files:**
- `batch-02.json`: `Partial<StatePack>` records using the schema's field names. There's no `_flat` key. `holographic` is omitted because `holographicFor()` builds it. `statutoryText` is null; the form is linked in cites/notes.
- `batch-02.csv`: the flat columns, plus a `schema_conflicts` column.
- `raw2/`: fetched pages, `records2.jsonl`, and `rec.py`.

**Sources:** I used official legislature sites for AZ, WA, MA, MO, MD, WI and MN. The official codes for TN, IN and CO are hosted by LexisNexis or run as JS apps, so their text comes from **Justia's reproduction (a secondary source)**. For CO, Justia served the 2023 edition.

## Per-state checklist (plain language)
**Arizona:** 2 witnesses. A beneficiary, or a relative of a beneficiary, can't witness unless the will is self-proved (wills executed on or after 2019-10-01, §14-2505(B)). One-step or two-step self-proving affidavit (§14-2504). Handwritten wills are valid. E-wills are allowed (§14-2518). E-wills need a copy of the testator's ID and witnesses physically in the U.S., and are effective after 2019-06-30 (search-snippet date). Remote witnessing applies to e-wills only. Community property (§25-211).

**Washington:** 2 competent witnesses, in person or by "electronic presence" (RCW 11.12.020, from 2022-01-01). A witness who inherits triggers a presumption of undue influence (11.12.160). Only a witness affidavit exists (11.20.020(2)); there's no testator acknowledgment. Handwritten wills are not valid. UEWA applies (RCW 11.12.400+, eff. 2022-01-01). Community property, including registered domestic partners. A spouse may not devise more than one-half of the community property.

**Massachusetts:** 2 witnesses. An interested witness loses the gift unless there are 2 other witnesses or they disprove undue influence (c.190B §2-505(b)). One-step or two-step affidavit (§2-504). No holographic wills and no harmless-error rule (§2-503 is reserved). No e-wills. **Remote online notarization (RON) is barred for wills** (c.222 §28(c)). Spousal claim within 6 months of probate (c.191 §15).

**Tennessee:** 2 witnesses, who sign in the testator's presence and each other's. An interested witness keeps only the intestate share unless 2 disinterested witnesses also sign. Witness-only affidavit (§32-2-110). Handwritten wills are valid if handwriting is proved by 2 witnesses. No e-wills or remote witnessing (secondary source). Community property only via the opt-in trust (§35-17-103).

**Indiana:** 2 witnesses, who sign in each other's presence. **The self-proving clause needs no notary.** Testator and witnesses sign the §29-1-5-3.1(c) clause, and penalty-of-perjury wording is optional. A witness-beneficiary's gift is void only if the will can't be proved otherwise. Handwritten wills are not valid. E-wills (IC 29-1-21) and remote paper counterparts are allowed, but only with **attorney or directed-paralegal supervision plus a sworn affidavit of compliance**.

**Missouri:** 2 witnesses in the testator's presence. An interested witness keeps only the intestate share unless 2 disinterested witnesses also sign. Single officer's certificate (§474.337). Handwritten wills are not valid. **E-wills and remote witnessing apply from 2025-08-28** (§§474.540–.564, H.B. 754), with a remote online notary allowed for self-proving (§474.550). Spousal election of 1/2 or 1/3 (§474.160).

**Maryland:** 2 credible witnesses, in physical presence, or electronic presence via the certified-will procedure (§4-102(c)-(e)). The certified-will procedure requires one of two routes:
- a supervising attorney, plus an acknowledgment before a notary or that attorney; or
- a testator-made certification before a notary.

The testator must be a Maryland resident or physically in Maryland, and remote witnesses must be in the U.S. Paper wills have no self-proving affidavit; an attestation recital lets the register assume due execution (§5-303). Holographic wills are limited to military members signing abroad (§4-103). I found no interested-witness statute.

**Wisconsin:** 2 witnesses, who may watch at different times (§853.03). Remote witnessing needs a supervising Wisconsin attorney, and everyone must be physically in Wisconsin (§853.03(2)(c), 2023 Act 130). Interested witness: purged to the intestate share unless 2 disinterested witnesses sign. One-step or two-step affidavit (§853.04). No holographic wills and no e-wills. Marital property state (ch. 766), with deferred marital property election (ch. 861). **Statutory basic will exists (§853.55).**

**Colorado:** 2 witnesses **or** a notarized acknowledgment instead (§15-11-502(1)(c)(II)). Interested witnesses are fine. One-step or two-step affidavit (§15-11-504). Handwritten wills are valid, and harmless error applies (§15-11-503). UEWA from 2021-07-02 (§15-11-1301+). Remote witnessing works via electronic presence for e-wills, with witnesses resident and located in a state, or a Colorado-located notary.

**Minnesota:** 2 witnesses. Interested witnesses are fine. One-step or two-step affidavit (§524.2-504, "in my presence", 2023 amendment). Handwritten wills are not valid, but harmless error applies to documents signed on or after 2020-03-13 (§524.2-503). No e-will or remote-witness statute found. Elective share depends on marriage length (§524.2-202).

## Schema/draft conflicts at `106d032` (states.ts / STATE-PACK-SCHEMA.md vs statute)
1. **IN `oathRequired: true` (OATH list):** wrong. IC 29-1-5-3(b)(2) says no attestation or self-proving clause is required. The penalty-of-perjury wording in the §3.1(c) clause is optional ("may be"). Set `false`. (The batch 1 fix for CA and IL still stands; NV is still unchecked.)
2. **IN self-proving affidavit `null` → the UPC notarized core form would render.** That's wrong for Indiana: its self-proving clause has **no notary or officer**. Load §29-1-5-3.1(c) and don't fall back to the notarized form.
3. **WA EWILL note says "UEEPDA (NLRG, secondary)".** RCW 11.12.400 calls it the "uniform electronic wills act" (2021 c 140, eff. 2022-01-01).
4. **WA REMOTE note says "amendment date not reviewed".** It's 2021 c 140 s 1013, eff. 2022-01-01. "Presence or electronic presence" applies to all wills, so the status could be `allowed`.
5. **AZ EWILL/REMOTE cites say "statute cite TODO".** Cites are A.R.S. §§14-2518–14-2523. Remote witnessing applies to **electronic wills only**.
6. **CO EWILL cite says TODO and relies on a secondary source.** Cites are C.R.S. §§15-11-1301–1311, eff. 2021-07-02. The CO REMOTE status is `unknown`; for e-wills it should be `allowed-with-conditions`.
7. **MO e-will and remote statuses are `unknown`.** Both should be recognized / allowed-with-conditions: RSMo §§474.540–474.564, eff. 2025-08-28.
8. **MD self-proving `none` (NO_SPA) is fine for in-person paper wills,** but §4-102(c)(5)(iii) has a statutory notary/attorney acknowledgment form for remote or electronic wills. MD e-will and remote statuses should not be `unknown`; set them to recognized / allowed-with-conditions.
9. **WI REMOTE is sourced to the holographic research row.** It's now confirmed from the statute (§853.03(2)(c)). Add the requirement that everyone is physically in Wisconsin.
10. **`statutoryWillForm` "All null today":** WI = yes (§853.55). The other batch 2 states have none.
11. **Self-proving enum gap:** WA (RCW 11.20.020(2)) and TN (§32-2-110) have **witness-only affidavits** with no testator acknowledgment. I recorded them as `two-step` with a note. Consider adding a `witness-affidavit` value (NY SCPA 1406 from batch 1 is the same case).
12. **IN `NO_SPA` doesn't apply, and TN isn't in NO_SPA.** That's correct, since TN has §32-2-110.
13. **Community property confirmed by statute:** AZ (§25-211), WA (RCW 26.16.030) and WI (marital property, §766.31) = community; TN = elective-community (§35-17-103). The draft cited only the research memo.
14. **CO `witnesses.notes` (notarized will):** now confirmed from statute text (Justia). Add `witnesses.count: 2` with the note, since a notary is an alternative, not a requirement.
15. **New items the draft doesn't have:**
    - AZ §14-2505(B): devisee and relative witness disqualification.
    - MA c.222 §28(c): RON barred for wills.
    - IN and WI: attorney supervision required for remote signing.

## Unverified / gaps (exact)
1. **TN, IN, CO:** all text comes from Justia (secondary). CO comes from the 2023 edition, so 2024–26 amendments weren't checked. TN §32-1-107: a secondary source reports a 2026 amendment (Pub. Acts ch. 616, eff. 2026-07-01), not verified.
2. **AZ:** e-will effective date (after 2019-06-30) seen only in a search snippet of the azleg.gov chaptered law. The date the remote/ID text was added wasn't traced.
3. **IN:** effective date of IC 29-1-21 not verified. Elective share IC 29-1-3-1 not fetched.
4. **MD:** no interested-witness statute found. ET §3-203 returned "File Not Found". The effective date of §4-102(c)-(e) wasn't verified.
5. **WI:** effective date of 2023 Wis. Act 130 not verified. §856.16 not read.
6. **WA:** definition of "electronic presence" not fetched. UEWA sections beyond .400–.420 not read.
7. **MO:** RSMo §486.1165 (RON requirements) not fetched.
8. **MN:** e-will and remote "none" is based only on absence. Whether RON (§358.645) can satisfy the §524.2-504 officer presence is unverified.
9. **MA:** e-will "none" is based on absence plus UEWA bill text (SD2927). Current-session bill status not checked.
10. **TN:** e-will and remote "none" come from secondary sources. Elective share §31-4-101 not fetched.
11. **CO:** elective share §15-11-201 not fetched.
12. **Absence-based "no statutory age" for witnesses:** all 10 states (AZ, WA, MA, TN, IN, MO, MD, WI, CO, MN).
