import { equipmentDisplayName } from './equipmentGroups'
import type { Damage } from './SpellDamage'
import type { Character, ContentEntry } from './types'

export const POTION_ENERGIES = ['Acid', 'Cold', 'Electricity', 'Fire', 'Sonic'] as const
const ENERGY_POTIONS = ['Energy Breath Potion', 'Potion of Retaliation']
const HEALING: Record<string, [number, number]> = {
  Minor: [1, 0], Lesser: [2, 5], Moderate: [3, 10], Greater: [6, 20], Major: [8, 30],
}
const ELIXIR_HEALING: Record<string, [number, number]> = {
  Minor: [1, 0], Lesser: [3, 6], Moderate: [5, 12], Greater: [7, 18], Major: [8, 21], True: [10, 27],
}
const RETALIATION: Record<string, [number, number]> = {
  Minor: [0, 0], Lesser: [1, 4], Moderate: [2, 4], Greater: [3, 6], Major: [4, 8],
}
const BREATH: Record<string, [number, number]> = { Lesser: [4, 23], Moderate: [6, 29], Greater: [10, 37] }
const ROARING: Record<string, [number, number]> = { Lesser: [4, 24], Moderate: [6, 30], Greater: [10, 38] }

function potionParts(name: string) {
  const label = equipmentDisplayName(name)
  const grade = /\s+\((Minor|Lesser|Moderate|Greater|Major|True)\)$/.exec(label)?.[1]
  const typed = label.replace(/\s+\((Minor|Lesser|Moderate|Greater|Major|True)\)$/, '')
  const energy = POTION_ENERGIES.find(type => typed.endsWith(`(${type})`))
  const family = energy ? typed.slice(0, -energy.length - 3) : typed
  return { label, family, grade, energy }
}

export function potionFormulaName(name: string) {
  const { family } = potionParts(name)
  return ENERGY_POTIONS.includes(family) ? family : name
}

export function energyPotionTypes(name: string) {
  const { family } = potionParts(name)
  return family === 'Energy Breath Potion' ? POTION_ENERGIES
    : family === 'Potion of Retaliation' ? POTION_ENERGIES.slice(0, 4) : []
}

export const untypedEnergyPotion = (name: string) =>
  energyPotionTypes(name).length > 0 && !potionParts(name).energy

export function potionVariants(entry: ContentEntry): ContentEntry[] {
  if (entry.kind !== 'item' || !entry.systems.includes('pf2e') || !untypedEnergyPotion(entry.name)) return []
  const { family } = potionParts(entry.name)
  return energyPotionTypes(entry.name).map(energy => ({
    ...entry, id: `${entry.id}:energy:${energy.toLowerCase()}`,
    name: entry.name.replace(family, `${family} (${energy})`),
    traits: [...new Set([...entry.traits, energy])],
    data: { ...entry.data, potion_energy: energy },
  }))
}

export function potionRoll(name: string, selectedEnergy = ''): Damage | undefined {
  const { family, grade, energy } = potionParts(name)
  if (family === 'Healing Potion') {
    const healing = HEALING[grade ?? 'Minor']
    return healing && { label: 'Healing', dice: healing[0], sides: 8, bonus: healing[1], type: 'HP' }
  }
  if (family === 'Elixir of Life') {
    const healing = ELIXIR_HEALING[grade ?? 'Minor']
    return healing && { label: 'Healing', dice: healing[0], sides: 6, bonus: healing[1], type: 'HP' }
  }
  if (family === 'Potion of Retaliation') {
    const damage = RETALIATION[grade ?? 'Minor']
    return damage && { label: 'Damage', dice: damage[0], sides: damage[1],
      ...(damage[0] === 0 ? { bonus: 1 } : {}), type: (energy ?? selectedEnergy).toLowerCase() || 'energy' }
  }
  if (family === 'Energy Breath Potion' || family === 'Roaring Potion') {
    const damage = (family === 'Roaring Potion' ? ROARING : BREATH)[grade ?? 'Lesser']
    const type = family === 'Roaring Potion' ? 'sonic' : (energy ?? selectedEnergy).toLowerCase() || 'energy'
    const line = type === 'acid' || type === 'electricity'
    return damage && { label: 'Damage', dice: damage[0], sides: family === 'Roaring Potion' ? 4 : 6, type,
      note: `${line ? '30-foot line' : '15-foot cone'}; DC ${damage[1]} ${type === 'sonic' ? 'Fortitude' : 'Reflex'}; once every 1d4 rounds` }
  }
}

export function potionEffect(name: string) {
  const potion = potionParts(name)
  const { family, grade } = potion
  if (family === 'Oak Potion' && !grade
    || family === "Cheetah's Elixir" && (!grade || ['Lesser', 'Moderate', 'Greater'].includes(grade))
    || ['Potion of Swimming', 'Potion of Flying'].includes(family) && (!grade || grade === 'Greater')
    || ['Roaring Potion', ...ENERGY_POTIONS].includes(family)) return potion
}

export function activePotionEffects(c: Character) {
  return c.systems.includes('pf2e') ? (c.activeFeatEffects ?? []).flatMap(name => potionEffect(name) ?? []) : []
}

export function availablePotionEffects(c: Character) {
  if (!c.systems.includes('pf2e')) return []
  const names = [...c.equipment.filter(item => item.qty > 0).map(item => item.name),
    ...Object.values(c.dailyItemPreparations ?? {}).flatMap(items =>
      items.flatMap(item => item && item.remaining > 0 ? [item.name] : [])),
    ...(c.activeFeatEffects ?? [])]
  return [...new Map(names.flatMap(name => {
    const effect = potionEffect(name)
    return effect ? [[effect.label, effect] as const] : []
  })).values()]
}

export function potionChange(c: Character, name: string, active: boolean): Partial<Character> {
  const effect = potionEffect(name)
  if (!effect) throw new Error(`Unsupported potion effect: ${name}`)
  return { activeFeatEffects: [
    ...(c.activeFeatEffects ?? []).filter(current => potionEffect(current)?.family !== effect.family),
    ...(active ? [effect.label] : []),
  ] }
}
