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

it.each([
  { name: 'Ring of Maniacal Devices', options: ['Fireball'], rank: 3 },
  { name: 'Ring of Maniacal Devices (Greater)', options: ['Fireball', 'Howling Blizzard'], rank: 7 },
  { name: 'Faith Tattoo', options: ['Heal', 'Breathe Fire'], rank: 1 },
  { name: 'Faith Tattoo (Greater)', options: ['Heal', 'Breathe Fire'], rank: 3 },
  { name: 'Faith Tattoo (Major)', options: ['Heal', 'Breathe Fire'], rank: 5 },
  { name: 'Faith Tattoo (True)', options: ['Heal', 'Breathe Fire'], rank: 7 },
])('uses an innate spell slot for $name', async ({ name, options, rank }) => {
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
    expect(picker.closest('section')?.querySelector('h5')?.textContent).toBe(`Innate Spell Rank ${rank}`)
    expect([...picker.options].map(option => option.value)).toEqual(['', ...options])
    expect(container.querySelector('.spell-category-tabs')?.textContent).not.toContain('Item Spells')
    await act(async () => { picker.value = options[0]; picker.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(c.itemSpellChoices?.[source.id]).toBe(options[0])
    expect(container.querySelector('.innate-spell-row .spell-title')?.textContent).toContain(options[0])
    expect(container.querySelectorAll('.innate-spell-row')).toHaveLength(1)
    const use = container.querySelector<HTMLButtonElement>(`button[aria-label^="Spend ${options[0]} ("]`)!
    await act(async () => use.click())
    expect(container.querySelector('[aria-label="0 of 1 uses remaining"]')).not.toBeNull()
    const clear = container.querySelector<HTMLButtonElement>(`button[aria-label="Clear ${options[0]} spell slot"]`)!
    await act(async () => clear.click())
    expect(c.itemSpellChoices?.[source.id]).toBe('')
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
