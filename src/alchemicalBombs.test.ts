import { expect, it } from 'vitest'
import { mapAonHits } from './aon'
import { alchemicalBombAttacks } from './alchemicalBombs'
import { weaponAttack, weaponRanks } from './builder'
import snapshot from '../public/data/aon-pf2e.json?raw'
import type { Character } from './types'

const c: Character = {
  id: 'bomb-test', systems: ['pf2e'], name: 'Alchemist', level: 11, className: 'Alchemist',
  abilities: { str: 10, dex: 18, con: 10, int: 18, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
const bombEntries = (names: string[]) => mapAonHits(hits.filter(hit => names.includes(String(hit._source?.name))), 'pf2e')

it('models owned bomb variants with separate damage, splash, and conditional effects', () => {
  const entries = bombEntries(["Alchemist's Fire (Moderate)", 'Ghost Charge (Greater)'])
  const fire = entries.find(entry => entry.name.startsWith("Alchemist's Fire"))!
  const ghost = entries.find(entry => entry.name.startsWith('Ghost Charge'))!
  const character = { ...c, equipment: [{ name: fire.name, qty: 1 }, { name: ghost.name, qty: 2 }],
    feats: [{ name: 'Calculated Splash', type: 'Class Feat', level: 4 }] }
  const [fireAttack, ghostAttack] = alchemicalBombAttacks(character, entries)
  expect(fireAttack).toMatchObject({ damage: '2d8 fire', splash: 4, persistent: '2 fire', attack: { item: 1, range: 20 } })
  expect(ghostAttack).toMatchObject({ damage: '3d8 vitality', splash: 4, attack: { item: 2, range: 20 },
    variant: expect.stringContaining('enfeebled 2') })
  expect(alchemicalBombAttacks({ ...character, feats: [] }, entries).map(bomb => bomb.splash)).toEqual([2, 3])
  expect(alchemicalBombAttacks({ ...character, equipment: [{ name: fire.name, qty: 0 }] }, entries)).toEqual([])
  expect(alchemicalBombAttacks({ ...character, equipment: [] }, entries)).toEqual([])
})

it('models each catalog grade without applying automatic weapon runes', () => {
  const entries = mapAonHits(hits.filter(hit => /^(?:Alchemist's Fire|Ghost Charge) \((?:Lesser|Moderate|Greater|Major)\)$/
    .test(String(hit._source?.name))), 'pf2e')
  expect(entries).toHaveLength(8)
  const attacks = alchemicalBombAttacks({ ...c, level: 20,
    equipment: entries.map(entry => ({ name: entry.name, qty: 1 })) }, entries)
  expect(attacks).toHaveLength(8)
  for (const attack of attacks) {
    const grade = ['Lesser', 'Moderate', 'Greater', 'Major'].findIndex(name => attack.item.name.endsWith(`(${name})`))
    expect(attack.attack?.item).toBe(grade)
    expect(attack.damage).toMatch(new RegExp(`^${grade + 1}d8 `))
    expect(attack.splash).toBe(grade + 1)
  }
})

it('models different bomb damage, persistent effects, and non-strike bursts', () => {
  const entries = bombEntries(['Acid Flask (Moderate)', 'Blight Bomb (Greater)', 'Lesser Nail Bomb',
    'Bottled Lightning (Lesser)', 'Blindpepper Bomb'])
  const attacks = alchemicalBombAttacks({ ...c, equipment: entries.map(entry => ({ name: entry.name, qty: 1 })) }, entries)
  const get = (name: string) => attacks.find(attack => attack.item.name === name)
  expect(get('Acid Flask (Moderate)')).toMatchObject({ damage: '1 acid', persistent: '2d6 acid', splash: 2, attack: { item: 1 } })
  expect(get('Blight Bomb (Greater)')).toMatchObject({ damage: '3d4 poison', persistent: '3d4 poison', splash: 3 })
  expect(get('Lesser Nail Bomb')).toMatchObject({ damage: '2d4 piercing', splash: 1 })
  expect(get('Bottled Lightning (Lesser)')).toMatchObject({ damage: '1d6 electricity', splash: 1,
    general: expect.stringContaining('off-guard') })
  expect(get('Blindpepper Bomb')).toMatchObject({ areaOnly: true, attack: undefined, damage: undefined, splash: undefined })
})

it('does not present cloud damage as direct hit damage', () => {
  const entries = bombEntries(['Silver Orb (Lesser)'])
  const [attack] = alchemicalBombAttacks({ ...c, equipment: [{ name: entries[0].name, qty: 1 }] }, entries)
  expect(attack.damage).toBe('1 slashing')
  expect(attack.variant).toContain('cloud deals 1d6 slashing damage')
})

it('applies Far Lobber only while the feat is active', () => {
  const entries = bombEntries(["Alchemist's Fire (Lesser)"])
  const character = { ...c, equipment: [{ name: entries[0].name, qty: 1 }],
    feats: [{ name: 'Far Lobber', type: 'Class Feat', level: 1 }] }
  expect(alchemicalBombAttacks(character, entries)[0]).toMatchObject({ range: 30, attack: { range: 30 } })
  expect(alchemicalBombAttacks({ ...character, feats: [] }, entries)[0]).toMatchObject({ range: 20, attack: { range: 20 } })
  expect(alchemicalBombAttacks({ ...character, level: 1,
    feats: [{ name: 'Far Lobber', type: 'Class Feat', level: 4 }] }, entries)[0].attack?.range).toBe(20)
})

it('raises bomb range increments to 60 feet with Uncanny Bombs', () => {
  const entries = bombEntries(["Alchemist's Fire (Lesser)"])
  const character = { ...c, level: 12, equipment: [{ name: entries[0].name, qty: 1 }],
    feats: [{ name: 'Far Lobber', type: 'Class Feat', level: 4 }, { name: 'Uncanny Bombs', type: 'Class Feat', level: 12 }] }
  expect(alchemicalBombAttacks(character, entries)[0]).toMatchObject({ range: 60, attack: { range: 60 } })
})

it('uses alchemist bomb proficiency at each progression threshold without training other martial weapons', () => {
  const entries = bombEntries(['Acid Flask (Moderate)'])
  const character = { ...c, equipment: [{ name: entries[0].name, qty: 1 }] }
  for (const [level, rank] of [[1, 1], [6, 1], [7, 2], [14, 2], [15, 3], [20, 3]]) {
    const alchemist = { ...character, level }
    const attack = alchemicalBombAttacks(alchemist, entries)[0].attack!
    expect(attack.rank).toBe(rank)
    expect(attack.prof).toBe(level + rank * 2)
    expect(attack.breakdown.parts.find(part => part.label === 'Proficiency')?.note)
      .toContain('Alchemist alchemical bomb proficiency')
    expect(weaponRanks(alchemist, entries).Martial).toBe(0)
  }
  const weapon = { ...entries[0], id: 'longsword', name: 'Longsword', kind: 'weapon' as const,
    data: { weapon_category: 'Martial', damage: '1d8 slashing' } }
  expect(weaponAttack(character, [weapon], { id: 'longsword', name: 'Longsword', potency: 0, striking: 0, runes: [] }).rank).toBe(0)
})

it('uses martial proficiency or active alchemist dedication without training non-alchemical bombs', () => {
  const entries = bombEntries(['Acid Flask (Moderate)'])
  const martialClass = { ...entries[0], id: 'martial-class', name: 'Test Martial', kind: 'class' as const,
    data: { attack_proficiency: 'Expert in martial weapons' } }
  const character = { ...c, className: 'Test Martial', equipment: [{ name: entries[0].name, qty: 1 }] }
  const dedication = { name: 'Alchemist Dedication', type: 'Archetype Feat', level: 2 }
  expect(alchemicalBombAttacks({ ...character, feats: [dedication] }, [...entries, martialClass])[0].attack?.rank).toBe(2)
  const untrained = { ...character, className: 'Wizard', feats: [dedication] }
  const attack = alchemicalBombAttacks(untrained, entries)[0].attack!
  expect(attack.rank).toBe(1)
  expect(attack.breakdown.parts.find(part => part.label === 'Proficiency')?.note).toContain('Alchemist Dedication')
  expect(alchemicalBombAttacks({ ...untrained, level: 1 }, entries)[0].attack?.rank).toBe(0)
  const magicBomb = { ...entries[0], traits: entries[0].traits.filter(trait => !/^alchemical$/i.test(trait)),
    data: { ...entries[0].data, item_subcategory: 'Magical Items' } }
  expect(alchemicalBombAttacks({ ...character, className: 'Alchemist' }, [magicBomb])[0].attack?.rank).toBe(0)
})
