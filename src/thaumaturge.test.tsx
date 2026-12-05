import { Children, isValidElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { mapAonHits } from './aon'
import { armorClass, automaticFeatGrants, classDifficultyClass, effectiveWeapon, featPrerequisiteChecker, ranksAt,
  temporarySkillTrainings, weaponAttack, weaponRanks } from './builder'
import { dailyCraftingSources } from './dailyCrafting'
import { familiarSelection } from './familiarAbilities'
import { SkillsSection } from './SkillsSection'
import { OwnedScrollSpell } from './ScrollsSection'
import { ThaumaturgeFeatures, thaumaturgeBuildChoices } from './ThaumaturgeFeatures'
import { ClassChoiceSlot } from './ClassChoiceSlot'
import { esotericLoreBaseBonus, exploitVulnerabilityDC, exploitVulnerabilityResult, heldThaumaturgeImplements,
  personalAntithesisWeakness, regaliaDamageBonus, regaliaSkillBonus, thaumaturgeChalice, thaumaturgeImplementRank,
  thaumaturgeImplements, thaumaturgeSkillSlots, thaumaturgeTomeTrainings, thaumaturgeWand } from './thaumaturge'
import type { Character, ContentEntry, OwnedWeapon } from './types'
import snapshot from '../public/data/aon-pf2e.json?raw'

const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
const entries = mapAonHits(hits.filter(hit => hit._source?.class === 'Thaumaturge'
  || hit._source?.category === 'implement' || hit._source?.name === 'Thaumaturge'
  || ['Rapier', 'Greatsword', 'Fireball', 'Esoteric Warden', 'Dubious Knowledge', 'Scroll Thaumaturgy'].includes(String(hit._source?.name))), 'pf2e')
const base: Character = { id: 'thaumaturge', name: 'Thaumaturge', className: 'Thaumaturge', systems: ['pf2e'], level: 1,
  abilities: { str: 14, dex: 14, con: 12, int: 10, wis: 10, cha: 18 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
const feat = (name: string, level = 1) => ({ name, level, type: 'Class Feat' })
const weapon: OwnedWeapon = { id: 'rapier', name: 'Rapier', potency: 0, striking: 0, runes: [] }

it.each([[1, 1, 17], [3, 2, 19], [7, 3, 23], [9, 3, 27], [15, 4, 33], [17, 4, 37]])(
  'automates Charisma Esoteric Lore and class DC at level %i', (level, rank, dc) => {
    const c = { ...base, level }
    expect(ranksAt(c, entries)['Esoteric Lore']).toBe(rank)
    expect(esotericLoreBaseBonus(c)).toBe(level + rank * 2 + 4)
    expect(classDifficultyClass(c, entries)).toBe(dc)
    expect(automaticFeatGrants(c, entries)).toContainEqual({ name: 'Dubious Knowledge', source: 'Esoteric Lore', level: 1 })
  })

it('gives Thaumaturge the imported weapon proficiency progression', () => {
  for (const [level, rank] of [[1, 1], [5, 2], [13, 3]]) {
    expect(weaponRanks({ ...base, level }, entries).Martial).toBe(rank)
  }
  const c = { ...base, level: 15 }
  expect(ranksAt(c, entries, 7)['Esoteric Lore']).toBe(2)
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={entries} save={() => {}} part="skills" />)
  const row = html.slice(html.indexOf('Esoteric Lore'))
  expect(row.slice(0, row.indexOf('skill-row', 1))).toContain('<small>Charisma</small>')
})

it('gates distinct implement slots and adept/paragon benefits by level and Intense Implement', () => {
  const c: Character = { ...base, thaumaturge: { implements: ['Weapon', 'Tome', 'Wand'], adept: 'Tome', paragon: 'Tome' } }
  expect(thaumaturgeImplements(c)).toEqual(['Weapon'])
  expect(thaumaturgeImplementRank({ ...c, level: 5 }, 'Tome')).toBe(1)
  expect(thaumaturgeImplementRank({ ...c, level: 7 }, 'Tome')).toBe(2)
  expect(thaumaturgeImplementRank({ ...c, level: 11 }, 'Weapon')).toBe(2)
  expect(thaumaturgeImplementRank({ ...c, level: 17 }, 'Tome')).toBe(3)
  expect(thaumaturgeImplementRank({ ...c, level: 18 }, 'Wand')).toBe(1)
  expect(thaumaturgeImplementRank({ ...c, level: 18, feats: [feat('Intense Implement', 18)] }, 'Wand')).toBe(2)
  expect(thaumaturgeImplements({ ...c, level: 20, thaumaturge: { implements: ['Tome', 'Tome', 'Weapon'] } })).toEqual(['Tome', 'Weapon'])
})

it('keeps Tome temporary skills out of permanent ranks and feat prerequisites', () => {
  const c: Character = { ...base, level: 17, thaumaturge: { implements: ['Tome'], adept: 'Tome',
    paragon: 'Tome', tomeSkills: ['Crafting', 'Medicine'] } }
  expect(thaumaturgeTomeTrainings(c).map(training => training.rank)).toEqual([4, 4])
  expect(temporarySkillTrainings(c, entries)).toEqual(expect.arrayContaining([
    expect.objectContaining({ skill: 'Crafting', rank: 4 }), expect.objectContaining({ skill: 'Medicine', rank: 4 }),
  ]))
  expect(ranksAt(c, entries).Crafting ?? 0).toBe(0)
  const requirement: ContentEntry = { ...entries.find(entry => entry.kind === 'feat')!, name: 'Requires Crafting',
    data: { prerequisite: 'master in Crafting' }, level: 7 }
  expect(featPrerequisiteChecker(c, entries)(requirement).missing).toContain('master in Crafting')
  expect(thaumaturgeTomeTrainings({ ...c, level: 3 }).map(training => training.rank)).toEqual([2, 1])
})

it('grants only magical-skill increases at levels 9 and 17', () => {
  const c: Character = { ...base, level: 17, skillIncreases: { 'thaumaturge:9': 'Arcana', 'thaumaturge:17': 'Religion' } }
  expect(thaumaturgeSkillSlots(c)).toHaveLength(2)
  expect(ranksAt(c, entries).Arcana).toBeGreaterThanOrEqual(2)
  expect(ranksAt({ ...c, skillIncreases: { 'thaumaturge:9': 'Athletics' } }, entries).Athletics ?? 0).toBe(0)
  expect(thaumaturgeSkillSlots({ ...c, level: 8 })).toEqual([])
})

it('requires valid implement and weapon hands for empowerment and grants weapon critical specialization', () => {
  const c: Character = { ...base, level: 5, weapons: [weapon], thaumaturge: { implements: ['Weapon'], weaponId: weapon.id } }
  expect(heldThaumaturgeImplements(c, entries)).toEqual(['Weapon'])
  const attack = weaponAttack(c, entries, effectiveWeapon(c, entries, weapon))
  expect(attack.additionalDamage).toContainEqual(expect.objectContaining({ source: "Implement's Empowerment", value: '4' }))
  expect(attack.criticalSpecialization).toBe(true)
  expect(weaponAttack({ ...c, thaumaturge: { ...c.thaumaturge, otherHeldItem: true } }, entries, weapon).additionalDamage)
    .not.toContainEqual(expect.objectContaining({ source: "Implement's Empowerment" }))
  const twoHanded = { ...weapon, name: 'Greatsword' }
  expect(weaponAttack({ ...c, weapons: [twoHanded] }, entries, twoHanded).additionalDamage)
    .not.toContainEqual(expect.objectContaining({ source: "Implement's Empowerment" }))
})

it('calculates Exploit Vulnerability degrees, rank-based weakness, and critical-failure AC penalty', () => {
  expect(exploitVulnerabilityDC(1)).toBe(15)
  expect(exploitVulnerabilityDC(20)).toBe(40)
  expect(exploitVulnerabilityResult(20, 7, 20)).toBe('Critical Success')
  expect(exploitVulnerabilityResult(1, 7, 15)).toBe('Critical Failure')
  expect(personalAntithesisWeakness({ ...base, level: 20 })).toBe(12)
  expect(armorClass({ ...base, thaumaturge: { exploitOffGuard: true } }, entries)).toBe(armorClass(base, entries) - 2)
  const warden = entries.find(entry => entry.name === 'Esoteric Warden')!
  expect(featPrerequisiteChecker({ ...base, level: 2 }, entries)(warden)).toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...base, className: 'Fighter', level: 2 }, entries)(warden))
    .toEqual({ missing: ['Exploit Vulnerability'], manual: [] })
})

it('scales wand, chalice, and held regalia benefits without granting effects from unheld implements', () => {
  const c: Character = { ...base, level: 17, thaumaturge: { implements: ['Wand', 'Chalice', 'Regalia'],
    adept: 'Wand', paragon: 'Wand', held: ['Regalia'], wandTypes: ['cold', 'fire'], wandBoost: true } }
  expect(thaumaturgeWand(c)).toMatchObject({ dice: 11, sides: 6, range: 180, types: ['cold', 'electricity', 'fire'] })
  expect(thaumaturgeChalice(c)).toEqual({ sip: 17, drain: 51 })
  expect(regaliaSkillBonus(c, entries, 'Diplomacy', 3)).toBe(1)
  expect(regaliaDamageBonus(c, entries)).toBe(0)
  const adept = { ...c, feats: [feat('Intense Implement', 18)], level: 18 }
  expect(regaliaSkillBonus(adept, entries, 'Diplomacy', 3)).toBe(2)
  expect(regaliaDamageBonus(adept, entries)).toBe(4)
  expect(regaliaDamageBonus({ ...adept, thaumaturge: { ...adept.thaumaturge, held: [] } }, entries)).toBe(0)
})

it('reuses familiar feat progression and scroll/talisman esoterica preparations', () => {
  expect(familiarSelection(base).familiar).toBe(false)
  const c: Character = { ...base, level: 20, feats: [
    feat('Familiar'), feat('Enhanced Familiar', 2), feat('Incredible Familiar', 8),
    feat('Scroll Thaumaturgy'), feat('Scroll Esoterica', 6), feat('Elaborate Scroll Esoterica', 12), feat('Grand Scroll Esoterica', 18),
    feat('Talisman Esoterica', 2), feat('Elaborate Talisman Esoterica', 8), feat('Elaborate Talisman Esoterica', 14),
  ] }
  expect(familiarSelection(c)).toMatchObject({ familiar: true, dailyAbilityLimit: 6 })
  expect(dailyCraftingSources(c, entries)).toEqual(expect.arrayContaining([
    expect.objectContaining({ name: 'Scroll Esoterica', ranks: [1, 2, 3, 4, 5, 6, 7] }),
    expect.objectContaining({ name: 'Talisman Esoterica', count: 6, maxLevel: 10 }),
  ]))
})

it('casts all-tradition owned scrolls with the Thaumaturge class DC and Charisma', () => {
  const spell = entries.find(entry => entry.name === 'Fireball' && entry.kind === 'spell')!
  const c: Character = { ...base, level: 9, feats: [feat('Scroll Thaumaturgy')],
    equipment: [{ name: '3rd-rank Scroll', qty: 1, scrollSpell: spell.id }] }
  const item: ContentEntry = { ...spell, kind: 'item', name: '3rd-rank Scroll', id: 'scroll' }
  const html = renderToStaticMarkup(<OwnedScrollSpell c={c} entries={entries} save={() => {}} index={0} entry={item} />)
  expect(html).toContain('aria-label="Cast scroll Fireball"')
  expect(html).not.toContain('aria-label="Cast scroll Fireball" disabled')
  expect(html.replace(/<[^>]*>/g, ' ')).toMatch(/Reflex[^A-Za-z]*DC[^0-9]*27/i)
})

type Control = { 'aria-label'?: string; name?: string; children?: ReactNode; onClick?: () => void; onRoll?: () => void;
  onChange?: (event: { target: { value: string } }) => void }
function control(node: ReactNode, label: string): Control | undefined {
  for (const child of Children.toArray(node)) if (isValidElement<Control>(child)) {
    if (child.props['aria-label'] === label || child.props.name === label) return child.props
    const nested = control(child.props.children, label)
    if (nested) return nested
  }
}
  it('keeps critical-failure off-guard until next turn and recharges boosted wand after the following turn', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0)
    let c: Character = { ...base, level: 9, thaumaturge: { implements: ['Wand'], held: ['Wand'],
      wandTypes: ['fire'], wandBoost: true, target: 'Goblin', targetLevel: 9 } }
    const tree = () => ThaumaturgeFeatures({ c, entries, save: patch => { c = { ...c, ...patch } } })
    try {
      control(tree(), 'Roll Exploit Vulnerability')!.onClick!()
      expect(c.thaumaturge).toMatchObject({ exploitUsed: true, exploitOffGuard: true, exploitResult: 'Critical Failure' })
      control(tree(), 'Exploit Vulnerability target')!.onChange!({ target: { value: 'Skeleton' } })
      expect(c.thaumaturge?.exploitOffGuard).toBe(true)
      control(tree(), 'Fling Magic')!.onRoll!()
      expect(c.thaumaturge).toMatchObject({ wandBoost: false, wandRecharge: 2 })
      control(tree(), 'Next Thaumaturge turn')!.onClick!()
      expect(c.thaumaturge).toMatchObject({ exploitOffGuard: false, exploitUsed: false, wandRecharge: 1 })
      control(tree(), 'Next Thaumaturge turn')!.onClick!()
      expect(c.thaumaturge?.wandRecharge).toBe(0)
    } finally { random.mockRestore() }
  })
it('persists implement choices and renders class controls with official rule descriptions', () => {
  let c: Character = { ...base, level: 15 }
  const tree = () => ThaumaturgeFeatures({ c, entries, save: patch => { c = { ...c, ...patch } } })
  const choose = (label: string, value: string) => {
    const find = (node: ReactNode): boolean => Children.toArray(node).some(child => {
      if (!isValidElement<Parameters<typeof ClassChoiceSlot>[0] & { children?: ReactNode }>(child)) return false
      if (child.type === ClassChoiceSlot && child.props.label === label) { child.props.onChange(value); return true }
      return find(child.props.children)
    })
    expect(find(thaumaturgeBuildChoices({ c, entries, save: patch => { c = { ...c, ...patch } } })
      .map(row => row.control))).toBe(true)
  }
  choose('First Implement', 'Tome')
  choose('Second Implement', 'Wand')
  expect(c.thaumaturge?.implements).toEqual(['Tome', 'Wand'])
  const html = renderToStaticMarkup(tree())
  expect(html).not.toContain('Third Implement')
  expect(thaumaturgeBuildChoices({ c, entries, save: () => {} }).map(row => row.level)).toEqual([1, 5, 15])
  expect(html).toContain('Tome (Adept)')
  expect(html).toContain('Wand (Adept)')
  expect(html).toContain('Tome skill 1')
})
