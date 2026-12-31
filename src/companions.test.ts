import { describe, expect, it, onTestFinished } from 'vitest'
import { parseCompanion } from './aonQuery'
import { automaticCompanionEquipment, companionItemName, CONSTRUCT_COMPANION_ENTRY, CONSTRUCT_COMPANION_NAME, constructCompanionAdvancement } from './companions'
import { eligibleFeats, featChoiceOptions, featSelectionPrerequisiteChecker } from './builder'
import { bardingOptions, companionAdvancement, companionAdvancementFor, companionStats, equippedBarding, faithfulSteedChange, minionFerocity, specializationOptions } from './companions'
import { homebrewCompanions } from './supplemental'
import { BEASTMASTER_FEATS } from './beastmasterFeats'
import type { Character, ContentEntry } from './types'
import { getSettings, updateSettings } from './settings'

const entry = (kind: ContentEntry['kind'], name: string, data: ContentEntry['data'] = {}, level = 1, traits: string[] = []): ContentEntry => ({
  id: `${kind}:${name}`, systems: ['pf2e'], kind, source: 'official', name, level, traits, description: '', data, effects: [], updatedAt: 1,
})
const bear = entry('companion', 'Bear', {
  hp: 8, size: 'Small', strength: 3, dexterity: 2, constitution: 2, intelligence: -4, wisdom: 1, charisma: 0, skill: 'Intimidation',
  speed_raw: '35 feet', companion_attacks: 'jaws|1d8 piercing|;claw|1d6 Slashing|agile',
})
const base: Character = {
  id: 'c', systems: ['pf2e'], name: 'T', level: 4, className: 'Druid',
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const feat = (name: string, choice?: string, slot?: string) => ({ name, type: 'Class Feat', level: 4, choice, slot })
const useIndividualMinionSpeeds = () => {
  const previous = getSettings().minionHighestSpeeds
  onTestFinished(() => updateSettings({ minionHighestSpeeds: previous }))
  updateSettings({ minionHighestSpeeds: false })
}

describe('animal companions', () => {
  it('shrinks a larger companion to Small with Shrink Companion', () => {
    const medium = entry('companion', 'Wolf', { ...bear.data, size: 'Medium' })
    const shrunk: Character = { ...base, level: 4, companions: [{ id: 'w', type: 'Wolf', name: '' }],
      activeSpells: ['Shrink Companion'], shrinkCompanionId: 'w', spells: [{ name: 'Shrink Companion', rank: 2, cantrip: false }] }
    expect(companionStats(shrunk, [medium], 'Wolf', { mature: false, specializations: [] }, 'w')!.size).toBe('Small')
    expect(companionStats({ ...shrunk, activeSpells: [] }, [medium], 'Wolf', { mature: false, specializations: [] }, 'w')!.size).toBe('Medium')
  })

  it('scales Wyvern stinger poison with damage dice without changing other attacks', () => {
    const wyvern = entry('companion', 'Wyvern', { ...bear.data,
      companion_attacks: 'stinger|1d6 piercing plus poison|;jaws|1d8 piercing|' })
    const damage = (companion: ContentEntry, mature: boolean) =>
      companionStats(base, [companion], companion.name, { mature, specializations: [] })!.attacks.map(attack => attack.damage)
    expect(damage(wyvern, false)).toEqual(['1d6+3 Piercing + 2 Poison', '1d8+3 Piercing'])
    expect(damage(wyvern, true)).toEqual(['2d6+4 Piercing + 3 Poison', '2d8+4 Piercing'])
    const explicit = { ...wyvern, data: { ...wyvern.data, companion_attacks: 'stinger|1d6 piercing plus 1 poison|' } }
    expect(damage(explicit, true)).toEqual(['2d6+4 Piercing + 3 Poison'])
    expect(damage({ ...wyvern, name: 'Giant Wasp' }, false)[0]).toBe('1d6+3 Piercing + 2 Poison')
    const other = { ...explicit, name: 'Other' }
    expect(damage(other, true)).toEqual(['2d6+4 Piercing + 2 Poison'])
  })

  it('applies Badger Rage damage and AC only to the active badger', () => {
    const badger = { ...bear, id: 'badger', name: 'Badger',
      data: { ...bear.data, companion_attacks: 'jaws|1d8 piercing|;claw|1d6 slashing|agile;tail|1d4 Bludgeoning|' } }
    const riding = { ...badger, id: 'riding', name: 'Riding Badger' }
    const c: Character = { ...base, companions: [
      { id: 'a', type: 'Badger', name: 'A', badgerRageActive: true },
      { id: 'b', type: 'Riding Badger', name: 'B' },
      { id: 'c', type: 'Bear', name: 'C', badgerRageActive: true },
    ] }
    const entries = [badger, riding, bear]
    const stats = (character: Character, type: string, id: string) => companionStats(character, entries, type, undefined, id)!
    const active = stats(c, 'Badger', 'a')
    const inactive = stats({ ...c, companions: c.companions!.map(companion => ({ ...companion, badgerRageActive: false })) }, 'Badger', 'a')
    expect(active.ac).toBe(inactive.ac - 1)
    expect(active.attacks.map(attack => attack.damage)).toEqual(['1d8+7 Piercing', '1d6+5 Slashing', '1d4+3 Bludgeoning'])
    expect(inactive.attacks.map(attack => attack.damage)).toEqual(['1d8+3 Piercing', '1d6+3 Slashing', '1d4+3 Bludgeoning'])
    expect(stats(c, 'Riding Badger', 'b').badgerRage).toBe(false)
    const mounted = { ...c, companions: c.companions!.map(companion =>
      companion.id === 'b' ? { ...companion, badgerRageActive: true } : companion) }
    expect(stats(mounted, 'Riding Badger', 'b').attacks[0].damage).toBe('1d8+7 Piercing')
    expect(stats(c, 'Bear', 'c').badgerRage).toBe(false)
    expect(stats(c, 'Bear', 'c').attacks[0].damage).toBe('1d8+3 Piercing')
    expect(stats(c, 'Riding Badger', 'a').badgerRage).toBe(false)
    const bite = { ...badger, data: { ...badger.data, companion_attacks: 'bite|1d8 Piercing|' } }
    expect(companionStats(c, [bite], 'Badger', undefined, 'a')!.attacks[0].damage).toBe('1d8+7 Piercing')
    const enlarged: Character = { ...c, level: 8, spells: [{ name: 'Enlarge Companion', rank: 2, cantrip: false }],
      activeSpells: ['Enlarge Companion'], enlargeCompanionId: 'a' }
    const advancement = { mature: true, advanced: 'Nimble', specializations: [] }
    const boosted = companionStats(enlarged, entries, 'Badger', advancement, 'a')!
    const notRaging = companionStats({ ...enlarged, companions: enlarged.companions!.map(companion =>
      ({ ...companion, badgerRageActive: false })) }, entries, 'Badger', advancement, 'a')!
    expect(boosted.enlarge?.damage).toBe(4)
    expect(boosted.attacks[0].badgerRageDamage).toBe(4)
    expect(boosted.attacks[0].damage).toBe(notRaging.attacks[0].damage.replace(/\+(\d+)/, (_, n: string) => `+${Number(n) + 4}`))
    expect(boosted.ac).toBe(notRaging.ac - 1)
  })

  it('grants companion gear at item levels and upgrades paw guards without changing saved gear', () => {
    const previous = getSettings().automaticGear
    onTestFinished(() => updateSettings({ automaticGear: previous }))
    updateSettings({ automaticGear: true })
    const items = ['Steadyfoot Tassel', 'Hosteling Statuette', 'Alacritous Horseshoes',
      'Alacritous Horseshoes (Greater)', 'Swiftmount Saddle', 'Collar of Empathy']
      .map(name => entry('item', name, { item_subcategory: 'Companion Items' }))
    const companion = { id: 'bear', type: 'Bear', name: '',
      equipment: { Shoes: { entryId: items[2].id, name: items[2].name, qty: 1 } } }
    const c: Character = { ...base, companions: [companion] }
    const names = (level: number) => automaticCompanionEquipment({ ...c, level }, items, companion).map(item => item.entry.name)
    expect(names(1)).toEqual([])
    expect(names(2)).toEqual(['Steadyfoot Tassel'])
    expect(names(4)).toEqual(['Steadyfoot Tassel', 'Hosteling Statuette'])
    expect(names(7)).toEqual(['Steadyfoot Tassel', 'Hosteling Statuette', 'Alacritous Horseshoes'])
    expect(automaticCompanionEquipment({ ...c, level: 7 }, items, companion, true).map(item => item.entry.name)).toContain('Swiftmount Saddle')
    expect(names(9)).toContain('Collar of Empathy')
    expect(names(14)).toContain('Alacritous Horseshoes (Greater)')
    expect(names(13)).toContain('Alacritous Horseshoes')
    expect(companionItemName('Bear', 'Alacritous Horseshoes (Greater)')).toBe('Alacritous Paw Guards (Greater)')
    expect(companionItemName('Horse', 'Alacritous Horseshoes')).toBe('Alacritous Horseshoes')
    for (const bird of ['Skeletal Bird of Prey', 'Vulture', 'Terror Bird'])
      expect(companionItemName(bird, 'Alacritous Horseshoes (Greater)')).toBe('Alacritous Talon Guards (Greater)')
    expect(companionItemName('Bird', 'Alacritous Horseshoes (Greater)')).toBe('Alacritous Wing Guards (Greater)')
    expect(companionItemName('Wyvern', 'Alacritous Horseshoes (Greater)')).toBe('Alacritous Wing Guards (Greater)')
    expect(companionItemName('Giant Wasp', 'Steadyfoot Tassel')).toBe('Steadywing Tassel')
    expect(companionItemName('Wyvern', 'Steadyfoot Tassel')).toBe('Steadywing Tassel')
    expect(companionItemName('Giant Wasp', 'Alacritous Horseshoes (Greater)')).toBe('Alacritous Wing Guards (Greater)')
    expect(companionItemName('Forest Griffon', 'Alacritous Horseshoes (Greater)')).toBe('Alacritous Wing Guards (Greater)')
    const stats = companionStats({ ...c, level: 14 }, [bear, ...items], 'Bear')!
    expect(stats.speed).toBe('45 feet')
    expect(stats.skills.find(skill => skill.name === 'Athletics')?.note).toContain('+3 circumstance bonus')
    expect(automaticCompanionEquipment({ ...c, level: 20, systems: ['sf2e'] }, items, companion)).toEqual([])
    expect(automaticCompanionEquipment({ ...c, level: 20 }, items, { ...companion, type: CONSTRUCT_COMPANION_NAME })).toEqual([])
    expect(automaticCompanionEquipment({ ...c, level: 20 }, items.map(item => ({ ...item, deleted: true })), companion)).toEqual([])
    expect(companion.equipment.Shoes.name).toBe('Alacritous Horseshoes')
    updateSettings({ automaticGear: false })
    expect(names(20)).toEqual([])
  })

  it('keeps automatic companion gear source order and refreshes it when the catalog changes', () => {
    const previous = getSettings().automaticGear
    onTestFinished(() => updateSettings({ automaticGear: previous }))
    updateSettings({ automaticGear: true })
    const companion = { id: 'bear', type: 'Bear', name: '' }
    const first = entry('item', 'Steadyfoot Tassel', { item_subcategory: 'Companion Items' })
    const items: ContentEntry[] = [
      { ...first, id: 'deleted', deleted: true },
      { ...first, id: 'starfinder', systems: ['sf2e'] },
      { ...first, id: 'wrong-category', data: {} },
      first, { ...first, id: 'later' },
    ]
    const c = { ...base, level: 2, companions: [companion] }
    expect(automaticCompanionEquipment(c, items, companion).map(item => item.entry.id)).toEqual([first.id])
    const changed = items.map(item => item.id === first.id ? { ...item, deleted: true } : item)
    expect(automaticCompanionEquipment(c, changed, companion).map(item => item.entry.id)).toEqual(['later'])
    expect(automaticCompanionEquipment(c, items, companion).map(item => item.entry.id)).toEqual([first.id])
  })

  it('applies Protect Companion to its target without stacking circumstance bonuses', () => {
    const previous = getSettings().protectCompanionAll
    onTestFinished(() => updateSettings({ protectCompanionAll: previous }))
    updateSettings({ protectCompanionAll: false })
    const c: Character = { ...base, className: 'Ranger', level: 8,
      feats: [{ ...feat('Mounted Shield'), level: 6 }],
      spells: [{ name: 'Protect Companion', rank: 0, cantrip: true }],
      companions: [{ id: 'bear', type: 'Bear', name: '' }, { id: 'other', type: 'Bear', name: '' }],
      protectCompanionId: 'other', activeSpells: ['Protect Companion'], mountedCompanionId: 'other',
      shield: { id: 's', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, raised: true } }
    const stats = (character: Character, id: string) => companionStats(character, [bear], 'Bear', undefined, id)!
    const baseline = { ...c, activeSpells: [], shield: undefined }
    expect(stats(c, 'bear').ac).toBe(stats(baseline, 'bear').ac + 1)
    expect(stats({ ...c, shield: undefined }, 'other').ac).toBe(stats(baseline, 'other').ac + 1)
    expect(stats(c, 'other').ac).toBe(stats(baseline, 'other').ac + 2)
    expect(stats({ ...c, spells: [] }, 'other').protectCompanion).toBe(0)
    updateSettings({ protectCompanionAll: true })
    expect(stats(c, 'bear').ac).toBe(stats(baseline, 'bear').ac + 1)
    expect(stats(c, 'other').ac).toBe(stats(baseline, 'other').ac + 2)
  })

  it('shares Unified Legion with unmounted animal and construct companions only while its shield is raised and equipped', () => {
    const c: Character = { ...base, level: 8,
      companions: [{ id: 'bear', type: 'Bear', name: '' },
        { id: 'construct', type: CONSTRUCT_COMPANION_NAME, name: '' }],
      shield: { id: 'legion', name: 'Steel Shield of the Unified Legion', hardness: 16, hp: 64,
        damage: 0, raised: true, equipped: true } }
    const catalog = [bear, CONSTRUCT_COMPANION_ENTRY]
    for (const companion of c.companions!) {
      const stats = (character: Character) => companionStats(character, catalog, companion.type, undefined, companion.id)!
      const baseline = stats({ ...c, shield: undefined }).ac
      expect(stats(c).unifiedLegionShield).toBe(2)
      expect(stats(c).ac).toBe(baseline + 2)
      expect(stats({ ...c, mountedCompanionId: companion.id }).ac).toBe(baseline + 2)
      expect(stats({ ...c, shield: { ...c.shield!, name: 'Shield of the Unified Legion' } }).ac).toBe(baseline + 2)
      expect(stats({ ...c, shield: { ...c.shield!, raised: false } }).ac).toBe(baseline)
      expect(stats({ ...c, shield: { ...c.shield!, equipped: false } }).ac).toBe(baseline)
      expect(stats({ ...c, shield: { ...c.shield!, name: 'Steel Shield' } }).ac).toBe(baseline)
      expect(stats({ ...c, level: 20, shield: { ...c.shield!, raised: false },
        feats: [{ ...feat('Shield Paragon'), level: 20 }] }).unifiedLegionShield).toBe(2)
    }
  })

  it('does not stack Unified Legion with Protect Companion, Mounted Shield, or Mounted Parry', () => {
    const weapon = entry('weapon', 'Parrying Sword', { weapon_type: 'Melee', hands: 1 }, 0, ['Parry'])
    const c: Character = { ...base, level: 8, mountedCompanionId: 'bear', parrying: true,
      feats: [{ ...feat('Mounted Shield'), level: 6 }, { ...feat('Mounted Parry'), level: 6 }],
      weapons: [{ id: 'sword', name: weapon.name, potency: 0, striking: 0, runes: [] }],
      spells: [{ name: 'Protect Companion', rank: 0, cantrip: true }], activeSpells: ['Protect Companion'],
      protectCompanionId: 'bear', companions: [{ id: 'bear', type: 'Bear', name: '' }],
      shield: { id: 'legion', name: 'Steel Shield of the Unified Legion', hardness: 16, hp: 64, damage: 0, raised: true } }
    const catalog = [bear, weapon]
    const baseline = companionStats({ ...c, shield: undefined, parrying: false, activeSpells: [] }, catalog, 'Bear')!
    const stats = companionStats(c, catalog, 'Bear')!
    expect(stats).toMatchObject({ protectCompanion: 1, mountedShield: 2, mountedParry: 1, unifiedLegionShield: 2 })
    expect(stats.ac).toBe(baseline.ac + 2)
  })

  it('limits shared Beastmaster advancement to earned feats and per-companion choices', () => {
    const c: Character = { ...base, level: 16, feats: [
      { ...feat('Mature Beastmaster Companion'), level: 4 },
      { ...feat('Incredible Beastmaster Companion', 'Nimble'), level: 8 },
      { ...feat('Specialized Beastmaster Companion', 'Ambusher', 'a'), level: 14 },
      { ...feat('Specialized Beastmaster Companion', 'Bully', 'b'), level: 16 },
    ], companions: [{ id: 'one', type: 'Bear', name: '' },
      { id: 'two', type: 'Bear', name: '', beastmasterAdvancement: 'Savage',
        beastmasterSpecializations: { a: 'Racer', b: 'Wrecker' } }] }
    expect(companionAdvancementFor(c, 0)).toEqual({ mature: true, advanced: 'Nimble', specializations: ['Ambusher', 'Bully'] })
    expect(companionAdvancementFor(c, 1)).toEqual({ mature: true, advanced: 'Savage', specializations: ['Racer', 'Wrecker'] })
    expect(companionAdvancementFor({ ...c, level: 15 }, 1)).toEqual({ mature: true, advanced: 'Savage', specializations: ['Racer'] })
    expect(companionAdvancementFor({ ...c, level: 7 }, 1)).toEqual({ mature: true, advanced: undefined, specializations: [] })
    expect(companionAdvancementFor({ ...c, feats: [feat('Mature Animal Companion')] }, 1))
      .toEqual({ mature: true, advanced: undefined, specializations: [] })
    const ranger = [feat('Mature Animal Companion'), feat('Incredible Companion (Ranger)', 'Nimble'), feat('Specialized Companion', 'Ambusher', 's')]
    expect(companionAdvancementFor({ ...c, feats: ranger }, 1)).toMatchObject({ mature: true, specializations: [] })
    expect(companionAdvancementFor({ ...c, feats: ranger, companions: [c.companions![0],
      { ...c.companions![1], beastmasterAdvancement: 'Savage', beastmasterSpecializations: { s: 'Racer' } }] }, 1))
      .toMatchObject({ advanced: 'Savage', specializations: ['Racer'] })
  })
  it('shares an active parry only with the selected mount when Mounted Parry is active', () => {
    const weapon = entry('weapon', 'Parrying Sword', { weapon_type: 'Melee', hands: 1 }, 0, ['Parry'])
    const expert = { ...entry('feat', 'Parry Expert', {}, 8), description: 'You gain a +2 circumstance bonus to AC when you parry.' }
    const entries = [bear, weapon, expert]
    const c: Character = { ...base, level: 8, parrying: true, mountedCompanionId: 'bear',
      weapons: [{ id: 'sword', name: weapon.name, potency: 0, striking: 0, runes: [] }],
      feats: [{ ...feat('Mounted Parry'), level: 6 }, { ...feat('Parry Expert'), level: 8 }],
      companions: [{ id: 'bear', type: 'Bear', name: '' }, { id: 'other', type: 'Bear', name: '' }] }
    const stats = (character: Character, id = 'bear') => companionStats(character, entries, 'Bear', undefined, id)!
    const baseline = stats({ ...c, parrying: false })
    expect(stats(c).ac).toBe(baseline.ac + 2)
    expect(stats(c).mountedParry).toBe(2)
    expect(stats(c, 'other').mountedParry).toBe(0)
    expect(stats({ ...c, mountedCompanionId: undefined }).ac).toBe(baseline.ac)
    expect(stats({ ...c, weapons: [] }).ac).toBe(baseline.ac)
    expect(stats({ ...c, feats: [c.feats[1]] }).ac).toBe(baseline.ac)
    expect(stats({ ...c, level: 5 }).mountedParry).toBe(0)
  })

  it('shares only the raised shield bonus with the selected mount without stacking parry or cover', () => {
    const weapon = entry('weapon', 'Parrying Sword', { weapon_type: 'Melee', hands: 1 }, 0, ['Parry'])
    const shield = { id: 's', name: 'Tower Shield', hardness: 5, hp: 20, damage: 0, raised: true, takingCover: true }
    const c: Character = { ...base, level: 8, mountedCompanionId: 'bear', parrying: true, shield,
      feats: [{ ...feat('Mounted Shield'), level: 6 }, { ...feat('Mounted Parry'), level: 6 }],
      weapons: [{ id: 'sword', name: weapon.name, potency: 0, striking: 0, runes: [] }],
      companions: [{ id: 'bear', type: 'Bear', name: '' }, { id: 'other', type: 'Bear', name: '' }] }
    const stats = (character: Character, id = 'bear') => companionStats(character, [bear, weapon], 'Bear', undefined, id)!
    const baseAc = stats({ ...c, shield: undefined, parrying: false }).ac
    expect(stats(c).mountedShield).toBe(2)
    expect(stats(c).ac).toBe(baseAc + 2)
    expect(stats(c, 'other').mountedShield).toBe(0)
    expect(stats({ ...c, shield: { ...shield, raised: false }, parrying: false }).ac).toBe(baseAc)
    expect(stats({ ...c, level: 5, parrying: false }).mountedShield).toBe(0)
    expect(stats({ ...c, mountedCompanionId: undefined, parrying: false }).ac).toBe(baseAc)
    expect(stats({ ...c, shield: { ...shield, name: 'Buckler' }, parrying: false }).mountedShield).toBe(1)
  })

  it('offers light/heavy base and specific barding with stable automatically scaling anti-dragon choices', () => {
    const item = (name: string, level = 0, description = '', data: ContentEntry['data'] = {}) =>
      ({ ...entry('item', name, { item_subcategory: 'Companion Items', ...data }, level), description })
    const items = [
      item('Barding', 0, 'Armor for animals.', { item_subcategory: '', item_category: 'Adventuring Gear' }),
      item('Waverider Barding', 5, 'This light barding has wave patterns.'),
      item('Barding of the Zephyr', 10, 'This light barding has wind patterns.'),
      item('Anti-Dragon Barding', 6, 'This light barding grants a +2 item bonus and deals 1d4 piercing damage.', { price: 20000 }),
      item('Greater Anti-Dragon Barding', 12, 'This light barding grants a +2 item bonus and deals 1d4 piercing damage.', { price: 170000 }),
      item('Barding Saddle', 7),
    ]
    const before = JSON.stringify(items)
    const low = bardingOptions(items, 11)
    expect(low.map(entry => entry.name)).toEqual([
      'Anti-Dragon Barding (Heavy)', 'Anti-Dragon Barding (Light)', 'Barding (Heavy)', 'Barding (Light)',
      'Barding of the Zephyr (Heavy)', 'Barding of the Zephyr (Light)', 'Waverider Barding (Heavy)', 'Waverider Barding (Light)',
    ])
    const dragon = low.find(entry => entry.name === 'Anti-Dragon Barding (Heavy)')!
    const saved = { entryId: dragon.id, name: dragon.name, qty: 1 }
    expect(dragon).toMatchObject({ level: 6, data: { price: 20000 } })
    const scaled = equippedBarding(items, 12, saved)!
    expect(scaled).toMatchObject({ id: dragon.id, name: dragon.name, level: 12, data: { price: 170000 } })
    expect(scaled.description).toContain('heavy barding grants a +4 item bonus and deals 3d4 piercing damage.')
    expect(equippedBarding(items, 11, saved)?.level).toBe(6)
    expect(equippedBarding(items, 12, { entryId: items[4].id, name: items[4].name, qty: 1 })?.name)
      .toBe('Anti-Dragon Barding (Light)')
    expect(equippedBarding([], 12, saved)).toBeUndefined()
    expect(bardingOptions(items, 12, 'Large').find(entry => entry.name === 'Barding (Heavy)'))
      .toMatchObject({ level: 3, data: { price: 5000, bulk: 8 } })
    expect(JSON.stringify(items)).toBe(before)
  })

  it('applies barding armor, Dexterity caps and Strength-dependent penalties only to its wearer', () => {
    const barding = entry('item', 'Barding', {}, 0)
    const entries = [bear, barding]
    const variants = bardingOptions(entries, 4)
    const wear = (weight: string): Character => {
      const selected = variants.find(entry => entry.data.barding_type === weight)!
      return { ...base, companions: [
        { id: 'bear', type: 'Bear', name: '', equipment: { Barding: { entryId: selected.id, name: selected.name, qty: 1 } } },
        { id: 'other', type: 'Bear', name: '' },
      ] }
    }
    const light = companionStats(wear('Light'), entries, 'Bear')!
    expect(light.ac).toBe(19)
    expect(light.speed).toBe('35 feet')
    expect(light.bardingCheckPenalty).toBe(0)
    const heavy = companionStats(wear('Heavy'), entries, 'Bear')!
    expect(heavy.ac).toBe(21)
    expect(heavy.speed).toBe('25 feet')
    expect(heavy.skills.find(skill => skill.name === 'Athletics')).toMatchObject({ bonus: 6, noteSource: 'Barding (Heavy)' })
    expect(heavy.skills.find(skill => skill.name === 'Acrobatics')?.bonus).toBe(5)
    expect(heavy.fortitude).toBe(light.fortitude)
    const stronger = companionStats(wear('Heavy'), entries, 'Bear', { mature: true, advanced: 'Savage', specializations: [] })!
    expect(stronger.mods.dex).toBe(4)
    expect(stronger.ac).toBe(22)
    expect(stronger.speed).toBe('30 feet')
    expect(stronger.bardingCheckPenalty).toBe(0)
    expect(companionStats(wear('Heavy'), entries, 'Bear',
      { mature: true, advanced: 'Savage', specializations: ['Steadfast Strider'] })?.ac).toBe(24)
    const other = companionStats(wear('Heavy'), entries, 'Bear', undefined, 'other')!
    expect(other.ac).toBe(18)
    expect(other.speed).toBe('35 feet')
    expect(other.barding).toBeUndefined()
  })

  it.each([11, 12])('scales anti-dragon conditional defenses and retaliation at level %i without boosting all saves', level => {
    const barding = entry('item', 'Anti-Dragon Barding', { item_subcategory: 'Companion Items' }, 6)
    const entries = [bear, barding]
    const c: Character = { ...base, level, companions: [
      { id: 'bear', type: 'Bear', name: '', equipment: { Barding: { entryId: barding.id, name: barding.name, qty: 1 } } },
    ] }
    const stats = companionStats(c, entries, 'Bear')!
    const unarmored = companionStats({ ...c, companions: [{ ...c.companions![0], equipment: undefined }] }, entries, 'Bear')!
    expect(stats.antiDragon).toEqual({ source: 'Anti-Dragon Barding (Light)', bonus: level >= 12 ? 4 : 2, damage: level >= 12 ? '3d4' : '1d4' })
    expect(stats.fortitude).toBe(unarmored.fortitude)
    expect(stats.reflex).toBe(unarmored.reflex)
  })

  it.each([
    { native: [], expected: ['Animal', 'Minion'] },
    { native: ['Uncommon'], expected: ['Animal', 'Minion', 'Uncommon'] },
    { native: ['Animal', 'Minion', 'animal', 'Mount'], expected: ['Animal', 'Minion'] },
    { native: ['Minion', 'Plant', 'Uncommon'], expected: ['Plant', 'Minion', 'Uncommon'] },
    { native: ['Fungus', 'Minion'], expected: ['Fungus', 'Minion'] },
    { native: ['Dragon', 'Minion', 'Uncommon'], expected: ['Dragon', 'Minion', 'Uncommon'] },
    { native: ['Incorporeal', 'Minion', 'Undead'], expected: ['Undead', 'Minion', 'Incorporeal'] },
    { native: ['Construct', 'Minion'], expected: ['Construct', 'Minion'] },
  ])('defaults missing creature traits but preserves native exceptions: $native', ({ native, expected }) => {
    const companion = { ...bear, traits: native }
    const before = JSON.stringify(companion)
    expect(companionStats(base, [companion], bear.name)?.traits).toEqual(expected)
    expect(JSON.stringify(companion)).toBe(before)
  })

  it('applies Apex Companion only to its chosen animal and restores normal statistics when unavailable', () => {
    useIndividualMinionSpeeds()
    const apex = entry('feat', 'Apex Companion', { grants_focus_spells: 'Apex Companion' }, 20)
    const spell = entry('spell', 'Apex Companion', {}, 10, ['Focus'])
    const animal = { ...bear, data: { ...bear.data, speed_raw: '35 feet, swim 20 feet',
      companion_attacks: 'jaws|1d8 piercing|deadly d8;claw|1d6 slashing|agile;tail|1d12 Bludgeoning|' } }
    const entries = [animal, apex, spell]
    const c: Character = { ...base, level: 20, feats: [{ name: apex.name, type: 'Class Feat', level: 20 }],
      companions: [{ id: 'a', type: 'Bear', name: '' }, { id: 'b', type: 'Bear', name: '' }],
      activeSpells: ['Apex Companion', 'Enlarge Companion'], apexCompanionId: 'b', enlargeCompanionId: 'b' }
    const advancement = { mature: true, advanced: 'Nimble', specializations: [] }
    const before = JSON.stringify(c)
    const normal = companionStats({ ...c, activeSpells: [] }, entries, 'Bear', advancement, 'b')!
    const stats = companionStats(c, entries, 'Bear', advancement, 'b')!
    expect(stats).toMatchObject({ apex: true, size: 'Huge', reach: 15, temporaryHp: 30,
      ignoreAllDifficultTerrain: true, speed: '45 feet, swim 30 feet', senses: 'Darkvision', clumsy: 0 })
    expect(stats.hp).toBe(normal.hp)
    expect(stats.ac).toBe(normal.ac)
    expect(stats.attacks.map(attack => attack.damage)).toEqual(['2d10+7 Piercing', '2d8+7 Slashing', '2d12+7 Bludgeoning'])
    expect(stats.attacks.map(attack => attack.attack)).toEqual(normal.attacks.map(attack => attack.attack))
    for (const attack of stats.attacks) expect(attack.traits.match(/deadly d12/gi)).toHaveLength(1)
    expect(stats.enlarge).toBeUndefined()
    expect(companionStats(c, entries, 'Bear', advancement, 'a')?.apex).toBe(false)
    expect(companionStats({ ...c, activeSpells: [] }, entries, 'Bear', advancement, 'b')).toEqual(normal)
    expect(companionStats({ ...c, feats: [], activeSpells: ['Apex Companion'] }, entries, 'Bear', advancement, 'b')).toEqual(normal)
    expect(companionStats({ ...c, level: 19 }, entries, 'Bear', advancement, 'b')?.apex).toBe(false)
    for (const trait of ['Construct', 'Eidolon'])
      expect(companionStats(c, [{ ...animal, traits: [trait] }, apex, spell], 'Bear', advancement, 'b')?.apex).toBe(false)
    expect(JSON.stringify(c)).toBe(before)
  })

  it('grants Ferocious Beasts to every animal companion, but not constructs or eidolons', () => {
    const c: Character = { ...base, level: 13,
      companions: [{ id: 'first', type: 'Bear', name: '' }, { id: 'second', type: 'Bear', name: '' }],
      feats: [{ name: 'Ferocious Beasts', type: 'Ancestry Feat', level: 13 }] }
    const before = JSON.stringify(c)
    expect(companionStats(c, [bear], 'Bear')?.ferocity).toEqual({ temporaryHp: 0 })
    expect(companionStats(c, [bear], 'Bear', undefined, 'second')?.ferocity).toEqual({ temporaryHp: 0 })
    for (const trait of ['Construct', 'Eidolon']) {
      expect(companionStats(c, [{ ...bear, traits: [trait] }], 'Bear')?.ferocity).toBeUndefined()
    }
    expect(companionStats({ ...c, level: 12 }, [bear], 'Bear')?.ferocity).toBeUndefined()
    expect(companionStats({ ...c, feats: [] }, [bear], 'Bear')?.ferocity).toBeUndefined()
    expect(JSON.stringify(c)).toBe(before)
  })

  it('inherits Undying Ferocity only with an active Ferocious Beasts grant', () => {
    const beasts = { name: 'Ferocious Beasts', type: 'Ancestry Feat', level: 13 }
    const undying = { name: 'Undying Ferocity', type: 'Ancestry Feat', level: 9 }
    const c: Character = { ...base, level: 15, feats: [beasts, undying] }
    expect(minionFerocity(c)).toEqual({ temporaryHp: 15 })
    expect(minionFerocity({ ...c, level: 20 })).toEqual({ temporaryHp: 20 })
    expect(minionFerocity({ ...c, feats: [undying] })).toBeUndefined()
    expect(minionFerocity({ ...c, feats: [beasts, { ...undying, takenLevel: 16 }] })).toEqual({ temporaryHp: 0 })
  })

  it.each([
    ['Small', 'Small', false],
    ['Small', 'Medium', true],
    ['Medium', 'Medium', false],
    ['Medium', 'Large', true],
    ['Large', 'Large', false],
    ['Large', 'Huge', true],
  ])('grants Rider full mount for a %s rider with a %s companion: %s', (riderSize, companionSize, mount) => {
    useIndividualMinionSpeeds()
    const ancestry = entry('ancestry', 'Sized Ancestry', { size: riderSize })
    const bird = entry('companion', 'Bird', { ...bear.data, size: companionSize, speed_raw: '10 feet, fly 60 feet' }, 1, ['Animal'])
    const c: Character = { ...base, level: 1, ancestry: ancestry.name,
      feats: [{ name: 'Rider', type: 'Class Feat', level: 1 }],
      companions: [{ id: 'bird', type: bird.name, name: '' }] }
    const before = JSON.stringify({ c, bird })
    const stats = companionStats(c, [ancestry, bird], bird.name)!
    expect(stats).toMatchObject({ mount, riderMount: mount, size: companionSize, speed: '10 feet, fly 60 feet' })
    expect(companionStats({ ...c, feats: [] }, [ancestry, bird], bird.name)?.mount).toBe(false)
    expect(companionStats({ ...c, feats: [{ ...c.feats[0], takenLevel: 2 }] }, [ancestry, bird], bird.name)?.mount).toBe(false)
    expect(companionStats(c, [ancestry, { ...bird, traits: ['Construct'] }], bird.name)?.mount).toBe(false)
    expect(JSON.stringify({ c, bird })).toBe(before)
  })

  it('updates Rider mount eligibility with companion growth and preserves native mount abilities', () => {
    const c: Character = { ...base, feats: [{ name: 'Rider', type: 'Class Feat', level: 1 }] }
    const medium = { ...bear, data: { ...bear.data, size: 'Medium' } }
    expect(companionStats(c, [medium], medium.name)?.mount).toBe(false)
    expect(companionStats(c, [medium], medium.name, { mature: true, advanced: undefined, specializations: [] })?.mount).toBe(true)
    const horse = entry('companion', 'Horse', { ...bear.data, mount: true })
    expect(companionStats({ ...c, feats: [] }, [horse], horse.name)).toMatchObject({ mount: true, riderMount: false })
  })

  it('grants Thruneosaurus Rex the Mount special without Rider', () => {
    const rex = entry('companion', 'Thruneosaurus Rex', { ...bear.data, size: 'Large', mount: false }, 1, ['Beast'])
    expect(companionStats(base, [rex], rex.name)).toMatchObject({ mount: true, riderMount: false })
    const rider = { ...base, feats: [feat('Rider')] }
    expect(companionStats(rider, [rex], rex.name)).toMatchObject({ mount: true, riderMount: false })
    expect(companionStats(base, [bear], bear.name)?.mount).toBe(false)
  })

  it('applies Pale Horse only while mounted on the faithful steed and scales retaliation', () => {
    const companions: NonNullable<Character['companions']> = [
      { id: 'first', type: 'Bear', name: '', paleHorse: 'Fire' },
      { id: 'second', type: 'Bear', name: '', paleHorse: 'Void' },
    ]
    const c: Character = { ...base, className: 'Champion', level: 20, companions, feats: [
      { ...feat('Faithful Steed'), slot: 'class:2:0' }, { ...feat('Pale Horse'), slot: 'class:12:0' },
    ] }
    expect(companionStats(c, [bear], 'Bear')?.paleHorse).toEqual({ damage: 'Fire', resistance: 10, retaliation: '3d6' })
    expect(companionStats({ ...c, level: 16 }, [bear], 'Bear')?.paleHorse?.retaliation).toBe('2d6')
    expect(companionStats({ ...c, level: 12 }, [bear], 'Bear')?.paleHorse?.retaliation).toBe('1d6')
    expect(companionStats({ ...c, level: 11 }, [bear], 'Bear')?.paleHorse).toBeUndefined()
    expect(companionStats(c, [bear], 'Bear', undefined, 'second')?.paleHorse).toBeUndefined()
    expect(companionStats({ ...c, companions: [{ ...companions[0], paleHorse: undefined }] }, [bear], 'Bear')?.paleHorse).toBeUndefined()
  })

  it.each([['Celestial Mount', 'Celestial', 'Unholy 10'], ['Fiendish Mount', 'Fiend', 'Holy 10']])(
    'applies %s benefits to the first companion', (name, trait, weakness) => {
      useIndividualMinionSpeeds()
      const companions = [{ id: 'first', type: 'Bear', name: '' }, { id: 'second', type: 'Bear', name: '' }]
      const c: Character = { ...base, className: 'Champion', level: 20, companions,
        feats: [{ ...feat(name), slot: 'class:20:0' }] }
      const result = companionStats(c, [bear], 'Bear')!
      expect(result.hp).toBe(companionStats({ ...c, feats: [] }, [bear], 'Bear')!.hp + 40)
      expect(result.senses).toContain('Darkvision')
      expect(result.grantedTraits).toContain(trait)
      expect(result.weakness).toBe(weakness)
      expect(companionStats(c, [bear], 'Bear', undefined, 'second')!.weakness).toBeUndefined()
      expect(companionStats({ ...c, level: 19 }, [bear], 'Bear')!.weakness).toBeUndefined()
      const previous = getSettings().championFormNoFlight
      const flyingBear = { ...bear, data: { ...bear.data, speed_raw: '35 feet, fly 15 feet' } }
      try {
        updateSettings({ championFormNoFlight: true })
        expect(companionStats(c, [bear], 'Bear')!.speed).toBe('35 feet')
        expect(companionStats(c, [flyingBear], 'Bear')!.speed).toBe('35 feet, fly 15 feet')
        updateSettings({ championFormNoFlight: false })
        expect(companionStats(c, [bear], 'Bear')!.speed).toBe('35 feet, fly 35 feet')
        expect(companionStats(c, [flyingBear], 'Bear')!.speed).toBe('35 feet, fly 35 feet')
      } finally { updateSettings({ championFormNoFlight: previous }) }
    },
  )

  it('applies Stealthy Companion and Primal Howl to every companion', () => {
    const companions = [{ id: 'first', type: 'Bear', name: '' }, { id: 'second', type: 'Bear', name: '' }]
    const c: Character = { ...base, level: 15, companions, feats: [feat('Stealthy Companion'), feat('Primal Howl')] }
    const advance = { mature: true, advanced: 'Nimble', specializations: ['Ambusher'] }
    const stealthyBear = { ...bear, data: { ...bear.data, skill: 'Stealth' } }
    const stats = companionStats(c, [stealthyBear], bear.name, advance)!
    expect(stats.skills.find(skill => skill.name === 'Stealth')?.rank).toBe(4)
    expect(stats.stealthyCompanion).toBe(true)
    expect(stats.primalHowl).toBe('7d6')
    const other = companionStats(c, [bear], bear.name, undefined, 'second')!
    expect(other.stealthyCompanion).toBe(true)
    expect(other.primalHowl).toBe('7d6')
    const without = companionStats({ ...c, feats: [] }, [stealthyBear], bear.name, advance)!
    expect(without.skills.find(skill => skill.name === 'Stealth')?.rank).toBe(3)
    expect(companionStats(c, [bear], bear.name, advance)!.skills.find(skill => skill.name === 'Stealth')?.rank).toBe(3)
  })

  it('does not apply future companion advancement feats', () => {
    const c: Character = { ...base, level: 4, feats: [{ ...feat('Incredible Companion', 'Nimble'), slot: 'class:8:0' }] }
    expect(companionAdvancement(c)).toMatchObject({ mature: false, advanced: undefined })
  })
  it('applies Chiardmar Steed only to the first horse, stacking specialization Speed and respecting acquisition level', () => {
    useIndividualMinionSpeeds()
    const horse = entry('companion', 'Horse', { ...bear.data, speed_raw: '40 feet, swim 20 feet', mount: true })
    const companions = [{ id: 'first', type: 'Horse', name: '' }, { id: 'second', type: 'Horse', name: '' }]
    const c: Character = { ...base, level: 8, companions,
      feats: [{ name: 'Chiardmar Steed', type: 'Dedication Feat', level: 6, slot: 'archetype:8:0' }] }
    const stats = companionStats(c, [horse], 'Horse')!
    expect(stats.speed).toBe('45 feet, swim 20 feet')
    expect(stats.speedBonuses).toContainEqual({ source: 'Chiardmar Steed', feet: 5 })
    expect(stats.ignoreDifficultTerrain).toBe(10)
    expect(companionStats(c, [horse], 'Horse', { mature: true, advanced: 'Nimble', specializations: ['Racer'] })!.speed).toBe('55 feet, swim 30 feet')
    expect(companionStats(c, [horse], 'Horse', undefined, 'second')!.speed).toBe('40 feet, swim 20 feet')
    expect(companionStats({ ...c, level: 7 }, [horse], 'Horse')!.ignoreDifficultTerrain).toBe(0)
    expect(companionStats({ ...c, feats: [] }, [horse], 'Horse')!.speed).toBe('40 feet, swim 20 feet')
    expect(companionStats(c, [bear], 'Bear')!.speed).toBe('35 feet')
  })

  it('reduces Nidarrmar horse barding speed penalties without affecting other companions', () => {
    useIndividualMinionSpeeds()
    const horse = entry('companion', 'Horse', { ...bear.data, speed_raw: '40 feet, swim 20 feet', mount: true })
    const barding = entry('item', 'Barding', {}, 0)
    const entries = [horse, barding]
    const heavy = bardingOptions(entries, 8).find(item => item.data.barding_type === 'Heavy')!
    const companions = [
      { id: 'first', type: 'Horse', name: '', equipment: { Barding: { entryId: heavy.id, name: heavy.name, qty: 1 } } },
      { id: 'second', type: 'Horse', name: '' },
    ]
    const c: Character = { ...base, level: 8, companions,
      feats: [{ name: 'Nidarrmar Steed', type: 'Dedication Feat', level: 6, slot: 'archetype:8:0' }] }
    expect(companionStats(c, entries, 'Horse')!).toMatchObject({ speed: '40 feet, swim 20 feet', nidarrmar: true })
    expect(companionStats({ ...c, level: 7 }, entries, 'Horse')!).toMatchObject({ speed: '30 feet, swim 10 feet', nidarrmar: false })
    expect(companionStats(c, entries, 'Horse', undefined, 'second')!.nidarrmar).toBe(false)
    const conflicting = { ...c, feats: [...c.feats, { name: 'Chiardmar Steed', type: 'Class Feat', level: 6, takenLevel: 6 }] }
    expect(companionStats(conflicting, entries, 'Horse')!).toMatchObject({ speed: '35 feet, swim 10 feet', nidarrmar: false })
  })

  it.each([
    ['Alacritous Horseshoes', 5, 2],
    ['Alacritous Horseshoes (Greater)', 10, 3],
  ])('applies %s to its equipped companion', (name, speed, athletics) => {
    const horse = entry('companion', 'Horse', { ...bear.data, speed_raw: '40 feet' })
    const shoes = entry('item', name, { item_subcategory: 'Companion Items' }, name.includes('Greater') ? 14 : 7, ['Companion'])
    const c: Character = { ...base, companions: [{
      id: 'horse', type: 'Horse', name: 'Buddy',
      equipment: { Shoes: { entryId: shoes.id, name: shoes.name, qty: 1 } },
    }] }
    const stats = companionStats(c, [horse, shoes], 'Horse')!
    expect(stats.speed).toBe(`${40 + speed} feet`)
    expect(stats.speedBonuses).toContainEqual({ source: name, feet: speed })
    const athleticsSkill = stats.skills.find(skill => skill.name === 'Athletics')
    expect(athleticsSkill?.bonus).toBe(9)
    expect(athleticsSkill?.note).toContain(`+${9 + athletics} to Athletics checks to High Jump and Long Jump (+${athletics} circumstance bonus)`)
    expect(athleticsSkill?.note).toContain('when Leaping, move 5 feet farther horizontally or 3 feet higher vertically')
    expect(athleticsSkill?.noteSource).toBe(name)
  })

  it('passes Faithful Steed sanctification to the first companion and its Strikes without mutating content', () => {
    const companions = [{ id: 'first', type: bear.name, name: '' }, { id: 'second', type: bear.name, name: '' }]
    const deity = entry('deity', 'Patron', { sanctification: 'holy, unholy' })
    const c: Character = { ...base, level: 3, className: 'Champion', deity: deity.name, companions,
      feats: [{ name: 'Faithful Steed', type: 'Class Feat', level: 1, slot: 'class:2:0' }] }
    for (const sanctification of ['Holy', 'Unholy'] as const) {
      const character = { ...c, sanctification }
      const stats = companionStats(character, [bear, deity], bear.name)!
      expect(stats.grantedTraits).toContain(sanctification)
      expect(stats.traits).toEqual(expect.arrayContaining(['Animal', 'Minion', sanctification]))
      expect(stats.attacks.every((attack) => attack.traits.includes(sanctification))).toBe(true)
      expect(companionStats(character, [bear, deity], bear.name, undefined, 'second')!.grantedTraits).toEqual([])
      expect(companionStats({ ...character, feats: [] }, [bear, deity], bear.name)!.grantedTraits).toEqual([])
      expect(companionStats({ ...character, level: 1 }, [bear, deity], bear.name)!.grantedTraits).toEqual([])
    }
    expect(companionStats(c, [bear, deity], bear.name)!.grantedTraits).toEqual([])
    expect(bear.data.companion_attacks).toBe('jaws|1d8 piercing|;claw|1d6 Slashing|agile')
  })

  it('grants Faithful Steed once, repairs saved Champions, and preserves chosen or removed companions', () => {
    const horse = entry('companion', 'Horse', { ...bear.data, mount: true })
    const champion: Character = { ...base, className: 'Champion', feats: [feat('Faithful Steed')] }
    const change = faithfulSteedChange(champion, [horse])!
    expect(change).toEqual({ faithfulSteedGranted: true, companions: [{ id: 'c:faithful-steed', type: 'Horse', name: '' }] })
    expect(faithfulSteedChange({ ...champion, companions: [] }, [horse])).toEqual(change)
    const saved: Character = JSON.parse(JSON.stringify({ ...champion, ...change }))
    expect(faithfulSteedChange(saved, [horse])).toBeUndefined()
    expect(faithfulSteedChange({ ...saved, companions: [] }, [horse])).toBeUndefined()
    const existing = [{ id: 'custom', type: 'Sarkorian Direwolf', name: 'Existing' }]
    expect(faithfulSteedChange({ ...champion, companions: existing }, [horse])).toEqual({ faithfulSteedGranted: true })
    expect(existing).toEqual([{ id: 'custom', type: 'Sarkorian Direwolf', name: 'Existing' }])
    expect(faithfulSteedChange({ ...champion, feats: [] }, [horse])).toBeUndefined()
    expect(faithfulSteedChange({ ...champion, level: 1 }, [horse])).toBeUndefined()
    const later = { ...champion, level: 4, feats: [{ ...feat('Faithful Steed'), slot: 'class:6:0' }] }
    expect(faithfulSteedChange(later, [horse])).toBeUndefined()
    expect(faithfulSteedChange({ ...later, level: 6 }, [horse])).toEqual(change)
    expect(faithfulSteedChange(champion, [])).toBeUndefined()
    expect(faithfulSteedChange(champion, [{ ...horse, deleted: true }])).toBeUndefined()
  })

  it('advances Champion steeds through Loyal Warhorse and Imposing Destrier', () => {
    const champion = { ...base, className: 'Champion', feats: [feat('Faithful Steed')] }
    const young = companionStats(champion, [bear], bear.name, companionAdvancement(champion))!
    const mature = { ...champion, feats: [...champion.feats, feat('Loyal Warhorse')] }
    expect(companionAdvancement(mature)).toMatchObject({ mature: true })
    const grown = companionStats(mature, [bear], bear.name, companionAdvancement(mature))!
    expect(grown.size).toBe('Medium')
    expect(grown.attacks[0].damage).toBe('2d8+4 Piercing')
    expect(young.attacks[0].damage).toBe('1d8+3 Piercing')
    for (const advanced of ['Nimble', 'Savage']) {
      const improved = { ...mature, feats: [...mature.feats, feat('Imposing Destrier', advanced)] }
      expect(companionAdvancement(improved)).toMatchObject({ mature: true, advanced })
      expect(companionStats(improved, [bear], bear.name, companionAdvancement(improved))!.ac).toBeGreaterThan(grown.ac)
    }
  })

  it('seeds smaller companions without Mount and preserves normal growth', () => {
    const originals = [
      entry('companion', 'Isgeri Boarhound', { ...bear.data, strength: 2, dexterity: 3, mount: false }),
      entry('companion', 'Cat', { ...bear.data, strength: 2, dexterity: 3, constitution: 1, mount: false }),
    ]
    const variants = homebrewCompanions(originals)
    expect(variants[0].description).toContain('direwolf raised among Sarkoris')
    expect(variants[1].description).toContain('pale-furred mountain cat')
    expect(variants.every(variant => !/Starts (?:Small|Medium)/i.test(variant.description))).toBe(true)
    expect(variants.every(variant => !/copy|using .*statistics|Isgeri|big cat, such as/i.test(variant.description))).toBe(true)
    expect(variants.map((variant) => variant.name)).toEqual(['Sarkorian Direwolf', 'Snow Leopard'])
    for (const [index, variant] of variants.entries()) {
      const size = index === 0 ? 'Medium' : 'Small'
      expect(variant).toMatchObject({
        source: 'homebrew', traits: [],
        data: { ...originals[index].data, size, mount: false, fixed_size: false },
      })

      for (const feats of [[], [feat('Impressive Mount')], [feat('Incredible Mount', 'Nimble')], [feat('Incredible Mount', 'Savage'), feat('Specialized Mount', 'Racer')]]) {
        const c = { ...base, feats }
        const advancement = companionAdvancement(c)
        const original = companionStats(c, originals, originals[index].name, advancement)!
        const grownSize = advancement.mature ? index === 0 ? 'Large' : 'Medium' : size
        expect(companionStats(c, variants, variant.name, advancement)).toEqual({
          ...original, entry: variant, size: grownSize, naturalSize: grownSize, mount: false,
        })
        expect(original.size).toBe(advancement.mature ? 'Medium' : 'Small')
      }
    }
    expect(originals.every((original) => original.data.size === 'Small' && original.data.mount === false)).toBe(true)
    expect(homebrewCompanions([{ ...originals[0], deleted: true }, { ...originals[1], kind: 'item' }])).toEqual([])
    const rider = { ...base, feats: [feat('Impressive Mount'), feat('Rider')] }
    expect(companionStats(rider, variants, 'Sarkorian Direwolf', companionAdvancement(rider))?.mount).toBe(true)
    expect(companionStats(rider, variants, 'Snow Leopard', companionAdvancement(rider))?.mount).toBe(false)
  })

  it('carries Lock Jaw rules into the direwolf and renames all Boarhound text', () => {
    const original = { ...entry('companion', 'Isgeri Boarhound', {
      ...bear.data, companion_maneuver: 'Lock Jaw', companion_maneuver_actions: 'Single Action',
      companion_support: "Your boarhound supports you. Isgeri boarhounds are hunters.",
      companion_maneuver_requirements: "The boarhound's last action was a successful jaws Strike.",
      companion_maneuver_description: 'The target becomes grabbed, as if the boarhound successfully Grappled the target.',
    }), description: 'Isgeri Boarhounds hunt. A boarhound is loyal.' }
    const [direwolf] = homebrewCompanions([original])
    expect(direwolf.data.companion_maneuver).toBe('Lock Jaw')
    expect(direwolf.data.companion_maneuver_actions).toBe('Single Action')
    expect(direwolf.data.companion_maneuver_requirements).toContain("direwolf's last action")
    expect(direwolf.data.companion_maneuver_description).toContain('direwolf successfully Grappled')
    expect(JSON.stringify(direwolf)).not.toMatch(/boarhound/i)
    expect(original.description).toContain('Boarhounds')
  })

  it('seeds a Forest Griffon with finesse attacks and the Bird support benefit', () => {
    const griffon = entry('companion', 'Griffon', { ...bear.data, size: 'Large', mount: true,
      companion_attacks: 'beak|1d8 piercing|;talon|1d6 slashing|agile', companion_support: 'Griffon support.',
      companion_maneuver: 'Flying Strafe' }, 14, ['Animal', 'Minion'])
    const bird = entry('companion', 'Bird', { ...bear.data, hp: 4, strength: 2, dexterity: 3, constitution: 1, intelligence: -4, wisdom: 2, charisma: 0, speed_raw: '10 feet, fly 60 feet', sense: 'low-light vision', skill: 'Stealth', companion_support: "The bird pecks at your foes' eyes. If your bird is nimble, it grows." }, 1, ['Animal', 'Minion'])
    const [finesse] = homebrewCompanions([griffon, bird])
    expect(finesse).toMatchObject({ id: 'homebrew:finesse-griffon', name: 'Forest Griffon', source: 'homebrew', level: 16 })
    expect(finesse.data.companion_attacks).toBe('beak|1d6 piercing|finesse;talon|1d4 slashing|agile, finesse')
    expect(finesse.data.companion_support).toBe("The griffon pecks at your foes' eyes. If your griffon is nimble, it grows.")
    expect(finesse.data.companion_maneuver).toBe('Flying Strafe')
    expect(finesse.data.mount).toBe(true)
    expect(finesse.data).toMatchObject({ hp: 4, strength: 2, dexterity: 3, constitution: 1, intelligence: -4, wisdom: 2, charisma: 0, speed_raw: '60 feet, fly 60 feet', sense: 'darkvision, scent (imprecise) 30 feet', skill: 'Survival' })
    expect(finesse.data.speed).toBe(60)
    expect(finesse.data).toMatchObject({ size: 'Large', fixed_size: true })
    for (const feats of [[], [feat('Mature Animal Companion')], [feat('Incredible Companion', 'Savage')],
      [feat('Incredible Companion', 'Nimble'), feat('Specialized Companion', 'Racer')]]) {
      for (const [riderSize, companionSize] of [['Tiny', 'Small'], ['Small', 'Medium'], ['Medium', 'Large'],
        ['Large', 'Huge'], ['Huge', 'Gargantuan'], ['Gargantuan', 'Gargantuan']]) {
        const ancestry = entry('ancestry', 'Sized Ancestry', { size: riderSize })
        const c = { ...base, level: 20, ancestry: ancestry.name, feats }
        const stats = companionStats(c, [finesse, ancestry], finesse.name, companionAdvancement(c))!
        expect(stats).toMatchObject({ size: companionSize, naturalSize: companionSize })
      }
    }
    const c = { ...base, level: 20, feats: [feat('Scion Transformation')] }
    expect(companionStats(c, [finesse], finesse.name)?.naturalSize).toBe('Huge')
    const giant: Character = { ...base, level: 20, raging: true, giantStature: 'Large',
      feats: [feat("Giant's Stature")] }
    expect(companionStats(giant, [finesse], finesse.name)?.naturalSize).toBe('Huge')
    expect(companionStats({ ...giant, raging: false }, [finesse], finesse.name)?.naturalSize).toBe('Large')
  })

  it('applies Racer to every existing movement speed without changing other bonuses', () => {
    useIndividualMinionSpeeds()
    const animal = { ...bear, data: { ...bear.data, speed_raw: '35 feet, fly 60 feet, swim 20 feet, climb 15 feet, burrow 10 feet' } }
    const c = { ...base, level: 20 }
    const advancement = { mature: true, advanced: 'Nimble', specializations: ['Racer'] }
    expect(companionStats(c, [animal], 'Bear', advancement)!.speed)
      .toBe('45 feet, fly 70 feet, swim 30 feet, climb 25 feet, burrow 20 feet')
    expect(companionStats(c, [animal], 'Bear', { ...advancement, specializations: [] })!.speed)
      .toBe('35 feet, fly 60 feet, swim 20 feet, climb 15 feet, burrow 10 feet')
  })

  it('seeds a Small Riding Badger with Mount and otherwise identical Badger rules and growth', () => {
    const badger = entry('companion', 'Badger', { ...bear.data, strength: 2, wisdom: 2,
      mount: false, speed_raw: '25 feet, burrow 10 feet, climb 10 feet', skill: 'Survival',
      companion_support: "Your badger digs around your foe's position.",
      companion_maneuver: 'Badger Rage', companion_maneuver_actions: 'Single Action',
      companion_maneuver_traits: 'Concentrate, Emotion, Mental',
      companion_maneuver_requirements: "The badger isn't fatigued or raging.",
      companion_maneuver_description: 'The badger enters a state of pure rage that lasts for 1 minute.',
    }, 1, ['Animal', 'Minion'])
    const before = JSON.stringify(badger)
    const [riding] = homebrewCompanions([badger])
    expect(riding).toMatchObject({ id: 'homebrew:riding-badger', name: 'Riding Badger', source: 'homebrew', updatedAt: 1 })
    expect(riding.traits).toEqual(badger.traits)
    expect(riding.data).toEqual({ ...badger.data, size: 'Small', mount: true, fixed_size: false })
    for (const feats of [[], [feat('Mature Animal Companion')], [feat('Incredible Companion', 'Savage'), feat('Specialized Companion', 'Racer')]]) {
      const c = { ...base, level: 16, feats }
      const advancement = companionAdvancement(c)
      const original = companionStats(c, [badger], badger.name, advancement)!
      const mounted = companionStats(c, [riding], riding.name, advancement)
      expect(mounted).toEqual({ ...original, entry: riding, mount: true })
      expect(mounted?.size).toBe(advancement.mature ? 'Medium' : 'Small')
    }
    expect(JSON.stringify(badger)).toBe(before)
  })

  it('applies Animal Trainer companion feats: Performance, Mesmerizing Performance and Splendid Companion', () => {
    const hound = entry('companion', 'Hound', { ...bear.data, skill: 'Survival', companion_maneuver: 'Gallop' }, 1, ['Animal', 'Minion'])
    const c: Character = { ...base, level: 12, companions: [{ id: 'c1', type: 'Hound', name: '' }],
      feats: [feat('Animal Trainer Dedication'), feat('Mature Trained Companion'), feat('Splendid Companion', 'Savage')] }
    const stats = (feats: Character['feats']) => {
      const ch = { ...c, feats }
      return companionStats(ch, [hound], 'Hound', companionAdvancement(ch), 'c1')!
    }
    const rank = (s: ReturnType<typeof stats>, name: string) => s.skills.find(x => x.name === name)?.rank
    const dedication = stats(c.feats.slice(0, 1))
    expect(rank(dedication, 'Performance')).toBe(1)
    expect(rank(dedication, 'Survival')).toBeUndefined()
    const mature = stats(c.feats.slice(0, 2))
    expect(rank(mature, 'Performance')).toBe(2)
    expect(mature.maneuver).toBe('Mesmerizing Performance')
    const splendid = stats(c.feats)
    expect(rank(splendid, 'Performance')).toBe(3)
    expect(rank(splendid, 'Athletics')).toBe(1)
    const skillFeats = [c.feats[0], { ...c.feats[1], choice: 'Stealth' }]
    expect(rank(stats(skillFeats), 'Stealth')).toBeUndefined()
    expect(rank(stats(skillFeats), 'Intimidation')).toBe(1)
    expect(featChoiceOptions('Splendid Companion', c, [], 'archetype:12:0')).toEqual(['Nimble', 'Savage'])
  })

  it('grants Chorus Companion Performance training without lowering existing proficiency', () => {
    const hound = entry('companion', 'Hound', { ...bear.data, skill: 'Survival' }, 1, ['Animal', 'Minion'])
    const construct = entry('companion', 'Construct Companion', { ...bear.data, skill: 'Survival' }, 1, ['Construct', 'Minion'])
    const chorus = { ...feat('Chorus Companion'), level: 12 }
    const character = (feats: Character['feats'], type = 'Hound') => ({
      ...base, level: 12, companions: [{ id: 'c1', type, name: '' }], feats,
    })
    const rank = (c: Character, companion: ContentEntry) =>
      companionStats(c, [companion], companion.name, companionAdvancement(c), 'c1')?.skills
        .find(skill => skill.name === 'Performance')?.rank

    expect(rank(character([chorus]), hound)).toBe(1)
    expect(rank(character([chorus, feat('Animal Trainer Dedication')]), hound)).toBe(2)
    expect(rank(character([chorus, feat('Animal Trainer Dedication'), feat('Mature Trained Companion')]), hound)).toBe(2)
    expect(rank(character([chorus, feat('Animal Trainer Dedication'), feat('Mature Trained Companion'), feat('Splendid Companion')]), hound)).toBe(3)
    expect(rank(character([{ ...chorus, level: 14 }]), hound)).toBeUndefined()
    expect(rank(character([chorus]), construct)).toBeUndefined()
  })

  it('renames Horseshoes for companions that are not equines', () => {
    expect(companionItemName('Wolf', 'Alacritous Horseshoes (Greater)')).toBe('Alacritous Paw Guards (Greater)')
    expect(companionItemName('Horse', 'Horseshoes of Speed')).toBe('Horseshoes of Speed')
  })

  it('displays Steadyfoot Tassel as Steadytalon Tassel for Bird and griffon companions', () => {
    for (const type of ['Bird', 'Griffon', 'Forest Griffon', 'Griffin', 'Gryphon'])
      expect(companionItemName(type, 'Steadyfoot Tassel')).toBe('Steadytalon Tassel')
    for (const type of ['Bear', 'Horse', 'Terror Bird'])
      expect(companionItemName(type, 'Steadyfoot Tassel')).toBe('Steadyfoot Tassel')
    for (const type of ['Wyvern', 'Giant Wasp']) expect(companionItemName(type, 'Steadyfoot Tassel')).toBe('Steadywing Tassel')
    expect(companionItemName('Bird', 'Other Tassel')).toBe('Other Tassel')
  })

  it('seeds a Medium Riding Dog with Mount and otherwise identical Wolf rules', () => {
    const wolf = entry('companion', 'Wolf', { ...bear.data, mount: false, size: 'Small', speed_raw: '40 feet' }, 1, ['Animal', 'Minion'])
    const horse = entry('companion', 'Horse', { ...bear.data, mount: true, companion_support: 'Your horse helps you charge.',
      companion_maneuver: 'Gallop', companion_maneuver_description: 'The horse Strides twice.' }, 1, ['Animal', 'Minion'])
    const riding = homebrewCompanions([wolf, horse]).find(e => e.id === 'homebrew:riding-dog')!
    expect(riding).toMatchObject({ name: 'Riding Dog', description: expect.stringContaining('halflings'), source: 'homebrew', updatedAt: 1 })
    expect(riding.data).toEqual({ ...wolf.data, companion_support: 'Your dog helps you charge.', companion_maneuver: 'Gallop',
      companion_maneuver_description: 'The dog Strides twice.', size: 'Medium', mount: true, fixed_size: false })
    const stats = companionStats({ ...base, level: 1 }, [riding], riding.name)!
    expect(stats.mount).toBe(true)
    expect(stats.size).toBe('Medium')
  })

  it('seeds a Medium Nidalese Pony with horse support and Strength-based finesse damage', () => {
    const horse = entry('companion', 'Horse', { ...bear.data, size: 'Medium, Large', mount: true,
      speed_raw: '40 feet', skill: 'Survival', senses: 'low-light vision, scent (imprecise, 30 feet)',
      companion_attacks: 'hoof|1d6 bludgeoning|agile', companion_support: 'Your horse helps you charge.',
      companion_maneuver: 'Gallop', companion_maneuver_description: 'The horse Strides twice.' }, 1, ['Animal', 'Minion'])
    const pony = homebrewCompanions([horse]).find(candidate => candidate.name === 'Nidalese Pony')!
    expect(pony).toMatchObject({ id: 'homebrew:nidalese-pony', source: 'homebrew', updatedAt: 1,
      data: { size: 'Medium', mount: true, fixed_size: false, strength: 2, dexterity: 3, hp: 6,
        companion_attacks: 'hoof|1d4 bludgeoning|agile, finesse', companion_support: 'Your pony helps you charge.',
        companion_maneuver: 'Gallop', companion_maneuver_description: 'The pony Strides twice.' } })
    const c: Character = { ...base, level: 1, companions: [{ id: 'pony', type: pony.name, name: '' }] }
    const young = companionStats(c, [pony], pony.name)!
    expect(young).toMatchObject({ size: 'Medium', mount: true, speed: '40 feet', hp: 14 })
    expect(young.attacks[0]).toMatchObject({ attack: 6, damage: '1d4+2 Bludgeoning', dexterityBased: true })
    const mature = companionStats(c, [pony], pony.name, { mature: true, specializations: [] })!
    expect(mature.size).toBe('Large')
    expect(mature.attacks[0]).toMatchObject({ attack: 7, damage: '2d4+3 Bludgeoning' })
    expect(companionItemName(pony.name, 'Alacritous Horseshoes')).toBe('Alacritous Horseshoes')
  })

  it('uses Strength for agile attacks and finesse damage', () => {
    const companion = entry('companion', 'Test Animal', { ...bear.data, strength: 1, dexterity: 4,
      companion_attacks: 'claw|1d4 slashing|agile;hoof|1d4 Bludgeoning|agile, finesse' })
    const attacks = companionStats({ ...base, level: 1 }, [companion], companion.name)!.attacks
    expect(attacks[0]).toMatchObject({ attack: 4, damage: '1d4+1 Slashing', dexterityBased: false })
    expect(attacks[1]).toMatchObject({ attack: 7, damage: '1d4+1 Bludgeoning', dexterityBased: true })
  })

  it.each(['Chiardmar Steed', 'Nidarrmar Steed'])('applies %s to the first qualifying horse or pony', name => {
    const pony = entry('companion', 'Nidalese Pony', { ...bear.data, size: 'Medium', speed_raw: '40 feet', mount: true })
    const barding = entry('item', 'Barding')
    const heavy = bardingOptions([barding], 8).find(item => item.data.barding_type === 'Heavy')!
    const c: Character = { ...base, level: 8, companions: [
      { id: 'bear', type: 'Bear', name: '' }, { id: 'pony', type: pony.name, name: '',
        equipment: { Barding: { entryId: heavy.id, name: heavy.name, qty: 1 } } },
      { id: 'second', type: pony.name, name: '' },
    ], feats: [{ name, type: 'Class Feat', level: 6 }] }
    const stats = companionStats(c, [pony, bear, barding], pony.name, undefined, 'pony')!
    expect(stats.speed).toBe(name === 'Chiardmar Steed' ? '35 feet' : '40 feet')
    expect(stats.nidarrmar).toBe(name === 'Nidarrmar Steed')
    expect(stats.ignoreDifficultTerrain).toBe(name === 'Chiardmar Steed' ? 10 : 0)
    expect(companionStats(c, [pony, bear], pony.name, undefined, 'second')!.nidarrmar).toBe(false)
    expect(companionStats(c, [pony, bear], pony.name, undefined, 'second')!.speed).toBe('40 feet')
  })

  it.each([[16, 20], [18, 25], [20, 30]])('applies Auspice benefits at level %i without granting them to other companions', (level, extraHP) => {
    const c: Character = { ...base, level, className: 'Champion',
      companions: [{ id: 'mount', type: 'Bear', name: '' }, { id: 'other', type: 'Bear', name: '' }],
      feats: [feat('Loyal Warhorse'), feat('Imposing Destrier', 'Nimble'),
        { ...feat('Auspicious Mount', 'Auspice'), level: 16 }] }
    const without = { ...c, feats: c.feats.slice(0, -1) }
    const normal = companionStats(without, [bear], 'Bear', companionAdvancement(without), 'mount')!
    const stats = companionStats(c, [bear], 'Bear', companionAdvancement(c), 'mount')!
    expect(stats.mods.int).toBe(normal.mods.int + 2)
    expect(stats.mods.wis).toBe(normal.mods.wis + 1)
    expect(stats.skills).toContainEqual({ name: 'Religion', rank: 2, bonus: stats.mods.wis + level + 4, clumsy: false })
    expect(stats.hp).toBe(normal.hp + extraHP)
    expect(stats.speed).toBe('35 feet')
    for (const [auspiceServitor, traits, weakness] of [
      ['Celestial', ['Celestial', 'Holy'], 'Unholy 5'],
      ['Fiend', ['Fiend', 'Unholy'], 'Holy 5'],
      ['Monitor', ['Monitor'], undefined],
    ] as const) {
      const deity = entry('deity', 'Patron', { sanctification: 'holy, unholy' })
      const saved: Character = JSON.parse(JSON.stringify({ ...c, deity: deity.name,
        sanctification: auspiceServitor === 'Celestial' ? 'Holy' : auspiceServitor === 'Fiend' ? 'Unholy' : undefined,
        companions: [{ ...c.companions![0], auspiceServitor: 'Celestial' }] }))
      const before = JSON.stringify(saved)
      const changed = companionStats(saved, [bear, deity], 'Bear', companionAdvancement(saved), 'mount')!
      expect(changed).toMatchObject({ auspiceTraits: [...traits], weakness, hp: normal.hp + extraHP + (weakness ? 5 : 0) })
      expect(changed.traits).toEqual(expect.arrayContaining(['Animal', 'Minion', ...traits]))
      expect(JSON.stringify(saved)).toBe(before)
    }
    expect(companionStats(c, [bear], 'Bear', undefined, 'other')!.auspice).toBe(false)
    expect(companionAdvancement({ ...c, level: 15 }).specializations).not.toContain('Auspice')
    expect(companionAdvancement(without).specializations).not.toContain('Auspice')
  })

  it('defaults Auspice subtype and language from known deity servitors without changing saved choices', () => {
    const c: Character = { ...base, level: 16, className: 'Champion', deity: 'Iomedae', sanctification: 'Holy',
      companions: [{ id: 'mount', type: 'Bear', name: '' }],
      feats: [{ ...feat('Auspicious Mount', 'Auspice'), level: 16 }] }
    const deity = entry('deity', 'Iomedae', { sanctification: 'holy' })
    const stats = (character: Character, patron = deity) => companionStats(character, [bear, patron], 'Bear', companionAdvancement(character), 'mount')!
    expect(stats(c)).toMatchObject({ servitor: 'Celestial', subtype: 'Angel', auspiceLanguage: 'Empyrean' })
    const asmodeus = { ...deity, name: 'Asmodeus', data: { sanctification: 'unholy' } }
    expect(stats({ ...c, deity: 'Asmodeus', sanctification: 'Unholy' }, asmodeus))
      .toMatchObject({ servitor: 'Fiend', subtype: 'Devil', auspiceLanguage: 'Diabolic' })
    expect(stats({ ...c, deity: 'Pharasma', sanctification: undefined }, { ...deity, name: 'Pharasma', data: {} }))
      .toMatchObject({ servitor: 'Monitor', subtype: 'Psychopomp', auspiceLanguage: 'Requian' })
    expect(stats({ ...c, companions: [{ ...c.companions![0], auspiceSubtype: 'Other' }] }).subtype).toBeUndefined()
    expect(stats({ ...c, deity: 'Unknown' }, { ...deity, name: 'Unknown' }).subtype).toBeUndefined()
    expect(c.companions![0].auspiceSubtype).toBeUndefined()
  })

  it('offers Auspice only for Auspicious Mount and keeps that feat non-repeatable', () => {
    const c = { ...base, level: 16, feats: [
      { ...feat('Auspicious Mount'), level: 16 }, feat('Specialized Mount'),
    ] }
    expect(specializationOptions(c, [], 0)).toContain('Auspice')
    expect(specializationOptions(c, [], 0)).toContain('Ambusher')
    expect(specializationOptions(c, [], 1)).not.toContain('Auspice')
    expect(specializationOptions({ ...c, level: 15 }, [], 0)).not.toContain('Auspice')
    expect(specializationOptions({ ...c, level: 16, feats: [{ ...c.feats[0], slot: 'class:18:0' }] }, [], 0)).not.toContain('Auspice')
    expect(companionAdvancement({ ...c, feats: [feat('Specialized Mount', 'Auspice')] }).specializations).not.toContain('Auspice')
    const content = entry('feat', 'Auspicious Mount', {}, 16, ['Champion'])
    const taken = { ...c, className: 'Champion', feats: [{ ...c.feats[0], slot: 'class:16:0' }] }
    expect(eligibleFeats([content], taken, { key: 'bonus:16:1', category: 'bonus', level: 16 })).not.toContain(content)
    expect(eligibleFeats([content], { ...taken, feats: [] }, { key: 'class:16:0', category: 'class', level: 16 })).toContain(content)
  })

  it.each([true, false])('applies No Flight %s to Auspice grants without removing natural flight or other benefits', noFlight => {
    const previous = getSettings().championFormNoFlight
    const c: Character = { ...base, level: 20, className: 'Champion', companions: [{ id: 'mount', type: 'Bear', name: '' }],
      feats: [feat('Loyal Warhorse'), feat('Imposing Destrier', 'Nimble'), { ...feat('Auspicious Mount', 'Auspice'), level: 16 }] }
    const before = JSON.stringify(c)
    try {
      updateSettings({ championFormNoFlight: noFlight })
      const stats = companionStats(c, [bear], 'Bear', companionAdvancement(c), 'mount')!
      expect(stats.speed).toBe(noFlight ? '35 feet' : '35 feet, fly 35 feet')
      expect(stats.auspice).toBe(true)
      expect(stats.skills).toContainEqual(expect.objectContaining({ name: 'Religion', rank: 2 }))
      const bird = { ...bear, data: { ...bear.data, speed_raw: '35 feet, fly 60 feet' } }
      expect(companionStats(c, [bird], 'Bear', companionAdvancement(c), 'mount')!.speed).toContain('fly 60 feet')
      expect(JSON.stringify(c)).toBe(before)
    } finally { updateSettings({ championFormNoFlight: previous }) }
  })

  it('parses attacks, support benefit and maneuver from AoN markdown', () => {
    const md = `**Melee**\n<actions string="Single Action" />\njaws,\n**Damage** 1d8 piercing\n\n**Melee**\n<actions string="Single Action" />\nclaw ([Agile](/Traits.aspx?ID=170)),\n**Damage** 1d6 slashing\n\n**Support Benefit** Your bear [mauls](/x) foes.\n\n**Advanced Maneuver** Bear Hug`
    expect(parseCompanion(md)).toEqual({ attacks: 'jaws|1d8 piercing|;claw|1d6 slashing|agile', support: 'Your bear mauls foes.', maneuver: 'Bear Hug' })
  })

  it('calculates a young companion from the master level', () => {
    const s = companionStats(base, [bear], 'Bear')!
    expect(s.hp).toBe(8 + (6 + 2) * 4)
    expect(s.ac).toBe(10 + 2 + 4 + 2)
    expect(s.attacks[0]).toMatchObject({ name: 'jaws', attack: 3 + 6, damage: '1d8+3 Piercing' })
    expect(s.size).toBe('Small')
  })

  it('applies Mature, Nimble and up to three distinct specializations from feats', () => {
    const c = { ...base, feats: [feat('Mature Animal Companion (Druid)'), feat('Incredible Companion (Druid)', 'Nimble'),
      feat('Specialized Companion (Druid)', 'Ambusher'), feat('Specialized Companion (Druid)', 'Racer'), feat('Specialized Companion (Druid)', 'Wrecker'), feat('Specialized Companion (Druid)', 'Tracker')] }
    const adv = companionAdvancement(c)
    expect(adv).toEqual({ mature: true, advanced: 'Nimble', specializations: ['Ambusher', 'Racer', 'Wrecker'] })
    const s = companionStats(c, [bear], 'Bear', adv)!
    expect(s.size).toBe('Medium')
    expect(s.mods).toMatchObject({ str: 3 + 1 + 1 + 1, dex: 2 + 1 + 2 + 1 })
    expect(s.attacks[0].damage).toBe('2d8+8 Piercing')
    expect(s.reflex).toBe(s.mods.dex + 4 + 4)
    expect(s.fortitude).toBe(s.mods.con + 4 + 8)
  })

  it('lets Specialized Companion be taken three times only', () => {
    const spec = entry('feat', 'Specialized Companion (Druid)', {}, 14, ['Druid'])
    const slot = { key: 'class:14:0', category: 'class' as const, level: 14 }
    const take = (n: number) => ({ ...base, level: 14, feats: Array.from({ length: n }, (_, i) => feat(spec.name, undefined, `class:12:${i}`)) })
    expect(eligibleFeats([spec], take(2), slot)).toHaveLength(1)
    expect(eligibleFeats([spec], take(3), slot)).toHaveLength(0)
  })

  it('applies Spirit of the Beast aspects scaled by spell rank', () => {
    const companion = (spiritAspect?: 'Might' | 'Swiftness' | 'Insight') => ({ id: 'a', name: '', type: 'Bear', spiritAspect })
    const at = (level: number, spiritAspect?: 'Might' | 'Swiftness' | 'Insight') => {
      const c = { ...base, level, spells: [{ name: 'Spirit of the Beast', rank: 1, level: 1 }] as never, companions: [companion(spiritAspect)] }
      return companionStats(c, [bear], 'Bear', undefined, 'a')!
    }
    const none = at(9)
    const might = at(9, 'Might')
    expect(might.fortitude).toBe(none.fortitude + 2)
    expect(might.skills.find(s => s.name === 'Athletics')!.bonus).toBe(none.skills.find(s => s.name === 'Athletics')!.bonus + 2)
    expect(might.reflex).toBe(none.reflex)
    const intimidation = might.skills.find(s => s.name === 'Intimidation')
    if (intimidation) expect(intimidation.bonus).toBe(none.skills.find(s => s.name === 'Intimidation')!.bonus + 2)
    expect(at(15, 'Swiftness').reflex).toBe(at(15).reflex + 3)
    expect(at(1, 'Insight').will).toBe(at(1).will + 1)
    expect(at(1, 'Insight').perception).toBe(at(1).perception + 1)
    const stealth = (a?: 'Swiftness') => at(1, a).skills.find(s => s.name === 'Stealth')?.bonus
    if (stealth()) expect(stealth('Swiftness')).toBe(stealth()! + 1)
  })

  it('applies every aspect at +3 with Aspect of the Alpha', () => {
    const c = { ...base, level: 20, spells: [{ name: 'Spirit of the Beast', rank: 1, level: 1 }] as never, feats: [feat('Spirit of the Alpha', undefined, 'archetype:20:0')], companions: [{ id: 'a', name: '', type: 'Bear', spiritAspect: 'Alpha' as const }] }
    const alpha = companionStats(c, [bear], 'Bear', undefined, 'a')!
    const none = companionStats({ ...c, feats: [], companions: [{ id: 'a', name: '', type: 'Bear' }] }, [bear], 'Bear', undefined, 'a')!
    expect(companionStats({ ...c, feats: [] }, [bear], 'Bear', undefined, 'a')!.fortitude).toBe(none.fortitude)
    expect([alpha.fortitude - none.fortitude, alpha.reflex - none.reflex, alpha.will - none.will, alpha.perception - none.perception]).toEqual([3, 3, 3, 3])
    expect(alpha.skills.find(s => s.name === 'Athletics')!.bonus).toBe(none.skills.find(s => s.name === 'Athletics')!.bonus + 3)
    expect(companionStats({ ...c, companions: [{ id: 'a', name: '', type: 'Bear' }] }, [bear], 'Bear', undefined, 'a')!.fortitude)
      .toBe(alpha.fortitude)
    for (const spiritAspect of ['Might', 'Swiftness', 'Insight'] as const) {
      const upgraded = companionStats({ ...c, companions: [{ id: 'a', name: '', type: 'Bear', spiritAspect }] }, [bear], 'Bear', undefined, 'a')!
      expect([upgraded.fortitude, upgraded.reflex, upgraded.will, upgraded.perception])
        .toEqual([alpha.fortitude, alpha.reflex, alpha.will, alpha.perception])
    }
    const beforeFeat = { ...c, level: 19, companions: [{ id: 'a', name: '', type: 'Bear', spiritAspect: 'Might' as const }] }
    expect(companionStats(beforeFeat, [bear], 'Bear', undefined, 'a')!.reflex)
      .toBe(companionStats({ ...beforeFeat, companions: [{ id: 'a', name: '', type: 'Bear' }] }, [bear], 'Bear', undefined, 'a')!.reflex)
  })

  it('keeps persistent Spirit of the Beast active and allows changing its aspect', () => {
    const c = { ...base, level: 10, spells: [{ name: 'Spirit of the Beast', rank: 2, level: 4 }] as never,
      feats: [feat('Persistent Spirit of the Beast', undefined, 'archetype:10:0')],
      companions: [{ id: 'a', name: '', type: 'Bear' }] }
    const baseline = companionStats({ ...c, feats: [] }, [bear], 'Bear', undefined, 'a')!
    const persistent = companionStats(c, [bear], 'Bear', undefined, 'a')!
    expect(persistent.fortitude).toBe(baseline.fortitude + 2)
    const swiftness = companionStats({ ...c, companions: [{ ...c.companions[0], spiritAspect: 'Swiftness' as const }] }, [bear], 'Bear', undefined, 'a')!
    expect(swiftness.reflex).toBe(baseline.reflex + 2)
    expect(companionStats({ ...c, level: 9 }, [bear], 'Bear', undefined, 'a')!.fortitude)
      .toBe(companionStats({ ...c, level: 9, feats: [] }, [bear], 'Bear', undefined, 'a')!.fortitude)
  })

  it('hides legacy Beastmaster Heal Animal while preserving saved selections and native healing', () => {
    const dedication = entry('feat', 'Beastmaster Dedication', { archetype: 'Beastmaster' }, 2, ['Archetype', 'Dedication'])
    const heal = entry('feat', 'Heal Animal', { archetype: 'Beastmaster' }, 4, ['Archetype'])
    const slot = { key: 'archetype:4:0', category: 'archetype' as const, level: 4 }
    const c = { ...base, level: 4, feats: [feat(dedication.name, undefined, 'archetype:2:0')] }
    expect(eligibleFeats([dedication, heal], c, slot)).not.toContain(heal)
    const owned = { ...c, feats: [...c.feats, feat('Heal Companion', undefined, 'class:2:0')] }
    expect(eligibleFeats([dedication, heal], owned, slot)).not.toContain(heal)
    const companionSpell = entry('spell', 'Heal Companion', { warden_spell_tier: 'Initiate' }, 1, ['Focus', 'Ranger'])
    const warden = { ...c, className: 'Ranger', feats: [...c.feats, feat('Initiate Warden', 'Heal Companion', 'class:2:0')] }
    expect(eligibleFeats([dedication, heal, companionSpell], warden, slot)).not.toContain(heal)
    const native = entry('feat', 'Heal Animal', {}, 4, ['Druid'])
    expect(eligibleFeats([native], c, { ...slot, category: 'class' })).toContain(native)
    const duplicate = { ...owned, feats: [...owned.feats, feat('Heal Animal', undefined, 'class:2:1')] }
    const before = JSON.stringify(duplicate)
    expect(eligibleFeats([dedication, heal], duplicate, slot)).not.toContain(heal)
    expect(JSON.stringify(duplicate)).toBe(before)
  })

  it('hides the Ranger or Druid copy of Side by Side once either is owned', () => {
    const ranger = entry('feat', 'Side by Side (Ranger)', {}, 12, ['Ranger'])
    const druid = entry('feat', 'Side by Side (Druid)', {}, 10, ['Druid'])
    const c = { ...base, level: 12, className: 'Ranger', feats: [feat('Side by Side (Druid)', undefined, 'class:10:0')] }
    expect(eligibleFeats([ranger, druid], c, { key: 'class:12:0', category: 'class' as const, level: 12 })).not.toContain(ranger)
    expect(eligibleFeats([ranger], { ...c, feats: [] }, { key: 'class:12:0', category: 'class' as const, level: 12 })).toContain(ranger)
  })

  it('hides Beastmaster Animal Empathy when the class already provided it', () => {
    const dedication = entry('feat', 'Beastmaster Dedication', { archetype: 'Beastmaster' }, 2, ['Archetype', 'Dedication'])
    const ranger = entry('feat', 'Animal Empathy (Ranger)', { archetype: 'Beastmaster' }, 4, ['Archetype', 'Ranger'])
    const druid = entry('feat', 'Animal Empathy (Druid)', { archetype: 'Beastmaster' }, 4, ['Archetype', 'Druid'])
    const slot = { key: 'archetype:4:0', category: 'archetype' as const, level: 4 }
    const c = { ...base, level: 4, feats: [feat(dedication.name, undefined, 'archetype:2:0')] }
    expect(eligibleFeats([dedication, ranger, druid], c, slot)).toEqual([ranger])
    expect(eligibleFeats([dedication, druid, ranger], { ...c, className: 'Champion' }, slot)).toEqual([ranger])
    expect(eligibleFeats([dedication, druid, ranger], { ...c, className: 'Champion' }, slot,
      { includeUnmetPrerequisites: true })).toEqual([ranger])
    const saved = { ...c, className: 'Champion', feats: [...c.feats, feat(druid.name, undefined, slot.key)] }
    expect(eligibleFeats([dedication, ranger, druid], saved, slot)).toEqual([druid])
    expect(eligibleFeats([dedication, ranger, druid], { ...c, className: 'Ranger' },
      { key: 'class:4:0', category: 'class', level: 4 })).toEqual([ranger])
    const owned = { ...c, feats: [...c.feats, feat('Animal Empathy (Ranger)', undefined, 'class:2:0')] }
    const options = eligibleFeats([dedication, ranger, druid], owned, slot)
    expect(options).not.toContain(ranger)
    expect(options).not.toContain(druid)
  })

  it('offers multi-companion Beastmaster feats under the single companion rule', () => {
    const slot = { key: 'archetype:20:0', category: 'archetype' as const, level: 20 }
    const feats = ['Additional Companion', 'Swift Guardian', "Beastmaster's Call", 'Lead the Pack', 'Pack Takedown']
      .map(name => entry('feat', name, {}, 4, ['Archetype']))
    const out = eligibleFeats(feats, { ...base, level: 20 }, slot)
    for (const feat of feats.filter(feat => !['Swift Guardian', "Beastmaster's Call", 'Lead the Pack', 'Pack Takedown'].includes(feat.name))) expect(out).toContain(feat)
    const swift = feats.find(feat => feat.name === 'Swift Guardian')!
    const check = (c: Character) => featSelectionPrerequisiteChecker(c, feats, slot)(swift).missing
    expect(check({ ...base, level: 20 })).toContain('two animal companions')
    expect(check({ ...base, level: 20, feats: [feat('Additional Companion', undefined, 'archetype:4:0')] })).not.toContain('two animal companions')
    const call = feats.find(feat => feat.name === "Beastmaster's Call")!
    expect(featSelectionPrerequisiteChecker({ ...base, level: 20 }, feats, slot)(call).missing).toContain('two animal companions')
  })

  it('requires Additional Companion for both pack feats under the house rule', () => {
    const previous = getSettings().packFeatsAdditionalCompanion
    onTestFinished(() => updateSettings({ packFeatsAdditionalCompanion: previous }))
    updateSettings({ packFeatsAdditionalCompanion: true })
    const slot = { key: 'archetype:20:0', category: 'archetype' as const, level: 20 }
    const lead = entry('feat', 'Lead the Pack', { prerequisite: 'Mature Animal Companion' }, 16, ['Archetype'])
    const takedown = entry('feat', 'Pack Takedown', { prerequisite: 'Lead the Pack' }, 20, ['Archetype'])
    const additional = entry('feat', 'Additional Companion', {}, 4, ['Archetype'])
    const entries = [lead, takedown, additional]
    for (const pack of [lead, takedown]) {
      const missing = (c: Character) => featSelectionPrerequisiteChecker(c, entries, slot)(pack).missing
      expect(missing({ ...base, level: 20 })).toContain('Additional Companion')
      expect(missing({ ...base, level: 20, companions: [{ id: 'a', name: '', type: 'Bear' }, { id: 'b', name: '', type: 'Wolf' }] }))
        .toContain('Additional Companion')
      expect(missing({ ...base, level: 20, feats: [feat('Additional Companion', undefined, 'archetype:4:0')] }))
        .not.toContain('Additional Companion')
      expect(missing({ ...base, level: 20, feats: [feat('Additional Companion', undefined, 'archetype:22:0')] }))
        .not.toContain('Additional Companion')
    }
    updateSettings({ packFeatsAdditionalCompanion: false })
    expect(featSelectionPrerequisiteChecker({ ...base, level: 20 }, entries, slot)(lead).missing).toContain('Mature Animal Companion')
    expect(featSelectionPrerequisiteChecker({ ...base, level: 20 }, entries, slot)(takedown).missing).toContain('Lead the Pack')
  })

  it('gates attack-specific Beastmaster feats by the companion and grants their maneuvers', () => {
    const dedication = entry('feat', 'Beastmaster Dedication', { archetype: 'Beastmaster' }, 2, ['Archetype', 'Dedication'])
    const sinking = entry('feat', 'Sinking Jaws', { archetype: 'Beastmaster', prerequisite: 'Beastmaster Dedication; animal companion with a jaws or fangs unarmed attack' }, 10, ['Archetype'])
    const tail = entry('feat', 'Sweeping Tail', { archetype: 'Beastmaster', prerequisite: 'Beastmaster Dedication; animal companion with a tail unarmed attack' }, 10, ['Archetype'])
    const slot = { key: 'archetype:10:0', category: 'archetype' as const, level: 10 }
    const c: Character = { ...base, level: 10, feats: [feat(dedication.name, undefined, 'archetype:2:0')],
      companions: [{ id: 'a', name: '', type: 'Bear' }] }
    const out = eligibleFeats([dedication, sinking, tail, bear], c, slot)
    expect(out).toContain(sinking)
    expect(out).not.toContain(tail)
    const owned = { ...c, feats: [...c.feats, feat('Sinking Jaws', undefined, 'archetype:10:0')] }
    const stats = companionStats(owned, [bear], 'Bear', undefined, 'a')!
    expect(stats.beastmasterManeuvers.map(m => m.name)).toEqual(['Sinking Jaws'])
    expect(stats.beastmasterManeuvers[0].description).toContain(`${10 + stats.mods.str} piercing`)
    expect(stats.beastmasterManeuvers[0].damage).toEqual({ label: 'Damage', dice: 0, sides: 0,
      bonus: 10 + stats.mods.str, type: 'piercing' })
  })

  it('adds Pack Movement, Heightened Instincts and Call Companion notes', () => {
    const c: Character = { ...base, level: 10, feats: [feat('Pack Movement', undefined, 'archetype:8:0'), feat('Heightened Instincts', undefined, 'archetype:10:0')],
      companions: [{ id: 'a', name: '', type: 'Bear' }, { id: 'b', name: '', type: 'Bear' }] }
    const stats = companionStats(c, [bear], 'Bear', undefined, 'a')!
    expect(stats.beastmasterSpecial.map(x => x.name)).toEqual(['Pack Movement', 'Heightened Instincts', 'Call Companion'])
  })

  it.each([
    ['Champion', 'Loyal Warhorse', 'Imposing Destrier', 'Auspicious Mount'],
    ['Commander', 'Battle-Tested Companion', 'Battle-Hardened Companion', 'Peerless Mascot Companion'],
    ['Druid', 'Mature Animal Companion (Druid)', 'Incredible Companion (Druid)', 'Specialized Companion (Druid)'],
    ['Ranger', 'Mature Animal Companion (Ranger)', 'Incredible Companion (Ranger)', 'Specialized Companion (Ranger)'],
  ])('prefers native %s companion progression before any upgrades are selected', (className, matureName, advancedName, specializedName) => {
    const previous = getSettings().singleAnimalCompanion
    const dedication = entry('feat', 'Beastmaster Dedication', { archetype: 'Beastmaster' }, 2, ['Archetype', 'Dedication'])
    const native = [matureName, advancedName, specializedName].map((name, i) =>
      entry('feat', name, {}, [6, 10, 16][i], [className]))
    const archetype = ['Mature Beastmaster Companion', 'Incredible Beastmaster Companion', 'Specialized Beastmaster Companion',
      'Impressive Mount', 'Incredible Mount', 'Specialized Mount'].map((name, i) =>
      entry('feat', name, { archetype: 'Beastmaster' }, [4, 8, 14][i % 3], ['Archetype']))
    const sideBySide = entry('feat', 'Side by Side (Druid)', { archetype: 'Beastmaster', prerequisite: 'Animal Companion' }, 14, ['Druid'])
    const entries = [dedication, ...native, ...archetype, sideBySide]
    const c: Character = { ...base, className, level: 20, feats: [feat(dedication.name, undefined, 'archetype:2:0')] }
    const slot = { key: 'archetype:20:0', category: 'archetype' as const, level: 20 }
    const before = JSON.stringify(c)
    try {
      updateSettings({ singleAnimalCompanion: true })
      const offered = eligibleFeats(entries, c, slot)
      for (const option of archetype) {
        expect(offered.includes(option)).toBe(['Champion', 'Commander'].includes(className)
          && ['Specialized Beastmaster Companion', 'Specialized Mount'].includes(option.name))
      }
      if (className === 'Druid') expect(offered).not.toContain(sideBySide)
      else expect(offered).toContain(sideBySide)
      for (const option of native) expect(eligibleFeats(entries, c, { ...slot, category: 'class' })).toContain(option)
      expect(eligibleFeats(entries, { ...c, level: 4 }, { ...slot, level: 4, key: 'archetype:4:0' })).not.toContain(archetype[0])
      for (const option of archetype) {
        const saved = { ...c, feats: [...c.feats, { ...feat(option.name, undefined, slot.key), sourceId: option.id }] }
        expect(eligibleFeats(entries, saved, slot, { includeUnmetPrerequisites: true })).toContain(option)
      }
      updateSettings({ singleAnimalCompanion: false })
      for (const option of archetype) expect(eligibleFeats(entries, c, slot)).toContain(option)
      expect(JSON.stringify(c)).toBe(before)
    } finally { updateSettings({ singleAnimalCompanion: previous }) }
  })

  it('hides other classes\' rank-up feats once the Beastmaster feat of that stage is owned', () => {
    const dedication = entry('feat', 'Beastmaster Dedication', { archetype: 'Beastmaster' }, 2, ['Archetype', 'Dedication'])
    const beastmaster = entry('feat', 'Mature Beastmaster Companion', { archetype: 'Beastmaster' }, 4, ['Archetype'])
    const mount = entry('feat', 'Impressive Mount', {}, 4, ['Champion'])
    const entries = [dedication, beastmaster, mount]
    const slot = { key: 'class:6:0', category: 'class' as const, level: 6 }
    const c: Character = { ...base, className: 'Champion', level: 6, feats: [feat(dedication.name, undefined, 'archetype:2:0')] }
    expect(eligibleFeats(entries, c, slot)).toContain(mount)
    const owned = { ...c, feats: [...c.feats, feat(beastmaster.name, undefined, 'archetype:4:0')] }
    expect(eligibleFeats(entries, owned, slot)).not.toContain(mount)
  })

  it('uses only native progression available in the character ruleset', () => {
    const dedication = entry('feat', 'Beastmaster Dedication', { archetype: 'Beastmaster' }, 2, ['Archetype', 'Dedication'])
    const mature = entry('feat', 'Mature Beastmaster Companion', { archetype: 'Beastmaster' }, 4, ['Archetype'])
    const foreign: ContentEntry = { ...entry('feat', 'Loyal Warhorse', {}, 6, ['Champion']), systems: ['sf2e'] }
    const c: Character = { ...base, className: 'Champion', feats: [feat(dedication.name, undefined, 'archetype:2:0')] }
    expect(eligibleFeats([dedication, mature, foreign], c, { key: 'archetype:4:0', category: 'archetype', level: 4 })).toContain(mature)
  })

  it.each([
    ['Champion', 'Imposing Destrier', 'Auspicious Mount', 'Auspice'],
    ['Commander', 'Battle-Hardened Companion', 'Peerless Mascot Companion', 'Ambusher'],
  ])('lets %s supplement its single native specialization up to three total', (className, advancedName, nativeName, choice) => {
    const previous = getSettings().singleAnimalCompanion
    const dedication = entry('feat', 'Beastmaster Dedication', { archetype: 'Beastmaster' }, 2, ['Archetype', 'Dedication'])
    const advanced = entry('feat', advancedName, {}, 10, [className])
    const native = entry('feat', nativeName, { prerequisite: advancedName }, 16, [className])
    const specialized = entry('feat', 'Specialized Beastmaster Companion',
      { archetype: 'Beastmaster', prerequisite: 'Incredible Beastmaster Companion', repeatable: true }, 14, ['Archetype'])
    const entries = [dedication, advanced, native, specialized]
    const c: Character = { ...base, className, level: 20, feats: [
      feat(dedication.name, undefined, 'archetype:2:0'), feat(advanced.name, 'Nimble', 'class:10:0'),
      feat(native.name, choice, 'class:16:0'),
    ] }
    const slot = { key: 'archetype:20:0', category: 'archetype' as const, level: 20 }
    try {
      updateSettings({ singleAnimalCompanion: true })
      expect(eligibleFeats(entries, c, slot)).toContain(specialized)
      const second = { ...c, feats: [...c.feats, feat(specialized.name, 'Racer', 'archetype:18:0')] }
      expect(eligibleFeats(entries, second, slot)).toContain(specialized)
      const third = { ...second, feats: [...second.feats, feat(specialized.name, undefined, 'archetype:20:1')] }
      expect(eligibleFeats(entries, third, slot)).not.toContain(specialized)
      expect(eligibleFeats(entries, third, { ...slot, key: 'archetype:20:1' })).toContain(specialized)
      expect(specializationOptions(second, [], second.feats.length)).not.toContain(choice)
      expect(specializationOptions(second, [], second.feats.length)).not.toContain('Racer')
      expect(eligibleFeats(entries, third, { ...slot, category: 'class' })).not.toContain(native)
    } finally { updateSettings({ singleAnimalCompanion: previous }) }
  })

  it('offers Beastmaster Side by Side at level 14 without requiring the Druid Animal Companion feat', () => {
    const previous = getSettings().championBeastmaster
    const dedication = entry('feat', 'Beastmaster Dedication', { archetype: 'Beastmaster' }, 2, ['Archetype', 'Dedication'])
    const animal = entry('feat', 'Animal Companion', {}, 1, ['Druid', 'Ranger'])
    const sideBySide = entry('feat', 'Side by Side (Druid)', {
      archetype: 'Beastmaster', archetype_levels: 'Beastmaster: 14', prerequisite: animal.name,
    }, 10, ['Druid'])
    const entries = [dedication, animal, sideBySide]
    const c: Character = { ...base, className: 'Champion', level: 14,
      feats: [feat('Faithful Steed', undefined, 'class:1:0'), feat(dedication.name, undefined, 'archetype:2:0')],
      companions: [{ id: 'horse', type: 'Horse', name: '' }] }
    const slot = { key: 'archetype:14:0', category: 'archetype' as const, level: 14 }
    try {
      updateSettings({ championBeastmaster: false })
      expect(featSelectionPrerequisiteChecker(c, entries, slot)(sideBySide)).toEqual({ missing: [], manual: [] })
      expect(eligibleFeats(entries, c, slot)).toContain(sideBySide)
      expect(eligibleFeats(entries, { ...c, level: 13 }, { ...slot, level: 13, key: 'archetype:13:0' })).not.toContain(sideBySide)
      expect(eligibleFeats(entries, { ...c, feats: c.feats.slice(0, 1) }, slot)).not.toContain(sideBySide)
      const selected = { ...c, feats: [...c.feats, feat(sideBySide.name, undefined, 'class:10:0')] }
      expect(eligibleFeats(entries, selected, slot)).not.toContain(sideBySide)
    } finally { updateSettings({ championBeastmaster: previous }) }
  })

  it('applies Commander native maturity, advanced training and ordinary specializations', () => {
    const c: Character = { ...base, className: 'Commander', level: 16,
      feats: [feat('Battle-Tested Companion'), feat('Battle-Hardened Companion', 'Nimble'), feat('Peerless Mascot Companion', 'Ambusher')] }
    expect(companionAdvancement(c)).toEqual({ mature: true, advanced: 'Nimble', specializations: ['Ambusher'] })
    expect(companionAdvancement({ ...c, level: 1 })).toEqual({ mature: false, advanced: undefined, specializations: [] })
    const specialized = entry('feat', 'Peerless Mascot Companion', {}, 16, ['Commander'])
    expect(eligibleFeats([specialized], { ...c, level: 20 },
      { key: 'class:20:0', category: 'class', level: 20 })).not.toContain(specialized)
  })

  it('offers and applies Peerless Mascot through Commander companion specialization feats', () => {
    const c: Character = { ...base, className: 'Commander', level: 16,
      feats: [feat('Battle-Hardened Companion', 'Savage'), feat('Peerless Mascot Companion')],
      companions: [{ id: 'bear', type: 'Bear', name: '' }] }
    expect(specializationOptions(c, [], 1)).toContain('Peerless Mascot')
    expect(specializationOptions({ ...c, className: 'Ranger' }, [], 1)).not.toContain('Peerless Mascot')
    expect(specializationOptions({ ...c, feats: [c.feats[0], feat('Specialized Companion')] }, [], 1))
      .not.toContain('Peerless Mascot')
    const beastmaster = { ...c, feats: [feat("Commander's Companion"), feat('Specialized Beastmaster Companion')] }
    expect(specializationOptions(beastmaster, [], 1)).toContain('Peerless Mascot')
    expect(companionAdvancement({ ...beastmaster, feats: [beastmaster.feats[0],
      { ...beastmaster.feats[1], choice: 'Peerless Mascot' }] }).specializations).toContain('Peerless Mascot')
    expect(specializationOptions({ ...beastmaster, className: 'Ranger' }, [], 1)).not.toContain('Peerless Mascot')
    const selected = { ...c, feats: [c.feats[0], { ...c.feats[1], choice: 'Peerless Mascot' }] }
    const other = { ...selected, feats: [selected.feats[0], { ...selected.feats[1], choice: 'Ambusher' }] }
    const source = { ...bear, data: { ...bear.data, speed_raw: '35 feet, fly 60 feet, swim 20 feet' } }
    for (const [level, bonus] of [[16, 20], [18, 25], [20, 30]]) {
      const peerless = companionStats({ ...selected, level }, [source], 'Bear', companionAdvancement({ ...selected, level }))!
      const standard = companionStats({ ...other, level }, [source], 'Bear', companionAdvancement({ ...other, level }))!
      expect(peerless.hp - standard.hp).toBe(bonus)
      expect(peerless.mods.int).toBe(standard.mods.int + 2)
      expect(peerless.mods.wis).toBe(standard.mods.wis + 1)
      expect(peerless.traits).toContain('Beast')
      expect(peerless.skills.find(skill => skill.name === 'Warfare Lore')).toMatchObject({ rank: 2, bonus: level + 4 + peerless.mods.int })
      expect(peerless.speed).toBe('60 feet, fly 60 feet, swim 60 feet, climb 60 feet')
    }
    expect(companionAdvancement({ ...selected, className: 'Ranger' }).specializations).not.toContain('Peerless Mascot')
    expect(companionStats({ ...selected, level: 3 }, [source], 'Bear', companionAdvancement({ ...selected, level: 3 }))?.peerlessMascot).toBe(false)
  })

  it('hides Mature and Incredible Beastmaster Companion but lets class advancement unlock Specialized', () => {
    const mature = entry('feat', 'Mature Beastmaster Companion', {}, 4, ['Archetype'])
    const incredible = entry('feat', 'Incredible Beastmaster Companion', {}, 10, ['Archetype'])
    const specialized = entry('feat', 'Specialized Beastmaster Companion', { prerequisite: 'Incredible Beastmaster Companion' }, 14, ['Archetype'])
    const slot = { key: 'archetype:14:0', category: 'archetype' as const, level: 14 }
    const c = { ...base, level: 14, feats: [feat('Incredible Companion (Druid)', 'Nimble', 'class:10:0')] }
    const out = eligibleFeats([mature, incredible, specialized], c, slot)
    expect(out).not.toContain(mature)
    expect(out).not.toContain(incredible)
    expect(out).toContain(specialized)
    expect(eligibleFeats([incredible, specialized], { ...c, feats: [] }, slot)).not.toContain(specialized)
  })

  it('retains needed Beastmaster advancement and recognizes equivalent class and mount training', () => {
    const previous = getSettings().singleAnimalCompanion
    const dedication = entry('feat', 'Beastmaster Dedication', {}, 2, ['Archetype', 'Dedication'])
    const mature = entry('feat', 'Mature Beastmaster Companion', { prerequisite: dedication.name }, 4, ['Archetype'])
    const incredible = entry('feat', 'Incredible Beastmaster Companion', { prerequisite: mature.name }, 8, ['Archetype'])
    const specialized = entry('feat', 'Specialized Beastmaster Companion', { prerequisite: incredible.name }, 14, ['Archetype'])
    const entries = [dedication, mature, incredible, specialized]
    const slot = { key: 'archetype:14:0', category: 'archetype' as const, level: 14 }
    const young = { ...base, level: 14, feats: [feat(dedication.name, undefined, 'archetype:2:0')],
      companions: [{ id: 'bear', type: 'Bear', name: '' }] }
    try {
      updateSettings({ singleAnimalCompanion: true })
      expect(eligibleFeats(entries, young, slot)).toContain(mature)
      expect(eligibleFeats(entries, young, slot)).not.toContain(incredible)
      for (const name of ['Mature Animal Companion (Ranger)', 'Impressive Mount']) {
        const c = { ...young, feats: [...young.feats, feat(name, undefined, 'class:4:0')] }
        expect(eligibleFeats(entries, c, slot)).not.toContain(mature)
        expect(eligibleFeats(entries, c, slot)).toContain(incredible)
        expect(eligibleFeats(entries, c, slot)).not.toContain(specialized)
      }
      const advanced = { ...young, feats: [...young.feats, feat('Incredible Mount', 'Savage', 'archetype:8:0')] }
      expect(eligibleFeats(entries, advanced, slot)).not.toContain(mature)
      expect(eligibleFeats(entries, advanced, slot)).not.toContain(incredible)
      expect(eligibleFeats(entries, advanced, slot)).toContain(specialized)
      const before = JSON.stringify(advanced)
      const saved = { ...advanced, feats: [...advanced.feats, feat(incredible.name, 'Nimble', slot.key)] }
      expect(eligibleFeats(entries, saved, slot)).toContain(incredible)
      expect(JSON.stringify(advanced)).toBe(before)
      const future = { ...young, feats: [...young.feats, feat('Incredible Mount', 'Savage', 'archetype:16:0')] }
      expect(eligibleFeats(entries, future, slot)).toContain(mature)
      expect(eligibleFeats(entries, future, slot)).not.toContain(specialized)
      updateSettings({ singleAnimalCompanion: false })
      expect(eligibleFeats(entries, advanced, slot)).toContain(mature)
      expect(eligibleFeats(entries, advanced, slot)).not.toContain(specialized)
      const pack = entry('feat', 'Lead the Pack', {}, 16, ['Archetype'])
      const withAdditional = { ...young, level: 20, feats: [...young.feats, feat('Additional Companion', undefined, 'archetype:4:0')] }
      expect(eligibleFeats([pack], withAdditional, { ...slot, level: 20 })).toContain(pack)
    } finally { updateSettings({ singleAnimalCompanion: previous }) }
  })

  it('prefers an available Splendid Companion over equivalent mount feats without losing saved selections', () => {
    const previous = getSettings().singleAnimalCompanion
    const trainer = entry('feat', 'Animal Trainer Dedication', { archetype: 'Animal Trainer' }, 2, ['Archetype', 'Dedication'])
    const beastmaster = entry('feat', 'Beastmaster Dedication', { archetype: 'Beastmaster' }, 2, ['Archetype', 'Dedication'])
    const cavalier = entry('feat', 'Cavalier Dedication', { archetype: 'Cavalier' }, 2, ['Archetype', 'Dedication'])
    const mature = entry('feat', 'Mature Trained Companion', { archetype: 'Animal Trainer' }, 6, ['Archetype'])
    const splendid = entry('feat', 'Splendid Companion', { archetype: 'Animal Trainer', prerequisite: mature.name }, 12, ['Archetype'])
    const beast = entry('feat', 'Incredible Beastmaster Companion', { archetype: 'Beastmaster' }, 8, ['Archetype'])
    const mount = entry('feat', 'Incredible Mount', { archetype: 'Cavalier' }, 8, ['Archetype'])
    const data = [trainer, beastmaster, cavalier, mature, splendid, beast, mount]
    const slot = { key: 'archetype:12:0', category: 'archetype' as const, level: 12 }
    const c: Character = { ...base, level: 12, feats: [
      feat(trainer.name, undefined, 'archetype:2:0'), feat(beastmaster.name, undefined, 'archetype:4:0'),
      feat(cavalier.name, undefined, 'archetype:6:0'), feat(mature.name, undefined, 'archetype:8:0'),
    ] }
    try {
      updateSettings({ singleAnimalCompanion: true })
      expect(eligibleFeats(data, c, slot)).toContain(splendid)
      for (const option of [beast, mount]) {
        expect(eligibleFeats(data, c, slot)).not.toContain(option)
        expect(eligibleFeats(data, c, slot, { includeUnmetPrerequisites: true, name: option.name })).not.toContain(option)
        const saved = { ...c, feats: [...c.feats, feat(option.name, 'Nimble', slot.key)] }
        expect(eligibleFeats(data, saved, slot)).toContain(option)
      }
      const tooEarly = { ...c, level: 10 }
      const earlySlot = { ...slot, key: 'archetype:10:0', level: 10 }
      expect(eligibleFeats(data, tooEarly, earlySlot)).toContain(beast)
      expect(eligibleFeats(data, tooEarly, earlySlot)).toContain(mount)
      const withoutTrainer = { ...c, feats: c.feats.filter(feat => feat.name !== trainer.name) }
      expect(eligibleFeats(data, withoutTrainer, slot)).toContain(beast)
      expect(eligibleFeats(data, withoutTrainer, slot)).toContain(mount)
      const withoutMature = { ...c, feats: c.feats.filter(feat => feat.name !== mature.name) }
      expect(eligibleFeats(data, withoutMature, slot)).toContain(beast)
      expect(eligibleFeats(data, withoutMature, slot)).toContain(mount)
      updateSettings({ singleAnimalCompanion: false })
      expect(eligibleFeats(data, c, slot)).not.toContain(beast)
      expect(eligibleFeats(data, c, slot)).not.toContain(mount)
      const selectedSplendid = { ...c, feats: [...c.feats, feat(splendid.name, 'Savage', 'archetype:12:1')] }
      expect(eligibleFeats(data, selectedSplendid, slot)).not.toContain(beast)
      const futureSplendid = { ...withoutTrainer, feats: [...withoutTrainer.feats, feat(splendid.name, 'Savage', 'archetype:14:0')] }
      expect(eligibleFeats(data, futureSplendid, slot)).toContain(beast)
    } finally { updateSettings({ singleAnimalCompanion: previous }) }
  })

  it('lets Specialized Mount be taken three times only, including unassigned specialization choices', () => {
    const dedication = entry('feat', 'Cavalier Dedication', { archetype: 'Cavalier' }, 2, ['Archetype', 'Dedication'])
    const spec = entry('feat', 'Specialized Mount', { archetype: 'Cavalier', repeatable: true }, 14, ['Archetype'])
    const slot = { key: 'archetype:14:4', category: 'archetype' as const, level: 14 }
    const take = (n: number) => ({
      ...base, level: 14, feats: [feat(dedication.name, undefined, 'archetype:2:0'),
        ...Array.from({ length: n }, (_, i) => feat(spec.name, undefined, `archetype:14:${i}`))],
    })
    expect(eligibleFeats([dedication, spec], take(2), slot)).toContain(spec)
    expect(eligibleFeats([dedication, spec], take(3), slot)).not.toContain(spec)
  })

  it('shares the three-specialization cap across class, mount, and Beastmaster feats', () => {
    const specialized = entry('feat', 'Specialized Beastmaster Companion', {}, 14, ['Archetype'])
    const slot = { key: 'archetype:16:0', category: 'archetype' as const, level: 16 }
    const c = { ...base, level: 16, feats: [feat('Specialized Companion', 'Ambusher', 'class:14:0'),
      feat('Specialized Mount', 'Racer', 'archetype:14:0')] }
    expect(eligibleFeats([specialized], c, slot)).toContain(specialized)
    expect(eligibleFeats([specialized], { ...c, feats: [...c.feats,
      feat(specialized.name, undefined, 'archetype:14:1')] }, slot)).not.toContain(specialized)
  })

  it.each(['Incredible Companion (Ranger)', 'Incredible Companion (Druid)', 'Incredible Beastmaster Companion', 'Imposing Destrier'])(
    'hides duplicate Incredible Mount after %s but retains access to Specialized Mount', name => {
      const previous = getSettings().singleAnimalCompanion
      const dedication = entry('feat', 'Cavalier Dedication', { archetype: 'Cavalier' }, 2, ['Archetype', 'Dedication'])
      const impressive = entry('feat', 'Impressive Mount', { archetype: 'Cavalier', prerequisite: dedication.name }, 4, ['Archetype'])
      const incredible = entry('feat', 'Incredible Mount', { archetype: 'Cavalier', prerequisite: impressive.name }, 8, ['Archetype'])
      const specialized = entry('feat', 'Specialized Mount', { archetype: 'Cavalier', prerequisite: incredible.name }, 14, ['Archetype'])
      const entries = [dedication, impressive, incredible, specialized]
      const slot = { key: 'archetype:14:0', category: 'archetype' as const, level: 14 }
      const c = { ...base, level: 14, feats: [feat(dedication.name, undefined, 'archetype:2:0'),
        feat(impressive.name, undefined, 'archetype:4:0'), feat(name, 'Nimble', 'class:6:0')] }
      try {
        updateSettings({ singleAnimalCompanion: true })
        expect(eligibleFeats(entries, c, slot)).not.toContain(incredible)
        expect(eligibleFeats(entries, c, slot)).toContain(specialized)
        const selected = { ...c, feats: [...c.feats, feat(incredible.name, 'Savage', slot.key)] }
        expect(eligibleFeats(entries, selected, slot)).toContain(incredible)
        const young = { ...c, companions: [{ id: 'bear', type: 'Bear', name: '' }], feats: [c.feats[0], c.feats[1]] }
        expect(eligibleFeats(entries, young, slot)).toContain(incredible)
        expect(eligibleFeats(entries, young, slot)).not.toContain(specialized)
        const future = { ...c, feats: [...c.feats.slice(0, 2), feat(name, 'Nimble', 'class:16:0')] }
        expect(eligibleFeats(entries, future, slot)).toContain(incredible)
        expect(eligibleFeats(entries, future, slot)).not.toContain(specialized)
        updateSettings({ singleAnimalCompanion: false })
        expect(eligibleFeats(entries, c, slot)).toContain(incredible)
        expect(eligibleFeats(entries, c, slot)).not.toContain(specialized)
      } finally { updateSettings({ singleAnimalCompanion: previous }) }
    })

  it('applies mount advancement and specialization through the companion calculator', () => {
    const mount = { ...base, feats: [feat('Impressive Mount'), feat('Incredible Mount', 'Nimble'), feat('Specialized Mount', 'Ambusher')] }
    const companion = { ...base, feats: [feat('Mature Animal Companion'), feat('Incredible Companion', 'Nimble'), feat('Specialized Companion', 'Ambusher')] }
    expect(companionAdvancement({ ...base, feats: [feat('Impressive Mount')] }).mature).toBe(true)
    expect(companionAdvancement(mount)).toEqual({ mature: true, advanced: 'Nimble', specializations: ['Ambusher'] })
    expect(companionStats(mount, [bear], 'Bear', companionAdvancement(mount)))
      .toEqual(companionStats(companion, [bear], 'Bear', companionAdvancement(companion)))
  })

  it('shares distinct specialization options between mount and companion feats', () => {
    const c = { ...base, feats: [feat('Specialized Companion', 'Ambusher'), feat('Specialized Mount', 'Racer')] }
    expect(specializationOptions(c, [], 1)).not.toContain('Ambusher')
    expect(specializationOptions(c, [], 1)).toContain('Racer')
    expect(specializationOptions(c, [], 0)).not.toContain('Racer')
    expect(companionAdvancement(c).specializations).toEqual(['Ambusher', 'Racer'])
  })
})

describe('construct companions', () => {
  it('advances through the Advanced, Incredible and Paragon construct feats', () => {
    const at = (level: number, names: string[]) => {
      const c: Character = { ...base, level, className: 'Inventor', feats: names.map(name => feat(name)) }
      const advancement = constructCompanionAdvancement(c)
      return { advancement, stats: companionStats(c, [CONSTRUCT_COMPANION_ENTRY], CONSTRUCT_COMPANION_NAME, advancement, 'x')! }
    }
    const prototype = at(14, [])
    const advanced = at(14, ['Advanced Construct Companion'])
    const incredible = at(14, ['Advanced Construct Companion', 'Incredible Construct Companion'])
    const paragon = at(14, ['Advanced Construct Companion', 'Incredible Construct Companion', 'Paragon Companion'])
    expect(prototype.advancement.constructStage).toBe(0)
    expect([advanced, incredible, paragon].map(stage => stage.advancement.constructStage)).toEqual([1, 2, 3])
    expect(advanced.stats.mods.str - prototype.stats.mods.str).toBe(1)
    expect(incredible.stats.mods.str - advanced.stats.mods.str).toBe(2)
    expect(paragon.stats.mods.str - incredible.stats.mods.str).toBe(1)
    expect(advanced.stats.attacks[0].damage).toMatch(/^2d8/)
    expect(paragon.stats.attacks[0].damage).toMatch(/^3d8/)
    expect(paragon.stats.attacks[0].traits).toContain('Magical')
  })
})

it('lets beak attacks qualify for Sinking Jaws', () => {
  const shape = (type: string, attack = 'Beak') => ({ attacks: [{ name: attack, traits: 'finesse' }], size: 'Medium', speed: '60 feet', type })
  expect(BEASTMASTER_FEATS['Sinking Jaws'].qualifies(shape('Forest Griffon'))).toBe(true)
  expect(BEASTMASTER_FEATS['Sinking Jaws'].qualifies(shape('Bird'))).toBe(true)
  expect(BEASTMASTER_FEATS['Sinking Jaws'].qualifies(shape('Cat', 'Claw'))).toBe(false)
})
