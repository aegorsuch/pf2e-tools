import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { SpellsSection } from './SpellsSection'
import type { Character, ContentEntry } from './types'

const spell = (name: string, level: number, tradition = 'Occult'): ContentEntry => ({
  id: name, name, kind: 'spell', systems: ['pf2e'], source: 'official', level, traits: [],
  data: { tradition }, description: '', effects: [], updatedAt: 0,
})
const bard = (feats: Character['feats'], signatureSpells?: Record<string, string>): Character => ({
  id: 'b', name: 'Bard', className: 'Bard', systems: ['pf2e'], level: 20,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
  feats, equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  spells: [{ name: 'Fear', rank: 1, cantrip: false, entryId: 'Fear' }],
  spellcasting: { ability: 'cha', tradition: 'Occult', rank: 4, slots: {}, prepared: { '1:0': 'Fear' }, signatureSpells },
})
const render = (c: Character, entries: ContentEntry[] = [spell('Fear', 1),
  { ...spell('Bard', 0), kind: 'class', data: { tradition: 'Occult', attribute: 'Charisma' } }]) =>
  renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)

it('lets a Bard mark a signature spell and cast it at a higher rank', () => {
  expect(render(bard([]))).toContain('aria-label="Signature spell rank 1"')
  expect(render(bard([]))).not.toContain('>Signature</button>')
  expect(render(bard([]))).not.toContain('Cast rank for Fear')
  const html = render(bard([], { 1: '1:0' }))
  expect(html).toContain('aria-label="Cast rank for Fear"')
  expect(html).toContain('<option value="9"')
})

it('makes every repertoire spell signature with Ultimate Polymath', () => {
  const html = render(bard([{ name: 'Ultimate Polymath', level: 20, type: 'Class Feat' }]))
  expect(html).toContain('aria-label="Cast rank for Fear"')
  expect(html).not.toContain('aria-label="Signature spell rank 1')
})

it('treats a repertoire spell selected with Esoteric Polymath as an extra daily signature', () => {
  const c = bard([{ name: 'Esoteric Polymath', level: 2, type: 'Class Feat' }])
  c.spellcasting!.dailyPolymathSpell = 'Fear'
  const html = render(c)
  expect(html).toContain('aria-label="Cast rank for Fear"')
})

it('offers eligible occult spells to a Bard with an empty saved repertoire', () => {
  const c = bard([])
  c.spells = []
  const html = render(c)
  expect(html).toContain('<option value="Fear">Fear</option>')
})

it('offers a temporary Impossible Polymath spell only on the day it is selected', () => {
  const c = bard([{ name: 'Esoteric Polymath', level: 2, type: 'Class Feat' },
    { name: 'Impossible Polymath', level: 4, type: 'Class Feat' }])
  const offTradition = spell('Arcane Book Spell', 1, 'Arcane')
  const entries = [spell('Fear', 1), offTradition,
    { ...spell('Bard', 0), kind: 'class' as const, data: { tradition: 'Occult', attribute: 'Charisma' } }]
  c.rankOverrides = { Arcana: 1 }
  c.spells = [...(c.spells ?? []), { name: offTradition.name, entryId: offTradition.id, rank: 1,
    cantrip: false, bookSlot: 'esoteric-polymath' }]
  const availableInBookOnly = render({ ...c, spellcasting: { ...c.spellcasting!, dailyPolymathSpell: undefined } }, entries)
  const selectedForToday = render({ ...c, spellcasting: { ...c.spellcasting!, dailyPolymathSpell: offTradition.id } }, entries)
  const count = (markup: string) => markup.match(/<option value="Arcane Book Spell">/g)?.length ?? 0
  expect(count(availableInBookOnly)).toBe(1)
  expect(count(selectedForToday)).toBeGreaterThan(1)
})
