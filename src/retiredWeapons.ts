import type { Character, OwnedWeapon } from './types'

export const isRetiredShadowpiercerDancerSpear = (name: string) =>
  /^shadow\s*piercer\s*\(?dancer['’]s\s+spear\)?$/i.test(name)

export const isRetiredSlarpPlasmaCaster = (name: string) =>
  /^(?:(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) )?SLARP Plasma Caster$/i.test(name)

export const isRetiredSlarpPlasmaCasterId = (id: string) =>
  /^homebrew:slarp-plasma-caster(?::(?:commercial|tactical|advanced|superior|elite|ultimate|paragon))?$/.test(id)

export function retireSlarpPlasmaCasterContent<T extends { id: string; updatedAt: number; deleted?: boolean }>(entry: T): T {
  return isRetiredSlarpPlasmaCasterId(entry.id) && !entry.deleted
    ? { ...entry, deleted: true, updatedAt: Math.max(Date.now(), entry.updatedAt + 1) } : entry
}

export function removeRetiredSlarpPlasmaCaster<T extends {
  updatedAt: number
  weapons?: OwnedWeapon[]
  equipment?: Character['equipment']
}>(character: T): T {
  const weapons = character.weapons?.filter(weapon => !isRetiredSlarpPlasmaCaster(weapon.name) && !isRetiredSlarpPlasmaCasterId(weapon.id))
  const equipment = character.equipment?.filter(item => !isRetiredSlarpPlasmaCaster(item.name))
  if (weapons?.length === character.weapons?.length && equipment?.length === character.equipment?.length) return character
  return { ...character, ...(weapons ? { weapons } : {}), ...(equipment ? { equipment } : {}),
    updatedAt: Math.max(Date.now(), character.updatedAt + 1) }
}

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
