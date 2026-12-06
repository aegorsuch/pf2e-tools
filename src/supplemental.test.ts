import { expect, it } from 'vitest'
import type { Character, ContentEntry, OwnedWeapon } from './types'
import { ANIMAL_FEATURE_CLAWS, ANIMAL_FEATURE_JAWS, FIST, GAUNTLET, HAFT_STRIKER_WEAPON, homebrewCharacterOptions, homebrewWeapons, IRON_FIST, migrateMobileHunt, ORC_TUSKS, OVERSIZED_THROW, PLASMA_ARRAY } from './supplemental'
import { automaticFeatGrants, backgroundSkills, boostSlots, effectiveWeapon, eligibleFeats, eligibleWeaponRunes, featChoiceOptions, gearPickerEntries, handwrapRuneOptions, installedWeaponUpgrades, isLockedWeapon, ownedWeapons, weaponAttack, weaponCategory, weaponRuneApplies } from './builder'
import { getSettings, updateSettings } from './settings'
import { FeatSlots } from './FeatSlots'
import { MinionsContent } from './MinionsSection'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { removeColdIronTusks } from './supplemental'
import { mapAonHits } from './aon'
import { sfSpecificWeapons } from './sfSpecificWeapons'
import { spellResolution } from './spellDefense'
import { groupHomebrew } from './HomebrewList'
import { companionStats } from './companions'
import sf2eSnapshot from '../public/data/aon-sf2e.json?raw'
import pf2eSnapshot from '../public/data/aon-pf2e.json?raw'

it('retires Cold Iron Tusks without touching other feats, weapons or character choices', () => {
  const c: Character = { ...base, entryIds: ['homebrew:cold-iron-tusks', 'other'],
    feats: [{ name: 'Cold Iron Tusks', type: 'Ancestry Feat', level: 5 }, { name: 'Tusks', type: 'Ancestry Feat', level: 1 }],
    skillPicks: ['Athletics'] }
  const before = JSON.stringify(c)
  const updated = removeColdIronTusks(c)
  expect(updated.feats.map(feat => feat.name)).toEqual(['Tusks'])
  expect(updated.entryIds).toEqual(['other'])
  expect(updated.skillPicks).toEqual(['Athletics'])
  expect(JSON.stringify(c)).toBe(before)
  expect(removeColdIronTusks(updated)).toBe(updated)
  expect(homebrewCharacterOptions([]).some(entry => entry.name === 'Cold Iron Tusks')).toBe(false)
})

it('upgrades generated SLARP rapid pistols using the imported Starfinder catalog', () => {
  const previous = getSettings().automaticSfWeaponUpgrades
  try {
    updateSettings({ automaticSfWeaponUpgrades: true })
    const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(sf2eSnapshot)
    const entries = mapAonHits(hits.filter(hit => /laser pistol|^slarp$|^flaming module|^smuggler's grip/i
      .test(String(hit._source?.name))), 'sf2e')
    const generated = homebrewWeapons(entries)
    const weapon = { id: 'owned', name: 'SLARP Rapid Laser Pistol', potency: 0, striking: 0, runes: [] }
    expect(generated.some(item => item.name === weapon.name)).toBe(true)
    expect(installedWeaponUpgrades({ ...base, systems: ['sf2e'], level: 15 }, [...entries, ...generated], weapon)
      .map(item => item.name)).toEqual(["Smuggler's Grip (Tactical)", 'Flaming Module (Tactical)'])
  } finally { updateSettings({ automaticSfWeaponUpgrades: previous }) }
})

const base: Character = {
  id: 'c', systems: ['pf2e'], name: 'Alex', level: 10, className: 'Ranger',
  abilities: { str: 12, dex: 18, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

it('upgrades monk and monk dedication fists without changing other attacks', () => {
  const fist = { id: FIST.id, name: FIST.name, potency: 0, striking: 1, runes: [] }
  const monk: Character = { ...base, className: 'Monk', level: 1,
    handwraps: { potency: 0, striking: 1, runes: [] } }
  expect(weaponAttack(monk, [], fist).damage).toMatch(/^2d6/)
  expect(weaponAttack(monk, [], fist).traits).toContain('Nonlethal')
  expect(weaponAttack({ ...base, handwraps: monk.handwraps }, [], fist).damage).toMatch(/^2d4/)
  const dedication = { ...base, handwraps: monk.handwraps, feats: [{ name: 'Monk Dedication', type: 'Dedication Feat', level: 2, slot: 'archetype:2:0' }] }
  expect(weaponAttack(dedication, [], fist).damage).toMatch(/^2d6/)
  expect(weaponAttack({ ...dedication, level: 1 }, [], fist).damage).toMatch(/^2d4/)
  expect(weaponAttack({ ...monk, systems: ['sf2e'] }, [], fist).damage).toMatch(/^2d4/)
  const iron = { ...fist, id: IRON_FIST.id, name: IRON_FIST.name }
  expect(weaponAttack(monk, [], iron).damage).toMatch(/^2d6/)
  const tusks = { ...fist, id: ORC_TUSKS.id, name: ORC_TUSKS.name }
  expect(weaponAttack(monk, [], tusks).damage).toMatch(/^2d6.*piercing/)
})

it('offers the copied Opening Stance as a Ranger homebrew feat at level 14', () => {
  const [original] = mapAonHits([{ _id: 'feat-4845', _source: {
    name: 'Opening Stance (Fighter)', category: 'feat', level: 14, trait: ['Fighter'], actions: 'Free Action',
    markdown: '<title level="1" right="Feat 14"><actions string="Free Action" /></title>\n**Trigger** You roll initiative.\n\nUse a stance action.',
  } }], 'pf2e')
  const copy = homebrewCharacterOptions([original]).find(entry => entry.id === 'homebrew:opening-stance-ranger')!
  const entries = [original, copy]
  const slot = { category: 'class' as const, level: 14, key: 'class:14:0' }
  const ranger = { ...base, level: 14 }
  expect(copy).toMatchObject({ name: 'Opening Stance (Ranger)', level: 14, source: 'homebrew', traits: ['Ranger'] })
  expect(copy.description).toBe(original.description)
  expect(copy.data.actions).toBe('Free Action')
  expect(eligibleFeats(entries, ranger, slot)).toContain(copy)
  expect(eligibleFeats(entries, ranger, { ...slot, level: 12 })).not.toContain(copy)
  expect(eligibleFeats(entries, { ...ranger, className: 'Fighter' }, slot)).toContain(original)
  expect(eligibleFeats(entries, { ...ranger, className: 'Fighter' }, slot)).not.toContain(copy)
})

it('hides stale Enhanced Familiar copies for Thaumaturges while preserving saved selections', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const official = mapAonHits(hits.filter(hit => hit._source?.name === 'Enhanced Familiar'), 'pf2e')
  const copy = homebrewCharacterOptions([]).find(entry => entry.name === 'Enhanced Familiar' && entry.systems.includes('pf2e'))!
  const c: Character = { ...base, className: 'Thaumaturge', level: 2,
    feats: [{ name: 'Familiar', type: 'Class Feat', level: 1 }] }
  const slot = { category: 'class' as const, level: 2, key: 'class:2:0' }
  const options = (character: Character, entries = [...official, copy]) =>
    eligibleFeats(entries, character, slot).filter(entry => entry.name === 'Enhanced Familiar')
  expect(options(c).map(entry => entry.id)).toEqual([official[0].id])
  const saved = { ...c, feats: [...c.feats, { name: copy.name, sourceId: copy.id, type: 'Class Feat', level: 2, slot: slot.key }] }
  expect(options(saved).map(entry => entry.id)).toEqual([copy.id])
  expect(options(c, [copy]).map(entry => entry.id)).toEqual([copy.id])
})

it.each(['Improved Familiar', 'Incredible Familiar'])('shows only one %s when old generated copies remain', name => {
  const first = homebrewCharacterOptions([]).find(entry => entry.name === name && entry.systems.includes('pf2e'))!
  const prefix = name.toLowerCase().replaceAll(' ', '-')
  const second = { ...first, id: `homebrew:${prefix}-thaumaturge-wizard`, traits: ['Thaumaturge', 'Wizard'] }
  const third = { ...first, id: `homebrew:${prefix}-thaumaturge`, traits: ['Thaumaturge'] }
  const c: Character = { ...base, className: 'Thaumaturge', level: 8,
    feats: [{ name: 'Familiar', type: 'Class Feat', level: 1 }, { name: 'Enhanced Familiar', type: 'Class Feat', level: 2 }] }
  const slot = { category: 'class' as const, level: 8, key: 'class:8:0' }
  const options = (character: Character) => eligibleFeats([first, second, third], character, slot)
    .filter(entry => entry.name === name)
  expect(options(c).map(entry => entry.id)).toEqual([first.id])
  expect(options({ ...c, feats: [...c.feats,
    { name: second.name, sourceId: second.id, type: 'Class Feat', level: 8, slot: slot.key }] }).map(entry => entry.id))
    .toEqual([second.id])
})

it('provides missing familiar feats without duplicating class equivalents', () => {
  const classFeat = (name: string, system: 'pf2e' | 'sf2e', className: string, level: number): ContentEntry => ({
    id: `${system}:${className}:${name}`, systems: [system], kind: 'feat', source: 'official', name, level,
    traits: [className], description: '', data: {}, effects: [], updatedAt: 0,
  })
  const official = [
    ...['Animist', 'Druid', 'Magus', 'Sorcerer', 'Thaumaturge', 'Witch', 'Wizard']
      .map(className => classFeat('Enhanced Familiar', 'pf2e', className, 2)),
    ...['Witch', 'Thaumaturge'].map(className => classFeat('Incredible Familiar', 'pf2e', className, 8)),
    classFeat('Incredible Familiar (Animist)', 'pf2e', 'Animist', 10),
    classFeat('Improved Familiar (Witch)', 'pf2e', 'Witch', 4),
    classFeat('Enhanced Familiar', 'sf2e', 'Technomancer', 2),
    classFeat('Incredible Familiar', 'sf2e', 'Technomancer', 8),
  ]
  const copies = homebrewCharacterOptions(official).filter(entry =>
    ['Enhanced Familiar', 'Improved Familiar', 'Incredible Familiar'].includes(entry.name))
  expect(copies.filter(entry => entry.name === 'Enhanced Familiar').map(entry => entry.traits)).toEqual([['Alchemist']])
  expect(copies.find(entry => entry.name === 'Improved Familiar' && entry.systems.includes('pf2e'))?.traits)
    .toEqual(['Alchemist', 'Animist', 'Druid', 'Magus', 'Sorcerer', 'Thaumaturge', 'Wizard'])
  expect(copies.find(entry => entry.name === 'Improved Familiar' && entry.systems.includes('sf2e'))?.traits)
    .toEqual(['Technomancer'])
  expect(copies.find(entry => entry.name === 'Incredible Familiar')?.traits)
    .toEqual(['Alchemist', 'Druid', 'Magus', 'Sorcerer', 'Wizard'])
  const technomancer: Character = { ...base, systems: ['sf2e'], className: 'Technomancer', level: 8,
    feats: [{ name: 'Familiar', type: 'Class Feat', level: 1 }, { name: 'Enhanced Familiar', type: 'Class Feat', level: 2 }] }
  const improved = copies.find(entry => entry.name === 'Improved Familiar' && entry.systems.includes('sf2e'))!
  expect(eligibleFeats([...official, ...copies], technomancer,
    { category: 'class', level: 4, key: 'class:4:0' })).toContain(improved)
  expect(eligibleFeats([...official, ...copies], { ...technomancer, feats: [] },
    { category: 'class', level: 4, key: 'class:4:0' })).not.toContain(improved)
  const alchemist: Character = { ...base, systems: ['pf2e'], className: 'Alchemist', level: 8,
    feats: [{ name: 'Alchemical Familiar', type: 'Class Feat', level: 1 }] }
  const enhanced = copies.find(entry => entry.name === 'Enhanced Familiar' && entry.systems.includes('pf2e'))!
  const alchemistImproved = copies.find(entry => entry.name === 'Improved Familiar' && entry.systems.includes('pf2e'))!
  const incredible = copies.find(entry => entry.name === 'Incredible Familiar' && entry.systems.includes('pf2e'))!
  const entries = [...official, ...copies]
  expect(eligibleFeats(entries, alchemist, { category: 'class', level: 2, key: 'class:2:0' })).toContain(enhanced)
  expect(eligibleFeats(entries, alchemist, { category: 'class', level: 4, key: 'class:4:0' })).toContain(alchemistImproved)
  expect(eligibleFeats(entries, alchemist, { category: 'class', level: 8, key: 'class:8:0' })).not.toContain(incredible)
  expect(eligibleFeats(entries, { ...alchemist, feats: [...alchemist.feats,
    { name: 'Enhanced Familiar', type: 'Class Feat', level: 2 }] },
  { category: 'class', level: 8, key: 'class:8:0' })).toContain(incredible)
})

it('offers only the native Witch Improved Familiar despite stale supplemental copies', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const official = mapAonHits(hits.filter(hit => /^Improved Familiar(?: \(Witch\))?$/.test(String(hit._source?.name))), 'pf2e')
  const stale = homebrewCharacterOptions([]).find(entry => entry.name === 'Improved Familiar' && entry.systems.includes('pf2e'))!
  const entries = [...official, stale, ...homebrewCharacterOptions(official)]
  const native = official.find(entry => entry.name === 'Improved Familiar (Witch)')!
  const witch: Character = { ...base, className: 'Witch', level: 8 }
  const slot = { category: 'class' as const, level: 4, key: 'class:4:0' }
  const choices = (c: Character, level = 4) => eligibleFeats(entries, c, { ...slot, level },
    { includeUnmetPrerequisites: true }).filter(entry => entry.name.startsWith('Improved Familiar'))
  expect(choices(witch)).toEqual([native])
  expect(choices({ ...witch, feats: [{ name: stale.name, sourceId: stale.id, type: 'Class Feat', level: 4, slot: slot.key }] }))
    .toEqual([stale])
  expect(choices({ ...witch, feats: [{ name: stale.name, type: 'Class Feat', level: 4, slot: slot.key }] }))
    .toEqual([stale])
  for (const name of [native.name, stale.name]) {
    expect(choices({ ...witch, feats: [{ name, type: 'Class Feat', level: 2, slot: 'other' }] }, 8)).toEqual([])
  }
  expect(choices({ ...witch, className: 'Wizard' })).toContain(stale)
})

it('creates SLARP Plasma Caster grades with the specific weapon upgrade family', () => {
  const slarp: ContentEntry = { id: 'slarp', systems: ['sf2e'], kind: 'item', source: 'official', name: 'Slarp',
    level: 0, traits: [], description: '', data: { price: 2500 }, effects: [], updatedAt: 0 }
  const advanced: ContentEntry = { id: 'advanced-caster', systems: ['sf2e'], kind: 'weapon', source: 'official',
    name: 'Advanced Plasma Caster', level: 4, traits: ['Tech', 'Boost d10'], description: '',
    data: { price: 10000, hands: 2, weapon_category: 'Martial', weapon_type: 'Ranged', damage: '2d8 F',
      range: 60, reload: 1, upgrade_slots: 2 }, effects: [], updatedAt: 0 }
  const slarpCaster = homebrewWeapons([slarp, advanced]).find(entry => entry.name === 'SLARP Plasma Caster')
  expect(slarpCaster).toMatchObject({
    id: 'homebrew:slarp-plasma-caster', source: 'homebrew', level: 4,
    traits: expect.arrayContaining(['Professional (Geology Lore or Physical Science Lore)', 'Razing']),
    data: { item_subcategory: 'Specific Weapons', weapon_grade_family: 'homebrew:slarp-plasma-caster',
      hands: 2, upgrade_slots: 4, professional_skills: 'Geology Lore;Physical Science Lore' },
  })
})

it('marks homebrew Watch Initiate feats rare', () => {
  const entries = homebrewCharacterOptions([])
  for (const name of ['Blackwatch Initiate', 'Greywatch Initiate', 'Magewatch Initiate', 'Palewatch Initiate']) {
    expect(entries.find(entry => entry.name === name)?.traits).toContain('Rare')
  }
})

it('offers Guardbreak at level 4 to Shield Block classes only when its prerequisite is met', () => {
  const feat = homebrewCharacterOptions([]).find(option => option.name === 'Guardbreak')!
  const shieldBlock: ContentEntry = { ...feat, id: 'class:shield-block', kind: 'classFeature',
    name: 'Shield Block', level: 1, traits: [], data: { class: 'Fighter' } }
  const entries = [feat, shieldBlock]
  const fighter = { ...base, level: 4, className: 'Fighter' }
  const slot = { category: 'class' as const, level: 4, key: 'class:4:0' }
  expect(feat).toMatchObject({ level: 4, data: { actions: 'Single Action', prerequisite: 'Shield Block',
    requirements: 'You are adjacent to an opponent.' } })
  expect(eligibleFeats(entries, fighter, slot)).toContain(feat)
  expect(eligibleFeats([feat], fighter, slot)).not.toContain(feat)
  expect(eligibleFeats([feat], { ...fighter, feats: [
    { name: 'Shield Block', type: 'General Feat', level: 1 },
  ] }, slot)).toContain(feat)
  expect(eligibleFeats([feat], { ...fighter, className: 'Cleric', subclass: 'Warpriest' }, slot)).not.toContain(feat)
  expect(eligibleFeats([feat], { ...fighter, className: 'Cleric', subclass: 'Cloistered Cleric' }, slot)).not.toContain(feat)
  expect(eligibleFeats(entries, { ...fighter, className: 'Wizard', feats: [
    { name: 'Shield Block', type: 'General Feat', level: 1 },
  ] }, slot)).not.toContain(feat)
  expect(eligibleFeats(entries, fighter, { ...slot, level: 2 })).not.toContain(feat)
  const solarian: Character = { ...fighter, systems: ['sf2e'], className: 'Solarian' }
  expect(eligibleFeats([feat], solarian, slot)).not.toContain(feat)
  expect(eligibleFeats([feat], { ...solarian, feats: [
    { name: 'Solar Shield', type: 'Class Feat', level: 1 },
  ] }, slot)).toContain(feat)
  expect(feat.traits).toEqual(['Champion', 'Commander', 'Druid', 'Exemplar', 'Fighter', 'Guardian', 'Inventor', 'Runesmith', 'Solarian'])
})

it('offers Desperate Warden as a level 1 Druid and Ranger free action', () => {
  const feat = homebrewCharacterOptions([]).find(option => option.name === 'Desperate Warden')!
  const slot = { category: 'class' as const, level: 1, key: 'class:1:0' }
  expect(feat).toMatchObject({ level: 1, traits: ['Druid', 'Ranger'],
    data: { class: 'Druid, Ranger', actions: 'Free Action', frequency: 'once per day',
      trigger: 'You begin your turn and have no Focus Points.' } })
  expect(feat.description).toContain('only to cast a warden spell')
  expect(feat.description).toContain('by the end of this turn')
  for (const className of ['Druid', 'Ranger']) {
    expect(eligibleFeats([feat], { ...base, level: 1, className }, slot)).toContain(feat)
  }
  expect(eligibleFeats([feat], { ...base, level: 1, className: 'Fighter' }, slot)).not.toContain(feat)
})

it('offers favored weapon symbol and jousting to clerics as well as champions', () => {
  const entries = homebrewCharacterOptions([])
  const symbol = entries.find(entry => entry.id === 'homebrew:favored-weapon-symbol')!
  const jousting = entries.find(entry => entry.id === 'homebrew:favored-weapon-jousting')!
  const firstSlot = { category: 'class' as const, level: 1, key: 'class:1:0' }
  const fourthSlot = { category: 'class' as const, level: 4, key: 'class:4:0' }
  for (const className of ['Champion', 'Cleric']) {
    const c: Character = { ...base, className, level: 4 }
    expect(eligibleFeats(entries, c, firstSlot)).toContain(symbol)
    expect(eligibleFeats(entries, c, fourthSlot)).not.toContain(jousting)
    expect(eligibleFeats(entries, { ...c, feats: [
      { name: symbol.name, type: 'Class Feat', level: 1, slot: firstSlot.key },
    ] }, fourthSlot)).toContain(jousting)
    const group = groupHomebrew(entries).find(group => group.name === `${className} Feats`)
    expect(group?.entries).toEqual(expect.arrayContaining([symbol, jousting]))
  }
  expect(eligibleFeats(entries, { ...base, className: 'Fighter' }, firstSlot)).not.toContain(symbol)
})

it.each([
  ['Vindicator', 'Ranger', 'Vindication'],
  ['Avenger', 'Rogue', 'Avenger'],
])('offers favored-weapon feat variants to %s only after its dedication', (archetype, className, subclass) => {
  const entries = homebrewCharacterOptions([])
  const symbol = entries.find(entry => entry.name === `Favored Weapon Symbol (${archetype})`)!
  const jousting = entries.find(entry => entry.name === `Favored Weapon Jousting (${archetype})`)!
  const tethered = entries.find(entry => entry.name === `Tethered Favored Weapon (${archetype})`)!
  const slot = { category: 'class' as const, level: 4, key: 'class:4:0' }
  const c: Character = { ...base, className, subclass, level: 4,
    feats: [{ name: `${archetype} Dedication`, type: 'Class Feat', level: 2, slot: 'class:2:0' },
      { name: symbol.name, type: 'Class Feat', level: 2, slot: 'class:2:1' }] }
  const generated = [symbol, jousting, tethered]
  expect(symbol).toMatchObject({ level: 2, traits: [archetype], data: { class: className, archetype } })
  expect(jousting).toMatchObject({ level: 4, data: { class: className, archetype, prerequisite: symbol.name } })
  expect(tethered).toMatchObject({ level: 20, data: { class: className, archetype } })
  expect(eligibleFeats(generated, c, slot)).toContain(jousting)
  expect(eligibleFeats(generated, { ...c, feats: [] }, slot)).not.toContain(jousting)
  expect(eligibleFeats(generated, { ...c, className: className === 'Ranger' ? 'Fighter' : 'Investigator' }, slot))
    .not.toContain(jousting)
})

it('offers Divine Certitude to clerics at level 12 with Divine Insight', () => {
  const options = homebrewCharacterOptions([])
  const feat = options.find(entry => entry.id === 'homebrew:divine-certitude')!
  const insight = options.find(entry => entry.id === 'homebrew:divine-insight')!
  const slot = { category: 'class' as const, level: 12, key: 'class:12:0' }
  const c: Character = { ...base, className: 'Cleric', level: 12,
    feats: [{ name: insight.name, type: 'Class Feat', level: 1, slot: 'class:1:0' }] }
  const entries = [feat, insight]
  expect(insight).toMatchObject({ name: 'Divine Insight', level: 1, source: 'homebrew',
    traits: ['Cleric', 'Concentrate', 'Fortune'], data: { class: 'Cleric', frequency: 'once per hour' } })
  expect(insight.description).toContain('You may not apply this to another Recall Knowledge check.')
  expect(eligibleFeats(entries, { ...c, feats: [] }, { key: 'class:1:0', category: 'class', level: 1 })).toContain(insight)
  expect(eligibleFeats(entries, { ...c, className: 'Ranger', feats: [] },
    { key: 'class:1:0', category: 'class', level: 1 })).not.toContain(insight)
  expect(feat).toMatchObject({ name: 'Divine Certitude', level: 12, source: 'homebrew',
    traits: ['Cleric'], data: { class: 'Cleric', prerequisite: 'Divine Insight' } })
  expect(eligibleFeats(entries, c, slot)).toContain(feat)
  expect(eligibleFeats(entries, { ...c, feats: [] }, slot)).not.toContain(feat)
  expect(eligibleFeats([feat], { ...c, feats: [] }, slot)).not.toContain(feat)
  expect(eligibleFeats([feat], c, slot)).toContain(feat)
  expect(eligibleFeats(entries, c, { ...slot, level: 10 })).not.toContain(feat)
  expect(eligibleFeats(entries, { ...c, className: 'Druid' }, slot)).not.toContain(feat)
  expect(groupHomebrew(entries).find(group => group.name === 'Cleric Feats')?.entries).toContain(feat)
})

it('provides requested Cleric and Ranger homebrew actions', () => {
  const entries = homebrewCharacterOptions([])
  const cases = [
    { id: 'homebrew:divine-strike', name: 'Divine Strike', level: 10, className: 'Cleric', actions: 'Two Actions' },
    { id: 'homebrew:guiding-heal', name: 'Guiding Heal', level: 2, className: 'Cleric', actions: 'Single Action' },
    { id: 'homebrew:firearm-ace', name: 'Firearm Ace', level: 1, className: 'Ranger', actions: 'Single Action' },
    { id: 'homebrew:instinctive-hunt', name: 'Instinctive Hunt', level: 1, className: 'Ranger', actions: 'Single Action' },
  ]
  for (const { id, name, level, className, actions } of cases) {
    const feat = entries.find(entry => entry.id === id)!
    expect(feat).toMatchObject({ name, level, source: 'homebrew', data: { class: className, actions } })
    expect(groupHomebrew(entries).find(group => group.name === `${className} Feats`)?.entries).toContain(feat)
  }
  const firearm = entries.find(entry => entry.id === 'homebrew:firearm-ace')!
  expect(firearm.data.requirements).toContain('reload 1 or higher')
  expect(firearm.description).toContain('Either Create a Diversion or Take Cover, then Interact to reload')
  expect(entries.find(entry => entry.id === 'homebrew:guiding-heal')?.traits).toEqual(['Cleric', 'Concentrate', 'Spellshape'])
})

it('offers Mobile Hunt to rangers as a traversal action and migrates saved selections', () => {
  const entries = homebrewCharacterOptions([])
  const feat = entries.find(entry => entry.id === 'homebrew:mobile-hunter')!
  const slot = { key: 'class:1:0', category: 'class' as const, level: 1 }
  expect(feat).toMatchObject({ name: 'Mobile Hunt', level: 1, source: 'homebrew',
    traits: ['Ranger', 'Traversal'], data: { class: 'Ranger', actions: 'Single Action' } })
  expect(feat.description).toContain('You Stride and then Hunt Prey.')
  expect(groupHomebrew(entries).find(group => group.name === 'Ranger Feats')?.entries).toContain(feat)
  expect(eligibleFeats(entries, { ...base, className: 'Ranger', level: 1 }, slot)).toContain(feat)
  expect(eligibleFeats(entries, { ...base, className: 'Druid', level: 1 }, slot)).not.toContain(feat)
  const c: Character = { ...base, feats: [{ name: 'Mobile Hunter', type: 'Class Feat', level: 1, sourceId: feat.id, slot: slot.key }] }
  const migrated = migrateMobileHunt(c)
  expect(migrated.feats[0]).toMatchObject({ name: 'Mobile Hunt', sourceId: feat.id, slot: slot.key })
  expect(migrateMobileHunt(migrated)).toBe(migrated)
  expect(migrateMobileHunt({ ...c, feats: [{ ...c.feats[0], sourceId: 'custom:mobile-hunter' }] }).feats[0].name).toBe('Mobile Hunter')
})

it('offers Shift Ace to rangers with its shifting rune requirement', () => {
  const entries = homebrewCharacterOptions([])
  const feat = entries.find(entry => entry.id === 'homebrew:shift-ace')!
  const slot = { key: 'class:1:0', category: 'class' as const, level: 1 }
  expect(feat).toMatchObject({ name: 'Shift Ace', level: 1, source: 'homebrew', traits: ['Ranger'],
    data: { class: 'Ranger', actions: 'Single Action', requirements: 'You are carrying a weapon with a shifting rune.' } })
  expect(feat.description).toContain('Either Create a Diversion or Take Cover, then Interact to shift a weapon.')
  expect(groupHomebrew(entries).find(group => group.name === 'Ranger Feats')?.entries).toContain(feat)
  expect(eligibleFeats(entries, { ...base, className: 'Ranger', level: 1 }, slot)).toContain(feat)
  expect(eligibleFeats(entries, { ...base, className: 'Druid', level: 1 }, slot)).not.toContain(feat)
})

it('offers Weapon Ace to rangers with its sheathed weapon requirement', () => {
  const entries = homebrewCharacterOptions([])
  const feat = entries.find(entry => entry.id === 'homebrew:weapon-ace')!
  const slot = { key: 'class:1:0', category: 'class' as const, level: 1 }
  expect(feat).toMatchObject({ name: 'Weapon Ace', level: 1, source: 'homebrew', traits: ['Ranger'],
    data: { class: 'Ranger', actions: 'Single Action', requirements: 'You are carrying a sheathed weapon.' } })
  expect(feat.description).toContain('Either Create a Diversion or Take Cover, then Interact to draw a weapon.')
  expect(groupHomebrew(entries).find(group => group.name === 'Ranger Feats')?.entries).toContain(feat)
  expect(eligibleFeats(entries, { ...base, className: 'Ranger', level: 1 }, slot)).toContain(feat)
  expect(eligibleFeats(entries, { ...base, className: 'Druid', level: 1 }, slot)).not.toContain(feat)
})

it('offers Prayer for Aid to clerics starting at level 2', () => {
  const entries = homebrewCharacterOptions([])
  const feat = entries.find(entry => entry.id === 'homebrew:prayer-for-aid')!
  const slot = { key: 'class:2:0', category: 'class' as const, level: 2 }
  const cleric = { ...base, className: 'Cleric', level: 2 }
  expect(feat).toMatchObject({ name: 'Prayer for Aid', level: 2, source: 'homebrew',
    traits: ['Cleric'], data: { class: 'Cleric' } })
  expect(feat.description).toContain('automatically critically fail')
  expect(groupHomebrew(entries).find(group => group.name === 'Cleric Feats')?.entries).toContain(feat)
  expect(eligibleFeats(entries, cleric, slot)).toContain(feat)
  expect(eligibleFeats(entries, cleric, { ...slot, level: 1 })).not.toContain(feat)
  expect(eligibleFeats(entries, { ...cleric, className: 'Ranger' }, slot)).not.toContain(feat)
})

it('offers Quick Shift to gunslingers, rangers, and rogues starting at level 2', () => {
  const entries = homebrewCharacterOptions([])
  const feat = entries.find(entry => entry.id === 'homebrew:quick-shift')!
  const slot = { key: 'class:2:0', category: 'class' as const, level: 2 }
  expect(feat).toMatchObject({ name: 'Quick Shift', level: 2, source: 'homebrew',
    traits: ['Gunslinger', 'Ranger', 'Rogue'], data: { class: 'Gunslinger, Ranger, Rogue', actions: 'Single Action' } })
  expect(feat.description).toContain('Interact to shift a weapon, then Strike with that weapon.')
  for (const className of ['Gunslinger', 'Ranger', 'Rogue']) {
    const c = { ...base, className, level: 2 }
    expect(groupHomebrew(entries).find(group => group.name === `${className} Feats`)?.entries).toContain(feat)
    expect(eligibleFeats(entries, c, slot)).toContain(feat)
    expect(eligibleFeats(entries, c, { ...slot, level: 1 })).not.toContain(feat)
  }
  expect(eligibleFeats(entries, { ...base, className: 'Cleric', level: 2 }, slot)).not.toContain(feat)
})

it('offers Running Draw to rangers starting at level 4', () => {
  const entries = homebrewCharacterOptions([])
  const feat = entries.find(entry => entry.id === 'homebrew:running-draw')!
  const slot = { key: 'class:4:0', category: 'class' as const, level: 4 }
  const ranger = { ...base, className: 'Ranger', level: 4 }
  expect(feat).toMatchObject({ name: 'Running Draw', level: 4, source: 'homebrew',
    traits: ['Ranger'], data: { class: 'Ranger', actions: 'Single Action' } })
  expect(feat.description).toContain('Stride, Step, or Sneak, then Interact to draw a weapon.')
  expect(groupHomebrew(entries).find(group => group.name === 'Ranger Feats')?.entries).toContain(feat)
  expect(eligibleFeats(entries, ranger, slot)).toContain(feat)
  expect(eligibleFeats(entries, ranger, { ...slot, level: 2 })).not.toContain(feat)
  expect(eligibleFeats(entries, { ...ranger, className: 'Rogue' }, slot)).not.toContain(feat)
})

it('offers Running Shift to rangers starting at level 4', () => {
  const entries = homebrewCharacterOptions([])
  const feat = entries.find(entry => entry.id === 'homebrew:running-shift')!
  const slot = { key: 'class:4:0', category: 'class' as const, level: 4 }
  const ranger = { ...base, className: 'Ranger', level: 4 }
  expect(feat).toMatchObject({ name: 'Running Shift', level: 4, source: 'homebrew',
    traits: ['Ranger'], data: { class: 'Ranger', actions: 'Single Action' } })
  expect(feat.description).toContain('You can shift your weapon on the move.')
  expect(feat.description).toContain('Stride, Step, or Sneak, then Interact to shift a weapon.')
  expect(groupHomebrew(entries).find(group => group.name === 'Ranger Feats')?.entries).toContain(feat)
  expect(eligibleFeats(entries, ranger, slot)).toContain(feat)
  expect(eligibleFeats(entries, ranger, { ...slot, level: 2 })).not.toContain(feat)
  expect(eligibleFeats(entries, { ...ranger, className: 'Rogue' }, slot)).not.toContain(feat)
})

it('offers Switch Prey to rangers starting at level 4', () => {
  const entries = homebrewCharacterOptions([])
  const feat = entries.find(entry => entry.id === 'homebrew:switch-prey')!
  const slot = { key: 'class:4:0', category: 'class' as const, level: 4 }
  const ranger = { ...base, className: 'Ranger', level: 4 }
  expect(feat).toMatchObject({ name: 'Switch Prey', level: 4, source: 'homebrew', traits: ['Ranger'],
    data: { class: 'Ranger', actions: 'Free Action',
      trigger: "The creature you're currently hunting gains the dying or unconscious condition." } })
  expect(feat.description).toContain('You Hunt Prey for a different creature.')
  expect(groupHomebrew(entries).find(group => group.name === 'Ranger Feats')?.entries).toContain(feat)
  expect(eligibleFeats(entries, ranger, slot)).toContain(feat)
  expect(eligibleFeats(entries, ranger, { ...slot, level: 2 })).not.toContain(feat)
  expect(eligibleFeats(entries, { ...ranger, className: 'Rogue' }, slot)).not.toContain(feat)
})

it("offers Warden's Draw and Warden's Shift to level 16 rangers", () => {
  const entries = homebrewCharacterOptions([])
  const slot = { key: 'class:16:0', category: 'class' as const, level: 16 }
  const ranger = { ...base, className: 'Ranger', level: 16 }
  for (const [id, name, action] of [
    ['homebrew:wardens-draw', "Warden's Draw", 'draw'],
    ['homebrew:wardens-shift', "Warden's Shift", 'shift'],
  ]) {
    const feat = entries.find(entry => entry.id === id)!
    expect(feat).toMatchObject({ name, level: 16, source: 'homebrew', traits: ['Ranger'],
      data: { class: 'Ranger', actions: 'Free Action', frequency: 'once per round',
        requirements: 'Your last action or activity this turn was to cast a warden spell.' } })
    expect(feat.description).toContain(`Interact to ${action} a weapon that is currently sheathed.`)
    expect(groupHomebrew(entries).find(group => group.name === 'Ranger Feats')?.entries).toContain(feat)
    expect(eligibleFeats(entries, ranger, slot)).toContain(feat)
    expect(eligibleFeats(entries, ranger, { ...slot, level: 14 })).not.toContain(feat)
    expect(eligibleFeats(entries, { ...ranger, className: 'Druid' }, slot)).not.toContain(feat)
  }
})

it('offers level-20 Tethered weapon feats for each weapon feature', () => {
  const entries = homebrewCharacterOptions([])
  expect(entries.find(entry => entry.name === 'Tethered Living Weapon')).toMatchObject({
    level: 20, traits: ['Archetype'], data: { archetype: 'Wild Hunter', prerequisite: 'Living Weapon, Wild Hunter Dedication' },
  })
  expect(entries.find(entry => entry.name === 'Tethered Verdant Weapon')).toMatchObject({
    level: 20, traits: ['Druid'], data: { class: 'Druid', prerequisite: 'Verdant Weapon' },
  })
  expect(entries.find(entry => entry.name === 'Tethered Osteo Weapon')).toMatchObject({
    level: 20, traits: ['Necromancer'], data: { class: 'Necromancer', prerequisite: 'Osteo Armaments' },
  })
  expect(entries.find(entry => entry.name === 'Tethered Favored Weapon')).toMatchObject({
    level: 20, traits: ['Champion', 'Cleric'], data: { class: 'Champion, Cleric' },
  })
})

it('provides Caravan Contortionist background boosts, skills, and Quick Squeeze', () => {
  const background = homebrewCharacterOptions([]).find(entry => entry.name === 'Caravan Contortionist')!
  const c = { ...base, background: background.name }
  expect(background.kind).toBe('background')
  expect(backgroundSkills(background)).toEqual(['Acrobatics', 'Caravan Lore'])
  expect(boostSlots(c, [background]).find(slot => slot.key === 'background:0')?.options).toEqual(['dex', 'cha'])
  expect(background.data.feat).toBe('Quick Squeeze')
})

it('provides Nar-Voth Outcast background boosts, skills, and Charming Liar', () => {
  const background = homebrewCharacterOptions([]).find(entry => entry.name === 'Nar-Voth Outcast')!
  const c = { ...base, background: background.name }
  expect(backgroundSkills(background)).toEqual(['Deception', 'Nar-Voth Lore'])
  expect(boostSlots(c, [background]).find(slot => slot.key === 'background:0')?.options).toEqual(['con', 'cha'])
  expect(background.data.feat).toBe('Charming Liar')
})

it('provides Matanji Demon Hunter the Demon Slayer background benefits', () => {
  const background = homebrewCharacterOptions([]).find(entry => entry.name === 'Matanji Demon Hunter')!
  const c = { ...base, level: 1, background: background.name }
  const feat: ContentEntry = { ...HAFT_STRIKER_WEAPON, id: 'recognize-spell', name: 'Recognize Spell',
    kind: 'feat', level: 1, traits: ['General', 'Skill'] }
  const entries = [background, feat]
  expect(background).toMatchObject({ kind: 'background', source: 'homebrew', data: { feat: 'Recognize Spell' } })
  expect(backgroundSkills(background)).toEqual(['Religion', 'Demon Lore'])
  expect(boostSlots(c, entries).find(slot => slot.key === 'background:0')?.options).toEqual(['str', 'con'])
  expect(boostSlots(c, entries).find(slot => slot.key === 'background:1')).toMatchObject({ label: 'Background (free)' })
  expect(renderToStaticMarkup(createElement(FeatSlots, { c, entries, save: () => {} }))).toContain('Recognize Spell')
})

it('provides Direwolf Bonded boosts, training and Titan Wrestler without adding an animal companion', () => {
  const background = homebrewCharacterOptions([]).find(entry => entry.name === 'Direwolf Bonded')!
  const c: Character = { ...base, level: 1, className: 'Fighter', background: background.name }
  const entries = [background, ...['Canny Acumen', 'Titan Wrestler'].map((name): ContentEntry => ({
    ...HAFT_STRIKER_WEAPON, id: name, name, kind: 'feat', level: 1, traits: name === 'Canny Acumen' ? ['General'] : ['General', 'Skill'],
  }))]
  const before = JSON.stringify(c)
  expect(backgroundSkills(background)).toEqual(['Nature', 'Sarkoris Lore'])
  expect(boostSlots(c, entries).find(slot => slot.key === 'background:0')?.options).toEqual(['dex', 'wis'])
  expect(boostSlots(c, entries).find(slot => slot.key === 'background:1')).toMatchObject({ group: 'background', label: 'Background (free)' })
  const feats = renderToStaticMarkup(createElement(FeatSlots, { c, entries, save: () => {} }))
  expect(feats).toContain('Canny Acumen')
  expect(feats).toContain('Titan Wrestler')
  expect(background.description).toContain('Canny Acumen general feat and the Titan Wrestler skill feat.')
  expect(background.description).not.toContain('Train Animal')
  expect(background.description).not.toContain('general feat slot')
  expect(background.description).not.toContain('Obtain an animal companion')
  expect(background.description).toContain('Aid your Nature, Perception, and Survival checks')
  const minions = renderToStaticMarkup(createElement(MinionsContent, { c, entries, save: () => {} }))
  expect(minions).not.toContain('Choose companion')
  expect(c.companions).toBeUndefined()
  expect(JSON.stringify(c)).toBe(before)
})

it.each([['Gravity Weapon', 14], ['Enlarge Companion', 18]] as const)('offers Persistent %s only in eligible Ranger class slots from level %i', (name, level) => {
  const feat = homebrewCharacterOptions([]).find(entry => entry.name === `Persistent ${name}`)!
  const slot = { key: `class:${level}:0`, category: 'class' as const, level }
  const c: Character = { ...base, level, className: 'Ranger' }
  expect(eligibleFeats([feat], c, slot)).toContain(feat)
  expect(eligibleFeats([feat], { ...c, level: level - 1 }, { ...slot, key: `class:${level - 2}:0`, level: level - 2 })).not.toContain(feat)
  expect(eligibleFeats([feat], { ...c, className: 'Fighter' }, slot)).not.toContain(feat)
  expect(eligibleFeats([feat], c, { ...slot, category: 'skill' })).not.toContain(feat)
  expect(feat.description).toContain(`When you cast ${name}`)
  expect(feat.description).toContain('until the next time you make your daily preparations')
})

it('offers Rider as a level-one companion-class feat and grants Ride without creating a companion', () => {
  const rider = homebrewCharacterOptions([]).find(entry => entry.name === 'Rider')!
  const slot = { key: 'class:1:0', category: 'class' as const, level: 1 }
  const entries = [rider]
  for (const className of ['Champion', 'Commander', 'Druid', 'Ranger']) {
    const c: Character = { ...base, level: 1, className }
    expect(eligibleFeats(entries, c, slot)).toContain(rider)
  }
  expect(eligibleFeats(entries, { ...base, level: 1, className: 'Fighter' }, slot)).not.toContain(rider)
  expect(eligibleFeats(entries, { ...base, level: 1 }, { ...slot, category: 'general' })).not.toContain(rider)
  const c: Character = { ...base, level: 1, feats: [{ name: 'Rider', type: 'Class Feat', level: 1 }] }
  const before = JSON.stringify(c)
  expect(automaticFeatGrants(c, entries)).toContainEqual({ name: 'Ride', source: 'Rider', level: 1 })
  expect(automaticFeatGrants({ ...c, feats: [{ ...c.feats[0], takenLevel: 3 }] }, entries))
    .not.toContainEqual(expect.objectContaining({ source: 'Rider' }))
  expect(JSON.stringify(c)).toBe(before)
})

it('offers Mounted Parry as a Cavalier feat requiring its dedication', () => {
  const mountedParry = homebrewCharacterOptions([]).find(entry => entry.name === 'Mounted Parry')!
  const dedication: ContentEntry = { ...mountedParry, id: 'cavalier', name: 'Cavalier Dedication', level: 2,
    traits: ['Archetype', 'Dedication'], data: { archetype: 'Cavalier' } }
  const slot = { key: 'archetype:6:0', category: 'archetype' as const, level: 6 }
  const c: Character = { ...base, level: 6, feats: [{ name: dedication.name, type: 'Class Feat', level: 2 }] }
  expect(mountedParry).toMatchObject({ source: 'homebrew', level: 6, data: { archetype: 'Cavalier', prerequisite: 'Cavalier Dedication' } })
  expect(eligibleFeats([mountedParry, dedication], c, slot)).toContain(mountedParry)
  expect(eligibleFeats([mountedParry, dedication], { ...c, feats: [] }, slot)).not.toContain(mountedParry)
})

it('requires Spirit of the Beast for both versions of Spirit of the Alpha', () => {
  const entries = homebrewCharacterOptions([])
  const druidFeat = entries.find(entry => entry.id === 'homebrew:spirit-of-the-alpha-druid')!
  const beastmasterFeat = entries.find(entry => entry.id === 'homebrew:spirit-of-the-alpha')!
  const c: Character = { ...base, className: 'Druid', level: 20, feats: [] }
  const slot = { key: 'class:20:0', category: 'class' as const, level: 20 }
  expect(eligibleFeats(entries, c, slot, { includeUnmetPrerequisites: true })).not.toContain(druidFeat)
  const spirit: ContentEntry = { ...druidFeat, id: 'spirit', name: 'Spirit of the Beast', level: 4, data: {} }
  const trained = { ...c, feats: [{ name: spirit.name, type: 'Archetype Feat', level: 4, slot: 'archetype:4:0' }] }
  expect(eligibleFeats([...entries, spirit], trained, slot)).toContain(druidFeat)
  expect(eligibleFeats(entries, { ...c, level: 19 }, { ...slot, level: 18 })).not.toContain(druidFeat)
  expect(eligibleFeats(entries, { ...c, className: 'Ranger' }, slot)).not.toContain(druidFeat)
  expect(beastmasterFeat.data).toMatchObject({ archetype: 'Beastmaster', prerequisite: 'Beastmaster Dedication; Spirit of the Beast' })
  const archetypeSlot = { key: 'archetype:20:0', category: 'archetype' as const, level: 20 }
  expect(eligibleFeats(entries, c, archetypeSlot, { includeUnmetPrerequisites: true })).not.toContain(beastmasterFeat)
  const dedication: ContentEntry = { ...spirit, id: 'dedication', name: 'Beastmaster Dedication', level: 2,
    traits: ['Archetype', 'Dedication'], data: { archetype: 'Beastmaster' } }
  const beastmaster = { ...trained, feats: [...trained.feats,
    { name: dedication.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }] }
  expect(eligibleFeats([...entries, spirit, dedication], beastmaster, archetypeSlot, { includeUnmetPrerequisites: true })).toContain(beastmasterFeat)
  expect(druidFeat.description).toBe(beastmasterFeat.description)
})

it('offers Persistent Magic Hide through Beastmaster at level ten without opening other Ranger persistent feats', () => {
  const persistent = homebrewCharacterOptions([])
  const hide = persistent.find(entry => entry.name === 'Persistent Magic Hide')!
  const dedication: ContentEntry = { ...hide, id: 'beastmaster', name: 'Beastmaster Dedication', level: 2,
    traits: ['Archetype', 'Dedication'], data: { archetype: 'Beastmaster' } }
  const c: Character = { ...base, className: 'Champion',
    feats: [{ name: dedication.name, level: 2, type: 'Dedication Feat', slot: 'archetype:2:0' }] }
  const entries = [...persistent, dedication]
  const slot = { key: 'archetype:10:0', category: 'archetype' as const, level: 10 }
  const offered = eligibleFeats(entries, c, slot)
  expect(offered).toContain(hide)
  expect(offered.filter(entry => entry.name.startsWith('Persistent ') && entry.traits.includes('Ranger'))).toEqual([hide])
  expect(eligibleFeats(entries, c, { ...slot, key: 'archetype:8:0', level: 8 })).not.toContain(hide)
  expect(eligibleFeats(entries, { ...c, feats: [] }, slot)).not.toContain(hide)
  expect(eligibleFeats(entries, { ...base, className: 'Ranger' }, { ...slot, category: 'class', key: 'class:10:0' })).toContain(hide)
})

it('offers Persistent Spirit of the Beast to a Beastmaster with Spirit of the Beast', () => {
  const entries = homebrewCharacterOptions([])
  const persistent = entries.find(entry => entry.name === 'Persistent Spirit of the Beast')!
  const spirit: ContentEntry = { ...persistent, id: 'beast-spirit', name: 'Spirit of the Beast', level: 4,
    data: { archetype: 'Beastmaster', prerequisite: 'Beastmaster Dedication' } }
  const dedication: ContentEntry = { ...spirit, id: 'beastmaster', name: 'Beastmaster Dedication', level: 2,
    traits: ['Archetype', 'Dedication'], data: { archetype: 'Beastmaster' } }
  const c: Character = { ...base, className: 'Champion', level: 10, feats: [
    { name: dedication.name, level: 2, type: 'Archetype Feat', slot: 'archetype:2:0' },
    { name: spirit.name, level: 4, type: 'Archetype Feat', slot: 'archetype:4:0' },
  ] }
  const slot = { key: 'archetype:10:0', category: 'archetype' as const, level: 10 }
  expect(eligibleFeats([...entries, dedication, spirit], c, slot)).toContain(persistent)
  expect(eligibleFeats([...entries, dedication, spirit], { ...c, feats: c.feats.slice(0, 1) }, slot)).not.toContain(persistent)
})

it.each([['Greywatch', 'Deception'], ['Blackwatch', 'Occultism'], ['Palewatch', 'Religion'], ['Magewatch', 'Arcana']])('offers %s Initiate at level four to its three classes with trained %s required', (watch, skill) => {
  const greywatch = homebrewCharacterOptions([]).find(entry => entry.name === `${watch} Initiate`)!
  const slot = { key: 'class:4:0', category: 'class' as const, level: 4 }
  const c: Character = { ...base, level: 4, skillPicks: [skill] }
  for (const className of ['Gunslinger', 'Investigator', 'Ranger']) {
    expect(eligibleFeats([greywatch], { ...c, className }, slot)).toContain(greywatch)
  }
  expect(eligibleFeats([greywatch], { ...c, className: 'Fighter' }, slot)).toEqual([])
  expect(eligibleFeats([greywatch], { ...c, skillPicks: [] }, slot)).toEqual([])
  expect(eligibleFeats([greywatch], { ...c, level: 3 }, { ...slot, key: 'class:2:0', level: 2 })).toEqual([])
  expect(eligibleFeats([greywatch], c, { ...slot, category: 'skill' })).toEqual([])
  expect(greywatch).toMatchObject({ source: 'homebrew', data: { prerequisite: `Trained in ${skill}` } })
})

it('offers Weapon Innovation Jousting to Inventors with an acquired weapon innovation', () => {
  const feat = homebrewCharacterOptions([]).find(entry => entry.name === 'Weapon Innovation Jousting')!
  const weapon = { ...HAFT_STRIKER_WEAPON, id: 'innovation:weapon', kind: 'subclass' as const, name: 'Weapon', data: { class: 'Inventor' } }
  const entries = [feat, weapon]
  const slot = { key: 'class:4:0', category: 'class' as const, level: 4 }
  const c: Character = { ...base, level: 10, className: 'Inventor', subclass: 'Weapon' }
  expect(eligibleFeats(entries, c, slot)).toContain(feat)
  expect(eligibleFeats(entries, { ...c, subclass: 'Armor' }, slot)).not.toContain(feat)
  const secondary: Character = { ...c, subclass: 'Armor',
    feats: [{ name: 'Second Innovation', type: 'Class Feat', level: 8, choice: 'Weapon' }] }
  expect(eligibleFeats(entries, secondary, slot)).toContain(feat)
  expect(eligibleFeats(entries, { ...secondary, feats: [] }, slot)).not.toContain(feat)
  expect(eligibleFeats(entries, secondary, { ...slot, key: 'class:8:0', level: 8 })).toContain(feat)
})

it('provides ranger copies of the druid feats with the Forgotten Presence innate spell', () => {
  const originals: ContentEntry[] = ['Effortless Concentration', 'Forgotten Presence', 'Timeless Nature'].map((name, index) => ({
    ...HAFT_STRIKER_WEAPON, id: `official:${index}`, kind: 'feat', name, level: [16, 8, 14][index],
    traits: ['Druid', 'Uncommon'], description: `${name} rules`, data: { class: 'Druid', archetype: 'Other' },
  }))
  const copies = homebrewCharacterOptions(originals).filter(entry => entry.id.startsWith('homebrew:ranger-'))
  expect(copies).toHaveLength(3)
  for (const [index, copy] of copies.entries()) {
    expect(copy).toMatchObject({ name: originals[index].name, level: originals[index].level, source: 'homebrew',
      traits: ['Uncommon', 'Ranger'], data: { class: 'Ranger' } })
    expect(copy.description).toBe(originals[index].description + (copy.name === 'Forgotten Presence'
      ? ' You can cast rewrite memory as a 4th-rank primal innate spell once per day.' : ''))
    expect(copy.data.archetype).toBeUndefined()
  }
  const slot = (level: number) => ({ key: `class:${level}:0`, category: 'class' as const, level })
  expect(eligibleFeats([...originals, ...copies], { ...base, level: 13 }, slot(12)).map(feat => feat.name)).not.toContain('Timeless Nature')
  expect(eligibleFeats([...originals, ...copies], { ...base, level: 14 }, slot(14)).find(feat => feat.name === 'Timeless Nature')?.id)
    .toBe('homebrew:ranger-timeless-nature')
})

it('offers Primal Howl to Rangers with Incredible Companion at level 10', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const originals = mapAonHits(hits.filter(hit => ['Primal Howl', 'Incredible Companion (Ranger)']
    .includes(String(hit._source?.name))), 'pf2e')
  const copy = homebrewCharacterOptions(originals).find(entry => entry.id === 'homebrew:ranger-primal-howl')!
  const original = originals.find(entry => entry.name === 'Primal Howl')!
  const entries = [...originals, copy]
  const c: Character = { ...base, level: 12, feats: [{ name: 'Incredible Companion (Ranger)', type: 'Class Feat', level: 10, slot: 'class:10:0' }] }
  const slot = { key: 'class:12:0', category: 'class' as const, level: 12 }
  expect(copy).toMatchObject({ name: original.name, level: 10, source: 'homebrew', traits: ['Ranger'],
    data: { prerequisite: 'Incredible Companion (Ranger)' } })
  expect(copy.description).toContain('1d6 sonic damage for every 2 levels')
  expect(eligibleFeats(entries, c, slot)).toContain(copy)
  expect(eligibleFeats(entries, { ...c, feats: [] }, slot)).not.toContain(copy)
  expect(eligibleFeats(entries, { ...c, className: 'Fighter' }, slot)).not.toContain(copy)
  expect(eligibleFeats(entries, c, { ...slot, key: 'class:8:0', level: 8 })).not.toContain(copy)
  const cat: ContentEntry = { ...HAFT_STRIKER_WEAPON, id: 'cat', kind: 'companion', name: 'Cat',
    traits: ['Animal'], data: { size: 'Small', hp: 6 } }
  const chosen: Character = { ...c, companions: [{ id: 'cat', type: 'Cat', name: '' }],
    feats: [...c.feats, { name: copy.name, sourceId: copy.id, type: 'Class Feat', level: 10, slot: slot.key }] }
  expect(companionStats(chosen, [...entries, cat], 'Cat')?.primalHowl).toBe('6d6')
})

it('provides Divine homebrew copies of Ignition and Tailwind without changing official spells', () => {
  const originals: ContentEntry[] = ['Ignition', 'Tailwind'].map((name, index) => ({
    ...HAFT_STRIKER_WEAPON, id: `official:${index}`, kind: 'spell', name, level: index,
    source: 'official', description: `${name} rules`, data: { tradition: 'Arcane, Occult, Primal' },
  }))
  const variants = homebrewCharacterOptions(originals).filter(entry => ['homebrew:ignition-divine', 'homebrew:tailwind-divine'].includes(entry.id))
  expect(variants).toHaveLength(2)
  expect(variants).toMatchObject([
    { id: 'homebrew:ignition-divine', name: 'Ignition', source: 'homebrew', data: { tradition: 'Divine' } },
    { id: 'homebrew:tailwind-divine', name: 'Tailwind', source: 'homebrew', data: { tradition: 'Divine' } },
  ])
  expect(originals.map(entry => entry.data.tradition)).toEqual(['Arcane, Occult, Primal', 'Arcane, Occult, Primal'])
})

it('provides Poison Dart as a Divine and Primal PF2e attack cantrip', () => {
  const spell = homebrewCharacterOptions([]).find(entry => entry.id === 'homebrew:poison-dart')!
  expect(spell).toMatchObject({
    systems: ['pf2e'], kind: 'spell', source: 'homebrew', name: 'Poison Dart', level: 1,
    traits: ['Attack', 'Cantrip', 'Concentrate', 'Manipulate', 'Poison'],
    data: { tradition: 'Divine, Primal', actions: 'Two Actions', range: 30, range_text: '30 feet',
      target: '1 creature', saving_throw: 'AC', sourceBook: 'Homebrew' },
  })
  expect(spellResolution(spell).attack).toBe(true)
  expect(spell.description).toContain('**Critical Success** The target takes double damage and is knocked prone.')
  expect(spell.description).toContain('**Heightened (+1)** The damage increases by 1d4.')
})

it('copies Twinned Defense for Ranger and adds Avenger Twin Parry stance options', () => {
  const original: ContentEntry = { ...HAFT_STRIKER_WEAPON, id: 'twinned-defense', kind: 'feat', name: 'Twinned Defense (Fighter)',
    level: 16, traits: ['Fighter', 'Stance'],
    description: 'Twinned Defense (Fighter)\n\nArchetypes Dual-Weapon Warrior (Level 18)\n\nGain the benefits of Twin Parry while in this stance.',
    data: { class: 'Fighter', actions: 'Single Action', prerequisite: 'Twin Parry', requirements: 'Wielding two melee weapons',
      archetype: 'Dual-Weapon Warrior', archetype_levels: 'Dual-Weapon Warrior=18' } }
  const twinParry: ContentEntry = { ...original, id: 'twin-parry', name: 'Twin Parry', level: 4, traits: ['Fighter', 'Ranger'],
    description: 'You gain a +1 circumstance bonus to AC.', data: { class: 'Ranger' } }
  const before = JSON.stringify(original)
  const options = homebrewCharacterOptions([original, twinParry])
  const copy = options.find(entry => entry.name === 'Twinned Defense Stance')!
  const avengerTwinParry = options.find(entry => entry.id === 'homebrew:avenger-twin-parry')!
  const avengerStance = options.find(entry => entry.id === 'homebrew:avenger-twinned-defense-stance')!
  expect(copy).toMatchObject({ level: 16, source: 'homebrew', traits: ['Stance', 'Ranger'],
    description: 'Twinned Defense Stance\n\nGain the benefits of Twin Parry while in this stance.',
    data: { class: 'Ranger', prerequisite: 'Twin Parry', actions: 'Single Action', requirements: original.data.requirements } })
  expect(copy.data.archetype).toBeUndefined()
  expect(copy.data.archetype_levels).toBeUndefined()
  expect(avengerTwinParry).toMatchObject({ name: 'Twin Parry (Avenger)', level: 4, source: 'homebrew',
    traits: ['Avenger'], data: { class: 'Rogue', archetype: 'Avenger' } })
  expect(avengerStance).toMatchObject({ name: 'Twinned Defense Stance', level: 16, source: 'homebrew',
    traits: ['Stance', 'Avenger'], data: { class: 'Rogue', archetype: 'Avenger', prerequisite: 'Twin Parry (Avenger)' } })
  expect(avengerStance.description).toContain('Twin Parry (Avenger)')
  const avenger = { ...base, className: 'Rogue', subclass: 'Avenger', level: 16,
    feats: [{ name: 'Avenger Dedication', type: 'Class Feat', level: 2 },
      { name: 'Twin Parry (Avenger)', type: 'Class Feat', level: 4 }] }
  const avengerEntries = [avengerTwinParry, avengerStance]
  expect(eligibleFeats(avengerEntries, avenger, { key: 'class:16:0', category: 'class', level: 16 })).toContain(avengerStance)
  const officialTwinParry: ContentEntry = { ...twinParry, data: { ...twinParry.data, archetype: 'Avenger', archetype_levels: 'Avenger: 6' } }
  const dedication: ContentEntry = { ...twinParry, id: 'avenger', name: 'Avenger Dedication', level: 2,
    traits: ['Archetype', 'Dedication'], data: { archetype: 'Avenger' } }
  const catalog = [dedication, officialTwinParry, avengerTwinParry, avengerStance]
  const slotForAvenger = { key: 'class:8:0', category: 'class' as const, level: 8 }
  for (const [chosen, duplicate] of [[officialTwinParry, avengerTwinParry], [avengerTwinParry, officialTwinParry]]) {
    const character: Character = { ...avenger, feats: [
      { name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0' },
      { name: chosen.name, type: 'Class Feat', level: 6, slot: 'class:6:0' }] }
    expect(eligibleFeats(catalog, character, slotForAvenger)).not.toContain(duplicate)
    expect(eligibleFeats(catalog, character, { key: 'class:16:0', category: 'class', level: 16 })).toContain(avengerStance)
  }
  const c: Character = { ...base, level: 16, feats: [{ name: 'Twin Parry', type: 'Class Feat', level: 4 }] }
  const slot = { key: 'class:16:0', category: 'class' as const, level: 16 }
  expect(eligibleFeats([original, copy, twinParry], c, slot)).toContain(copy)
  expect(eligibleFeats([copy, twinParry], { ...c, feats: [] }, slot)).not.toContain(copy)
  expect(eligibleFeats([copy], { ...c, className: 'Fighter' }, slot)).not.toContain(copy)
  expect(JSON.stringify(original)).toBe(before)
})

it('provides Strong Arm to Ranger and Barbarian and applies its range only to thrown attacks', () => {
  const original: ContentEntry = { ...HAFT_STRIKER_WEAPON, id: 'strong-arm', kind: 'feat', name: 'Strong Arm',
    level: 2, traits: ['Rogue'], description: 'Increase thrown range increment by 10 feet.', data: { class: 'Rogue' } }
  const copy = homebrewCharacterOptions([original]).find(entry => entry.id === 'homebrew:strong-arm-ranger-barbarian')!
  expect(copy).toMatchObject({ name: original.name, level: 2, traits: ['Ranger', 'Barbarian'], data: { class: 'Ranger, Barbarian' } })
  const javelin: ContentEntry = { ...HAFT_STRIKER_WEAPON, name: 'Javelin', traits: ['Thrown'], data: { weapon_type: 'Ranged', range: 30, damage: '1d6 P' } }
  const dagger: ContentEntry = { ...HAFT_STRIKER_WEAPON, name: 'Dagger', traits: ['Thrown'], data: { weapon_type: 'Melee', damage: '1d4 P' } }
  const bow: ContentEntry = { ...javelin, name: 'Bow', traits: [], data: { ...javelin.data, range: 100 } }
  const c: Character = { ...base, feats: [{ name: 'Strong Arm', type: 'Class Feat', level: 2 }] }
  const owned = (name: string, id = name) => ({ id, name, potency: 0, striking: 0, runes: [] })
  expect(weaponAttack(c, [javelin], owned('Javelin')).range).toBe(40)
  expect(weaponAttack(c, [dagger], owned('Dagger')).thrownRangeBonus).toBe(10)
  expect(weaponAttack(c, [bow], owned('Bow')).range).toBe(100)
  expect(weaponAttack(c, [], owned('Oversized Throw', OVERSIZED_THROW.id)).range).toBe(30)
  expect(weaponAttack({ ...c, feats: [] }, [javelin], owned('Javelin')).range).toBe(30)
})
it('stops seeding Claymore while preserving statistics for previously owned copies', () => {
  const katana: ContentEntry = {
    ...HAFT_STRIKER_WEAPON, id: 'aon:pf2e:weapon-411', name: 'Katana',
    traits: ['Deadly d8', 'Two-Hand d10', 'Uncommon', 'Versatile P'],
    data: { weapon_category: 'Martial', weapon_group: 'Sword', weapon_type: 'Melee', damage: '1d6 S',
      hands: '1', bulk: 1, price: 200, rarity: 'uncommon', url: 'https://2e.aonprd.com/Weapons.aspx?ID=411' },
  }
  expect(homebrewWeapons([katana])).toEqual([])
  const claymore: ContentEntry = { ...katana, id: 'homebrew:claymore', name: 'Claymore',
    source: 'homebrew', data: { ...katana.data, retired: true } }
  expect(katana.name).toBe('Katana')
  const weapon = { id: 'claymore', name: 'Claymore', potency: 1, striking: 1, runes: [] }
  expect(weaponAttack(base, [claymore], weapon).damage).toBe('2d6+1 S')
  expect(homebrewWeapons([{ ...katana, deleted: true }])).toEqual([])
  expect(homebrewWeapons([{ ...katana, source: 'homebrew' }])).toEqual([])
})

it('does not seed a broad-bladed Spear or modify official Spear statistics', () => {
  const spear: ContentEntry = { ...HAFT_STRIKER_WEAPON, id: 'aon:pf2e:weapon-365', name: 'Spear',
    traits: ['Thrown'], data: { weapon_type: 'Melee', damage: '1d6 P', hands: 1, thrown_range: 20 } }
  const before = JSON.stringify(spear)
  expect(homebrewWeapons([spear])).toEqual([])
  expect(JSON.stringify(spear)).toBe(before)
  expect(homebrewWeapons([{ ...spear, deleted: true }])).toEqual([])
})

it('removes Agile only while a Barbarian rages with the house rule enabled', () => {
  const previous = getSettings().barbarianIgnoreAgile
  const c = { ...base, className: 'Barbarian', raging: true }
  const fist = { id: FIST.id, name: FIST.name, potency: 0, striking: 0, runes: [] }
  try {
    updateSettings({ barbarianIgnoreAgile: true })
    expect(weaponAttack(c, [], fist).traits).not.toContain('Agile')
    expect(weaponAttack(c, [], fist).entry?.traits).not.toContain('Agile')
    expect(weaponAttack(c, [], fist).traits).toContain('Finesse')
    expect(weaponAttack({ ...c, raging: false }, [], fist).traits).toContain('Agile')
    expect(weaponAttack({ ...c, className: 'Ranger' }, [], fist).traits).toContain('Agile')
    updateSettings({ barbarianIgnoreAgile: false })
    expect(weaponAttack(c, [], fist).traits).toContain('Agile')
    expect(FIST.traits).toContain('Agile')
  } finally { updateSettings({ barbarianIgnoreAgile: previous }) }
})

it('adds full Strength to Oversized Throw and scales its dice with specialization', () => {
  const c = { ...base, className: 'Barbarian', abilities: { ...base.abilities, str: 20 } }
  const thrown = { id: OVERSIZED_THROW.id, name: OVERSIZED_THROW.name, potency: 0, striking: 0, runes: [] }
  expect(weaponAttack({ ...c, level: 4 }, [], thrown).damage).toBe('1d10+5 bludgeoning')
  expect(weaponAttack({ ...c, level: 7 }, [], thrown).damage).toBe('2d10+5 bludgeoning')
  expect(weaponAttack({ ...c, level: 15 }, [], thrown).damage).toBe('3d10+5 bludgeoning')
})

it('copies Flyssa mechanics into a separate homebrew Seax without changing the official weapon', () => {
  const flyssa: ContentEntry = {
    ...HAFT_STRIKER_WEAPON, id: 'aon:pf2e:weapon-285', name: 'Flyssa', level: 0,
    traits: ['Agile', 'Finesse', 'Versatile'],
    data: { weapon_category: 'Martial', weapon_group: 'Knife', weapon_type: 'Melee', damage: '1d6 S',
      damage_type: 'Piercing, Slashing', hands: '1', bulk: 0.1, price: 100, rarity: 'common',
      url: 'https://2e.aonprd.com/Weapons.aspx?ID=285' },
  }
  const original = JSON.stringify(flyssa)
  const [seax] = homebrewWeapons([flyssa])
  expect(seax.description).not.toMatch(/flyssa|copy|using .*statistics/i)
  expect(seax.description).toContain('broad-backed blade')
  expect(seax).toMatchObject({ id: 'homebrew:seax', name: 'Seax', source: 'homebrew', traits: flyssa.traits, data: flyssa.data })
  expect(weaponAttack(base, [seax], { id: 'seax', name: 'Seax', potency: 0, striking: 0, runes: [] }))
    .toMatchObject({ damage: '2d6+1 S', ability: 'dex', traits: ['Agile', 'Finesse', 'Versatile P'] })
  expect(JSON.stringify(flyssa)).toBe(original)
  expect(homebrewWeapons([{ ...flyssa, deleted: true }])).toEqual([])
})

it('uses simple proficiency and finesse for the haft while retaining Strength damage', () => {
  const attack = weaponAttack(base, [HAFT_STRIKER_WEAPON, {
    ...HAFT_STRIKER_WEAPON, id: 'ranger', kind: 'class', name: 'Ranger',
    data: { attack_proficiency: 'Trained in simple weapons' },
  }], { id: 'haft', name: 'Haft Striker Stance', potency: 0, striking: 0, runes: [] })
  expect(weaponCategory(HAFT_STRIKER_WEAPON)).toBe('Simple')
  expect(attack).toMatchObject({ ability: 'dex', attack: 16, damage: '1d4+1 bludgeoning', traits: ['Agile', 'Finesse'] })
})

it('grants Haft Striker Stance from its feat without duplicating configured weapons', () => {
  const polearm: ContentEntry = { ...HAFT_STRIKER_WEAPON, id: 'glaive', name: 'Glaive', data: { hands: 2, weapon_group: 'Polearm', damage: '1d8 slashing' } }
  const main = { id: 'main', name: polearm.name, potency: 2, striking: 1, runes: ['Flaming'] }
  const c = { ...base, activeStance: HAFT_STRIKER_WEAPON.name, weapons: [main], feats: [{ name: 'Haft Striker Stance', type: 'Class Feat', level: 4 }] }
  const entries: ContentEntry[] = [polearm, { ...HAFT_STRIKER_WEAPON, id: 'haft-feat', kind: 'feat', level: 4, traits: ['Stance'] }]
  const weapons = ownedWeapons(c, entries)
  expect(weapons.filter((weapon) => weapon.name === HAFT_STRIKER_WEAPON.name)).toHaveLength(1)
  expect(ownedWeapons({ ...c, weapons }, entries).filter((weapon) => weapon.name === HAFT_STRIKER_WEAPON.name)).toHaveLength(1)
  expect(ownedWeapons({ ...c, weapons, feats: [] }, entries).map((weapon) => weapon.name)).toEqual(['Glaive', 'Fist'])
  const configured = { id: 'manual-haft', name: HAFT_STRIKER_WEAPON.name, potency: 2, striking: 1, runes: ['Flaming'] }
  expect(ownedWeapons({ ...c, weapons: [main, configured] }, entries).find((weapon) => weapon.name === configured.name)).toBe(configured)
})

it('derives and locks one gauntlet while eligible armor is worn, preserving independent weapon runes', () => {
  const plate = { id: 'plate', name: 'Full Plate', potency: 0, resilient: 0, runes: [], worn: true }
  const c: Character = { ...base, armors: [plate], handwraps: { potency: 3, striking: 3, runes: ['Flaming'] } }
  const gauntlet = ownedWeapons(c, []).find((weapon) => weapon.name === 'Gauntlet')!
  expect(isLockedWeapon(c, gauntlet.name)).toBe(true)
  expect(weaponCategory(GAUNTLET)).toBe('Simple')
  expect(weaponAttack(c, [], gauntlet)).toMatchObject({
    ability: 'dex', item: 0, damage: '1d4+1 bludgeoning', traits: ['Agile', 'Finesse', 'Free-Hand', 'Grapple', 'Shove'],
  })
  const configured = { ...gauntlet, potency: 2, striking: 1, runes: ['Flaming'] }
  const saved = { ...c, weapons: [configured] }
  expect(ownedWeapons(saved, []).filter((weapon) => weapon.name === 'Gauntlet')).toEqual([configured])
  const unworn = { ...saved, armors: [{ ...plate, worn: false }] }
  expect(ownedWeapons(unworn, []).map((weapon) => weapon.name)).not.toContain('Gauntlet')
  expect(isLockedWeapon(unworn, 'Gauntlet')).toBe(false)
  expect(ownedWeapons({ ...unworn, armors: [plate] }, []).find((weapon) => weapon.name === 'Gauntlet')).toEqual(configured)
  for (const name of ['Full Plate', 'Half Plate', 'Hellknight Plate', 'Splint Mail']) {
    const wearer = { ...base, armors: [{ ...plate, name }] }
    expect(ownedWeapons(wearer, []).map((weapon) => weapon.name)).toContain('Gauntlet')
    expect(isLockedWeapon(wearer, 'Gauntlet')).toBe(true)
  }
  expect(ownedWeapons({ ...base, armors: [{ ...plate, name: 'Chain Mail' }] }, []).map((weapon) => weapon.name)).not.toContain('Gauntlet')
  const manual = { ...configured, id: 'purchased-gauntlet' }
  expect(ownedWeapons({ ...c, weapons: [manual] }, []).filter((weapon) => weapon.name === 'Gauntlet')).toEqual([manual])
  expect(ownedWeapons({ ...base, weapons: [manual] }, [])).toContain(manual)
  const imported = { ...base, equipment: [{ name: 'Full Plate', qty: 1 }] }
  const entry: ContentEntry = { ...GAUNTLET, id: 'full-plate', kind: 'armor', name: 'Full Plate', data: { ac: 6, dex_cap: 0 } }
  expect(ownedWeapons(imported, [entry]).map((weapon) => weapon.name)).toContain('Gauntlet')
  expect(isLockedWeapon(imported, 'Gauntlet', [entry])).toBe(true)
})

it('inherits fist and unarmed attack traits for gauntlets', () => {
  const spiked: ContentEntry = { ...GAUNTLET, id: 'spiked', name: 'Spiked Gauntlet', data: { ...GAUNTLET.data, damage: '1d4 piercing' } }
  const bladed: ContentEntry = { ...GAUNTLET, id: 'bladed', name: 'Bladed Gauntlet', traits: ['Agile', 'Finesse', 'Free-Hand'] }
  const bow: ContentEntry = { ...GAUNTLET, id: 'bow', name: 'Gauntlet Bow', data: { ...GAUNTLET.data, weapon_type: 'Ranged' } }
  const unarmed: ContentEntry = { ...GAUNTLET, id: 'unarmed-fist', name: 'Test Fist',
    traits: ['Grapple', 'Trip', 'Unarmed'], data: { ...GAUNTLET.data, weapon_category: 'Unarmed' } }
  const entries = [spiked, bladed, bow, unarmed]
  const iron = { name: 'Iron Fists', type: 'Ancestry Feat', level: 1 }
  const owned = (name: string) => ({ id: name, name, potency: 0, striking: 0, runes: [] })
  const character = { ...base, feats: [iron], weapons: [owned(unarmed.name)] }
  for (const name of ['Gauntlet', 'Spiked Gauntlet']) {
    const attack = weaponAttack(character, entries, owned(name))
    expect(attack.traits).toEqual(expect.arrayContaining(['Finesse', 'Grapple', 'Trip', 'Shove']))
    expect(attack.traits).not.toContain('Nonlethal')
    expect(attack.traits).not.toContain('Unarmed')
    expect(attack.ability).toBe('dex')
    expect(weaponAttack({ ...character, feats: [] }, entries, owned(name)).traits).not.toContain('Shove')
    expect(weaponAttack({ ...character, level: 0 }, entries, owned(name)).traits).not.toContain('Shove')
  }
  expect(weaponAttack(character, entries, owned('Bladed Gauntlet')).traits)
    .toEqual(expect.arrayContaining(['Agile', 'Finesse', 'Free-Hand', 'Grapple', 'Trip', 'Shove']))
  expect(weaponAttack(character, entries, owned('Gauntlet Bow')).traits).not.toContain('Grapple')
  const nonlethal = { ...spiked, traits: [...spiked.traits, 'Nonlethal'] }
  expect(weaponAttack(character, [nonlethal, unarmed], owned(nonlethal.name)).traits).toContain('Nonlethal')
  expect(weaponAttack(character, entries, owned('Fist')).traits).toContain('Nonlethal')
  const armor = { id: 'plate', name: 'Full Plate', potency: 0, resilient: 0, runes: [], worn: true }
  const wearer = { ...character, armors: [armor] }
  const gauntlet = ownedWeapons(wearer, entries).find(weapon => weapon.name === 'Gauntlet')!
  expect(weaponAttack(wearer, entries, gauntlet).traits).toEqual(expect.arrayContaining(['Finesse', 'Grapple', 'Shove']))
  expect(GAUNTLET.traits).toEqual(['Agile', 'Free-Hand'])
  expect(spiked.traits).toEqual(['Agile', 'Free-Hand'])
})

it('gates gauntlet Finesse behind the Free-Hand rule without removing other or native traits', () => {
  const previous = getSettings().freeHandFinesse
  const bladed: ContentEntry = { ...GAUNTLET, id: 'bladed', name: 'Bladed Gauntlet', traits: ['Finesse', 'Free-Hand'] }
  const spiked: ContentEntry = { ...GAUNTLET, id: 'spiked', name: 'Spiked Gauntlet' }
  const owned = (name: string) => ({ id: name, name, potency: 0, striking: 0, runes: [] })
  try {
    updateSettings({ freeHandFinesse: false })
    expect(weaponAttack(base, [spiked], owned('Gauntlet')).traits).not.toContain('Finesse')
    expect(weaponAttack(base, [spiked], owned('Spiked Gauntlet')).traits).not.toContain('Nonlethal')
    expect(weaponAttack(base, [bladed], owned(bladed.name)).traits).toContain('Finesse')
    updateSettings({ freeHandFinesse: true })
    expect(weaponAttack(base, [spiked], owned('Spiked Gauntlet')).traits).toContain('Finesse')
  } finally { updateSettings({ freeHandFinesse: previous }) }
})

it('copies the specified Tekko-Kagi as Clawed Gauntlet without its Bastet flavor text', () => {
  const tekko: ContentEntry = {
    ...GAUNTLET, id: 'aon:pf2e:weapon-304', name: 'Tekko-Kagi',
    traits: ['Agile', 'Disarm', 'Finesse', 'Free-Hand', 'Monk', 'Parry', 'Uncommon'],
    description: 'Four curved blades resemble claws. Adherents of Bastet favor this weapon.',
    data: { weapon_category: 'Martial', weapon_group: 'Brawling', weapon_type: 'Melee', damage: '1d4 slashing', hands: '1', bulk: 0.1, price: 20, rarity: 'uncommon', url: 'https://2e.aonprd.com/Weapons.aspx?ID=304' },
  }
  const [clawed] = homebrewWeapons([{ ...tekko, id: 'aon:pf2e:weapon-101', name: 'Tekko-kagi', traits: ['Trip'] }, tekko])
  expect(clawed).toMatchObject({
    id: 'homebrew:clawed-gauntlet', name: 'Clawed Gauntlet', source: 'homebrew', updatedAt: 1,
    traits: tekko.traits.filter(trait => trait !== 'Uncommon'), data: { ...tekko.data, rarity: 'common' },
  })

  expect(clawed.description).not.toContain('Bastet')
  expect(weaponCategory(clawed)).toBe('Martial')
  const c: Character = {
    ...base, armors: [{ id: 'splint', name: 'Splint Mail', worn: true, gauntlet: 'Clawed Gauntlet', potency: 0, resilient: 0, runes: [] }],
    handwraps: { potency: 3, striking: 3, runes: ['Flaming'] },
    weapons: [{ id: GAUNTLET.id, name: 'Gauntlet', potency: 1, striking: 1, runes: ['Wounding'] }],
  }
  const attacks = ownedWeapons(c, [clawed])
  const provided = attacks.find((weapon) => weapon.id === GAUNTLET.id)!
  expect(provided).toMatchObject({ name: 'Clawed Gauntlet', potency: 1, striking: 1, runes: ['Wounding'] })
  expect(isLockedWeapon(c, 'Clawed Gauntlet', [clawed])).toBe(true)
  expect(isLockedWeapon(c, 'Gauntlet', [clawed])).toBe(false)
  expect(weaponAttack(c, [clawed], provided)).toMatchObject({ ability: 'dex', item: 0, damage: '1d4+1 slashing',
    traits: expect.arrayContaining(clawed.traits) })
  const regular: Character = { ...c, armors: c.armors!.map((armor) => ({ ...armor, gauntlet: 'Gauntlet' })) }
  const back = ownedWeapons(regular, [clawed]).find((weapon) => weapon.id === GAUNTLET.id)!
  expect(effectiveWeapon(regular, [clawed], back).runes).toEqual(['Grappling', 'Shoving', 'Flaming'])
  expect(c.weapons![0].runes).toEqual(['Wounding'])
  expect(homebrewWeapons([{ ...tekko, deleted: true }])).toEqual([])
  expect(homebrewWeapons([{ ...tekko, id: 'aon:pf2e:weapon-101' }])).toEqual([])
})

it('provides a martial rapid laser pistol with separate automatically improving grades', () => {
  const laser: ContentEntry = { ...FIST, id: 'laser', name: 'Laser Pistol', systems: ['sf2e'], source: 'official',
    kind: 'weapon', level: 0, traits: ['Tech'], data: {
      weapon_category: 'Simple', weapon_group: 'Laser', weapon_type: 'Ranged', damage: '1d6 F',
      hands: 1, range: 40, reload: 1, upgrade_slots: 1, weapon_ammunition: '10 charges', url: '/weapons/laser',
    } }
  const advanced = { ...laser, id: 'advanced-laser', name: 'Advanced Laser Pistol', level: 4,
    data: { ...laser.data, damage: '2d6 F', weapon_tracking: 1, upgrade_slots: 2 } }
  const homebrew = homebrewWeapons([laser, advanced])
  const rapid = homebrew.find(entry => entry.name === 'Rapid Laser Pistol')!
  const entries = [laser, advanced, ...homebrew]
  expect(rapid).toMatchObject({ source: 'homebrew', traits: ['Tech', 'Agile', 'Concealable'], data: {
    weapon_category: 'Martial', weapon_group: 'Laser', weapon_type: 'Ranged', damage: '1d6 F',
    hands: 1, range: 40, reload: 1, upgrade_slots: 1, weapon_ammunition: '6 charges',
  } })
  expect(rapid.description).toContain('expends 2 charges per shot')
  expect(gearPickerEntries(entries, 'weapon').map(entry => entry.name)).toEqual(['Laser Pistol', 'Rapid Laser Pistol'])
  const c: Character = { ...base, level: 4, systems: ['sf2e'], className: 'Witchwarper',
    feats: [{ name: 'Unconventional Weaponry', type: 'Ancestry Feat', level: 1, choice: rapid.name }] }
  expect(featChoiceOptions('Unconventional Weaponry', c, entries, '')).toContain(rapid.name)
  const attack = weaponAttack(c, entries, { id: 'owned', name: rapid.name, potency: 0, striking: 0, runes: [] })
  expect(attack).toMatchObject({ rank: 1, damage: '2d6 F', item: 1,
    entry: { name: 'Advanced Rapid Laser Pistol', data: { upgrade_slots: 2, weapon_ammunition: '6 charges' } } })
  expect(weaponAttack(c, entries, { id: 'other', name: laser.name, potency: 0, striking: 0, runes: [] }).entry?.name)
    .toBe('Advanced Laser Pistol')
})

it('provides the Plasma Array homebrew weapon with its specified ranged stats', () => {
  expect(PLASMA_ARRAY).toMatchObject({
    id: 'homebrew:plasma-array', source: 'homebrew', kind: 'weapon', systems: ['sf2e'],
    name: 'Plasma Array', traits: ['Automatic', 'Tech'],
    data: { weapon_category: 'Martial', weapon_group: 'Plasma', weapon_type: 'Ranged', damage: '1d8 F',
      bulk: 2, hands: 2, range: 30, reload: 1, upgrade_slots: 5, weapon_ammunition: '10 charges', price: 60 },
  })
  expect(PLASMA_ARRAY.description).toContain('Expend 1')
  expect(gearPickerEntries([PLASMA_ARRAY], 'weapon')).toEqual([PLASMA_ARRAY])
})

it('provides a scaling laser Focus Rifle in the Starfinder Sniper group', () => {
  const laser: ContentEntry = { ...FIST, id: 'laser-rifle', name: 'Laser Rifle', systems: ['sf2e'], source: 'official',
    kind: 'weapon', level: 0, traits: ['Tech'], data: {
      weapon_category: 'Simple', weapon_group: 'Laser', weapon_type: 'Ranged', damage: '1d8 F',
      hands: 2, range: 100, reload: 1, upgrade_slots: 1, weapon_ammunition: '10 charges',
    } }
  const advanced = { ...laser, id: 'advanced-laser-rifle', name: 'Advanced Laser Rifle', level: 4,
    data: { ...laser.data, damage: '2d8 F', weapon_tracking: 1, upgrade_slots: 2 } }
  const homebrew = homebrewWeapons([laser, advanced])
  const focusRifle = homebrew.find(entry => entry.name === 'Focus Rifle')!
  const entries = [laser, advanced, ...homebrew]
  expect(focusRifle).toMatchObject({ source: 'homebrew', traits: ['Tech', 'Unwieldy', 'Volley 30 ft.'], data: {
    weapon_category: 'Martial', weapon_group: 'Sniper', weapon_type: 'Ranged', damage: '1d8 F',
    hands: 2, range: 120, range_increment: 120, reload: 1, upgrade_slots: 1,
    weapon_ammunition: '10 charges', weapon_grade_family: 'homebrew:laser-focus-rifle',
  } })
  expect(gearPickerEntries(entries, 'weapon').map(entry => entry.name)).toContain('Focus Rifle')
  const weapon = { id: 'owned-focus-rifle', name: focusRifle.name, potency: 0, striking: 0, runes: [] }
  const c: Character = { ...base, level: 4, systems: ['sf2e'], weapons: [weapon] }
  expect(weaponAttack(c, entries, weapon)).toMatchObject({
    damage: '2d8 F', entry: { name: 'Advanced Focus Rifle', data: { weapon_group: 'Sniper', range: 120 } },
  })
  expect(weaponAttack({ ...c, className: 'Operative', subclass: 'Sniper' }, entries, weapon).traits)
    .not.toEqual(expect.arrayContaining(['Unwieldy', 'Volley 30 ft.']))
})

it('provides grade-scaled Liminal Focus Rifles from Liminal Laser Rifles', () => {
  const laser: ContentEntry = { ...FIST, id: 'advanced-liminal-rifle', name: 'Advanced Laser Rifle', systems: ['sf2e'],
    source: 'official', kind: 'weapon', level: 4, traits: ['Tech'], data: {
      weapon_category: 'Simple', weapon_group: 'Laser', weapon_type: 'Ranged', damage: '2d8 F',
      hands: 2, range: 100, reload: 1, upgrade_slots: 2, weapon_ammunition: '10 charges', price: 1000,
    } }
  const liminal = sfSpecificWeapons([laser]).find(entry => entry.name === 'Liminal Laser Rifle')!
  const focus = homebrewWeapons([liminal]).find(entry => entry.name === 'Liminal Focus Rifle')!
  expect(focus).toMatchObject({ source: 'homebrew', level: 4, traits: ['Tech', 'Magical', 'Unwieldy', 'Volley 30 ft.'], data: {
    weapon_category: 'Martial', weapon_group: 'Sniper', range: 120, range_increment: 120,
    upgrade_slots: 2, weapon_grade_family: 'homebrew:liminal-focus-rifle',
  } })
  expect(focus.description).toContain('Liminal Lock')
})

it('provides a SLARP rapid pistol with its abilities and scaling weapon proficiency', () => {
  const laser: ContentEntry = { ...FIST, id: 'laser', name: 'Laser Pistol', systems: ['sf2e'], source: 'official',
    kind: 'weapon', level: 0, traits: ['Tech'], data: {
      weapon_category: 'Simple', weapon_group: 'Laser', weapon_type: 'Ranged', damage: '1d6 F',
      hands: 1, range: 40, reload: 1, upgrade_slots: 1, weapon_ammunition: '10 charges', price: 30,
    } }
  const advanced = { ...laser, id: 'advanced', name: 'Advanced Laser Pistol', level: 4,
    data: { ...laser.data, damage: '2d6 F', weapon_tracking: 1, upgrade_slots: 2, price: 1030 } }
  const superior = { ...advanced, id: 'superior', name: 'Superior Laser Pistol', level: 10,
    data: { ...advanced.data, weapon_tracking: 2, price: 10030 } }
  const slarp: ContentEntry = { ...laser, id: 'slarp', kind: 'item', name: 'Slarp', level: 4,
    data: { price: 1100 } }
  const homebrew = homebrewWeapons([laser, advanced, superior, slarp])
  const weapon = { id: 'owned', name: 'SLARP Rapid Laser Pistol', potency: 0, striking: 0, runes: [] }
  const entry = homebrew.find(item => item.name === weapon.name)!
  expect(entry).toMatchObject({ level: 4, source: 'homebrew', traits: expect.arrayContaining([
    'Tech', 'Agile', 'Concealable', 'Professional (Geology Lore or Physical Science Lore)', 'Razing',
  ]), data: { damage: '2d6 F', weapon_tracking: 1, weapon_ammunition: '6 charges', price: 1100,
    item_subcategory: 'Specific Weapons', upgrade_slots: 4 } })
  expect(entry.description).toContain('Once per day')
  expect(entry.description).toContain('free action')
  const c: Character = { ...base, level: 11, systems: ['sf2e'], className: 'Witchwarper',
    lores: [{ name: 'Geology Lore', rank: 2 }], weapons: [weapon] }
  const attack = weaponAttack(c, homebrew, weapon)
  expect(attack).toMatchObject({ rank: 2, item: 2, entry: { name: 'Superior SLARP Rapid Laser Pistol' } })
  const physicalScience = weaponAttack({ ...c, lores: [{ name: 'Physical Science Lore', rank: 1 }] }, homebrew, weapon).entry!
  expect(physicalScience.traits).toContain('Professional (Physical Science Lore)')
  expect(physicalScience.traits).not.toContain('Professional (Geology Lore or Physical Science Lore)')
  expect(physicalScience.description).toContain('using Physical Science Lore')
  expect(physicalScience.description).not.toContain('Geology Lore')
  const geology = weaponAttack({ ...c, lores: [{ name: 'Geology Lore', rank: 1 }] }, homebrew, weapon).entry!
  expect(geology.traits).toContain('Professional (Geology Lore)')
  expect(geology.traits).not.toContain('Physical Science Lore')
  const neitherLore = weaponAttack({ ...c, lores: [] }, homebrew, weapon).entry!
  expect(neitherLore.traits.some(trait => trait.startsWith('Professional ('))).toBe(false)
  expect(neitherLore.description).not.toMatch(/(?:Geology|Physical Science) Lore/)
  expect(weaponAttack({ ...c, lores: [] }, homebrew, weapon).rank).toBe(0)
  expect(weaponAttack({ ...c, level: 4 }, homebrew, weapon)).toMatchObject({ rank: 1, item: 1 })
  const familiar: Character = { ...c, lores: [], feats: [
    { name: 'Unconventional Weaponry', type: 'Ancestry Feat', level: 1, choice: 'Rapid Laser Pistol' },
  ] }
  const options = featChoiceOptions('Unconventional Weaponry', familiar, homebrew, '')!
  expect(options).toContain('Rapid Laser Pistol')
  expect(options).not.toContain('SLARP Rapid Laser Pistol')
  expect(weaponAttack(familiar, homebrew, weapon).rank).toBe(2)
  expect(weaponAttack({ ...familiar, feats: [{ ...familiar.feats[0], choice: weapon.name }] }, homebrew, weapon).rank).toBe(2)
  expect(gearPickerEntries(homebrew, 'weapon').map(item => item.name))
    .toContain('SLARP Rapid Laser Pistol')
})

it('provides a default fist until a different unarmed attack is available', () => {
  expect(ownedWeapons(base, []).map((weapon) => weapon.name)).toEqual(['Fist'])
  const c = { ...base, feats: [{ name: 'Tusks', type: 'Ancestry Feat', level: 1 }] }
  const weapons = ownedWeapons(c, [])
  expect(weapons.map((weapon) => weapon.name)).toEqual(['Tusks'])
  expect(weaponAttack(c, [], weapons[0])).toMatchObject({ attack: 18, damage: '2d6+1 piercing', traits: ['Finesse', 'Grapple', 'Unarmed'] })
  expect(ownedWeapons({ ...c, weapons, feats: [] }, []).map((weapon) => weapon.name)).toEqual(['Fist'])
})

it('uses Tusks instead of the legacy Tusks-granted Jaws while preserving unrelated jaws', () => {
  const entries = mapAonHits([{ _id: 'feat-963', _source: { name: 'Tusks', category: 'feat', level: 1,
    markdown: 'You gain a jaws unarmed attack that deals 1d6 piercing damage.' } }], 'pf2e')
  const legacyJaws = entries.find(entry => entry.kind === 'weapon' && entry.name === 'Jaws')!
  expect(legacyJaws).toBeDefined()
  const otherJaws: ContentEntry = { ...legacyJaws, id: 'other-jaws', data: { ...legacyJaws.data, granted_by_feat: 'Bite' } }
  const c: Character = { ...base, ancestry: 'Orc', feats: [{ name: 'Tusks', type: 'Ancestry Feat', level: 1 }] }
  const saved = { id: legacyJaws.id, name: legacyJaws.name, potency: 0, striking: 0, runes: [] }
  expect(ownedWeapons(c, [legacyJaws]).map(weapon => weapon.name)).toEqual(['Orc Knuckle Dagger', 'Tusks'])
  expect(ownedWeapons({ ...c, weapons: [saved] }, [legacyJaws]).map(weapon => weapon.name)).toEqual(['Orc Knuckle Dagger', 'Tusks'])
  expect(ownedWeapons({ ...c, feats: [...c.feats, { name: 'Bite', type: 'Ancestry Feat', level: 1 }] },
    [legacyJaws, otherJaws]).map(weapon => weapon.name)).toEqual(['Jaws', 'Orc Knuckle Dagger', 'Tusks'])
})

it.each(['Gauntlet', 'Spiked Gauntlet', 'Bladed Gauntlet', 'Clawed Gauntlet', 'Custom Gauntlets'])('hides covered fists for %s without hiding other natural attacks or losing saved fist configuration', (name) => {
  const fist = { id: FIST.id, name: FIST.name, potency: 2, striking: 1, runes: ['Flaming'] }
  const gauntlet = { id: 'purchased', name, potency: 0, striking: 0, runes: [] }
  const c: Character = { ...base, weapons: [fist, gauntlet] }
  expect(ownedWeapons(c, []).map((weapon) => weapon.name)).toEqual([name])
  expect(ownedWeapons({ ...c, weapons: [fist] }, [])).toEqual([fist])
  const natural: Character = {
    ...c, feats: ['Iron Fists', 'Tusks'].map((name) => ({ name, type: 'Ancestry Feat', level: 1 })),
    weapons: [...c.weapons!, { ...fist, id: IRON_FIST.id, name: IRON_FIST.name }],
  }
  expect(ownedWeapons(natural, []).map((weapon) => weapon.name)).toEqual([name, 'Tusks'])
  expect(ownedWeapons({ ...natural, weapons: natural.weapons!.filter((weapon) => weapon.id !== gauntlet.id) }, []).map((weapon) => weapon.name))
    .toEqual(['Iron Fist', 'Tusks'])
  expect(c.weapons?.[0]).toEqual(fist)
})

it.each(['Battleglove', 'Commercial Battleglove', 'Tactical Battleglove', 'Advanced Battleglove',
  'Superior Battleglove', 'Elite Battleglove', 'Ultimate Battleglove', 'Paragon Battleglove',
  'Magnet-Directed Battleglove'])('hides ordinary Fist with %s but keeps special fists', name => {
  const fist = { id: FIST.id, name: FIST.name, potency: 2, striking: 1, runes: ['Flaming'] }
  const glove = { id: 'glove', name, potency: 0, striking: 0, runes: [] }
  const c: Character = { ...base, level: 10, systems: ['pf2e', 'sf2e'], weapons: [fist, glove],
    feats: [{ name: 'Spark Fist', type: 'Ancestry Feat', level: 5 }, { name: 'Iron Fists', type: 'Ancestry Feat', level: 1 }] }
  expect(ownedWeapons(c, []).map(weapon => weapon.name)).toEqual([name, 'Iron Fist', 'Spark Fist'])
  expect(ownedWeapons({ ...c, weapons: [fist], feats: [] }, [])).toEqual([fist])
  expect(c.weapons?.[0]).toEqual(fist)
})

it('does not hide Fist for unrelated glove weapons', () => {
  const glove = { id: 'glove', name: 'Battleglove Launcher', potency: 0, striking: 0, runes: [] }
  expect(ownedWeapons({ ...base, weapons: [glove] }, []).map(weapon => weapon.name)).toEqual(['Battleglove Launcher', 'Fist'])
  const other = { ...glove, name: 'Glove' }
  expect(ownedWeapons({ ...base, weapons: [other] }, []).map(weapon => weapon.name)).toEqual(['Glove', 'Fist'])
})

it('adds Iron Fist only with Iron Fists and retains other unarmed attacks', () => {
  const c = { ...base, feats: ['Iron Fists', 'Tusks'].map((name) => ({ name, type: 'Ancestry Feat', level: 1 })) }
  const weapons = ownedWeapons(c, [])
  expect(weapons.map((weapon) => weapon.name)).toEqual(['Iron Fist', 'Tusks'])
  expect(weaponAttack(c, [], weapons[0])).toMatchObject({
    damage: '2d4+1 bludgeoning', traits: ['Agile', 'Finesse', 'Grapple', 'Shove', 'Unarmed'],
  })
  const configured = weapons.map((weapon) => ({ ...weapon, striking: 1 }))
  expect(ownedWeapons({ ...c, weapons: configured }, [])).toEqual(configured)
})

it('hides an existing Fist when another configured unarmed attack is present', () => {
  const jaws = { ...ORC_TUSKS, id: 'jaws', name: 'Jaws' }
  const c = { ...base, weapons: [FIST, jaws].map((entry) => ({ id: entry.id, name: entry.name, potency: 0, striking: 0, runes: [] })) }
  expect(ownedWeapons(c, [jaws]).map((weapon) => weapon.name)).toEqual(['Jaws'])
  expect(ownedWeapons({ ...c, weapons: c.weapons.filter((weapon) => weapon.name !== jaws.name) }, []).map((weapon) => weapon.name)).toEqual(['Fist'])
  expect(ownedWeapons({ ...base, weapons: [{ id: IRON_FIST.id, name: IRON_FIST.name, potency: 0, striking: 0, runes: [] }] }, []).map((weapon) => weapon.name)).toEqual(['Fist'])
})

it('derives Animal Feature attacks only while the known spell is active, including after reload', () => {
  const c: Character = {
    ...base, activeSpells: ['Animal Feature'],
    feats: [{ name: 'Advanced Warden', type: 'Class Feat', level: 4, choice: 'Animal Feature' }],
  }
  expect(ownedWeapons({ ...c, activeSpells: [] }, []).map((weapon) => weapon.name)).toEqual(['Fist'])
  const active = ownedWeapons(c, [])
  expect(active.map((weapon) => weapon.name)).toEqual([ANIMAL_FEATURE_CLAWS.name])
  expect(weaponAttack(c, [], active[0])).toMatchObject({
    attack: 18, ability: 'dex', damage: '2d6+1 slashing', traits: ['Agile', 'Finesse', 'Grapple', 'Unarmed'],
  })
  const jaws = ownedWeapons({ ...c, animalFeature: 'Jaws' }, [])
  expect(jaws.map((weapon) => weapon.name)).toEqual([ANIMAL_FEATURE_JAWS.name])
  expect(weaponAttack(c, [], jaws[0])).toMatchObject({
    attack: 15, ability: 'str', damage: '2d8+1 piercing', traits: ['Grapple', 'Unarmed'],
  })
  const reloaded: Character = JSON.parse(JSON.stringify({ ...c, weapons: active }))
  expect(ownedWeapons(reloaded, [])).toEqual(active)
  expect(ownedWeapons({ ...reloaded, activeSpells: [] }, []).map((weapon) => weapon.name)).toEqual(['Fist'])
  expect(ownedWeapons({ ...reloaded, feats: [] }, []).map((weapon) => weapon.name)).toEqual(['Fist'])
  expect(ownedWeapons({ ...base, activeSpells: ['Animal Feature'], spells: [
    { name: 'Animal Feature', rank: 2, cantrip: false },
  ] }, []).map((weapon) => weapon.name)).toEqual([ANIMAL_FEATURE_CLAWS.name])
})

it('shares handwrap fundamentals and compatible property runes with current and future unarmed attacks only', () => {
  const c: Character = { ...base, handwraps: { potency: 2, striking: 1, runes: ['Impactful (Greater)', 'Wounding'] } }
  const fist = ownedWeapons(c, [])[0]
  expect(weaponAttack(c, [], fist)).toMatchObject({ attack: 18, item: 2, damage: '2d4+1 bludgeoning' })
  expect(effectiveWeapon(c, [], fist).runes).toEqual(['Grappling', 'Impactful (Greater)'])
  const buffed: Character = {
    ...c, activeSpells: ['Animal Feature'],
    feats: [...['Iron Fists', 'Tusks'].map((name) => ({ name, type: 'Ancestry Feat', level: 1 })),
      { name: 'Advanced Warden', type: 'Class Feat', level: 4, choice: 'Animal Feature' }],
  }
  for (const weapon of ownedWeapons(buffed, [])) {
    expect(weaponAttack(buffed, [], weapon).item).toBe(2)
    expect(weaponAttack(buffed, [], weapon).damage).toMatch(/^2d[468]\+1 /)
    expect(effectiveWeapon(buffed, [], weapon).runes).toEqual(
      /piercing|slashing/i.test(weaponAttack(buffed, [], weapon).damage)
        ? ['Grappling', 'Impactful (Greater)', 'Wounding'] : ['Grappling', 'Impactful (Greater)'])
    expect(weapon).toMatchObject({ potency: 0, striking: 0, runes: [] })
  }
  const haft = { id: 'haft', name: HAFT_STRIKER_WEAPON.name, potency: 1, striking: 0, runes: [] }
  expect(effectiveWeapon(c, [], haft)).toBe(haft)
  expect(weaponAttack(c, [], haft)).toMatchObject({ item: 1, damage: '1d4+1 bludgeoning' })
  expect(weaponAttack({ ...c, handwraps: undefined }, [], fist)).toMatchObject({ item: 2, damage: '2d4+1 bludgeoning' })
})

it('offers handwrap runes for compatible unarmed attacks without requiring the buff to be active', () => {
  const options = handwrapRuneOptions({ ...base, handwraps: { potency: 3, striking: 0, runes: [] } }, []).map((rune) => rune.name)
  expect(options).toContain('Wounding')
  expect(options).not.toContain('Shifting')
  expect(options).not.toContain('Returning')
  expect(options.some(name => name.includes('Impactful'))).toBe(false)
})

it('does not offer Hooked on a Clawed Gauntlet', () => {
  const hooked = { id: 'hooked', systems: ['pf2e'], kind: 'item', source: 'official', name: 'Hooked', level: 5, traits: [],
    description: '', data: { item_subcategory: 'Weapon Property Runes', usage: 'etched onto a melee weapon' }, effects: [], updatedAt: 1 } as ContentEntry
  const weapon = { id: 'claw', name: 'Clawed Gauntlet', potency: 0, striking: 0, runes: [] }
  const claw = { ...hooked, id: 'claw-entry', kind: 'weapon', name: 'Clawed Gauntlet', data: { weapon_category: 'Martial', weapon_type: 'Melee', damage: '1d4 slashing' } } as ContentEntry
  expect(eligibleWeaponRunes([hooked, claw], weapon).map(rune => rune.name)).not.toContain('Hooked')
  expect(eligibleWeaponRunes([hooked, { ...claw, name: 'Sword' }], { ...weapon, name: 'Sword' }).map(rune => rune.name)).toContain('Hooked')
})

it('ignores directly configured unarmed runes without changing saved data or gauntlet fundamentals', () => {
  const unarmed = { id: FIST.id, name: FIST.name, potency: 3, striking: 3, runes: ['Flaming'] }
  expect(effectiveWeapon(base, [], unarmed)).toMatchObject({ potency: 2, striking: 1, runes: ['Grappling'] })
  expect(weaponAttack(base, [], unarmed)).toMatchObject({ item: 2, damage: '2d4+1 bludgeoning' })
  expect(unarmed).toMatchObject({ potency: 3, striking: 3, runes: ['Flaming'] })
  const c: Character = { ...base, handwraps: { potency: 1, striking: 1, runes: ['Impactful'] } }
  expect(effectiveWeapon(c, [], unarmed)).toMatchObject({ potency: 2, striking: 1, runes: ['Grappling', 'Impactful'] })
  expect(effectiveWeapon(c, [], { ...unarmed, name: 'Gauntlet' })).toMatchObject({
    potency: 3, striking: 3, runes: ['Flaming', 'Grappling', 'Impactful'],
  })
  expect(effectiveWeapon({ ...c, handwraps: undefined }, [], unarmed)).toMatchObject({ potency: 2, striking: 1, runes: ['Grappling'] })
})

it('derives hardlight tracking and damage dice from its automatically upgraded grade, not attack runes', () => {
  const c: Character = {
    ...base, handwraps: { kind: 'hardlight', grade: 'Advanced', potency: 0, striking: 0, runes: ['Wounding'] },
    activeSpells: ['Animal Feature'],
    feats: [{ name: 'Advanced Warden', type: 'Class Feat', level: 4, choice: 'Animal Feature' }],
  }
  const attack = ownedWeapons(c, []).find((weapon) => weapon.name === ANIMAL_FEATURE_CLAWS.name)!
  expect(weaponAttack(c, [], attack)).toMatchObject({ item: 2, damage: '2d6+1 slashing' })
  expect(effectiveWeapon(c, [], attack).runes).toEqual([])
  expect(weaponAttack({ ...c, handwraps: { ...c.handwraps!, grade: 'Paragon' } }, [], attack))
    .toMatchObject({ item: 3, damage: '4d6+1 slashing' })
})

it('filters runes using AoN weapon, damage, trait, and named-weapon requirements', () => {
  const rune = (name: string, usage: string): ContentEntry => ({
    ...HAFT_STRIKER_WEAPON, id: name, kind: 'item', name,
    data: { item_subcategory: 'Weapon Property Runes', usage },
  })
  const runes = [
    rune('Wounding', 'etched onto a piercing or slashing melee weapon'),
    rune('Returning', 'etched onto a thrown weapon'),
    rune('Deflecting', 'etched onto a weapon with the parry trait'),
    rune('Flurrying', 'etched onto a melee weapon with the monk trait'),
    rune('Crushing', 'etched onto a bludgeoning weapon'),
    rune('Bloodbane', 'etched onto a clan dagger'),
    rune('Flaming', 'etched onto a weapon'),
    rune('Greater Flaming', 'etched onto a weapon'),
    rune('Holy', "etched onto a weapon that isn't unholy"),
    rune('Unholy', "etched into a weapon that isn't holy"),
  ]
  const available = (entry: ContentEntry, selected: string[] = []) => eligibleWeaponRunes([entry, ...runes], {
    id: 'w', name: entry.name, potency: 3, striking: 0, runes: selected,
  }).map((r) => r.name)
  const bow = { ...HAFT_STRIKER_WEAPON, name: 'Bow', traits: [], data: { weapon_type: 'Ranged', range: 60, damage: '1d6 piercing' } }
  expect(available(bow)).not.toContain('Wounding')
  expect(available(bow)).not.toContain('Returning')
  expect(available(bow)).toContain('Flaming')
  expect(available(bow, ['Flaming'])).not.toContain('Flaming (Greater)')
  const sword = { ...bow, name: 'Sword', data: { weapon_type: 'Melee', damage: '1d8 slashing' } }
  expect(available(sword)).toContain('Wounding')
  expect(available(sword)).not.toContain('Crushing')
  expect(available(sword)).not.toContain('Bloodbane')
  const club = { ...sword, name: 'Club', traits: ['Thrown 20 feet', 'Parry', 'Monk'], data: { weapon_type: 'Melee', damage: '1d6 bludgeoning' } }
  expect(available(club)).toEqual(expect.arrayContaining(['Crushing', 'Returning', 'Deflecting', 'Flurrying']))
  expect(available(club)).not.toContain('Wounding')
  expect(available({ ...sword, name: 'Clan Dagger' })).toContain('Bloodbane')
  expect(available(sword, ['Unholy'])).not.toContain('Holy')
  expect(available(sword, ['Holy'])).not.toContain('Unholy')
  expect(eligibleWeaponRunes([bow], { id: 'w', name: bow.name, potency: 1, striking: 0, runes: [] }).map((r) => r.name)).not.toContain('Wounding')
})

it('preserves normalized rune usage, source precedence, and content updates in indexed lookups', () => {
  const sword = { ...HAFT_STRIKER_WEAPON, name: 'Sword', data: { weapon_type: 'Melee', damage: '1d8 slashing' } }
  const rune: ContentEntry = {
    ...HAFT_STRIKER_WEAPON, id: 'greater-flaming', kind: 'item', name: 'Greater Flaming',
    data: { item_subcategory: 'Weapon Property Runes', usage: 'etched onto a ranged weapon' },
  }
  const otherItem = { ...rune, id: 'other', data: { item_subcategory: 'Other Items', usage: 'etched onto a weapon' } }
  const duplicate = { ...rune, id: 'duplicate', name: 'Flaming (Greater)', data: { ...rune.data, usage: 'etched onto a weapon' } }
  const catalog = [sword, otherItem, rune, duplicate]
  const owned = { id: 'sword', name: sword.name, potency: 3, striking: 0, runes: [] }
  expect(eligibleWeaponRunes(catalog, owned).map(option => option.name)).not.toContain('Flaming (Greater)')
  const updated = catalog.map(entry => entry.id === rune.id ? { ...entry, data: { ...entry.data, usage: 'etched onto a weapon' } } : entry)
  expect(eligibleWeaponRunes(updated, owned).map(option => option.name)).toContain('Flaming (Greater)')
  const decaying = { ...rune, id: 'decaying', name: 'Decaying', data: { ...rune.data, usage: 'etched onto a weapon' } }
  const disrupting = { ...rune, id: 'disrupting', name: 'Greater Disrupting',
    data: { ...rune.data, usage: 'etched onto a weapon without a decaying rune' } }
  expect(eligibleWeaponRunes([sword, decaying, disrupting], { ...owned, runes: ['Disrupting (Greater)'] })
    .map(option => option.name)).not.toContain('Decaying')
})

it('rechecks rune dependencies and conflicts when installed runes change on the same weapon', () => {
  const sword = { ...HAFT_STRIKER_WEAPON, name: 'Sword', traits: [], data: { weapon_type: 'Melee', damage: '1d8 slashing' } }
  const decaying: ContentEntry = { ...sword, id: 'decaying', kind: 'item', name: 'Decaying',
    data: { item_subcategory: 'Weapon Property Runes', usage: 'etched onto a weapon without a disrupting rune' } }
  const disrupting = { ...decaying, id: 'disrupting', name: 'Greater Disrupting',
    data: { ...decaying.data, usage: 'etched onto a weapon without a decaying rune' } }
  const entries = [sword, decaying, disrupting]
  const owned: OwnedWeapon = { id: 'sword', name: sword.name, potency: 3, striking: 0, runes: [] }
  expect(weaponRuneApplies(entries, owned, 'Returning')).toBe(false)
  owned.runes.push('Throwing')
  expect(weaponRuneApplies(entries, owned, 'Returning')).toBe(true)
  owned.runes.splice(0, 1, 'Holy')
  expect(weaponRuneApplies(entries, owned, 'Unholy')).toBe(false)
  owned.runes.splice(0, 1, 'Unholy')
  expect(weaponRuneApplies(entries, owned, 'Holy')).toBe(false)
  owned.runes.splice(0, 1, 'Disrupting (Greater)')
  expect(weaponRuneApplies(entries, owned, 'Decaying')).toBe(false)
  owned.runes.splice(0, 1, 'Decaying')
  expect(weaponRuneApplies(entries, owned, 'Disrupting (Greater)')).toBe(false)
  owned.runes.length = 0
  for (const rune of ['Holy', 'Unholy', 'Decaying', 'Disrupting (Greater)']) expect(weaponRuneApplies(entries, owned, rune)).toBe(true)
  expect(weaponRuneApplies(entries, owned, 'Returning')).toBe(false)
})

it('keeps cached rune requirements separate across catalogs and grades', () => {
  const sword = { ...HAFT_STRIKER_WEAPON, name: 'Sword', traits: [], data: { weapon_type: 'Melee', damage: '1d8 slashing' } }
  const rune: ContentEntry = { ...sword, id: 'flaming', kind: 'item', name: 'Flaming',
    data: { item_subcategory: 'Weapon Property Runes', usage: 'etched onto a melee weapon' } }
  const greater = { ...rune, id: 'greater-flaming', name: 'Greater Flaming',
    data: { ...rune.data, usage: 'etched onto a ranged weapon' } }
  const original = [sword, rune, greater]
  const updated = [sword, { ...rune, data: { ...rune.data, usage: 'etched onto a ranged weapon' } },
    { ...greater, data: { ...greater.data, usage: 'etched onto a melee weapon' } }]
  const owned: OwnedWeapon = { id: 'sword', name: sword.name, potency: 3, striking: 0, runes: [] }
  expect(weaponRuneApplies(original, owned, 'Flaming')).toBe(true)
  expect(weaponRuneApplies(original, owned, 'Flaming (Greater)')).toBe(false)
  expect(weaponRuneApplies(updated, owned, 'Flaming')).toBe(false)
  expect(weaponRuneApplies(updated, owned, 'Flaming (Greater)')).toBe(true)
  expect(weaponRuneApplies(original, owned, 'Flaming')).toBe(true)
})

it('refreshes rune compatibility when weapon damage, traits, range or category change with the catalog', () => {
  const club = { ...HAFT_STRIKER_WEAPON, name: 'Club', traits: [], data: { weapon_type: 'Melee', damage: '1d6 bludgeoning' } }
  const rune = (name: string, usage: string): ContentEntry =>
    ({ ...club, id: name, kind: 'item', name, data: { item_subcategory: 'Weapon Property Runes', usage } })
  const runes = [rune('Wounding', 'etched onto a slashing melee weapon'),
    rune('Deflecting', 'etched onto a weapon with the parry trait'),
    rune('Flurrying', 'etched onto a melee weapon with the monk trait')]
  const original = [club, ...runes]
  const owned: OwnedWeapon = { id: 'club', name: club.name, potency: 3, striking: 0, runes: ['Throwing'] }
  for (const option of runes) expect(weaponRuneApplies(original, owned, option.name)).toBe(false)
  const upgraded = { ...club, traits: ['Versatile S', 'Parry', 'Monk'] }
  const updated = [upgraded, ...runes]
  for (const option of runes) expect(weaponRuneApplies(updated, owned, option.name)).toBe(true)
  const ranged = [{ ...upgraded, data: { ...club.data, range: 60 } }, ...runes]
  expect(weaponRuneApplies(ranged, owned, 'Wounding')).toBe(false)
  expect(weaponRuneApplies(ranged, owned, 'Flurrying')).toBe(false)
  expect(weaponRuneApplies(ranged, owned, 'Returning')).toBe(false)
  const unarmed = [{ ...upgraded, data: { ...club.data, weapon_category: 'Unarmed' } }, ...runes]
  expect(weaponRuneApplies(unarmed, owned, 'Shifting')).toBe(false)
  expect(weaponRuneApplies(unarmed, owned, 'Returning')).toBe(false)
  expect(weaponRuneApplies(updated, owned, 'Shifting')).toBe(true)
  expect(weaponRuneApplies(updated, owned, 'Returning')).toBe(true)
  for (const option of runes) expect(weaponRuneApplies(original, owned, option.name)).toBe(false)
})
