import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, onTestFinished } from 'vitest'
import { SnaresContent, hasBuiltSnares } from './SnaresSection'
import { FormulasContent, preparedByCategory } from './FormulasSection'
import { bombSnareVariants } from './bombSnares'
import { mapAonHits } from './aon'
import { getSettings, updateSettings } from './settings'
import snapshot from '../public/data/aon-pf2e.json?raw'
import type { Character, ContentEntry } from './types'

const snare: ContentEntry = { id: 'spike', name: 'Spike Snare', systems: ['pf2e'], kind: 'item', level: 1, traits: ['Snare', 'Consumable'],
  description: 'The snare deals 2d8 piercing damage.', data: {} } as ContentEntry
const c = { systems: ['pf2e'], level: 1, feats: [], formulas: ['Spike Snare'], dailyCrafting: { 'spike snare': 2 } } as unknown as Character

it('lists built snares with count and damage roll', () => {
  expect(hasBuiltSnares({ c, entries: [snare] })).toBe(true)
  const markup = renderToStaticMarkup(<SnaresContent c={c} entries={[snare]} />)
  expect(markup).toContain('Spike Snare')
  expect(markup).toContain('×2')
  expect(markup).toContain('Roll Spike Snare damage')
  expect(hasBuiltSnares({ c: { ...c, dailyCrafting: {} }, entries: [snare] })).toBe(false)
})

it('offers bomb snare variants and scales triple direct damage to the character level', () => {
  const previous = getSettings().bombSnareScaling
  updateSettings({ bombSnareScaling: true })
  onTestFinished(() => updateSettings({ bombSnareScaling: previous }))
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => /^(?:Bomb Snare|(?:Alchemist's Fire|Ghost Charge|Bottled Lightning|Acid Flask|Dwarven Daisy|Alignment Ampoule) \((?:Lesser|Moderate|Greater|Major)\))$/.test(String(hit._source?.name))), 'pf2e')
  const character: Character = { ...c, level: 20, className: 'Ranger', skillPicks: ['Survival'],
    skillIncreases: { 3: 'Survival', 7: 'Survival' },
    feats: [{ name: 'Snarecrafter Dedication', type: 'Archetype Feat', level: 2 }],
    snareFormulaChoices: ['A', 'B', 'C', 'D'], snareAdvancementFormulaChoices: ['E', 'F', 'G'],
    formulas: [], dailyCrafting: {}, equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [],
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 } }
  const variant = (level: number, name: string) => bombSnareVariants({ ...character, level }, entries).find(entry => entry.name === name)
  expect(variant(6, "Alchemist's Fire Snare")?.data.bomb_snare_damage).toBe('6d8 fire')
  expect(variant(10, 'Ghost Charge Snare')?.data.bomb_snare_damage).toBe('6d8 vitality')
  expect(variant(11, 'Ghost Charge Snare')?.data.bomb_snare_damage).toBe('9d8 vitality')
  expect(variant(20, 'Bottled Lightning Snare')?.data.bomb_snare_damage).toBe('12d6 electricity')
  expect(variant(20, 'Acid Flask Snare')?.data.bomb_snare_damage).toBe('3 acid')
  expect(variant(6, 'Dwarven Daisy Snare')?.data.bomb_snare_damage).toBe('6d6 fire')
  expect(variant(6, 'Alignment Ampoule Snare')?.data.bomb_snare_damage).toBe('3d4 alignment (conditional)')
  expect(variant(6, 'Ghost Charge Snare')?.data.bomb_snare_bomb).toBe('Ghost Charge (Moderate)')
  const html = renderToStaticMarkup(<FormulasContent c={character} entries={entries} save={() => {}} />)
  expect(html).toContain("Alchemist&#x27;s Fire Snare (06)")
  expect(html).toContain('Ghost Charge Snare (06)')
  expect(html).toContain('Bottled Lightning Snare (06)')
  const built = { ...character, formulas: ['Bottled Lightning Snare'], dailyCrafting: { 'bottled lightning snare': 2 } }
  const snares = renderToStaticMarkup(<SnaresContent c={built} entries={entries} />)
  expect(snares).toContain('12d6 Electricity')
  expect(snares).toContain('×2')
  expect(preparedByCategory(built, entries, 'Snares')?.used).toBe(2)
  expect(hasBuiltSnares({ c: { ...built, formulas: [] }, entries })).toBe(false)
  const selected = { ...built, formulas: [], snareAdvancementFormulaChoices: ['E', 'F', 'G', 'Bottled Lightning Snare'] }
  expect(renderToStaticMarkup(<SnaresContent c={selected} entries={entries} />)).toContain('12d6 Electricity')
  expect(preparedByCategory(selected, entries, 'Snares')?.used).toBe(2)
  updateSettings({ bombSnareScaling: false })
  expect(variant(20, 'Bottled Lightning Snare')?.data.bomb_snare_damage).toBe('6d6 electricity')
})
