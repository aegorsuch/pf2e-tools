// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { mapAonHits } from './aon'
import { classExtraSlots, classSpellSlots, spellReservoirWeapons } from './builder'
import { SpellsContent } from './SpellsSection'
import type { Character, ContentEntry } from './types'
import pf2eSnapshot from '../public/data/aon-pf2e.json?raw'

const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
const entries = mapAonHits(hits.filter(hit => ['Library Robes', 'Scroll Robes', 'Sorcerer', 'Force Barrage', 'Aldori Dueling Sword', 'Spell Reservoir']
  .includes(String(hit._source?.name))), 'pf2e')
const spell = entries.find(entry => entry.kind === 'spell' && entry.name === 'Force Barrage')!
const base: Character = {
  id: 'robes', name: 'Caster', className: 'Sorcerer', systems: ['pf2e'], level: 20,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  armors: [{ id: 'robes', name: 'Library Scroll Robes', potency: 0, resilient: 0, runes: [], worn: true }],
  spells: [{ name: spell.name, entryId: spell.id, rank: 1, cantrip: false }],
}
const catalog: ContentEntry[] = [...entries, { ...entries.find(entry => entry.name === 'Sorcerer')!,
  id: 'test-sorcerer', data: { tradition: 'Arcane' } }]

it('migrates the legacy scroll selection and spent state into its class slot', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let c: Character = { ...base, className: 'Wizard', libraryScroll: { rank: 3, spell: spell.id, spent: true } }
  const wizard: ContentEntry = { ...catalog.find(entry => entry.name === 'Sorcerer')!, id: 'wizard', name: 'Wizard',
    data: { tradition: 'Arcane' } }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellsContent c={c} entries={[...catalog, wizard]}
      save={patch => { c = { ...c, ...patch } }} />))
    expect(c.libraryScroll).toEqual({ rank: 3 })
    expect(c.spellcasting?.prepared?.['library-robes']).toBe(spell.id)
    expect(c.spellcasting?.spentSlots).toContain('library-robes')
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('grants independent class slots for each Spell Reservoir and preserves their ranks', () => {
  const weapons = ['first', 'second'].map(id => ({
    id, name: 'Arcane Enforcer Aldori Dueling Sword', potency: 0, striking: 0, runes: [],
  }))
  const c: Character = { ...base, level: 5, weapons, spellReservoirs: { first: { rank: 1 }, second: { rank: 3 } } }
  const extras = (character: Character) => classExtraSlots(character, catalog).filter(extra => extra.source === 'Spell Reservoir')
  expect(spellReservoirWeapons(c, catalog)).toHaveLength(2)
  expect(extras(c)).toEqual([
    { key: 'spell-reservoir:first', rank: 1, source: 'Spell Reservoir' },
    { key: 'spell-reservoir:second', rank: 3, source: 'Spell Reservoir' },
  ])
  expect(extras({ ...c, level: 1 })[1].rank).toBe(1)
  expect(extras({ ...c, weapons: [weapons[1]] })).toEqual([extras(c)[1]])
  expect(extras({ ...c, className: 'Fighter' })).toEqual([])
  const mundane = { ...weapons[0], name: 'Aldori Dueling Sword', runes: ['Spell Reservoir'] }
  expect(extras({ ...c, weapons: [mundane] })).toEqual([extras(c)[0]])
  expect(extras({ ...c, weapons: [{ ...mundane, runes: [] }] })).toEqual([])
})

it('allows a signature spell to spend and reset its reservoir class slot', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const slots = classSpellSlots(base)!
  let latest: Character
  const initial: Character = { ...base, armors: [], weapons: [{
    id: 'sword', name: 'Arcane Enforcer Aldori Dueling Sword', potency: 0, striking: 0, runes: [],
  }], spellReservoirs: { sword: { rank: 1 } }, spellcasting: {
    ability: 'cha', tradition: 'Arcane', rank: 1, slots, prepared: { '1:0': spell.id },
    signatureSpells: { 1: '1:0' }, spentSlots: Array.from({ length: slots[1] }, (_, index) => `1:${index}`),
  } }
  function Sheet() {
    const [c, setC] = useState(initial)
    latest = c
    return <SpellsContent c={c} entries={catalog} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const cast = container.querySelector<HTMLButtonElement>(`button[aria-label="Cast signature spell ${spell.name} at rank 1"]`)!
    expect(cast.disabled).toBe(false)
    await act(async () => cast.click())
    expect(latest!.spellcasting?.spentSlots).toContain('spell-reservoir:sword')
    expect(container.querySelector<HTMLButtonElement>(`button[aria-label="Cast signature spell ${spell.name} at rank 1"]`)!.disabled).toBe(true)
    await act(async () => container.querySelector<HTMLButtonElement>('button[aria-label="Reset class spell slots"]')!.click())
    expect(latest!.spellcasting?.spentSlots).toEqual([])
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('casts a prepared reservoir slot with its own spent state', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const wizard: ContentEntry = { ...catalog.find(entry => entry.name === 'Sorcerer')!, id: 'wizard', name: 'Wizard',
    data: { tradition: 'Arcane' } }
  let latest: Character
  const initial: Character = { ...base, className: 'Wizard', level: 5, armors: [], weapons: [{
    id: 'sword', name: 'Arcane Enforcer Aldori Dueling Sword', potency: 0, striking: 0, runes: [],
  }], spellReservoirs: { sword: { rank: 1 } }, spellcasting: {
    ability: 'int', tradition: 'Arcane', rank: 1, slots: {}, prepared: { 'spell-reservoir:sword': spell.id },
  } }
  function Sheet() {
    const [c, setC] = useState(initial)
    latest = c
    return <SpellsContent c={c} entries={[...catalog, wizard]} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const source = container.querySelector<HTMLElement>('[title="Spell Reservoir"]')!
    const cast = source.closest('li')!.querySelector<HTMLButtonElement>('button[aria-label^="Cast spell slot rank 1"]')!
    expect(cast.disabled).toBe(false)
    await act(async () => cast.click())
    expect(latest!.spellcasting?.spentSlots).toContain('spell-reservoir:sword')
    expect(container.querySelector<HTMLElement>('[title="Spell Reservoir"]')!.closest('li')!
      .querySelector<HTMLButtonElement>('button[aria-label^="Cast spell slot rank 1"]')!.disabled).toBe(true)
    const rank = container.querySelector<HTMLSelectElement>('select[aria-label="Arcane Enforcer Aldori Dueling Sword Spell Reservoir rank"]')!
    await act(async () => { rank.value = '2'; rank.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(latest!.spellReservoirs?.sword.rank).toBe(2)
    expect(latest!.spellcasting?.spentSlots).toContain('spell-reservoir:sword')
    expect(container.querySelector<HTMLElement>('[title="Spell Reservoir"]')!.closest('li')!
      .querySelector<HTMLButtonElement>('button[aria-label^="Cast spell slot rank 2"]')!.disabled).toBe(true)
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('casts and resets an innate Spell Reservoir independently of other weapons', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const weapons = ['first', 'second'].map(id => ({
    id, name: 'Arcane Enforcer Aldori Dueling Sword', potency: 0, striking: 0, runes: [],
  }))
  let latest: Character
  const initial: Character = { ...base, className: 'Fighter', weapons, armors: [],
    spellReservoirs: { first: { rank: 1, spell: spell.name }, second: { rank: 3, spell: spell.name } } }
  function Sheet() {
    const [c, setC] = useState(initial)
    latest = c
    return <SpellsContent c={c} entries={catalog} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const casts = container.querySelectorAll<HTMLButtonElement>('button[aria-label="Cast Arcane Enforcer Aldori Dueling Sword Spell Reservoir"]')
    expect(casts).toHaveLength(2)
    expect(casts[0].disabled).toBe(false)
    await act(async () => casts[0].click())
    expect(latest!.spellReservoirs?.first.spent).toBe(true)
    expect(latest!.spellReservoirs?.second.spent).toBeUndefined()
    await act(async () => container.querySelector<HTMLButtonElement>('button[aria-label="Reset Arcane Enforcer Aldori Dueling Sword Spell Reservoir"]')!.click())
    expect(latest!.spellReservoirs?.first.spent).toBe(false)
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('lets a signature spell use the robe slot and reset it with class slots', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const slots = classSpellSlots(base)!
  let latest: Character
  const initial: Character = { ...base, spellcasting: { ability: 'cha', tradition: 'Arcane', rank: 1, slots,
    prepared: { '1:0': spell.id }, signatureSpells: { 1: '1:0' },
    spentSlots: Array.from({ length: slots[9] }, (_, index) => `9:${index}`) } }
  function Sheet() {
    const [c, setC] = useState(initial)
    latest = c
    return <SpellsContent c={c} entries={catalog} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const rank = container.querySelector<HTMLSelectElement>(`select[aria-label="Cast rank for ${spell.name}"]`)!
    await act(async () => { rank.value = '9'; rank.dispatchEvent(new Event('change', { bubbles: true })) })
    const cast = container.querySelector<HTMLButtonElement>(`button[aria-label="Cast signature spell ${spell.name} at rank 9"]`)!
    expect(cast.disabled).toBe(false)
    await act(async () => cast.click())
    expect(latest!.spellcasting?.spentSlots).toContain('library-robes')
    expect(container.querySelector<HTMLButtonElement>(`button[aria-label="Cast signature spell ${spell.name} at rank 9"]`)!.disabled).toBe(true)
    await act(async () => container.querySelector<HTMLButtonElement>('button[aria-label="Reset class spell slots"]')!.click())
    expect(latest!.spellcasting?.spentSlots).toEqual([])
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('adds the Library Scroll Robes slot at the highest rank the character can cast, up to the item limit', () => {
  const rank = (level: number) => classExtraSlots({ ...base, level }, catalog).find(extra => extra.key === 'library-robes')?.rank
  expect(rank(5)).toBe(Math.max(...Object.entries(classSpellSlots({ ...base, level: 5 }) ?? {}).filter(([, n]) => n > 0).map(([r]) => Number(r))))
  expect(rank(5)).toBe(3)
  expect(rank(20)).toBe(9)
})
