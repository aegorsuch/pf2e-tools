// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { Search } from './GearSection'
import type { Character, ContentEntry } from './types'

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.replaceChildren()
})

it.each(['weapon', 'armor'] as const)('selects and clears multiple %s traits in the picker', async kind => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'test', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const base: ContentEntry = { id: 'base', systems: ['pf2e'], kind, source: 'official', name: 'Base', level: 0,
    traits: [], description: '', data: kind === 'weapon'
      ? { weapon_category: 'Martial', damage: '1d8 slashing' } : { armor_category: 'Light', ac: 1 },
    effects: [], updatedAt: 0 }
  const entries = [
    { ...base, id: 'both', name: 'Both Traits', traits: ['Laser', 'Tech'] },
    { ...base, id: 'tech', name: 'Tech Only', traits: ['Tech'] },
    { ...base, id: 'laser', name: 'Laser Only', traits: ['Laser'] },
    { ...base, id: 'magic', name: 'Magic Gear', traits: ['Magical', 'Distinct'] },
  ]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const button = (text: string) => [...document.querySelectorAll('button')].find(item => item.textContent === text)!
  const checkbox = (text: string) => [...document.querySelectorAll('label')].find(item => item.textContent?.trim() === text)!
    .querySelector<HTMLInputElement>('input[type=checkbox]')!
  const results = () => container.querySelector('.gear-results')!.textContent!
  try {
    await act(async () => root.render(<Search c={c} entries={entries} save={() => {}} kind={kind}
      label="Add Gear" onPick={() => {}} />))
    await act(async () => button('Add Gear').click())
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Traits"]')!.click())
    const search = document.querySelector<HTMLInputElement>('[aria-label="Search traits"]')!
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(search, 'laser')
      search.dispatchEvent(new Event('input', { bubbles: true }))
    })

    expect(checkbox('Laser')).not.toBeNull()
    expect([...document.querySelectorAll('label')].some(item => item.textContent?.trim() === 'Tech')).toBe(false)
    await act(async () => checkbox('Laser').click())
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(search, '')
      search.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => checkbox('Tech').click())
    expect(document.querySelector('[aria-label="Traits picker"]')).not.toBeNull()
    expect(checkbox('Laser').checked).toBe(true)
    expect(checkbox('Tech').checked).toBe(true)
    expect(results()).toContain('Both Traits')
    expect(results()).not.toContain('Laser Only')
    expect(results()).not.toContain('Tech Only')
    await act(async () => button('Done').click())
    expect(container.querySelector('[aria-label="Traits"]')?.textContent).toBe('Traits (2)')
    await act(async () => button('Specific').click())
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Traits"]')!.click())
    expect(checkbox('Laser').checked).toBe(true)
    await act(async () => checkbox('Laser').click())
    await act(async () => button('Done').click())
    await act(async () => button('Standard').click())
    expect(results()).toContain('Both Traits')
    expect(results()).toContain('Tech Only')
    expect(results()).not.toContain('Laser Only')
    await act(async () => button('Cancel').click())
    await act(async () => button('Add Gear').click())
    expect(container.querySelector('[aria-label="Traits"]')?.textContent).toBe('All Traits')
    expect(results()).toContain('Laser Only')
  } finally { await act(async () => root.unmount()) }
})

it('offers Unarmed in weapon traits and filters unarmed attacks even without an explicit trait', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'test', systems: ['pf2e'], name: 'Test', level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const base: ContentEntry = { id: 'claw', systems: ['pf2e'], kind: 'weapon', source: 'official', name: 'Test Tentacle', level: 0,
    traits: ['Agile'], description: '', data: { weapon_category: 'Unarmed', damage: '1d4 slashing' },
    effects: [], updatedAt: 0 }
  const entries = [base, { ...base, id: 'sword', name: 'Sword', data: { weapon_category: 'Martial', damage: '1d6 slashing' } }]
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Search c={c} entries={entries} save={() => {}} kind="weapon"
      label="Add Weapon" onPick={() => {}} />))
    await act(async () => [...container.querySelectorAll('button')].find(button => button.textContent === 'Add Weapon')!.click())
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Traits"]')!.click())
    const option = [...document.querySelectorAll('label')].find(label => label.textContent?.trim() === 'Unarmed')
    expect(option).toBeDefined()
    await act(async () => option!.querySelector<HTMLInputElement>('input')!.click())
    expect(container.querySelector('.gear-results')!.textContent).toContain('Test Tentacle')
    expect(container.querySelector('.gear-results')!.textContent).not.toContain('Sword')
  } finally { await act(async () => root.unmount()) }
})
