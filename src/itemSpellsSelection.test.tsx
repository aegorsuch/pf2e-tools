// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { SpellsContent } from './SpellsSection'
import type { Character, ContentEntry } from './types'

it('saves and changes the greater maniacal ring spell selection', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const entry = (name: string, kind: ContentEntry['kind']): ContentEntry => ({
    id: name, name, kind, systems: ['pf2e'], source: 'official', level: 1,
    traits: [], description: '', data: {}, effects: [], updatedAt: 0,
  })
  const ring = entry('Ring of Maniacal Devices (Greater)', 'item')
  const entries = [ring, entry('Fireball', 'spell'), entry('Howling Blizzard', 'spell')]
  let c: Character = { id: 'ring-test', name: 'Test', systems: ['pf2e'], level: 18,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [{ name: ring.name, qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch }; root.render(<SpellsContent c={c} entries={entries} save={save} />) }
  try {
    await act(async () => root.render(<SpellsContent c={c} entries={entries} save={save} />))
    const select = container.querySelector<HTMLSelectElement>('[aria-label="Ring of Maniacal Devices spell"]')!
    expect(select.value).toBe('')
    await act(async () => { select.value = 'Fireball'; select.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(c.itemSpellChoices?.[ring.id]).toBe('Fireball')
    expect(container.querySelector('.innate-spell-row .spell-title')?.textContent).toContain('Fireball')
    await act(async () => { select.value = 'Howling Blizzard'; select.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(c.itemSpellChoices?.[ring.id]).toBe('Howling Blizzard')
    expect(container.querySelector('.innate-spell-row .spell-title')?.textContent).toContain('Howling Blizzard')
    expect(container.querySelectorAll('.innate-spell-row')).toHaveLength(1)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
