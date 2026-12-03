import { featTakenLevel } from './featChoices'
import { gradedItemBase } from './gradedItems'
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

export function activeMutagen(c: Character) {
  if (!c.systems.includes('pf2e') || !c.activeMutagen) return undefined
  const rules = MUTAGENS[c.activeMutagen]
  const item = rules && c.equipment.find(owned => owned.qty > 0
    && owned.name.replace(/\s*\((?:Lesser|Moderate|Greater|Major)\)$/, '') === c.activeMutagen)
  if (!item) return undefined
  const grade = Math.max(0, GRADES.findIndex(name => item.name.endsWith(`(${name})`)))
  const perfect = c.feats.some(feat => feat.name === 'Perfect Mutagen')
  return { name: c.activeMutagen, grade, rules, bonus: BONUS[grade],
    penalty: perfect ? 0 : rules.penalty, perfect, label: item.name }
}

export const mutantPhysique = (c: Character) => c.feats.some(feat => feat.name === 'Mutant Physique' && featTakenLevel(feat) <= c.level)
const mutantInnervation = (c: Character) => c.feats.some(feat => feat.name === 'Mutant Innervation' && featTakenLevel(feat) <= c.level)
const INNERVATION_SKILLS = ['Deception', 'Diplomacy', 'Intimidation', 'Medicine', 'Nature', 'Performance', 'Religion', 'Survival']

export const ownedMutagens = (c: Character) => [...new Set(c.equipment.filter(item => item.qty > 0)
  .map(item => item.name.replace(/\s*\((?:Lesser|Moderate|Greater|Major)\)$/, '')).filter(name => MUTAGENS[name]))]

const matches = (names: string[] | undefined, stat: string) => !!names?.some(name => name === LORE ? stat.endsWith(LORE) : name === stat)

export function mutagenItemBonus(c: Character, stat: string, kind: 'skill' | 'save' | 'perception') {
  const mutagen = activeMutagen(c)
  if (!mutagen) return undefined
  const { rules } = mutagen
  const extra = kind === 'skill' && (mutagen.name === 'Bestial Mutagen' && mutantPhysique(c) && stat === 'Intimidation'
    || mutagen.name === 'Cognitive Mutagen' && mutantInnervation(c) && INNERVATION_SKILLS.includes(stat))
  const applies = extra || (kind === 'skill' ? matches(rules.itemSkills, stat)
    : kind === 'save' ? matches(rules.itemSaves, stat) : !!rules.itemPerception)
  return applies ? { source: mutagen.label, value: mutagen.bonus } : undefined
}

export function mutagenPenalty(c: Character, stat: string, kind: 'skill' | 'save' | 'perception') {
  const mutagen = activeMutagen(c)
  if (!mutagen?.penalty) return undefined
  const { rules } = mutagen
  const applies = kind === 'skill' ? matches(rules.penaltySkills, stat)
    : kind === 'save' ? matches(rules.penaltySaves, stat) : !!rules.penaltyPerception
  return applies ? { source: `${mutagen.label} (drawback)`, value: mutagen.penalty } : undefined
}

export function mutagenAttackModifiers(c: Character, ranged: boolean, unarmed: boolean, finesse: boolean, dexterity: boolean) {
  const mutagen = activeMutagen(c)
  if (!mutagen) return { item: 0, penalty: 0, source: '' }
  const { rules } = mutagen
  const item = rules.itemAttack === 'unarmed' && unarmed || rules.itemAttack === 'dexterity' && (dexterity || ranged || finesse)
    ? mutagen.bonus : 0
  return { item, penalty: rules.penaltyAttack ? mutagen.penalty : 0, source: mutagen.label }
}

export function mutagenArmorClass(c: Character) {
  const mutagen = activeMutagen(c)
  const value = mutagen?.rules.armorClass?.[mutagen.grade]
  return mutagen && value ? { source: mutagen.label, value, dexCap: 2 } : undefined
}

export function mutagenTemporaryHp(c: Character) {
  const mutagen = activeMutagen(c)
  const value = mutagen?.rules.temporaryHp?.[mutagen.grade]
  return mutagen && value ? { source: mutagen.label, value } : undefined
}

export function mutagenSpeed(c: Character) {
  const mutagen = activeMutagen(c)
  const value = mutagen?.rules.speed?.[mutagen.grade]
  return mutagen && value ? { source: mutagen.label, value } : undefined
}

export function mutagenDamage(c: Character) {
  const mutagen = activeMutagen(c)
  return mutagen?.rules.claws ? { claw: mutagen.rules.claws[mutagen.grade], jaws: mutagen.rules.jaws![mutagen.grade],
    grade: mutagen.grade } : undefined
}
