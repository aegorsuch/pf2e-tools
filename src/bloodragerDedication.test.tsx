// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { FeatSlots } from './FeatSlots'
import type { Character, ContentEntry } from './types'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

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
  await act(async () => { picker.value = 'Arcane'; picker.dispatchEvent(new Event('change', { bubbles: true })) })
  expect(c.feats[0].choice).toBe('Arcane')
  await act(async () => render())
  expect(container.textContent).toContain('Bloodrager Dedication (Arcane)')
  expect(container.querySelector('select[aria-label="Bloodrager Dedication tradition"]')).toBeNull()
  await act(async () => root.unmount())
  container.remove()
  vi.restoreAllMocks()
})
