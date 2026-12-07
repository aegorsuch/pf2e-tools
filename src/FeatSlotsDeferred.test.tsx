// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { FeatSlots, SearchableFeatSlots } from './FeatSlots'
import * as builder from './builder'
import { getSettings, updateSettings } from './settings'
import type { Character, ContentEntry } from './types'

it('reuses closed feat rows during picker interaction and refreshes them for character changes', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const first: ContentEntry = { id: 'first', systems: ['pf2e'], kind: 'feat', source: 'official',
    name: 'First Feat', level: 1, traits: ['Ranger'], description: '', data: {}, effects: [], updatedAt: 0 }
  const second: ContentEntry = { ...first, id: 'second', name: 'Second Feat' }
  const entries = [first, second]
  const c: Character = { id: 'picker-cache', name: 'Test', systems: ['pf2e'], className: 'Ranger', level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, equipment: [], lores: [], languages: [],
    entryIds: [], extraSlots: [], updatedAt: 0,
    feats: [{ name: first.name, type: 'Class Feat', level: 1, slot: 'class:1:0' }] }
  const slots = [{ key: 'class:1:0', category: 'class' as const, level: 1 },
    { key: 'class:2:0', category: 'class' as const, level: 2 }]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const save = vi.fn()
  const choices = vi.spyOn(builder, 'featChoiceOptions')
  const cannyOptions = vi.spyOn(builder, 'cannyAcumenOptions')
  const render = (character: Character) => root.render(<SearchableFeatSlots bare c={character}
    entries={entries} save={save} categories={['class']} plannedFeatSlots={slots} />)
  try {
    await act(async () => render(c))
    const calls = () => choices.mock.calls.filter(call => call[0] === first.name && call[3] === 'class:1:0').length
    const initialCalls = calls()
    expect(initialCalls).toBeGreaterThan(0)
    const picker = container.querySelector<HTMLButtonElement>('[aria-label="L02 Class feat"]')!
    await act(async () => picker.click())
    expect(document.querySelector('[aria-label="L02 Class feat picker"]')).not.toBeNull()
    expect(calls()).toBe(initialCalls)
    const input = document.querySelector<HTMLInputElement>('[aria-label="Search L02 Class feats"]')!
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'second')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(document.querySelector('[aria-label="L02 Class: Second Feat"]')).not.toBeNull()
    expect(calls()).toBe(initialCalls)
    await act(async () => render({ ...c, feats: [{ ...c.feats[0], name: second.name }] }))
    expect(container.textContent).toContain('Second Feat')
    expect(container.textContent).not.toContain('First Feat')
    expect(cannyOptions).not.toHaveBeenCalled()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    choices.mockRestore()
    cannyOptions.mockRestore()
    vi.unstubAllGlobals()
  }
})

it('finds feats beyond the initial picker page through search and show more', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const entries: ContentEntry[] = Array.from({ length: 120 }, (_, index) => ({
    id: `choice-${index}`, systems: ['pf2e'], kind: 'feat', source: 'official',
    name: `Choice ${String(index).padStart(3, '0')}`, level: 1, traits: ['Ranger'],
    description: '', data: {}, effects: [], updatedAt: 0,
  }))
  const c: Character = { id: 'picker-pages', name: 'Test', systems: ['pf2e'], className: 'Ranger', level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, equipment: [], lores: [], languages: [],
    entryIds: [], extraSlots: [], updatedAt: 0, feats: [] }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SearchableFeatSlots bare c={c} entries={entries} save={() => {}}
      categories={['class']} plannedFeatSlots={[{ key: 'class:2:0', category: 'class', level: 2 }]} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="L02 Class feat"]')!.click())
    const option = '[aria-label="L02 Class: Choice 119"]'
    expect(document.querySelector(option)).toBeNull()
    const input = document.querySelector<HTMLInputElement>('[aria-label="Search L02 Class feats"]')!
    const search = async (value: string) => act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await search('Choice 119')
    expect(document.querySelector(option)).not.toBeNull()
    await search('')
    expect(document.querySelector(option)).toBeNull()
    const more = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')]
      .find(button => button.textContent?.startsWith('Show more'))!
    await act(async () => more.click())
    expect(document.querySelector(option)).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('remembers the access and prerequisites filter across feat pickers', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previous = getSettings()
  updateSettings({ featPickerEligibleOnly: false, planSkillPrerequisites: false })
  const feat = (name: string, data: ContentEntry['data'] = {}, traits = ['Ranger']): ContentEntry => ({
    id: name, systems: ['pf2e'], kind: 'feat', source: 'official', name, level: 1,
    traits, description: '', data, effects: [], updatedAt: 0,
  })
  const entries = [
    feat('Available'), feat('Rare but available', {}, ['Ranger', 'Rare']),
    feat('Needs skill', { prerequisite: 'expert in Crafting' }),
    feat('Needs access', { access: 'special membership' }),
    feat('Approved access', { access: 'special membership' }),
  ]
  const c: Character = { id: 'filter-test', name: 'Test', systems: ['pf2e'], className: 'Ranger', level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, equipment: [], lores: [], languages: [],
    entryIds: [], extraSlots: [], updatedAt: 0, feats: [], featAccessOverrides: ['Approved access'] }
  const slots = [{ key: 'class:2:0', category: 'class' as const, level: 2 }]
  const container = document.createElement('div')
  document.body.append(container)
  let root = createRoot(container)
  const render = () => root.render(<SearchableFeatSlots bare c={c} entries={entries} save={() => {}}
    categories={['class']} plannedFeatSlots={slots} />)
  const open = async () => act(async () => container.querySelector<HTMLButtonElement>('[aria-label="L02 Class feat"]')!.click())
  const options = () => [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] .picker-option-row > button')]
    .map(button => button.textContent ?? '')
  try {
    await act(async () => render())
    await open()
    expect(options().some(name => name.includes('Needs skill'))).toBe(true)
    expect(options().some(name => name.includes('Needs access'))).toBe(true)
    const checkbox = [...document.querySelectorAll<HTMLLabelElement>('[role="dialog"] label')]
      .find(label => label.textContent?.includes('Has Access / Meets Prerequisites'))!
      .querySelector<HTMLInputElement>('input')!
    await act(async () => checkbox.click())
    expect(options().some(name => name.includes('Needs skill'))).toBe(false)
    expect(options().some(name => name.includes('Needs access'))).toBe(false)
    expect(options().some(name => name.includes('Available'))).toBe(true)
    expect(options().some(name => name.includes('Rare but available'))).toBe(true)
    expect(options().some(name => name.includes('Approved access'))).toBe(true)
    expect(JSON.parse(localStorage.getItem('app-settings')!).settings.featPickerEligibleOnly).toBe(true)
    await act(async () => root.unmount())
    root = createRoot(container)
    await act(async () => render())
    await open()
    expect(document.querySelector<HTMLInputElement>('[role="dialog"] input[type="checkbox"]')!.checked).toBe(true)
    expect(options().some(name => name.includes('Needs skill') || name.includes('Needs access'))).toBe(false)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    updateSettings(previous)
    vi.unstubAllGlobals()
  }
})

it.each(['class', 'skill'] as const)('checks large %s sheets after rendering and discards stale checks', async category => {
  vi.useFakeTimers()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previous = getSettings()
  updateSettings({ planSkillPrerequisites: false })
  const entry: ContentEntry = { id: 'skill-test', systems: ['pf2e'], kind: 'feat', source: 'official',
    name: 'Skill Test', level: 1, traits: category === 'class' ? ['Ranger'] : ['General', 'Skill'],
    description: '', data: { prerequisite: 'expert in Crafting' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'large-sheet', name: 'Test', systems: ['pf2e'], className: 'Ranger', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, equipment: [], lores: [], languages: [],
    entryIds: [], extraSlots: [], updatedAt: 0, feats: [
      { name: entry.name, type: category === 'class' ? 'Class Feat' : 'Skill Feat', level: 1, slot: `${category}:1:0` },
      ...Array.from({ length: 79 }, (_, index) => ({ name: `Future ${index}`, type: 'Class Feat', level: 21 })),
    ] }
  const slots = [{ key: `${category}:1:0`, category, level: 1 }]
  const entries = [entry]
  const container = document.createElement('div')
  const root = createRoot(container)
  const render = (character: Character) => root.render(<FeatSlots c={character} entries={entries} save={() => {}}
    categories={[category]} plannedFeatSlots={slots} onSearch={() => {}} />)
  try {
    await act(async () => render(c))
    expect(container.textContent).toContain('Skill Test …')
    expect(container.querySelector('[aria-label="Prerequisites unmet"]')).toBeNull()
    await act(async () => render({ ...c, rankOverrides: { Crafting: 2 } }))
    await act(async () => vi.runAllTimers())
    expect(container.textContent).not.toContain('Skill Test …')
    expect(container.querySelector('[aria-label="Prerequisites unmet"]')).toBeNull()
    await act(async () => render(c))
    expect(container.textContent).toContain('Skill Test …')
    await act(async () => vi.runAllTimers())
    expect(container.querySelector('[aria-label="Prerequisites unmet"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    updateSettings(previous)
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
})
