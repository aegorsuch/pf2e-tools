import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { SnaresContent, hasBuiltSnares } from './SnaresSection'
import { FormulasContent, FormulasSummary, preparedByCategory } from './FormulasSection'
import { bombSnareAliases, bombSnareVariants } from './bombSnares'
import { knownFormulas } from './formulas'
import { mapAonHits } from './aon'
import snapshot from '../public/data/aon-pf2e.json?raw'
import type { Character, ContentEntry } from './types'

const snare: ContentEntry = { id: 'spike', name: 'Spike Snare', systems: ['pf2e'], kind: 'item', level: 1, traits: ['Snare', 'Consumable'],
  description: 'The snare deals 2d8 piercing damage.', data: {} } as ContentEntry
const c = { systems: ['pf2e'], level: 1, feats: [], formulas: ['Spike Snare'], dailyCrafting: { 'spike snare': 2 } } as unknown as Character

it('lists built snares with count and damage roll', () => {
  expect(hasBuiltSnares({ c, entries: [snare] })).toBe(true)
  const markup = renderToStaticMarkup(<SnaresContent c={c} entries={[snare]} save={() => {}} />)
  expect(markup).toContain('Spike Snare')
  expect(markup).toContain('aria-label="Spike Snare built">2')
  expect(markup).toContain('Roll Spike Snare damage')
  expect(hasBuiltSnares({ c: { ...c, dailyCrafting: {} }, entries: [snare] })).toBe(false)
  expect(hasBuiltSnares({ c: { ...c, dailyCrafting: { 'unrelated item': 1 } }, entries: [snare] })).toBe(false)
})

it('adds Vicious Snares precision dice only to damaging crafted snares', () => {
  const harmless = { ...snare, id: 'alarm', name: 'Alarm Snare', description: 'The snare makes a loud noise.' }
  const base: Character = { ...c, level: 14, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [],
    formulas: ['Spike Snare', 'Alarm Snare'], dailyCrafting: { 'spike snare': 1, 'alarm snare': 1 },
    feats: [{ name: 'Vicious Snares', type: 'Archetype Feat', level: 14 }], rankOverrides: { Crafting: 2 } }
  const markup = (character: Character) => renderToStaticMarkup(<SnaresContent c={character} entries={[snare, harmless]} save={() => {}} />)
  expect(markup(base)).toContain('1d6 precision')
  expect(markup({ ...base, level: 20, rankOverrides: { Crafting: 4 } })).toContain('2d6 precision')
  expect(markup({ ...base, className: 'Ranger', rankOverrides: { Survival: 4 } })).toContain('2d6 precision')
  expect(markup({ ...base, rankOverrides: { Survival: 4 } })).not.toContain('2d6 precision')
  expect(markup({ ...base, feats: [] })).not.toContain('precision')
  expect(markup({ ...base, level: 13 })).not.toContain('precision')
  expect(markup(base)).not.toContain('Roll Alarm Snare damage')
})

it('updates bomb snare access and legacy aliases across character and catalog changes', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['Bomb Snare', 'Bottled Lightning (Moderate)'].includes(String(hit._source?.name))), 'pf2e')
  const bomb = entries.find(entry => entry.name === 'Bottled Lightning (Moderate)')!
  const restricted = entries.map(entry => entry === bomb ? { ...entry, data: { ...entry.data, access: 'Member of the Rivethun' } } : entry)
  const character = { ...c, level: 20, className: 'Ranger' }
  expect(bombSnareVariants(character, restricted)).toHaveLength(0)
  const allowed = { ...character, gearAccessOverrides: [bomb.id] }
  expect(bombSnareVariants(allowed, restricted).map(entry => entry.name)).toContain('Bottled Lightning Bomb Snare')
  expect(bombSnareAliases(allowed, restricted).get('bottled lightning snare')).toBe('Bottled Lightning Bomb Snare')
  const collision = [...restricted, { ...bomb, id: 'existing-snare', name: 'Bottled Lightning Snare' }]
  expect(bombSnareAliases(allowed, collision).has('bottled lightning snare')).toBe(false)
  expect(bombSnareVariants({ ...allowed, level: 2 }, restricted)).toHaveLength(0)
})

it('offers bomb snare variants using triple level-3 bomb damage at every character level', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => /^(?:Bomb Snare|(?:Alchemist's Fire|Ghost Charge|Bottled Lightning|Acid Flask|Dwarven Daisy|Alignment Ampoule|Blood Bomb|Mud Bomb) \((?:Lesser|Moderate|Greater|Major)\))$/.test(String(hit._source?.name))), 'pf2e')
  const character: Character = { ...c, level: 20, className: 'Ranger', skillPicks: ['Survival'],
    skillIncreases: { 3: 'Survival', 7: 'Survival' },
    feats: [{ name: 'Snarecrafter Dedication', type: 'Archetype Feat', level: 2 }],
    snareFormulaChoices: ['A', 'B', 'C', 'D'], snareAdvancementFormulaChoices: ['E', 'F', 'G'],
    formulas: [], dailyCrafting: {}, equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [],
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 } }
  const variant = (level: number, name: string) => bombSnareVariants({ ...character, level }, entries).find(entry => entry.name === name)
  expect(variant(6, "Alchemist's Fire Bomb Snare")?.data.bomb_snare_damage).toBe('6d8 fire')
  expect(variant(10, 'Ghost Charge Bomb Snare')?.data.bomb_snare_damage).toBe('6d8 vitality')
  expect(variant(11, 'Ghost Charge Bomb Snare')?.data.bomb_snare_damage).toBe('6d8 vitality')
  expect(variant(20, 'Bottled Lightning Bomb Snare')?.data.bomb_snare_damage).toBe('6d6 electricity')
  expect(variant(20, 'Acid Flask Bomb Snare')?.data.bomb_snare_damage).toBe('3 acid')
  expect(variant(20, 'Acid Flask Bomb Snare')?.data.bomb_snare_persistent).toBe('2d6 persistent acid')
  expect(variant(6, 'Dwarven Daisy Bomb Snare')?.data.bomb_snare_damage).toBe('6d6 fire')
  expect(variant(6, 'Alignment Ampoule Bomb Snare')?.data.bomb_snare_damage).toBe('3d4 alignment (conditional)')
  expect(variant(6, 'Ghost Charge Bomb Snare')?.data.bomb_snare_bomb).toBe('Ghost Charge (Moderate)')
  expect(variant(6, 'Blood Bomb Snare')?.data.bomb_snare_bomb).toBe('Blood Bomb (Moderate)')
  expect(variant(6, 'Blood Bomb Snare')?.data.bomb_snare_damage).toBe('3 slashing')
  expect(variant(6, 'Blood Bomb Snare')?.data.bomb_snare_persistent).toBe('2d6 persistent bleed')
  expect(variant(6, 'Blood Bomb Bomb Snare')).toBeUndefined()
  expect(variant(6, 'Mud Bomb Snare')).toBeDefined()
  expect(variant(6, 'Mud Bomb Bomb Snare')).toBeUndefined()
  const html = renderToStaticMarkup(<FormulasContent c={character} entries={entries} save={() => {}} />)
  expect(html).toContain('Bomb Snare (06)')
  expect(html).not.toContain('Bottled Lightning Bomb Snare (06)')
  expect(html).not.toContain('Blood Bomb Snare (06)')
  const built = { ...character, formulas: ['Bomb Snare'], dailyCrafting: { 'bottled lightning bomb snare': 2 } }
  const known = knownFormulas(built, entries)
  for (const entry of bombSnareVariants(built, entries))
    expect(known).toContainEqual({ name: entry.name, source: 'Bomb Snare' })
  expect(known).toContainEqual({ name: 'Bottled Lightning Bomb Snare', source: 'Bomb Snare' })
  expect(known).toContainEqual({ name: 'Ghost Charge Bomb Snare', source: 'Bomb Snare' })
  expect(known).toContainEqual({ name: 'Blood Bomb Snare', source: 'Bomb Snare' })
  const formulas = renderToStaticMarkup(<FormulasContent c={built} entries={entries} save={() => {}} />)
  expect(formulas).toContain('Daily Bottled Lightning Bomb Snare batches')
  expect(formulas).toContain('Daily Ghost Charge Bomb Snare batches')
  expect(formulas).toContain('Daily Blood Bomb Snare batches')
  const snares = renderToStaticMarkup(<SnaresContent c={built} entries={entries} save={() => {}} />)
  expect(snares).toContain('6d6 Electricity')
  expect(snares).toContain('aria-label="Bottled Lightning Bomb Snare built">2')
  expect(snares).not.toContain('Ghost Charge Bomb Snare')
  expect(snares).not.toContain("Alchemist&#x27;s Fire Bomb Snare")
  expect(preparedByCategory(built, entries, 'Snares')?.used).toBe(2)
  expect(hasBuiltSnares({ c: { ...built, formulas: [] }, entries })).toBe(false)
  const selected = { ...built, formulas: [], snareAdvancementFormulaChoices: ['E', 'F', 'G', 'Bomb Snare'] }
  expect(renderToStaticMarkup(<SnaresContent c={selected} entries={entries} save={() => {}} />)).toContain('6d6 Electricity')
  expect(preparedByCategory(selected, entries, 'Snares')?.used).toBe(2)
  expect(variant(20, 'Bottled Lightning Bomb Snare')?.data.bomb_snare_bomb).toBe('Bottled Lightning (Moderate)')
  const legacy = { ...character, formulas: ['Bottled Lightning Snare'], dailyCrafting: { 'bottled lightning snare': 2 } }
  expect(knownFormulas(legacy, entries)).toContainEqual({ name: 'Bottled Lightning Bomb Snare', source: 'Other' })
  expect(renderToStaticMarkup(<SnaresContent c={legacy} entries={entries} save={() => {}} />)).toContain('6d6 Electricity')
  expect(preparedByCategory(legacy, entries, 'Snares')?.used).toBe(2)
  expect(renderToStaticMarkup(<FormulasSummary c={legacy} entries={entries} />)).toContain('2/6 Prepared')
  const both = { ...built, formulas: ['Bomb Snare', 'Bottled Lightning Snare'],
    dailyCrafting: { 'bottled lightning snare': 2, 'bottled lightning bomb snare': 1 } }
  expect(knownFormulas(both, entries).filter(formula => formula.name === 'Bottled Lightning Bomb Snare')).toHaveLength(1)
  expect(preparedByCategory(both, entries, 'Snares')?.used).toBe(3)
  const bloodLegacy = { ...character, formulas: ['Blood Bomb Bomb Snare'], dailyCrafting: { 'blood bomb bomb snare': 2 } }
  expect(knownFormulas(bloodLegacy, entries)).toContainEqual({ name: 'Blood Bomb Snare', source: 'Other' })
  expect(renderToStaticMarkup(<SnaresContent c={bloodLegacy} entries={entries} save={() => {}} />)).toContain('Blood Bomb Snare')
  expect(preparedByCategory(bloodLegacy, entries, 'Snares')?.used).toBe(2)
  const bloodPrepared = { ...built, dailyCrafting: { 'blood bomb bomb snare': 1 } }
  expect(knownFormulas(bloodPrepared, entries)).toContainEqual({ name: 'Blood Bomb Snare', source: 'Bomb Snare' })
  expect(preparedByCategory(bloodPrepared, entries, 'Snares')?.used).toBe(1)
  expect(knownFormulas({ ...bloodPrepared, dailyCrafting: {} }, entries)).toContainEqual({ name: 'Blood Bomb Snare', source: 'Bomb Snare' })
  const bloodSelected = { ...built, formulas: ['Bomb Snare', 'Blood Bomb Snare'], dailyCrafting: {} }
  expect(knownFormulas(bloodSelected, entries)).toContainEqual({ name: 'Blood Bomb Snare', source: 'Other' })
  const acid = { ...built, dailyCrafting: { 'acid flask bomb snare': 1 } }
  const acidHtml = renderToStaticMarkup(<SnaresContent c={acid} entries={entries} save={() => {}} />)
  expect(acidHtml).not.toContain('Persistent')
  expect(acidHtml).toContain('3 Acid')
  const bloodHtml = renderToStaticMarkup(<SnaresContent c={bloodLegacy} entries={entries} save={() => {}} />)
  expect(bloodHtml).toContain('3 Slashing')
  expect(bloodHtml).not.toContain('Persistent')
})
