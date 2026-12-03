import { describe, expect, it } from 'vitest'
import { armorClassBreakdown, resistances, movementSpeeds, ownedWeapons, savingThrowBreakdown, temporaryHpGrant, weaponAttack, weaponEntry } from './builder'
import type { Character } from './types'

const base: Character = {
  id: 'm', systems: ['pf2e'], name: 'Test', level: 3, className: 'Alchemist',
  abilities: { str: 12, dex: 14, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const withMutagen = (name: string, extra: Partial<Character> = {}): Character => ({
  ...base, equipment: [{ name: `${name} (Moderate)`, qty: 1 }], activeMutagen: name, ...extra })

describe('active mutagens', () => {
  it('does nothing until the mutagen is active and owned', () => {
    const inactive = { ...withMutagen('Bestial Mutagen'), activeMutagen: undefined }
    expect(ownedWeapons(inactive, []).some(weapon => weapon.id.startsWith('pf2e:mutagen:'))).toBe(false)
    expect(ownedWeapons({ ...withMutagen('Bestial Mutagen'), equipment: [] }, []).some(weapon => weapon.id.startsWith('pf2e:mutagen:'))).toBe(false)
  })

  it('grants scaled Bestial Mutagen attacks, an item bonus and the drawback', () => {
    const c = withMutagen('Bestial Mutagen')
    const claw = ownedWeapons(c, []).find(weapon => weapon.id === 'pf2e:mutagen:bestial-claws-1')!
    expect(claw.name).toBe('Claws')
    expect(weaponEntry([], claw.name, claw.id)?.data.damage).toBe('2d6 slashing')
    expect(ownedWeapons(c, []).some(weapon => weapon.id === 'pf2e:mutagen:bestial-jaws-1')).toBe(true)
    // Item bonuses don't stack: +2 mutagen replaces the +1 automatic potency
    expect(weaponAttack(c, [], claw).attack - weaponAttack({ ...c, activeMutagen: undefined }, [], claw).attack).toBe(1)
    const reflex = (target: Character) => savingThrowBreakdown(target, [], 'Reflex').total
    expect(reflex(c)).toBe(reflex({ ...c, activeMutagen: undefined }) - 2)
    expect(reflex({ ...c, feats: [{ name: 'Perfect Mutagen', type: 'Class Feat', level: 20 }] }))
      .toBe(reflex({ ...c, activeMutagen: undefined }))
  })

  it('applies Mutant Physique extras', () => {
    const feats = [{ name: 'Mutant Physique', type: 'Class Feat', level: 8 }]
    const jugg = withMutagen('Juggernaut Mutagen', { level: 8, feats })
    expect(resistances(jugg, []).some(r => r.source === 'Mutant Physique' && r.value === 4)).toBe(true)
    expect(resistances({ ...jugg, feats: [] }, []).some(r => r.source === 'Mutant Physique')).toBe(false)
    const best = withMutagen('Bestial Mutagen', { level: 8, feats })
    const claw = ownedWeapons(best, []).find(weapon => weapon.id === 'pf2e:mutagen:bestial-claws-1')!
    expect(weaponAttack({ ...best, feats: [] }, [], claw).damage).toContain('d6')
    expect(weaponAttack(best, [], claw).damage).toContain('d8')
  })

  it('applies save bonuses, temporary Hit Points, speed and armor class', () => {
    expect(savingThrowBreakdown(withMutagen('Juggernaut Mutagen'), [], 'Fortitude').total)
      .toBe(savingThrowBreakdown(base, [], 'Fortitude').total + 2)
    expect(temporaryHpGrant(withMutagen('Juggernaut Mutagen'), [])?.value).toBe(10)
    expect(movementSpeeds(withMutagen('Quicksilver Mutagen'), [])[0].feet)
      .toBe(movementSpeeds(base, [])[0].feet + 10)
    expect(armorClassBreakdown(withMutagen('Drakeheart Mutagen'), []).total).toBeGreaterThan(armorClassBreakdown(base, []).total)
  })
})
