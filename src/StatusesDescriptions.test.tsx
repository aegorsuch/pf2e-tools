// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { StatusesContent, StatusesSummary } from './StatusesSection'
import type { Character, ContentEntry } from './types'

it('opens Shield and Telluric Power descriptions separately from their status toggles', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previous = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal')
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true, value(this: HTMLDialogElement) { this.open = true },
  })

  const spell: ContentEntry = { id: 'shield', name: 'Shield', kind: 'spell', systems: ['pf2e'], source: 'official',
    level: 1, traits: ['Cantrip'], description: 'Shield spell description.', data: {}, effects: [], updatedAt: 0 }
  const feat: ContentEntry = { id: 'telluric', name: 'Telluric Power', kind: 'feat', systems: ['pf2e'], source: 'official',
    level: 13, traits: ['Dwarf'], description: 'Telluric feat description.', data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'descriptions', name: 'Test', systems: ['pf2e'], level: 13,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Ancestry Feat', level: 13, sourceId: feat.id }],
    spells: [{ name: spell.name, rank: 1, cantrip: true }], activeSpells: ['Shield'], activeFeatEffects: [feat.name],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<details><StatusesSummary c={c} entries={[spell, feat]} save={save} />
      <StatusesContent c={c} entries={[spell, feat]} save={save} /></details>))
    const summary = container.querySelector('summary')!
    const shield = summary.querySelector<HTMLButtonElement>('[aria-label="Raise Shield Cantrip: Shield"]')!
    await act(async () => shield.click())
    expect(container.querySelector('dialog[open]')?.textContent).toContain('Shield spell description.')
    expect(container.querySelector('details')?.open).toBe(false)
    expect(save).not.toHaveBeenCalled()
    const telluric = [...summary.querySelectorAll<HTMLButtonElement>('button')]
      .find(button => button.textContent === 'Telluric Power')!
    await act(async () => telluric.click())
    expect([...container.querySelectorAll('dialog[open]')].some(dialog => dialog.textContent?.includes('Telluric feat description.'))).toBe(true)
    expect(save).not.toHaveBeenCalled()
    const toggle = summary.querySelector<HTMLInputElement>('[aria-label="Telluric Power active (status summary)"]')!
    await act(async () => toggle.click())
    expect(save).toHaveBeenCalledWith({ activeFeatEffects: [] })
  } finally {
    await act(async () => root.unmount())
    container.remove()
    if (previous) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', previous)
    else delete (HTMLDialogElement.prototype as { showModal?: () => void }).showModal
    vi.unstubAllGlobals()
  }
})

it('opens an active mutagen description without deactivating it', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previous = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal')
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true, value(this: HTMLDialogElement) { this.open = true },
  })
  const mutagen: ContentEntry = { id: 'bestial', name: 'Bestial Mutagen (Moderate)', kind: 'item', systems: ['pf2e'],
    source: 'official', level: 3, traits: ['Mutagen'], description: 'Bestial mutagen rules.', data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'mutagen-status', name: 'Test', systems: ['pf2e'], level: 3,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    activeMutagen: 'Bestial Mutagen', equipment: [{ name: mutagen.name, qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<details><StatusesSummary c={c} entries={[mutagen]} save={save} /></details>))
    const summary = container.querySelector('summary')!
    const description = [...summary.querySelectorAll('button')].find(button => button.textContent === mutagen.name)!
    await act(async () => description.click())
    expect(container.querySelector('dialog[open]')?.textContent).toContain('Bestial mutagen rules.')
    expect(container.querySelector('details')?.open).toBe(false)
    expect(save).not.toHaveBeenCalled()
    await act(async () => summary.querySelector<HTMLInputElement>(`[aria-label="${mutagen.name} active (status summary)"]`)!.click())
    expect(save).toHaveBeenCalledWith({ activeMutagen: undefined })
  } finally {
    await act(async () => root.unmount())
    container.remove()
    if (previous) Object.defineProperty(HTMLDialogElement.prototype, 'showModal', previous)
    else delete (HTMLDialogElement.prototype as { showModal?: () => void }).showModal
    vi.unstubAllGlobals()
  }
})
