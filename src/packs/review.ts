/**
 * The owner's rulings that close specific open research items (relayed by Head).
 */
import type { StateCode } from './schema'

/**
 * The owner's rulings that close a specific open item (relayed by Head). Each entry names the pack, the
 * field, and the open-item text it closed; docs/state-pack-checks.mjs asserts the item is gone and the
 * ruling is logged in docs/research/DATA-CONFLICTS-2026-10-08.md.
 */
export const CONFIRMED_RULINGS = [
  {
    code: 'VA',
    field: 'explanations.contest',
    ruling: 'Case-law wording confirmed (Womble v. Gunter; Keener v. Keener; Hunter v. Hunter; Butler v. Stegmaier). No statute.',
    confirmedBy: 'owner',
    date: '2026-10-08',
    relayedBy: 'Head',
    closed: [
      'FLAG FOR OWNER: explanations.contest (us-va.ts todo)',
      'Researchy batch-01 unverified list item 7: "No-contest enforceability (explanations.contest) not verified."',
    ],
    dataConflictsRow: 70,
  },
] as const satisfies readonly {
  code: StateCode
  field: string
  ruling: string
  confirmedBy: 'owner'
  date: string
  relayedBy: string
  closed: readonly string[]
  dataConflictsRow: number
}[]
