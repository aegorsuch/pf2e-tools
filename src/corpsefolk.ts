export const CORPSEFOLK_CANTRIPS = ['Forbidding Ward', 'Stabilize']
export const CORPSEFOLK_ATTACKS = ['Claws', 'Teeth']
export const CORPSEFOLK_LINEAGE_FEATS = new Set(['Biting Corpsefolk', 'Partial Corpsefolk', 'Shambling Corpsefolk'])
export const corpsefolkAttackChoice = (choice: string) => choice === 'Claw' ? 'Claws' : choice === 'Jaws' ? 'Teeth' : choice
export const corpsefolkAttackName = (choice?: string) =>
  choice === 'Claws' || choice === 'Claw' ? 'Claw' : choice === 'Teeth' || choice === 'Jaws' ? 'Jaws' : undefined
export const CREATIVE_COMBAT_TRAITS = ['Backstabber', 'Backswing', 'Concussive', 'Disarm', 'Forceful', 'Parry', 'Shove', 'Sweep', 'Trip']
export const CREATIVE_COMBAT_CHOICES = CREATIVE_COMBAT_TRAITS.flatMap((first, index) =>
  CREATIVE_COMBAT_TRAITS.slice(index + 1).map(second => `${first}, ${second}`))

export function creativeCombatTraits(choice?: string) {
  return choice && CREATIVE_COMBAT_CHOICES.includes(choice) ? choice.split(', ') : []
}

export const CORPSEFOLK_KNIFE_NAME = 'Corpsefolk Knife'
export const CORPSEFOLK_KNIFE_PREFIX = 'corpsefolk-knife:'
export const CORPSEFOLK_DAGGER_NAME = 'Corpsefolk Dagger'
export const CORPSEFOLK_DAGGER_PREFIX = 'corpsefolk-dagger:'
export const isCorpsefolkKnife = (id: string) => id.startsWith(CORPSEFOLK_KNIFE_PREFIX)
export const isCorpsefolkDagger = (id: string) => id.startsWith(CORPSEFOLK_DAGGER_PREFIX)
export const isCorpsefolkCreatedWeapon = (id: string) => isCorpsefolkKnife(id) || isCorpsefolkDagger(id)
