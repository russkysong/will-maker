# Owner actions — VA pilot handoff

Baseline: **`af84acf`**. Native Save-as-PDF and all-page inspection of the current fixture export completed 2026-10-04 (see `FINDINGS-LOG.md`). *2026-10-08: the "new jurisdictions deferred" lock is lifted — product scope is all 50 states + DC via state packs (see `../SUPPORTED-SCOPE.md`). This VA pilot handoff stays valid for the Virginia reference fixture.*

Use synthetic examples labeled **working drafts**.

## 1. Prepare the usability session

- Use `fixtures/va-simple-nuclear/matter.json` and the working-draft export.
- Track `ASTRA-VA-REVIEW.md` findings and check native print layout on the pilot machine.
- Keep the session within the VA pilot section of `../SUPPORTED-SCOPE.md`; record unsupported decisions.

## 2. Recruitment (≤3 participants)

**Who:** People familiar with document drafting/review workflows; Virginia licensure is not required.  
**Matter:** synthetic / de-identified only (`va-simple-nuclear` + one out-of-scope hypo on `SCOPE-SHEET.md`).  
**Length:** ~60–90 minutes (protocol in `PROTOCOL.md`).  
**Must measure:** same defined task twice — existing workflow, then Will Maker — wall-clock on `SESSION-WORKSHEET.md`. Estimates do not support % improvement claims.

### Invite draft (edit and send yourself)

Subject: Virginia will workflow pilot (60–90 min, de-identified)

> I’m piloting a small lawyer-first Virginia will drafting aid (Will Maker). Looking for up to three participants familiar with drafting/review workflows for a single timed session.
>
> What we’d do: (1) time your usual tools on one synthetic VA simple-nuclear will task; (2) redo the same task in Will Maker; (3) quick Detector + out-of-scope check. No client data. Sessions use synthetic working drafts to test usability.
>
> Window targeting mid-October 2026; happy to work around court/calendar. Reply if interested and I’ll send the scope sheet and worksheet.

**Do not** invent participants or fill session worksheets without a real session.

---

## 3. When participants are ready

1. Confirm `npm test` / `npm run build` on the demo machine at `af84acf` (or record the exact commit).
2. Run sessions with `SESSION-WORKSHEET.md` copies.
3. Log each session in `FINDINGS-LOG.md`.
4. Apply go / pivot / stop from `PROTOCOL.md` using **paired times** only for any improvement claim.
