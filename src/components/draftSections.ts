export const DRAFT_SECTIONS = [
  ['matter', 'Matter'], ['family', 'Family'], ['fiduciaries', 'Fiduciaries'], ['gifts', 'Gifts'],
  ['contingency', 'Contingency'], ['contest', 'Contest'], ['closing', 'Signing'], ['holographic', 'Handwritten'], ['planning', 'Planning'],
] as const

export function issueSection(id: string): string {
  if (/^holo|holographic/.test(id)) return 'holographic'
  if (/testator/.test(id)) return 'matter'
  if (/executor|guardian|property|trust/.test(id)) return 'fiduciaries'
  if (/gift|residue|charity/.test(id) && id !== 'ultimate-fallback') return 'gifts'
  if (/nominal|contest/.test(id)) return 'contest'
  if (/debt|mortgage|personal|custom|funeral/.test(id)) return 'planning'
  return 'contingency'
}

