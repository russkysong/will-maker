/**
 * Packs for every jurisdiction except Virginia (hand-built pack in ./us-va.ts).
 *
 * Layers, later wins: generated stub (holographic CSV) → research-memo overrides below →
 * Researchy batch data (src/packs/data/batch-NN.generated.ts) → that batch's unverified list →
 * Head's statute corrections (CORRECTIONS below, built from the batch record) → review status.
 * Only data that came from research or from the owner's rules is filled in; everything else stays null and
 * shows up in pack.todos.
 *
 * Every registered pack is complete ('full'). Open research items stay in pack.todos.
 */
import { RESEARCH_HANDLING, RESEARCH_HOLO, stubPack } from './build'
import type { PackOverride } from './build'
import { BATCH_01 } from './data/batch-01.generated'
import { BATCH_01_UNVERIFIED } from './data/batch-01-unverified'
import { BATCH_02 } from './data/batch-02.generated'
import { BATCH_02_UNVERIFIED } from './data/batch-02-unverified'
import { BATCH_03 } from './data/batch-03.generated'
import { BATCH_03_UNVERIFIED } from './data/batch-03-unverified'
import { BATCH_04 } from './data/batch-04.generated'
import { BATCH_04_UNVERIFIED } from './data/batch-04-unverified'
import { BATCH_05 } from './data/batch-05.generated'
import { BATCH_05_UNVERIFIED } from './data/batch-05-unverified'
import { MD_ET_4_102_C5III_TEXT } from './official'
import { SIGNING_STEPS_BATCH_01, SIGNING_STEPS_BATCH_01_UNVERIFIED } from './data/signing-steps-batch-01'
import { SIGNING_STEPS_BATCH_02_05, SIGNING_STEPS_BATCH_02_05_UNVERIFIED } from './data/signing-steps-batch-02-05'
import { STATE_CODES } from './schema'
import { dcExplanationsLayer } from './us-dc'
import type { MaritalPropertyRegime, StateCode, StatePack } from './schema'

const NOLO = 'Nolo/LII via research memo (secondary; statute cite TODO)'

// Memo-level no-affidavit list. The owner's original list was DC, MD, OH, VT; batch-05 found that VT has a
// self-proving acknowledgment (14 V.S.A. §108, recorded one-step from the batch data), so VT is off the
// list (DATA-CONFLICTS row 57). CA and IL (also `none`) and OH come from batch-01 with statute cites;
// DC's `none` (paper wills) and its §18-908 e-will note come from batch-05. The effective `none` set
// is exactly CA, DC, IL, MD, OH.
const NO_SPA: StateCode[] = ['DC', 'MD', 'OH']
// The earlier memo (Nolo, secondary) listed CA/NV/IL/IN as oath states. Batch-01 corrected CA and IL to
// oathRequired: false (attestation clause is only proof: Cal. Prob. Code §8220(b), 755 ILCS 5/6-4(b)).
// Batch-02 settled IN as false (IC 29-1-5-3(b)(2)); batch-03 settled NV as false (NRS 133.040, Head
// 2026-10-08). No state is left unconfirmed, so the list is empty (kept so a future memo claim can be
// parked here as null + TODO instead of being encoded).
const OATH_UNCONFIRMED: StateCode[] = []

const CP: Partial<Record<StateCode, MaritalPropertyRegime>> = {
  AZ: 'community', CA: 'community', ID: 'community', LA: 'community', NV: 'community',
  NM: 'community', TX: 'community', WA: 'community', WI: 'community',
  AK: 'elective-community', TN: 'elective-community', SD: 'elective-community',
  // FL (batch-01, Fla. Stat. §736.1502) and KY (batch-03, KRS 386.620) are elective via the batch data.
  // Every CP state's cites now come from its batch record (statutes, not this memo list): LA arts.
  // 2334/2336, NV NRS 123.220/.250 (batch-03); NM §40-3-8, ID §32-906 (batch-04); AK AS 34.77.030/.100,
  // SD SDCL 55-17-1/-3 (batch-05). A test asserts no effective pack still cites "Community-property list".
}

const EWILL: Partial<Record<StateCode, { note: string; cite?: string; url?: string }>> = {
  CO: { note: 'UEWA enacted (NLRG Jan 2025, secondary).' },
  DC: { note: 'UEWA enacted (NLRG Jan 2025, secondary); D.C. Law 24-296 (2023) amended §18-103 to except Chapter 9 electronic wills.', cite: 'D.C. Code §18-103' },
  ID: { note: 'UEWA enacted (NLRG Jan 2025, secondary).' },
  ND: { note: 'UEWA enacted (NLRG Jan 2025, secondary).' },
  UT: { note: 'UEWA enacted (NLRG Jan 2025, secondary).' },
  WA: { note: 'Uniform Electronic Estate Planning Documents Act (UEEPDA) enacted (NLRG Jan 2025, secondary).' },
  OK: { note: 'Enacted as the Uniform Electronic Estate Planning Documents Act (NLRG Jan 2025, secondary).' },
  KY: { note: 'SB 50 (UEWA) signed 2026-04-13 (Acts Ch. 134). LRC summary says parts are effective 2028-01-01 — effective date not confirmed from act text.', url: 'https://apps.legislature.ky.gov/record/26RS/sb50.html' },
  NV: { note: 'E-will needs the testator’s e-signature plus an authentication characteristic, an electronic notary’s signature and seal, or two attesting witnesses.', cite: 'NRS 133.085', url: 'https://www.leg.state.nv.us/nrs/NRS-133.html' },
  IN: { note: 'Electronic wills statute; audiovisual presence requires attorney/directed-paralegal supervision and an affidavit of compliance.', cite: 'IC 29-1-21-4', url: 'https://law.justia.com/codes/indiana/title-29/article-1/chapter-21/section-29-1-21-4/' },
  FL: { note: 'Electronic wills via remote online notarization.', cite: 'Fla. Stat. §732.522; §117.285' },
  AZ: { note: 'Electronic wills with U.S.-located remote witnesses and an ID copy (research memo; statute cite TODO).' },
}

const REMOTE: Partial<Record<StateCode, { note: string; cite?: string }>> = {
  IN: { note: 'Audiovisual presence allowed if an attorney or directed paralegal supervises, followed by a sworn affidavit of compliance.', cite: 'IC 29-1-21-4' },
  WI: { note: 'Remote witnessing allowed with attorney supervision (holographic research row).', cite: 'Wis. Stat. §853.03' },
  FL: { note: 'Remote witnessing through remote online notarization.', cite: 'Fla. Stat. §117.285' },
  AZ: { note: 'U.S.-located remote witnesses + ID copy (research memo; statute cite TODO).' },
  WA: { note: 'Electronic-presence language present in RCW 11.12.020 (amendment date not reviewed).', cite: 'RCW 11.12.020' },
}

function overridesFor(code: StateCode): PackOverride {
  const o: PackOverride = {}
  if (NO_SPA.includes(code)) {
    o.selfProvingAffidavit = {
      type: 'none',
      cites: [],
      notes: [
        `No self-proving affidavit procedure (${NOLO}). The earlier list of DC, MD, OH and VT was corrected by batch-05: VT has 14 V.S.A. §108, so the no-affidavit states are CA, DC, IL, MD and OH.`,
      ],
    }
  }
  if (OATH_UNCONFIRMED.includes(code)) {
    o.attestation = {
      oathRequired: null,
      oathWording: null,
      cites: [],
      notes: [
        `The earlier research memo (${NOLO}) said the attestation clause needs oath / sworn-declaration wording. Batch-01 did not cover this state and gives no statutory basis, so no oath is encoded.`,
      ],
    }
    o.todos = [
      `attestation.oathRequired: recheck the memo's oath claim against the statute (NRS ch. 133). Not covered by batch-01 or batch-02; those batches corrected the same claim to false for CA, IL and IN.`,
    ]
  }
  if (code === 'LA') {
    o.scopeNotes = {
      always: true,
      reasons: [
        'Louisiana civil-law testament forms (notarial testament, La. C.C. art. 1576; art. 1577 repealed by 2025 La. Acts No. 30) are not modelled by the shared common-law core.',
      ],
    }
    o.execution = {
      notaryRequired: true,
      notaryCites: [{ cite: 'La. C.C. art. 1576', source: RESEARCH_HANDLING }],
    }
  }
  const cp = CP[code]
  if (cp) {
    o.communityProperty = {
      regime: cp,
      note: cp === 'elective-community' ? 'Opt-in community-property regime.' : 'Community-property state.',
      cites: [{ cite: 'Community-property list', source: RESEARCH_HANDLING }],
    }
  }
  const e = EWILL[code]
  if (e) {
    o.electronicWills = {
      status: 'recognized',
      note: e.note,
      cites: [{ cite: e.cite ?? 'statute cite TODO', url: e.url, source: RESEARCH_HANDLING }],
    }
  }
  const r = REMOTE[code]
  if (r) {
    o.remoteWitnessing = {
      status: 'allowed-with-conditions',
      note: r.note,
      cites: [{ cite: r.cite ?? 'statute cite TODO', source: code === 'WI' || code === 'WA' ? RESEARCH_HOLO : RESEARCH_HANDLING }],
    }
  }
  if (code === 'CO') {
    o.witnesses = { notes: ['C.R.S. §15-11-502(1)(c)(II) also allows a notarized (acknowledged) non-holographic will instead of witnesses (holographic research row).'] }
  }
  if (code === 'PA') {
    o.witnesses = {
      notes: [
        '20 Pa.C.S. §2502: a written will signed at the end needs no witnesses (witnesses only for signature by mark or by another); §3132: all wills proved by two competent witnesses at probate (holographic research row). Execution count left null — core default of two witnesses kept for proof.',
      ],
    }
  }
  return o
}

const HEAD = 'Head statute correction 2026-10-08'
const cite = (c: string, url?: string) => ({ cite: c, source: HEAD, ...(url ? { url } : {}) })
const WITNESS_AFFIDAVIT_NOTE =
  'Type witness-affidavit (Head 2026-10-08): only the attesting witnesses swear before an officer; no testator acknowledgment. Researchy recorded it as two-step because the enum had no such value.'

/**
 * Head's statute corrections (14:05 KST, 2026-10-08), applied over the batch record. Each is built from
 * the batch data so batch values are extended, not silently replaced. Logged in
 * docs/research/DATA-CONFLICTS-2026-10-08.md.
 */
const CORRECTIONS: Partial<Record<StateCode, () => PackOverride>> = {
  NY: () => ({
    selfProvingAffidavit: {
      type: 'witness-affidavit',
      notes: [...(BATCH_01.NY?.selfProvingAffidavit?.notes ?? []), WITNESS_AFFIDAVIT_NOTE],
    },
  }),
  WA: () => ({
    selfProvingAffidavit: {
      type: 'witness-affidavit',
      notes: [...(BATCH_02.WA?.selfProvingAffidavit?.notes ?? []), WITNESS_AFFIDAVIT_NOTE],
    },
    electronicWills: {
      note: 'Uniform Electronic Wills Act, RCW 11.12.400 et seq. (2021 c 140), effective 2022-01-01.',
      cites: [cite('RCW 11.12.400 (uniform electronic wills act; eff. 2022-01-01)', 'https://app.leg.wa.gov/RCW/default.aspx?cite=11.12.400')],
    },
    remoteWitnessing: {
      status: 'allowed',
      note: `${BATCH_02.WA?.remoteWitnessing?.note ?? ''} Applies to all wills, paper or electronic.`.trim(),
    },
  }),
  TN: () => ({
    selfProvingAffidavit: {
      type: 'witness-affidavit',
      notes: [...(BATCH_02.TN?.selfProvingAffidavit?.notes ?? []), WITNESS_AFFIDAVIT_NOTE],
    },
  }),
  IN: () => ({
    attestation: { oathRequired: false },
    selfProvingAffidavit: {
      officerRequired: false,
      formLabel:
        'Indiana self-proving clause, IC 29-1-5-3.1(c): signed by the testator and the witnesses; NO notary or officer (penalty-of-perjury wording optional).',
    },
  }),
  AZ: () => ({
    electronicWills: { cites: [cite('A.R.S. §§ 14-2518 to 14-2523'), ...(BATCH_02.AZ?.electronicWills?.cites ?? [])] },
    remoteWitnessing: {
      status: 'allowed-with-conditions',
      note: 'Electronic wills only: witnesses may be in electronic presence if physically in the U.S. No remote witnessing for paper wills (§ 14-2502).',
      cites: [cite('A.R.S. §§ 14-2518 to 14-2523'), ...(BATCH_02.AZ?.remoteWitnessing?.cites ?? [])],
    },
    witnesses: {
      interestedWitnessRule:
        "A beneficiary (devisee) or a beneficiary's relative by blood, marriage or adoption can't witness the will unless the will is self-proved (A.R.S. § 14-2505(B); wills executed on or after 2019-10-01).",
      interestedWitnessCites: [cite('A.R.S. § 14-2505(B)', 'https://www.azleg.gov/ars/14/02505.htm')],
    },
  }),
  CO: () => ({
    electronicWills: { cites: [cite('C.R.S. §§ 15-11-1301 to 15-11-1311'), ...(BATCH_02.CO?.electronicWills?.cites ?? [])] },
    remoteWitnessing: { status: 'allowed-with-conditions' },
    witnesses: { count: 2 },
  }),
  MD: () => ({
    remoteWitnessing: {
      acknowledgmentForm: {
        label:
          'Remote / electronic will acknowledgment — Md. Code, Est. & Trusts § 4-102(c)(5)(iii) (notary form (iii)1 or supervising-attorney form (iii)2).',
        cites: [
          cite('Md. Code, Est. & Trusts § 4-102(c)(5)(iii)', 'https://mgaleg.maryland.gov/mgawebsite/Laws/StatuteText?article=get&section=4-102&enactments=false'),
        ],
        // Leftovers item 6: official text loaded (mgaleg.maryland.gov, read 2026-10-08), so the
        // 'remoteWitnessing.acknowledgmentForm.text' open item is closed (DATA-CONFLICTS row 83).
        text: MD_ET_4_102_C5III_TEXT,
      },
    },
  }),
  MN: () => ({
    scopeNotes: {
      reasons: (BATCH_02.MN?.scopeNotes?.reasons ?? []).map((r) =>
        r?.startsWith('Harmless error') ? 'Harmless error (Minn. Stat. § 524.2-503) applies to documents signed on or after 2020-03-13.' : (r ?? ''),
      ),
    },
  }),
}

const EITHER_NOTE =
  "officerRequired 'either' (Head 2026-10-08): the statute allows a sworn form before an officer OR a declaration under penalty of perjury with no officer. Both options are shown; the statutory wording for each is in batch-03.md but not loaded (the owner to choose)."

/**
 * Head's batch-03 corrections (14:19 KST, 2026-10-08). The other batch-03 fixes (NV oath false, KY e-will
 * date and elective community property, OK §905 cite, LA art. 1576 / C.C.P. art. 2887 / forced heirship)
 * already match the batch-03 record and are asserted in docs/state-pack-checks.mjs.
 */
const CORRECTIONS_03: Partial<Record<StateCode, () => PackOverride>> = {
  NV: () => ({
    selfProvingAffidavit: {
      officerRequired: 'either',
      formLabel:
        'Nevada witness affidavit, NRS 133.050: sworn affidavit of the attesting witnesses before an officer (NRS 133.050(2)) OR declaration of the witnesses under penalty of perjury, no officer (NRS 133.050(3)).',
      notes: [...(BATCH_03.NV?.selfProvingAffidavit?.notes ?? []), EITHER_NOTE],
    },
  }),
  OK: () => ({
    selfProvingAffidavit: {
      officerRequired: 'either',
      formLabel:
        'Oklahoma self-proving, 84 O.S. §55(5): officer certificate sworn by the testator and witnesses (§55(5)(a)) OR declaration of the testator and witnesses under penalty of perjury, no officer (§55(5)(b)).',
      notes: [...(BATCH_03.OK?.selfProvingAffidavit?.notes ?? []), EITHER_NOTE],
    },
  }),
}

/**
 * Head's batch-04 corrections (14:25 KST, 2026-10-08). NM (community + quasi-community property; no
 * harmless error, §45-2-503 reserved) already matches the batch-04 record and is asserted in tests.
 */
const CORRECTIONS_04: Partial<Record<StateCode, () => PackOverride>> = {
  ID: () => ({
    electronicWills: {
      note: 'Uniform Electronic Wills Act, Idaho Code §§ 15-2-1101 to 15-2-1111 (2023 Sess. Laws ch. 104); applies to decedents dying on or after 2020-01-01 (§ 15-2-1111). The official Part 11 index has no § 15-2-1106.',
      cites: [
        cite('Idaho Code §§ 15-2-1101 to 15-2-1111 (2023 Sess. Laws ch. 104)', 'https://legislature.idaho.gov/statutesrules/idstat/Title15/T15CH2/'),
        ...(BATCH_04.ID?.electronicWills?.cites ?? []),
      ],
    },
    remoteWitnessing: {
      status: 'allowed-with-conditions',
      note: "Electronic wills only: witnesses may sign in the testator's electronic presence and must be located in a U.S. state (Idaho Code § 15-2-1105).",
    },
    todos: [
      "remoteWitnessing.note: Head (2026-10-08) says e-will remote witnesses must be located in a U.S. state; batch-04 read § 15-2-1105(1)(c) as 'each must be a resident of a state'. Confirm the statutory wording.",
    ],
  }),
  HI: () => ({
    // Same handling as VA § 64.2-404: pack-level cite + route topic. pack.holographic stays holographicFor('HI').
    sources: [
      ...(BATCH_04.HI?.sources ?? []),
      cite('HRS § 560:2-503 (harmless error; also reaches a defective handwritten will — holographic data itself unchanged)', 'https://www.capitol.hawaii.gov/hrscurrent/Vol12_Ch0501-0588/HRS0560/HRS_0560-0002-0503.htm'),
    ],
  }),
  MS: () => ({
    selfProvingAffidavit: { officerRequired: null },
    todos: [
      'selfProvingAffidavit.officerRequired: unknown (Head 2026-10-08) — real conflict between Miss. Code § 91-7-7 (witness affidavits at execution; no officer named) and § 91-7-9 (substitute for attendance when uncontested; before an oath officer). Do not guess; resolve before use.',
    ],
  }),
  WV: () => ({
    selfProvingAffidavit: {
      formLabel:
        "West Virginia witness affidavit, W. Va. Code § 41-5-15: sworn by the attesting witnesses before an oath officer at the testator's request. It cannot be used if the will is contested (not admissible in a contest).",
    },
  }),
}

const primary = (c: { cite: string; url?: string; source?: string }) => ({ ...c, primary: true })
const markPrimary = (cites: { cite: string; url?: string; source?: string }[] | undefined, match: RegExp) =>
  (cites ?? []).map((c) => (match.test(c.cite) ? primary(c) : c))
const HOLO_LINK_TODO =
  'holographic.cites: the holographic-row source links are Justia (secondary). Researchy’s files have no official link for them, so the official link is TODO (Head 2026-10-08).'
const DC_CODE = (sec: string) => `https://code.dccouncil.gov/us/dc/council/code/sections/${sec}`

/**
 * Head's batch-05 corrections (14:35 KST, 2026-10-08). Items that already match the batch-05 record
 * (VT one-step §108; ME statutory will 18-C M.R.S. §2-517; AK/SD elective CP with statute cites; DC
 * remote allowed-with-conditions) are asserted in docs/state-pack-checks.mjs. WY's out-of-state
 * handwritten-will rule (§2-6-116) is set in scripts/import-holographic.mjs so pack.holographic stays
 * holographicFor('WY'). Logged in docs/research/DATA-CONFLICTS-2026-10-08.md.
 */
const CORRECTIONS_05: Partial<Record<StateCode, () => PackOverride>> = {
  ND: () => ({
    // Same shape as CO's notarized-acknowledgment alternative (C.R.S. § 15-11-502(1)(c)(II)).
    witnesses: {
      notes: [
        "Alternative to witnesses: testator's acknowledgment before a notary (N.D.C.C. § 30.1-08-02(1)(c)(2)); statute-checked (Researchy batch-05).",
      ],
    },
    electronicWills: { cites: markPrimary(BATCH_05.ND?.electronicWills?.cites, /ch\. 30\.1-37/) },
  }),
  UT: () => ({ electronicWills: { cites: markPrimary(BATCH_03.UT?.electronicWills?.cites, /§75-2-1405/) } }),
  DC: () => ({
    electronicWills: {
      cites: [
        primary(cite('D.C. Code ch. 18-9 (§§ 18-901 to 18-911, D.C. Law 24-296)')),
        ...markPrimary(BATCH_05.DC?.electronicWills?.cites, /§18-905/),
        primary(cite('D.C. Code § 18-908 (electronic-will self-proving)', DC_CODE('18-908'))),
      ],
    },
  }),
  VT: () => ({
    todos: [
      'selfProvingAffidavit.statutoryText: 14 V.S.A. § 108 lists the elements of the sworn acknowledgment but prescribes no form (Head 2026-10-08). The shared core model form is shown marked TODO; load or draft Vermont wording before use.',
    ],
  }),
  AR: () => ({
    todos: [`${HOLO_LINK_TODO} Batch-04 notes there is no free official Arkansas code.`],
  }),
  MS: () => ({
    todos: [`${HOLO_LINK_TODO} The row's third link (2020 enrolled SB 2850 on da.mdah.ms.gov) is official; the § 91-5-1 and § 91-7-10 links are Justia.`],
  }),
  NM: () => ({
    todos: [`${HOLO_LINK_TODO} Batch-04 did not check nmonesource.com.`],
  }),
  NY: () => ({
    electronicWills: {
      status: 'enacted-not-yet-effective',
      effectiveDate: '2027-12-12',
    },
  }),
}

/**
 * Polish follow-up (Head, relaying the owner, 2026-10-08): plain wording for remote-witnessing Conditions notes.
 * Each rewrite starts from the batch note and checks it word for word, so a changed batch record fails loudly
 * instead of being overwritten. Meaning and cites are kept; logged in docs/research/DATA-CONFLICTS-2026-10-08.md
 * (rows 74-76). Researchy's batch files are not edited.
 */
const REMOTE_NOTE_PLAIN: Partial<Record<StateCode, { from: string; to: string }>> = {
  // '=' and 'incl.' (NRS 133.088(1)(a), read on leg.state.nv.us 2026-10-08).
  NV: {
    from: "NRS 133.088: audio-video communication = presence 'for purposes of this title', expressly incl. 133.050 witness affidavits and electronic-will proceedings. Paper-will application not confirmed.",
    // Leftovers item 5: the line already lists NRS 133.088 and NRS 133.050(4), so the note no longer repeats them.
    to: "People who can communicate by audio-video communication count as being in each other's presence 'for purposes of this title', expressly including witness affidavits and electronic-will proceedings. Whether this applies to paper wills is not confirmed.",
  },
  // 'route c' / 'route d' are Md. Code, Est. & Trusts § 4-102(c) and (d) (read on mgaleg.maryland.gov 2026-10-08).
  MD: {
    from: 'Testator resident of or located in Maryland; remote witnesses U.S. residents located in the U.S.; supervising attorney (route c) or testator certification before a notary (route d).',
    to: "Testator resident of or located in Maryland; remote witnesses U.S. residents located in the U.S.; either a supervising attorney (§ 4-102(c)) or the testator's certification before a notary (§ 4-102(d)).",
  },
  // 'RON' = remote online notarization (RSMo § 474.550, read on revisor.mo.gov 2026-10-08). Leftovers item 4: the
  // vague 'witness residency/location rule' is RSMo § 474.548.3 (revisor.mo.gov, read 2026-10-08): "a witness to a will
  // shall be a resident of a state and physically located in a state at the time of signing if no self-proving
  // affidavit is signed contemporaneously with the execution of the electronic will."
  MO: {
    from: 'Electronic wills only: witnesses in physical or electronic presence; witness residency/location rule; RON self-proving if fewer than two witnesses physically present.',
    to: 'Electronic wills only: witnesses in physical or electronic presence; if no self-proving affidavit is signed at the same time as the will, each witness must be a resident of a state and physically located in a state when signing; self-proving by remote online notarization if fewer than two witnesses are physically present.',
  },
  // Item 4: the note must not start with "2-way".
  WI: {
    from: "2-way audiovisual 'conscious presence' with a supervising Wisconsin attorney; testator and remote witnesses physically in Wisconsin; paper originals routed to the attorney (§ 853.03(2)(c), 2023 Wis. Act 130).",
    to: "Two-way audiovisual 'conscious presence' with a supervising Wisconsin attorney; testator and remote witnesses physically in Wisconsin; paper originals routed to the attorney (§ 853.03(2)(c), 2023 Wis. Act 130).",
  },
  // Item 5: the note repeated the line's own cite (755 ILCS 6/15-10 (P.A. 102-167, eff. 7-26-21)) at its end.
  IL: {
    from: 'permitted — audio-video attestation of electronic or paper wills; will must designate Illinois as place of execution; witnesses in U.S.; separate signature pages attached within 10 business days — 755 ILCS 6/15-10 (P.A. 102-167, eff. 7-26-21)',
    to: 'permitted — audio-video attestation of electronic or paper wills; will must designate Illinois as place of execution; witnesses in U.S.; separate signature pages attached within 10 business days',
  },
  // Leftovers item 5 (Head 2026-10-08): KY, NH and OK notes repeated cites the § 7 line already lists. The pinpoints
  // (Acts ch. 134 §35(1)(c), RSA 551:2 III, 84 O.S. §905(A)(3)) stay in Researchy's batch record; the line keeps the
  // section-level cites. OK's "(§907(B)(1))" is not on the line, so it stays.
  KY: {
    from: "Electronic wills only: witnesses in the testator's electronic presence must be KY residents physically in KY (Acts ch. 134 §35(1)(c)); paper wills need physical presence (KRS 394.040).",
    to: "Electronic wills only: witnesses in the testator's electronic presence must be KY residents physically in KY; paper wills need physical presence.",
  },
  NH: {
    from: 'Sight-and-sound presence with a notarial officer who is the drafting NH attorney / supervised NH attorney / supervised paralegal; counterparts allowed; wills executed on/after 2020-03-23 (RSA 551:2 III).',
    to: 'Sight-and-sound presence with a notarial officer who is the drafting NH attorney / supervised NH attorney / supervised paralegal; counterparts allowed; wills executed on/after 2020-03-23.',
  },
  OK: {
    from: 'Electronic wills only: witnesses in electronic presence, each a resident of a state and physically in a state at signing (84 O.S. §905(A)(3)); remote online notary for self-proving (§907(B)(1)).',
    to: 'Electronic wills only: witnesses in electronic presence, each a resident of a state and physically in a state at signing; remote online notary for self-proving (§907(B)(1)).',
  },
}
const BATCH_REMOTE_NOTE: Partial<Record<StateCode, () => string | null | undefined>> = {
  NV: () => BATCH_03.NV?.remoteWitnessing?.note,
  MD: () => BATCH_02.MD?.remoteWitnessing?.note,
  MO: () => BATCH_02.MO?.remoteWitnessing?.note,
  WI: () => BATCH_02.WI?.remoteWitnessing?.note,
  IL: () => BATCH_01.IL?.remoteWitnessing?.note,
  KY: () => BATCH_03.KY?.remoteWitnessing?.note,
  NH: () => BATCH_04.NH?.remoteWitnessing?.note,
  OK: () => BATCH_03.OK?.remoteWitnessing?.note,
}
export function plainRemoteNote(code: StateCode): PackOverride | null {
  const fix = REMOTE_NOTE_PLAIN[code]
  if (!fix) return null
  if (BATCH_REMOTE_NOTE[code]?.() !== fix.from) throw new Error(`${code}: batch remoteWitnessing.note changed; recheck the polish rewrite`)
  return { remoteWitnessing: { note: fix.to } }
}

const OH_CODE = (sec: string) => `https://codes.ohio.gov/ohio-revised-code/section-${sec}`
const LEFTOVERS = 'Leftovers follow-up 2026-10-08 (official code read 2026-10-08)'
const lcite = (c: string, url: string) => ({ cite: c, url, source: LEFTOVERS })
// QA F6: no fetched statute requires these questions (R.C. 2107.03 and D.C. Code § 18-103 do not), so the step is
// labelled practice.
const ASK_ALOUD =
  'Ask aloud, with answers audible to the witnesses: (1) Is this your will? (2) Have you read it and do you understand it? (3) Does it dispose of your property as you wish? Then ask the testator to request those persons to act as witnesses (practice).'

/**
 * Leftovers item 1: Ohio and D.C. signing-guide steps, written from the official code (codes.ohio.gov R.C. 2107.03,
 * 2107.06, 2107.07, 2107.15, 2107.18; code.dccouncil.gov §§ 18-103, 18-104, 18-908; all read 2026-10-08 KST, quoted in
 * the PR receipt sources.md). Steps marked "practice" are ceremony practice, not statutory requirements; every step
 * carries a cite or a "(practice)" label (QA F6, state-pack check "QA F6"). Neither
 * jurisdiction has a self-proving affidavit for a paper will, so no step mentions an affidavit or a notary.
 */
const SIGNING_STEPS: Partial<Record<StateCode, string[]>> = {
  OH: [
    'Print the will as one packet; fasten the pages and fill the page-count blank on the signature page (practice). Ohio has no self-proving affidavit, so there is no affidavit to print and no notary is needed.',
    'Gather the testator and at least two competent witnesses, each 18 or older (R.C. 2107.03, 2107.06), in a closed room until the ceremony ends. Prefer disinterested witnesses: a gift to a person who is one of only two witnesses is void, except up to that witness’s intestate share (R.C. 2107.15).',
    ASK_ALOUD,
    'The testator signs at the end of the will, or another person signs for the testator in the testator’s conscious presence and at the testator’s express direction (R.C. 2107.03). For a multipage will, the testator also signs or initials each page for identification while the witnesses can see (practice).',
    'The witnesses must see the testator sign, or hear the testator acknowledge the signature, and then sign the will in the testator’s conscious presence (R.C. 2107.03). Conscious presence means within range of the testator’s senses; sight or sound by telephone, electronic or other distant communication does not count. One witness reads the attestation clause, and the witnesses also sign in each other’s presence and add their addresses (practice; the attestation clause recites it).',
    'No self-proving affidavit: skip that step. An Ohio probate court admits a will on its face, or on the witnesses’ testimony if the court requires it (R.C. 2107.18), so keep each witness’s name and current address with the file.',
    'File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept. The testator may deposit the will with the probate judge of the county where the testator lives, for a $25 fee (R.C. 2107.07).',
  ],
  DC: [
    'Print the will as one packet; fasten the pages and fill the page-count blank on the signature page. The District of Columbia has no self-proving affidavit for a paper will (the § 18-908 procedure is for electronic wills), so there is no affidavit to print and no notary is needed.',
    'Gather the testator and at least two credible witnesses (D.C. Code § 18-103(2)) in a closed room until the ceremony ends. Prefer disinterested witnesses: a gift to an attesting witness is void, except up to that witness’s intestate share (§ 18-104).',
    ASK_ALOUD,
    'The testator signs the will, or another person signs for the testator in the testator’s presence and by the testator’s express direction (§ 18-103(1)). Sign at the end and, for a multipage will, sign or initial each page while the witnesses can see (practice).',
    'The witnesses attest and sign the will in the testator’s presence (§ 18-103(2)). One witness reads the attestation clause, and the witnesses also sign in each other’s presence and add their addresses (practice; the attestation clause recites it).',
    'No self-proving affidavit for a paper will: skip that step (practice; none was found for a paper will, and the § 18-908 self-proving procedure is for electronic wills). Keep each witness’s name and current address with the file in case the witnesses are needed to prove the will at probate.',
    'File a short contemporaneous memo: who was present, questions asked, any odd facts; note where the original is kept (practice).',
  ],
}

/** Display-text rewrites pinned to the batch value (a changed batch record throws instead of being overwritten). */
function pinned<T>(code: StateCode, field: string, actual: T | null | undefined, from: T): T {
  if (actual !== from) throw new Error(`${code}: batch ${field} changed; recheck the leftovers rewrite`)
  return from
}

/**
 * Leftovers follow-up (Head, relaying the owner, 2026-10-08). Logged in docs/research/DATA-CONFLICTS-2026-10-08.md
 * (rows 77-83). Researchy's batch files are not edited.
 */
export function leftoversLayer(code: StateCode): PackOverride | null {
  const o: PackOverride = {}
  const steps = SIGNING_STEPS[code]
  if (steps) o.signingGuideSteps = steps
  if (code === 'OH') {
    // Item 1: 'statute cite TODO' — R.C. 2107.18 is Ohio's proof procedure in place of a self-proving affidavit
    // (same role as MD § 5-303 and CA § 8220). The no-SPA finding itself stays absence-based (batch-01 open item).
    o.selfProvingAffidavit = { cites: [lcite('Ohio Rev. Code § 2107.18', OH_CODE('2107.18'))] }
  }
  if (code === 'MO') {
    // Item 4: spell out RON (RSMo § 474.550: "before a remote online notary … remote online notarization").
    const cites = BATCH_02.MO?.selfProvingAffidavit?.cites ?? []
    pinned(code, 'selfProvingAffidavit.cites[1].cite', cites[1]?.cite, 'RSMo § 474.550 (electronic, RON)')
    o.selfProvingAffidavit = {
      cites: cites.map((c, i) => ({ ...(c as { cite: string; source: string; url?: string }), ...(i === 1 ? { cite: 'RSMo § 474.550 (electronic, remote online notarization)' } : {}) })),
    }
  }
  if (code === 'MA') {
    // Item 4: M.G.L. c. 222 § 28(c) (malegislature.gov, read 2026-10-08): "A notary public shall not use communication
    // technology to notarize … a will, codicil or document purporting to be a will or codicil."
    const reasons = BATCH_02.MA?.scopeNotes?.reasons ?? []
    pinned(code, 'scopeNotes.reasons[1]', reasons[1], 'RON barred for wills (c. 222 § 28(c)).')
    o.scopeNotes = { reasons: reasons.map((r, i) => (i === 1 ? 'Remote online notarization is barred for wills (c. 222 § 28(c)).' : (r ?? ''))) }
    pinned(code, 'remoteWitnessing.note', BATCH_02.MA?.remoteWitnessing?.note, 'No remote-witness statute; RON expressly barred for wills/codicils.')
    o.remoteWitnessing = { note: 'No remote-witness statute; remote online notarization expressly barred for wills/codicils.' }
  }
  return Object.keys(o).length ? o : null
}

/**
 * Signing-guide steps batch 01 (CA, TX, FL, NY, PA, IL, GA, NC, MI): Researchy 2026-10-11. Logged in
 * docs/research/SIGNING-STEPS-BATCH-01-2026-10-11.md. Every step carries a statute cite or a "(practice)" label
 * (state-pack check "Signing batch 01", extending QA F6); Researchy's unverified items stay open todos.
 */
export const SIGNING_STEPS_CHALLENGE_PAGE: StateCode[] = ['CA', 'GA', 'NY']
export const SIGNING_STEPS_CHALLENGE_TODO =
  'Signing-steps batch-01 cites not independently checked: snapshot was a Cloudflare challenge page (keep until Researchy refetches).'

export function signingBatch01Layer(code: StateCode): PackOverride | null {
  const steps = SIGNING_STEPS_BATCH_01[code]
  if (!steps) return null
  return {
    signingGuideSteps: steps,
    todos: [
      ...(SIGNING_STEPS_BATCH_01_UNVERIFIED[code] ?? []).map((t) => `Researchy signing-steps batch-01 unverified list: ${t}`),
      // Head ruling on QA's #6 notes (2026-10-11): Researchy's saved snapshots for these states were Cloudflare
      // challenge pages, so the step cites stay flagged until Researchy refetches them.
      ...(SIGNING_STEPS_CHALLENGE_PAGE.includes(code) ? [SIGNING_STEPS_CHALLENGE_TODO] : []),
    ],
  }
}

/**
 * Signing-guide steps batches 02-05 (the other 39 states; with batch 01, OH/DC and VA every pack has its own steps):
 * Researchy 2026-10-11. Logged in
 * docs/research/SIGNING-STEPS-BATCH-02-05-2026-10-11.md; checked by "Signing batches 02-05".
 */
/** LA step 1 is used as-is: Researchy's all-48 source (2026-10-13) no longer carries the attorney routing. */

export function signingBatch0205Layer(code: StateCode): PackOverride | null {
  const raw = SIGNING_STEPS_BATCH_02_05[code]
  if (!raw) return null
  return {
    signingGuideSteps: raw,
    todos: (SIGNING_STEPS_BATCH_02_05_UNVERIFIED[code] ?? []).map((t) => `Researchy signing-steps batch-02-05 unverified list: ${t}`),
  }
}

function batchLayers(code: StateCode): PackOverride[] {
  const layers: PackOverride[] = []
  for (const [label, data, unverified] of [
    ['batch-01', BATCH_01, BATCH_01_UNVERIFIED],
    ['batch-02', BATCH_02, BATCH_02_UNVERIFIED],
    ['batch-03', BATCH_03, BATCH_03_UNVERIFIED],
    ['batch-04', BATCH_04, BATCH_04_UNVERIFIED],
    ['batch-05', BATCH_05, BATCH_05_UNVERIFIED],
  ] as const) {
    const b = data[code]
    if (!b) continue
    layers.push(b, { todos: (unverified[code] ?? []).map((t) => `Researchy ${label} unverified list: ${t}`) })
  }
  for (const fix of [CORRECTIONS[code], CORRECTIONS_03[code], CORRECTIONS_04[code], CORRECTIONS_05[code]]) if (fix) layers.push(fix())
  const plain = plainRemoteNote(code)
  if (plain) layers.push(plain)
  const leftovers = leftoversLayer(code)
  if (leftovers) layers.push(leftovers)
  const signing01 = signingBatch01Layer(code)
  if (signing01) layers.push(signing01)
  const signing0205 = signingBatch0205Layer(code)
  if (signing0205) layers.push(signing0205)
  if (code === 'DC') layers.push(dcExplanationsLayer())
  layers.push({ completeness: 'full' })
  return layers
}

export const statePacks: StatePack[] = STATE_CODES.filter((c) => c !== 'VA').map((c) =>
  stubPack(c, overridesFor(c), ...batchLayers(c)),
)
