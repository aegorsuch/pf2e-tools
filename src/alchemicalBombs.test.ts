import { expect, it } from 'vitest'
import { mapAonHits } from './aon'
import { alchemicalBombAttacks } from './alchemicalBombs'
import snapshot from '../public/data/aon-pf2e.json?raw'
import type { Character, ContentEntry } from './types'

const c: Character = {
  id: 'bomb-test', systems: ['pf2e'], name: 'Alchemist', level: 11, className: 'Alchemist',
  abilities: { str: 10, dex: 18, con: 10, int: 18, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const item = (name: string): ContentEntry => ({
  id: name, name, kind: 'item', systems: ['pf2e'], source: 'official', level: 1,
  traits: ['Alchemical', 'Bomb', 'Consumable', 'Splash'], description: '', data: {}, effects: [], updatedAt: 0,
})

it('models owned bomb variants with separate damage, splash, and conditional effects', () => {
  const fire = item("Alchemist's Fire (Moderate)")
  const ghost = item('Ghost Charge (Greater)')
  const entries = [fire, ghost]
  const character = { ...c, equipment: [{ name: fire.name, qty: 1 }, { name: ghost.name, qty: 2 }],
    feats: [{ name: 'Calculated Splash', type: 'Class Feat', level: 4 }] }
  const [fireAttack, ghostAttack] = alchemicalBombAttacks(character, entries)
  expect(fireAttack).toMatchObject({ damage: '2d8 fire', splash: 4, persistent: 2, attack: { item: 1, range: 20 } })
  expect(ghostAttack).toMatchObject({ damage: '3d8 vitality', splash: 4, enfeebled: 2, attack: { item: 2, range: 20 } })
  expect(alchemicalBombAttacks({ ...character, feats: [] }, entries).map(bomb => bomb.splash)).toEqual([2, 3])
  expect(alchemicalBombAttacks({ ...character, equipment: [{ name: fire.name, qty: 0 }] }, entries)).toEqual([])
  expect(alchemicalBombAttacks({ ...character, equipment: [] }, entries)).toEqual([])
})

it('models each catalog grade without applying automatic weapon runes', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => /^(?:Alchemist's Fire|Ghost Charge) \((?:Lesser|Moderate|Greater|Major)\)$/
    .test(String(hit._source?.name))), 'pf2e')
  expect(entries).toHaveLength(8)
  const attacks = alchemicalBombAttacks({ ...c, level: 20,
    equipment: entries.map(entry => ({ name: entry.name, qty: 1 })) }, entries)
  expect(attacks).toHaveLength(8)
  for (const attack of attacks) {
    const grade = ['Lesser', 'Moderate', 'Greater', 'Major'].findIndex(name => attack.item.name.endsWith(`(${name})`))
    expect(attack.attack.item).toBe(grade)
    expect(attack.damage).toMatch(new RegExp(`^${grade + 1}d8 `))
    expect(attack.splash).toBe(grade + 1)
  }
})
