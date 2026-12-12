import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { armorClass, armorEntry, ownedArmors, resistances, runeName, speed } from './builder'
import { ArmorList } from './GearSection'
import { INVENTOR_ARMOR_ID } from './grantedArmor'
import { armorModificationDescription, armorModifications, armorModificationOptions, armorModificationSlots } from './inventorArmor'
import { getSettings, updateSettings } from './settings'
import type { Character, ContentEntry } from './types'

const base: Character = {
  id: 'inventor', systems: ['pf2e'], name: 'Test', level: 15, className: 'Inventor', subclass: 'Armor',
  abilities: { str: 16, dex: 12, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

it('restricts slots by level, suit, prerequisites and duplicate selections without deleting choices', () => {
  const c: Character = { ...base, level: 6, inventorArmorModifications: { initial: 'Speed Boosters', breakthrough: 'Hyper Boosters' } }
  expect(armorModificationSlots(c)).toEqual(['initial'])
  expect(armorModifications(c).map(mod => mod.name)).toEqual(['Speed Boosters'])
  expect(armorModifications({ ...c, level: 7 }).map(mod => mod.name)).toEqual(['Speed Boosters', 'Hyper Boosters'])
  expect(armorModificationOptions({ ...c, level: 7, inventorArmorModifications: {} }, 'breakthrough').map(mod => mod.name))
    .not.toContain('Hyper Boosters')
  expect(armorModificationOptions({ ...c, inventorArmorSuit: 'Subterfuge Suit' }, 'initial').map(mod => mod.name))
    .not.toContain('Muscular Exoskeleton')
  expect(c.inventorArmorModifications?.breakthrough).toBe('Hyper Boosters')
})

it('applies worn resistance modifications, overdrive, enhancement and same-type resistance correctly', () => {
  const c: Character = { ...base, level: 15, feats: [{ name: 'Manifold Modifications', type: 'Class Feat', level: 8 }],
    inventorArmorModifications: { initial: 'Harmonic Oscillator', manifold: 'Metallic Reactance', breakthrough: 'Enhanced Resistance',
      enhanced: 'Metallic Reactance', revolutionary: 'Energy Barrier', overdrive: true } }
  const values = resistances(c, [])
  expect(values).toContainEqual({ damage: 'Electricity', value: 20, source: 'Metallic Reactance' })
  expect(values).toContainEqual({ damage: 'Force', value: 12, source: 'Harmonic Oscillator' })
  expect(values).toContainEqual({ damage: 'Fire', value: 9, source: 'Energy Barrier' })
  expect(resistances({ ...c, armors: [{ id: INVENTOR_ARMOR_ID, name: 'Power Suit', worn: false,
    potency: 0, resilient: 0, runes: [] }, { id: 'other', name: 'Other Armor', worn: true,
    potency: 0, resilient: 0, runes: [] }] }, [])).toEqual([])
  expect(renderToStaticMarkup(<ArmorList c={c} entries={[]} save={() => {}} />)).toContain('Enhanced resistance')
})

it('uses status stacking for boosters and applies heavy construction armor proficiency', () => {
  const c: Character = { ...base, level: 15, rankOverrides: { Crafting: 4 },
    inventorArmorModifications: { initial: 'Speed Boosters', breakthrough: 'Hyper Boosters', overdrive: true } }
  expect(speed(c, [])).toBe(55)
  expect(speed({ ...c, inventorArmorModifications: { ...c.inventorArmorModifications, overdrive: false } }, [])).toBe(35)
  const rush: Character = { ...c, spells: [{ name: 'Athletic Rush', rank: 1, cantrip: false }], activeSpells: ['Athletic Rush'] }
  expect(speed(rush, [])).toBe(55)
  expect(speed({ ...rush, inventorArmorModifications: { ...c.inventorArmorModifications, overdrive: false } }, [])).toBe(35)
  expect(renderToStaticMarkup(<ArmorList c={c} entries={[]} save={() => {}} />)).not.toContain('+30 ft status')
  const heavy: Character = { ...c, inventorArmorModifications: { breakthrough: 'Heavy Construction' } }
  expect(armorEntry(heavy, [], 'Power Suit')?.data).toMatchObject({
    ac: 5, dex_cap: 1, check_penalty: -2, speed_penalty: -10, strength: 3, bulk: 3,
    armor_category: 'Heavy', armor_group: 'Plate', medium_proficiency: true,
  })
  expect(renderToStaticMarkup(<ArmorList c={heavy} entries={[]} save={() => {}} />)).toContain('-10 ft (0 ft)')
  expect(renderToStaticMarkup(<ArmorList c={{ ...heavy, abilities: { ...heavy.abilities, str: 14 } }}
    entries={[]} save={() => {}} />)).toContain('-10 ft (-10 ft)')
  const klass: ContentEntry = { id: 'inventor', name: 'Inventor', kind: 'class', source: 'official', systems: ['pf2e'],
    level: 0, traits: [], description: '', data: { medium_armor_proficiency: 'Expert' }, effects: [], updatedAt: 0 }
  expect(armorClass(heavy, [klass])).toBeGreaterThan(armorClass(heavy, []))
})

it('shows armor proficiency and Strength-adjusted check and Speed penalties', () => {
  const mail: ContentEntry = { id: 'mail', name: 'Chain Mail', kind: 'armor', source: 'official', systems: ['pf2e'],
    level: 0, traits: [], description: '', data: { ac: 4, dex_cap: 2, armor_category: 'Medium', armor_group: 'Chain',
      check_penalty: -2, speed_penalty: -5, strength: 2 }, effects: [], updatedAt: 1 }
  const klass: ContentEntry = { id: 'inventor', name: 'Inventor', kind: 'class', source: 'official', systems: ['pf2e'],
    level: 0, traits: [], description: '', data: { medium_armor_proficiency: 'Trained' }, effects: [], updatedAt: 0 }
  const armor = { id: 'mail', name: 'Chain Mail', potency: 0, resilient: 0, runes: [], worn: true }
  const c: Character = { ...base, level: 5, abilities: { ...base.abilities, str: 14 }, armors: [armor] }
  const met = renderToStaticMarkup(<ArmorList c={c} entries={[mail, klass]} save={() => {}} />)
  expect(met).toContain('AC proficiency')
  expect(met).toContain('Trained (+7)')
  expect(met).toContain('-2 (0)')
  expect(met).toContain('-5 ft (0 ft)')

  const unmet = renderToStaticMarkup(<ArmorList c={{ ...c, abilities: { ...c.abilities, str: 12 } }}
    entries={[mail, klass]} save={() => {}} />)
  expect(unmet).toContain('-2 (-2)')
  expect(unmet).toContain('-5 ft (-5 ft)')
})

it('omits selected armor-modification helper notes', () => {
  const c: Character = { ...base, feats: [{ name: 'Manifold Modifications', type: 'Class Feat', level: 8 }],
    inventorArmorModifications: { initial: 'Speed Boosters', breakthrough: 'Heavy Construction',
      revolutionary: 'Rune Capacity', manifold: 'Phlogistonic Regulator' } }
  const html = renderToStaticMarkup(<ArmorList c={c} entries={[]} save={() => {}} />)
  expect(html).not.toContain('+5 ft status')
  expect(html.indexOf('aria-label="Clear Breakthrough armor modification"')).toBeLessThan(html.indexOf('aria-label="Clear Manifold armor modification"'))
  expect(html.indexOf('aria-label="Clear Manifold armor modification"')).toBeLessThan(html.indexOf('aria-label="Clear Revolutionary armor modification"'))
  expect(html.indexOf('aria-label="Clear Revolutionary armor modification"')).toBeLessThan(html.indexOf('aria-label="Clear Initial armor modification"'))
  expect(html).not.toContain('<small>Armor innovation. Accepts fundamental and property runes like ordinary armor.</small>')
  expect(html).not.toContain('Status bonus to Speed; increases during Overdrive.')
  expect(html).not.toContain('Heavy plate armor; uses medium armor proficiency.')
  expect(html).not.toContain('Resistance to cold and fire; increases during Overdrive.')
  expect(html).not.toContain('One extra armor property rune, up to five with Orichalcum.')
})

it('uses synced armor modification descriptions with an offline fallback', () => {
  const innovation: ContentEntry = { id: 'armor', name: 'Armor', kind: 'subclass', source: 'official', systems: ['pf2e'],
    level: 0, traits: [], description: '- Speed Boosters Your armor improves your Speed.\n\nOther details.',
    data: { class: 'Inventor', url: 'https://example.com' }, effects: [], updatedAt: 0 }
  expect(armorModificationDescription('Speed Boosters', [innovation]).description).toBe('Your armor improves your Speed.')
  expect(armorModificationDescription('Speed Boosters', []).description).toContain('Status bonus to Speed')
})

it.each(['Power Suit', 'Subterfuge Suit'] as const)('scales %s to orichalcum without replacing saved material', suit => {
  const original = getSettings().inventorArmorScaling
  const c: Character = { ...base, level: 18, inventorArmorSuit: suit,
    inventorArmorModifications: { revolutionary: 'Rune Capacity' },
    armors: [{ id: INVENTOR_ARMOR_ID, name: suit, worn: true, potency: 3, resilient: 0,
      runes: [], material: 'Duskwood' }] }
  try {
    updateSettings({ inventorArmorScaling: true })
    expect(ownedArmors(c, [])[0].material).toBe('Orichalcum')
    expect(ownedArmors({ ...c, level: 17 }, [])[0].material).toBe('Duskwood (Standard-Grade)')
    const html = renderToStaticMarkup(<ArmorList c={c} entries={[]} save={() => {}} />)
    expect(html).toContain('(Innovation, Invested)')
    expect(html).toContain('Orichalcum')
    expect(html).not.toContain('Remove Orichalcum')
    expect(c.armors?.[0].material).toBe('Duskwood')
    updateSettings({ inventorArmorScaling: false })
    expect(ownedArmors(c, [])[0].material).toBe('Duskwood (Standard-Grade)')
  } finally {
    updateSettings({ inventorArmorScaling: original })
  }
})

it.each(['Power Suit', 'Subterfuge Suit'] as const)('scales %s rune grants within capacity', suit => {
  const c: Character = { ...base, inventorArmorSuit: suit }
  for (const [level, runes] of [
    [4, []], [5, ['Moonweave']], [7, ['Moonweave']], [9, ['Moonweave']],
    [11, ['Moonweave', 'Portable']], [13, ['Moonweave (Greater)', 'Portable']],
    [17, ['Moonweave (Major)', 'Portable']], [18, ['Moonweave (Major)', 'Portable', 'Sunweave (Major)', 'Fortification (Greater)']],
  ] as const) {
    const character = { ...c, level }
    expect(ownedArmors(character, [])[0].runes).toEqual(runes)
    const entry = armorEntry(character, [], suit)
    expect(entry?.data.bulk).toBe((suit === 'Power Suit' ? 2 : 1) + Number(level >= 18))
    expect(entry?.data.strength).toBe((suit === 'Power Suit' ? 3 : 0) + Number(level >= 18))
  }
  const withCapacity: Character = { ...c, level: 15, inventorArmorModifications: { revolutionary: 'Rune Capacity' } }
  expect(ownedArmors(withCapacity, [])[0].runes).toEqual(['Moonweave (Greater)', 'Portable', 'Sunweave (Greater)'])
  const withoutRule = getSettings().inventorArmorScaling
  try {
    updateSettings({ inventorArmorScaling: false })
    expect(ownedArmors({ ...c, level: 20 }, [])[0].runes).toEqual([])
  } finally { updateSettings({ inventorArmorScaling: withoutRule }) }
})

it('formats Self-Sealing consistently for imported and saved runes', () => {
  expect(runeName('Self-sealing')).toBe('Self-Sealing')
  const c: Character = { ...base, level: 1, armors: [{ id: INVENTOR_ARMOR_ID, name: 'Power Suit',
    worn: true, potency: 1, resilient: 0, runes: ['Self-sealing'] }] }
  expect(renderToStaticMarkup(<ArmorList c={c} entries={[]} save={() => {}} />)).toContain('>Self-Sealing</button>')
})
