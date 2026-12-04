import type { Character, ContentEntry, OwnedWeapon, ThaumaturgeImplement } from './types'
import { abilityMod, activeFeatsNamed, apexSkillBonus, conditionPenalty, equippedHands, equippedShield, ownedWeapons,
  proficiencyBonus, totalHandCapacity, weaponHands, weaponHeld } from './builder'
import { mutagenItemBonus, mutagenPenalty } from './mutagens'

export const THAUMATURGE_IMPLEMENTS: readonly ThaumaturgeImplement[] =
  ['Amulet', 'Bell', 'Censer', 'Chalice', 'Lantern', 'Mirror', 'Regalia', 'Shield', 'Tome', 'Wand', 'Weapon']
export const isThaumaturge = (c: Character) => c.className === 'Thaumaturge' && c.systems.includes('pf2e') && c.level >= 1
export const thaumaturgeImplementSlots = (c: Character) => isThaumaturge(c) ? c.level >= 15 ? 3 : c.level >= 5 ? 2 : 1 : 0
export function thaumaturgeImplements(c: Character) {
  const selected: ThaumaturgeImplement[] = []
  for (const name of (c.thaumaturge?.implements ?? []).slice(0, thaumaturgeImplementSlots(c)))
    if (name && THAUMATURGE_IMPLEMENTS.includes(name) && !selected.includes(name)) selected.push(name)
  return selected
}
export function thaumaturgeImplementRank(c: Character, name: ThaumaturgeImplement) {
  const selected = thaumaturgeImplements(c)
  const index = selected.indexOf(name)
  if (index < 0) return 0
  const adept = c.level >= 7 && (index < 2 && (c.level >= 11 || c.thaumaturge?.adept === name)
    || index === 2 && activeFeatsNamed(c, 'Intense Implement').length > 0)
  return adept && c.level >= 17 && c.thaumaturge?.paragon === name ? 3 : adept ? 2 : 1
}
export function thaumaturgeImplementHands(c: Character) {
  return thaumaturgeImplements(c).filter(name => name !== 'Weapon' && name !== 'Shield' && c.thaumaturge?.held?.includes(name)).length
}
export function heldThaumaturgeImplements(c: Character, entries: ContentEntry[]) {
  if (equippedHands(c, entries) > totalHandCapacity(c)) return []
  return thaumaturgeImplements(c).filter(name => {
    if (name === 'Weapon') return ownedWeapons(c, entries).some(weapon => weapon.id === c.thaumaturge?.weaponId
      && weaponHands(entries, weapon, c) === 1 && weaponHeld(c, entries, weapon))
    if (name === 'Shield') return !!c.thaumaturge?.shieldId && equippedShield(c)?.id === c.thaumaturge.shieldId
    return !!c.thaumaturge?.held?.includes(name)
  })
}
export const esotericLoreRank = (level: number) => level >= 15 ? 4 : level >= 7 ? 3 : level >= 3 ? 2 : level >= 1 ? 1 : 0
export function thaumaturgeSkillSlots(c: Character) {
  return isThaumaturge(c) ? [9, 17].filter(level => level <= c.level).map(level => ({
    key: `thaumaturge:${level}`, level, skills: ['Arcana', 'Nature', 'Occultism', 'Religion'],
  })) : []
}
export function thaumaturgeTomeTrainings(c: Character) {
  const rank = thaumaturgeImplementRank(c, 'Tome')
  if (!rank) return []
  const ranks = rank >= 3 ? [4, 4] : rank >= 2 ? c.level >= 9 ? [3, 3] : [3, 2]
    : c.level >= 5 ? [2, 2] : c.level >= 3 ? [2, 1] : [1, 1]
  const used = new Set<string>()
  return ranks.map((rank, index) => {
    const choice = c.thaumaturge?.tomeSkills?.[index]?.trim()
    const skill = choice && !used.has(choice) ? choice : undefined
    if (skill) used.add(skill)
    return { feat: { name: 'Tome', type: 'Class Feature', level: 1, slot: `thaumaturge:tome:${index}` },
      rank, ...(skill ? { skill } : {}) }
  })
}
export function thaumaturgeEmpowerment(c: Character, entries: ContentEntry[], weapon: OwnedWeapon, dice: number) {
  if (!isThaumaturge(c) || c.thaumaturge?.otherHeldItem || !heldThaumaturgeImplements(c, entries).length
    || (weaponHands(entries, weapon, c) ?? 2) > 1) return 0
  const shield = equippedShield(c)
  if (shield && (!thaumaturgeImplements(c).includes('Shield') || shield.id !== c.thaumaturge?.shieldId)) return 0
  const held = ownedWeapons(c, entries).filter(candidate => weaponHands(entries, candidate, c) !== 0 && weaponHeld(c, entries, candidate))
  if (held.some(candidate => weaponHands(entries, candidate, c) !== 1) || held.length > 1) return 0
  return 2 * dice
}
export function regaliaSkillBonus(c: Character, entries: ContentEntry[], skill: string, rank: number) {
  return ['Deception', 'Diplomacy', 'Intimidation'].includes(skill) && heldThaumaturgeImplements(c, entries).includes('Regalia')
    ? thaumaturgeImplementRank(c, 'Regalia') >= 2 && rank >= 3 ? 2 : 1 : 0
}
export function regaliaDamageBonus(c: Character, entries: ContentEntry[]) {
  return thaumaturgeImplementRank(c, 'Regalia') >= 2 && heldThaumaturgeImplements(c, entries).includes('Regalia')
    ? c.level >= 17 ? 4 : c.level >= 11 ? 3 : 2 : 0
}
export function thaumaturgeWand(c: Character) {
  const rank = thaumaturgeImplementRank(c, 'Wand')
  if (!rank) return undefined
  const count = rank >= 3 ? 3 : rank >= 2 ? 2 : 1
  const types = rank >= 3 ? ['cold', 'electricity', 'fire'] as const
    : [...new Set(c.thaumaturge?.wandTypes ?? [])].slice(0, count)
  return { dice: 3 + Math.floor((c.level - 1) / 2), sides: c.thaumaturge?.wandBoost ? 6 : 4,
    range: rank >= 3 ? 180 : rank >= 2 ? 120 : 60, types }
}
export function thaumaturgeChalice(c: Character) {
  const rank = thaumaturgeImplementRank(c, 'Chalice')
  const empowered = rank >= 2 && !!c.thaumaturge?.chaliceEmpowered
  const intensified = c.level >= 9 && c.thaumaturge?.intensified === 'Chalice'
  return { sip: (empowered ? 2 * c.level : Math.max(3, c.level)) + (intensified ? c.level : 0),
    drain: (empowered ? 5 : 3) * c.level + (intensified ? 2 * c.level : 0) }
}
const DC_BY_LEVEL = [13, 14, 15, 16, 18, 19, 20, 22, 23, 24, 26, 27, 28, 30, 31, 32, 34, 35, 36, 38, 39, 40, 42, 44, 46, 48, 50]
export const exploitVulnerabilityDC = (level: number) => DC_BY_LEVEL[Math.max(0, Math.min(26, Math.trunc(level) + 1))]
export function exploitVulnerabilityResult(die: number, bonus: number, dc: number) {
  const total = die + bonus
  const degree = total >= dc + 10 ? 3 : total >= dc ? 2 : total <= dc - 10 ? 0 : 1
  return (['Critical Failure', 'Failure', 'Success', 'Critical Success'] as const)[Math.max(0, Math.min(3, degree + (die === 20 ? 1 : die === 1 ? -1 : 0)))]
}
export const personalAntithesisWeakness = (c: Character) => 2 + Math.floor(c.level / 2)
export function rollExploitVulnerability(bonus: number, dc: number) {
  const die = Math.floor(Math.random() * 20) + 1
  return { die, result: exploitVulnerabilityResult(die, bonus, dc) }
}
export const scrollThaumaturgy = (c: Character) => c.systems.includes('pf2e') && activeFeatsNamed(c, 'Scroll Thaumaturgy').length > 0
export function thaumaturgePrerequisiteFeatures(c: Character) {
  if (!isThaumaturge(c)) return []
  return ['Exploit Vulnerability', 'mortal weakness', 'personal antithesis',
    'Exploit Vulnerability mortal weakness', 'Exploit Vulnerability personal antithesis',
    ...(thaumaturgeImplements(c).some(name => ['Amulet', 'Bell', 'Weapon', 'Shield'].includes(name))
      ? ['an implement that grants a reaction'] : [])]
}
export function esotericLoreBaseBonus(c: Character, entries: ContentEntry[] = []) {
  const skin = activeFeatsNamed(c, 'Tattooed Historian Dedication').length > 0
    || entries.some(entry => entry.name === 'Storied Skin' && !entry.deleted)
      && c.equipment.some(item => item.name === 'Storied Skin' && item.qty > 0)
  const item = Math.max(mutagenItemBonus(c, 'Esoteric Lore', 'skill', entries)?.value ?? 0,
    apexSkillBonus(c, 'Esoteric Lore'), skin ? 1 : 0)
  return abilityMod(c.abilities.cha) + proficiencyBonus(esotericLoreRank(c.level), c.level) + item
    - conditionPenalty(c, 'cha') - (mutagenPenalty(c, 'Esoteric Lore', 'skill', entries)?.value ?? 0)
}
