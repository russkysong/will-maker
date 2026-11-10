# Signing-guide steps batches 02–05 fold-in (2026-10-11)

Source: Researchy, `/workspace/research/will-signing-steps/batch-0{2,3,4,5}.{md,json}` and `all-48.{md,json}` (2026-10-11 KST), copied verbatim to `docs/research/will-signing-steps/`. Unverified items are the "## Unverified" lines of each batch md (one line per state; NH "none"), saved as `batch-02-05-unverified.json`; each state's "Source:" line is saved as `batch-02-05-sources.json`. Approval: The owner approved batches 2, 3, 4 and 5, 2026-10-11, in Head chat (relayed by Head). Researchy's files were not edited; no legal text was changed at fold-in. Stacks on the batch-01 fold-in (SIGNING-STEPS-BATCH-01-2026-10-11.md).

| # | Topic | Earlier data | Ruling / source | Engine now |
|---|-------|--------------|-----------------|------------|
| S4 | Signing-guide steps for the other 39 states (batch 2: AZ WA MA TN IN MO MD WI CO MN; 3: NJ KY SC AL LA OR OK CT UT NV; 4: IA AR KS MS NM NE ID WV HI NH; 5: ME MT RI DE SD ND AK VT WY) | Shared core steps under "steps not loaded (TODO)" (MD: core no-affidavit steps) | Researchy batches 2–5; the owner approved 2026-10-11 | 7 own steps each via `signingBatch0205Layer`; with batch 01, OH/DC and VA every pack has its own steps and the marker is gone everywhere |
| S5 | Open items | — | Researchy's exact unverified line per state | +1 open todo for each state except NH |
| S6 | Leftovers 1 (Researchy all-48 note) | CA/IL own steps (batch 01); MD core steps; core-affidavit pin over non-batch packs | Applied without loosening: CA/IL/MD own steps with no-affidavit step 1/6 and no in-person notary step; MD step 6 includes spaNoneText; MD § 4-102(c)(5)(iii) form text byte-exact; every pack has own steps and no marker in any view; core fallback still tested on synthetic VT (affidavit) and MD (no affidavit) packs; VT § 108 one-step kept | — |
| S7 | MD pin | "Signing batch 01" pinned the MD/OH/DC guides by sha256 | MD is in batch 2 | OH/DC stay pinned (new hash over OH+DC); MD covered by S6 + JSON equality |
| S8 | Printed affidavit for the batch 2–5 affidavit states (QA/Head ruling on #6, merged forward from 9c10023) | Generic UPC model affidavit under an own guide | Head ruling 2026-10-11; no official form text in hand | 26 more states (AL AK AZ CO DE HI ID IA KS KY ME MA MN MO MT NE NH NJ NM ND SC SD UT VT WI WY) print the "form not loaded — use the statutory form named in the signing guide" note; witness-affidavit, either-officer and no-officer states keep their own TODO blocks; VA keeps its statutory form |
| S9 | Repo copy of all-48.json, FL step 7 | Old wording | Same Head ruling as batch-01 row S3a | Repo copy edited to match batch-01.json; Researchy's original all-48.json needs the same fix |
| S10 | LA step 4, testator's declaration (QA HR19 on #8 @ cfadc89) | "The testator declares or signifies … that the instrument is the testator’s testament and signs it before the notary … (La. C.C. art. 1576(A))." | 2025 La. Acts No. 30 removed the declaration requirement from art. 1576 (Act digest, per QA); the declaration is needed only for the self-proving form, La. C.C.P. art. 2887(A)(1) | Step 4: signing before the notary and two witnesses (and mark/proxy) stays cited to art. 1576(A); the declaration is tied to the self-proving form and cited to C.C.P. art. 2887(A)(1). Repo copies batch-03.json and all-48.json and the engine module edited; Researchy's originals need the same fix |

Flagged (not changed; for the owner):
- KY step 7 cites KRS 423.455, which Researchy says was not opened.
- WA step 7 cites RCW 11.12.400–.491, which Researchy says were not reread.
- NJ step 2 cites R.S. 46:14-6.1, which is not in Researchy's NJ sources.
- LA step 1 cites La. C.C. arts. 1573 (not reread), 1493 and 2336, and step 2 cites art. 1582; none of those are in the LA source line.
- WI step 7 cites § 853.03(2)(c)1-11, though Researchy says the affidavit list was cut off past item i.
- MD step 7 describes the remote routes' notary acknowledgment/affidavits (§ 4-102(c)(5), (d)); these are remote-only, and steps 1–6 say no affidavit/notary for an in-person paper will.
- VT: the note points to 14 V.S.A. § 108, which lists elements but prescribes no form.
- Secondary-source states (Justia etc.): TN, IN, CO, NJ (part), AR, MS, NM, CT, UT; HI relies on an earlier fetch (re-fetch 403).
