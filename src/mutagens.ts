import { featTakenLevel } from './featChoices'
import { gradedItemBase } from './gradedItems'
import { ENERGY_MUTAGEN_TYPES, energyMutagenType } from './energyMutagen'
import type { Character, ContentEntry } from './types'

const GRADES = ['Lesser', 'Moderate', 'Greater', 'Major'] as const
const BONUS = [1, 2, 3, 4]
const LORE = 'Lore'

interface MutagenRules {
  itemSkills?: string[]
  itemSaves?: string[]
  itemPerception?: boolean
  itemAttack?: 'unarmed' | 'dexterity'
  penalty: number
  penaltySkills?: string[]
  penaltySaves?: string[]
  penaltyPerception?: boolean
  penaltyAttack?: boolean
  armorClass?: number[]
  temporaryHp?: number[]
  speed?: number[]
  claws?: string[]
  jaws?: string[]
}

const RECALL = ['Arcana', 'Crafting', 'Occultism', 'Society', LORE]

export const MUTAGENS: Record<string, MutagenRules> = {
  ...Object.fromEntries(ENERGY_MUTAGEN_TYPES.map(type => [`Energy Mutagen (${type})`, { penalty: 5 }])),
  'Bestial Mutagen': { itemSkills: ['Athletics'], itemAttack: 'unarmed', penalty: 2,
    penaltySaves: ['Reflex'], penaltySkills: ['Acrobatics', 'Stealth'],
    claws: ['1d4', '2d6', '3d8', '4d8'], jaws: ['1d6', '2d8', '3d10', '4d10'] },
  'Cognitive Mutagen': { itemSkills: RECALL, penalty: 2, penaltySkills: ['Athletics', 'Acrobatics'], penaltyAttack: true },
  'Drakeheart Mutagen': { itemPerception: true, penalty: 1, penaltySaves: ['Will', 'Reflex'], armorClass: [4, 5, 6, 7] },
  'Juggernaut Mutagen': { itemSaves: ['Fortitude'], penalty: 2, penaltySaves: ['Will'], penaltyPerception: true,
    temporaryHp: [5, 10, 30, 45] },
  'Quicksilver Mutagen': { itemSkills: ['Acrobatics', 'Stealth', 'Thievery'], itemSaves: ['Reflex'], itemAttack: 'dexterity',
    penalty: 2, penaltySaves: ['Fortitude'], speed: [5, 10, 15, 20] },
  'Serene Mutagen': { itemSkills: ['Medicine', 'Nature', 'Religion', 'Survival'], itemSaves: ['Will'], itemPerception: true, penalty: 0 },
  'Silvertongue Mutagen': { itemSkills: ['Deception', 'Diplomacy', 'Intimidation', 'Performance'], penalty: 2, penaltySkills: RECALL },
}

export const isSupportedMutagen = (entry: ContentEntry) => entry.systems.includes('pf2e')
  && entry.traits.some(trait => trait.toLowerCase() === 'mutagen') && !!MUTAGENS[gradedItemBase(entry)]

export function canUseTwoMutagens(c: Character, entries: ContentEntry[] = []) {
  if (!c.systems.includes('pf2e') || c.className !== 'Alchemist' || c.level < 13) return false
  if (c.feats.some(feat => feat.name === 'Versatile Researcher' && feat.choice === 'Mutagenist'
    && featTakenLevel(feat) <= c.level)) return true
  if (c.subclass !== undefined) return c.subclass === 'Mutagenist'
  const raw = c.imported?.raw
  const build = raw && typeof raw === 'object' && 'build' in raw ? raw.build : raw
  const specials = build && typeof build === 'object' && 'class' in build && build.class === c.className
    && 'specials' in build && Array.isArray(build.specials) ? build.specials : []
  const names = new Set([...c.feats.flatMap(feat => [feat.name, ...(feat.name === 'Versatile Researcher' ? [] : [feat.choice])]), ...specials])
  return entries.filter(entry => entry.kind === 'subclass' && !entry.deleted && entry.data.class === 'Alchemist'
    && entry.systems.some(system => c.systems.includes(system)) && names.has(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name))[0]?.name === 'Mutagenist'
}

function resolveMutagen(c: Character, name: string) {
  const rules = MUTAGENS[name]
  const item = rules && c.equipment.find(owned => owned.qty > 0
    && owned.name.replace(/\s*\((?:Lesser|Moderate|Greater|Major)\)$/, '') === name)
  if (!item) return undefined
  const grade = Math.max(0, GRADES.findIndex(name => item.name.endsWith(`(${name})`)))
  const perfect = c.feats.some(feat => feat.name === 'Perfect Mutagen' && featTakenLevel(feat) <= c.level)
  return { name, grade, rules, bonus: BONUS[grade],
    penalty: perfect ? 0 : rules.penalty, perfect, label: item.name }
}

export function activeMutagens(c: Character, entries: ContentEntry[] = []) {
  if (!c.systems.includes('pf2e')) return []
  const names = [c.activeMutagen, ...(canUseTwoMutagens(c, entries) ? [c.additionalActiveMutagen] : [])]
  return [...new Set(names)].flatMap(name => name ? resolveMutagen(c, name) ?? [] : [])
}

export const activeMutagen = (c: Character, entries: ContentEntry[] = []) => activeMutagens(c, entries)[0]

export function mutagenChange(c: Character, entries: ContentEntry[], name: string, active: boolean) {
  let names = activeMutagens(c, entries).map(mutagen => mutagen.name).filter(current => current !== name)
  const energy = energyMutagenType(name)
  if (active && energy) names = names.filter(current => !energyMutagenType(current))
  if (active && !canUseTwoMutagens(c, entries)) names = [name]
  else if (active && names.length < 2) names.push(name)
  return { activeMutagen: names[0], additionalActiveMutagen: names[1],
    ...(energy ? { energyMutagenBenefitsEnded: false, energyMutagenMinutes: 60 } : {}) }
}

export function activeEnergyMutagen(c: Character, entries: ContentEntry[] = []) {
  const mutagen = activeMutagens(c, entries).find(item => energyMutagenType(item.name))
  const type = mutagen && energyMutagenType(mutagen.name)
  if (!mutagen || !type) return undefined
  const minutes = Math.max(0, Math.min(60, Math.floor(c.energyMutagenMinutes ?? 60)))
  return { ...mutagen, type, benefitsEnded: !!c.energyMutagenBenefitsEnded,
    resistance: [5, 10, 15, 20][mutagen.grade], damage: ['1', '1d4', '1d6', '2d6'][mutagen.grade],
    minutes, breathDice: mutagen.grade >= 2 ? Math.min(4, Math.floor(minutes / 10)) * (mutagen.grade === 3 ? 3 : 2) : 0,
    breathDC: mutagen.grade === 3 ? 32 : 25 }
}

export function energyMutagenWeaknesses(c: Character, entries: ContentEntry[] = []) {
  const mutagen = activeEnergyMutagen(c, entries)
  return mutagen && !mutagen.perfect ? ENERGY_MUTAGEN_TYPES.filter(type => type !== mutagen.type)
    .map(damage => ({ damage, value: 5, source: `${mutagen.label} (drawback)` })) : []
}

export const mutantPhysique = (c: Character) => c.feats.some(feat => feat.name === 'Mutant Physique' && featTakenLevel(feat) <= c.level)
const mutantInnervation = (c: Character) => c.feats.some(feat => feat.name === 'Mutant Innervation' && featTakenLevel(feat) <= c.level)
const INNERVATION_SKILLS = ['Deception', 'Diplomacy', 'Intimidation', 'Medicine', 'Nature', 'Performance', 'Religion', 'Survival']

export const ownedMutagens = (c: Character) => [...new Set(c.equipment.filter(item => item.qty > 0)
  .map(item => item.name.replace(/\s*\((?:Lesser|Moderate|Greater|Major)\)$/, '')).filter(name => MUTAGENS[name]))]

const matches = (names: string[] | undefined, stat: string) => !!names?.some(name => name === LORE ? stat.endsWith(LORE) : name === stat)

export function mutagenItemBonus(c: Character, stat: string, kind: 'skill' | 'save' | 'perception', entries: ContentEntry[] = []) {
  return activeMutagens(c, entries).flatMap(mutagen => {
    const { rules } = mutagen
    const extra = kind === 'skill' && (mutagen.name === 'Bestial Mutagen' && mutantPhysique(c) && stat === 'Intimidation'
      || mutagen.name === 'Cognitive Mutagen' && mutantInnervation(c) && INNERVATION_SKILLS.includes(stat))
    const applies = extra || (kind === 'skill' ? matches(rules.itemSkills, stat)
      : kind === 'save' ? matches(rules.itemSaves, stat) : !!rules.itemPerception)
    return applies ? [{ source: mutagen.label, value: mutagen.bonus }] : []
  }).sort((a, b) => b.value - a.value)[0]
}

export function mutagenPenalty(c: Character, stat: string, kind: 'skill' | 'save' | 'perception', entries: ContentEntry[] = []) {
  const penalties = activeMutagens(c, entries).filter(mutagen => mutagen.penalty && (kind === 'skill' ? matches(mutagen.rules.penaltySkills, stat)
    : kind === 'save' ? matches(mutagen.rules.penaltySaves, stat) : !!mutagen.rules.penaltyPerception))
  return penalties.length ? { source: penalties.map(mutagen => `${mutagen.label} (drawback)`).join('; '),
    value: penalties.reduce((sum, mutagen) => sum + mutagen.penalty, 0) } : undefined
}

export function mutagenAttackModifiers(c: Character, ranged: boolean, unarmed: boolean, finesse: boolean, dexterity: boolean, entries: ContentEntry[] = []) {
  const mutagens = activeMutagens(c, entries)
  const bonuses = mutagens.filter(({ rules }) => rules.itemAttack === 'unarmed' && unarmed
    || rules.itemAttack === 'dexterity' && (dexterity || ranged || finesse)).sort((a, b) => b.bonus - a.bonus)
  const drawbacks = mutagens.filter(mutagen => mutagen.rules.penaltyAttack && mutagen.penalty)
  return { item: bonuses[0]?.bonus ?? 0, penalty: drawbacks.reduce((sum, mutagen) => sum + mutagen.penalty, 0),
    source: bonuses[0]?.label ?? '', penaltySource: drawbacks.map(mutagen => mutagen.label).join('; ') }
}

export function mutagenArmorClass(c: Character, entries: ContentEntry[] = []) {
  const mutagen = activeMutagens(c, entries).find(item => item.rules.armorClass)
  const value = mutagen?.rules.armorClass?.[mutagen.grade]
  return mutagen && value ? { source: mutagen.label, value, dexCap: 2 } : undefined
}

export const ABLATIVE_PLATINGS = ['Ablative Armor Plating', 'Ablative Shield Plating'] as const
const PLATING_HP: Record<string, number> = { Lesser: 5, Moderate: 10, Greater: 20, Major: 30, True: 40 }

export function ownedPlatings(c: Character) {
  return ABLATIVE_PLATINGS.flatMap(name => {
    const item = c.equipment.find(owned => owned.qty > 0 && owned.name.startsWith(name))
    const grade = /\((Lesser|Moderate|Greater|Major|True)\)$/.exec(item?.name ?? '')?.[1] ?? 'Lesser'
    return item ? [{ name, label: item.name, value: PLATING_HP[grade] }] : []
  })
}

export const activePlatings = (c: Character) => ownedPlatings(c).filter(plating => c.activeFeatEffects?.includes(plating.name))

export function mutagenTemporaryHp(c: Character, entries: ContentEntry[] = []) {
  const mutagen = activeMutagens(c, entries).find(item => item.rules.temporaryHp)
  const value = mutagen?.rules.temporaryHp?.[mutagen.grade]
  return mutagen && value ? { source: mutagen.label, value } : undefined
}

export function mutagenSpeed(c: Character, entries: ContentEntry[] = []) {
  const mutagen = activeMutagens(c, entries).find(item => item.rules.speed)
  const value = mutagen?.rules.speed?.[mutagen.grade]
  return mutagen && value ? { source: mutagen.label, value } : undefined
}

export function mutagenDamage(c: Character, entries: ContentEntry[] = []) {
  const mutagen = activeMutagens(c, entries).find(item => item.rules.claws)
  return mutagen?.rules.claws ? { claw: mutagen.rules.claws[mutagen.grade], jaws: mutagen.rules.jaws![mutagen.grade],
    grade: mutagen.grade } : undefined
}
