import { STATE_CODES } from './schema'
import type { PackId, StateCode, StatePack } from './schema'
import { statePacks } from './states'
import { usVaPack } from './us-va'

export * from './schema'
export { validateStatePack } from './validatePack'

/** Registry: exactly one pack per state + DC, keyed by pack id. */
export const packs = Object.fromEntries(
  [usVaPack, ...statePacks].map((p) => [p.id, p]),
) as Record<PackId, StatePack>

export const packsByCode = Object.fromEntries(
  Object.values(packs).map((p) => [p.code, p]),
) as Record<StateCode, StatePack>

export function isPackId(id: unknown): id is PackId {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(packs, id)
}

export function getPack(id: PackId): StatePack {
  const p = packs[id]
  if (!p) throw new Error(`Unknown state pack: ${String(id)}`)
  return p
}

export function getPackByCode(code: StateCode): StatePack {
  return packsByCode[code]
}

/** Packs sorted by jurisdiction name (for selectors). */
export function listPacks(): StatePack[] {
  return STATE_CODES.map((c) => packsByCode[c]).sort((a, b) => a.name.localeCompare(b.name))
}
