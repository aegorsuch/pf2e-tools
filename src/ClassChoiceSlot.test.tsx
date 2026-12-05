// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { ClassChoiceSlot } from './ClassChoiceSlot'
import { SpellsContent } from './SpellsSection'
import { thaumaturgeBuildChoices } from './ThaumaturgeFeatures'
import { ritualChoiceSlots } from './ritualChoices'
import { runesmithBuildChoices } from './RunesmithFeatures'
import { RUNESMITH_RUNES } from './runesmithRunes'
import type { Character, ContentEntry } from './types'

const base: Character = { id: 'choices', name: 'Choices', className: 'Thaumaturge', systems: ['pf2e'], level: 17,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }

it('uses searchable implement slots, excludes duplicates and confirms clearing dependent choices', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
  let c: Character = { ...base, thaumaturge: { implements: ['Tome', 'Wand', 'Weapon'], held: ['Tome'],
    adept: 'Tome', paragon: 'Tome' } }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = () => act(async () => root.render(<>{thaumaturgeBuildChoices({ c, entries: [],
    save: patch => { c = { ...c, ...patch } } }).map(row => <div key={row.key}>{row.control}</div>)}</>))
  const click = async (label: string) => {
    const button = document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)
    expect(button).not.toBeNull()
    await act(async () => button!.click())
    await render()
  }
  try {
    await render()
    await click('Clear First Implement')
    expect(c.thaumaturge?.implements?.[0]).toBe('Tome')
    confirm.mockReturnValue(true)
    await click('Clear First Implement')
    expect(confirm).toHaveBeenCalledTimes(2)
    expect(c.thaumaturge).toMatchObject({ implements: ['', 'Wand', 'Weapon'], held: [] })
    expect(c.thaumaturge?.adept).toBeUndefined()
    expect(c.thaumaturge?.paragon).toBeUndefined()
    await click('First Implement feat')
    const dialog = document.querySelector('[aria-label="First Implement feat picker"]')!
    const options = [...dialog.querySelectorAll('.feat-modal-list button')]
    expect(options.some(button => button.textContent === 'Wand' || button.textContent === 'Weapon')).toBe(false)
    await act(async () => options.find(button => button.textContent === 'Tome')!.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    await render()
    expect(c.thaumaturge?.implements).toEqual(['Tome', 'Wand', 'Weapon'])
    c = { ...c, level: 1 }
    await render()
    expect(container.querySelector('[aria-label="Clear Second Implement"]')).toBeNull()
    expect(c.thaumaturge?.implements).toEqual(['Tome', 'Wand', 'Weapon'])
    c = { ...c, level: 7 }
    await render()
    expect(container.querySelector('[aria-label="Adept implement feat"]')).not.toBeNull()
    expect(container.querySelector('[aria-label="Paragon implement feat"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('preserves string variants sharing source metadata and confirms clearing saved unavailable values', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  const change = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<ClassChoiceSlot c={base} entries={[]} label="Methodology"
      options={['Empiricism|Arcana', 'Empiricism|Religion']} entryFor={() => ({ id: 'empiricism', description: 'Method rules.' })}
      displayName={name => name.replace('|', ' (') + ')'} onChange={change} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Methodology feat"]')!.click())
    const choices = [...document.querySelectorAll<HTMLButtonElement>('[aria-label="Methodology feat picker"] .feat-modal-list button')]
    expect(choices.map(button => button.textContent)).toEqual(['Empiricism (Arcana)', 'Empiricism (Religion)'])
    await act(async () => choices[1].click())
    expect(change).toHaveBeenCalledWith('Empiricism|Religion')
    await act(async () => root.render(<ClassChoiceSlot c={base} entries={[]} label="Methodology"
      options={[]} value="Saved method" onChange={change} />))
    expect(container.textContent).toContain('Saved method')
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Clear Methodology"]')!.click())
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(change).toHaveBeenLastCalledWith('')
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('shows empty granted ritual slots, persists choices and keeps duplicate rituals out of other slots', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let c: Character = { ...base, level: 8, skillPicks: ['Religion'],
    feats: [{ name: 'Thaumaturgic Ritualist', type: 'Class Feat', level: 4 }] }
  const ritual: ContentEntry = { id: 'ritual', name: 'Uncommon Ritual', kind: 'ritual', systems: ['pf2e'],
    source: 'official', level: 4, traits: ['Uncommon'], description: 'Ritual rules.',
    data: { primary_check: 'Religion (trained)' }, effects: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = () => act(async () => root.render(<SpellsContent c={c} entries={[ritual]}
    save={patch => { c = { ...c, ...patch } }} />))
  try {
    await render()
    expect([...container.querySelectorAll('.spell-category-tabs button')].map(button => button.textContent)).toContain('Rituals')
    const slots = ritualChoiceSlots(c)
    await act(async () => container.querySelector<HTMLButtonElement>(`[aria-label="${slots[0].label} feat"]`)!.click())
    const dialog = document.querySelector(`[aria-label="${slots[0].label} feat picker"]`)!
    expect(dialog.querySelector('.feat-modal-list button')?.textContent).toBe('Uncommon Ritual (04)')
    await act(async () => dialog.querySelector<HTMLButtonElement>('.feat-modal-list button')!.click())
    await render()
    expect(c.automaticFeatChoices?.[slots[0].key]).toBe(ritual.name)
    expect(container.querySelector(`[aria-label="Clear ${slots[0].label}"]`)?.closest('.feat-choice')
      ?.querySelector('.feat-name')?.textContent).toContain('Uncommon Ritual (04)')
    expect(container.querySelector('.spell-title')?.textContent).toContain('Uncommon Ritual (04)')
    await act(async () => container.querySelector<HTMLButtonElement>(`[aria-label="${slots[1].label} feat"]`)!.click())
    expect(document.querySelector(`[aria-label="${slots[1].label} feat picker"] .feat-modal-list button`)).toBeNull()
    c = { ...c, level: 3 }
    await render()
    expect(container.querySelector('.innate-spell-group h5')?.textContent).not.toBe('Rituals')
    expect(c.automaticFeatChoices?.[slots[0].key]).toBe(ritual.name)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('clears repertoire selections only after confirmation and removes their etched copies', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
  const names = RUNESMITH_RUNES.filter(rune => rune.level <= 1).slice(0, 2).map(rune => rune.name)
  let c: Character = { ...base, className: 'Runesmith', level: 5, runicRepertoire: names, etchedRunes: [names[0]] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const render = () => act(async () => root.render(<>{runesmithBuildChoices({ c, entries: [],
    save: patch => { c = { ...c, ...patch } } }).map(row => <div key={row.key}>{row.control}</div>)}</>))
  try {
    await render()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Clear Runic Repertoire 1"]')!.click())
    expect(c.runicRepertoire).toEqual(names)
    expect(c.etchedRunes).toEqual([names[0]])
    confirm.mockReturnValue(true)
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Clear Runic Repertoire 1"]')!.click())
    expect(confirm).toHaveBeenCalledTimes(2)
    expect(c.runicRepertoire).toEqual([names[1]])
    expect(c.etchedRunes).toEqual([])
    await render()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Runic Repertoire 2 feat"]')!.click())
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('[aria-label="Runic Repertoire 2 feat picker"] .feat-modal-list button')]
    expect(buttons.some(button => button.textContent === names[1])).toBe(false)
    await act(async () => buttons.find(button => button.textContent === names[0])!.click())
    expect(c.runicRepertoire).toEqual([names[1], names[0]])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    confirm.mockRestore()
    vi.unstubAllGlobals()
  }
})
