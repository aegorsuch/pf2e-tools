import { afterEach, expect, it, vi } from 'vitest'
import { AON_IMPORT_VERSION, importFromAon, mapAonHit, mapAonHits } from './aon'
import { armorUpgradeEntries, armorUpgradeSlots, automaticArmorUpgradeSlotsUsed, automaticArmorUpgradeUsesSlot, automaticFeatGrants, automaticSpecificArmorUpgrades, automaticWeaponUpgrades, boostSlots, classDifficultyClass, effectiveArmor, effectiveWeapon, eligibleFeats, featPrerequisiteChecker, gearPickerEntries, resistances } from './builder'
import { isSpecificGear } from './GearSection'
import { groupHomebrew } from './HomebrewList'
import { homebrewCharacterOptions, migrateCopiedFeats } from './supplemental'
import type { Character, OwnedArmor } from './types'
import sf2eSnapshot from '../public/data/aon-sf2e.json?raw'
import pf2eSnapshot from '../public/data/aon-pf2e.json?raw'
import { getSettings, updateSettings } from './settings'
import { weaponBoostDamage } from './weaponBoost'

const stored = vi.hoisted(() => ({ bulkPut: vi.fn() }))
vi.mock('./db', () => ({
  db: { content: {
    where: () => ({ startsWith: () => ({ filter: () => ({ toArray: async () => [] }) }) }),
    bulkPut: stored.bulkPut,
  } },
  ensureSupplementalContent: async () => {},
}))
afterEach(() => vi.unstubAllGlobals())

it('imports Scatter radii from the matching weapon form', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Explosive Dogslicer (Melee)', 'Explosive Dogslicer (Ranged)',
    'Blunderbuss', 'Dragon-Mouth Pistol'].includes(String(hit._source?.name))), 'pf2e')
  expect(entries.find(entry => entry.name === 'Explosive Dogslicer (Ranged)')?.traits).toContain('Scatter 5')
  expect(entries.find(entry => entry.name === 'Explosive Dogslicer (Melee)')?.traits).not.toContain('Scatter 5')
  expect(entries.find(entry => entry.name === 'Blunderbuss')?.traits).toContain('Scatter 10')
  expect(entries.find(entry => entry.name === 'Dragon-Mouth Pistol')?.traits).toContain('Scatter 5')
  const unknown = mapAonHit({ _id: 'unknown', _source: { name: 'Unknown', category: 'weapon',
    trait: ['Scatter'], markdown: '<traits><trait label="Scatter" /></traits>' } }, 'pf2e')
  expect(unknown?.traits).toEqual(['Scatter'])
})

it('retains the area shape of Starfinder weapons', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const scattergun = mapAonHits(hits.filter(hit => hit._source?.name === 'Scattergun'), 'sf2e')
    .find(entry => entry.kind === 'weapon')
  expect(scattergun?.traits).toContain('Area (cone)')
})

it('preserves paragraph normalization when importing repeated text', () => {
  const hits = [
    { _id: 'first', _source: { name: 'First', category: 'spell',
      markdown: '**Shared** [text](/rules)  with\nspacing.\n\n<em>Other</em> text.' } },
    { _id: 'second', _source: { name: 'Second', category: 'spell',
      markdown: '**Shared** [text](/rules)  with\nspacing.\n\n<em>Other</em> text.' } },
  ]
  const entries = mapAonHits(hits, 'pf2e')
  expect(entries).toEqual(hits.map(hit => mapAonHit(hit, 'pf2e')))
  expect(entries[0].description).toBe('Shared text with spacing.\n\nOther text.')
})

it('copies catalog fields in schema order and preserves inherited and non-enumerable values', () => {
  const source = { name: 'Test', category: 'feat', range: 30, hp: 0, mount: false, language: ['Common', 'Elven'], skill: [] }
  Object.defineProperty(source, 'size', { value: 'Small' })
  const data = mapAonHit({ _source: source }, 'pf2e')!.data
  expect(data).toMatchObject({ hp: 0, size: 'Small', language: 'Common, Elven', range: 30, mount: false })
  expect(data.skill).toBeUndefined()
  expect(Object.keys(data).filter(key => ['hp', 'size', 'language', 'range', 'mount'].includes(key)))
    .toEqual(['hp', 'size', 'language', 'range', 'mount'])
  const inherited = Object.assign(Object.create({ hp: 10 }), { name: 'Inherited', category: 'feat' })
  expect(mapAonHit({ _source: inherited }, 'pf2e')!.data.hp).toBe(10)
})

it('imports Boost dice for every Plasma Caster grade', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => /^(?:(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) )?Plasma Caster$/
    .test(String(hit._source?.name))), 'sf2e')
  expect(entries).toHaveLength(8)
  for (const entry of entries) {
    expect(entry.traits).toContain('Boost d10')
    expect(weaponBoostDamage(entry, entry.traits)).toBe(
      /^(Elite|Ultimate) /.test(entry.name) ? '3d10' : /^Paragon /.test(entry.name) ? '4d10'
        : /^(Advanced|Superior) /.test(entry.name) ? '2d10' : '1d10')
  }
})

it('imports both feats granted by Shield Ace Dedication', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => hit._source?.name === 'Shield Ace Dedication'), 'sf2e')
  expect(entries[0].data.grants_feats).toBe('Shield Block, Quick Repair')
  const c: Character = { id: 'shield-ace', name: 'Test', systems: ['sf2e'], className: 'Solarian', level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Shield Ace Dedication', type: 'Dedication Feat', level: 2, slot: 'archetype:2:g104' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  expect(automaticFeatGrants(c, entries)).toEqual(expect.arrayContaining([
    expect.objectContaining({ name: 'Shield Block', source: 'Shield Ace Dedication' }),
    expect.objectContaining({ name: 'Quick Repair', source: 'Shield Ace Dedication' }),
  ]))
})

it('imports fixed Wild Hunter Lore and only one Snarecrafter feat grant', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Wild Hunter Dedication', 'Snarecrafter Dedication']
    .includes(String(hit._source?.name))), 'pf2e')
  const c: Character = { id: 'dedications', name: 'Test', systems: ['pf2e'], level: 8,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: entries.map(entry => ({ name: entry.name, type: 'Dedication Feat', level: entry.level, sourceId: entry.id })),
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const grants = automaticFeatGrants(c, entries)
  expect(grants.filter(grant => grant.source === 'Snarecrafter Dedication' && grant.name === 'Snare Crafting')).toHaveLength(1)
  expect(grants).toContainEqual({ name: 'Additional Lore', source: 'Wild Hunter Dedication', level: 8, choice: 'Hunting' })
})

it.each(['Cold', 'Fire'] as const)('resolves old %s Stormbreaker variants as standard armor', energy => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => /^(?:(?:Advanced|Superior|Elite|Ultimate|Paragon) )?Stormbreaker Armor$/.test(String(hit._source?.name))
    || /^Energy Shielding \((?:Commercial|Tactical|Advanced)\)$/.test(String(hit._source?.name))), 'sf2e')
  expect(gearPickerEntries(entries, 'armor').some(entry => entry.name === `Stormbreaker Armor (${energy})`)).toBe(false)
  const armor: OwnedArmor = { id: 'armor', name: `Stormbreaker Armor (${energy})`, worn: true, potency: 0, resilient: 0, runes: [] }
  const c: Character = { id: 'variant', name: 'Test', systems: ['sf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0, armors: [armor] }
  const effective = effectiveArmor(c, entries, armor)
  expect(effective.name).toBe('Paragon Stormbreaker Armor')
  expect(resistances(c, entries)).toContainEqual({ damage: 'Electricity', value: 15,
    source: 'Energy Shielding (Advanced) (Electricity)' })
  expect(resistances(c, entries)).not.toContainEqual(expect.objectContaining({ source: 'Energy Shielding (Advanced) (Fire)' }))
  expect(resistances(c, entries)).not.toContainEqual(expect.objectContaining({ source: 'Energy Shielding (Advanced) (Cold)' }))
})

it('removes only Starfinder Society membership from Field Agent Dedication prerequisites', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Starfinder Field Agent Dedication', 'Mission Briefing']
    .includes(String(hit._source?.name))), 'sf2e')
  const dedication = entries.find(entry => entry.name === 'Starfinder Field Agent Dedication')!
  expect(String(dedication.data.prerequisite)).not.toMatch(/member of the Starfinder Society/i)
  expect(String(dedication.data.prerequisite)).toMatch(/trained in Society/i)
  expect(dedication.description).not.toMatch(/member of the Starfinder Society/i)
  expect(dedication.description).toMatch(/trained in Society/i)
  expect(entries.find(entry => entry.name === 'Mission Briefing')?.data.prerequisite)
    .toContain('Starfinder Field Agent Dedication')
})

it('offers Danger Awareness at its Field Agent archetype level with the automatic dedication', () => {
  const previous = getSettings()
  try {
    updateSettings({ envoyFieldAgent: true })
    const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
    const entries = mapAonHits(hits.filter(hit => ['Starfinder Field Agent Dedication', 'Danger Awareness']
      .includes(String(hit._source?.name))), 'sf2e')
    const c: Character = { id: 'field-agent', name: 'Test', systems: ['sf2e'], className: 'Envoy', level: 4,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
    const danger = entries.find(entry => entry.name === 'Danger Awareness')!
    expect(eligibleFeats(entries, c, { category: 'archetype', level: 2, key: 'archetype:2:0' })).not.toContain(danger)
    expect(eligibleFeats(entries, c, { category: 'archetype', level: 4, key: 'archetype:4:0' })).toContain(danger)
    updateSettings({ envoyFieldAgent: false })
    expect(eligibleFeats(entries, c, { category: 'archetype', level: 4, key: 'archetype:4:0' })).not.toContain(danger)
  } finally {
    updateSettings(previous)
  }
})

it('preserves augmentation action references and item-level daily frequencies', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Hypernerves', 'Speed Suspension', 'Cloaking Skin']
    .includes(String(hit._source?.name))), 'sf2e')
  const hypernerves = entries.find(entry => entry.name === 'Hypernerves')!
  expect(hypernerves.data.item_activation_action_ids).toContain('182-engange-hypernerves')
  expect(hypernerves.data.item_daily_uses).toBe(false)
  expect(entries.find(entry => entry.name === 'Speed Suspension')?.data.item_activation_action_ids).toBeUndefined()
  expect(entries.find(entry => entry.name === 'Speed Suspension')?.data.item_daily_uses).toBe(false)
  expect(entries.find(entry => entry.name === 'Cloaking Skin')?.data.item_daily_uses).toBe(true)
})

it('maps Dragon Spit to four fixed cantrip variants', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => hit._source?.name === 'Dragon Spit'), 'pf2e')
  expect(entries.map(entry => entry.name)).toEqual([
    'Dragon Spit (Acid)', 'Dragon Spit (Electricity)', 'Dragon Spit (Fire)', 'Dragon Spit (Cold)',
  ])
  expect(entries.map(entry => [entry.data.dragon_spit_cantrip, entry.data.dragon_spit_energy])).toEqual([
    ['Caustic Blast', 'acid'], ['Electric Arc', 'electricity'], ['Ignition', 'fire'], ['Frostbite', 'cold'],
  ])
})

it('scales Knife grade and adds Retrieval Boosters at level 3', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const grades = new Set(['Knife', 'Commercial Knife', 'Tactical Knife', 'Advanced Knife', 'Superior Knife',
    'Elite Knife', 'Ultimate Knife', 'Paragon Knife'])
  const entries = mapAonHits(hits.filter(hit => grades.has(String(hit._source?.name))
    || hit._source?.name === 'Retrieval Boosters'), 'sf2e')
  const knife = entries.find(entry => entry.name === 'Knife')!
  const weapon = { id: knife.id, name: knife.name, potency: 0, striking: 0, runes: [] }
  const c: Character = { id: 'knife', systems: ['sf2e'], name: 'Knife', level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0, weapons: [weapon] }
  expect(effectiveWeapon(c, entries, weapon).name).toBe('Tactical Knife')
  expect(effectiveWeapon({ ...c, level: 19 }, entries, weapon).name).toBe('Paragon Knife')
  expect(automaticWeaponUpgrades({ ...c, level: 2 }, entries, weapon)).toEqual([])
  expect(automaticWeaponUpgrades({ ...c, level: 3 }, entries, weapon).map(upgrade => upgrade.name)).toContain('Retrieval Boosters')
})

it('limits Plasma Caster automatic upgrades to the slots of its scaled grade', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => /^(?:(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) )?Plasma Caster$/.test(String(hit._source?.name))
    || /^(?:Smuggler's Grip|Flaming Module|Shock Module)(?: \((?:Commercial|Tactical)\))?$/.test(String(hit._source?.name))), 'sf2e')
  const caster = entries.find(entry => entry.name === 'Plasma Caster')!
  const weapon = { id: caster.id, name: caster.name, potency: 0, striking: 0, runes: [] }
  const c: Character = { id: 'caster', systems: ['sf2e'], name: 'Caster', level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0, weapons: [weapon] }
  const at = (level: number) => automaticWeaponUpgrades({ ...c, level }, entries, weapon).map(item => item.name)
  expect(at(2)).toEqual(["Smuggler's Grip (Commercial)"])
  expect(at(8)).toEqual(["Smuggler's Grip (Tactical)", 'Flaming Module (Commercial)'])
  expect(at(12)).toEqual(["Smuggler's Grip (Tactical)", 'Flaming Module (Commercial)', 'Shock Module (Commercial)'])
  expect(at(15)).toEqual(["Smuggler's Grip (Tactical)", 'Flaming Module (Tactical)', 'Shock Module (Tactical)'])
})

it('imports actual SF2e armor grade AC, upgrade slots, and resilient bonuses from improvement tables', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Armored Coat', 'Tactical Armored Coat',
    'Advanced Carvesong', 'Elite Carvesong'].includes(String(hit._source?.name))), 'sf2e')
  expect(entries.find(entry => entry.name === 'Armored Coat')?.data)
    .toMatchObject({ ac: 2, armor_grade: 'Commercial', upgrade_slots: 1, grade_save_bonus: 0 })
  expect(entries.find(entry => entry.name === 'Tactical Armored Coat')?.data)
    .toMatchObject({ ac: 3, armor_grade: 'Tactical', upgrade_slots: 2, grade_save_bonus: 0 })
  expect(entries.find(entry => entry.name === 'Advanced Carvesong')?.data)
    .toMatchObject({ ac: 3, armor_grade: 'Advanced', upgrade_slots: 1, grade_save_bonus: 1 })
  expect(entries.find(entry => entry.name === 'Elite Carvesong')?.data)
    .toMatchObject({ ac: 4, armor_grade: 'Elite', upgrade_slots: 2, grade_save_bonus: 2 })
})

it('auto-upgrades requested Starfinder armor families and classifies them as specific gear', () => {
  const families = ['Aeon Guard Battle Dress', 'Aquavarius Armor', 'Myrmidon Siegebreaker Plate', 'Rocketeer Armor', 'Carvesong', 'Clandestine Suit',
    "Drifter's Jacket", 'Stormbreaker Armor', 'Retrieval Harness']
  const grades = ['Advanced', 'Superior', 'Elite', 'Ultimate', 'Paragon']
  const names = new Set(families.flatMap(name => [name, ...grades.map(grade => `${grade} ${name}`)]))
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const upgrades = ['Jetpack', 'Force Field', 'Aqua Jets', 'Active Camouflage', 'Cloaking Device', 'Drift Drive Relay',
    'Mobility Enhancer', 'Maneuvering Unit', 'Easypatcher', 'Adrenal Autoinjectors', 'Energized Spikes', 'Energy Shielding', 'Kinetic Generator',
    'Spell Gauntlet', 'Spell Refactoring Matrix', 'Flechette Launcher']
  const entries = mapAonHits(hits.filter(hit => {
    const name = String(hit._source?.name)
    return names.has(name) || upgrades.some(upgrade => name === upgrade || name.startsWith(`${upgrade} (`))
  }), 'sf2e')

  for (const name of families) {
    const armor = entries.find(entry => entry.name === name)
    expect(armor, `${name} base armor imported`).toBeDefined()
    expect(isSpecificGear(armor!)).toBe(true)
    const owned: OwnedArmor = { id: armor!.id, name, potency: 0, resilient: 0, runes: [], worn: true }
    const character: Character = { id: name, systems: ['sf2e'], name, level: 11,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [],
      lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0, armors: [owned] }
    expect(effectiveArmor({ ...character, level: armor!.level }, entries, owned).name).toBe(name)
    expect(effectiveArmor(character, entries, owned).name).toBe(`Superior ${name}`)
    const expandedArmor = { ...armor!, data: { ...armor!.data, upgrade_slots: 5 } }
    const autoUpgrades = automaticSpecificArmorUpgrades({ ...character, level: 20 }, entries, expandedArmor)
    expect(autoUpgrades.map(entry => entry.name)).toContain('Force Field (Paragon)')
    if (name === 'Aquavarius Armor') expect(autoUpgrades.map(entry => entry.name)).not.toContain('Jetpack (Tactical)')
    else expect(autoUpgrades.map(entry => entry.name)).toContain('Jetpack (Tactical)')
    expect(autoUpgrades).toHaveLength(name === 'Stormbreaker Armor' || name === 'Clandestine Suit' ? 6 : name === "Drifter's Jacket" ? 5
      : name === 'Aquavarius Armor' || name === 'Rocketeer Armor' ? 3
      : name === 'Carvesong' || name === 'Myrmidon Siegebreaker Plate' ? 4
      : name === 'Retrieval Harness' ? 4
      : 2)
    if (name === 'Clandestine Suit') expect(autoUpgrades.map(entry => entry.name))
      .toEqual(expect.arrayContaining(['Active Camouflage (Advanced)', 'Cloaking Device (Tactical)',
        'Drift Drive Relay (Advanced)', 'Maneuvering Unit (Superior)']))
    if (name === 'Myrmidon Siegebreaker Plate' || name === 'Stormbreaker Armor')
      expect(autoUpgrades.map(entry => entry.name)).toContain('Mobility Enhancer')
    if (name === 'Myrmidon Siegebreaker Plate') {
      for (const [level, grade] of [[9, 'Tactical'], [11, 'Advanced'], [15, 'Superior'], [19, 'Elite']] as const)
        expect(automaticSpecificArmorUpgrades({ ...character, level }, entries, expandedArmor).map(entry => entry.name))
          .toContain(`Flechette Launcher (${grade})`)
    }
    if (name === "Drifter's Jacket") expect(autoUpgrades.map(entry => entry.name))
      .toEqual(expect.arrayContaining(['Force Field (Paragon)', 'Active Camouflage (Advanced)',
        'Drift Drive Relay (Advanced)', 'Maneuvering Unit (Superior)']))
    if (name === 'Retrieval Harness') expect(autoUpgrades.map(entry => entry.name))
      .toEqual(expect.arrayContaining(['Easypatcher (Advanced)', 'Adrenal Autoinjectors (Advanced)']))
    if (name === 'Aquavarius Armor') {
      expect(autoUpgrades.map(entry => entry.name)).toEqual(expect.arrayContaining([
        'Aqua Jets (Tactical)', 'Energy Shielding (Advanced)',
      ]))
      expect(autoUpgrades.find(entry => entry.name === 'Energy Shielding (Advanced)')?.data.automatic_energy_type)
        .toBe('cold')
      expect(resistances({ ...character, level: 20 }, entries)).toContainEqual({
        damage: 'Cold', value: 15, source: 'Energy Shielding (Advanced) (Cold)',
      })
    }
    if (name === "Drifter's Jacket") {
      expect(armorUpgradeSlots(armor!)).toBe(Number(armor!.data.upgrade_slots) + 1)
    }
    if (name === 'Rocketeer Armor') expect(autoUpgrades.map(entry => entry.name))
      .toContain('Maneuvering Unit (Superior)')
    if (name === 'Stormbreaker Armor') {
      expect(autoUpgrades.map(entry => entry.name)).toEqual(expect.arrayContaining([
        'Force Field (Paragon)', 'Energized Spikes (Advanced)', 'Energy Shielding (Advanced)', 'Kinetic Generator (Elite)',
      ]))
      expect(autoUpgrades.find(entry => entry.name === 'Energy Shielding (Advanced)')?.data.automatic_energy_type)
        .toBe('electricity')
      for (const [level, grade] of [[10, 'Tactical'], [11, 'Advanced'], [15, 'Superior'], [19, 'Elite']] as const)
        expect(automaticSpecificArmorUpgrades({ ...character, level }, entries, expandedArmor).map(entry => entry.name))
          .toContain(`Kinetic Generator (${grade})`)
    }
    if (name === 'Carvesong') expect(autoUpgrades.map(entry => entry.name))
      .toEqual(expect.arrayContaining(['Spell Gauntlet', 'Spell Refactoring Matrix']))
    expect(entries.filter(entry => names.has(entry.name)).every(isSpecificGear)).toBe(true)
  }
})

it('prioritizes lowest-level automatic armor upgrades within real grade capacities', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => {
    const name = String(hit._source?.name)
    return /^(?:(?:Advanced|Superior|Elite|Ultimate|Paragon) )?(?:Myrmidon Siegebreaker Plate|Stormbreaker Armor)$/.test(name)
      || /^(?:Jetpack|Force Field|Mobility Enhancer|Flechette Launcher|Energized Spikes|Energy Shielding|Kinetic Generator)(?: \(|$)/.test(name)
  }), 'sf2e')
  for (const name of ['Myrmidon Siegebreaker Plate', 'Stormbreaker Armor']) {
    const owned: OwnedArmor = { id: 'armor', name, potency: 0, resilient: 0, runes: [], worn: true }
    const c: Character = { id: name, name, systems: ['sf2e'], level: 20,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
      equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0, armors: [owned] }
    for (let level = name === 'Stormbreaker Armor' ? 10 : 9; level <= 20; level++) {
      for (const heritage of [undefined, 'Mod Fanatic Android']) {
        const character = { ...c, level, heritage }
        const effective = effectiveArmor(character, entries, owned)
        const armor = entries.find(entry => entry.kind === 'armor' && entry.name === effective.name)!
        const selected = automaticSpecificArmorUpgrades(character, entries, armor)
        const used = selected.filter(upgrade => automaticArmorUpgradeUsesSlot(armor.name, upgrade))
        expect(used.length).toBeLessThanOrEqual(armorUpgradeSlots(armor) + Number(!!heritage))
        expect(automaticArmorUpgradeSlotsUsed(armor, character, entries)).toBe(used.length)
        expect(armorUpgradeEntries(character, entries, effective)).toEqual(selected)
      }
    }
    const effective = effectiveArmor(c, entries, owned)
    const armor = entries.find(entry => entry.kind === 'armor' && entry.name === effective.name)!
    const selected = automaticSpecificArmorUpgrades(c, entries, armor)
    if (name === 'Myrmidon Siegebreaker Plate') {
      expect(selected.map(entry => entry.name)).toEqual([
        'Mobility Enhancer', 'Force Field (Paragon)', 'Flechette Launcher (Elite)', 'Jetpack (Tactical)',
      ])
      expect(armorUpgradeSlots(armor)).toBe(4)
      expect(armorUpgradeSlots(entries.find(entry => entry.name === 'Ultimate Myrmidon Siegebreaker Plate'))).toBe(3)
    } else {
      expect(selected.filter(entry => entry.data.automatic_energy_type).map(entry => entry.data.automatic_energy_type))
        .toEqual(['electricity'])
      expect(selected.map(entry => entry.name)).toContain('Kinetic Generator (Elite)')
      expect(automaticArmorUpgradeUsesSlot(armor.name, selected.find(entry => entry.name === 'Kinetic Generator (Elite)')!)).toBe(true)
      const withExtraSlot = automaticSpecificArmorUpgrades({ ...c, heritage: 'Mod Fanatic Android' }, entries, armor)
      expect(withExtraSlot.filter(entry => entry.data.automatic_energy_type).map(entry => entry.data.automatic_energy_type))
        .toEqual(['electricity'])
    }
  }
})

it('adds Carveweave and Mageplate spell upgrades when character reaches item level', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const armorAndUpgrades = new Set(['Mageplate', 'Advanced Mageplate', 'Spell Gauntlet', 'Spell Refactoring Matrix'])
  const entries = mapAonHits(hits.filter(hit => {
    const name = String(hit._source?.name)
    return armorAndUpgrades.has(name) || ['Force Field', 'Jetpack'].some(upgrade =>
      name === upgrade || name.startsWith(`${upgrade} (`))
  }), 'sf2e')
  const mageplate = entries.find(entry => entry.kind === 'armor' && entry.name === 'Mageplate')!
  const advancedMageplate = entries.find(entry => entry.kind === 'armor' && entry.name === 'Advanced Mageplate')!
  const carveweave = { ...mageplate, id: 'carveweave', name: 'Carveweave' }
  const character: Character = { id: 'spell-armor', systems: ['sf2e'], name: 'Test', level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }

  expect(effectiveArmor(character, entries, { id: mageplate.id, name: mageplate.name, potency: 0, resilient: 0,
    runes: [], worn: true }).name)
    .toBe('Advanced Mageplate')
  for (const baseArmor of [carveweave, mageplate, advancedMageplate]) {
    const armor = { ...baseArmor, data: { ...baseArmor.data, upgrade_slots: 4 } }
    const level4 = automaticSpecificArmorUpgrades({ ...character, level: 4 }, entries, armor).map(entry => entry.name)
    expect(level4)
      .toContain('Force Field (Tactical)')
    expect(level4).not.toContain('Jetpack (Commercial)')
    expect(automaticSpecificArmorUpgrades({ ...character, level: 5 }, entries, armor).map(entry => entry.name))
      .toEqual(expect.arrayContaining(['Spell Refactoring Matrix', 'Jetpack (Commercial)']))
    expect(automaticSpecificArmorUpgrades(character, entries, armor).map(entry => entry.name))
      .toEqual(expect.arrayContaining(['Spell Gauntlet', 'Spell Refactoring Matrix', 'Jetpack (Commercial)', 'Force Field (Superior)']))
    expect(automaticSpecificArmorUpgrades({ ...character, level: 20 }, entries, armor).map(entry => entry.name))
      .toEqual(expect.arrayContaining(['Spell Gauntlet', 'Spell Refactoring Matrix', 'Jetpack (Tactical)', 'Force Field (Paragon)']))
  }
})

it('uses Charisma for Envoy class DC without manual key-attribute selection', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['Envoy', 'Envoy Expertise'].includes(String(hit._source?.name))), 'sf2e')
  const character: Character = { id: 'envoy', systems: ['sf2e'], className: 'Envoy', name: 'Test', level: 9,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 }, feats: [], equipment: [],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  expect(boostSlots(character, entries).find(slot => slot.key === 'class')?.fixed).toBe('cha')
  expect(classDifficultyClass(character, entries)).toBe(27)
})

it('imports fresh versioned snapshots rather than marking stale runtime-cached summaries as current', async () => {
  const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(String(input), 'https://example.com')
    return new Response(JSON.stringify([{ _id: 'human', _source: {
      name: 'Human', category: 'ancestry', summary: 'Old summary.',
      ...(url.searchParams.get('v') === AON_IMPORT_VERSION ? { about: 'Complete new introduction.' } : {}),
    } }]), { status: 200 })
  })
  vi.stubGlobal('fetch', fetchFn)
  expect(await importFromAon('pf2e')).toBe(1)
  expect(fetchFn).toHaveBeenCalledTimes(1)
  expect(new URL(String(fetchFn.mock.calls[0][0]), 'https://example.com').searchParams.get('v')).toBe(AON_IMPORT_VERSION)
  expect(stored.bulkPut).toHaveBeenCalledWith([expect.objectContaining({ description: 'Complete new introduction.' })])
})

it('imports feat-granted natural weapons with damage, traits, range, and feat source', () => {
  const entries = mapAonHits([{
      _id: 'pf2e-feat-hard-tail',
      _source: {
        name: 'Hard Tail', category: 'feat', trait: ['Ganzi'], level: 1,
        markdown: 'You gain a tail unarmed attack that deals 1d6 bludgeoning damage and has the agile, finesse, and unarmed traits.',
      },
    }, {
      _id: 'pf2e-feat-scalding-spit',
      _source: {
        name: 'Scalding Spit', category: 'feat', trait: ['Dragonblood'], level: 5,
        markdown: 'You gain a boiling spit ranged unarmed attack with a range increment of 30 feet that deals 1d6 fire damage.',
      },
    }], 'pf2e')
  const tail = entries.find(entry => entry.name === 'Tail')!
  expect(tail.data).toMatchObject({
    weapon_category: 'Unarmed', weapon_type: 'Melee', damage: '1d6 bludgeoning',
    granted_by_feat: 'Hard Tail', granted_by_feat_choice: 'tail',
  })
  expect(tail.traits).toEqual(['Agile', 'Finesse', 'Unarmed'])
  const spit = entries.find(entry => entry.name === 'Boiling Spit')!
  expect(spit.data).toMatchObject({
    weapon_type: 'Ranged', damage: '1d6 fire', range: 30,
    granted_by_feat: 'Scalding Spit',
  })
})

it('imports heritage speeds while ignoring conditional movement', () => {
  const [heritage] = mapAonHits([{
    _id: 'heritage-speeds', _source: {
      name: 'Speed Heritage', category: 'heritage',
      markdown: 'You gain a 15-foot climb Speed. You gain a swim Speed equal to your land Speed. Your fly Speed increases to 30 feet. While underwater, you have a 20-foot burrow Speed.',
    },
  }], 'pf2e')
  expect(heritage.data).toMatchObject({ speed_climb: 15, speed_swim: 'land', speed_fly: 30 })
  expect(heritage.data.speed_burrow).toBeUndefined()
})

it('imports unarmed attacks when markup separates their name', () => {
  const entries = mapAonHits([{
    _id: 'marked-attack', _source: {
      name: 'Marked Attack', category: 'feat',
      markdown: 'You gain a tail un**arm**ed [attack](/Attacks) that deals 1d6 bludgeoning damage.',
    },
  }], 'pf2e')
  expect(entries.find(entry => entry.data.granted_by_feat === 'Marked Attack')?.data.damage).toBe('1d6 bludgeoning')
})

it('lists copied class feats as homebrew without changing official feats', () => {
  const entries = mapAonHits([{
    _id: 'feat-4733',
    _source: {
      name: 'Deimatic Display', category: 'feat', level: 8, trait: ['Druid', 'Visual'],
      prerequisite: 'Trained in Intimidation', actions: '1', markdown: 'Deimatic Display rules.',
    },
  }, {
    _id: 'feat-5418',
    _source: {
      name: 'Ears of the Forest', category: 'feat', level: 8, trait: ['Bard', 'Auditory'],
      prerequisite: 'Zoophonia Muse', markdown: '**Prerequisites**\n[zoophonia muse](/Muses.aspx?ID=9)\n\nEars of the Forest rules.',
    },
  }, { _id: 'feat-4602', _source: {
    name: 'Steady Spellcasting', category: 'feat', level: 6, trait: ['Bard', 'Druid', 'Wizard'],
    archetype: ['Hellknight'], markdown: 'If a reaction would disrupt your spellcasting action, attempt a DC 15 flat check.',
  } }], 'pf2e')
  const copies = homebrewCharacterOptions(entries).filter(entry => [
    'homebrew:deimatic-display-ranger', 'homebrew:ears-of-the-forest-druid',
    'homebrew:ears-of-the-forest-ranger', 'homebrew:steady-spellcasting-ranger-champion',
  ].includes(entry.id))
  expect(copies).toHaveLength(4)
  expect(entries[0].traits).toEqual(['Druid', 'Visual'])
  expect(entries[2].traits).toEqual(['Bard', 'Druid', 'Wizard'])
  expect(copies[0]).toMatchObject({ name: 'Deimatic Display (Ranger)', source: 'homebrew', level: 8,
    description: entries[0].description, traits: ['Visual', 'Ranger'], data: { prerequisite: 'Trained in Intimidation', class: 'Ranger' } })
  expect(entries[1].data.prerequisite).toBe('Zoophonia Muse')
  expect(entries[1].description).toContain('Prerequisites zoophonia muse')
  expect(copies[1]).toMatchObject({ name: 'Ears of the Forest (Druid)', description: 'Ears of the Forest rules.',
    traits: ['Auditory', 'Druid'], data: { class: 'Druid' } })
  expect(copies[2]).toMatchObject({ name: 'Ears of the Forest (Ranger)', description: 'Ears of the Forest rules.',
    traits: ['Auditory', 'Ranger'], data: { class: 'Ranger' } })
  expect(copies[1].data.prerequisite).toBeUndefined()
  expect(copies[2].data.prerequisite).toBeUndefined()
  const steady = copies[3]
  expect(steady).toMatchObject({ name: 'Steady Spellcasting', level: 6, traits: ['Ranger', 'Champion'],
    description: entries[2].description, data: { class: 'Ranger, Champion' } })
  expect(steady.data.archetype).toBeUndefined()
  const groups = groupHomebrew(copies)
  expect(groups.find(group => group.name === 'Ranger Feats')?.entries.map(entry => entry.name))
    .toEqual(expect.arrayContaining(['Deimatic Display (Ranger)', 'Ears of the Forest (Ranger)', 'Steady Spellcasting']))
  expect(groups.find(group => group.name === 'Druid Feats')?.entries.map(entry => entry.name)).toContain('Ears of the Forest (Druid)')
  expect(groups.find(group => group.name === 'Champion Feats')?.entries.map(entry => entry.name)).toContain('Steady Spellcasting')
  const base: Character = {
    id: 'c', systems: ['pf2e'], name: 'Test', level: 6,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  for (const className of ['Ranger', 'Champion', 'Druid']) {
    const expected = className === 'Druid' ? entries[2] : steady
    expect(eligibleFeats([...entries, ...copies], { ...base, className }, { key: 'class:6:0', category: 'class', level: 6 })).toContain(expected)
    expect(eligibleFeats([steady], { ...base, className }, { key: 'class:4:0', category: 'class', level: 4 })).not.toContain(steady)
  }
  expect(eligibleFeats([steady], { ...base, className: 'Fighter' },
    { key: 'class:6:0', category: 'class', level: 6 })).not.toContain(steady)
  for (const [index, className] of [[1, 'Druid'], [2, 'Ranger']] as const) {
    expect(eligibleFeats([...entries, ...copies], { ...base, level: 8, className },
      { key: 'class:8:0', category: 'class', level: 8 })).toContain(copies[index])
  }
})

it('copies Instinctive Support to Ranger, Champion, and Bard without changing the Druid original', () => {
  const [original, companion, faithfulSteed] = mapAonHits([{
    _id: 'feat-4731', _source: { name: 'Instinctive Support', category: 'feat', level: 6, trait: ['Druid'],
      prerequisite: 'Animal Companion', actions: 'Free Action',
      markdown: 'Trigger: Cast a non-cantrip spell targeting only your animal companion. The companion gains its actions; one must be Support.' },
  }, {
    _id: 'companion-feat', _source: { name: 'Animal Companion', category: 'feat', level: 1,
      trait: ['Druid', 'Ranger', 'Champion', 'Bard'], markdown: 'You gain an animal companion.' },
  }, {
    _id: 'faithful-steed', _source: { name: 'Faithful Steed', category: 'feat', level: 2,
      trait: ['Champion'], markdown: 'You gain an animal companion.' },
  }], 'pf2e')
  const copy = homebrewCharacterOptions([original, companion]).find(entry => entry.id === 'homebrew:instinctive-support')!
  expect(copy).toMatchObject({ name: original.name, level: 6, source: 'homebrew', description: original.description,
    traits: ['Ranger', 'Champion', 'Bard'], data: { class: 'Ranger, Champion, Bard', prerequisite: 'an animal companion' } })
  expect(copy.data.actions).toBe(original.data.actions)
  expect(original.traits).toEqual(['Druid'])
  const groups = groupHomebrew([original, companion, copy])
  const slot = { key: 'class:6:0', category: 'class' as const, level: 6 }
  const base: Character = { id: 'c', systems: ['pf2e'], name: 'Test', level: 6,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Animal Companion', type: 'Class Feat', level: 1, slot: 'class:1:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  for (const className of ['Ranger', 'Champion', 'Bard']) {
    expect(groups.find(group => group.name === `${className} Feats`)?.entries).toContain(copy)
    expect(eligibleFeats([original, companion, faithfulSteed, copy], { ...base, className }, slot)).toContain(copy)
    expect(eligibleFeats([original, companion, faithfulSteed, copy], { ...base, className, feats: [] }, slot)).not.toContain(copy)
  }
  expect(eligibleFeats([original, companion, copy], { ...base, className: 'Druid' }, slot)).toContain(original)
  expect(eligibleFeats([original, companion, faithfulSteed, copy], { ...base, className: 'Champion',
    feats: [{ name: 'Faithful Steed', type: 'Class Feat', level: 2, slot: 'class:2:0' }] }, slot)).toContain(copy)
  const trainer = mapAonHits([{ _id: 'feat-1201', _source: { name: 'Animal Trainer Dedication', category: 'feat',
    level: 2, trait: ['Archetype', 'Dedication'], archetype: ['Animal Trainer'], markdown: 'You gain an animal companion.' } }], 'pf2e')[0]
  const beastmaster = mapAonHits([{ _id: 'beastmaster', _source: { name: 'Beastmaster Dedication', category: 'feat',
    level: 2, trait: ['Archetype', 'Dedication'], archetype: ['Beastmaster'], markdown: 'You gain an animal companion.' } }], 'pf2e')[0]
  const data = [original, companion, faithfulSteed, trainer, beastmaster, copy]
  const bard = { ...base, className: 'Bard', feats: [] }
  for (const dedication of [trainer, beastmaster]) {
    const withDedication = { ...bard, feats: [{ name: dedication.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }] }
    expect(eligibleFeats(data, withDedication, slot)).toContain(copy)
    expect(eligibleFeats(data, { ...withDedication, companions: [{ id: 'wolf', name: '', type: 'Wolf' }] }, slot)).toContain(copy)
  }
  expect(eligibleFeats(data, { ...bard, companions: [{ id: 'wolf', name: '', type: 'Wolf' }] }, slot)).toContain(copy)
  expect(eligibleFeats(data, { ...bard, familiar: { name: 'Familiar' } }, slot)).not.toContain(copy)
  expect(featPrerequisiteChecker({ ...bard, feats: [{ name: trainer.name, type: 'Archetype Feat', level: 8, slot: 'archetype:8:0' }] }, data, 6)(copy).missing)
    .toContain('an animal companion')
  const druidWithTrainer = { ...bard, className: 'Druid', feats: [{ name: trainer.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }],
    companions: [{ id: 'wolf', name: '', type: 'Wolf' }] }
  expect(eligibleFeats(data, druidWithTrainer, slot)).not.toContain(original)
  expect(eligibleFeats([original, companion, copy], { ...base, className: 'Fighter' }, slot)).not.toContain(copy)
})

it('preserves existing copied feat selections when moving them to homebrew', () => {
  const c: Character = {
    id: 'c', systems: ['pf2e'], name: 'Test', level: 8, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [
      { name: 'Deimatic Display (Ranger)', type: 'Class Feat', level: 8, sourceId: 'aon:pf2e:feat-4733:ranger' },
      { name: 'Ears of the Forest (Ranger)', type: 'Class Feat', level: 8, sourceId: 'aon:pf2e:feat-5418:ranger' },
      { name: 'Steady Spellcasting', type: 'Class Feat', level: 6, slot: 'class:6:0', sourceId: 'aon:pf2e:feat-4602' },
    ],
    equipment: [], lores: [], languages: [], entryIds: ['aon:pf2e:feat-4733:ranger', 'aon:pf2e:feat-4602'], extraSlots: [], updatedAt: 0,
  }
  const migrated = migrateCopiedFeats(c)
  expect(migrated.feats.map(feat => feat.sourceId)).toEqual([
    'homebrew:deimatic-display-ranger', 'homebrew:ears-of-the-forest-ranger', 'homebrew:steady-spellcasting-ranger-champion',
  ])
  expect(migrated.entryIds).toEqual(['homebrew:deimatic-display-ranger', 'homebrew:steady-spellcasting-ranger-champion'])
  expect(migrateCopiedFeats(migrated)).toBe(migrated)
  const druid = { ...c, className: 'Druid', feats: [c.feats[2]], entryIds: ['aon:pf2e:feat-4602'] }
  expect(migrateCopiedFeats(druid)).toBe(druid)
})

it('imports a Witch patron’s mandatory familiar ability separately from patron text', () => {
  const [patron] = mapAonHits([{
    _id: 'patron-wilding-steward',
    _source: {
      name: 'Wilding Steward', category: 'patron', level: 1,
      markdown: '<column>\n**Familiar of Keen Senses** Your familiar gains your choice of scent or tremorsense.\n</column>',
    },
  }], 'pf2e')

  expect(patron).toMatchObject({
    kind: 'subclass',
    data: {
      class: 'Witch',
      grants_familiar_ability: 'Familiar of Keen Senses',
      familiar_ability_description: 'Your familiar gains your choice of scent or tremorsense.',
    },
  })
})
