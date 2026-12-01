import { expect, it } from 'vitest'
import { equippedWeaponHands, weaponAttack, weaponHands } from './builder'
import { weaponModificationDescription, weaponModificationOptions, weaponModificationSlots } from './inventorWeapon'
import { mapAonHits } from './aon'
import pfSnapshot from '../public/data/aon-pf2e.json?raw'
import type { Character, ContentEntry, OwnedWeapon } from './types'

const entry = (name: string, data: ContentEntry['data'], traits: string[] = []): ContentEntry => ({
  id: `weapon:${name}`, systems: ['pf2e'], kind: 'weapon', source: 'official', name, level: 0,
  traits, description: '', data, effects: [], updatedAt: 1,
})

const base: Character = {
  id: 'inventor-mods', systems: ['pf2e'], name: 'Inventor', level: 16, ancestry: 'Human',
  className: 'Inventor', subclass: 'Weapon',
  abilities: { str: 12, dex: 12, con: 12, int: 12, wis: 12, cha: 12 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

const item: OwnedWeapon = {
  id: 'innovation', name: 'Prototype', potency: 0, striking: 0, runes: [], inventorInnovation: true,
}

it('shows synced individual modification rules, with a fallback when content is missing', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const innovations = mapAonHits(hits.filter(hit => ['innovation-3', 'innovation-7'].includes(hit._id ?? '')), 'pf2e')
  const detail = weaponModificationDescription('Entangling Form', innovations)
  expect(detail.description).toMatch(/disarm/i)
  expect(detail.description).toMatch(/trip/i)
  expect(detail.description).not.toContain('Hampering Spikes')
  expect(detail.data.url).toContain('ID=3')
  expect(weaponModificationDescription('Entangling Form', []).description).toBe('Melee only. Adds Disarm, Grapple, and Trip.')
})

it('unlocks weapon innovation modification slots by class level and feats', () => {
  const prototype = entry('Prototype', { weapon_category: 'Simple', damage: '1d6 piercing', hands: 1 })
  expect(weaponModificationSlots({ ...base, level: 1 }, item, prototype)).toEqual(['initial'])
  expect(weaponModificationSlots({ ...base, level: 7 }, item, prototype)).toEqual(['initial', 'breakthrough'])
  expect(weaponModificationSlots({
    ...base, feats: [{ name: 'Manifold Modifications', type: 'Class Feat', level: 8 }],
  }, item, prototype)).toEqual(['initial', 'breakthrough', 'revolutionary', 'manifold'])
  expect(weaponModificationSlots({
    ...base, className: 'Rogue', feats: [{ name: 'Basic Modification', type: 'Class Feat', level: 8 }],
  }, item, prototype)).toEqual(['basic'])
})

it('filters modifications by weapon eligibility and prevents duplicate or conflicting picks', () => {
  const melee = entry('Prototype', { weapon_category: 'Simple', damage: '1d6 piercing', hands: 1 })
  const ranged = entry('Prototype', { weapon_category: 'Simple', weapon_type: 'Ranged', range: 60, damage: '1d6 piercing' })
  expect(weaponModificationOptions(base, item, melee, 'initial').map(option => option.name)).toContain('Complex Simplicity')
  expect(weaponModificationOptions(base, item, melee, 'initial').map(option => option.name)).not.toContain('Blunt Shot')
  expect(weaponModificationOptions(base, item, ranged, 'initial').map(option => option.name)).toContain('Blunt Shot')
  expect(weaponModificationOptions(base, item, ranged, 'initial').map(option => option.name)).not.toContain('Entangling Form')

  const configured: OwnedWeapon = { ...item, inventorModifications: {
    initial: 'Complex Simplicity', breakthrough: 'Manifold Alloy',
  } }
  const revolutionary = weaponModificationOptions(base, configured, melee, 'revolutionary').map(option => option.name)
  expect(revolutionary).not.toContain('Enhanced Damage')
  expect(weaponModificationOptions(base, configured, melee, 'initial').map(option => option.name)).not.toContain('Manifold Alloy')
})

it('applies selected Complex Simplicity damage and traits to weapon calculations', () => {
  const prototype = entry('Prototype', { weapon_category: 'Simple', damage: '1d6 piercing', hands: 1 })
  const configured: OwnedWeapon = { ...item, inventorModifications: {
    initial: 'Complex Simplicity', complexSimplicityTraits: ['Versatile P', 'Razing'],
  } }
  const attack = weaponAttack({ ...base, level: 1 }, [prototype], configured)
  expect(attack.damage).toMatch(/^1d8/)
  expect(attack.traits).toEqual(expect.arrayContaining(['Versatile P', 'Razing']))
  const incomplete = weaponAttack({ ...base, level: 1 }, [prototype], {
    ...item, inventorModifications: { initial: 'Complex Simplicity' },
  })
  expect(incomplete.damage).toMatch(/^1d6/)
})

it('adds Tearing bleed from native traits and Razor Prongs using effective striking', () => {
  const tearing = entry('Prototype', { weapon_category: 'Simple', damage: '1d6 piercing', hands: 1 }, ['Tearing'])
  const without = { ...tearing, traits: [] }
  for (const [level, striking, bleed] of [[1, 0, 1], [11, 0, 1], [12, 0, 2], [19, 0, 2], [1, 2, 2]] as const) {
    const weapon = { ...item, striking, inventorInnovation: false }
    expect(weaponAttack({ ...base, level }, [tearing], weapon).additionalDamage)
      .toContainEqual({ source: 'Tearing', value: `${bleed} persistent bleed`, note: '' })
  }
  expect(weaponAttack(base, [without], { ...item, inventorInnovation: false }).additionalDamage)
    .not.toContainEqual(expect.objectContaining({ source: 'Tearing' }))
  const modified = { ...item, inventorModifications: { initial: 'Razor Prongs' } }
  expect(weaponAttack(base, [without], modified).additionalDamage)
    .toContainEqual({ source: 'Tearing', value: '2 persistent bleed', note: '' })
  expect(weaponAttack({ ...base, systems: ['sf2e'] }, [{ ...tearing, systems: ['sf2e'] }], item).additionalDamage)
    .not.toContainEqual(expect.objectContaining({ source: 'Tearing' }))
})

it.each(['Modular Head', 'Segmented Frame'])('applies %s modular damage and restores base damage when removed', modification => {
  const prototype = entry('Prototype', { weapon_category: 'Simple', damage: '1d6 piercing', hands: 1 })
  const configured: OwnedWeapon = { ...item, weaponMode: 'modular-slashing', inventorModifications: { initial: modification } }
  const active = weaponAttack({ ...base, level: 1 }, [prototype], configured)
  expect(active.damage).toBe('1d6+1 slashing')
  expect(active.traits).toContain('Modular B/P/S')
  expect(weaponAttack({ ...base, level: 1 }, [prototype], { ...configured, inventorModifications: {} }).damage)
    .toBe('1d6+1 piercing')
})

it('applies Dynamic Weighting only in a two-hand grip and counts both occupied hands', () => {
  const prototype = entry('Prototype', { weapon_category: 'Martial', damage: '1d6 piercing', hands: 1 }, ['Thrown 20 feet'])
  const configured: OwnedWeapon = { ...item, striking: 1, inventorModifications: { initial: 'Dynamic Weighting' } }
  const c = { ...base, level: 1, weapons: [configured] }
  expect(weaponAttack(c, [prototype], configured)).toMatchObject({
    damage: '2d6+1 piercing', traits: expect.arrayContaining(['Two-Hand d8', 'Versatile B', 'Tethered']),
  })
  const held = { ...configured, handsHeld: 2 as const }
  const twoHanded = { ...c, weapons: [held] }
  expect(weaponHands([prototype], held, twoHanded)).toBe(2)
  expect(equippedWeaponHands(twoHanded, [prototype])).toBe(2)
  expect(weaponAttack(twoHanded, [prototype], held).damage).toBe('2d8+1 piercing')
  expect(weaponHands([prototype], held, { ...twoHanded, className: 'Fighter' })).toBe(1)
  expect(weaponAttack({ ...twoHanded, className: 'Fighter' }, [prototype], held).damage).toBe('2d6+1 piercing')
})

it('combines Dynamic Weighting with Enhanced Damage without reducing existing two-hand dice', () => {
  const prototype = entry('Prototype', { weapon_category: 'Martial', damage: '1d6 piercing', hands: 1 })
  const configured: OwnedWeapon = { ...item, handsHeld: 2, inventorModifications: {
    initial: 'Dynamic Weighting', revolutionary: 'Enhanced Damage',
  } }
  expect(weaponAttack(base, [prototype], configured).damage).toBe('3d10+1 piercing')
  expect(weaponAttack({ ...base, level: 14 }, [prototype], configured).damage).toBe('3d8+1 piercing')
  const existing = { ...prototype, traits: ['Two-Hand d10'] }
  expect(weaponAttack(base, [existing], { ...configured, inventorModifications: { initial: 'Dynamic Weighting' } }).damage)
    .toBe('3d10+1 piercing')
  expect(weaponAttack(base, [existing], { ...configured, inventorModifications: { revolutionary: 'Enhanced Damage' } }).damage)
    .toBe('3d12+1 piercing')
})
