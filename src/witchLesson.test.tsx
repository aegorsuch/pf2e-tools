// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { SpellsContent, SpellsSection } from './SpellsSection'
import { classSpellSlots } from './builder'
import { mapAonHits } from './aon'
import type { Character, ContentEntry } from './types'
import snapshot from '../public/data/aon-pf2e.json?raw'

it('prepares, spends, resets, and ranks up the Ceremonial Knife slot without replacing regular slots', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['Dagger', 'Force Barrage'].includes(String(hit._source?.name))), 'pf2e')
  const spell = entries.find(entry => entry.name === 'Force Barrage')!
  const patron: ContentEntry = { id: 'patron', name: 'The Resentment', kind: 'subclass', systems: ['pf2e'],
    source: 'official', level: 1, traits: [], description: '', data: { class: 'Witch', tradition: 'Occult' }, effects: [], updatedAt: 0 }
  entries.push(patron)
  let c: Character = { id: 'knife', name: 'Knife', className: 'Witch', subclass: patron.name, systems: ['pf2e'], level: 6,
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: 'Ceremonial Knife', type: 'Class Feat', level: 6 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    weapons: [{ id: 'dagger', name: 'Dagger', potency: 0, striking: 0, runes: [] }],
    spells: [{ name: spell.name, entryId: spell.id, rank: 1, cantrip: false }],
    spellcasting: { ability: 'int', tradition: 'Occult', rank: 1, slots: {} } }
  const count = Object.values(classSpellSlots(c)!).reduce((total, slots) => total + slots, 0) + 1
  const container = document.createElement('div')
  const root = createRoot(container)
  const save = (patch: Partial<Character>) => {
    c = { ...c, ...patch }
    root.render(<SpellsSection c={c} entries={entries} save={save} />)
  }
  try {
    await act(async () => root.render(<SpellsSection c={c} entries={entries} save={save} />))
    expect(container.querySelector('summary')?.textContent).toContain(`0/${count} spells`)
    const picker = container.querySelector<HTMLSelectElement>('select[aria-label="Spell Rank 1 slot 4"]')!
    expect([...picker.options].map(option => option.textContent)).toContain(spell.name)
    await act(async () => {
      picker.value = spell.id
      picker.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(c.spellcasting?.prepared).toEqual({ 'ceremonial-knife': spell.id })
    expect(container.querySelector('summary')?.textContent).toContain(`1/${count} spells`)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Cast spell slot rank 1 slot 4"]')!.click())
    expect(c.spellcasting?.spentSlots).toEqual(['ceremonial-knife'])
    expect(container.querySelector<HTMLButtonElement>('[aria-label="Cast spell slot rank 1 slot 4"]')!.disabled).toBe(true)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Reset class spell slots"]')!.click())
    expect(c.spellcasting?.spentSlots).toEqual([])
    await act(async () => save({ level: 8 }))
    expect(container.querySelector('[aria-label="Cast spell slot rank 1 slot 4"]')).toBeNull()
    expect(container.querySelector('[aria-label="Cast spell slot rank 2 slot 4"]')).not.toBeNull()
    expect(c.spellcasting?.prepared?.['ceremonial-knife']).toBe(spell.id)
    await act(async () => save({ weapons: [] }))
    expect(container.querySelector('[aria-label="Cast spell slot rank 2 slot 4"]')).toBeNull()
    expect(container.querySelector('[aria-label="Cast spell slot rank 2 slot 3"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('shows Wall of Wind in the familiar and preparation pickers with older cached spell metadata', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: vi.fn() })
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['Personal Blizzard', 'Wall of Wind'].includes(String(hit._source?.name))), 'pf2e')
  const wind = entries.find(entry => entry.name === 'Wall of Wind')!
  delete wind.data.witch_lesson
  const patron: ContentEntry = { id: 'patron', name: 'The Resentment', kind: 'subclass', systems: ['pf2e'],
    source: 'official', level: 1, traits: [], description: '', data: { class: 'Witch', tradition: 'Occult' }, effects: [], updatedAt: 0 }
  entries.push(patron)
  const c: Character = { id: 'snow', name: 'Snow', className: 'Witch', subclass: patron.name, systems: ['pf2e'], level: 6,
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: 'Greater Lesson', type: 'Class Feat', level: 6, choice: 'Personal Blizzard', slot: 'class:6:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'int', tradition: 'Occult', rank: 1, slots: {} } }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellsContent c={c} entries={entries} save={vi.fn()} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Open Witch rank 3"]')!.click())
    expect(container.querySelector('dialog .dirge-rank:not([hidden])')?.textContent).toContain('Wall of Wind')
    expect(container.querySelector('[aria-label="Learn Wall of Wind"]')).toBeNull()
    const picker = container.querySelector<HTMLSelectElement>('select[aria-label="Spell Rank 3 slot 1"]')!
    expect([...picker.options].map(option => option.textContent)).toContain('Wall of Wind')
    expect(container.querySelector('[aria-label="Remove Wall of Wind"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    delete (HTMLDialogElement.prototype as { showModal?: unknown }).showModal
    vi.unstubAllGlobals()
  }
})

it('saves an elemental lesson choice through the familiar picker and makes it preparable', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const showModal = vi.fn()
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: showModal })
  const entry = (name: string, data: ContentEntry['data'], traits: string[] = []): ContentEntry => ({
    id: name, name, kind: 'spell', systems: ['pf2e'], source: 'official', level: 1,
    traits, description: '', data, effects: [], updatedAt: 0,
  })
  const patron = { ...entry('Patron', { class: 'Witch', tradition: 'Occult' }), kind: 'subclass' as const }
  const hex = entry('Elemental Betrayal', { witch_lesson: 'Lesson of the Elements' }, ['Focus', 'Hex'])
  const fire = entry('Breathe Fire', { tradition: 'Primal' })
  const wind = entry('Gust of Wind', { tradition: 'Primal' })
  const entries = [patron, hex, fire, wind]
  let c: Character = { id: 'witch', name: 'Witch', className: 'Witch', subclass: patron.name, systems: ['pf2e'], level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: 'Basic Lesson', type: 'Class Feat', level: 2, choice: hex.name, slot: 'class:2:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'int', tradition: 'Occult', rank: 1, slots: {} } }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch }; root.render(<SpellsContent c={c} entries={entries} save={save} />) }
  try {
    await act(async () => root.render(<SpellsContent c={c} entries={entries} save={save} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Open Witch rank 1"]')!.click())
    expect(showModal).toHaveBeenCalled()
    expect(container.querySelector('[aria-label="Learn Gust of Wind"]')).not.toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Learn Breathe Fire"]')!.click())
    expect(c.spells).toEqual([{ name: fire.name, entryId: fire.id, rank: 1, cantrip: false, bookSlot: 'witch-lesson:class:2:0' }])
    const picker = container.querySelector<HTMLSelectElement>('select[aria-label="Spell Rank 1 slot 1"]')!
    expect([...picker.options].map(option => option.textContent)).toContain('Breathe Fire')
    expect(container.querySelector('[aria-label="Learn Gust of Wind"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    delete (HTMLDialogElement.prototype as { showModal?: unknown }).showModal
    vi.unstubAllGlobals()
  }
})
