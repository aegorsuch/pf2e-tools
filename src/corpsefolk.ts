export const CORPSEFOLK_CANTRIPS = ['Forbidding Ward', 'Stabilize']
export const CORPSEFOLK_ATTACKS = ['Claw', 'Jaws']
export const CREATIVE_COMBAT_TRAITS = ['Backstabber', 'Backswing', 'Concussive', 'Disarm', 'Forceful', 'Parry', 'Shove', 'Sweep', 'Trip']
export const CREATIVE_COMBAT_CHOICES = CREATIVE_COMBAT_TRAITS.flatMap((first, index) =>
  CREATIVE_COMBAT_TRAITS.slice(index + 1).map(second => `${first}, ${second}`))

export function creativeCombatTraits(choice?: string) {
  return choice && CREATIVE_COMBAT_CHOICES.includes(choice) ? choice.split(', ') : []
}

export const CORPSEFOLK_KNIFE_NAME = 'Corpsefolk Knife'
export const CORPSEFOLK_KNIFE_PREFIX = 'corpsefolk-knife:'
export const isCorpsefolkKnife = (id: string) => id.startsWith(CORPSEFOLK_KNIFE_PREFIX)
