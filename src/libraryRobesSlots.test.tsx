// @vitest-environment jsdom
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { mapAonHits } from './aon'
import { classSpellSlots } from './builder'
import { SpellsContent } from './SpellsSection'
import type { Character, ContentEntry } from './types'
import pf2eSnapshot from '../public/data/aon-pf2e.json?raw'

const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
const entries = mapAonHits(hits.filter(hit => ['Library Robes', 'Scroll Robes', 'Sorcerer', 'Force Barrage']
  .includes(String(hit._source?.name))), 'pf2e')
const spell = entries.find(entry => entry.kind === 'spell' && entry.name === 'Force Barrage')!
const base: Character = {
  id: 'robes', name: 'Caster', className: 'Sorcerer', systems: ['pf2e'], level: 20,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  armors: [{ id: 'robes', name: 'Library Scroll Robes', potency: 0, resilient: 0, runes: [], worn: true }],
  spells: [{ name: spell.name, entryId: spell.id, rank: 1, cantrip: false }],
}
const catalog: ContentEntry[] = [...entries, { ...entries.find(entry => entry.name === 'Sorcerer')!,
  id: 'test-sorcerer', data: { tradition: 'Arcane' } }]

it('migrates the legacy scroll selection and spent state into its class slot', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let c: Character = { ...base, className: 'Wizard', libraryScroll: { rank: 3, spell: spell.id, spent: true } }
  const wizard: ContentEntry = { ...catalog.find(entry => entry.name === 'Sorcerer')!, id: 'wizard', name: 'Wizard',
    data: { tradition: 'Arcane' } }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<SpellsContent c={c} entries={[...catalog, wizard]}
      save={patch => { c = { ...c, ...patch } }} />))
    expect(c.libraryScroll).toEqual({ rank: 3 })
    expect(c.spellcasting?.prepared?.['library-robes']).toBe(spell.id)
    expect(c.spellcasting?.spentSlots).toContain('library-robes')
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})

it('lets a signature spell use the robe slot and reset it with class slots', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const slots = classSpellSlots(base)!
  let latest: Character
  const initial: Character = { ...base, spellcasting: { ability: 'cha', tradition: 'Arcane', rank: 1, slots,
    prepared: { '1:0': spell.id }, signatureSpells: { 1: '1:0' },
    spentSlots: Array.from({ length: slots[9] }, (_, index) => `9:${index}`) } }
  function Sheet() {
    const [c, setC] = useState(initial)
    latest = c
    return <SpellsContent c={c} entries={catalog} save={patch => setC(previous => ({ ...previous, ...patch }))} />
  }
  const container = document.createElement('div')
  const root = createRoot(container)
  try {
    await act(async () => root.render(<Sheet />))
    const rank = container.querySelector<HTMLSelectElement>(`select[aria-label="Cast rank for ${spell.name}"]`)!
    await act(async () => { rank.value = '9'; rank.dispatchEvent(new Event('change', { bubbles: true })) })
    const cast = container.querySelector<HTMLButtonElement>(`button[aria-label="Cast signature spell ${spell.name} at rank 9"]`)!
    expect(cast.disabled).toBe(false)
    await act(async () => cast.click())
    expect(latest!.spellcasting?.spentSlots).toContain('library-robes')
    expect(container.querySelector<HTMLButtonElement>(`button[aria-label="Cast signature spell ${spell.name} at rank 9"]`)!.disabled).toBe(true)
    await act(async () => container.querySelector<HTMLButtonElement>('button[aria-label="Reset class spell slots"]')!.click())
    expect(latest!.spellcasting?.spentSlots).toEqual([])
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  }
})
