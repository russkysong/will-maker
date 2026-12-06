# VA simple-nuclear — candidate reference matter

Synthetic fact pattern for the Virginia usability pilot. Names are fictional. Generated documents are working drafts.

## Facts

- Domicile: Arlington County, Virginia
- Testator: Jordan Avery Lee
- Legal spouse: Morgan Quinn Lee (also primary executor)
- Adult children: Casey Lee; Riley Lee (no minors)
- Residue: spouse, then children equal / representation
- Alternate executor: Alex Rivera
- Survivorship: 30 days
- SPA: included (§ 64.2-452 form)
- No-contest: off
- Trust / pour-over / POA / healthcare: not generated

## Files

| File | Role |
|------|------|
| `matter.json` | `WillOptions` for the engine |
| `expected-markers.json` | Strings that must / must-not appear in rendered HTML |

## Load for a session

1. Open the app Draft tab.
2. Enter fields to match `matter.json` (or paste values from the JSON).
3. Confirm the banner shows the two expected unresolved contingencies (future minor beneficiaries and final backup); do not suppress them for the session.
4. Print working draft and complete `docs/pilot/MANUAL-PRINT-PDF-CHECKLIST.md`.

## Regression

`npm test` includes the `va-simple-nuclear` fixture checks via `tests/audit-repro.mjs`.
