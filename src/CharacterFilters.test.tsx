import { Children, isValidElement, type ChangeEvent, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { CharacterFilters, filterCharacters } from './CharacterFilters'
import { SearchableSelect } from './SearchableSelect'
import { selectedClassArchetype } from './builder'
import type { Character, ContentEntry } from './types'

const character = (name: string, ancestry?: string, className?: string, heritage?: string, subclass?: string): Character => ({
  id: name, name, ancestry, className, heritage, subclass, systems: ['pf2e'], level: 1,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], lores: [], languages: [], equipment: [], entryIds: [], extraSlots: [], updatedAt: 0,
})
const characters = [
  character('Alex', 'Human', 'Ranger', 'Pioneer Human', 'Outwit'),
  character('Harsk', 'Dwarf', 'Ranger', 'Strong-Blooded Dwarf', 'Precision'),
  character('Amiri', 'Human', 'Barbarian', 'Versatile Human', 'Giant'),
  character('Reaper'),
]

it('combines ancestry and base-class filters without treating heritages or subclasses as separate groups', () => {
  expect(filterCharacters(characters, { ancestry: '', className: '' })).toEqual(characters)
  expect(filterCharacters(characters, { ancestry: 'Human', className: '' }).map(c => c.name)).toEqual(['Alex', 'Amiri'])
  expect(filterCharacters(characters, { ancestry: '', className: 'Ranger' }).map(c => c.name)).toEqual(['Alex', 'Harsk'])
  expect(filterCharacters(characters, { ancestry: 'Human', className: 'Ranger' }).map(c => c.name)).toEqual(['Alex'])
  expect(filterCharacters(characters, { ancestry: 'Dwarf', className: 'Barbarian' })).toEqual([])
  expect(filterCharacters(characters, { ancestry: '', className: '' })).toHaveLength(4)
})

it('renders two filter buttons even with only one available character', () => {
  const markup = renderToStaticMarkup(<CharacterFilters characters={[characters[0]]}
    filters={{ ancestry: '', className: '' }} onChange={() => {}} />)
  expect(markup).toContain('aria-label="Filter characters by ancestry" aria-haspopup="dialog"')
  expect(markup).toContain('aria-label="Filter characters by class" aria-haspopup="dialog"')
  expect(markup).toContain('>All ancestries</button>')
  expect(markup).toContain('>All classes</button>')
})

it('keeps full-roster options alphabetized and allows clearing one filter without clearing the other', () => {
  const filters = { ancestry: 'Human', className: 'Ranger' }
  const onChange = vi.fn()
  const tree = CharacterFilters({ characters: [...characters, character('Archer', 'elf', 'alchemist')], filters, onChange })
  const controls = Children.toArray(tree.props.children).filter((node): node is ReactElement<Parameters<typeof SearchableSelect>[0]> =>
    isValidElement<Parameters<typeof SearchableSelect>[0]>(node) && node.type === SearchableSelect)
  const [ancestry, klass] = controls
  expect(renderToStaticMarkup(ancestry)).toContain('<option value="Dwarf">Dwarf</option><option value="elf">elf</option><option value="Human" selected="">Human</option>')
  expect(renderToStaticMarkup(klass)).toContain('<option value="alchemist">alchemist</option><option value="Barbarian">Barbarian</option><option value="Ranger" selected="">Ranger</option>')
  ancestry.props.onChange!({ target: { value: '' } } as ChangeEvent<HTMLSelectElement>)
  expect(onChange).toHaveBeenLastCalledWith({ ancestry: '', className: 'Ranger' })
  klass.props.onChange!({ target: { value: 'Barbarian' } } as ChangeEvent<HTMLSelectElement>)
  expect(onChange).toHaveBeenLastCalledWith({ ancestry: 'Human', className: 'Barbarian' })
})

it('classifies class options by catalog system, including shared classes', () => {
  const entry = (name: string, systems: ContentEntry['systems']): ContentEntry => ({
    id: `${name}-${systems.join('-')}`, name, systems, kind: 'class', source: 'official',
    level: 1, traits: [], description: '', data: {}, effects: [], updatedAt: 0,
  })
  const roster = [{ ...character('One', 'Human', 'Ranger'), systems: ['pf2e', 'sf2e'] as Character['systems'] },
    character('Two', 'Human', 'Barbarian')]
  const tree = CharacterFilters({ characters: roster, entries: [entry('Ranger', ['sf2e']), entry('Ranger', ['pf2e']),
    entry('Barbarian', ['pf2e'])], filters: { ancestry: '', className: '' }, onChange: () => {} })
  const controls = Children.toArray(tree.props.children).filter((node): node is ReactElement<Parameters<typeof SearchableSelect>[0]> =>
    isValidElement<Parameters<typeof SearchableSelect>[0]>(node) && node.type === SearchableSelect)
  expect(controls[1].props.optionSystems?.('Ranger')).toEqual(['sf2e', 'pf2e'])
  expect(controls[1].props.optionSystems?.('Barbarian')).toEqual(['pf2e'])
  expect(controls[0].props.optionSystems).toBeUndefined()
})

it('offers class archetypes separately while retaining base-class filtering', () => {
  const roster = [
    character('Regular', 'Human', 'Gunslinger', undefined, 'Way of the Sniper'),
    character('Spellshot', 'Human', 'Gunslinger', undefined, 'Way of the Spellshot'),
    character('Avenger', 'Dwarf', 'Rogue', undefined, 'Avenger'),
    { ...character('Starfinder', 'Human', 'Gunslinger', undefined, 'Way of the Spellshot'), systems: ['sf2e'] as Character['systems'] },
  ]
  const archetypeName = (c: Character) => {
    const archetype = selectedClassArchetype(c)
    return archetype && `${archetype.className} (${archetype.name})`
  }
  const filters = { ancestry: '', className: '' }
  const tree = CharacterFilters({ characters: roster, filters, classArchetypeName: archetypeName, onChange: () => {} })
  const controls = Children.toArray(tree.props.children).filter((node): node is ReactElement<Parameters<typeof SearchableSelect>[0]> =>
    isValidElement<Parameters<typeof SearchableSelect>[0]>(node) && node.type === SearchableSelect)
  const markup = renderToStaticMarkup(controls[1])
  expect(markup).toContain('<option value="Gunslinger">Gunslinger</option>')
  expect(markup).toContain('<option value="Gunslinger (Spellshot)">Gunslinger (Spellshot)</option>')
  expect(markup).toContain('<option value="Rogue (Avenger)">Rogue (Avenger)</option>')
  expect(controls[1].props.optionSystems?.('Gunslinger (Spellshot)')).toEqual(['pf2e'])
  expect(filterCharacters(roster, { ...filters, className: 'Gunslinger' }, archetypeName).map(c => c.name))
    .toEqual(['Regular', 'Spellshot', 'Starfinder'])
  expect(filterCharacters(roster, { ...filters, className: 'Gunslinger (Spellshot)' }, archetypeName).map(c => c.name))
    .toEqual(['Spellshot'])
  expect(filterCharacters(roster, { ancestry: 'Dwarf', className: 'Gunslinger (Spellshot)' }, archetypeName)).toEqual([])
})
