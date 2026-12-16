// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { SearchableSelect } from './SearchableSelect'
import { CharacterFilters } from './CharacterFilters'
import { selectedClassArchetype } from './builder'
import type { Character, ContentEntry } from './types'

it('searches and selects both base classes and class archetypes in the character filter', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'spellshot', name: 'Spellshot', className: 'Gunslinger', subclass: 'Way of the Spellshot',
    systems: ['pf2e'], level: 1, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const classArchetypeName = (character: Character) => {
    const archetype = selectedClassArchetype(character)
    return archetype && `${archetype.className} (${archetype.name})`
  }
  const onChange = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<CharacterFilters characters={[c]} filters={{ ancestry: '', className: '' }}
      classArchetypeName={classArchetypeName} onChange={onChange} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Filter characters by class"]')!.click())
    const search = document.querySelector<HTMLInputElement>('[aria-label="Search filter characters by class"]')!
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(search, 'gunslinger')
      search.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(document.querySelector('[aria-label="Filter characters by class: Gunslinger"]')).not.toBeNull()
    const variant = document.querySelector<HTMLButtonElement>('[aria-label="Filter characters by class: Gunslinger (Spellshot)"]')!
    expect(variant).not.toBeNull()
    await act(async () => variant.click())
    expect(onChange).toHaveBeenCalledWith({ ancestry: '', className: 'Gunslinger (Spellshot)' })
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('reuses filtered choices when showing more, but refreshes them when the system changes', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const spells = new Map(Array.from({ length: 240 }, (_, index) => {
    const name = `Spell ${String(index).padStart(3, '0')}`
    const spell: ContentEntry = { id: name, name, kind: 'spell', systems: [index < 120 ? 'pf2e' : 'sf2e'],
      source: 'official', level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }
    return [name, spell] as const
  }))
  const optionSpell = vi.fn((name: string) => spells.get(name))
  const children = [...spells.keys()].map(name => <option key={name}>{name}</option>)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SearchableSelect aria-label="Spell" value="" optionSpell={optionSpell}>
      {children}
    </SearchableSelect>))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spell"]')!.click())
    expect(document.querySelectorAll('.picker-option-row')).toHaveLength(100)
    expect(optionSpell).toHaveBeenCalledTimes(240)

    optionSpell.mockClear()
    const more = [...document.querySelectorAll('button')].find(button => button.textContent?.startsWith('Show more'))!
    await act(async () => more.click())
    expect(document.querySelectorAll('.picker-option-row')).toHaveLength(200)
    expect(optionSpell).not.toHaveBeenCalled()

    const system = document.querySelector<HTMLSelectElement>('[aria-label="Systems"]')!
    await act(async () => {
      system.value = 'sf2e'
      system.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(optionSpell).toHaveBeenCalled()
    expect(document.querySelector('[aria-label="Spell: Spell 000"]')).toBeNull()
    expect(document.querySelector('[aria-label="Spell: Spell 120"]')).not.toBeNull()

    const search = document.querySelector<HTMLInputElement>('[aria-label="Search spell"]')!
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(search, '230')
      search.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(document.querySelector('[aria-label="Spell: Spell 120"]')).toBeNull()
    expect(document.querySelector('[aria-label="Spell: Spell 230"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('resolves sort names once per option and refreshes them when options change', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const optionSortName = vi.fn((value: string) => value)
  const options = Array.from({ length: 240 }, (_, index) => `Spell ${String(239 - index).padStart(3, '0')}`)
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SearchableSelect aria-label="Spell" value="" optionLevel={() => 1} optionSortName={optionSortName}>
      {options.map(name => <option key={name}>{name}</option>)}
    </SearchableSelect>))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Spell"]')!.click())
    expect(optionSortName).toHaveBeenCalledTimes(options.length)
    expect(document.querySelector('.picker-option-row button')?.textContent).toBe('Spell 000')
    optionSortName.mockClear()
    await act(async () => root.render(<SearchableSelect aria-label="Spell" value="" optionLevel={() => 1} optionSortName={optionSortName}>
      {options.slice(0, 20).map(name => <option key={name}>{name}</option>)}
    </SearchableSelect>))
    expect(optionSortName).toHaveBeenCalledTimes(20)
    expect(document.querySelector('.picker-option-row button')?.textContent).toBe('Spell 220')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
