import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { SnaresContent, hasBuiltSnares } from './SnaresSection'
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
