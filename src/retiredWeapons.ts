import type { Character, OwnedWeapon } from './types'

export const isRetiredShadowpiercerDancerSpear = (name: string) =>
  /^shadow\s*piercer\s*\(?dancer['’]s\s+spear\)?$/i.test(name)

export function removeRetiredShadowpiercerDancerSpear<T extends {
  updatedAt: number
  weapons?: OwnedWeapon[]
  equipment?: Character['equipment']
}>(character: T): T {
  const weapons = character.weapons?.filter(weapon => !isRetiredShadowpiercerDancerSpear(weapon.name))
  const equipment = character.equipment?.filter(item => !isRetiredShadowpiercerDancerSpear(item.name))
  if (weapons?.length === character.weapons?.length && equipment?.length === character.equipment?.length) return character
  return { ...character, ...(weapons ? { weapons } : {}), ...(equipment ? { equipment } : {}),
    updatedAt: Math.max(Date.now(), character.updatedAt + 1) }
}
