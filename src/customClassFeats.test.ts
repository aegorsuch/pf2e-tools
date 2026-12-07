import { expect, it } from 'vitest'
import { featChoiceOptions, featPrerequisiteChecker } from './builder'
import { customClassFeats } from './customClassFeats'
import { homebrewCharacterOptions } from './supplemental'
import type { Character, ContentEntry } from './types'

const base: Character = {
  id: 'inventor', systems: ['pf2e'], name: 'Inventor', level: 10, className: 'Inventor', subclass: 'Weapon',
  abilities: { str: 10, dex: 10, con: 10, int: 16, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

it('adds Barbarian and Inventor feats with action costs and source links', () => {
  const entries = homebrewCharacterOptions([])
  expect(entries).toEqual(expect.arrayContaining(customClassFeats))
  expect(customClassFeats.filter(feat => feat.traits.includes('Barbarian'))).toHaveLength(12)
  expect(customClassFeats.filter(feat => feat.traits.includes('Inventor'))).toHaveLength(10)
  expect(customClassFeats.find(feat => feat.name === 'Menacing Glare')?.data.actions).toBe('Reaction')
  expect(customClassFeats.find(feat => feat.name === 'Flashguard')?.data.actions).toBe('Free Action')
  expect(customClassFeats.find(feat => feat.name === 'Reckless Smash')?.description).toContain('source does not specify')
  expect(customClassFeats.every(feat => typeof feat.data.url === 'string')).toBe(true)
})

it('offers elemental variants and distinct owned unstable actions', () => {
  const unstable: ContentEntry = {
    id: 'unstable', name: 'Unstable Test', kind: 'feat', source: 'official', systems: ['pf2e'], level: 4,
    traits: ['Inventor', 'Unstable'], description: '', data: {}, effects: [], updatedAt: 1,
  }
  const explode: ContentEntry = { ...unstable, id: 'explode', name: 'Explode', kind: 'classFeature',
    level: 1, traits: [], data: { class: 'Inventor' } }
  const megaton: ContentEntry = { ...unstable, id: 'megaton', name: 'Megaton Strike',
    traits: ['Inventor'], description: 'Unstable Function: Add the unstable trait.' }
  const character = { ...base, feats: [
    { name: unstable.name, type: 'Class Feat', level: 4 },
    { name: 'Intellectual Failsafe', type: 'Class Feat', level: 8, choice: unstable.name },
    { name: megaton.name, type: 'Class Feat', level: 4 },
  ] }
  expect(featChoiceOptions('Elemental Modulation', base, [], 'class:6:0')).toEqual(['Corrosive', 'Flame', 'Plasma'])
  expect(featChoiceOptions('Intellectual Failsafe', character, [unstable, explode, megaton], 'class:8:0', 1))
    .toEqual(['Explode', 'Megaton Strike', unstable.name])
  expect(featChoiceOptions('Intellectual Failsafe', character, [unstable, explode, megaton], 'class:8:1'))
    .toEqual(['Explode', 'Megaton Strike'])
})

it('checks construct companion and Shield Block prerequisites', () => {
  const companion = customClassFeats.find(feat => feat.name === 'Protect Me! (Inventor)')!
  const flash = customClassFeats.find(feat => feat.name === 'Flashguard')!
  const shield: ContentEntry = {
    id: 'shield', name: 'Shield Block', kind: 'feat', source: 'official', systems: ['pf2e'], level: 1,
    traits: ['General'], description: '', data: {}, effects: [], updatedAt: 1,
  }
  expect(featPrerequisiteChecker(base, customClassFeats)(companion).missing).toContain('construct companion')
  expect(featPrerequisiteChecker({ ...base, subclass: 'Construct' }, customClassFeats)(companion).missing).toEqual([])
  expect(featPrerequisiteChecker(base, [...customClassFeats, shield])(flash).missing).toContain('Shield Block')
  const resonance = customClassFeats.find(feat => feat.name === 'Overloaded Resonance')!
  const boost: ContentEntry = { ...shield, id: 'boost', name: 'Offensive Boost', kind: 'classFeature',
    level: 9, data: { class: 'Inventor' } }
  expect(featPrerequisiteChecker(base, [...customClassFeats, boost])(resonance)).toEqual({ missing: [], manual: [] })
})

it('requires the matching Barbarian instinct for Spreading Rot and Sproutblood', () => {
  const instincts: ContentEntry[] = ['Decay', 'Ligneous', 'Fury'].map(name => ({
    id: `instinct:${name}`, name, kind: 'subclass', source: 'official', systems: ['pf2e'],
    level: 1, traits: [], description: '', data: { class: 'Barbarian' }, effects: [], updatedAt: 1,
  }))
  const entries = [...customClassFeats, ...instincts]
  for (const [name, instinct] of [['Spreading Rot', 'Decay'], ['Sproutblood', 'Ligneous']]) {
    const feat = customClassFeats.find(candidate => candidate.name === name)!
    const character: Character = { ...base, className: 'Barbarian', level: 14, subclass: instinct }
    expect(feat.description).toContain(`Prerequisites ${instinct.toLowerCase()} instinct`)
    expect(featPrerequisiteChecker(character, entries)(feat)).toEqual({ missing: [], manual: [] })
    expect(featPrerequisiteChecker({ ...character, subclass: 'Fury' }, entries)(feat).missing)
      .toContain(`${instinct.toLowerCase()} instinct`)
  }
})
