import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, onTestFinished, vi } from 'vitest'
import { CharacterBuilder as Builder, ClassPick, EquipmentSearch, sneakAttackerFeature } from './CharacterBuilder'
import { Children, isValidElement, type ReactNode } from 'react'
import { mapAonHit } from './aon'
import { fetchAonHits } from './aonQuery'
import { getSettings, updateSettings } from './settings'
import type { Character, ContentEntry } from './types'
import { equipmentGroupName } from './equipmentGroups'
import * as equipmentGroups from './equipmentGroups'
import { classArchetypeSlotViews, FeatSlots } from './FeatSlots'
import { FeatChoice } from './FeatChoice'
import { GREATER_CROSS_PLATFORM_APPLICATION_FEAT, VERSATILE_FIRMWARE_FEAT } from './technomancer'
import { ClassChoiceSlot } from './ClassChoiceSlot'
import { WitchwarperAnchor } from './WitchwarperFeatures'
import { antigravHarnessBonus, armbandsOfAthleticismBonus, armorClass, automaticBackpack, automaticSkillItems, classDifficultyClass, classLabel, daredevilBootsBonus, ephemeralExoskeletonBonus, humbugPocketBonus, investedItemCount, isSpellActive, killerBeltBonus, maniacalDevicesBonus, marvelousMedicinesBonus, messengersRingBonus, orphanedArchetypeFeats, plannedSlots, ringCount, spellActiveChange, subclassOptions, syncClassArchetypeDedication, tradecraftTattooBonus, warriorLegendWeakness, wildwoodInkBonus } from './builder'
import snapshot from '../public/data/aon-pf2e.json?raw'
import sfSnapshot from '../public/data/aon-sf2e.json?raw'
import { GearSystemFilter } from './GearSystemFilter'
import type { GearSystem } from './gearSystem'
import { SkillsSection } from './SkillsSection'
import { processCharacterPicture } from './characterPictureData'

const content = vi.hoisted(() => ({ entries: [] as ContentEntry[] }))
vi.mock('dexie-react-hooks', () => ({ useLiveQuery: () => content.entries }))
vi.mock('./DeferredDetails', () => ({
  DeferredDetails: ({ children, className = 'character-section' }: { children: ReactNode; className?: string }) =>
    <details className={className}>{children}</details>,
  DeferredContent: ({ children }: { children: () => ReactNode }) => children(),
}))
const CharacterBuilder = (props: Omit<Parameters<typeof Builder>[0], 'catalog'>) =>
  <Builder {...props} catalog={content.entries} />

it('does not show Poison Weapon activation in the Class summary', () => {
  const c: Character = { id: 'poison', name: 'Test', systems: ['pf2e'], className: 'Rogue', level: 6,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Poison Weapon', type: 'Archetype Feat', level: 6, slot: 'archetype:6:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  expect(render(c)).not.toContain('Poison Weapon active (class)')
  expect(render({ ...c, poisonWeaponActive: true })).not.toContain('Poison Weapon active (class)')
  expect(render({ ...c, level: 5 })).not.toContain('Poison Weapon active (class)')
  expect(render({ ...c, feats: [] })).not.toContain('Poison Weapon active (class)')
})

it('shows elixirs under their own heading instead of equipment or mutagens', () => {
  const elixir: ContentEntry = { id: 'cheetah', name: "Cheetah's Elixir (Lesser)", kind: 'item',
    systems: ['pf2e'], source: 'official', level: 1, traits: ['Alchemical', 'Consumable', 'Elixir'],
    description: '', data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'elixir', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: elixir.name, qty: 2, group: 'Other equipment' }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  content.entries = [elixir]
  onTestFinished(() => { content.entries = [] })
  expect(equipmentGroupName(elixir, elixir.name, 'Other equipment')).toBe('Elixirs')
  const html = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(html).toContain('<strong>Elixirs</strong><span>2 Items</span>')
  expect(html).toContain('Cheetah&#x27;s Elixir (Lesser)')
  expect(html).toContain('Cheetah&#x27;s Elixir (Lesser) active (inventory)')
  expect(html).not.toContain('aria-label="Add Elixirs"')
  expect(html).not.toContain('<strong>Mutagens</strong>')
})

it('shows Elixir of Life healing in inventory', () => {
  const entry: ContentEntry = { id: 'life', name: 'Elixir of Life (True)', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 19, traits: ['Alchemical', 'Consumable', 'Elixir'], description: '', data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'life', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name: entry.name, qty: 2 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  content.entries = [entry]
  onTestFinished(() => { content.entries = [] })
  const html = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(html).toContain('Roll Elixir of Life (True): Healing')
  expect(html).toContain('10d6+27')
})

it('shows Energy Mutagen activation in statuses and inventory', () => {
  const name = 'Energy Mutagen (Acid) (Major)'
  const entry: ContentEntry = { id: 'energy-mutagen', name, kind: 'item', systems: ['pf2e'], source: 'official',
    level: 17, traits: ['Alchemical', 'Consumable', 'Mutagen'], description: '', data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'energy-status', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name, qty: 1 }], activeMutagen: 'Energy Mutagen (Acid)',
    dailyCrafting: { 'energy mutagen (acid)': 1 }, lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  content.entries = [entry]
  onTestFinished(() => { content.entries = [] })
  const html = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(html).toContain('Energy Mutagen (Acid) active (statuses)')
  expect(html).toContain('12d6 Acid')
  expect(html).toContain('Active Energy Mutagen (Acid)')
  expect(html).not.toContain('Minutes remaining')
  expect(html).not.toContain('Unleash Energy: 30-foot cone')
})

it('shows mutagen checkboxes without an Active label', () => {
  const entry: ContentEntry = { id: 'bestial', name: 'Bestial Mutagen (Moderate)', kind: 'item',
    systems: ['pf2e'], source: 'official', level: 3, traits: ['Alchemical', 'Consumable', 'Mutagen'],
    description: '', data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'mutagen-label', name: 'Test', systems: ['pf2e'], level: 3,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name: entry.name, qty: 1 }], activeMutagen: 'Bestial Mutagen',
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  content.entries = [entry]
  onTestFinished(() => { content.entries = [] })
  const html = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(html).toMatch(/<label><input[^>]*aria-label="Active Bestial Mutagen"[^>]*checked=""\/><\/label>/)
  expect(html).toMatch(/<label><input[^>]*aria-label="Bestial Mutagen active in options"[^>]*checked=""\/><\/label>/)
  expect(html).toContain('Bestial Mutagen active (statuses)')
})

it.each(['Ranger', 'Wizard'])('omits raw class data toggle for %s', className => {
  const c: Character = { id: 'class-data', systems: ['pf2e'], name: 'Test', level: 1, className,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  content.entries = [{ id: 'class', name: className, kind: 'class', source: 'official', systems: ['pf2e'],
    level: 1, traits: [], description: '', data: { perception_proficiency: 'Expert' }, effects: [], updatedAt: 0 }]
  onTestFinished(() => { content.entries = [] })
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).not.toContain(`<details class="info"><summary>${className}</summary>`)
  expect(markup).not.toContain('perception_proficiency:')
})

it('keeps automatic backpack eligibility current across catalogs and settings', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ automaticGear: true })
  const c: Character = { id: 'pack-index', systems: ['pf2e'], name: 'Test', level: 17, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const ranger: ContentEntry = { id: 'ranger', name: 'Ranger', kind: 'class', source: 'official', systems: ['pf2e'],
    level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }
  const wrongSystem: ContentEntry = { ...ranger, id: 'sf-ranger', systems: ['sf2e'] }
  const deleted = { ...ranger, id: 'deleted', deleted: true }
  const catalog = [wrongSystem, deleted, ranger]
  expect(automaticBackpack(c, catalog)).toBe("Voyager's Pack")
  expect(automaticBackpack({ ...c, systems: ['sf2e'] }, catalog)).toBeUndefined()
  expect(automaticBackpack({ ...c, className: 'Wizard' }, catalog)).toBeUndefined()
  expect(automaticBackpack(c, [wrongSystem, deleted])).toBeUndefined()
  expect(automaticBackpack({ ...c, level: 5 }, catalog)).toBeUndefined()
  updateSettings({ automaticGear: false })
  expect(automaticBackpack(c, catalog)).toBeUndefined()
})

it('grants locked level-appropriate backpacks without replacing saved equipment', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: true })
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const names = ['Ranger', 'Alchemist', 'Investigator', "Vaultbreaker's Harness", "Voyager's Pack",
    "Alchemist's Haversack", "Red Hand's Satchel"]
  content.entries = hits.filter(hit => names.includes(String(hit._source?.name))
    && ['class', 'equipment'].includes(String(hit._source?.category)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  const c: Character = { id: 'automatic-backpack', systems: ['pf2e'], name: 'Test', level: 5, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    skillPicks: ['Thievery'], feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const pack = (character: Character) => automaticBackpack(character, content.entries)
  expect(pack(c)).toBeUndefined()
  expect(pack({ ...c, level: 6 })).toBe("Vaultbreaker's Harness")
  expect(pack({ ...c, level: 16 })).toBe("Vaultbreaker's Harness")
  expect(pack({ ...c, level: 17 })).toBe("Voyager's Pack")
  expect(pack({ ...c, level: 17, skillPicks: [] })).toBe("Voyager's Pack")
  expect(pack({ ...c, level: 6, skillPicks: [] })).toBeUndefined()
  expect(pack({ ...c, level: 10, className: 'Alchemist' })).toBe("Vaultbreaker's Harness")
  expect(pack({ ...c, level: 11, className: 'Alchemist' })).toBe("Alchemist's Haversack")
  expect(pack({ ...c, level: 19, className: 'Alchemist' })).toBe("Alchemist's Haversack")
  expect(pack({ ...c, level: 20, className: 'Alchemist' })).toBe("Red Hand's Satchel")
  expect(pack({ ...c, level: 11, className: 'Investigator', subclass: 'Alchemical Sciences' })).toBe("Alchemist's Haversack")
  expect(pack({ ...c, level: 17, className: 'Investigator', subclass: 'Alchemical Sciences' })).toBe("Alchemist's Haversack")
  expect(pack({ ...c, level: 20, className: 'Investigator', subclass: 'Alchemical Sciences' })).toBe("Red Hand's Satchel")
  expect(pack({ ...c, level: 20, className: 'Investigator', subclass: 'Empiricism',
    feats: [{ name: 'Versatile Investigator', type: 'Class Feat', level: 12, choice: 'Alchemical Sciences' }] }))
    .toBe("Red Hand's Satchel")
  expect(pack({ ...c, level: 20, className: 'Investigator', subclass: 'Empiricism' })).toBe("Voyager's Pack")
  expect(pack({ ...c, level: 11, feats: [{ name: 'Alchemist Dedication', type: 'Dedication Feat', level: 2 }] })).toBe("Alchemist's Haversack")
  expect(pack({ ...c, level: 11, feats: [{ name: 'Alchemist Dedication', type: 'Dedication Feat', level: 12 }] })).toBe("Vaultbreaker's Harness")
  expect(pack({ ...c, level: 20, systems: ['sf2e'] })).toBeUndefined()
  expect(pack({ ...c, level: 20, className: undefined })).toBeUndefined()

  const ranger = { ...c, level: 17 }
  const renderGear = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
    .split('<strong>Equipment</strong>')[1].split('<strong>Formulae</strong>')[0]
  updateSettings({ automaticGear: false })
  const baseline = investedItemCount(ranger, content.entries)
  updateSettings({ automaticGear: true })
  const html = renderGear(ranger)
  expect(html).toContain(`${baseline + 1}/10 Invested`)
  const backpacks = html.split('<h4>Other equipment</h4>')[1].split('<h4>Rings</h4>')[0]
  expect(backpacks).toContain('Voyager&#x27;s Pack (Invested)')
  expect(backpacks).not.toContain('>−</button>')
  const saved = { ...ranger, equipment: [{ name: "Voyager's Pack", qty: 1 }] }
  expect(investedItemCount(saved, content.entries)).toBe(baseline + 1)
  expect(renderGear(saved).split('<h4>Other equipment</h4>')[1].split('<h4>Rings</h4>')[0]).not.toContain('>−</button>')
  expect(saved.equipment).toEqual([{ name: "Voyager's Pack", qty: 1 }])
  updateSettings({ automaticGear: false })
  expect(pack(ranger)).toBeUndefined()
  expect(renderGear(saved)).toContain('>−</button>')
})

it('automatically grants and upgrades Marvelous Medicines in Toolkits without investment', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: true })
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const names = ['Ranger', 'Marvelous Medicines', 'Marvelous Medicines (Greater)']
  content.entries = hits.filter(hit => names.includes(String(hit._source?.name))
    && ['class', 'equipment'].includes(String(hit._source?.category)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  const c: Character = { id: 'medicine-gear', systems: ['pf2e'], name: 'Test', level: 11, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, skillPicks: ['Medicine'],
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const grant = (level: number) => automaticSkillItems({ ...c, level }, content.entries).find(item => item.family === 'Marvelous Medicines')
  expect(grant(11)).toBeUndefined()
  expect(grant(12)?.name).toBe('Marvelous Medicines')
  expect(grant(17)?.name).toBe('Marvelous Medicines')
  expect(grant(18)?.name).toBe('Marvelous Medicines (Greater)')
  expect(automaticSkillItems({ ...c, level: 18, skillPicks: [] }, content.entries)).toEqual([])
  const saved = { ...c, level: 18, equipment: [{ name: 'Marvelous Medicines', qty: 1, group: 'Other equipment' as const }] }
  expect(marvelousMedicinesBonus(saved, content.entries)).toEqual({ source: 'Marvelous Medicines (Greater)', value: 3 })
  expect(investedItemCount(saved, content.entries)).toBe(investedItemCount({ ...saved, equipment: [] }, content.entries))
  expect(equipmentGroupName(content.entries.find(entry => entry.name === 'Marvelous Medicines'), 'Marvelous Medicines', 'Other equipment')).toBe('Toolkits')
  const markup = renderToStaticMarkup(<CharacterBuilder character={saved} onClose={() => {}} />)
  const toolkits = markup.split('<strong>Toolkits</strong>')[1].split('<strong>Weapons</strong>')[0]
  expect(toolkits).toContain('<span>1</span>')
  expect(renderToStaticMarkup(<CharacterBuilder character={{ ...saved, equipment: [] }} onClose={() => {}} />))
    .toContain('<strong>Toolkits</strong><span>1</span>')
  expect(toolkits).toContain('Marvelous Medicines (Greater)')
  expect(toolkits).toMatch(/<button type="button" aria-haspopup="dialog">Marvelous Medicines \(Greater\)/)
  expect(toolkits).not.toContain('Marvelous Medicines (Greater) (Invested)')
  expect(toolkits).not.toContain('>−</button>')
  expect(saved.equipment[0].name).toBe('Marvelous Medicines')
  updateSettings({ automaticGear: false })
  expect(marvelousMedicinesBonus(saved, content.entries)).toEqual({ source: 'Marvelous Medicines', value: 2 })
})

it('automatically scales trained Society and Stealth equipment without changing saved gear', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: true })
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const names = ['Ranger', 'Wildwood Ink', 'Wildwood Ink (Greater)', 'Wildwood Ink (Major)',
    'Humbug Pocket', 'Humbug Pocket (Greater)']
  content.entries = hits.filter(hit => names.includes(String(hit._source?.name))
    && ['class', 'equipment'].includes(String(hit._source?.category)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  const c: Character = { id: 'skill-gear', systems: ['pf2e'], name: 'Test', level: 1, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, skillPicks: ['Stealth', 'Society'],
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const granted = (level: number) => automaticSkillItems({ ...c, level }, content.entries).map(item => item.name)
  expect(granted(3)).toEqual([])
  expect(granted(4)).toEqual(['Wildwood Ink'])
  expect(granted(9)).toEqual(['Wildwood Ink', 'Humbug Pocket'])
  expect(granted(10)).toEqual(['Wildwood Ink (Greater)', 'Humbug Pocket'])
  expect(granted(17)).toEqual(['Wildwood Ink (Major)', 'Humbug Pocket (Greater)'])
  expect(automaticSkillItems({ ...c, level: 20, skillPicks: [] }, content.entries)).toEqual([])
  expect(automaticSkillItems({ ...c, level: 20, systems: ['sf2e'] }, content.entries)).toEqual([])
  const saved = { ...c, level: 17, equipment: [{ name: 'Wildwood Ink', qty: 1 }, { name: 'Humbug Pocket', qty: 1 }] }
  expect(wildwoodInkBonus(saved, content.entries)).toEqual({ source: 'Wildwood Ink (Major)', value: 3 })
  expect(humbugPocketBonus(saved, content.entries)).toEqual({ source: 'Humbug Pocket (Greater)', value: 3 })
  expect(investedItemCount(saved, content.entries)).toBe(investedItemCount({ ...saved, equipment: [] }, content.entries))
  const markup = renderToStaticMarkup(<CharacterBuilder character={saved} onClose={() => {}} />)
  expect(markup).toContain('Wildwood Ink (Major)')
  expect(markup).not.toContain('Wildwood Ink (Major) (Invested)')
  expect(markup).toContain('Humbug Pocket (Greater) (Invested)')
  expect(saved.equipment).toEqual([{ name: 'Wildwood Ink', qty: 1 }, { name: 'Humbug Pocket', qty: 1 }])
  updateSettings({ automaticGear: false })
  expect(automaticSkillItems(saved, content.entries)).toEqual([])
  expect(wildwoodInkBonus(saved, content.entries)).toEqual({ source: 'Wildwood Ink', value: 1 })
  expect(humbugPocketBonus(saved, content.entries)).toEqual({ source: 'Humbug Pocket', value: 2 })
})

it('automatically grants and scales Intimidation and Crafting gear without replacing saved items', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: true })
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const names = ['Ranger', "Killer's Belt", 'Killer\u2019s Belt', 'Greater Killer\u2019s Belt',
    'Tradecraft Tattoo', 'Tradecraft Tattoo (Greater)']
  content.entries = hits.filter(hit => names.includes(String(hit._source?.name))
    && ['class', 'equipment'].includes(String(hit._source?.category)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  const c: Character = { id: 'craft-intimidation-gear', systems: ['pf2e'], name: 'Test', level: 3, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, skillPicks: ['Intimidation', 'Crafting'],
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const grants = (level: number) => automaticSkillItems({ ...c, level }, content.entries).map(item => item.name)
  expect(grants(3)).toEqual([])
  expect(grants(4)).toEqual(["Killer's Belt"])
  expect(grants(9)).toEqual(["Killer's Belt", 'Tradecraft Tattoo'])
  expect(grants(17)).toEqual(["Killer's Belt", 'Tradecraft Tattoo (Greater)'])
  expect(automaticSkillItems({ ...c, level: 20, skillPicks: [] }, content.entries)).toEqual([])
  expect(automaticSkillItems({ ...c, level: 20, systems: ['sf2e'] }, content.entries)).toEqual([])
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  for (const [level, bonus, dice] of [[4, 1, 1], [9, 2, 2], [17, 3, 3]] as const) {
    const character = { ...c, level }
    expect(killerBeltBonus(character, content.entries)).toEqual({ source: "Killer's Belt", value: bonus })
    const html = render(character)
    expect(html).toContain('Killer&#x27;s Belt (Invested)')
    expect(html).toContain(`Persistent bleed: ${dice}d6 persistent bleed`)
  }
  const saved = { ...c, level: 17, equipment: [{ name: 'Greater Killer\u2019s Belt', qty: 1 },
    { name: 'Tradecraft Tattoo', qty: 1 }] }
  expect(tradecraftTattooBonus(saved, content.entries)).toEqual({ source: 'Tradecraft Tattoo (Greater)', value: 3 })
  expect(investedItemCount(saved, content.entries)).toBe(investedItemCount({ ...saved, equipment: [] }, content.entries))
  const html = render(saved)
  expect(html.match(/>Killer&#x27;s Belt \(Invested\)<\/button>/g)).toHaveLength(1)
  expect(html).toContain('Tradecraft Tattoo (Greater)')
  expect(html).not.toContain('Tradecraft Tattoo (Greater) (Invested)')
  expect(saved.equipment.map(item => item.name)).toEqual(['Greater Killer\u2019s Belt', 'Tradecraft Tattoo'])
  updateSettings({ automaticGear: false })
  expect(grants(17)).toEqual([])
  expect(killerBeltBonus({ ...c, level: 17 }, content.entries)).toBeUndefined()
  expect(tradecraftTattooBonus(saved, content.entries)).toEqual({ source: 'Tradecraft Tattoo', value: 2 })
})

it('grants class-specific movement gear at each item level and preserves saved equipment', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: true })
  const load = (raw: string, system: 'pf2e' | 'sf2e', names: string[]) =>
    (JSON.parse(raw) as Parameters<typeof mapAonHit>[0][]).filter(hit => names.includes(String(hit._source?.name))
      && ['class', 'equipment'].includes(String(hit._source?.category)))
      .map(hit => mapAonHit(hit, system)).filter((entry): entry is ContentEntry => !!entry)
  content.entries = [
    ...load(snapshot, 'pf2e', ['Fighter', 'Barbarian', 'Daredevil Boots', 'Daredevil Boots (Greater)',
      'Armbands of Athleticism', 'Armbands of Athleticism (Greater)', 'Instinct Crown']),
    ...load(sfSnapshot, 'sf2e', ['Soldier', 'Antigrav Harness (Commercial)', 'Antigrav Harness (Tactical)',
      'Antigrav Harness (Advanced)', 'Ephemeral Exoskeleton']),
  ]
  const base: Character = { id: 'movement-gear', systems: ['pf2e', 'sf2e'], name: 'Test', level: 1, className: 'Fighter',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, skillPicks: ['Acrobatics', 'Athletics'],
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const names = (c: Character) => automaticSkillItems(c, content.entries).map(item => item.name)
  expect(names({ ...base, level: 8 })).toEqual([])
  expect(names({ ...base, level: 9 })).toEqual(['Armbands of Athleticism'])
  expect(names({ ...base, level: 10 })).toEqual(['Daredevil Boots', 'Armbands of Athleticism'])
  const pf = { ...base, level: 17, equipment: [{ name: 'Daredevil Boots', qty: 1 }] }
  expect(names(pf)).toEqual(['Daredevil Boots (Greater)', 'Armbands of Athleticism (Greater)'])
  expect(daredevilBootsBonus(pf, content.entries)?.value).toBe(3)
  expect(armbandsOfAthleticismBonus(pf, content.entries)?.value).toBe(3)
  expect(renderToStaticMarkup(<CharacterBuilder character={pf} onClose={() => {}} />)).toContain('Daredevil Boots (Greater)')
  expect(pf.equipment[0].name).toBe('Daredevil Boots')
  const sf = { ...base, systems: ['sf2e'] as Character['systems'], className: 'Soldier' }
  expect(names({ ...sf, level: 5 })).toEqual([])
  expect(names({ ...sf, level: 6 })).toEqual(['Antigrav Harness (Commercial)'])
  expect(names({ ...sf, level: 12 })).toEqual(['Antigrav Harness (Tactical)'])
  expect(names({ ...sf, level: 17 })).toEqual(['Antigrav Harness (Tactical)', 'Ephemeral Exoskeleton'])
  const high = { ...sf, level: 18, equipment: [{ name: 'Antigrav Harness (Commercial)', qty: 1 }] }
  expect(names(high)).toEqual(['Antigrav Harness (Advanced)', 'Ephemeral Exoskeleton'])
  expect(antigravHarnessBonus(high, content.entries)?.value).toBe(3)
  expect(ephemeralExoskeletonBonus(high, content.entries)?.value).toBe(3)
  expect(names({ ...base, level: 20, className: undefined })).toEqual([])
  expect(names({ ...base, level: 20, className: 'Barbarian', skillPicks: [] })).toContain('Instinct Crown')
  expect(names({ ...base, level: 9, className: 'Barbarian', skillPicks: [] })).not.toContain('Instinct Crown')
  expect(names({ ...base, level: 20, className: 'Fighter', skillPicks: [] })).not.toContain('Instinct Crown')
  updateSettings({ automaticGear: false })
  expect(names(high)).toEqual([])
})

it('grants and upgrades Messenger’s Ring for trained Diplomacy', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: true })
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  content.entries = hits.filter(hit => ['Fighter', "Messenger's Ring", "Messenger's Ring (Greater)"].includes(String(hit._source?.name))
    && ['class', 'equipment'].includes(String(hit._source?.category)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  const c: Character = { id: 'messenger-ring', systems: ['pf2e'], name: 'Test', level: 9, className: 'Fighter',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, skillPicks: ['Diplomacy'],
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const ring = (character: Character) => automaticSkillItems(character, content.entries).find(item => item.family === "Messenger's Ring")
  expect(ring({ ...c, level: 8 })).toBeUndefined()
  expect(ring(c)?.name).toBe("Messenger's Ring")
  expect(messengersRingBonus(c, content.entries)?.value).toBe(2)
  expect(ringCount(c, content.entries)).toBe(1)
  expect(renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)).toContain('Messenger&#x27;s Ring (Invested)')
  const saved = { ...c, level: 17, equipment: [{ name: "Messenger's Ring", qty: 1 }] }
  expect(ring(saved)?.name).toBe("Messenger's Ring (Greater)")
  expect(messengersRingBonus(saved, content.entries)?.value).toBe(3)
  expect(ringCount(saved, content.entries)).toBe(1)
  expect(investedItemCount(saved, content.entries)).toBe(investedItemCount({ ...saved, equipment: [] }, content.entries))
  expect(ring({ ...c, skillPicks: [] })).toBeUndefined()
  updateSettings({ automaticGear: false })
  expect(ring(saved)).toBeUndefined()
  expect(messengersRingBonus(saved, content.entries)?.value).toBe(2)
})

it('grants and upgrades Ring of Maniacal Devices for trained Thievery', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: true })
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  content.entries = hits.filter(hit => ['Ring of Maniacal Devices', 'Ring of Maniacal Devices (Greater)']
    .includes(String(hit._source?.name)) && hit._source?.category === 'equipment')
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  const c: Character = { id: 'maniacal-ring', systems: ['pf2e'], name: 'Test', level: 11,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, skillPicks: ['Thievery'],
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const ring = (character: Character) => automaticSkillItems(character, content.entries).find(item => item.family === 'Ring of Maniacal Devices')
  expect(ring({ ...c, level: 10 })).toBeUndefined()
  expect(ring(c)?.name).toBe('Ring of Maniacal Devices')
  expect(ring({ ...c, level: 17 })?.name).toBe('Ring of Maniacal Devices')
  expect(ring({ ...c, level: 18 })?.name).toBe('Ring of Maniacal Devices (Greater)')
  expect(maniacalDevicesBonus(c, content.entries)?.value).toBe(2)
  expect(ringCount(c, content.entries)).toBe(1)
  expect(renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)).toContain('Ring of Maniacal Devices (Invested)')
  const saved = { ...c, level: 18, equipment: [{ name: 'Ring of Maniacal Devices', qty: 1 }] }
  expect(maniacalDevicesBonus(saved, content.entries)?.value).toBe(3)
  expect(ringCount(saved, content.entries)).toBe(1)
  expect(investedItemCount(saved, content.entries)).toBe(investedItemCount({ ...saved, equipment: [] }, content.entries))
  expect(saved.equipment[0].name).toBe('Ring of Maniacal Devices')
  expect(ring({ ...c, skillPicks: [] })).toBeUndefined()
  expect(ring({ ...c, systems: ['sf2e'] })).toBeUndefined()
  updateSettings({ automaticGear: false })
  expect(ring(saved)).toBeUndefined()
  expect(maniacalDevicesBonus(saved, content.entries)?.value).toBe(2)
})

it('shows active temporary HP in the collapsed Defense summary', () => {
  content.entries = []
  const c: Character = { id: 'temporary-hp', name: 'Test', systems: ['pf2e'], level: 8, className: 'Barbarian',
    raging: true, abilities: { str: 10, dex: 10, con: 16, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  expect(render(c)).toMatch(/Hit Points \d+\+11/)
  expect(render({ ...c, raging: false })).not.toMatch(/Hit Points \d+\+/)
})

it('shows unconditional and conditional fast healing in the Defense summary', () => {
  content.entries = []
  const c: Character = { id: 'fast-healing', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: "Grand Medic's Mask", type: 'Class Feat', level: 20 },
      { name: 'Sanguine Mastery', type: 'Class Feat', level: 12 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const html = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  const summary = html.slice(html.indexOf('<strong>Defense</strong>'), html.indexOf('<strong>Deity</strong>'))
  expect(summary).toContain('Fast Healing 5')
  expect(summary).toContain('Fast Healing 10 (conditional)')
  expect(summary).toContain('Grand Medic&#x27;s Mask note')
  expect(summary).toContain('an enemy within 30 feet is bleeding')
  expect(summary).toContain('Hit Points')
  expect(summary).toContain('Resistances:')
  expect(summary).not.toContain('fast healing while')
})

it('counts and preserves the automatic Starfinder Field Agent Dedication', () => {
  content.entries = [
    { id: 'field-agent-dedication', name: 'Starfinder Field Agent Dedication', kind: 'feat', source: 'official',
      systems: ['sf2e'], level: 2, traits: ['Archetype', 'Dedication'], description: '',
      data: { archetype: 'Starfinder Field Agent' }, effects: [], updatedAt: 0 },
    { id: 'field-agent-feat', name: 'Field Agent Training', kind: 'feat', source: 'official',
      systems: ['sf2e'], level: 4, traits: ['Archetype'], description: '',
      data: { archetype: 'Starfinder Field Agent', prerequisite: 'Starfinder Field Agent Dedication' },
      effects: [], updatedAt: 0 },
  ]
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ envoyFieldAgent: true, envoyAugmented: false })
  const c: Character = { id: 'field-agent', name: 'Test', systems: ['sf2e'], level: 20, className: 'Envoy',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  expect(render(c)).toContain('<strong>Dedications</strong><span>1/11</span>')

  const withArchetypeFeat = { ...c, feats: [{ name: 'Field Agent Training', type: 'Archetype Feat', level: 4, slot: 'archetype:4:0' }] }
  expect(orphanedArchetypeFeats(withArchetypeFeat, content.entries)).toEqual([])
  expect(render(withArchetypeFeat)).toContain('<strong>Dedications</strong><span>2/11</span>')
})

it('shows saved character pictures and rejects unsupported image files', async () => {
  content.entries = []
  const picture = { id: 'portrait-1', name: 'Character portrait', dataUrl: 'data:image/webp;base64,AA==' }
  const c: Character = { id: 'picture-gallery', name: 'Test', systems: ['pf2e'], level: 1,
    picture, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain('<strong>Picture</strong><span>Added</span>')
  expect(markup).toContain('aria-label="Character picture"')
  expect(markup).toContain('alt="Character portrait"')
  await expect(processCharacterPicture(new File(['not an image'], 'portrait.svg', { type: 'image/svg+xml' })))
    .rejects.toThrow('Choose a PNG, JPEG, or WebP picture.')
})

it('shows Devise a Stratagem toggle in the Investigator class header and Statuses', () => {
  content.entries = []
  const c: Character = { id: 'investigator-status', name: 'Test', systems: ['pf2e'], level: 1, className: 'Investigator',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup.match(/aria-label="Devise a Stratagem active"/g)).toHaveLength(2)
})

it('shows Sneak Attacker sneak attack in the Dedications section at its correct damage', () => {
  content.entries = []
  const c: Character = { id: 'sneak-attacker', name: 'Test', systems: ['pf2e'], level: 4, className: 'Fighter',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Sneak Attacker', type: 'Archetype Feat', level: 4, slot: 'archetype:4:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  const [beforeDedications, fromDedications] = render(c).split('<strong>Dedications</strong>')
  expect(beforeDedications).not.toContain('aria-label="Sneak Attack active (summary)"')
  const dedicationHeader = render(c).split('<strong>Dedications</strong>')[1].split('</summary>')[0]
  expect(dedicationHeader).toContain('aria-label="Sneak Attack active (summary)"')
  expect(dedicationHeader).toContain('aria-haspopup="dialog"')
  expect(fromDedications.split('<strong>Defense</strong>')[0].match(/aria-label="Sneak Attack active \(summary\)"/g)).toHaveLength(1)
  expect(render({ ...c, activeFeatEffects: ['Sneak Attacker'] }).split('<strong>Dedications</strong>')[1].split('</summary>')[0])
    .toContain('checked=""')
  expect(sneakAttackerFeature(c)?.description).toContain('1d4')
  expect(sneakAttackerFeature({ ...c, level: 6 })?.description).toContain('1d6')
  expect(sneakAttackerFeature({ ...c, level: 20 })?.description).toContain('1d6')
  expect(sneakAttackerFeature({ ...c, className: 'Rogue' })).toBeUndefined()
  const sly = { ...c, level: 8, feats: [...c.feats,
    { name: 'Sly Striker', type: 'Archetype Feat', level: 8, slot: 'archetype:8:0' }] }
  const lockedHeader = render(sly).split('<strong>Dedications</strong>')[1].split('</summary>')[0]
  expect(lockedHeader).toMatch(/aria-label="Sneak Attack active \(summary\)"[^>]*aria-readonly="true"[^>]*checked=""/)
  const unlockedHeader = render({ ...sly, level: 7 }).split('<strong>Dedications</strong>')[1].split('</summary>')[0]
  expect(unlockedHeader).not.toContain('aria-readonly="true"')
  expect(unlockedHeader).not.toContain('checked=""')
  expect(render({ ...c, level: 3 })).not.toContain('>Sneak Attack</button>')
  expect(render({ ...c, level: 3 })).not.toContain('aria-label="Sneak Attack active (summary)"')
})

it('prefers remastered Magus hybrid studies over duplicate legacy studies', () => {
  const c: Character = { id: 'magus', name: 'Test', systems: ['pf2e'], level: 1, className: 'Magus',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const study = (id: string, sourceBook: string): ContentEntry => ({ id, name: 'Laughing Shadow', systems: ['pf2e'],
    kind: 'subclass', source: 'official', level: 1, traits: [], description: id,
    data: { class: 'Magus', sourceBook }, effects: [], updatedAt: 0 })
  const legacy = study('legacy', 'Secrets of Magic')
  const remastered = study('remastered', 'Impossible Magic')
  expect(subclassOptions(c, [legacy, remastered])).toEqual([remastered])
  expect(subclassOptions(c, [legacy])).toEqual([legacy])
})

it('shows requested spell and feat effects in Statuses', () => {
  content.entries = []
  const names = ['Animal Feature', 'Bone Shield', 'Canopy Crawler', 'False Vitality', 'Speak with Plants', 'Warning Stripes']
  const c: Character = { id: 'statuses', name: 'Test', systems: ['pf2e'], level: 11, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Favored Terrain', type: 'Class Feat', level: 2, slot: 'class:2:0', choice: 'Plains' }],
    spells: names.map(name => ({ name, rank: name === 'False Vitality' ? 4 : 1, cantrip: false })), activeFeatEffects: ['Favored Terrain'],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  for (const name of names) expect(markup).toContain(`aria-label="${name} status"`)
  expect(markup).toContain('aria-label="Favored Terrain status"')
  expect(markup).toContain('<strong>Statuses</strong><span>3</span>')
})

it.each([
  { className: 'Ranger', subclass: undefined },
  { className: 'Rogue', subclass: 'Avenger' },
])('shows Hunt Prey toggle in class header and Statuses for $className $subclass', ({ className, subclass }) => {
  content.entries = []
  const c: Character = { id: 'hunt-prey', name: 'Test', systems: ['pf2e'], level: 1, className, subclass,
    huntPreyActive: true, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup.match(/aria-label="Hunt Prey active"[^>]*checked=""/g)).toHaveLength(2)
  expect(markup).toContain('Hunt Prey')
})

it('selects and changes Warrior of Legend weakness through class variants', () => {
  const fighter: ContentEntry = { id: 'fighter', name: 'Fighter', systems: ['pf2e'], kind: 'class',
    source: 'official', level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }
  let c: Character = { id: 'warrior', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const picker = () => ClassPick({ c, entries: [fighter], options: [fighter], save })
  expect(picker().props.options.map((option: ContentEntry) => option.name)).toEqual(expect.arrayContaining([
    'Fighter (Warrior of Legend (Bludgeoning))', 'Fighter (Warrior of Legend (Piercing))',
    'Fighter (Warrior of Legend (Slashing))',
  ]))
  expect(picker().props.options.map((option: ContentEntry) => option.name)).not.toContain('Fighter (Warrior of Legend)')
  for (const type of ['Bludgeoning', 'Piercing', 'Slashing']) {
    picker().props.onChange(`Fighter (Warrior of Legend (${type}))`)
    expect(warriorLegendWeakness(c, [])?.damage).toBe(type.toLowerCase())
    expect(picker().props.value).toBe(`Fighter (Warrior of Legend (${type}))`)
  }
  picker().props.onChange('Fighter (Warrior of Legend (Piercing))')
  expect(c).toMatchObject({ className: 'Fighter', subclass: 'Warrior of Legend', warriorLegendDamageType: 'Piercing' })
  expect(picker().props.value).toBe('Fighter (Warrior of Legend (Piercing))')
  expect(classLabel(c)).toBe('Warrior of Legend (Piercing)')
  expect(warriorLegendWeakness(c, [])).toEqual({ damage: 'piercing', value: 1 })
  c = { ...c, level: 2, ...syncClassArchetypeDedication({ ...c, level: 2 }, []) }
  expect(c.feats).toContainEqual(expect.objectContaining({ name: 'Warrior of Legend Dedication', choice: 'Piercing' }))
  picker().props.onChange('Fighter (Warrior of Legend (Slashing))')
  expect(c.feats).toContainEqual(expect.objectContaining({ name: 'Warrior of Legend Dedication', choice: 'Slashing' }))
  expect(warriorLegendWeakness(c, [])?.damage).toBe('slashing')
  const legacy = { ...c, warriorLegendDamageType: undefined, feats: c.feats.map(feat => ({ ...feat, choice: 'Bludgeoning' })) }
  expect(ClassPick({ c: legacy, entries: [fighter], options: [fighter], save }).props.value)
    .toBe('Fighter (Warrior of Legend (Bludgeoning))')
  const unchosen = { ...legacy, feats: legacy.feats.map(feat => ({ ...feat, choice: undefined })) }
  expect(ClassPick({ c: unchosen, entries: [fighter], options: [fighter], save }).props.value)
    .toBe('Fighter (Warrior of Legend)')
  content.entries = [fighter, { ...fighter, id: 'dedication', kind: 'feat', name: 'Warrior Of Legend Dedication',
    level: 2, data: { archetype: 'Warrior Of Legend' } }]
  const markup = renderToStaticMarkup(<CharacterBuilder character={unchosen} onClose={() => {}} />)
  expect(markup).not.toContain('aria-label="Cursed Weakness"')
  expect(markup).not.toContain('aria-label="Warrior of Legend Dedication choice"')
})

it('uses the chosen Fighter key attribute for Warrior of Legend class DC', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entries = ['Fighter', 'Fighter Expertise', 'Versatile Legend'].map(name =>
    mapAonHit(hits.find(hit => hit._source?.name === name
      && ['class', 'class-feature'].includes(String(hit._source?.category)))!, 'pf2e')!)
  const c: Character = { id: 'warrior-dc', name: 'Test', systems: ['pf2e'], level: 20,
    className: 'Fighter', subclass: 'Warrior of Legend', boosts: { class: 'str' },
    abilities: { str: 24, dex: 16, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  expect(classDifficultyClass(c, entries)).toBe(43)
  expect(classDifficultyClass({ ...c, boosts: { class: 'dex' } }, entries)).toBe(39)
  expect(classDifficultyClass({ ...c, boosts: {} }, entries)).toBeUndefined()
  const manual = { ...c, boosts: undefined, classKeyAbility: 'str' as const }
  expect(classDifficultyClass(manual, entries)).toBe(43)
  expect(classDifficultyClass({ ...manual, classKeyAbility: 'dex' }, entries)).toBe(39)
  expect(classDifficultyClass({ ...manual, classKeyAbility: 'wis' }, entries)).toBeUndefined()
  content.entries = entries
  const markup = renderToStaticMarkup(<CharacterBuilder character={manual} onClose={() => {}} />)
  expect(markup).toContain('aria-label="Clear Class key attribute"')
  expect(markup).toContain('>Strength<')
  content.entries = []
})

it('offers Warrior of Legend archetype feats only in Dedications while using class slots', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entries = ['Warrior Of Legend Dedication', 'Clear the Way'].map(name =>
    mapAonHit(hits.find(hit => hit._source?.name === name)!, 'pf2e')!)
  const initial: Character = { id: 'warrior-feats', name: 'Test', systems: ['pf2e'], level: 6,
    className: 'Fighter', subclass: 'Warrior of Legend',
    abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const c = { ...initial, ...syncClassArchetypeDedication(initial, entries) }
  const previous = getSettings().warriorLegendClearTheWay
  try {
    updateSettings({ warriorLegendClearTheWay: true })
    const render = (category: 'class' | 'archetype', character = c) =>
      renderToStaticMarkup(<FeatSlots c={character} entries={entries} save={() => {}} categories={[category]}
        search={{ 'class:6:0:open': '1' }} onSearch={() => {}} />)
    expect(render('class')).not.toContain('L06 Class: Clear the Way')
    expect(render('archetype')).toContain('L06 Dedication: Clear the Way')
    const selected = { ...c, feats: [...c.feats, { name: 'Clear the Way', type: 'Class Feat', level: 6, slot: 'class:6:0' }] }
    expect(plannedSlots(selected, entries).find(slot => slot.key === 'class:6:0')?.displayCategory).toBe('archetype')
    expect(render('class', selected)).not.toContain('Clear the Way')
    expect(render('archetype', selected)).toContain('Clear the Way')
  } finally { updateSettings({ warriorLegendClearTheWay: previous }) }
})

it('does not duplicate Vindicator class slots as dedication slots', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entries = ['Vindicator Dedication', 'Interrogate', 'Call The Hunt'].map(name =>
    mapAonHit(hits.find(hit => hit._source?.name === name)!, 'pf2e')!)
  const initial: Character = { id: 'vindicator-slots', name: 'Test', systems: ['pf2e'], level: 12,
    className: 'Ranger', subclass: 'Vindication',
    abilities: { str: 10, dex: 18, con: 10, int: 10, wis: 14, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const c = { ...initial, ...syncClassArchetypeDedication(initial, entries) }
  const previous = getSettings()
  try {
    updateSettings({ freeArchetype: false, rangerCavalier: false, rangerBeastmaster: false, rangerSnarecrafter: false })
    const slots = plannedSlots(c, entries)
    expect(classArchetypeSlotViews(c, entries, slots)).toEqual([])
    expect(slots.filter(slot => (slot.displayCategory ?? slot.category) === 'archetype').map(slot => slot.key))
      .toEqual(['class:2:0'])
    const render = (category: 'class' | 'archetype', character = c) =>
      renderToStaticMarkup(<FeatSlots c={character} entries={entries} save={() => {}} categories={[category]}
        search={{ 'class:6:0:open': '1' }} onSearch={() => {}} />)
    expect(render('class')).toContain('L06 Class: Interrogate')
    expect(render('archetype')).not.toContain('L06 Dedication: Interrogate')
    const selected = { ...c, feats: [...c.feats,
      { name: 'Interrogate', type: 'Class Feat', level: 6, slot: 'class:6:0' },
      { name: 'Call The Hunt', type: 'Class Feat', level: 12, slot: 'class:12:0' }] }
    expect(render('class', selected)).toContain('Interrogate')
    expect(render('class', selected)).toContain('Call The Hunt')
    expect(render('archetype', selected)).not.toContain('Interrogate')
    expect(render('archetype', selected)).not.toContain('Call The Hunt')
    expect(plannedSlots(selected, entries).find(slot => slot.key === 'class:12:0')?.displayCategory).toBeUndefined()
    updateSettings({ freeArchetype: true })
    expect(plannedSlots(c, entries).filter(slot => slot.category === 'archetype').map(slot => slot.key))
      .toEqual(['archetype:2:0', 'archetype:4:0', 'archetype:6:0', 'archetype:8:0', 'archetype:10:0', 'archetype:12:0'])
    expect(classArchetypeSlotViews(c, entries, plannedSlots(c, entries))).toEqual([])
  } finally { updateSettings(previous) }
})

it('filters equipment by skill item bonuses without treating other bonuses as item bonuses', () => {
  const item: ContentEntry = { id: 'item', name: 'Boots', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: 'Gain a +1 item bonus to Acrobatics and Stealth checks while sneaking.',
    data: { usage: 'worn boots' }, effects: [], updatedAt: 0 }
  expect([...equipmentGroups.equipmentBonusSkills(item)]).toEqual(['Acrobatics', 'Stealth'])
  expect(equipmentGroups.equipmentSkillBonuses(item, 'Acrobatics')).toEqual([1])
  expect(equipmentGroups.equipmentSkillBonuses({ ...item,
    description: 'Gain a +1 item bonus to Acrobatics and a +3 item bonus to Stealth.' }, 'Stealth')).toEqual([3])
  expect(equipmentGroups.equipmentSkillBonuses({ ...item,
    description: 'Gain a +1 circumstance bonus to Stealth checks.' }, 'Stealth')).toEqual([])
  expect([...equipmentGroups.equipmentBonusSkills({ ...item, description: 'Gain a +1 circumstance bonus to Stealth checks.' })]).toEqual([])
  expect([...equipmentGroups.equipmentBonusSkills({ ...item, description: 'Gain a +1 item bonus to Reflex saves, and use Stealth checks.' })]).toEqual([])
  expect([...equipmentGroups.equipmentBonusSkills({ ...item, description: 'Gain a +2 item bonus to Acrobatics and Stealth and a +2 circumstance bonus to AC.' })])
    .toEqual(['Acrobatics', 'Stealth'])
  expect([...equipmentGroups.equipmentBonusSkills({ ...item, description: 'Gain a +1 item bonus to Make an Impression.' })]).toEqual(['Diplomacy'])
  expect([...equipmentGroups.equipmentBonusSkills({ ...item, data: { skill: 'Crafting' },
    description: 'Gain a +1 item bonus to the check.' })]).toEqual(['Crafting'])
  for (const [name, skill] of [
    ['Antigrav Harness (Tactical)', 'Acrobatics'],
    ["Programmer's Plushie (Tactical)", 'Computers'],
  ] as const) {
    const variant: ContentEntry = { ...item, id: name, name, systems: ['sf2e'], data: { skill },
      description: `Gain a +1 item bonus to ${skill} checks.\n\n${name}\n\nSource\n\n---\n\nThe item bonus is +2.` }
    expect([...equipmentGroups.equipmentBonusSkills(variant)]).toEqual([skill])
    expect(equipmentGroups.equipmentSkillBonuses(variant, skill)).toEqual([2])
  }
  const exoskeleton: ContentEntry = { ...item, id: 'exoskeleton', name: 'Ephemeral Exoskeleton', systems: ['sf2e'],
    description: 'You gain a +3 item bonus to Athletics checks.' }
  expect([...equipmentGroups.equipmentBonusSkills(exoskeleton)]).toEqual(['Athletics'])
  expect(equipmentGroups.equipmentSkillBonuses(exoskeleton, 'Athletics')).toEqual([3])
  const c: Character = { id: 'equipment-skill', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  function InspectSearch() {
    const tree = EquipmentSearch({ c, entries: [item, { ...item, id: 'other', name: 'Other Boots',
      description: 'Gain a +1 circumstance bonus to Stealth checks.' }], save: () => {} })
    Children.forEach(tree.props.children, row => {
      if (!isValidElement<{ children?: ReactNode }>(row)) return
      Children.forEach(row.props.children, child => {
        if (!isValidElement<{ children?: ReactNode }>(child) || child.type !== 'label') return
        Children.forEach(child.props.children, select => {
          if (isValidElement<{ 'aria-label'?: string; value?: string; onChange?: (event: unknown) => void }>(select)
            && select.props['aria-label'] === 'Skill item bonus' && select.props.value !== 'Stealth')
            select.props.onChange?.({ target: { value: 'Stealth' } })
        })

      })
    })
    return tree
  }
  const markup = renderToStaticMarkup(<InspectSearch />)
  expect(markup).toContain('Add Boots')
  expect(markup).toContain('(item 1) (+1)')
  expect(markup).not.toContain('Add Other Boots')
})

it('refreshes skill bonuses when an item description changes after a no-bonus lookup', () => {
  const item: ContentEntry = { id: 'item', name: 'Boots', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: 'Quiet footwear.', data: {}, effects: [], updatedAt: 0 }
  expect([...equipmentGroups.equipmentBonusSkills(item)]).toEqual([])
  item.description = 'Gain a +2 ITEM BONUS to Stealth checks.'
  expect([...equipmentGroups.equipmentBonusSkills(item)]).toEqual(['Stealth'])
  expect(equipmentGroups.equipmentSkillBonuses(item, 'Stealth')).toEqual([2])
  item.description = 'Quiet footwear.'
  expect(equipmentGroups.equipmentSkillBonuses(item, 'Stealth')).toEqual([])
})

it('shows skill bonuses for official equipment variants', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  for (const [name, skill, bonus] of [
    ['Daredevil Boots', 'Acrobatics', 2], ['Daredevil Boots (Greater)', 'Acrobatics', 3],
    ['Armbands of Athleticism', 'Athletics', 2], ['Armbands of Athleticism (Greater)', 'Athletics', 3],
    ["Voyager's Pack", 'Survival', 3],
    ['Marvelous Medicines', 'Medicine', 2], ['Marvelous Medicines (Greater)', 'Medicine', 3],
  ] as const) {
    const item = mapAonHit(hits.find(hit => hit._source?.name === name)!, 'pf2e')!
    expect(equipmentGroups.equipmentSkillBonuses(item, skill), name).toEqual([bonus])
  }
})

it('offers only skill bonuses present in the equipment section and selected system', () => {
  const boots: ContentEntry = { id: 'boots', name: 'Boots', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: 'Gain a +1 item bonus to Stealth checks.',
    data: { usage: 'worn boots' }, effects: [], updatedAt: 0 }
  const entries: ContentEntry[] = [
    boots,
    { ...boots, id: 'boots-sf', name: 'Starfinder Boots', systems: ['sf2e'], description: 'Gain a +1 item bonus to Piloting checks.' },
    { ...boots, id: 'hat', name: 'Hat', data: { usage: 'worn headwear' }, description: 'Gain a +1 item bonus to Arcana checks.' },
    { ...boots, id: 'gloves', name: 'Gloves', data: { usage: 'worn gloves' }, description: 'Gain a +1 circumstance bonus to Acrobatics checks.' },
  ]
  const c: Character = { id: 'equipment-options', systems: ['pf2e', 'sf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const options = (markup: string) => markup.match(/<select aria-label="Skill item bonus"[\s\S]*?<\/select>/)?.[0] ?? ''
  const both = options(renderToStaticMarkup(<EquipmentSearch c={c} entries={entries} save={() => {}} category="Boots" />))
  expect(both).toContain('>Stealth</option>')
  expect(both).toContain('>Piloting</option>')
  expect(both).not.toContain('>Arcana</option>')
  expect(both).not.toContain('>Acrobatics</option>')
  expect(options(renderToStaticMarkup(<EquipmentSearch c={c} entries={entries} save={() => {}} category="Gloves" />))).toBe('')
  expect(options(renderToStaticMarkup(<EquipmentSearch c={c} entries={entries} save={() => {}} />))).toContain('>Arcana</option>')
  function PathfinderSearch() {
    const tree = EquipmentSearch({ c, entries, save: () => {}, category: 'Boots' })
    Children.forEach(tree.props.children, row => {
      if (!isValidElement<{ children?: ReactNode }>(row)) return
      Children.forEach(row.props.children, child => {
        if (isValidElement<{ value: GearSystem; onChange: (value: GearSystem) => void }>(child)
          && child.type === GearSystemFilter && child.props.value !== 'pf2e') child.props.onChange('pf2e')
      })
    })
    return tree
  }
  const pathfinder = options(renderToStaticMarkup(<PathfinderSearch />))
  expect(pathfinder).toContain('>Stealth</option>')
  expect(pathfinder).not.toContain('>Piloting</option>')
})

it("offers Survival for Voyager's Pack in the backpacks picker", () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const pack = mapAonHit(hits.find(hit => hit._source?.name === "Voyager's Pack")!, 'pf2e')!
  const c: Character = { id: 'backpack-options', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  expect(equipmentGroupName(pack)).toBe('Backpacks')
  expect([...equipmentGroups.equipmentBonusSkills(pack)]).toContain('Survival')
  function SurvivalSearch() {
    const tree = EquipmentSearch({ c, entries: [pack], save: () => {}, category: 'Backpacks' })
    Children.forEach(tree.props.children, row => {
      if (!isValidElement<{ children?: ReactNode }>(row)) return
      Children.forEach(row.props.children, child => {
        if (!isValidElement<{ children?: ReactNode }>(child) || child.type !== 'label') return
        Children.forEach(child.props.children, select => {
          if (isValidElement<{ 'aria-label'?: string; value?: string; onChange?: (event: unknown) => void }>(select)
            && select.props['aria-label'] === 'Skill item bonus' && select.props.value !== 'Survival')
            select.props.onChange?.({ target: { value: 'Survival' } })
        })

      })
    })
    return tree
  }
  const markup = renderToStaticMarkup(<SurvivalSearch />)
  expect(markup).toContain('>Survival</option>')
  expect(markup).toContain(`Add Voyager&#x27;s Pack`)
})

it.each([
  ['Daredevil Boots', 'Acrobatics'],
  ['Armbands of Athleticism', 'Athletics'],
])('offers and applies %s skill bonuses, including greater versions', (name, skill) => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entries = [name, `${name} (Greater)`].map(itemName =>
    mapAonHit(hits.find(hit => hit._source?.name === itemName)!, 'pf2e')!)
  const c: Character = { id: 'skill-gear', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const picker = renderToStaticMarkup(<EquipmentSearch c={c} entries={entries} save={() => {}} fixedSkill={skill} />)
  expect(picker).toContain(`Add ${name}`)
  expect(picker).not.toContain(`Add ${name} (Greater)`)
  expect(renderToStaticMarkup(<EquipmentSearch c={c} entries={entries} save={() => {}} fixedSkill="Religion" />))
    .not.toContain(`Add ${name}`)
  const row = (equipment: Character['equipment'], itemEntries = entries) =>
    renderToStaticMarkup(<SkillsSection c={{ ...c, equipment }} entries={itemEntries} save={() => {}} />)
      .split(`class="skill-name">${skill} `)[1].split('role="row"')[0]
  expect(row([])).toContain('<small>Item</small>+0</button>')
  expect(row([{ name, qty: 1 }])).toContain('<small>Item</small>+2</button>')
  expect(row([{ name, qty: 1 }, { name: `${name} (Greater)`, qty: 1 }]))
    .toContain('<small>Item</small>+3</button>')
  expect(row([{ name, qty: 0 }])).toContain('<small>Item</small>+0</button>')
  expect(row([{ name, qty: 1 }], [{ ...entries[0], deleted: true }])).toContain('<small>Item</small>+0</button>')
})

it.each([
  ['Daredevil Boots', 'Acrobatics'],
  ['Armbands of Athleticism', 'Athletics'],
  ["Messenger's Ring", 'Diplomacy'],
])('hides the redundant greater %s note while retaining its item bonus', (name, skill) => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entries = [name, `${name} (Greater)`].map(itemName =>
    mapAonHit(hits.find(hit => hit._source?.name === itemName)!, 'pf2e')!)
  const c: Character = { id: 'skill-gear-note', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const row = (item: string) => renderToStaticMarkup(<SkillsSection
    c={{ ...c, equipment: [{ name: item, qty: 1 }] }} entries={entries} save={() => {}} />)
    .split(`class="skill-name">${skill} `)[1].split('role="row"')[0]
  expect(row(`${name} (Greater)`)).toContain('<small>Item</small>+3</button>')
  expect(row(`${name} (Greater)`)).not.toContain('item bonuses do not stack')
  expect(row(name)).toContain('+2 item bonus; item bonuses do not stack')
})

it.each([
  ['Barbarian', 'Bloodrager', 'Bloodrager'],
  ['Ranger', 'Vindicator', 'Vindication'],
  ['Rogue', 'Avenger', 'Avenger'],
  ['Wizard', 'Runelord', 'School of Thassilonian Rune Magic'],
])('selects %s (%s) while retaining the base class and required subclass', (className, name, subclass) => {
  const klass: ContentEntry = { id: className, name: className, systems: ['pf2e'], kind: 'class',
    source: 'official', level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'class', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = vi.fn()
  const picker = ClassPick({ c, entries: [klass], options: [klass], save })
  expect(picker.props.options.map((option: ContentEntry) => option.name)).toContain(`${className} (${name})`)
  picker.props.onChange(`${className} (${name})`)
  expect(save).toHaveBeenCalledWith({ className, subclass, fatalMethod: undefined })
  const selected = { ...c, className, subclass }
  expect(classLabel(selected)).toBe(name)
  expect(ClassPick({ c: selected, entries: [klass], options: [klass], save }).props.value).toBe(`${className} (${name})`)
  expect(ClassPick({ c: { ...selected, systems: ['sf2e'] }, entries: [klass], options: [klass], save }).props.options)
    .not.toContainEqual(expect.objectContaining({ name: `${className} (${name})` }))
  picker.props.onChange(className)
  expect(save).toHaveBeenLastCalledWith({ className, subclass: '', fatalMethod: undefined })
})

it.each([
  ['Barbarian', 'Bloodrager', 'Instinct'],
  ['Ranger', 'Vindication', 'Hunter&#x27;s Edge'],
  ['Rogue', 'Avenger', 'Racket'],
  ['Wizard', 'School of Thassilonian Rune Magic', 'Wizard School'],
])('locks %s subclass when its class archetype is selected', (className, subclass, label) => {
  const entry: ContentEntry = { id: subclass, name: subclass, systems: ['pf2e'], kind: 'subclass',
    source: 'official', level: 1, traits: [], description: '', data: { class: className }, effects: [], updatedAt: 0 }
  content.entries = [entry]
  const c: Character = { id: 'class-lock', name: 'Test', systems: ['pf2e'], level: 1, className, subclass,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toMatch(new RegExp(`<button type="button" aria-label="Clear ${label}"[^>]*disabled`))
  const normal = renderToStaticMarkup(<CharacterBuilder character={{ ...c, subclass: '' }} onClose={() => {}} />)
  expect(normal).not.toMatch(new RegExp(`<button type="button" aria-label="Clear ${label}"[^>]*disabled`))
})

it('shows the locked Avenger Dedication under Dedications instead of Class Feats', () => {
  const rogue: ContentEntry = { id: 'rogue', name: 'Rogue', systems: ['pf2e'], kind: 'class',
    source: 'official', level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }
  const avenger: ContentEntry = { id: 'avenger', name: 'Avenger', systems: ['pf2e'], kind: 'subclass',
    source: 'official', level: 1, traits: [], description: '', data: { class: 'Rogue' }, effects: [], updatedAt: 0 }
  const dedication: ContentEntry = { id: 'avenger-dedication', name: 'Avenger Dedication', systems: ['pf2e'], kind: 'feat',
    source: 'official', level: 2, traits: ['Archetype', 'Dedication'], description: '', data: { prerequisite: 'Avenger' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'avenger', name: 'Test', systems: ['pf2e'], level: 2, className: 'Rogue', subclass: 'Avenger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0', sourceId: dedication.id }],
    equipment: [], lores: [], languages: [], entryIds: [rogue.id, avenger.id, dedication.id], extraSlots: [], updatedAt: 0 }
  const entries = [rogue, avenger, dedication]
  const render = (category: 'class' | 'archetype') => renderToStaticMarkup(<FeatSlots c={c} entries={entries} save={() => {}}
    categories={[category]} title={category === 'class' ? 'Class Feats' : 'Dedications'} />)
  expect(render('class')).not.toContain('Avenger Dedication')
  expect(render('archetype')).toContain('Avenger Dedication <small>(Rogue)</small>')
  expect(render('archetype')).not.toContain('<span>L02 Dedication</span>')
  expect(render('archetype')).toContain('Level 02')
})

it('shows the locked Spellshot Dedication under Dedications instead of Class Feats', () => {
  const gunslinger: ContentEntry = { id: 'gunslinger', name: 'Gunslinger', systems: ['pf2e'], kind: 'class',
    source: 'official', level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }
  const spellshotWay: ContentEntry = { id: 'spellshot-way', name: 'Way of the Spellshot', systems: ['pf2e'], kind: 'subclass',
    source: 'official', level: 1, traits: [], description: '', data: { class: 'Gunslinger' }, effects: [], updatedAt: 0 }
  const dedication: ContentEntry = { id: 'spellshot-dedication', name: 'Spellshot Dedication', systems: ['pf2e'], kind: 'feat',
    source: 'official', level: 2, traits: ['Archetype', 'Dedication'], description: '', data: { prerequisite: 'Way of the Spellshot' },
    effects: [], updatedAt: 0 }
  const c: Character = { id: 'spellshot', name: 'Test', systems: ['pf2e'], level: 2, className: 'Gunslinger',
    subclass: 'Way of the Spellshot', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0', sourceId: dedication.id }],
    equipment: [], lores: [], languages: [], entryIds: [gunslinger.id, spellshotWay.id, dedication.id], extraSlots: [], updatedAt: 0 }
  const entries = [gunslinger, spellshotWay, dedication]
  const render = (category: 'class' | 'archetype') => renderToStaticMarkup(<FeatSlots c={c} entries={entries} save={() => {}}
    categories={[category]} title={category === 'class' ? 'Class Feats' : 'Dedications'} />)
  expect(render('class')).not.toContain('Spellshot Dedication')
  expect(render('archetype')).toContain('Spellshot Dedication')
  expect(render('archetype')).not.toContain('<span>L02 Dedication</span>')
  expect(render('archetype')).toContain('Level 02')
})

it('counts granted feats alongside filled and empty slots in Skill and General headings', () => {
  const skills = ['Ride', 'Quick Jump', 'Battle Medicine', "Crafter's Appraisal", 'Dubious Knowledge', 'Student of the Canon']
  const feat = (name: string, traits = ['General', 'Skill']): ContentEntry => ({
    id: name, systems: ['pf2e'], kind: 'feat', source: 'official', name, level: 1,
    traits, description: '', data: {}, effects: [], updatedAt: 0,
  })
  content.entries = [
    ...skills.map(name => feat(name)), feat('Shield Block', ['General']), feat('Untrained Improvisation', ['General']),
    { ...feat('Study'), kind: 'background', data: { feat: 'Student of the Canon' } },
    { ...feat('Shield Block'), id: 'fighter-shield-block', kind: 'classFeature', data: { class: 'Fighter' } },
  ]
  const c: Character = {
    id: 'grants', systems: ['pf2e'], name: 'Test', level: 20, className: 'Fighter', background: 'Study',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: ['Rider', 'Hydraulic Pistons', "Officer's Medical Training", 'Eye for Treasure', 'Orc Warmask', 'Clever Improviser']
      .map(name => ({ name, type: 'Ancestry Feat', level: 1 })),
    equipment: [], lores: [], languages: [], entryIds: [],
    extraSlots: [{ category: 'skill', level: 1, count: 1 }], updatedAt: 0,
  }
  const before = JSON.stringify(c)
  const render = (character = c) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  const markup = render()
  expect(markup).toContain('<strong>Skill Feats</strong><span>6/17</span>')
  expect(markup).toContain('<strong>General Feats</strong><span>2/7</span>')
  for (const [category, count] of [['skill', '6/17'], ['general', '2/7']] as const) {
    const standalone = renderToStaticMarkup(<FeatSlots c={c} entries={content.entries} categories={[category]} save={() => {}} />)
    expect(standalone).toContain(`Feat slots ${count}</h4>`)
  }
  const selected: Character = { ...c, feats: [...c.feats,
    { name: 'Shield Block', type: 'General Feat', level: 3, slot: 'general:3:0' }] }
  expect(render(selected)).toContain('<strong>General Feats</strong><span>2/6</span>')
  expect(render({ ...c, feats: c.feats.map(feat => ({ ...feat, takenLevel: 21 })) }))
    .toContain('<strong>Skill Feats</strong><span>1/12</span>')
  expect(JSON.stringify(c)).toBe(before)
})

it('lists Steady Balance as a granted skill feat for Uncanny Agility', () => {
  const steady: ContentEntry = { id: 'steady', systems: ['pf2e'], kind: 'feat', source: 'official', name: 'Steady Balance', level: 1,
    traits: ['General', 'Skill'], description: '', data: {}, effects: [], updatedAt: 0 }
  content.entries = [steady]
  const c: Character = { id: 'ua', systems: ['pf2e'], name: 'Test', level: 1, className: 'Fighter', ancestry: 'Tengu',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Uncanny Agility', type: 'Ancestry Feat', level: 1 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<FeatSlots c={c} entries={content.entries} categories={['skill']} save={() => {}} />)
  expect(markup).toContain('Steady Balance')
})

it('shows Witchwarper anchor selection alongside class choices even without a paradox', () => {
  content.entries = []
  const c: Character = { id: 'anchor', systems: ['sf2e'], name: 'Test', level: 1, className: 'Witchwarper',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  const markup = render(c)
  expect(markup).toContain('aria-label="Anchor feat"')
  expect(markup.indexOf('aria-label="Anchor feat"')).toBeLessThan(markup.indexOf('aria-label="L01 Class feat"'))
  expect(render({ ...c, subclass: 'Analyst', witchwarper: { anchor: 'Focal Point' } }))
    .toContain('Focal Point')
  expect(render({ ...c, className: 'Mystic' })).not.toContain('aria-label="Anchor feat"')
  const save = vi.fn()
  const tree = WitchwarperAnchor({ c: { ...c, witchwarper: { coreMemorySkill: 'Computers' } }, entries: [], save })!
  const select = tree
  if (!isValidElement<Parameters<typeof ClassChoiceSlot>[0]>(select)) throw new Error('Anchor selector missing')
  expect(select.props.options).toEqual(['Core Memories', 'Focal Point', 'Tangible Object'])
  select.props.onChange('Core Memories')
  expect(save).toHaveBeenCalledWith({ witchwarper: { anchor: 'Core Memories', coreMemorySkill: 'Computers' } })
  select.props.onChange('')
  expect(save).toHaveBeenLastCalledWith({ witchwarper: { anchor: undefined, coreMemorySkill: 'Computers' } })
})

it('keeps deity Lore in the Skills picker and normalizes legacy Acolyte variants', () => {
  content.entries = [{
    id: 'acolyte', systems: ['pf2e'], kind: 'background', source: 'official', name: 'Acolyte', level: 1,
    traits: [], description: 'Trained in Religion and Scribing Lore.', effects: [], updatedAt: 0,
    data: { skill: 'Religion, Scribing Lore', feat: 'Student of the Canon' },
  }]
  const c: Character = {
    id: 'acolyte', systems: ['pf2e'], name: 'Test', level: 1, background: 'Acolyte',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} deityLores={['Zon-Shelyn Lore']} onClose={() => {}} />)
  const picker = markup.match(/<select aria-label="Common Lore"[\s\S]*?<\/select>/)?.[0] ?? ''
  expect(picker).toContain('>Zon-Shelyn Lore</option>')
  const saved = renderToStaticMarkup(<CharacterBuilder character={{ ...c, background: 'Acolyte (Zon-Shelyn Lore)' }}
    onClose={() => {}} />)
  expect(saved).toContain('<option value="Acolyte" selected="">Acolyte</option>')
  expect(saved).toContain('Trained in Religion and Scribing Lore.')
  expect(saved).not.toContain('Acolyte (Zon-Shelyn Lore)')
})

it('shows a Cultist deity variant from the catalog without a selected character deity', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  content.entries = hits.filter(hit => hit._source?.name === 'Cultist' && hit._source?.category === 'background'
    || hit._source?.name === 'Sarenrae' && hit._source?.category === 'deity')
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  onTestFinished(() => { content.entries = [] })
  const character: Character = { id: 'cultist', systems: ['pf2e'], name: 'Test', level: 1, background: 'Cultist',
    backgroundLores: { Cultist: ['Sarenrae Lore'] },
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  expect(markup).toContain('<option value="Cultist (Sarenrae Lore)" selected="">Cultist (Sarenrae Lore)</option>')
  const lorePicker = markup.match(/<select aria-label="Cultist Lore 1"[\s\S]*?<\/select>/)?.[0] ?? ''
  expect(lorePicker).toContain('<option value="Sarenrae Lore" selected="">Sarenrae Lore</option>')
  expect(lorePicker).not.toContain('disabled="">Sarenrae Lore')
})

it.each(['Scout', 'Nomad'])('shows saved %s Lore as a background variant without a separate skill picker', name => {
  content.entries = [{
    id: 'scout', systems: ['pf2e'], kind: 'background', source: 'official', name, level: 1,
    traits: [], description: '', effects: [], updatedAt: 0,
    data: { skill: 'Survival, Lore related to one terrain you scouted in (such as Forest Lore or Cavern Lore).' },
  }]
  const c: Character = { id: 'scout', systems: ['pf2e'], name: 'Test', level: 1, background: name,
    backgroundTerrainLore: { [name]: 'Forest' },
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain(`<span>${name} (Forest Lore)</span>`)
  const variant = name === 'Nomad' ? 'Nomad (Forest)' : `${name} (Forest Lore)`
  expect(markup).toContain(`<option value="${variant}" selected="">${variant}</option>`)
  expect(markup).not.toContain(`aria-label="${name} terrain Lore"`)
  expect(renderToStaticMarkup(<CharacterBuilder character={{ ...c, backgroundTerrainLore: undefined }} onClose={() => {}} />))
    .toContain(`<option value="${name}" selected="">${name}</option>`)
  if (name === 'Nomad') {
    const saved = { ...c, backgroundTerrainLore: undefined, backgroundLores: { Nomad: ['Volcanic Lore'] } }
    expect(renderToStaticMarkup(<CharacterBuilder character={saved} onClose={() => {}} />))
      .toContain('<option value="Nomad (Volcanic)" selected="">Nomad (Volcanic)</option>')
  }
})

it('shows background rules inline and keeps ancestry and background boost choices in Ability Scores', () => {
  content.entries = [
    { id: 'human', systems: ['pf2e'], kind: 'ancestry', source: 'official', name: 'Human', level: 1,
      traits: [], description: '', data: { attribute: 'Two free ability boosts' }, effects: [], updatedAt: 0 },
    { id: 'acrobat', systems: ['pf2e'], kind: 'background', source: 'official', name: 'Acrobat', level: 1,
      traits: [], description: 'You earned your pay by performing as an acrobat.', data: {
        attribute: 'Strength or Dexterity, Free', skill: 'Acrobatics, Circus Lore', feat: 'Steady Balance', sourceBook: 'Player Core',
      }, effects: [], updatedAt: 0 },
  ]
  const c: Character = { id: 'background-rules', systems: ['pf2e'], name: 'Test', level: 1, ancestry: 'Human', background: 'Acrobat',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, boosts: {},
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    const ability = markup.slice(markup.indexOf('<strong>Ability Scores</strong>'), markup.indexOf('<strong>Ancestry</strong>'))
    const ancestry = markup.slice(markup.indexOf('<strong>Ancestry</strong>'), markup.indexOf('<strong>Background</strong>'))
    const background = markup.slice(markup.indexOf('<strong>Background</strong>'), markup.indexOf('<strong>Class</strong>'))
    expect(ability).toContain('Ancestry Boosts')
    expect(ability).toContain('Background Boosts')
    expect(ancestry).not.toContain('Ancestry Boosts')
    expect(background).not.toContain('Background Boosts')
    expect(background).toContain('You earned your pay by performing as an acrobat.')
    expect(background).toContain('Attribute boosts: Strength or Dexterity, Free.')
    expect(background).toContain('Trained skills: Acrobatics, Circus Lore.')
    expect(background).toContain('Granted skill feat: Steady Balance.')
    expect(background).toContain('<small>Player Core</small>')
  } finally { content.entries = [] }
})

it('shows a saved Test-Subject adaptation in the heritage picker', () => {
  content.entries = []
  const c: Character = { id: 'ysoki', systems: ['sf2e'], name: 'Test', level: 1, ancestry: 'Ysoki',
    heritage: 'Test-Subject Ysoki', testSubjectAdaptation: 'Extra Limbs',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).not.toContain('aria-label="Test-Subject adaptation"')
  expect(markup).toContain('Test-Subject Ysoki (Extra Limbs)')
  expect(renderToStaticMarkup(<CharacterBuilder character={{ ...c, heritage: undefined }} onClose={() => {}} />))
    .not.toContain('aria-label="Test-Subject adaptation"')
})

it('shows selected ancestry and heritage descriptions inline in order without source headers or raw metadata', () => {
  content.entries = [
    { id: 'halfling', systems: ['sf2e'], kind: 'ancestry', source: 'official', name: 'Halfling', level: 0,
      traits: [], description: 'Full ancestry introduction.\n\nComplete final paragraph.', data: { hp: 6, attribute: 'Dexterity, Wisdom, Free' },
      effects: [], updatedAt: 0 },
    { id: 'gutsy', systems: ['sf2e'], kind: 'heritage', source: 'official', name: 'Gutsy Halfling', level: 0,
      traits: ['Halfling'], description: 'Gutsy Halfling\n\nSource Galactic Ancestries pg. 72\n\nComplete heritage benefit.',
      data: {}, effects: [], updatedAt: 0 },
  ]
  const c: Character = { id: 'ancestry-rules', systems: ['sf2e'], name: 'Test', level: 1, ancestry: 'Halfling', heritage: 'Gutsy Halfling',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const section = (character: Character) => {
    const markup = renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
    return markup.slice(markup.indexOf('<strong>Ancestry</strong>'), markup.indexOf('<strong>Background</strong>'))
  }
  try {
    const markup = section(c)
    expect(markup).toContain('<strong>Halfling:</strong> Full ancestry introduction.')
    expect(markup).toContain('<p><strong>Halfling:</strong> Full ancestry introduction. Complete final paragraph.</p>')
    expect(markup).toContain('<strong>Gutsy Halfling:</strong> Complete heritage benefit.')
    expect(markup.indexOf('aria-label="Halfling"')).toBeLessThan(markup.indexOf('aria-label="Gutsy Halfling"'))
    expect(markup).not.toContain('Source Galactic Ancestries')
    expect(markup).not.toContain('hp: 6')
    expect(markup).toContain('Attribute Boosts')
    expect(section({ ...c, heritage: undefined })).not.toContain('Complete heritage benefit.')
    expect(section({ ...c, ancestry: undefined, heritage: undefined })).not.toContain('ancestry-entry')
  } finally { content.entries = [] }
})

it('shows cosmic and biotech traits from Cyborg upgrades instead of tech', () => {
  content.entries = []
  const c: Character = { id: 'cyborg', systems: ['sf2e'], name: 'Test', level: 13, ancestry: 'Ysoki',
    heritage: 'Test-Subject Ysoki', testSubjectAdaptation: 'Cybernetic Augmentation',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Eva Module', type: 'Ancestry Feat', level: 1 },
      { name: 'Biotech Os Upgrade', type: 'Ancestry Feat', level: 9 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain('>Biotech trait</a>')
  expect(markup).toContain('>Cosmic trait</a>')
  expect(markup).not.toContain('>Tech trait</a>')
  const original = renderToStaticMarkup(<CharacterBuilder character={{ ...c, feats: [] }} onClose={() => {}} />)
  expect(original).toContain('>Tech trait</a>')
  expect(original).not.toContain('>Biotech trait</a>')
})

it('shows Cyborg traits and its integrated comm unit without the optional house rule', () => {
  const previous = getSettings().cyborgTestSubject
  const c: Character = { id: 'cyborg', systems: ['sf2e'], name: 'Test', level: 1, ancestry: 'Human', heritage: 'Cyborg',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    content.entries = []
    updateSettings({ cyborgTestSubject: false })
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(markup).toContain('>Cyborg trait</a>')
    expect(markup).toContain('>Tech trait</a>')
    expect(markup).toContain('Comm Unit')
    expect(markup).toMatch(/aria-label="Augmentations"[\s\S]*?Comm Unit[\s\S]*?<\/section>/)
    expect(markup.match(/>Comm Unit <small>\(Cyborg\)<\/small><\/button>/g)).toHaveLength(1)
    expect(markup).not.toContain('Cyborg; integrated, thought-operated')
    expect(markup).toContain('aria-label="Augmentation capacity">0/8</small>')
    expect(renderToStaticMarkup(<CharacterBuilder character={{ ...c, heritage: undefined }} onClose={() => {}} />))
      .not.toContain('Cyborg; integrated, thought-operated')
  } finally { updateSettings({ cyborgTestSubject: previous }); content.entries = [] }
})

it('shows Cyborg benefits for Test-Subject Ysoki only when the house rule is enabled', () => {
  const previous = getSettings().cyborgTestSubject
  const c: Character = { id: 'test-subject', systems: ['sf2e'], name: 'Test', level: 1, ancestry: 'Ysoki',
    heritage: 'Test-Subject Ysoki', testSubjectAdaptation: 'Cybernetic Augmentation',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    content.entries = []
    updateSettings({ cyborgTestSubject: true })
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(markup).toContain('>Cyborg trait</a>')
    expect(markup).toContain('>Tech trait</a>')
    expect(markup).toContain('Comm Unit')
    expect(markup).toMatch(/aria-label="Augmentations"[\s\S]*?Comm Unit[\s\S]*?<\/section>/)
    expect(markup).toContain('aria-label="Augmentation capacity">0/8</small>')
    expect(markup).toContain('Test-Subject Ysoki (Cybernetic Augmentation)')
    updateSettings({ cyborgTestSubject: false })
    const disabled = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(disabled).not.toContain('>Cyborg trait</a>')
    expect(disabled).not.toContain('Comm Unit')
    expect(disabled).toContain('aria-label="Augmentation capacity">0/4</small>')
  } finally { updateSettings({ cyborgTestSubject: previous }); content.entries = [] }
})

it("keeps Officer's Medical Training grant text out of the Skill Feats summary", () => {
  content.entries = []
  const c: Character = { id: 'officer', systems: ['pf2e'], name: 'Test', level: 1, className: 'Commander',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: "Officer's Medical Training", type: 'Class Feat', level: 1, slot: 'class:1:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toMatch(/<strong>Skill Feats<\/strong><span>\d+\/\d+<\/span>/)
  expect(markup).not.toContain('Battle Medicine granted')
})

it('shows persisted subclass choices and Starfinder subclass pickers', () => {
  const c: Character = { id: 'choices', systems: ['pf2e'], name: 'Test', level: 1, className: 'Investigator', subclass: 'Empiricism',
    subclassSkillChoices: { 'Investigator:Empiricism': 'Lore', 'Investigator:Empiricism:lore': 'Sailing Lore' },
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  content.entries = []
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain('aria-label="Clear Methodology"')
  expect(markup).toContain('Empiricism (Lore)')
  expect(markup).not.toContain('aria-label="Methodology skill"')
  expect(markup).toContain('aria-label="Methodology skill specialty"')
  expect(markup).toContain('value="Sailing"')
  content.entries = [{ id: 'guns-blazing', systems: ['sf2e'], kind: 'subclass', source: 'official',
    name: 'Guns Blazing', level: 1, traits: [], description: '', data: { class: 'Envoy' }, effects: [], updatedAt: 0 }]
  const sf = renderToStaticMarkup(<CharacterBuilder character={{ ...c, systems: ['sf2e'], className: 'Envoy', subclass: 'Guns Blazing' }} onClose={() => {}} />)
  expect(sf).toContain('aria-label="Clear Leadership style"')
  expect(sf).toContain('Guns Blazing')
  content.entries = []
})

it('shows Free Heart background selection in Background only while the feat is active', () => {
  const background: ContentEntry = { id: 'performer', kind: 'background', name: 'Performer', systems: ['pf2e'],
    source: 'official', level: 0, traits: [], description: 'Traveling performer.', data: { skill: 'Performance', feat: 'Fascinating Performance' }, effects: [], updatedAt: 0 }
  content.entries = [background]
  const c: Character = { id: 'free-heart', systems: ['pf2e'], name: 'Test', level: 1, ancestry: 'Elf',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Free Heart', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0', choice: 'Performer' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    const section = markup.slice(markup.indexOf('<strong>Background</strong>'), markup.indexOf('<strong>Class</strong>'))
    expect(section).toContain('aria-label="Free Heart background"')
    expect(section).toContain('Performer')
    expect(section).not.toContain('not its attribute boosts')
    expect(renderToStaticMarkup(<CharacterBuilder character={{ ...c, level: 0 }} onClose={() => {}} />))
      .not.toContain('aria-label="Free Heart background"')
  } finally { content.entries = [] }
})

it('labels Rogue subclass as Racket without duplicating the Versatile Racket Mastermind choice', () => {
  const racket: ContentEntry = { id: 'thief', systems: ['pf2e'], kind: 'subclass', source: 'official', name: 'Thief',
    level: 1, traits: [], description: '', data: { class: 'Rogue' }, effects: [], updatedAt: 0 }
  content.entries = [racket]
  const c: Character = { id: 'mastermind', systems: ['pf2e'], name: 'Test', level: 10, className: 'Rogue', subclass: 'Thief',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Versatile Racket', type: 'Class Feat', level: 10, slot: 'class:10:0', choice: 'Mastermind' }],
    rogueRacketSkills: { Mastermind: 'Religion' }, equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(markup).toContain('aria-label="Clear Racket"')
    expect(markup).not.toContain('aria-label="Subclass"')
    expect(markup).not.toContain('aria-label="Mastermind racket skill"')
  } finally { content.entries = [] }
})

it('shows Versatile Investigator methodology benefits and skill choices in Class', () => {
  const methods: ContentEntry[] = ['Forensic Medicine', 'Empiricism'].map(name => ({
    id: name, systems: ['pf2e'], kind: 'subclass', source: 'official', name, level: 1,
    traits: [], description: `${name} methodology benefits.`, data: { class: 'Investigator' }, effects: [], updatedAt: 0,
  }))
  content.entries = methods
  const c: Character = { id: 'versatile-investigator', systems: ['pf2e'], name: 'Test', level: 10,
    className: 'Investigator', subclass: 'Forensic Medicine',
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: 'Versatile Investigator', type: 'Class Feat', level: 10, slot: 'class:10:0', choice: 'Empiricism' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(markup).toContain('Empiricism Methodology (Versatile Investigator)')
    expect(markup).toContain('aria-label="Clear Methodology"')
    expect(markup).toContain('Forensic Medicine')
    expect(markup).not.toContain('aria-label="Empiricism methodology skill"')
  } finally { content.entries = [] }
})

it('shows Versatile Operative specialization choices and selected benefits in Class', () => {
  const feat: ContentEntry = { id: 'homebrew:versatile-operative', systems: ['sf2e'], kind: 'feat', source: 'homebrew',
    name: 'Versatile Operative', level: 10, traits: ['Operative', 'Class'], description: 'Choose a second specialization.',
    data: { class: 'Operative', feat_type: 'class' }, effects: [], updatedAt: 0 }
  const specializations: ContentEntry[] = ['Striker', 'Ghost'].map((name, index): ContentEntry => ({
    id: name, systems: ['sf2e' as const], kind: 'subclass', source: 'official', name, level: 1,
    traits: [], description: `${name} specialization benefits.`,
    data: { class: 'Operative', skill: index === 0 ? 'Athletics' : 'Deception' }, effects: [], updatedAt: 0,
  }))
  content.entries = [feat, ...specializations]
  const c: Character = { id: 'versatile-operative', systems: ['sf2e'], name: 'Test', level: 10,
    className: 'Operative', subclass: 'Striker',
    abilities: { str: 10, dex: 18, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Versatile Operative', type: 'Class Feat', level: 10, slot: 'class:10:0', choice: 'Ghost' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(markup).toContain('Ghost Exploit')
    expect(markup).toContain('Ghost Enhanced Exploit')
    expect(markup).not.toContain('specialization (Versatile Operative)')
    const selecting = renderToStaticMarkup(<CharacterBuilder character={{ ...c, feats: [{ ...c.feats[0], choice: undefined }] }}
      onClose={() => {}} />)
    expect(selecting).toContain('aria-label="Versatile Specialization choice"')
    expect(selecting).toContain('<option>Ghost</option>')
  } finally { content.entries = [] }
})

it('shows armor and weapon proficiency badges in their sections', () => {
  content.entries = []
  const c: Character = {
    id: 'armor-proficiency', systems: ['pf2e'], name: 'Test', level: 1, className: 'Wizard',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    shield: { id: 'shield', name: 'Steel Shield', hardness: 5, hp: 20, raised: false, damage: 0 },
  }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  const armor = markup.slice(markup.indexOf('<strong>Armor</strong>'), markup.indexOf('<strong>Augmentations</strong>'))
  const weapons = markup.slice(markup.indexOf('<strong>Weapons</strong>'))
  const defenseStart = markup.indexOf('<strong>Defense</strong>')
  const deityStart = markup.indexOf('<strong>Deity</strong>')
  expect(armor).toContain('<div class="prof-badges">')
  expect(armor).toContain('Add Armor')
  const weaponBadges = weapons.slice(weapons.indexOf('<div class="prof-badges">'), weapons.indexOf('Add Weapon'))
  for (const name of ['Advanced', 'Martial', 'Simple', 'Unarmed']) expect(weaponBadges).toContain(name)
  expect(weaponBadges).not.toContain('Unarmored')
  const defense = markup.slice(defenseStart, deityStart)
  expect(defense).not.toContain('class="prof-badges"')
  expect(defense).not.toContain('Add Armor')
  expect(defense).not.toContain('Equipped Steel Shield')
  const shield = markup.slice(markup.indexOf('<strong>Shield</strong>'), markup.indexOf('<strong>Skill Feats</strong>'))
  expect(shield).toContain('Equipped Steel Shield')
})

it('renders characters with many unrelated feats without blocking editor startup', () => {
  content.entries = []
  const c: Character = {
    id: 'many-feats', systems: ['pf2e'], name: 'Test', level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: Array.from({ length: 14 }, (_, index) => ({
      name: `Unrelated Feat ${index}`, type: 'General Feat', level: 1,
    })),
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }

  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain('<strong>Languages</strong>')
  expect(markup).toContain('1/2: Common')
  expect(markup).not.toContain('aria-label="Language slots note"')
  const telepath = renderToStaticMarkup(<CharacterBuilder character={{ ...c, systems: ['sf2e'], ancestry: 'Lashunta' }} onClose={() => {}} />)
  expect(telepath).toMatch(/<strong>Languages<\/strong><span>[^<]*Telepathy 30 feet/)
  const withIntelligence = renderToStaticMarkup(<CharacterBuilder character={{ ...c, abilities: { ...c.abilities, int: 12 } }} onClose={() => {}} />)
  expect(withIntelligence).toContain('aria-label="Language slots note"')
  expect(withIntelligence).toContain('+1 Intelligence')
})

it('shows the paired Bracelet of Empathy while a companion wears its collar', () => {
  const collar: ContentEntry = {
    id: 'empathy-collar', name: 'Collar of Empathy', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 9, traits: ['Companion'], description: '', data: { item_subcategory: 'Companion Items' }, effects: [], updatedAt: 0,
  }
  const worn = (name: string): ContentEntry => ({ ...collar, id: name, name, traits: [], data: { item_category: 'Worn Items' } })
  content.entries = [collar, worn('Azure Boots'), worn('Zephyr Cloak')]
  const c: Character = {
    id: 'empathy', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: 'Zephyr Cloak', qty: 1 }, { name: 'Azure Boots', qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    companions: [{ id: 'cat', type: 'Cat', name: 'Buddy', equipment: {
      Collar: { entryId: collar.id, name: collar.name, qty: 1 },
    } }],
  }
  try {
    const equipment = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
      .split('<strong>Equipment</strong>')[1].split('<strong>Formulae</strong>')[0]
    expect(equipment).toContain('Bracelet of Empathy (Young Cat (Buddy)) (Invested)')
    expect(equipment).toContain('1/10 Invested')
    expect(equipment.indexOf('Azure Boots')).toBeLessThan(equipment.indexOf('Bracelet of Empathy'))
    expect(equipment.indexOf('Bracelet of Empathy')).toBeLessThan(equipment.indexOf('Zephyr Cloak'))
    expect(equipment).not.toContain('paired with')
    expect(equipment).not.toContain('Paired companion equipment')
    const multiple = { ...c, companions: [...c.companions!, { ...c.companions![0], id: 'other', name: 'Clover' }] }
    const multipleEquipment = renderToStaticMarkup(<CharacterBuilder character={multiple} onClose={() => {}} />)
    expect(multipleEquipment).toContain('Bracelet of Empathy (Young Cat (Buddy)) (Invested)')
    expect(multipleEquipment).toContain('Bracelet of Empathy (Young Cat (Clover)) (Invested)')
    expect(investedItemCount(multiple, content.entries)).toBe(1)
    const nimble = { ...c, level: 10, feats: [{ name: 'Incredible Companion', type: 'Class Feat', level: 10, choice: 'Nimble' }],
      companions: [{ ...c.companions![0], type: 'Sarkorian Direwolf', name: '' }] }
    expect(renderToStaticMarkup(<CharacterBuilder character={nimble} onClose={() => {}} />))
      .toContain('Bracelet of Empathy (Nimble Sarkorian Direwolf) (Invested)')
    const withoutCollar = { ...c, companions: [{ ...c.companions![0], equipment: undefined }] }
    expect(renderToStaticMarkup(<CharacterBuilder character={withoutCollar} onClose={() => {}} />))
      .not.toContain('Bracelet of Empathy')
  } finally { content.entries = [] }
})

it('counts one paired invested bracelet for an automatic companion collar', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: true })
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const hit = hits.find(value => value._source?.name === 'Collar of Empathy')!
  const collar = mapAonHit(hit, 'pf2e')!
  content.entries = [collar]
  const c: Character = { id: 'auto-collar', name: 'Test', systems: ['pf2e'], level: 9,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    companions: [{ id: 'bear', type: 'Bear', name: '' }] }
  expect(investedItemCount(c, content.entries)).toBe(1)
  const selected = { ...c, companions: [{ ...c.companions![0], equipment: {
    Collar: { entryId: collar.id, name: collar.name, qty: 1 },
  } }] }
  expect(investedItemCount(selected, content.entries)).toBe(1)
  expect(renderToStaticMarkup(<CharacterBuilder character={selected} onClose={() => {}} />))
    .toContain('Bracelet of Empathy (Young Bear) (Invested)')
  updateSettings({ automaticGear: false })
  expect(investedItemCount(c, content.entries)).toBe(0)
  expect(investedItemCount(selected, content.entries)).toBe(1)
})

it('imports druidic orders as subclass descriptions without adding a second primary picker', () => {
  const order = mapAonHit({ _id: 'druidic-order-8', _source: { category: 'druidic-order', name: 'Animal',
    markdown: 'Animal order description.' } }, 'pf2e')
  expect(order).toMatchObject({ kind: 'subclass', name: 'Animal', data: { class: 'Druid' }, description: 'Animal order description.' })
  content.entries = [order!]
  const c: Character = { id: 'druid', systems: ['pf2e'], name: 'Test', level: 1, className: 'Druid', order: 'Animal',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(markup).toContain('aria-label="Clear Druidic Order"')
    expect(markup).not.toContain('aria-label="Subclass"')
    expect(markup).toContain('Animal')
  } finally { content.entries = [] }
})

it('preserves an incompatible saved heritage as disabled rather than selectable or silently erased', () => {
  content.entries = [
    { id: 'human', kind: 'ancestry', name: 'Human' },
    { id: 'dwarf', kind: 'ancestry', name: 'Dwarf' },
    { id: 'underground', kind: 'heritage', name: 'Underground Dwarf' },
  ].map(entry => ({ ...entry, kind: entry.kind as ContentEntry['kind'], systems: ['pf2e'], source: 'official',
    level: 0, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }))
  const c: Character = {
    id: 'heritage-test', systems: ['pf2e'], name: 'Test', level: 1, ancestry: 'Human', heritage: 'Underground Dwarf',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(markup).toContain('Armor Class 10: show breakdown')
    expect(markup).toContain('value="Underground Dwarf" disabled="" selected="">Underground Dwarf (not available for this ancestry)</option>')
    expect(c.heritage).toBe('Underground Dwarf')
  } finally { content.entries = [] }
})

it('restores Pioneer protection and terrain choices and hides them for other heritages', () => {
  const c: Character = {
    id: 'pioneer', systems: ['sf2e'], name: 'Test', level: 1, ancestry: 'Human', heritage: 'Pioneer Human',
    pioneerEnvironment: 'Cold', pioneerTerrain: 'Forest',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const markup = renderToStaticMarkup(<CharacterBuilder character={JSON.parse(JSON.stringify(c))} onClose={() => {}} />)
  expect(markup).toContain('aria-label="Pioneer Human environmental protection"')
  expect(markup).toContain('<option selected="">Cold</option>')
  expect(markup).toContain('<option selected="">Forest</option>')
  expect(markup).toContain('Terrain Expertise (Forest) <small>(Pioneer Human)</small></button>')
  const other = renderToStaticMarkup(<CharacterBuilder character={{ ...c, heritage: 'Versatile Human' }} onClose={() => {}} />)
  expect(other).not.toContain('aria-label="Pioneer Human')
  expect(other).not.toContain('Terrain Expertise <small>(Pioneer Human)')
})

it('shows ancestry-specific Lore in Skills and feat-adjusted Bulk limits inside Gear', () => {
  content.entries = ['Ancestral Skills', 'Hardy Traveler'].map(name => ({
    id: name, systems: ['sf2e'], name, kind: 'feat', source: 'official', traits: ['Human'], data: {},
    level: name === 'Hardy Traveler' ? 9 : 1,
    description: name === 'Hardy Traveler' ? 'Increase your maximum and encumbered Bulk limits by 1.' : '',
    effects: [], updatedAt: 1,
  }))
  const c: Character = {
    id: 'human', systems: ['sf2e'], name: 'Test', level: 9, ancestry: 'Human',
    abilities: { str: 14, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: content.entries.map(feat => ({ name: feat.name, type: 'Ancestry Feat', level: feat.level, slot: `ancestry:${feat.level}:0` })),
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    for (const label of ['ancestry', 'heritage', 'background', 'class', 'deity'])
      expect(markup).not.toContain(`aria-label="Search ${label}"`)
    expect(markup).toContain('Human Lore')
    const gear = markup.slice(markup.indexOf('<strong>Equipment</strong>'), markup.indexOf('<strong>Formulae</strong>'))
    expect(gear).toContain('aria-label="Bulk limits"')
    expect(gear).toContain('Encumbered above <b>8</b> Bulk; maximum <b>13</b> Bulk.')
  } finally { content.entries = [] }
})

it('offers weapon creation in the Weapons section', () => {
  const c: Character = {
    id: 'equipment', systems: ['pf2e'], name: 'Test', level: 1, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: 'Arrows', qty: 10 }, { name: 'Bolts', qty: 10 }, { name: 'Bullets', qty: 10 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  const equipment = markup.slice(markup.indexOf('<strong>Equipment</strong>'), markup.indexOf('<strong>Formulae</strong>'))
  const weapons = markup.slice(markup.indexOf('<strong>Weapons</strong>'))
  expect(equipment).not.toContain('Add Weapon')
  expect(equipment).not.toContain('Add Armor')
  expect(weapons).toContain('Add Weapon')
  for (const name of ['Arrows', 'Bolts', 'Bullets']) {
    expect(equipment).toContain(`>${name}</button>`)
    expect(equipment).not.toContain(`<h4>${name}</h4>`)
  }
  expect(weapons).toContain('1 Weapon')
  expect(weapons).toContain('Fist')
  expect(markup).not.toContain('<strong>Offense</strong>')
})

it('shows carried bulk and shared hand usage in Equipment and Weapons headers', () => {
  content.entries = [{ id: 'sword', systems: ['pf2e'], kind: 'weapon', source: 'official', name: 'Sword',
    level: 0, traits: [], description: '', data: { hands: 1, bulk: 1, weapon_category: 'Martial', damage: '1d8 slashing' }, effects: [], updatedAt: 0 },
    { id: 'rope', systems: ['pf2e'], kind: 'item', source: 'official', name: 'Rope', level: 0, traits: [], description: '',
      data: { bulk: 2 }, effects: [], updatedAt: 0 },
    { id: 'shield', systems: ['pf2e'], kind: 'shield', source: 'official', name: 'Steel Shield', level: 0, traits: [], description: '',
      data: { bulk: 1 }, effects: [], updatedAt: 0 }]
  const c: Character = {
    id: 'headers', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: 'Rope', qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'sword', name: 'Sword', potency: 0, striking: 0, runes: [] }],
    shield: { id: 'shield', name: 'Steel Shield', hardness: 5, hp: 20, raised: false, damage: 0 },
  }
  try {
    const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
    const markup = render(c)
    expect(markup).toContain('<strong>Equipment</strong><span>1 Item, 04/10 Bulk, 2/2 Hands, 0/10 Invested</span>')
    expect(markup).toContain('<strong>Weapons</strong><span>3 Weapons, 2/2 Hands</span>')
    const unequipped = render({ ...c, shield: { ...c.shield!, equipped: false } })
    expect(unequipped).toContain('<strong>Equipment</strong><span>1 Item, 04/10 Bulk, 1/2 Hands, 0/10 Invested</span>')
    expect(unequipped).toContain('<strong>Weapons</strong><span>3 Weapons, 1/2 Hands</span>')
    const shield = markup.slice(markup.indexOf('<strong>Shield</strong>'), markup.indexOf('<strong>Skill Feats</strong>'))
    expect(shield).toContain('aria-label="Equipped Steel Shield (header)" checked=""')
  } finally { content.entries = [] }
})

it('counts worn invested equipment and runed armor in the Equipment header', () => {
  const item = (name: string, usage: string): ContentEntry => ({ id: name, name, kind: 'item',
    systems: ['pf2e'], source: 'official', level: 1, traits: ['Invested'], description: '', data: { usage }, effects: [], updatedAt: 0 })
  content.entries = [item('Magic Ring', 'worn ring'), item('Faith Tattoo', 'tattooed on the body'),
    item('Stored Amulet', 'held in 1 hand'),
    { ...item('Leather Armor', 'worn armor'), kind: 'armor', traits: [], data: { armor_category: 'Light' } }]
  const c: Character = { id: 'invested-count', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name: 'Magic Ring', qty: 2 }, { name: 'Faith Tattoo', qty: 1, group: 'Tattoos' },
      { name: 'Stored Amulet', qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    armors: [{ id: 'armor', name: 'Leather Armor', potency: 1, resilient: 0, runes: [], worn: true }] }
  try {
    const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
    expect(render(c)).toContain('4/10 Invested')
    expect(render(c)).toContain('Magic Ring (Invested)')
    expect(render(c)).toContain('Faith Tattoo')
    expect(render(c)).not.toContain('Faith Tattoo (Invested)')
    expect(render(c)).toContain('Leather Armor (Invested)')
    expect(render(c)).not.toContain('Stored Amulet (Invested)')
    const otherArmor = { id: 'other', name: 'Other Armor', worn: true, potency: 0, resilient: 0, runes: [] }
    const otherWorn = { ...c, armors: [{ ...c.armors![0], worn: false }, otherArmor] }
    expect(render(otherWorn)).toContain('3/10 Invested')
    expect(render(otherWorn)).not.toContain('Leather Armor (Invested)')
    expect(render({ ...c, equipment: [{ name: 'Magic Ring', qty: 1, cheekQty: 1 }] })).not.toContain('Magic Ring (Invested)')
    expect(render({ ...c, systems: ['sf2e'] })).not.toContain('/10 Invested')
  } finally { content.entries = [] }
})

it('does not count generated attacks as carried bulk', () => {
  content.entries = [
    { id: 'sword', systems: ['pf2e'], kind: 'weapon', source: 'official', name: 'Sword', level: 0, traits: [], description: '', data: { bulk: 1 }, effects: [], updatedAt: 0 },
    { id: 'spear', systems: ['pf2e'], kind: 'weapon', source: 'official', name: 'Spear', level: 0, traits: [], description: '', data: { bulk: 2 }, effects: [], updatedAt: 0 },
    { id: 'armor', systems: ['pf2e'], kind: 'armor', source: 'official', name: 'Leather Armor', level: 0, traits: [], description: '', data: { bulk: 1 }, effects: [], updatedAt: 0 },
  ]
  const c: Character = {
    id: 'equipment-count', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [
      { id: 'w1', name: 'Sword', potency: 0, striking: 0, runes: [] },
      { id: 'w2', name: 'Spear', potency: 0, striking: 0, runes: [] },
      { id: 'supplemental:haft-striker-stance', name: 'Haft Striker Stance', potency: 0, striking: 0, runes: [] },
      { id: 'supplemental:fist', name: 'Fist', potency: 0, striking: 0, runes: [] },
      { id: 'sf2e:solarian:solar-weapon', name: 'Solar Weapon', potency: 0, striking: 0, runes: [] },
    ],
    armors: [{ id: 'armor', name: 'Leather Armor', potency: 0, resilient: 0, runes: [], worn: true }],
  }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(markup).toMatch(/<strong>Equipment<\/strong><span>\d+ Items?, 04\/10 Bulk,/)
  } finally { content.entries = [] }
})

it('does not count legacy equipment weapons and armor twice', () => {
  content.entries = [
    { id: 'legacy-sword', systems: ['pf2e'], kind: 'weapon', source: 'official', name: 'Sword',
      level: 0, traits: [], description: '', data: { hands: 1, bulk: 1 }, effects: [], updatedAt: 0 },
    { id: 'legacy-armor', systems: ['pf2e'], kind: 'armor', source: 'official', name: 'Leather Armor',
      level: 0, traits: [], description: '', data: { ac: 1, bulk: 1 }, effects: [], updatedAt: 0 },
  ]
  const c: Character = {
    id: 'legacy-equipment-count', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: 'Sword', qty: 1 }, { name: 'Leather Armor', qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  try {
    expect(renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />))
      .toMatch(/<strong>Equipment<\/strong><span>\d+ Items?, 02\/10 Bulk,/)
  } finally { content.entries = [] }
})

it.each([
  { className: 'Barbarian', dedicationLevel: undefined, visible: true },
  { className: 'Ranger', dedicationLevel: 2, visible: true },
  { className: 'Ranger', dedicationLevel: undefined, visible: false },
  { className: 'Ranger', dedicationLevel: 6, visible: false },
])('puts eligible Rage control in Class header: $className, dedication $dedicationLevel', ({ className, dedicationLevel, visible }) => {
  content.entries = []
  const c: Character = { id: 'rage-header', systems: ['pf2e'], name: 'Test', level: 4, className, raging: true,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: dedicationLevel === undefined ? [] : [{ name: 'Barbarian Dedication', type: 'Archetype Feat', level: dedicationLevel }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  const classSection = markup.slice(markup.indexOf('<strong>Class</strong>'), markup.indexOf('<strong>Defense</strong>'))
  const classHeader = classSection.slice(0, classSection.indexOf('</summary>'))
  const offense = markup.slice(markup.indexOf('<strong>Weapons</strong>'))
  const defense = markup.slice(markup.indexOf('<strong>Defense</strong>'), markup.indexOf('<strong>Deity</strong>'))
  expect(classHeader.includes('aria-label="Rage active" checked=""')).toBe(visible)
  expect(classSection.slice(classSection.indexOf('</summary>'))).not.toContain('aria-label="Rage active"')
  expect(offense).not.toContain('aria-label="Rage active"')
  expect(defense).not.toContain('aria-label="Rage active"')
})

it('separates prepared potions from other crafted items and preserves Oils', () => {
  const potion: ContentEntry = { id: 'healing', name: 'Healing Potion', kind: 'item',
    systems: ['pf2e'], source: 'official', level: 1, traits: ['Potion', 'Consumable'],
    description: '', data: {}, effects: [], updatedAt: 0 }
  const oil: ContentEntry = { ...potion, id: 'oil', name: 'Blessed Oil', traits: ['Oil', 'Consumable'] }
  content.entries = [potion, oil]
  const c: Character = { id: 'potions', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [],
    dailyItemPreparations: { cauldron: [
      { entryId: potion.id, name: potion.name, quantity: 2, remaining: 2 },
      { entryId: oil.id, name: oil.name, quantity: 1, remaining: 1 },
    ] }, lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    const oils = markup.slice(markup.indexOf('<strong>Oils</strong>'), markup.indexOf('<strong>Formulae</strong>'))
    const potions = markup.slice(markup.indexOf('<strong>Potions</strong>'), markup.indexOf('<strong>Shield</strong>'))
    expect(potions).toContain('2 Items')
    expect(potions).toContain('Roll Healing Potion: Healing')
    expect(potions).not.toContain('Use crafted')
    expect(potions).not.toContain('Blessed Oil')
    expect(oils).toContain('Use crafted Blessed Oil')
    expect(oils).not.toContain('Healing Potion')
    expect(markup.match(/Roll Healing Potion: Healing/g)).toHaveLength(1)
    const prepared = renderToStaticMarkup(<CharacterBuilder character={{ ...c, className: 'Witch', level: 20,
      feats: [{ name: 'Cauldron', type: 'Class Feat', level: 1 }, { name: 'Double, Double', type: 'Class Feat', level: 10 }],
      cauldronFormulaChoices: [potion.name, oil.name],
      spellcasting: { ability: 'int', tradition: 'Arcane', rank: 4, slots: {} },
      dailyItemPreparations: { cauldron: [
        { entryId: potion.id, name: potion.name, quantity: 4, remaining: 4 },
        { entryId: oil.id, name: oil.name, quantity: 1, remaining: 1 },
      ] },
    }} onClose={() => {}} />)
    expect(prepared).toContain('<strong>Potions</strong><span>5/6 Prepared</span>')
    const empty = renderToStaticMarkup(<CharacterBuilder character={{ ...c, dailyItemPreparations: {} }} onClose={() => {}} />)
    expect(empty).not.toContain('<strong>Potions</strong>')
  } finally {
    content.entries = []
  }
})

it('orders equipment groups alphabetically and separates grafts and tattoos from other equipment', () => {
  const item = (name: string, category: string): ContentEntry => ({ id: name, name, kind: 'item',
    systems: ['pf2e'], source: 'official', level: 1, traits: [], description: '', data: { item_category: category }, effects: [], updatedAt: 0 })
  content.entries = [item('Caligni Eyes', 'Grafts'), item('Spider Lily', 'Tattoos'), item('Rope', 'Adventuring Gear'),
    { ...item('Frag Grenade', 'Alchemical Items'), traits: ['Grenade'] },
    { ...item('Bestial Mutagen (Moderate)', 'Alchemical Items'), traits: ['Mutagen'] },
    { ...item('Juggernaut Mutagen (Lesser)', 'Alchemical Items'), traits: ['Mutagen'] },
    { ...item('Juggernaut Mutagen (Moderate)', 'Alchemical Items'), traits: ['Mutagen'] },
    { ...item('Quicksilver Mutagen (Moderate)', 'Alchemical Items'), traits: ['Mutagen'] },
    { ...item('Acid Flask (Lesser)', 'Alchemical Items'), traits: ['Bomb'] },
    { ...item("Alchemist's Fire (Lesser)", 'Alchemical Items'), traits: ['Bomb'] },
    { ...item('Ghost Charge', 'Alchemical Items'), traits: ['Bomb'] },
    { ...item('Black Adder Venom', 'Alchemical Items'), traits: ['Poison', 'Injury'] }]
  const c: Character = { id: 'equipment-order', systems: ['pf2e', 'sf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: ['Poison Weapon', 'Cheek Pouches', 'Gadget Specialist', 'Grenade Specialist', 'Munitions Crafter']
      .map(name => ({ name, type: 'Class Feat', level: 1 })),
    equipment: [...['Spider Lily', 'Rope', 'Caligni Eyes', 'Arrows', 'Bolts', 'Bullets', 'Black Adder Venom', 'Bestial Mutagen (Moderate)',
      'Juggernaut Mutagen (Lesser)']
      .map(name => ({ name, qty: 1 })), { name: 'Frag Grenade', qty: 1, group: 'Other equipment' },
      { name: 'Juggernaut Mutagen (Moderate)', qty: 2 }, { name: 'Quicksilver Mutagen (Moderate)', qty: 3 },
      { name: 'Acid Flask (Lesser)', qty: 3 }, { name: "Alchemist's Fire (Lesser)", qty: 2, group: 'Other equipment' },
      { name: 'Ghost Charge', qty: 3, group: 'Other equipment' }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    const equipment = markup.slice(markup.indexOf('<strong>Equipment</strong>'), markup.indexOf('<strong>Formulae</strong>'))
    const shield = markup.slice(markup.indexOf('<strong>Shield</strong>'), markup.indexOf('<strong>Skill Feats</strong>'))
    const headers = [...equipment.matchAll(/<h4>([^<]+)(?:<small\b[^>]*>[^<]*<\/small>)?<\/h4>/g)].map(match => match[1].trim())
    expect(headers).toEqual(['Other equipment', 'Rings'])
    expect(equipment).not.toContain('Cheek Pouches')
    expect(equipment).not.toContain('Store in cheek pouch')
    expect(equipment).not.toContain('Caligni Eyes')
    const grafts = markup.slice(markup.indexOf('<strong>Grafts</strong>'), markup.indexOf('<strong>Grenades</strong>'))
    expect(grafts).toContain('Caligni Eyes')
    const tattoos = markup.slice(markup.indexOf('<strong>Tattoos</strong>'), markup.indexOf('<strong>Weapons</strong>'))
    expect(tattoos).toContain('Spider Lily')
    expect(tattoos).toMatch(/<button type="button" aria-haspopup="dialog">Spider Lily<\/button>/)
    expect(tattoos).toContain('>−</button>')
    const poisons = equipment.slice(equipment.indexOf('<h4>Other equipment</h4>'), equipment.indexOf('<h4>Rings</h4>'))
    expect(poisons).toContain('Black Adder Venom')
    expect(poisons).not.toContain('Poison Weapon')
    expect(poisons).not.toContain('Poison Weapon uses remaining')
    const withoutFeat = renderToStaticMarkup(<CharacterBuilder character={{ ...c, feats: [] }} onClose={() => {}} />)
    const poisonItems = withoutFeat.slice(withoutFeat.indexOf('<h4>Other equipment</h4>'), withoutFeat.indexOf('<h4>Rings</h4>'))
    expect(poisonItems).toContain('Black Adder Venom')
    expect(poisonItems).not.toContain('Poison Weapon')
    expect(equipment).not.toContain('Add Armor')
    expect(equipment).not.toContain('Add Shield')
    expect(shield).toContain('Add Shield')
    const withShield = renderToStaticMarkup(<CharacterBuilder character={{ ...c, shield: {
      id: 'steel', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, raised: false, equipped: false,
    } }} onClose={() => {}} />)
    const shieldCategory = withShield.slice(withShield.indexOf('<strong>Shield</strong>'), withShield.indexOf('<strong>Skill Feats</strong>'))
    expect(shieldCategory).toContain('Steel Shield')
    expect(shieldCategory).toContain('Change Shield')
    expect(shieldCategory).not.toContain('Add Shield')
    expect(equipment).not.toContain('Add Weapon')
    const grenades = markup.slice(markup.indexOf('<strong>Grenades</strong>'), markup.indexOf('<strong>Languages</strong>'))
    expect(grenades).toContain('Frag Grenade')
    expect(grenades).toContain('<span>0/2 Prepared</span>')
    expect(equipment.slice(equipment.indexOf('<h4>Other equipment</h4>'), equipment.indexOf('<h4>Rings</h4>')))
      .not.toContain('Frag Grenade')
    const mutagens = markup.slice(markup.indexOf('<strong>Mutagens</strong>'), markup.indexOf('<strong>Picture</strong>'))
    expect(mutagens).toContain('Bestial Mutagen (Moderate)')
    expect(mutagens).toContain('<span>7</span>')
    expect(mutagens).toMatch(/<button type="button" aria-haspopup="dialog">Bestial Mutagen \(Moderate\)<\/button>/)
    expect(equipment.slice(equipment.indexOf('<h4>Other equipment</h4>'), equipment.indexOf('<h4>Rings</h4>')))
      .not.toContain('Bestial Mutagen')
    expect(equipment).not.toContain('Bestial Mutagen')
    expect(mutagens).not.toContain('<h4>Mutagens</h4>')
    const bombs = markup.slice(markup.indexOf('<strong>Bombs</strong>'), markup.indexOf('<strong>Class</strong>'))
    expect(bombs).toContain("Alchemist&#x27;s Fire")
    expect(bombs).toContain('<span>8</span>')
    expect(bombs).not.toContain('aria-label="Add Bombs"')
    expect(markup).toContain('<span>1 Weapons,')
    expect(equipment).not.toContain("Alchemist&#x27;s Fire")
  } finally { content.entries = [] }
})

it('hides empty equipment categories while retaining the general equipment search', () => {
  content.entries = []
  const c: Character = { id: 'empty-equipment', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  for (const category of ['Rings', 'Other equipment']) {
    expect(markup).toContain(`aria-label="Add ${category}" title="Add ${category}" aria-expanded="false"`)
    if (category !== 'Other equipment') expect(markup).not.toContain(`aria-label="Search ${category.toLowerCase()}"`)
  }
  for (const category of ['Mask', 'Neck', 'Boots', 'Belt', 'Handwraps']) expect(markup).not.toContain(`<h4>${category}</h4>`)
  for (const category of ['Bombs', 'Crafted Items', 'Grenades', 'Mutagens', 'Scrolls', 'Spell Gems', 'Tattoos', 'Toolkits']) expect(markup).not.toContain(`<strong>${category}</strong>`)
  expect(markup).toContain('<strong>Grafts</strong><span>0</span>')
  expect(markup).toContain('aria-label="Add Grafts"')
  expect(markup).not.toContain('<h4>Grafts</h4>')
  expect(markup).not.toContain('do not impose body-slot limits')
  expect(markup).not.toContain('<h4>Worn Items</h4>')
  expect(c.equipment).toEqual([])
})

it('shows scroll and spell gem sections only while items remain', () => {
  const c: Character = { id: 'magic-items', systems: ['pf2e', 'sf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: '1st-rank Scroll', qty: 1 }, { name: '1st-rank spell gem', qty: 2 }],
    scrollAdeptPreparations: [{ spellId: 'fear', name: 'Fear', rank: 1 }],
    viperSpellGems: { 1: { spellId: 'delete', name: 'Delete' } },
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain('<strong>Scrolls</strong><span>2 Items</span>')
  expect(markup).toContain('<strong>Spell Gems</strong><span>3 Items</span>')
  const empty = renderToStaticMarkup(<CharacterBuilder character={{ ...c, equipment: [],
    scrollAdeptPreparations: [{ ...c.scrollAdeptPreparations![0]!, used: true }],
    viperSpellGems: { 1: { ...c.viperSpellGems![1], used: true } } }} onClose={() => {}} />)
  expect(empty).not.toContain('<strong>Scrolls</strong>')
  expect(empty).not.toContain('<strong>Spell Gems</strong>')
})

it('counts crafted consumables and scrolls separately and hides consumed categories', () => {
  const prepared = { entryId: 'item', name: 'Potion', quantity: 2, remaining: 2 }
  const c: Character = { id: 'crafting-items', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    dailyItemPreparations: { cauldron: [prepared], 'scroll-esoterica': [
      { entryId: 'fear', name: 'Fear', rank: 1, quantity: 1, remaining: 1 },
    ] } }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain('<strong>Crafted Items</strong><span>2</span>')
  expect(markup).toContain('<strong>Scrolls</strong><span>1 Item</span>')
  expect(markup).toContain('<strong>Equipment</strong><span>3 Items,')
  const empty = renderToStaticMarkup(<CharacterBuilder character={{ ...c, dailyItemPreparations: {
    cauldron: [{ ...prepared, remaining: 0 }], 'scroll-esoterica': [],
  } }} onClose={() => {}} />)
  expect(empty).not.toContain('<strong>Crafted Items</strong>')
  expect(empty).not.toContain('<strong>Scrolls</strong>')
})

it('shows a locked Storied Skin tattoo for an active Tattooed Historian without duplicating saved equipment', () => {
  const tattoo: ContentEntry = { id: 'skin', name: 'Storied Skin', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 3, traits: ['Tattoo', 'Magical'], description: 'Living History', data: { item_category: 'Tattoos' }, effects: [], updatedAt: 0 }
  content.entries = [tattoo]
  const c: Character = { id: 'historian', systems: ['pf2e'], name: 'Test', level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Tattooed Historian Dedication', type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => {
    const markup = renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
    return markup.slice(markup.indexOf('<strong>Tattoos</strong>'), markup.indexOf('<strong>Weapons</strong>'))
  }
  try {
    expect(render(c)).toMatch(/<button type="button" aria-haspopup="dialog">Storied Skin<\/button>/)
    expect(render(c)).toContain('<span>2</span>')
    expect(render(c)).not.toContain('−</button>')
    expect(c.equipment).toEqual([])
    expect(render({ ...c, level: 1 })).not.toContain('Storied Skin')
    expect(render({ ...c, feats: [] })).not.toContain('Storied Skin')
    const existing = { ...c, equipment: [{ name: 'Storied Skin', qty: 1 }] }
    expect(render(existing).match(/>Storied Skin<\/button>/g)).toHaveLength(1)
    expect(render(existing)).not.toContain('−</button>')
    expect(render({ ...existing, feats: [] })).toContain('−</button>')
    const additional = ['Agent of All Holds', 'Inked Panoply', 'Wrath of the Hold'].map((name, index) =>
      ({ name, type: 'Archetype Feat', level: 4 + 2 * index }))
    const advanced = { ...c, level: 10, feats: [...c.feats, ...additional] }
    expect(render(c)).toContain('<strong>Tattoos</strong>')
    expect(render({ ...advanced, feats: advanced.feats.slice(0, 2) })).toContain('<span>1/1 Free</span>')
    expect(render(advanced)).toContain('<span>2/2 Free</span>')
    expect(render({ ...advanced, level: 3 })).toContain('<strong>Tattoos</strong>')
    const picker = renderToStaticMarkup(<EquipmentSearch c={c} entries={[tattoo]} save={() => {}} category="Tattoos" />)
    expect(picker).toMatch(/aria-label="Add Storied Skin" disabled=""/)
  } finally { content.entries = [] }
})

it('derives the Shoanti Unifying Emblem from the chosen Quah Bond', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ shoantiUnifyingEmblem: true })
  const c: Character = { id: 'shoanti-emblem', systems: ['pf2e'], name: 'Test', level: 1, ancestry: 'Human', ethnicity: 'Shoanti',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Quah Bond', type: 'Ancestry Feat', level: 1, choice: 'Sklar-Quah' }], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  content.entries = hits.filter(hit => /^Unifying Emblem \(/.test(String(hit._source?.name)))
    .map(hit => mapAonHit(hit, 'pf2e')!)
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  expect(render(c)).not.toContain('aria-label="Unifying Emblem"')
  expect(render(c)).toContain('Unifying Emblem (Sklar-Quah)')
  expect(investedItemCount(c, content.entries)).toBe(1)
  expect(investedItemCount({ ...c, equipment: [{ name: 'Unifying Emblem (Sklar-Quah)', qty: 1 }] }, content.entries)).toBe(1)
  expect(investedItemCount({ ...c, ethnicity: 'Varisian' }, content.entries)).toBe(0)
  expect(investedItemCount({ ...c, feats: [] }, content.entries)).toBe(0)
  updateSettings({ shoantiUnifyingEmblem: false })
  expect(render(c)).not.toContain('Unifying Emblem (Sklar-Quah)')
  expect(investedItemCount(c, content.entries)).toBe(0)
})

it('marks free graft investments inside their buttons and shows remaining capacity', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: false })
  const item = (name: string): ContentEntry => ({ id: name, name, kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: ['Graft', 'Magical', 'Invested'], description: '', data: { item_category: 'Grafts' }, effects: [], updatedAt: 0 })
  content.entries = ['First Graft', 'Second Graft'].map(item)
  const c: Character = { id: 'grafter', systems: ['pf2e'], name: 'Test', level: 12, className: 'Alchemist', subclass: 'Mutagenist',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Grafted Dedication', type: 'Archetype Feat', level: 2 }],
    equipment: [{ name: 'First Graft', qty: 1 }, { name: 'Second Graft', qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  const html = render(c)
  expect(html).toContain('<strong>Grafts</strong><span>2, <span>2/3 Free</span></span>')
  expect(html).toMatch(/>First Graft \*<\/button>/)
  expect(html).toMatch(/>Second Graft \*<\/button>/)
  expect(investedItemCount(c, content.entries)).toBe(investedItemCount({ ...c, feats: [] }, content.entries) - 2)
  const fewer = render({ ...c, feats: [{ name: 'Grafted Body', type: 'General Feat', level: 1 }] })
  expect(fewer).toContain('<span>1/1 Free</span>')
  expect(fewer).toMatch(/>First Graft \*<\/button>/)
  expect(fewer).toMatch(/>Second Graft \(Invested\)<\/button>/)
})

it('shows Bristling Spines damage and a daily pip, with an extra pip from Finely Grown', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: false })
  content.entries = [{ id: 'spines', name: 'Bristling Spines (Moderate)', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 3, traits: ['Graft', 'Magical', 'Invested'], description: '', data: { item_category: 'Grafts' }, effects: [], updatedAt: 0 }]
  const c: Character = { id: 'spines', systems: ['pf2e'], name: 'Test', level: 6, className: 'Alchemist', subclass: 'Mutagenist',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name: 'Bristling Spines (Moderate)', qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  const html = render(c)
  expect(html).toContain('1 of 1 Bristling Spines uses remaining')
  expect(html).toContain('2d8')
  expect(html).toContain('DC 18 basic Reflex 15-Foot Cone; 2d8 Piercing')
  expect(html).toContain('DC 18')
  const tuned = render({ ...c, feats: [{ name: 'Finely Grown', type: 'Archetype Feat', level: 6, choice: 'Bristling Spines' }],
    dailyFeatUses: { 'Graft Bristling Spines 1': true } })
  expect(tuned).toContain('1 of 2 Bristling Spines uses remaining')
  expect(tuned).toContain('Restore Bristling Spines use 1')
})

it('shows Toxic Blood poison damage and its fixed Fortitude DC as a rollable graft', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: false })
  content.entries = [{ id: 'toxic-blood', name: 'Toxic Blood', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 9, traits: ['Graft', 'Invested', 'Magical', 'Poison'], description: '',
    data: { item_category: 'Grafts' }, effects: [], updatedAt: 0 }]
  const c: Character = { id: 'toxic-blood', systems: ['pf2e'], name: 'Test', level: 9, className: 'Alchemist',
    subclass: 'Mutagenist', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: 'Toxic Blood', qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const html = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(html).toContain('aria-label="Roll Toxic Blood: Damage"')
  expect(html).toContain('DC 26 Fortitude; 2d6 Poison')
  expect(html).not.toContain('Toxic Blood (failure)')
  expect(html).not.toContain('Toxic Blood (critical failure)')
})

it.each([
  ["Aurochs' Might Tattoo", 'DC 24 Fortitude; 2d6 Bludgeoning'],
  ["Moderate Aurochs' Might Tattoo", 'DC 30 Fortitude; 4d6 Bludgeoning'],
  ["Greater Aurochs' Might Tattoo", 'DC 38 Fortitude; 6d6 Bludgeoning'],
  ['Arctic Vigor (Greater)', 'DC 34 Fortitude 20-Foot Burst; 12d6 Cold'],
  ['Volcanic Vigor', 'DC 27 Reflex 5-Foot Cylinder; 7d6 Fire'],
  ['Volcanic Vigor (Greater)', 'DC 34 Reflex 10-Foot x 60-Foot Cylinder; 12d6 Fire'],
  ['Nemesis Name', 'DC 26 basic Will; 3d6 Mental'],
  ['Venomed Tongue', 'On successful Deception; 2d6 Persistent Poison'],
  ['Greater Cleft Head Marking', '2d6 Precision'],
] as const)('shows %s damage formula and save DC on its tattoo row', (name, formula) => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: false })
  content.entries = [{ id: name, name, kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: ['Tattoo', 'Magical', 'Invested'], description: '',
    data: { item_category: 'Tattoos' }, effects: [], updatedAt: 0 }]
  const c: Character = { id: name, systems: ['pf2e'], name: 'Test', level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name, qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const html = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(html).toContain(formula)
})

it('shows Tomb Jelly contact damage as a rollable graft effect', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: false })
  content.entries = [{ id: 'tomb-jelly', name: 'Tomb Jelly', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 5, traits: ['Graft', 'Invested', 'Magical'], description: '',
    data: { item_category: 'Grafts' }, effects: [], updatedAt: 0 }]
  const c: Character = { id: 'tomb-jelly', systems: ['pf2e'], name: 'Test', level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name: 'Tomb Jelly', qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const html = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(html).toContain('On creature touch while active; 1d6 Acid')
})

it('marks tattoos using free investment and displays used and total slots', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ automaticGear: false, historianEyeSlash: true })
  const item = (name: string): ContentEntry => ({ id: name, name, kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: ['Tattoo', 'Magical', 'Invested'], description: '', data: { item_category: 'Tattoos' }, effects: [], updatedAt: 0 })
  content.entries = ['Storied Skin', 'Eye Slash (True)', 'Other Tattoo', 'Fourth Tattoo'].map(item)
  const feats = ['Tattooed Historian Dedication', 'Agent of All Holds', 'Inked Panoply',
    'Wrath of the Hold', "Infused with Belkzen's Might", "Inscribed with Elders' Deeds"]
    .map(name => ({ name, type: 'Archetype Feat', level: 2 }))
  const c: Character = { id: 'historian', systems: ['pf2e'], name: 'Test', level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats,
    equipment: [{ name: 'Other Tattoo', qty: 1 }, { name: 'Fourth Tattoo', qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  const tattoos = markup.slice(markup.indexOf('<strong>Tattoos</strong>'), markup.indexOf('<strong>Weapons</strong>'))
  expect(tattoos).toContain('<span>4, <span>3/3 Free</span></span>')
  expect(tattoos).toContain('<span>3/3 Free</span>')
  expect(tattoos).toContain('Eye Slash (True)')
  expect(tattoos).toMatch(/<button type="button" aria-haspopup="dialog">Eye Slash \(True\) \*<\/button>/)
  expect(tattoos).toMatch(/<button type="button" aria-haspopup="dialog">Other Tattoo \*<\/button>/)
  expect(tattoos).toMatch(/<button type="button" aria-haspopup="dialog">Fourth Tattoo \*<\/button>/)
  expect(tattoos.match(/>[^<]* \*<\/button>/g)).toHaveLength(3)
  expect(tattoos).not.toContain('class="source-note-trigger"')
  expect(tattoos).not.toContain('(Invested)')
  expect(investedItemCount(c, content.entries)).toBe(1)
  const fewer = renderToStaticMarkup(<CharacterBuilder character={{ ...c, equipment: [] }} onClose={() => {}} />)
  expect(fewer).toContain('<span>2/3 Free</span>')
})

it('counts equipped inventory, implant slots, armor, and prepared grenades in section headers', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ autorecognitionLens: true, automaticGear: false })
  const c: Character = { id: 'item-counts', systems: ['sf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Grenade Specialist', type: 'Class Feat', level: 1 }],
    equipment: [{ name: 'Rope', qty: 2 }],
    armors: [{ id: 'armor', name: 'Armor', potency: 0, resilient: 0, runes: [], worn: true }],
    augmentations: [{ id: 'blade1', entryId: 'bone-blade', name: 'Bone Blade', slot: 'standard' },
      { id: 'blade2', entryId: 'bone-blade', name: 'Bone Blade', slot: 'standard' }],
    grenadePreparations: ['Grenade A', 'Grenade B', 'Beyond limit'],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain('<strong>Armor</strong><span>Armor</span>')
  expect(markup).toContain('<strong>Augmentations</strong><span><small aria-label="Augmentation capacity">1/')
  expect(markup).toContain('<strong>Grenades</strong><span>2/2 Prepared</span>')
  expect(markup).toMatch(/<strong>Equipment<\/strong><span>2 Items, /)
  expect(markup).not.toContain('<strong>Toolkits</strong>')
})

it('excludes the granted lens from augmentation capacity in the character header', () => {
  const previous = getSettings()
  onTestFinished(() => { updateSettings(previous); content.entries = [] })
  updateSettings({ autorecognitionLens: true, automaticGear: false })
  const names = ['Hypernerves', 'Regenerative Rune Splice', 'Speed Suspension (Advanced)', 'Tangle Vine Germinator', 'Telepathy Node']
  const c: Character = { id: 'augmentation-capacity', systems: ['sf2e'], name: 'Test', level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Transgnomanist', type: 'Ancestry Feat', level: 5 }],
    augmentations: names.map(name => ({ id: name, entryId: name, name, slot: 'standard' })),
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  expect(render(c)).toContain('<strong>Augmentations</strong><span><small aria-label="Augmentation capacity">5/5')
  expect(render(c)).toContain('Autorecognition Lens')
  updateSettings({ autorecognitionLens: false })
  const featLens = { ...c, feats: [...c.feats, { name: 'Rat Retinal HUD', type: 'Ancestry Feat', level: 1 }] }
  expect(render(featLens)).toContain('<strong>Augmentations</strong><span><small aria-label="Augmentation capacity">5/5')
  expect(render(featLens)).toContain('Autorecognition Lens')
})

it('shows extra research field features at their unlocked levels', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  content.entries = hits.filter(hit => ['Alchemist', 'Bomber', 'Chirurgeon'].includes(String(hit._source?.name)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((entry): entry is ContentEntry => !!entry)
  const c: Character = { id: 'researcher', systems: ['pf2e'], name: 'Test', level: 12, className: 'Alchemist', subclass: 'Bomber',
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: 'Versatile Researcher', type: 'Class Feat', level: 12, choice: 'Chirurgeon' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
    const before = render(c)
    expect(before).toContain('Field Benefit (Chirurgeon)')
    expect(before).toContain('Field Vials (Chirurgeon)')
    expect(before).toContain('Field Discovery (Chirurgeon)')
    expect(before).toContain('Advanced Vials (Chirurgeon)')
    expect(before).not.toContain('Greater Field Discovery (Chirurgeon)')
    expect(render({ ...c, level: 13 })).toContain('Greater Field Discovery (Chirurgeon)')
    expect(render({ ...c, level: 11 })).not.toContain('Field Benefit (Chirurgeon)')
  } finally { content.entries = [] }
})

it('groups existing and selectable toolkits separately from other equipment', () => {
  const item = (name: string): ContentEntry => ({ id: name, name, kind: 'item', systems: ['sf2e'], source: 'official',
    level: 1, traits: [], description: '', data: { item_category: 'Adventuring Gear' }, effects: [], updatedAt: 0 })
  const entries = [item('Hacking Toolkit (Tactical)'), item('Medkit'), item('Rope')]
  const c: Character = { id: 'toolkits', systems: ['sf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: entries[0].name, qty: 1, group: 'Other equipment' }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  expect(equipmentGroupName(entries[0], entries[0].name, 'Other equipment')).toBe('Toolkits')
  const search = renderToStaticMarkup(<EquipmentSearch c={c} entries={entries} save={() => {}} category="Toolkits" />)
  expect(search).toContain('Add Hacking Toolkit (Tactical)')
  expect(search).toContain('Add Medkit')
  expect(search).not.toContain('Add Rope')
  content.entries = entries
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    const section = markup.slice(markup.indexOf('<strong>Toolkits</strong>'), markup.indexOf('<strong>Weapons</strong>'))
    expect(section).toContain('Hacking Toolkit (Tactical)')
    expect(section).toContain('<span>1</span>')
    expect(section).toMatch(/<button type="button" aria-haspopup="dialog">Hacking Toolkit \(Tactical\)<\/button>/)
    expect(section).toContain('>−</button>')
  } finally { content.entries = [] }
})

it('locks Alchemist Toolkit removal for Alchemists and Alchemical Crafting', () => {
  const toolkit: ContentEntry = { id: 'alchemist-toolkit', name: "Alchemist's Toolkit", kind: 'item',
    systems: ['pf2e'], source: 'official', level: 1, traits: [], description: '',
    data: { item_category: 'Adventuring Gear' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'alchemist-toolkit', systems: ['pf2e'], name: 'Test', level: 1, className: 'Alchemist',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name: toolkit.name, qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  content.entries = [toolkit]
  try {
    const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
    const alchemist = render(c).split('<strong>Toolkits</strong>')[1].split('<strong>Weapons</strong>')[0]
    const featUser = render({ ...c, className: 'Ranger', feats: [{ name: 'Alchemical Crafting', type: 'Skill Feat', level: 1 }] })
      .split('<strong>Toolkits</strong>')[1].split('<strong>Weapons</strong>')[0]
    const otherClass = render({ ...c, className: 'Ranger' }).split('<strong>Toolkits</strong>')[1].split('<strong>Weapons</strong>')[0]
    expect(alchemist).toContain("Alchemist&#x27;s Toolkit")
    expect(alchemist).not.toContain('>−</button>')
    expect(featUser).not.toContain('>−</button>')
    expect(otherClass).toContain('>−</button>')
  } finally { content.entries = [] }
})

it('locks and level-scales Snare Kit for Snare Crafting', () => {
  const kit: ContentEntry = { id: 'snare-kit', name: 'Snare Kit', kind: 'item', systems: ['pf2e'],
    source: 'official', level: 0, traits: [], description: 'Tools for creating snares.', data: { item_category: 'Adventuring Gear' },
    effects: [], updatedAt: 0 }
  const specialist: ContentEntry = { ...kit, id: 'snare-kit-specialist', name: 'Snare Kit (Specialist)', level: 3,
    description: 'A specialist snare kit gives you a +1 item bonus to the check.' }
  const c: Character = { id: 'snare-kit', systems: ['pf2e'], name: 'Test', level: 3, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Snare Crafting', type: 'Skill Feat', level: 1 }], equipment: [{ name: kit.name, qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  content.entries = [kit, specialist]
  try {
    const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
      .split('<strong>Toolkits</strong>')[1].split('<strong>Weapons</strong>')[0]
    const scaled = render(c)
    expect(scaled).toContain('Snare Kit (Specialist)')
    expect(scaled).toContain('+1 item bonus')
    expect(scaled).not.toContain('>−</button>')
    const basic = render({ ...c, level: 2 })
    expect(basic).toContain('>Snare Kit</button>')
    expect(basic).not.toContain('>−</button>')
    const unlocked = render({ ...c, feats: [] })
    expect(unlocked).toContain('>Snare Kit</button>')
    expect(unlocked).toContain('>−</button>')
    expect(c.equipment[0].name).toBe('Snare Kit')
  } finally { content.entries = [] }
})

it.each([['Commercial', 1], ['Tactical', 2]] as const)(
  'shows Quantum Multitool Appendage %s toolkit forms in Toolkits', (grade, bonus) => {
    const augmentation: ContentEntry = { id: 'tool', name: `Quantum Multitool Appendage (${grade})`,
      kind: 'item', systems: ['sf2e'], source: 'official', level: 7, traits: [], description: '',
      data: { item_category: 'Augmentations' }, effects: [], updatedAt: 0 }
    const c: Character = { id: 'multitool', systems: ['sf2e'], name: 'Test', level: 15,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
      augmentations: [{ id: 'installed', entryId: augmentation.id, name: augmentation.name, slot: 'standard' }] }
    content.entries = [augmentation]
    try {
      const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
      const toolkits = markup.slice(markup.indexOf('<strong>Toolkits</strong>'), markup.indexOf('<strong>Weapons</strong>'))
      expect(toolkits).toContain('Infiltrator&#x27;s Toolkit (Tactical)')
      expect(toolkits).toContain('Maker&#x27;s Toolkit (Tactical)')
      expect(toolkits).toContain('Repair Toolkit (Tactical)')
      expect(toolkits).toContain('<span>3</span>')
      expect(toolkits).toMatch(/<button type="button" aria-haspopup="dialog">Infiltrator&#x27;s Toolkit \(Tactical\)/)
      expect(toolkits).toMatch(/<button type="button" aria-haspopup="dialog">Maker&#x27;s Toolkit \(Tactical\)/)
      expect(toolkits).toMatch(/<button type="button" aria-haspopup="dialog">Repair Toolkit \(Tactical\)/)
      expect(toolkits).toContain(`Item bonus: +${bonus}.`)
      expect(toolkits).toContain('one toolkit at a time')
      expect(c.equipment).toEqual([])
    } finally { content.entries = [] }
  })

it('shows existing equipment stacks without quantity controls', () => {
  content.entries = []
  const c: Character = { id: 'equipment-counts', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: 'Rope', qty: 1 }, { name: 'Arrows', qty: 20 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const before = JSON.stringify(c)
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  const equipment = markup.split('<strong>Equipment</strong>')[1].split('<strong>Formulae</strong>')[0]
  expect(equipment).not.toContain('type="number"')
  expect(equipment).toContain('x20')
  expect(equipment).not.toContain('x1')
  expect(JSON.stringify(c)).toBe(before)
})

it('opens item details from saved equipment names without changing the stack', () => {
  const item: ContentEntry = { id: 'rope', name: 'Rope', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 0, traits: [], description: 'A strong length of braided rope.', data: { url: 'https://2e.aonprd.com/Equipment.aspx?ID=61' },
    effects: [], updatedAt: 0 }
  content.entries = [item]
  const c: Character = { id: 'equipment-details', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: 'Rope', qty: 2 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const before = JSON.stringify(c)
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
      .split('<strong>Equipment</strong>')[1].split('<strong>Formulae</strong>')[0]
    expect(markup).toMatch(/<button[^>]*aria-haspopup="dialog"[^>]*>Rope<\/button>/)
    expect(markup).toContain(item.description)
    expect(markup).toContain(String(item.data.url))
    expect(markup).toContain('x2')
    expect(JSON.stringify(c)).toBe(before)
  } finally { content.entries = [] }
})

it('reuses equipment group filtering while typing a search', () => {
  const boots: ContentEntry = { id: 'boots', name: 'Azure Boots', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: '', data: { usage: 'worn boots' }, effects: [], updatedAt: 0 }
  const hat: ContentEntry = { ...boots, id: 'hat', name: 'Azure Hat', data: { usage: 'worn headwear' } }
  const c: Character = { id: 'equipment-search', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = [boots, hat]
  const fits = vi.spyOn(equipmentGroups, 'equipmentGroupFitsGroup')
  function InspectSearch() {
    const tree = EquipmentSearch({ c, entries, save: () => {}, category: 'Boots' })
    const findInput = (node: ReactNode): { value?: string; onChange?: (event: unknown) => void } | undefined => {
      let found: { value?: string; onChange?: (event: unknown) => void } | undefined
      Children.forEach(node, child => {
        if (found || !isValidElement<{ children?: ReactNode; value?: string; onChange?: (event: unknown) => void }>(child)) return
        found = child.type === 'input' ? child.props : findInput(child.props.children)
      })
      return found
    }
    const input = findInput(tree)!
    if (input.value === '') input.onChange!({ target: { value: 'az' } })
    else if (input.value === 'az') input.onChange!({ target: { value: 'azu' } })
    return tree
  }
  try {
    const markup = renderToStaticMarkup(<InspectSearch />)
    expect(markup).toContain('Azure Boots')
    expect(markup).not.toContain('Azure Hat')
    expect(fits).toHaveBeenCalledTimes(2)
  } finally { fits.mockRestore() }
})

it.each([undefined, 'Boots'] as const)('filters equipment by system with category %s', category => {
  const base: ContentEntry = { id: 'pf', name: 'Azure Pathfinder Boots', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: '', data: { usage: 'worn boots' }, effects: [], updatedAt: 0 }
  const entries: ContentEntry[] = [base,
    { ...base, id: 'sf', name: 'Azure Starfinder Boots', systems: ['sf2e'] },
    { ...base, id: 'shared', name: 'Azure Shared Boots', systems: ['pf2e', 'sf2e'] },
    { ...base, id: 'hat', name: 'Azure Pathfinder Hat', data: { usage: 'worn headwear' } },
    { ...base, id: 'other', name: 'Other Boots' },
  ]
  const c: Character = { id: 'systems', systems: ['pf2e', 'sf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (system: GearSystem, systems: Character['systems']) => {
    function InspectSearch() {
      const tree = EquipmentSearch({ c: { ...c, systems }, entries, save: () => {}, category })
      Children.forEach(tree.props.children, row => {
        if (!isValidElement<{ children?: ReactNode }>(row)) return
        Children.forEach(row.props.children, child => {
          if (!isValidElement<Record<string, unknown>>(child)) return
          if (child.type === 'input' && child.props.value !== 'azure')
            (child.props.onChange as (event: unknown) => void)({ target: { value: 'azure' } })
          if (child.type === GearSystemFilter && child.props.value !== system)
            (child.props.onChange as (value: GearSystem) => void)(system)
        })
      })
      return tree
    }
    return renderToStaticMarkup(<InspectSearch />)
  }
  for (const [system, visible] of [
    ['both', ['Azure Pathfinder Boots', 'Azure Starfinder Boots', 'Azure Shared Boots']],
    ['pf2e', ['Azure Pathfinder Boots', 'Azure Shared Boots']],
    ['sf2e', ['Azure Starfinder Boots', 'Azure Shared Boots']],
  ] as const) {
    const markup = render(system, c.systems)
    for (const entry of entries.slice(0, 3)) expect(markup.includes(`aria-label="Add ${entry.name}"`)).toBe(visible.some(name => name === entry.name))
    expect(markup).not.toContain('Add Other Boots')
    expect(markup.includes('Add Azure Pathfinder Hat')).toBe(!category && system !== 'sf2e')
  }
  expect(render('both', ['pf2e'])).not.toContain('Add Azure Starfinder Boots')
  expect(render('sf2e', ['pf2e'])).toContain('No matching')
})

it('lists every tattoo beyond the previous forty-result cutoff', () => {
  const entries = Array.from({ length: 60 }, (_, index): ContentEntry => ({
    id: `tattoo-${index}`, name: `Tattoo ${String(index).padStart(2, '0')}`, kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: ['Tattoo'], description: `Rules for tattoo ${index}.`, data: { item_category: 'Tattoos' }, effects: [], updatedAt: 0,
  }))
  const c: Character = { id: 'all-tattoos', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<EquipmentSearch c={c} entries={entries} save={() => {}} category="Tattoos" />)
  expect([...markup.matchAll(/aria-label="Add Tattoo \d+"/g)]).toHaveLength(60)
  expect(markup).toContain('aria-label="Add Tattoo 59"')
  expect(markup).toMatch(/<button[^>]*aria-haspopup="dialog"[^>]*>Tattoo 59<\/button>/)
})

it.each([false, true])('closes equipment search after adding an item (existing stack: %s)', existing => {
  const item: ContentEntry = { id: 'boots', name: 'Azure Boots', systems: ['pf2e'], kind: 'item', source: 'official',
    level: 1, traits: [], description: '', data: { item_category: 'Worn Items' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'equipment-add', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: existing ? [{ name: item.name, qty: 1, group: 'Feet' }] : [],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = vi.fn()
  const close = vi.fn()
  function InspectSearch() {
    const tree = EquipmentSearch({ c, entries: [item], save, category: 'Feet', onClose: close })
    const clickAdd = (node: ReactNode): void => {
      Children.forEach(node, child => {
        if (!isValidElement<{ children?: ReactNode; 'aria-label'?: string; onClick?: () => void }>(child)) return
        if (child.props['aria-label'] === 'Add Azure Boots') child.props.onClick!()
        else clickAdd(child.props.children)
      })
    }
    clickAdd(tree)
    return tree
  }
  renderToStaticMarkup(<InspectSearch />)
  expect(save).toHaveBeenCalledWith({ equipment: [{ name: item.name, qty: existing ? 2 : 1, group: 'Feet' }] })
  expect(close).toHaveBeenCalledOnce()
  expect(save.mock.invocationCallOrder[0]).toBeLessThan(close.mock.invocationCallOrder[0])
})

it.each([
  ['Boots of Rings', 'worn gloves', 'Gloves'],
  ['Handwraps of Mighty Blows (+1)', 'worn gloves', 'Handwraps'],
  ['Hardlight Handwraps (Tactical)', 'worn gloves', 'Handwraps'],
  ['Dragon Handwraps', 'worn gloves', 'Handwraps'],
  ['Martial Bands', 'worn handwraps', 'Handwraps'],
  ['Shoes of Speed', 'worn shoes', 'Boots'],
  ['War Bracers', 'worn bracers', 'Bracelets'],
  ['Amulet', 'worn amulet', 'Necklaces'],
  ['Hat', 'worn headwear', 'Headwear'],
  ['Goggles', 'worn eyepiece', 'Eyewear'],
  ['Belt', 'worn belt', 'Belt'],
  ['Robe', 'worn robe', 'Clothing'],
  ['Pack', 'worn backpack', 'Backpacks'],
  ['Azure Boots', '', 'Boots'],
  ['Cloak', 'worn cloak', 'Cloaks'],
  ['Vestment', 'worn vestment', 'Torso'],
  ['Headband of Fortune', 'worn headwear', 'Headband'],
  ['Mask of Eyes', 'worn headwear', 'Mask'],
  ['Goggles', 'worn face', 'Eyewear'],
  ['Scarab', 'worn', 'Throat'],
  ['Phylactery', 'worn', 'Headwear'],
  ['Mystery Charm', 'worn', 'Other Worn Items'],
])('uses worn placement to group %s without interpreting its name as a slot restriction', (name, usage, group) => {
  const entry: ContentEntry = { id: name, name, kind: 'item', systems: ['pf2e'], source: 'homebrew', level: 1,
    traits: [], description: '', data: { item_category: 'Worn Items', usage }, effects: [], updatedAt: 0 }
  expect(equipmentGroupName(entry)).toBe(group)
})

it.each([undefined, 'Gloves', 'Hands'] as const)('separates handwrap inventory and searches from gloves, including saved %s placements', group => {
  const names = ['Handwraps of Mighty Blows (+1)', 'Hardlight Handwraps (Tactical)', 'Dragon Handwraps']
  const entries: ContentEntry[] = [...names, 'Gloves of Storing'].map(name => ({
    id: name, name, kind: 'item', systems: ['pf2e'], source: 'official', level: 1,
    traits: [], description: '', data: { usage: 'worn gloves' }, effects: [], updatedAt: 0,
  }))
  const c: Character = { id: 'handwrap-placement', systems: ['pf2e'], name: 'Test', level: 5, className: 'Fighter',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [...names.map(name => ({ name, qty: 1, group })), { name: 'Gloves of Storing', qty: 1 }],
    handwraps: { potency: 1, striking: 1, runes: ['Flaming'] },
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const saved = JSON.stringify(c)
  content.entries = entries
  try {
    const equipment = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
      .split('<strong>Equipment</strong>')[1].split('<strong>Formulae</strong>')[0]
    const handwraps = equipment.split('<h4>Other equipment</h4>')[1].split('<h4>Rings</h4>')[0]
    expect(equipment).not.toContain('<h4>Handwraps</h4>')
    expect(handwraps).toContain('Gloves of Storing')
    expect(handwraps).toContain('aria-label="Handwraps of Mighty Blows"')
    expect(handwraps).not.toContain('automatically upgrade with character level')
    expect(handwraps).toContain('Flaming')
    const glovesSearch = renderToStaticMarkup(<EquipmentSearch c={c} entries={entries} save={() => {}} category="Gloves" />)
    const handwrapsSearch = renderToStaticMarkup(<EquipmentSearch c={c} entries={entries} save={() => {}} category="Handwraps" />)
    expect(glovesSearch).toContain('Add Gloves of Storing')
    expect(glovesSearch).not.toContain('Handwraps')
    expect(handwrapsSearch).not.toContain('Gloves of Storing')
    for (const name of names) {
      expect(handwraps).toContain(name)
      expect(handwrapsSearch).toContain(`Add ${name}`)
    }
    expect(JSON.stringify(c)).toBe(saved)
  } finally { content.entries = [] }
})

it('places the personalized Warmask only in Mask, with its bonus inside its details', () => {
  const warmask: ContentEntry = { id: 'warmask', name: 'Orc Warmask', kind: 'feat', systems: ['pf2e'], source: 'official',
    level: 1, traits: ['Orc'], description: 'Full warmask rules.', data: {}, effects: [], updatedAt: 0 }
  content.entries = [warmask]
  const c: Character = { id: 'mask-category', systems: ['pf2e'], name: 'Test', level: 1, ancestry: 'Human',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Orc Warmask', type: 'Ancestry Feat', level: 1, choice: 'The Land' },
      { name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: 'Orc' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    const equipment = markup.split('<strong>Equipment</strong>')[1].split('<strong>Formulae</strong>')[0]
    const mask = equipment.split('<h4>Other equipment</h4>')[1].split('<h4>Rings</h4>')[0]
    expect(mask).toContain('aria-haspopup="dialog">Warmask</button>')
    expect(mask).toContain('Power source: The Land (Primal). +1 item bonus to Nature checks.')
    expect(mask).toContain(warmask.description)
    expect(mask.replace(/<dialog\b[\s\S]*?<\/dialog>/g, '')).not.toContain('+1 item bonus')
    expect(markup).not.toContain('aria-label="Ring capacity"')
    expect(markup).toContain('aria-label="Rings used">0/10</span>')
  } finally { content.entries = [] }
})

it('grants and locks Shadowed Scale for an active Magic Warrior Mask feat', () => {
  const mask: ContentEntry = { id: 'shadowed-scale', name: 'Shadowed Scale, the Jungle Secret', kind: 'item',
    systems: ['pf2e'], source: 'official', level: 22, traits: ['Artifact'], description: '---\n\nAlways concealed in a jungle.',
    data: { usage: 'worn mask' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'magic-warrior-mask', systems: ['pf2e'], name: 'Test', level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Cunning Trickster Mask', type: 'Archetype Feat', level: 20 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  content.entries = [mask]
  try {
    const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
      .split('<h4>Other equipment</h4>')[1].split('<h4>Rings</h4>')[0]
    const unlocked = render(c)
    expect(unlocked).toContain('Shadowed Scale, the Jungle Secret')
    expect(unlocked).toContain('Always concealed in a jungle.')
    expect(unlocked).not.toContain('Remove')
    expect(render({ ...c, level: 19 })).not.toContain('Shadowed Scale')
  } finally { content.entries = [] }
})

it('shows existing equipment in one list while retaining saved placements', () => {
  const boots: ContentEntry = { id: 'boots', name: 'Azure Boots', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: 'Boot rules.', data: { usage: 'worn boots' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'equipment-placement', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: boots.name, qty: 1 }, { name: boots.name, qty: 1, group: 'Feet' }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  content.entries = [boots]
  try {
    const equipment = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
      .split('<strong>Equipment</strong>')[1].split('<strong>Formulae</strong>')[0]
    const other = equipment.split('<h4>Other equipment</h4>')[1].split('<h4>Rings</h4>')[0]
    expect(other.match(/>Azure Boots<\/button>/g)).toHaveLength(2)
    expect(equipment).not.toContain('<h4>Boots</h4>')
    expect(equipment).not.toContain('<h4>Feet</h4>')
    expect(c.equipment[1].group).toBe('Feet')
  } finally { content.entries = [] }
})

it.each([undefined, 'Belt', 'Belts', 'Waist'] as const)('merges automatic and saved %s belt placements into Belt without duplicating stacks', group => {
  const belt: ContentEntry = { id: 'silk-belt', name: 'Silk Belt', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: 'Belt rules.', data: { usage: 'worn belt' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'belt-placement', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: belt.name, qty: 1, group }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = vi.fn()
  function InspectSearch() {
    const tree = EquipmentSearch({ c, entries: [belt], save, category: 'Belt' })
    const clickAdd = (node: ReactNode) => Children.forEach(node, child => {
      if (!isValidElement<{ children?: ReactNode; 'aria-label'?: string; onClick?: () => void }>(child)) return
      if (child.props['aria-label'] === 'Add Silk Belt') child.props.onClick!()
      else clickAdd(child.props.children)
    })
    clickAdd(tree)
    return tree
  }
  content.entries = [belt]
  try {
    const equipment = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
      .split('<strong>Equipment</strong>')[1].split('<strong>Formulae</strong>')[0]
    expect(equipment).not.toContain('<h4>Belt</h4>')
    expect(equipment).not.toContain('<h4>Belts</h4>')
    expect(equipment).not.toContain('<h4>Waist</h4>')
    expect(equipment.split('<h4>Other equipment</h4>')[1].split('<h4>Rings</h4>')[0]).toContain('Silk Belt')
    renderToStaticMarkup(<InspectSearch />)
    expect(save).toHaveBeenCalledWith({ equipment: [{ ...c.equipment[0], qty: 2 }] })
  } finally { content.entries = [] }
})

it('keeps stance-granted Parry checked and non-toggleable without changing saved manual Parry', () => {
  const previous = getSettings()
  updateSettings({ unarmedCountsAsWeapons: true })
  const stance: ContentEntry = { id: 'defense', name: 'Twinned Defense (Fighter)', kind: 'feat',
    systems: ['pf2e'], source: 'official', level: 16, traits: ['Fighter', 'Stance'], description: '', data: {}, effects: [], updatedAt: 0 }
  content.entries = [stance]
  const c: Character = { id: 'stance-parry', systems: ['pf2e'], name: 'Test', level: 16, className: 'Fighter',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, parrying: false, activeStance: stance.name,
    feats: [{ name: 'Twin Parry', type: 'Class Feat', level: 4 }, { name: stance.name, type: 'Class Feat', level: 16 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  try {
    const input = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
      .match(/<input[^>]*aria-label="Parry active \(summary\)"[^>]*>/)?.[0]
    expect(input(c)).toContain('checked=""')
    expect(input(c)).toContain('disabled=""')
    expect(input({ ...c, activeStance: undefined })).not.toContain('checked')
    expect(input({ ...c, activeStance: undefined })).not.toContain('disabled')
    expect(c.parrying).toBe(false)
  } finally { updateSettings(previous); content.entries = [] }
})

it.each([9, 10])('allows a tenth ring but blocks additions beyond finger capacity with %i rings', qty => {
  const ring: ContentEntry = { id: 'ring', name: 'Silver Ring', kind: 'item', systems: ['pf2e'], source: 'official',
    level: 1, traits: [], description: 'Ring rules.', data: { usage: 'worn', item_category: 'Worn Items' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'ring-limit', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: ring.name, qty }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<EquipmentSearch c={character} entries={[ring]} save={() => {}} category="Rings" />)
  const button = render(c).match(/<button[^>]*aria-label="Add Silver Ring"[^>]*>/)?.[0]
  expect(button).toBeDefined()
  expect(button!.includes('disabled=""')).toBe(qty === 10)
  expect(render({ ...c, feats: [{ name: 'Additional Arms', type: 'Ancestry Feat', level: 1 }] })
    .match(/<button[^>]*aria-label="Add Silver Ring"[^>]*>/)?.[0]).not.toContain('disabled')
})

it('shows one level-scaling Killer belt while retaining existing saved variants', () => {
  const greater: ContentEntry = { id: 'greater-belt', name: 'Greater Killer\u2019s Belt', kind: 'item',
    systems: ['pf2e'], source: 'official', level: 9, traits: [], description: 'Greater belt rules.',
    data: { usage: 'worn belt' }, effects: [], updatedAt: 1 }
  const ordinary = { ...greater, id: 'belt', name: "Killer's Belt", level: 4 }
  const url = 'https://2e.aonprd.com/Equipment.aspx?ID=3968'
  ordinary.data = { ...ordinary.data, url }
  ordinary.description = 'Base parent rules.'
  const priced = { ...ordinary, id: 'belt-type', name: 'Killer\u2019s Belt', description: 'Base priced rules.',
    data: { ...ordinary.data, price: 9500 } }
  const amber = { ...greater, id: 'amber', name: 'Amber Belt', level: 1 }
  const c: Character = { id: 'belt-names', systems: ['pf2e'], name: 'Test', level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name: greater.name, qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  content.entries = [greater, ordinary, amber, priced]
  try {
    const search = renderToStaticMarkup(<EquipmentSearch c={c} entries={content.entries} save={() => {}} category="Belt" />)
    expect(search).not.toContain('aria-label="Add Killer&#x27;s Belt (Greater)"')
    expect(search.match(/aria-label="Add Killer&#x27;s Belt"/g)).toHaveLength(1)
    expect(search.indexOf('>Amber Belt</button>')).toBeLessThan(search.indexOf('>Killer&#x27;s Belt</button>'))
    for (const [level, dice] of [[4, 1], [9, 2], [17, 3]] as const) {
      const html = renderToStaticMarkup(<CharacterBuilder character={{ ...c, level }} onClose={() => {}} />)
      expect(html).toContain('aria-haspopup="dialog">Killer&#x27;s Belt</button>')
      expect(html).toContain(`Persistent bleed: ${dice}d6 persistent bleed`)
    }
    expect(c.equipment[0].name).toBe(greater.name)
  } finally { content.entries = [] }
})

it('keeps large background and deity catalogs searchable before lazy choices are populated', () => {
  content.entries = (['background', 'deity'] as const).flatMap(kind => Array.from({ length: 11 }, (_, index): ContentEntry => ({
    id: `${kind}-${index}`, name: `${kind} ${index}`, kind, systems: ['pf2e'], source: 'official',
    level: 0, traits: [], description: '', data: {}, effects: [], updatedAt: 0,
  })))
  const c: Character = {
    id: 'large-catalog', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(markup).toContain('aria-label="Background" aria-haspopup="dialog"')
    expect(markup).toContain('aria-label="Deity" aria-haspopup="dialog"')
    expect(markup).not.toContain('aria-label="Search background"')
    expect(markup).not.toContain('aria-label="Search deity"')
    expect(markup).not.toContain('aria-label="Search heritage"')
  } finally { content.entries = [] }
})

it('retains official access metadata and shows saved ethnicity without changing ancestry or heritage', async () => {
  const fetchFn: typeof fetch = async (_url, init) => {
    expect(JSON.parse(String(init?.body))._source).toContain('access')
    return new Response(JSON.stringify({ hits: { hits: String(init?.body).includes('"category":"feat"')
      ? [{ _id: 'feat-949', _source: { category: 'feat', name: 'Witch Warden', access: 'Kellid ethnicity', trait: ['Human', 'Uncommon'] } }] : [] } }))
  }
  const mapped = mapAonHit((await fetchAonHits('pf2e', fetchFn))[0], 'pf2e')
  if (!mapped) throw new Error('Missing access mapping')
  expect(mapped.data.access).toBe('Kellid ethnicity')
  content.entries = [mapped, { ...mapped, id: 'dwarf', name: 'Avenge in Glory', traits: ['Dwarf'], data: { access: 'mountain dwarf ethnicity' } }]
  const c: Character = {
    id: 'c', systems: ['pf2e'], name: 'Test', level: 1, ancestry: 'Human', heritage: 'Versatile Human', ethnicity: 'Kellid',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  try {
    const saved: Character = JSON.parse(JSON.stringify(c))
    const markup = renderToStaticMarkup(<CharacterBuilder character={saved} onClose={() => {}} />)
    expect(markup).toContain('aria-label="Ethnicity"')
    expect(markup).toContain('<option selected="">Kellid</option>')
    const ethnicity = markup.match(/<select[^>]*aria-label="Ethnicity"[^>]*>[\s\S]*?<\/select>/)?.[0]
    expect(ethnicity).not.toContain('Mountain Dwarf')
    expect(markup).not.toContain('Access does not replace prerequisites.')
    expect(saved).toMatchObject({ ancestry: 'Human', heritage: 'Versatile Human', ethnicity: 'Kellid' })
    const changed = renderToStaticMarkup(<CharacterBuilder character={{ ...saved, ancestry: 'Dwarf' }} onClose={() => {}} />)
    const dwarfEthnicity = changed.match(/<select[^>]*aria-label="Ethnicity"[^>]*>[\s\S]*?<\/select>/)?.[0]
    expect(dwarfEthnicity).toContain('Holtaksen (Mountain)')
    expect(dwarfEthnicity).toContain('disabled=""')
    expect(dwarfEthnicity).toContain('Kellid (not available for Dwarf)')
    expect(renderToStaticMarkup(<CharacterBuilder character={{ ...saved, ancestry: undefined }} onClose={() => {}} />))
      .not.toContain('aria-label="Ethnicity"')
    const unknownAncestry = { ...saved, ancestry: 'Android' }
    expect(renderToStaticMarkup(<CharacterBuilder character={unknownAncestry} onClose={() => {}} />))
      .not.toContain('aria-label="Ethnicity"')
    expect(unknownAncestry.ethnicity).toBe('Kellid')
  } finally { content.entries = [] }
})

it.each([
  ['Mountain Dwarf', 'Holtaksen (Mountain)'],
  ['Underground Dwarf', 'Grondaksen (Underground)'],
  ['Surface Dwarf', 'Ergaksen (Surface)'],
])('displays saved dwarf ethnicity %s as %s without rewriting character', (ethnicity, label) => {
  const c: Character = { id: 'dwarf-ethnicity', systems: ['pf2e'], name: 'Test', level: 1, ancestry: 'Dwarf', ethnicity,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  const picker = markup.match(/<select[^>]*aria-label="Ethnicity"[^>]*>[\s\S]*?<\/select>/)?.[0]
  expect(picker).toContain(`<option selected="">${label}</option>`)
  expect(picker).not.toContain('not available')
  expect(c.ethnicity).toBe(ethnicity)
})

it('retains full material, rune and ordinary equipment rules through snapshot fetching and mapping', async () => {
  const sources = [
    { name: 'Peachwood Weapon', item_subcategory: 'Precious Material Weapons' },
    { name: 'Grisantian Pelt Armor', item_subcategory: 'Precious Material Armor' },
    { name: 'Peachwood', item_category: 'Materials' },
    { name: 'Flaming', item_subcategory: 'Weapon Property Runes' },
    { name: 'Rope', item_subcategory: 'Adventuring Gear' },
  ]
  const fetchFn: typeof fetch = async (_url, init) => new Response(JSON.stringify({
    hits: { hits: String(init?.body).includes('"category":"equipment"') ? sources.map((source) => ({
      _id: source.name, _source: { category: 'equipment', ...source, summary: 'Short summary.', markdown: 'Full rules.\n\nAdditional benefit.' },
    })) : [] },
  }))
  const hits = await fetchAonHits('pf2e', fetchFn)
  expect(hits).toHaveLength(5)
  for (const hit of hits) {
    expect(hit._source?.markdown).toContain('Additional benefit.')
    expect(mapAonHit(hit, 'pf2e')?.description).toBe('Full rules.\n\nAdditional benefit.')
  }
})

it('alphabetizes collapsible main sections without showing other feat slots', () => {
  const c: Character = {
    id: 'c', systems: ['pf2e'], name: 'Alex', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  const headings = [...markup.matchAll(/<summary class="character-section-summary"><strong>([^<]+)<\/strong>/g)]
    .map((match) => match[1])
  expect(headings).toEqual([
    'Ability Scores', 'Ancestry', 'Armor', ...(getSettings().autorecognitionLens ? ['Augmentations'] : []), 'Background', 'Class', 'Dedications', 'Defense', 'Deity', 'Equipment', 'Formulae',
    'General Feats', 'Grafts', 'Languages', 'Minions', 'Picture', 'Senses and Speed', 'Shield', 'Skill Feats', 'Skills', 'Statuses', 'Weapons',
  ])
  expect(markup.match(/<details class="character-section">/g)).toHaveLength(headings.length)
  expect(markup).not.toContain('Other Feat Slots')
  expect(markup).not.toContain('Skills &amp; proficiencies')
  const offense = markup.slice(markup.indexOf('<strong>Weapons</strong>'))
  const senses = markup.slice(markup.indexOf('<strong>Senses and Speed</strong>'), markup.indexOf('<strong>Skill Feats</strong>'))
  expect(senses).toContain('<span>No special senses; Speed 25</span></summary>')
  expect(offense).not.toContain('Senses:')
  expect(offense).not.toContain('Speed:')
  expect(offense).not.toContain('skill-name">Perception')
  expect(senses).toContain('skill-name">Perception')
  expect(senses).toContain('Senses: No special senses')
  expect(senses).toContain('Speed:')
  const classSection = markup.slice(markup.indexOf('<strong>Class</strong>'), markup.indexOf('<strong>Dedications</strong>'))
  expect(classSection).not.toContain('aria-label="Character level"')
  expect(markup.slice(0, markup.indexOf('<strong>Ability Scores</strong>'))).toContain('aria-label="Character level"')
  const background = markup.slice(markup.indexOf('<strong>Background</strong>'), markup.indexOf('<strong>Class</strong>'))
  expect(background).toContain('<h4>Achievements</h4>')
})

it('keeps shield controls in Shield and parry controls in Defense', () => {
  content.entries = [{ id: 'feat:parry', systems: ['pf2e'], kind: 'feat', source: 'official', name: 'Parry Expert',
    level: 1, traits: ['Ranger'], description: 'The circumstance bonus to AC from your parry trait increases to +2.', data: {}, effects: [], updatedAt: 0 }]
  const baseCharacter: Character = {
    id: 'c', systems: ['pf2e'], name: 'Alex', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  try {
    const plain = renderToStaticMarkup(<CharacterBuilder character={baseCharacter} onClose={() => {}} />)
    expect(plain).not.toContain('Raise Shield (summary)')
    expect(plain).not.toContain('Parry active (summary)')
    const shielded = renderToStaticMarkup(<CharacterBuilder character={{ ...baseCharacter, shield: { id: 's', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, raised: false } }} onClose={() => {}} />)
    expect(shielded).not.toContain('Raise Shield (summary)')
    expect(shielded).toContain('aria-label="Raise Steel Shield (header)"')
    expect(shielded.slice(shielded.indexOf('<strong>Defense</strong>'), shielded.indexOf('<strong>Deity</strong>')))
      .not.toContain('Raise Steel Shield')
    const buckler = renderToStaticMarkup(<CharacterBuilder character={{ ...baseCharacter, shield: { id: 'b', name: 'Buckler', hardness: 3, hp: 6, damage: 0, raised: false } }} onClose={() => {}} />)
    expect(buckler).toContain('aria-label="Raise Buckler (header)"')
    const klar = renderToStaticMarkup(<CharacterBuilder character={{ ...baseCharacter, shield: { id: 'k', name: 'Klar', hardness: 3, hp: 12, damage: 0, raised: false } }} onClose={() => {}} />)
    expect(klar).toContain('aria-label="Raise Klar (header)"')
    const chitin = renderToStaticMarkup(<CharacterBuilder character={{ ...baseCharacter, systems: ['sf2e'], ancestry: 'Shirren',
      feats: [{ name: 'Chitinous Shield', type: 'Ancestry Feat', level: 1 }] }} onClose={() => {}} />)
    expect(chitin).toContain('aria-label="Raise Chitinous Shield (header)"')
    const locked = renderToStaticMarkup(<CharacterBuilder character={{ ...baseCharacter, level: 20,
      feats: [{ name: 'Shield Paragon', type: 'Class Feat', level: 20 }],
      shield: { id: 's', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, raised: false } }} onClose={() => {}} />)
    expect(locked).toMatch(/aria-label="Raise Steel Shield \(header\)" disabled="" checked=""/)
    expect(locked).toContain('Always raised by Shield Paragon')
    const parryFeat = { ...baseCharacter, feats: [{ name: 'Parry Expert', type: 'Class Feat', level: 1 }] }
    expect(renderToStaticMarkup(<CharacterBuilder character={parryFeat} onClose={() => {}} />)).not.toContain('Parry active (summary)')
    const parryWeapon: ContentEntry = { id: 'weapon:parry', systems: ['pf2e'], kind: 'weapon', source: 'official',
      name: 'Parrying Rapier', level: 1, traits: ['Parry'], description: '', data: { weapon_category: 'Martial', hands: 1 },
      effects: [], updatedAt: 0 }
    content.entries = [...content.entries, parryWeapon]
    const equipped = renderToStaticMarkup(<CharacterBuilder character={{ ...parryFeat,
      weapons: [{ id: 'parry', name: parryWeapon.name, potency: 0, striking: 0, runes: [] }] }} onClose={() => {}} />)
    expect(equipped).toContain('Parry active (summary)')
    const stowed = renderToStaticMarkup(<CharacterBuilder character={{ ...parryFeat,
      weapons: [{ id: 'parry', name: parryWeapon.name, potency: 0, striking: 0, runes: [], stowed: true }] }} onClose={() => {}} />)
    expect(stowed).not.toContain('Parry active (summary)')
  } finally { content.entries = [] }
})

it('offers Shield cantrip in Shield and applies its existing non-stacking AC bonus', () => {
  const shield: ContentEntry = { id: 'shield-cantrip', systems: ['pf2e', 'sf2e'], kind: 'spell',
    source: 'official', name: 'Shield', level: 1, traits: ['Cantrip'],
    description: '', data: { tradition: 'Arcane, Occult, Primal' }, effects: [], updatedAt: 0 }
  const base: Character = { id: 'shield-test', name: 'Test', systems: ['pf2e'], level: 1, className: 'Druid',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'wis', tradition: 'Primal', rank: 1, slots: {}, prepared: { '0:2': shield.id } } }
  content.entries = [shield]
  try {
    const render = (c: Character) => renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    const html = render(base)
    expect(html).toContain('aria-label="Raise Shield Cantrip (shield)"')
    expect(html.slice(html.indexOf('<strong>Defense</strong>'), html.indexOf('<strong>Deity</strong>')))
      .not.toContain('Raise Shield Cantrip')
    expect(html).toContain('aria-label="Raise Shield Cantrip: Shield"')
    const raised = { ...base, ...spellActiveChange(base, 'Shield', true) }
    expect(isSpellActive(raised, content.entries, 'Shield')).toBe(true)
    expect(armorClass(raised, content.entries)).toBe(armorClass(base, content.entries) + 1)
    expect(render(raised)).toMatch(/aria-label="Raise Shield Cantrip \(shield\)" checked=""/)
    expect(isSpellActive({ ...raised, ...spellActiveChange(raised, 'Shield', false) }, content.entries, 'Shield')).toBe(false)
    const equipped = { ...raised, shield: { id: 's', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, raised: true } }
    expect(armorClass(equipped, content.entries)).toBe(armorClass(base, content.entries) + 2)
    expect(render({ ...base, spellcasting: { ...base.spellcasting!, prepared: { '0:7': shield.id } } }))
      .not.toContain('Raise Shield Cantrip (shield)')
    const familiarAbility: ContentEntry = { ...shield, id: 'cantrip-connection', kind: 'familiar',
      name: 'Cantrip Connection', traits: [], data: { ability_type: 'Master' } }
    content.entries = [shield, familiarAbility]
    const familiar: Character = { ...base, feats: [{ name: 'Familiar', type: 'Class Feat', level: 1 }],
      familiar: { abilities: ['Cantrip Connection'] },
      spellcasting: { ...base.spellcasting!, prepared: { 'familiar-cantrip-connection': shield.id } } }
    expect(render(familiar)).toContain('Raise Shield Cantrip (shield)')
    expect(render({ ...familiar, familiar: { abilities: [] } })).not.toContain('Raise Shield Cantrip (shield)')
    const witchwarper: Character = { ...base, systems: ['sf2e'], className: 'Witchwarper', subclass: 'Analyst',
      boosts: { class: 'int' }, spellcasting: { ability: 'int', tradition: 'Arcane', rank: 1, slots: {}, repertoire: { '0:1': shield.id } } }
    expect(render(witchwarper)).toContain('Raise Shield Cantrip (shield)')
    expect(isSpellActive({ ...witchwarper, activeSpells: ['Shield'] }, content.entries, 'Shield')).toBe(true)
    expect(render({ ...base, spellcasting: undefined })).not.toContain('Raise Shield Cantrip (shield)')
    expect(render({ ...base, spellcasting: undefined, spells: [{ name: 'Shield', rank: 1, cantrip: true }] }))
      .toContain('Raise Shield Cantrip (shield)')
  } finally { content.entries = [] }
})

it('offers Raise Bone Shield while active and applies its non-stacking +2 AC', () => {
  const shield: ContentEntry = { id: 'shield', systems: ['pf2e'], kind: 'spell', source: 'official',
    name: 'Shield', level: 1, traits: ['Cantrip'], description: '', data: {}, effects: [], updatedAt: 0 }
  const bone: ContentEntry = { ...shield, id: 'bone-shield', name: 'Bone Shield', traits: [], data: { actions: 'Single Action' } }
  const base: Character = { id: 'bone-shield-test', name: 'Test', systems: ['pf2e'], level: 1, className: 'Necromancer',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spells: [{ name: 'Shield', rank: 1, cantrip: true }, { name: 'Bone Shield', rank: 1, cantrip: false }] }
  content.entries = [shield, bone]
  try {
    const render = (c: Character) => renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(render(base)).toContain('Raise Shield Cantrip (shield)')
    expect(render(base)).not.toContain('Raise Bone Shield (shield)')
    const active = { ...base, activeSpells: ['Bone Shield'] }
    expect(render(active)).toContain('Raise Bone Shield (shield)')
    expect(render(active)).not.toContain('Raise Shield Cantrip (shield)')
    expect(render(active).slice(render(active).indexOf('<strong>Defense</strong>'), render(active).indexOf('<strong>Deity</strong>')))
      .not.toContain('Raise Bone Shield')
    expect(armorClass(active, content.entries)).toBe(armorClass(base, content.entries))
    const raised = { ...active, boneShieldRaised: true }
    expect(render(raised)).toMatch(/aria-label="Raise Bone Shield \(shield\)" checked=""/)
    expect(armorClass(raised, content.entries)).toBe(armorClass(base, content.entries) + 2)
    const equipped = { ...raised, shield: { id: 's', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, raised: true } }
    expect(armorClass(equipped, content.entries)).toBe(armorClass(base, content.entries) + 2)
    expect(armorClass({ ...raised, activeSpells: [] }, content.entries)).toBe(armorClass(base, content.entries))
  } finally { content.entries = [] }
})

it('shows official deity epithets in the subtitle and picker while retaining canonical saved names', () => {
  const deity = mapAonHit({ _id: 'deity-285', _source: { category: 'deity', name: 'Iomedae', epithet: 'The Inheritor', skill: ['Intimidation'] } }, 'pf2e')
  if (!deity) throw new Error('Missing deity mapping')
  content.entries = [deity]
  const c: Character = {
    id: 'c', systems: ['pf2e'], name: 'Seelah', level: 1, className: 'Champion', deity: 'Iomedae',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain('<strong>Deity</strong><span>Iomedae, the Inheritor</span>')
  expect(markup).toContain('<h4>Iomedae, the Inheritor</h4>')
  expect(markup).toContain('<option value="Iomedae" selected="">Iomedae, the Inheritor</option>')
  expect(c.deity).toBe('Iomedae')
  content.entries = []
  expect(renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />))
    .toContain('<strong>Deity</strong><span>Iomedae</span>')
})

it('shows Grandmother Rat for Lao Shu Po regardless of the enabled official source', () => {
  const pathfinder = mapAonHit({ _id: 'deity-pf', _source: { category: 'deity', name: 'Lao Shu Po', epithet: 'Old Rat Woman' } }, 'pf2e')
  const starfinder = mapAonHit({ _id: 'deity-sf', _source: { category: 'deity', name: 'Lao Shu Po', epithet: 'Grandmother Rat' } }, 'sf2e')
  if (!pathfinder || !starfinder) throw new Error('Missing deity mapping')
  const c: Character = {
    id: 'c', systems: ['pf2e', 'sf2e'], name: 'Test', level: 1, deity: 'Lao Shu Po',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  try {
    for (const entries of [[pathfinder], [starfinder], [pathfinder, starfinder], [starfinder, pathfinder]]) {
      content.entries = entries
      const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
      expect(markup).toContain('<strong>Deity</strong><span>Lao Shu Po, Grandmother Rat</span>')
      expect(markup).toContain('<h4>Lao Shu Po, Grandmother Rat</h4>')
      expect(markup).toContain('<option value="Lao Shu Po" selected="">Lao Shu Po, Grandmother Rat</option>')
      expect(markup).not.toContain('Old Rat Woman</span>')
    }
    expect(c.deity).toBe('Lao Shu Po')
  } finally { content.entries = [] }
})

it('defers unused picker choices while retaining saved values and deity labels', () => {
  content.entries = ([
    ['ancestry', 'Human'], ['ancestry', 'Elf'], ['class', 'Ranger'], ['class', 'Wizard'],
    ['deity', 'Iomedae'], ['deity', 'Abadar'],
  ] as const).map(([kind, name]): ContentEntry => ({
    id: `${kind}:${name}`, systems: ['pf2e'], kind, source: 'official', name, level: 1,
    traits: [], description: '', data: name === 'Iomedae' ? { epithet: 'The Inheritor' } : {},
    effects: [], updatedAt: 0,
  }))
  const c: Character = {
    id: 'c', systems: ['pf2e'], name: 'Test', level: 1, ancestry: 'Human', className: 'Ranger',
    background: 'Missing background', deity: 'Iomedae',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  try {
    const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
    expect(markup).toContain('<option value="Human" selected="">Human</option>')
    expect(markup).toContain('<option value="Ranger" selected="">Ranger</option>')
    expect(markup).toContain('<option value="Iomedae" selected="">Iomedae, the Inheritor</option>')
    expect(markup).toContain('<option value="Missing background" selected="">Missing background</option>')
    for (const name of ['Elf', 'Wizard', 'Abadar']) expect(markup).not.toContain(`<option value="${name}">`)
  } finally { content.entries = [] }
})

it('offers all four Grim Fascinations when adding Necromancer and keeps the selected fascination', () => {
  content.entries = ['Blood', 'Bone', 'Flesh', 'Spirit'].map(name =>
    mapAonHit({ _id: `grim-${name}`, _source: { category: 'grim-fascination', name, markdown: `${name} rules.` } }, 'pf2e')!)
  const c: Character = { id: 'necromancer', systems: ['pf2e'], name: 'Test', level: 1, className: 'Necromancer',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character = c) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  expect(render()).toContain('aria-label="Grim Fascination feat"')
  expect(subclassOptions(c, content.entries).map(entry => entry.name)).toEqual(['Blood', 'Bone', 'Flesh', 'Spirit'])
  const saved = render({ ...c, subclass: 'Spirit' })
  expect(saved).toContain('aria-label="Clear Grim Fascination"')
  expect(saved).toContain('Spirit rules.')
  content.entries = []
})

it('shows Arcane Thesis as a Wizard class selector and preserves saved choices', () => {
  content.entries = []
  const c: Character = { id: 'wizard-thesis', systems: ['pf2e'], name: 'Test', level: 1, className: 'Wizard',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<CharacterBuilder character={character} onClose={() => {}} />)
  expect(render(c)).toContain('aria-label="Arcane Thesis feat"')
  expect(render(c)).not.toContain('<select aria-label="Arcane Thesis"')
  const saved = render({ ...c, arcaneThesis: 'Spell Substitution' })
  expect(saved).toContain('aria-label="Clear Arcane Thesis"')
  expect(saved).toContain('You can exchange prepared spells')
  expect(render({ ...c, className: 'Ranger' })).not.toContain('aria-label="Arcane Thesis feat"')
  expect(render({ ...c, systems: ['sf2e'] })).not.toContain('aria-label="Arcane Thesis feat"')
})

it('keeps Fatal Method separate from Grim Fascination and displays the persisted choice', () => {
  content.entries = [
    mapAonHit({ _id: 'bone', _source: { category: 'grim-fascination', name: 'Bone', markdown: 'Bone rules.' } }, 'pf2e')!,
    mapAonHit({ _id: 'reaper', _source: { category: 'fatal-method', name: 'Reaper', markdown: 'Reaper rules.' } }, 'pf2e')!,
  ]
  const c: Character = { id: 'necromancer', systems: ['pf2e'], name: 'Test', level: 1, className: 'Necromancer',
    subclass: 'Bone', fatalMethod: 'Reaper',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain('aria-label="Clear Grim Fascination"')
  expect(markup).toContain('aria-label="Clear Fatal Method"')
  expect(markup).toContain('Reaper')
  expect(renderToStaticMarkup(<CharacterBuilder character={{ ...c, className: 'Wizard' }} onClose={() => {}} />))
    .not.toContain('aria-label="Clear Fatal Method"')
  content.entries = []
})

it('selects Technomancer programming languages and Versatile Technomancer language', () => {
  content.entries = []
  const c: Character = { id: 'technomancer', systems: ['sf2e'], name: 'Test', level: 12, className: 'Technomancer',
    technomancerProgrammingLanguage: 'DPS++', abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: 'Versatile Technomancer', type: 'Class Feat', level: 12, slot: 'class:12:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain('aria-label="Clear Programming Language"')
  expect(markup).toContain('DPS++ programming language benefits')
  expect(markup).toContain('Overclock gear:</strong> Tech weapons')
  const viper = renderToStaticMarkup(<CharacterBuilder character={{ ...c, level: 1, feats: [],
    technomancerProgrammingLanguage: 'Viper' }} onClose={() => {}} />)
  expect(viper).toContain('<h4>Viper programming language benefits</h4>')
  expect(viper).toContain('<strong>Jailbreak (level 3):</strong> At level 3, Universal Spell Bus can be followed by a free Overclock Gear action.')
  expect(viper).toContain('<strong>Advanced Jailbreak (level 8):</strong> At level 8, a spell gem used with Universal Spell Bus can be fired as an electromag grenade.')
  expect(viper).not.toContain('<strong>Jailbreak</strong>: At level 3')
  expect(viper).not.toContain('<strong>Advanced Jailbreak</strong>: At level 8')
  const viperLevelEight = renderToStaticMarkup(<CharacterBuilder character={{ ...c, level: 8, feats: [],
    technomancerProgrammingLanguage: 'Viper' }} onClose={() => {}} />)
  expect(viperLevelEight).toContain('<li class="feat-slot-row automatic-feat-row"><span class="feat-name"><strong>Jailbreak</strong>: At level 3, Universal Spell Bus can be followed by a free Overclock Gear action.')
  expect(viperLevelEight).toContain('<li class="feat-slot-row automatic-feat-row"><span class="feat-name"><strong>Advanced Jailbreak</strong>: At level 8, a spell gem used with Universal Spell Bus can be fired as an electromag grenade.')
  expect(viperLevelEight).not.toContain('Class Features &amp; Feats')
  const choice = renderToStaticMarkup(<FeatChoice c={c} entries={[]} save={() => {}} index={0} />)
  expect(choice).toContain('Versatile Technomancer programming language')
  expect(choice).toContain('<option value="FORTRUN">FORTRUN</option>')
  expect(choice).not.toContain('<option value="DPS++">DPS++</option>')
  const missingPrimary = renderToStaticMarkup(<FeatChoice c={{ ...c, technomancerProgrammingLanguage: undefined }}
    entries={[]} save={() => {}} index={0} />)
  expect(missingPrimary).toContain('Choose primary programming language first')
  expect(missingPrimary).not.toContain('<option value="FORTRUN">FORTRUN</option>')
  const missingCrossPlatformPrimary = renderToStaticMarkup(<FeatChoice c={{ ...c,
    technomancerProgrammingLanguage: undefined,
    feats: [{ name: 'Cross-platform Application', type: 'Class Feat', level: 8, slot: 'class:8:0' }],
  }} entries={[]} save={() => {}} index={0} />)
  expect(missingCrossPlatformPrimary).toContain('Choose primary programming language first')
  expect(missingCrossPlatformPrimary).not.toContain('<option value="FORTRUN">FORTRUN</option>')
  const crossPlatform = { ...c, feats: [
    { name: 'Cross-platform Application', type: 'Class Feat', level: 8, slot: 'class:8:0', choice: 'FORTRUN' },
    { name: 'Cross-platform Application', type: 'Class Feat', level: 10, slot: 'class:10:0', choice: 'ServoShell' },
    { name: 'Advanced Cross-platform Application', type: 'Class Feat', level: 12, slot: 'class:12:0', choice: 'FORTRUN' },
    { name: 'Advanced Cross-platform Application', type: 'Class Feat', level: 14, slot: 'class:14:0' },
  ] }
  const advancedChoice = renderToStaticMarkup(<FeatChoice c={crossPlatform} entries={[]} save={() => {}} index={3} />)
  expect(advancedChoice).toContain('Advanced Cross-platform Application programming language')
  expect(advancedChoice).toContain('<option value="ServoShell">ServoShell</option>')
  expect(advancedChoice).not.toContain('<option value="FORTRUN">FORTRUN</option>')
  const firmwareCharacter = { ...c, level: 20, feats: [
    { name: 'Cross-platform Application', type: 'Class Feat', level: 8, slot: 'class:8:0', choice: 'FORTRUN' },
    { name: 'Cross-platform Application', type: 'Class Feat', level: 10, slot: 'class:10:0', choice: 'ServoShell' },
    { name: 'Advanced Cross-platform Application', type: 'Class Feat', level: 12, slot: 'class:12:0', choice: 'FORTRUN' },
    { name: 'Advanced Cross-platform Application', type: 'Class Feat', level: 14, slot: 'class:14:0', choice: 'ServoShell' },
    { name: 'Versatile Firmware', type: 'Class Feat', level: 16, slot: 'class:16:0', choice: 'FORTRUN' },
    { name: 'Versatile Firmware', type: 'Class Feat', level: 18, slot: 'class:18:0' },
  ] }
  const firmwareChoice = renderToStaticMarkup(<FeatChoice c={firmwareCharacter} entries={[VERSATILE_FIRMWARE_FEAT]}
    save={() => {}} index={5} />)
  expect(firmwareChoice).toContain('Versatile Firmware programming language')
  expect(firmwareChoice).toContain('<option value="ServoShell">ServoShell</option>')
  expect(firmwareChoice).not.toContain('<option value="Viper">Viper</option>')
  expect(firmwareChoice).not.toContain('<option value="FORTRUN">FORTRUN</option>')
  const greaterCharacter = { ...firmwareCharacter, feats: [...firmwareCharacter.feats,
    { name: 'Greater Cross-platform Application', type: 'Class Feat', level: 20, slot: 'class:20:0' }] }
  const greaterChoice = renderToStaticMarkup(<FeatChoice c={greaterCharacter}
    entries={[VERSATILE_FIRMWARE_FEAT, GREATER_CROSS_PLATFORM_APPLICATION_FEAT]} save={() => {}} index={6} />)
  expect(greaterChoice).toContain('Greater Cross-platform Application programming language')
  expect(greaterChoice).toContain('<option value="FORTRUN">FORTRUN</option>')
  expect(greaterChoice).not.toContain('<option value="ServoShell">ServoShell</option>')
  content.entries = []
})

it('shows selected Puppeteer rules and its free action without expanding a description', () => {
  content.entries = []
  const c: Character = { id: 'puppeteer', systems: ['pf2e'], name: 'Test', level: 1, className: 'Necromancer',
    fatalMethod: 'Puppeteer', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain('Puppeteer')
  const reaper = renderToStaticMarkup(<CharacterBuilder character={{ ...c, fatalMethod: 'Reaper' }} onClose={() => {}} />)
  expect(reaper).toContain('Reaper')
})

it.each([
  ['hunters-edge', 'Ranger', 'Outwit', 'Outwit Edge Ranger'],
  ['cause', 'Champion', 'Justice', 'Champion of Justice'],
  ['instinct', 'Barbarian', 'Giant', 'Giant Instinct Barbarian'],
  ['innovation', 'Inventor', 'Construct', 'Construct Inventor'],
  ['grim-fascination', 'Necromancer', 'Bone', 'Bone Necromancer'],
])('imports %s choices and shows selected subclass in the class subtitle', (category, className, name, label) => {
  const subclass = mapAonHit({ _id: 'subclass', _source: { category, name, markdown: 'Full subclass rules.' } }, 'pf2e')
  if (!subclass) throw new Error('Missing subclass mapping')
  expect(subclass).toMatchObject({ kind: 'subclass', data: { class: className }, description: 'Full subclass rules.' })
  content.entries = [subclass]
  const c: Character = {
    id: 'c', systems: ['pf2e'], name: 'Alex', level: 1, className, subclass: name,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  }
  const markup = renderToStaticMarkup(<CharacterBuilder character={c} onClose={() => {}} />)
  expect(markup).toContain(`<strong>Class</strong><span>${label}, 0/1</span>`)
  expect(markup).toContain(`aria-label="Clear ${className === 'Ranger' ? 'Hunter&#x27;s Edge' : className === 'Champion' ? 'Cause' : className === 'Barbarian' ? 'Instinct' : className === 'Inventor' ? 'Innovation' : 'Grim Fascination'}"`)
  expect(markup).toContain(name)
  content.entries = []
})
