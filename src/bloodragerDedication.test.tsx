// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { FeatSlots } from './FeatSlots'
import { getSettings, updateSettings } from './settings'
import { homebrewCharacterOptions } from './supplemental'
import type { Character, ContentEntry } from './types'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

it('offers Charismatic Bloodrager feats in the archetype picker, not the class picker', async () => {
  const previous = getSettings()
  updateSettings({ freeArchetype: true, bloodragerClassFeat: true })
  const dedication: ContentEntry = { id: 'bloodrager', kind: 'feat', name: 'Bloodrager Dedication', level: 2,
    traits: ['Archetype', 'Dedication'], source: 'official', systems: ['pf2e'], description: '',
    data: { prerequisite: 'Bloodrager', archetype: 'Bloodrager' }, effects: [], updatedAt: 0 }
  const entries = [dedication, ...homebrewCharacterOptions([])]
  const c: Character = { id: 'barbarian', name: 'Barbarian', className: 'Barbarian', subclass: 'Bloodrager',
    systems: ['pf2e'], level: 2, abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 14 },
    feats: [{ name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0', choice: 'Occult' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<><FeatSlots c={c} entries={entries} save={() => {}} categories={['class']} />
      <FeatSlots c={c} entries={entries} save={() => {}} categories={['archetype']}
        search={{ 'archetype:2:0:open': '1' }} onSearch={() => {}} /></>))
    const classPicker = container.querySelector<HTMLSelectElement>('select[aria-label="L02 Class feat"]')!
    const archetypePicker = document.querySelector('[aria-label="L02 Dedication feat picker"]')!
    expect(archetypePicker).not.toBeNull()
    expect([...classPicker.options].some(option => option.textContent?.includes('Charismatic Bloodrager'))).toBe(false)
    for (const tradition of ['Arcane', 'Divine', 'Primal', 'Occult']) {
      const option = archetypePicker.querySelector<HTMLButtonElement>(`button[aria-label^="L02 Dedication: Charismatic Bloodrager (${tradition})"]`)!
      expect(option).not.toBeNull()
      expect(option.disabled).toBe(tradition !== 'Occult')
    }
  } finally {
    await act(async () => root.unmount())
    container.remove()
    updateSettings(previous)
  }
})

it('allows a level 2 class feat alongside Bloodrager Dedication', async () => {
  const previous = getSettings()
  updateSettings({ bloodragerClassFeat: true })
  const dedication: ContentEntry = { id: 'bloodrager', kind: 'feat', name: 'Bloodrager Dedication', level: 2,
    traits: ['Archetype', 'Dedication'], source: 'official', systems: ['pf2e'], description: '',
    data: { prerequisite: 'Bloodrager', archetype: 'Bloodrager' }, effects: [], updatedAt: 0 }
  const feat: ContentEntry = { ...dedication, id: 'test-barbarian', name: 'Test Barbarian Feat',
    traits: ['Barbarian'], data: {} }
  let c: Character = { id: 'barbarian', name: 'Barbarian', className: 'Barbarian', subclass: 'Bloodrager',
    systems: ['pf2e'], level: 2, abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0', choice: 'Primal' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  await act(async () => root.render(<FeatSlots c={c} entries={[dedication, feat]} save={save} categories={['class']} />))
  const picker = container.querySelector<HTMLSelectElement>('select[aria-label="L02 Class feat"]')!
  const option = [...picker.options].find(item => item.textContent === feat.name)!
  expect(option.disabled).toBe(false)
  await act(async () => { picker.value = option.value; picker.dispatchEvent(new Event('change', { bubbles: true })) })
  expect(c.feats).toContainEqual(expect.objectContaining({ name: feat.name, slot: 'class:2:bloodrager' }))
  expect(c.feats).toContainEqual(expect.objectContaining({ name: dedication.name, choice: 'Primal', slot: 'class:2:0' }))
  await act(async () => root.unmount())
  container.remove()
  updateSettings(previous)
})

it('clears only the required Bloodrager tradition and restores its picker', async () => {
  const dedication: ContentEntry = { id: 'bloodrager', kind: 'feat', name: 'Bloodrager Dedication', level: 2,
    traits: ['Archetype', 'Dedication'], source: 'official', systems: ['pf2e'], description: '',
    data: { prerequisite: 'Bloodrager', archetype: 'Bloodrager' }, effects: [], updatedAt: 0 }
  let c: Character = { id: 'barbarian', name: 'Barbarian', className: 'Barbarian', subclass: 'Bloodrager',
    systems: ['pf2e'], level: 2, abilities: { str: 18, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0', choice: 'Divine' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const render = () => root.render(<FeatSlots c={c} entries={[dedication]} save={save} categories={['archetype']} />)
  await act(async () => render())
  expect(container.textContent).toContain('Bloodrager Dedication (Divine)')
  expect(container.querySelector('select[aria-label="Bloodrager Dedication tradition"]')).toBeNull()
  await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Clear Bloodrager Dedication tradition"]')!.click())
  expect(c.feats[0].choice).toBe('Divine')
  confirm.mockReturnValue(true)
  await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Clear Bloodrager Dedication tradition"]')!.click())
  expect(c.feats).toHaveLength(1)
  expect(c.feats[0].choice).toBeUndefined()
  await act(async () => render())
  const picker = container.querySelector<HTMLSelectElement>('select[aria-label="Bloodrager Dedication tradition"]')!
  expect(picker).not.toBeNull()
  expect([...picker.options].map(option => [option.value, option.textContent])).toContainEqual(['Primal', 'Primal (Homebrew)'])
  expect([...picker.options].map(option => [option.value, option.textContent])).toContainEqual(['Occult', 'Occult (Homebrew)'])
  await act(async () => { picker.value = 'Primal'; picker.dispatchEvent(new Event('change', { bubbles: true })) })
  expect(c.feats[0].choice).toBe('Primal')
  await act(async () => render())
  expect(container.textContent).toContain('Bloodrager Dedication (Primal)')
  expect(container.querySelector('select[aria-label="Bloodrager Dedication tradition"]')).toBeNull()
  await act(async () => root.unmount())
  container.remove()
  vi.restoreAllMocks()
})
