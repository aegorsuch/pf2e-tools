// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { SpellsContent } from './SpellsSection'
import type { Character, ContentEntry } from './types'

const entry = (name: string, kind: ContentEntry['kind']): ContentEntry => ({
  id: name, name, kind, systems: ['pf2e'], source: 'official', level: 1,
  traits: [], description: '', data: {}, effects: [], updatedAt: 0,
})

it('tracks Westyr Bloodrager spell slots through casting and slot controls', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const fear = { ...entry('Fear', 'spell'), data: { tradition: 'Divine' } }
  let c: Character = { id: 'bloodrager', name: 'Test', systems: ['pf2e'], level: 6,
    className: 'Barbarian', subclass: 'Bloodrager',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Divine' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
      { name: "Westyr's Wayfinder Repository", type: 'Archetype Feat', level: 6 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'cha', tradition: 'Divine', rank: 1, slots: {}, prepared: { '1:0': 'Fear' } } }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch }; root.render(<SpellsContent c={c} entries={[fear]} save={save} />) }
  try {
    await act(async () => root.render(<SpellsContent c={c} entries={[fear]} save={save} />))
    const cast = container.querySelector<HTMLButtonElement>('[aria-label="Cast spell slot rank 1 slot 1"]')!
    await act(async () => cast.click())
    expect(container.querySelector('[aria-label="1 of 2 rank 1 spell slots remaining"]')).not.toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spend rank 1 spell slot 2"]')!.click())
    expect(c.spellcasting?.spentSlots).toEqual(['1:0', '1:1'])
    expect(cast.disabled).toBe(true)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Restore rank 1 spell slot 1"]')!.click())
    expect(container.querySelector('[aria-label="1 of 2 rank 1 spell slots remaining"]')).not.toBeNull()
    expect(cast.disabled).toBe(false)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it.each([
  { name: 'Ring of Maniacal Devices', options: ['Fireball'] },
  { name: 'Ring of Maniacal Devices (Greater)', options: ['Fireball', 'Howling Blizzard'] },
  { name: 'Faith Tattoo', options: ['Heal', 'Breathe Fire'] },
  { name: 'Faith Tattoo (Greater)', options: ['Heal', 'Breathe Fire'] },
  { name: 'Faith Tattoo (Major)', options: ['Heal', 'Breathe Fire'] },
  { name: 'Faith Tattoo (True)', options: ['Heal', 'Breathe Fire'] },
])('uses an item spell slot for $name', async ({ name, options }) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  const source = entry(name, 'item')
  const deity = { ...entry('Patron', 'deity'), data: { divine_font: 'Heal', cleric_spells: '1st: Breathe Fire' } }
  const entries = [source, deity, ...['Fireball', 'Howling Blizzard', 'Heal', 'Harm', 'Breathe Fire'].map(name => entry(name, 'spell'))]
  let c: Character = { id: 'item-choice', name: 'Test', systems: ['pf2e'], level: 18, deity: 'Patron',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name, qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch }; root.render(<SpellsContent c={c} entries={entries} save={save} />) }
  const label = `${name.replace(/ \(Greater\)$/, '')} spell`
  try {
    await act(async () => root.render(<SpellsContent c={c} entries={entries} save={save} />))
    const picker = container.querySelector<HTMLSelectElement>(`select[aria-label="${label}"]`)!
    expect(picker.closest('div[hidden]')).toBeNull()
    expect(picker.closest('section')?.querySelector('h5')?.textContent).toBe('Item Spells')
    expect([...picker.options].map(option => option.value)).toEqual(['', ...options])
    expect(container.querySelector('.spell-category-tabs')?.textContent).toContain('Item Spells 0/1')
    await act(async () => { picker.value = options[0]; picker.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(c.itemSpellChoices?.[source.id]).toBe(options[0])
    expect(container.querySelector('.spell-category-tabs')?.textContent).toContain('Item Spells 1/1')
    expect(container.querySelector('.innate-spell-row .spell-title')?.textContent).toContain(options[0])
    expect(container.querySelectorAll('.innate-spell-row')).toHaveLength(1)
    const use = container.querySelector<HTMLButtonElement>(`button[aria-label^="Spend ${options[0]} ("]`)!
    await act(async () => use.click())
    expect(container.querySelector('[aria-label="0 of 1 uses remaining"]')).not.toBeNull()
    expect(container.querySelector('.spell-category-tabs')?.textContent).toContain('Item Spells 1/1')
    const clear = container.querySelector<HTMLButtonElement>(`button[aria-label="Clear ${options[0]} spell slot"]`)!
    await act(async () => clear.click())
    expect(c.itemSpellChoices?.[source.id]).toBe('')
    expect(container.querySelector('.spell-category-tabs')?.textContent).toContain('Item Spells 0/1')
    const reopened = container.querySelector<HTMLSelectElement>(`select[aria-label="${label}"]`)!
    await act(async () => { reopened.value = options.at(-1)!; reopened.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(container.querySelector('.innate-spell-row .spell-title')?.textContent).toContain(options.at(-1))
    expect(container.querySelector('[aria-label="0 of 1 uses remaining"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('sorts chosen item spells with other item spells when choices change', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  const ring = entry('Ring of Maniacal Devices (Greater)', 'item')
  const tattoo = entry('Faith Tattoo', 'item')
  const deity = { ...entry('Patron', 'deity'), data: { divine_font: 'Heal' } }
  const charm = { ...entry('Charm', 'item'), spellGrants: [{ kind: 'innate' as const, spells: ['Alarm', 'Haste'], rank: 1 }] }
  const entries = [ring, tattoo, deity, charm, ...['Alarm', 'Fireball', 'Haste', 'Heal', 'Howling Blizzard']
    .map(name => entry(name, 'spell'))]
  let c: Character = { id: 'item-sorting', name: 'Test', systems: ['pf2e'], level: 18, deity: 'Patron',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [ring, tattoo, charm].map(item => ({ name: item.name, qty: 1 })),
    itemSpellChoices: { [tattoo.id]: 'Heal' },
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch }; root.render(<SpellsContent c={c} entries={entries} save={save} />) }
  const names = () => [...container.querySelectorAll('.innate-spell-row .spell-title')]
    .map(title => ['Alarm', 'Fireball', 'Haste', 'Heal', 'Howling Blizzard'].find(name => title.textContent?.startsWith(name)))
  try {
    await act(async () => root.render(<SpellsContent c={c} entries={entries} save={save} />))
    expect(names()).toEqual(expect.arrayContaining(['Alarm', 'Haste', 'Heal']))
    const picker = container.querySelector<HTMLSelectElement>('select[aria-label="Ring of Maniacal Devices spell"]')!
    await act(async () => { picker.value = 'Fireball'; picker.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(names()).toEqual(['Alarm', 'Fireball', 'Haste', 'Heal'])
    const clear = container.querySelector<HTMLButtonElement>('button[aria-label="Clear Fireball spell slot"]')!
    await act(async () => clear.click())
    const reopened = container.querySelector<HTMLSelectElement>('select[aria-label="Ring of Maniacal Devices spell"]')!
    await act(async () => { reopened.value = 'Howling Blizzard'; reopened.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(names()).toEqual(['Alarm', 'Haste', 'Heal', 'Howling Blizzard'])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('preserves invalid tattoo choices until the deity provides eligible spells', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const tattoo = entry('Faith Tattoo', 'item')
  const entries = [tattoo, entry('Heal', 'spell')]
  let c: Character = { id: 'tattoo-choice', name: 'Test', systems: ['pf2e'], level: 11,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name: tattoo.name, qty: 1 }], itemSpellChoices: { [tattoo.id]: 'Heal' },
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellsContent c={c} entries={entries} save={() => {}} />))
    expect(container.textContent).toContain('Select a deity with available spell data.')
    expect(container.querySelector<HTMLSelectElement>('select[aria-label="Faith Tattoo spell"]')?.value).toBe('Heal')
    const deity = { ...entry('Patron', 'deity'), data: { divine_font: 'Heal' } }
    c = { ...c, deity: 'Patron' }
    await act(async () => root.render(<SpellsContent c={c} entries={[...entries, deity]} save={() => {}} />))
    expect(container.querySelector('.innate-spell-row .spell-title')?.textContent).toContain('Heal')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
