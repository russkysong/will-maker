/**
 * Prenup pack type (cut WM-2026-10-11-prenup-and-review, A6). A prenup pack is a new pack type next to
 * the will StatePack: it reuses the shared SourceCite shape, and every rule carries its cite.
 * Rules are data plus code in ./matter.ts, never prose-only.
 */
import type { SourceCite, StateCode } from '../packs/schema'

export type PrenupRuleId = 'ca-1615c2B-7-day' | 'ca-1615c3-language' | 'ca-1612c-support-counsel' | 'ca-1615c1-counsel-advisement'

export interface PrenupRule {
  id: PrenupRuleId
  /** Short statement of what the code enforces (our paraphrase, not statute text). */
  summary: string
  cite: SourceCite
  /** Verbatim official text the rule rests on (fetched from leginfo; see docs/research/ca-prenup/). */
  officialText: string
  /** Interpretation choices the code makes that the owner must confirm. */
  openQuestions: string[]
}

export interface PrenupPack {
  kind: 'prenup'
  code: StateCode
  name: string
  /** Timezone used to count calendar days for the signing clock. */
  clockTimeZone: string
  signingWaitCalendarDays: number
  rules: Record<PrenupRuleId, PrenupRule>
  /** Clauses a CA prenup review expects (B3). */
  sources: SourceCite[]
  todos: string[]
}

export const NOT_SUPPORTED_YET = 'Not supported yet'
