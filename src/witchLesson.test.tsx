// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { SpellsContent } from './SpellsSection'
import type { Character, ContentEntry } from './types'

it('saves an elemental lesson choice through the familiar picker and makes it preparable', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const showModal = vi.fn()
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value: showModal })
  const entry = (name: string, data: ContentEntry['data'], traits: string[] = []): ContentEntry => ({
    id: name, name, kind: 'spell', systems: ['pf2e'], source: 'official', level: 1,
    traits, description: '', data, effects: [], updatedAt: 0,
  })
  const patron = { ...entry('Patron', { class: 'Witch', tradition: 'Occult' }), kind: 'subclass' as const }
  const hex = entry('Elemental Betrayal', { witch_lesson: 'Lesson of the Elements' }, ['Focus', 'Hex'])
  const fire = entry('Breathe Fire', { tradition: 'Primal' })
  const wind = entry('Gust of Wind', { tradition: 'Primal' })
  const entries = [patron, hex, fire, wind]
  let c: Character = { id: 'witch', name: 'Witch', className: 'Witch', subclass: patron.name, systems: ['pf2e'], level: 2,
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 },
    feats: [{ name: 'Basic Lesson', type: 'Class Feat', level: 2, choice: hex.name, slot: 'class:2:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spellcasting: { ability: 'int', tradition: 'Occult', rank: 1, slots: {} } }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch }; root.render(<SpellsContent c={c} entries={entries} save={save} />) }
  try {
    await act(async () => root.render(<SpellsContent c={c} entries={entries} save={save} />))
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Open Witch rank 1"]')!.click())
    expect(showModal).toHaveBeenCalled()
    expect(container.querySelector('[aria-label="Learn Gust of Wind"]')).not.toBeNull()
    await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Learn Breathe Fire"]')!.click())
    expect(c.spells).toEqual([{ name: fire.name, entryId: fire.id, rank: 1, cantrip: false, bookSlot: 'witch-lesson:class:2:0' }])
    const picker = container.querySelector<HTMLSelectElement>('select[aria-label="Spell Rank 1 slot 1"]')!
    expect([...picker.options].map(option => option.textContent)).toContain('Breathe Fire')
    expect(container.querySelector('[aria-label="Learn Gust of Wind"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    container.remove()
    delete (HTMLDialogElement.prototype as { showModal?: unknown }).showModal
    vi.unstubAllGlobals()
  }
})
