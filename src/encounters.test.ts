import { expect, it } from 'vitest'
import {
  applyEncounterDamage, createEncounter, gridDistance, healEncounterCombatant, initiativeOrder,
  moveEncounterToken, nextEncounterTurn, removeEncounterCombatant, resizeEncounterMap,
  startEncounter, updateEncounterCombatant,
  type Encounter, type EncounterCombatant,
} from './encounters'

const combatant = (id: string, initiative: number | null, side: EncounterCombatant['side'] = 'party'): EncounterCombatant =>
  ({ id, name: id, initiative, side, initiativeModifier: 5, hp: 20, maxHp: 20, temporaryHp: 0,
    ac: 18, speed: 25, conditions: '', position: null })
const encounter = (): Encounter => ({ ...createEncounter('one', 'Forest ambush'),
  combatants: [combatant('Lini', 15), combatant('Wolf', 15, 'enemy'), combatant('Ezren', 10)] })

it('orders initiative with NPCs winning player ties and preserves equal-side order', () => {
  const value = encounter()
  value.combatants.push(combatant('Merisiel', 15), combatant('Unrolled', null))
  expect(initiativeOrder(value).map(combatant => combatant.id)).toEqual(['Wolf', 'Lini', 'Merisiel', 'Ezren', 'Unrolled'])
  expect(value.combatants[0].id).toBe('Lini')
})

it('requires combatants and complete initiative before starting', () => {
  expect(() => startEncounter(createEncounter('empty', 'Empty'))).toThrow('Add a combatant')
  expect(() => startEncounter({ ...encounter(), combatants: [combatant('Lini', null)] })).toThrow('initiative')
  expect(startEncounter(encounter())).toMatchObject({ started: true, round: 1, activeId: 'Wolf' })
})

it('advances turns and increments the round only after the last turn', () => {
  let value = startEncounter(encounter())
  value = nextEncounterTurn(value)
  expect(value).toMatchObject({ activeId: 'Lini', round: 1 })
  value = nextEncounterTurn(value)
  expect(value).toMatchObject({ activeId: 'Ezren', round: 1 })
  value = nextEncounterTurn(value)
  expect(value).toMatchObject({ activeId: 'Wolf', round: 2 })
})

it('keeps the active combatant when initiative changes and follows the new order', () => {
  let value = startEncounter(encounter())
  value = updateEncounterCombatant(value, 'Lini', { initiative: 20 })
  expect(value.activeId).toBe('Wolf')
  expect(nextEncounterTurn(value)).toMatchObject({ activeId: 'Ezren', round: 1 })
})

it('advances safely when removing the active combatant, including the last in the order', () => {
  const started = startEncounter(encounter())
  expect(removeEncounterCombatant(started, 'Wolf')).toMatchObject({ activeId: 'Lini', round: 1 })
  const last = { ...started, activeId: 'Ezren' }
  expect(removeEncounterCombatant(last, 'Ezren')).toMatchObject({ activeId: 'Wolf', round: 2 })
  expect(removeEncounterCombatant({ ...started, combatants: [combatant('Wolf', 15, 'enemy')] }, 'Wolf'))
    .toMatchObject({ combatants: [], started: false, activeId: null, round: 1 })
})

it('requires newly added initiative before advancing rather than inventing a result', () => {
  const started = startEncounter(encounter())
  expect(() => nextEncounterTurn({ ...started, combatants: [...started.combatants, combatant('New wolf', null, 'enemy')] }))
    .toThrow('initiative')
})

it('uses temporary HP before damage and clamps healing and damage at HP limits', () => {
  let value = updateEncounterCombatant(encounter(), 'Lini', { temporaryHp: 8 })
  value = applyEncounterDamage(value, 'Lini', 5)
  expect(value.combatants[0]).toMatchObject({ hp: 20, temporaryHp: 3 })
  value = applyEncounterDamage(value, 'Lini', 10)
  expect(value.combatants[0]).toMatchObject({ hp: 13, temporaryHp: 0 })
  value = applyEncounterDamage(value, 'Lini', 100)
  expect(value.combatants[0].hp).toBe(0)
  expect(healEncounterCombatant(value, 'Lini', 100).combatants[0].hp).toBe(20)
  expect(encounter().combatants[0].hp).toBe(20)
})

it.each([0, -5, 0.5, NaN, Infinity])('rejects invalid damage or healing amount %s', amount => {
  expect(() => applyEncounterDamage(encounter(), 'Lini', amount)).toThrow('positive whole number')
  expect(() => healEncounterCombatant(encounter(), 'Lini', amount)).toThrow('positive whole number')
})

it('rejects invalid stats and missing combatants without altering saved state', () => {
  const value = encounter()
  expect(() => updateEncounterCombatant(value, 'Lini', { hp: 21 })).toThrow('maximum HP')
  expect(() => updateEncounterCombatant(value, 'Lini', { maxHp: 0 })).toThrow('Maximum HP')
  expect(() => updateEncounterCombatant(value, 'Lini', { initiative: 1.5 })).toThrow('whole number')
  expect(() => updateEncounterCombatant(value, 'Lini', { name: '  ' })).toThrow('name')
  expect(() => updateEncounterCombatant(value, 'Missing', { hp: 1 })).toThrow('no longer available')
  expect(value.combatants[0].hp).toBe(20)
})

it.each([
  [{ x: 0, y: 0 }, { x: 1, y: 0 }, 5],
  [{ x: 0, y: 0 }, { x: 1, y: 1 }, 5],
  [{ x: 0, y: 0 }, { x: 2, y: 2 }, 15],
  [{ x: 0, y: 0 }, { x: 3, y: 3 }, 20],
  [{ x: 2, y: 3 }, { x: 6, y: 5 }, 25],
])('measures 5-foot squares with alternating diagonal costs (%j to %j)', (from, to, feet) => {
  expect(gridDistance(from, to)).toBe(feet)
  expect(gridDistance(to, from)).toBe(feet)
})

it('places and moves tokens, rejecting occupied and out-of-bounds squares', () => {
  const value = moveEncounterToken(encounter(), 'Lini', { x: 2, y: 3 })
  expect(value.combatants[0].position).toEqual({ x: 2, y: 3 })
  expect(() => moveEncounterToken(value, 'Wolf', { x: 2, y: 3 })).toThrow('already has a token')
  expect(moveEncounterToken(value, 'Lini', { x: 2, y: 3 }).combatants[0].position).toEqual({ x: 2, y: 3 })
  for (const position of [{ x: -1, y: 0 }, { x: 20, y: 0 }, { x: 0, y: 16 }, { x: 1.5, y: 0 }])
    expect(() => moveEncounterToken(value, 'Lini', position)).toThrow('inside the map')
})

it('does not silently remove or clamp tokens when shrinking a map', () => {
  const value = moveEncounterToken(encounter(), 'Lini', { x: 19, y: 15 })
  expect(() => resizeEncounterMap(value, 10, 10)).toThrow('Move or unplace')
  const unplaced = updateEncounterCombatant(value, 'Lini', { position: null })
  expect(resizeEncounterMap(unplaced, 10, 10)).toMatchObject({ columns: 10, rows: 10 })
  expect(() => resizeEncounterMap(unplaced, 4, 10)).toThrow('between 5 and 60')
  expect(() => resizeEncounterMap(unplaced, 61, 10)).toThrow('between 5 and 60')
})

it('retains state for unchanged stats, positions, grid dimensions, and healing at full HP', () => {
  const value = encounter()
  expect(updateEncounterCombatant(value, 'Lini', { hp: 20, initiative: 15 })).toBe(value)
  expect(healEncounterCombatant(value, 'Lini', 10)).toBe(value)
  expect(resizeEncounterMap(value, 20, 16)).toBe(value)
  const placed = moveEncounterToken(value, 'Lini', { x: 3, y: 4 })
  expect(moveEncounterToken(placed, 'Lini', { x: 3, y: 4 })).toBe(placed)
  const unconscious = updateEncounterCombatant(value, 'Lini', { hp: 0 })
  expect(applyEncounterDamage(unconscious, 'Lini', 10)).toBe(unconscious)
  expect(() => applyEncounterDamage(unconscious, 'Lini', NaN)).toThrow('positive whole number')
})
