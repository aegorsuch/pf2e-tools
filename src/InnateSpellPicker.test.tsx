// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { SpellsSection } from './SpellsSection'
import type { Character, ContentEntry } from './types'

it('searches and selects innate choices using the first matching spell variant', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const c: Character = { id: 'investigator', name: 'Investigator', systems: ['pf2e'], level: 18, className: 'Investigator',
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: "Trickster's Ace", type: 'Class Feat', level: 18 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const spell: ContentEntry = { id: 'first', name: 'Test Spell', kind: 'spell', systems: ['pf2e'], level: 1,
    source: 'official', traits: [], description: 'First variant marker',
    data: { tradition: 'Arcane', target: '1 creature', actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const save = vi.fn()
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellsSection c={c} entries={[spell, { ...spell, id: 'second', description: 'Second variant marker' }]} save={save} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Trickster\'s Ace spell"]')!.click())
    expect(document.querySelectorAll('[aria-label="Select Test Spell"]')).toHaveLength(1)
    const search = document.querySelector<HTMLInputElement>('[aria-label="Search trickster\'s ace spell"]')!
    const query = async (value: string) => act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(search, value)
      search.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await query('second variant')
    expect(document.querySelector('[aria-label="Select Test Spell"]')).toBeNull()
    await query('first variant')
    await act(async () => document.querySelector<HTMLButtonElement>('[aria-label="Select Test Spell"]')!.click())
    expect(save).toHaveBeenCalledWith({ feats: [{ ...c.feats[0], choice: 'Test Spell' }] })
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
