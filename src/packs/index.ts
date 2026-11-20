import type { JurisdictionPack, PackId } from './schema'
import { usUpcCorePack } from './us-upc-core'
import { usVaPack } from './us-va'
import { usDcPack } from './us-dc'

export * from './schema'

export const packs: Record<PackId, JurisdictionPack> = {
  'us-va': usVaPack,
  'us-dc': usDcPack,
  'us-upc-core': usUpcCorePack,
}

export function getPack(id: PackId): JurisdictionPack {
  return packs[id]
}
