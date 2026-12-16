// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { EquipmentSearch } from './EquipmentSearch'
import { equipmentGroupName } from './equipmentGroups'
import { OwnedScrollSpell, OwnedSpellChip, ScrollAdept, ViperSpellGems, scrollAdeptLimits, scrollAdeptOptions, viperGemOptions, viperGemRanks } from './ScrollsSection'
import type { Character, ContentEntry } from './types'

const spell = (name: string, level: number, tradition = 'Arcane', traits: string[] = []): ContentEntry => ({
  id: name, name, level, traits, kind: 'spell', systems: ['pf2e'], source: 'official',
  data: { tradition }, description: '', effects: [], updatedAt: 0,
})
const fear = spell('Fear', 1)
const haste = spell('Haste', 3)
const heal = spell('Heal', 1, 'Divine')
const cantrip = spell('Ignition', 1, 'Arcane', ['Cantrip'])
const scroll: ContentEntry = { ...fear, id: 'scroll', name: '1st-rank Scroll', kind: 'item', traits: ['Scroll'], data: { bulk: 0.1 } }
const wizard: Character = {
  id: 'wizard', name: 'Wizard', systems: ['pf2e'], level: 10, className: 'Wizard',
  abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
  feats: [{ name: 'Scroll Adept', type: 'Class Feat', level: 10 }], equipment: [],
  spells: [fear, haste, heal, cantrip].map(entry => ({
    name: entry.name, entryId: entry.id, rank: entry.level, cantrip: entry === cantrip,
  })), lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const entries = [fear, haste, heal, cantrip, scroll,
  { ...fear, id: 'wizard-class', name: 'Wizard', kind: 'class' as const, data: { tradition: 'Arcane' } }]

it('scales preparations and limits spellbook choices to distinct eligible ranks', () => {
  expect(scrollAdeptLimits(wizard, entries)).toEqual({ count: 2, maxRank: 3 })
  expect(scrollAdeptLimits({ ...wizard, level: 15 }, entries)).toEqual({ count: 3, maxRank: 6 })
  expect(scrollAdeptLimits({ ...wizard, level: 19 }, entries)).toEqual({ count: 4, maxRank: 8 })
  expect(scrollAdeptLimits({ ...wizard, level: 9 }, entries)).toBeUndefined()
  expect(scrollAdeptOptions(wizard, entries, 2).map(option => [option.entry.name, option.rank]))
    .toEqual([['Fear', 1], ['Fear', 2]])
  const archetype: Character = { ...wizard, className: 'Gunslinger', level: 12, feats: [
    { name: 'Scroll Adept', type: 'Class Feat', level: 10 },
    { name: 'Spellshot Dedication', type: 'Archetype Feat', level: 2 },
    { name: 'Basic Wizard Spellcasting', type: 'Archetype Feat', level: 4 },
    { name: 'Expert Wizard Spellcasting', type: 'Archetype Feat', level: 12 },
  ], spells: [{ name: 'Fear', entryId: fear.id, rank: 1, cantrip: false, bookSlot: 'wizard:1:0' }] }
  expect(scrollAdeptLimits(archetype, entries)).toEqual({ count: 2, maxRank: 2 })
  expect(scrollAdeptOptions(archetype, entries, 2)).toHaveLength(2)
  const saved = { spellId: fear.id, name: fear.name, rank: 1 }
  const reduced = { ...wizard, level: 9, scrollAdeptPreparations: [saved] }
  const markup = renderToStaticMarkup(<ScrollAdept c={reduced} entries={entries} save={() => {}} />)
  expect(markup).toContain('Fear')
  expect(reduced.scrollAdeptPreparations).toEqual([saved])
})

it('prepares different ranks, and consumes scrolls', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  let latest = wizard
  function Sheet() {
    const [character, setCharacter] = useState(wizard)
    latest = character
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><ScrollAdept c={character} entries={entries} save={save} /><ScrollAdept c={character} entries={entries} save={save} inventory /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const click = async (label: string) => {
    const button = document.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)
    expect(button).not.toBeNull()
    await act(async () => button!.click())
  }
  try {
    await act(async () => root.render(<Sheet />))
    expect(container.querySelectorAll('button[aria-label^="Scroll Adept scroll "]')).toHaveLength(1)
    expect(container.querySelector('[aria-label="Scroll Adept scroll 1"]')?.textContent).toBe('+')
    await click('Scroll Adept scroll 1')
    expect(document.querySelector('[aria-label="Select Fear (rank 2)"]')).toBeNull()
    await click('Select Fear (rank 1)')
    expect(latest.scrollAdeptPreparations?.[0]).toMatchObject({ name: 'Fear', rank: 1 })
    expect(container.querySelector('[aria-label="Scroll Adept scroll 2"]')?.textContent).toBe('+')
    await click('Scroll Adept scroll 2')
    expect(document.querySelector('[aria-label="Select Fear (rank 1)"]')).toBeNull()
    expect(document.querySelector('[aria-label="Select Fear (rank 3)"]')).toBeNull()
    await click('Select Fear (rank 2)')
    expect(container.querySelector('[aria-label="Scroll Adept scroll 3"]')).toBeNull()
    expect(container.textContent).toContain('Spell Rank 1')
    expect(container.textContent).toContain('Spell Rank 2')
    const clear = container.querySelectorAll<HTMLButtonElement>('[aria-label="Clear Fear spell slot"]')[0]
    confirm.mockReturnValueOnce(false)
    await act(async () => clear.click())
    expect(latest.scrollAdeptPreparations?.[0]?.rank).toBe(1)
    await act(async () => clear.click())
    expect(latest.scrollAdeptPreparations?.[0]).toBeNull()
    await click('Scroll Adept scroll 1')
    expect(document.querySelector('[aria-label="Select Fear (rank 2)"]')).toBeNull()
    await click('Select Fear (rank 1)')
    const cast = [...container.querySelectorAll('button')].find(button => button.textContent === 'Cast')!
    await act(async () => cast.click())
    expect(latest.scrollAdeptPreparations?.[0]?.used).toBe(true)
    expect(latest.scrollAdeptPreparations).toHaveLength(2)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('advances Scroll Adept through four ranks and keeps saved higher-rank scrolls', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let latest: Character = { ...wizard, level: 19, scrollAdeptPreparations: [{ spellId: fear.id, name: fear.name, rank: 3 }] }
  function Sheet() {
    const [character, setCharacter] = useState(latest)
    latest = character
    return <ScrollAdept c={character} entries={entries} save={patch => setCharacter(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    for (const [index, rank] of [[2, 1], [3, 2], [4, 4]] as const) {
      await act(async () => container.querySelector<HTMLButtonElement>(`[aria-label="Scroll Adept scroll ${index}"]`)!.click())
      await act(async () => document.querySelector<HTMLButtonElement>(`[aria-label="Select Fear (rank ${rank})"]`)!.click())
      expect(latest.scrollAdeptPreparations?.[index - 1]?.rank).toBe(rank)
    }
    expect(latest.scrollAdeptPreparations?.[0]?.rank).toBe(3)
    expect(container.querySelector('[aria-label="Scroll Adept scroll 5"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('groups owned scrolls and casts one from a stack without changing other items', async () => {
  expect(equipmentGroupName(scroll, scroll.name, 'Other equipment')).toBe('Scrolls')
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  let latest: Character = { ...wizard, equipment: [{ name: scroll.name, qty: 2 }, { name: 'Rope', qty: 1 }] }
  function Sheet() {
    const [character, setCharacter] = useState<Character>(latest)
    latest = character
    return <><OwnedScrollSpell c={character} entries={entries} index={0} entry={scroll}
      save={patch => setCharacter(previous => ({ ...previous, ...patch }))} />
      <EquipmentSearch c={character} entries={entries} category="Scrolls"
        save={patch => setCharacter(previous => ({ ...previous, ...patch }))} /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spell on 1st-rank Scroll"]')!.click())
    await act(async () => document.querySelector<HTMLButtonElement>('[aria-label="Select Fear"]')!.click())
    expect(latest.equipment[0].scrollSpell).toBe('Fear')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Add 1st-rank Scroll"]')!.click())
    expect(latest.equipment).toHaveLength(3)
    await act(async () => [...container.querySelectorAll('button')].find(button => button.textContent === 'Cast')!.click())
    expect(latest.equipment[0]).toMatchObject({ qty: 1, scrollSpell: 'Fear' })
    expect(latest.equipment[1]).toEqual({ name: 'Rope', qty: 1 })
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('refreshes scroll picker choices when the catalog changes while open', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { ...wizard, equipment: [{ name: scroll.name, qty: 1 }] }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<OwnedScrollSpell c={c} entries={[fear, scroll]} index={0} entry={scroll} save={save} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spell on 1st-rank Scroll"]')!.click())
    expect(document.querySelector('[aria-label="Select Fear"]')).not.toBeNull()
    await act(async () => root.render(<OwnedScrollSpell c={c} entries={[heal, scroll]} index={0} entry={scroll} save={save} />))
    expect(document.querySelector('[aria-label="Select Fear"]')).toBeNull()
    await act(async () => document.querySelector<HTMLButtonElement>('[aria-label="Select Heal"]')!.click())
    expect(save).toHaveBeenCalledWith({ equipment: [{ name: scroll.name, qty: 1, scrollSpell: 'Heal' }] })
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('provides Viper gems for each castable rank, from the database, spell cache, or owned chips', () => {
  const blast = { ...spell('Blast', 1), systems: ['sf2e'] as const }
  const cache = { ...spell('Delete', 1), systems: ['sf2e'] as const }
  const chipSpell = { ...spell('Healing', 1, 'Divine'), systems: ['sf2e'] as const }
  const locked = { ...spell('Unknown', 1), systems: ['sf2e'] as const }
  const junk = { ...spell('Junk Spell', 1), systems: ['sf2e'] as const }
  const viper: Character = { ...wizard, systems: ['sf2e'], className: 'Technomancer', level: 5,
    technomancerProgrammingLanguage: 'Viper', feats: [],
    spells: [{ name: blast.name, entryId: blast.id, rank: 1, cantrip: false }],
    equipment: [{ name: '1st-rank spell chip', qty: 1, spellChipSpell: chipSpell.id }] }
  const catalog: ContentEntry[] = [blast, cache, chipSpell, locked, junk].map(entry => ({ ...entry, systems: [...entry.systems] }))
  expect(viperGemRanks(viper, catalog)).toEqual([1, 2, 3])
  expect(viperGemOptions(viper, catalog, 1).map(entry => entry.name)).toEqual(['Blast', 'Delete', 'Healing'])
  expect(viperGemOptions({ ...viper, equipment: [] }, catalog, 1).map(entry => entry.name)).toEqual(['Blast', 'Delete'])
  const withJunk: Character = { ...viper, feats: [{ name: 'Junkomancer Dedication', type: 'Class Feat', level: 1 }],
    spells: [...(viper.spells ?? []), { name: junk.name, entryId: junk.id, rank: 1, cantrip: false, bookSlot: 'junk:0' }] }
  expect(viperGemOptions(withJunk, catalog, 1).map(entry => entry.name)).toContain('Junk Spell')
  expect(viperGemOptions({ ...withJunk, feats: [] }, catalog, 1).map(entry => entry.name)).not.toContain('Junk Spell')
  expect(viperGemRanks({ ...viper, technomancerProgrammingLanguage: 'DPS++' }, catalog)).toEqual([])
  expect(viperGemRanks({ ...viper, level: 19 }, catalog)).toContain(10)
})

it('prepares and uses Viper gems without overwriting other ranks', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const blast: ContentEntry = { ...spell('Blast', 1), systems: ['sf2e'] }
  let latest: Character = { ...wizard, systems: ['sf2e'], className: 'Technomancer', level: 3,
    technomancerProgrammingLanguage: 'Viper', feats: [],
    spells: [{ name: blast.name, entryId: blast.id, rank: 1, cantrip: false }] }
  function Sheet() {
    const [character, setCharacter] = useState(latest)
    latest = character
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><ViperSpellGems c={character} entries={[blast]} save={save} /><ViperSpellGems c={character} entries={[blast]} save={save} inventory /></>
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const click = async (label: string) => {
    const button = document.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)
    expect(button).not.toBeNull()
    await act(async () => button!.click())
  }
  try {
    await act(async () => root.render(<Sheet />))
    await click('Rank 1 spell gem')
    const firstOption = document.querySelector('.picker-option-row')!
    expect(firstOption.querySelector('.picker-add')?.textContent).toBe('+')
    expect(firstOption.querySelector('.picker-spell-name')?.textContent).toBe('Blast SF2E')
    await click('Select Blast')
    await click('Rank 2 spell gem')
    const heightened = document.querySelector('.picker-spell-name')!
    expect(heightened.textContent).toBe('+1 Blast SF2E')
    expect([...heightened.querySelectorAll('button')].map(button => button.textContent)).toContain('Blast')
    await click('Select Blast')
    expect(Object.keys(latest.viperSpellGems ?? {})).toEqual(['1', '2'])
    const clearGem = (rank: number) => [...container.querySelectorAll('.spell-slot-group')]
      .find(section => section.querySelector('h5')?.textContent === `Spell Rank ${rank}`)
      ?.querySelector<HTMLButtonElement>('[aria-label="Clear Blast spell slot"]')
    expect(clearGem(2)?.textContent).toBe('×')
    confirm.mockReturnValueOnce(false)
    await act(async () => clearGem(2)!.click())
    expect(Object.keys(latest.viperSpellGems ?? {})).toEqual(['1', '2'])
    await act(async () => clearGem(2)!.click())
    expect(Object.keys(latest.viperSpellGems ?? {})).toEqual(['1'])
    expect(clearGem(2)).toBeNull()
    await click('Rank 2 spell gem')
    await click('Select Blast')
    await click('Cast spell gem rank 1')
    expect(latest.viperSpellGems?.[1].used).toBe(true)
    expect(latest.viperSpellGems?.[2].used).toBeUndefined()
    expect(clearGem(1)?.disabled).toBe(true)
    expect(Object.keys(latest.viperSpellGems ?? {})).toHaveLength(2)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('uses shared spell rows, heightened damage, and synchronized casting for Viper gems', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const lightning: ContentEntry = { ...spell('Lightning Bolt', 3), systems: ['sf2e'],
    data: { tradition: 'Arcane', actions: 'Two Actions', saving_throw: 'basic Reflex', area: 120 } }
  const initial: Character = { ...wizard, systems: ['sf2e'], className: 'Technomancer', level: 7,
    technomancerProgrammingLanguage: 'Viper', feats: [],
    spells: [{ name: lightning.name, entryId: lightning.id, rank: 3, cantrip: false }],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 2, slots: { 3: 2, 4: 2 }, prepared: {}, spentSlots: ['3:0'] },
    viperSpellGems: { 3: { spellId: lightning.id, name: lightning.name }, 4: { spellId: lightning.id, name: lightning.name } } }
  let latest = initial
  function Sheet() {
    const [c, setCharacter] = useState(initial)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return <><ViperSpellGems c={c} entries={[lightning]} save={save} /><ViperSpellGems c={c} entries={[lightning]} save={save} inventory /></>
  }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const group = [...container.querySelectorAll('.spell-slot-group')].find(section => section.querySelector('h5')?.textContent === 'Spell Rank 4')!
    expect(group.querySelector('.spellbook-columns')?.textContent).toBe('SpellDurationRangeDefenseArea/Targets')
    expect(group.querySelector('.rune')?.textContent).toContain('Lightning Bolt (+1)')
    expect(group.querySelector('.innate-spell-row')?.textContent).toContain('Basic Reflex DC 25')
    expect(group.textContent).toContain('120-foot line')
    const roll = group.querySelector<HTMLButtonElement>('[aria-label="Roll Lightning Bolt: Damage"]')!
    expect(roll.textContent).toBe('5d12 Electricity')
    await act(async () => roll.click())
    expect(roll.textContent?.trim()).toBe('5 Electricity')
    expect(latest.viperSpellGems?.[4].used).toBeUndefined()
    const cast = group.querySelector<HTMLButtonElement>('[aria-label="Cast spell gem rank 4"]')!
    confirm.mockReturnValueOnce(false)
    await act(async () => cast.click())
    expect(latest.viperSpellGems?.[4].used).toBeUndefined()
    await act(async () => cast.click())
    expect(latest.viperSpellGems?.[4].used).toBe(true)
    expect(latest.viperSpellGems?.[3].used).toBeUndefined()
    expect(latest.spellcasting).toEqual(initial.spellcasting)
    expect(cast.disabled).toBe(true)
    expect(group.querySelector<HTMLButtonElement>('[aria-label="Clear Lightning Bolt spell slot"]')?.disabled).toBe(true)
    expect(container.querySelectorAll('[aria-label="Cast spell gem rank 4"]')).toHaveLength(1)
  } finally { await act(async () => root.unmount()); vi.restoreAllMocks(); vi.unstubAllGlobals() }
})

it('shows heightening and system labels when selecting a spell for an owned gem', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const gem: ContentEntry = { ...scroll, id: 'gem', name: '2nd-rank spell gem', traits: ['Spell Gem'] }
  let latest: Character = { ...wizard, equipment: [{ name: gem.name, qty: 2 }] }
  function Sheet() {
    const [c, setCharacter] = useState(latest)
    latest = c
    const save = (patch: Partial<Character>) => setCharacter(previous => ({ ...previous, ...patch }))
    return c.equipment.length > 0 ? <OwnedScrollSpell c={c} entries={[...entries, gem]} save={save} index={0} entry={gem} gem /> : null
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    await act(async () => container.querySelector<HTMLButtonElement>(`[aria-label="Spell on ${gem.name}"]`)!.click())
    const row = [...document.querySelectorAll('.picker-option-row')].find(row => row.textContent?.includes('Fear'))!
    expect(row.querySelector('.picker-spell-name')?.textContent).toBe('+1 Fear PF2E')
    await act(async () => row.querySelector<HTMLButtonElement>('[aria-label="Select Fear"]')!.click())
    expect(latest.equipment[0].spellGemSpell).toBe(fear.id)
    expect(latest.equipment[0].scrollSpell).toBeUndefined()
    expect(latest.spells).toEqual(wizard.spells)
    expect(container.querySelector('.innate-spell-row')).not.toBeNull()
    expect(container.querySelector('.rune')?.textContent).toContain('Fear (+1)')
    const clear = container.querySelector<HTMLButtonElement>('[aria-label="Clear Fear spell slot"]')!
    confirm.mockReturnValueOnce(false)
    await act(async () => clear.click())
    expect(latest.equipment[0].spellGemSpell).toBe(fear.id)
    await act(async () => clear.click())
    expect(latest.equipment[0]).toEqual({ name: gem.name, qty: 2, spellGemSpell: undefined })
    expect(container.querySelector('[aria-label="Clear Fear spell slot"]')).toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>(`[aria-label="Spell on ${gem.name}"]`)!.click())
    await act(async () => document.querySelector<HTMLButtonElement>('[aria-label="Select Fear"]')!.click())
    const cast = container.querySelector<HTMLButtonElement>('[aria-label="Cast spell gem Fear"]')!
    confirm.mockReturnValueOnce(false)
    await act(async () => cast.click())
    expect(latest.equipment[0].qty).toBe(2)
    await act(async () => cast.click())
    expect(latest.equipment[0].qty).toBe(1)
    await act(async () => cast.click())
    expect(latest.equipment).toEqual([])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('records spells in owned spell chips for Viper preparations', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const blast: ContentEntry = { ...spell('Blast', 1), systems: ['sf2e'] }
  let latest: Character = { ...wizard, systems: ['sf2e'], className: 'Technomancer',
    technomancerProgrammingLanguage: 'Viper', equipment: [{ name: '1st-rank spell chip', qty: 1 }] }
  function Sheet() {
    const [character, setCharacter] = useState(latest)
    latest = character
    return <OwnedSpellChip c={character} entries={[blast]} index={0} save={patch => setCharacter(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spell on 1st-rank spell chip"]')!.click())
    await act(async () => document.querySelector<HTMLButtonElement>('[aria-label="Select Blast"]')!.click())
    expect(latest.equipment[0].spellChipSpell).toBe(blast.id)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
