import { describe, expect, it } from 'vitest'
import { armorClassBreakdown, resistances, movementSpeeds, ownedWeapons, savingThrowBreakdown, temporaryHpGrant, weaponAttack, weaponEntry } from './builder'
import { activeMutagens, mutagenAttackModifiers, mutagenChange, mutagenItemBonus, mutagenPenalty } from './mutagens'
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
    const perfect = { ...c, level: 20, feats: [{ name: 'Perfect Mutagen', type: 'Class Feat', level: 20 }] }
    expect(reflex(perfect)).toBe(reflex({ ...perfect, activeMutagen: undefined }))
  })

  it('applies Mutant Physique extras', () => {
    const feats = [{ name: 'Mutant Physique', type: 'Class Feat', level: 8 }]
    const jugg = withMutagen('Juggernaut Mutagen', { level: 8, feats })
    expect(resistances(jugg, []).some(r => r.source === 'Mutant Physique' && r.value === 4)).toBe(true)
    expect(resistances({ ...jugg, feats: [] }, []).some(r => r.source === 'Mutant Physique')).toBe(false)
    const best = withMutagen('Bestial Mutagen', { level: 8, feats })
    const claw = ownedWeapons(best, []).find(weapon => weapon.id === 'pf2e:mutagen:bestial-claws-1')!
    const jaws = ownedWeapons(best, []).find(weapon => weapon.id === 'pf2e:mutagen:bestial-jaws-1')!
    expect(weaponAttack({ ...best, feats: [] }, [], claw).damage).toContain('d6')
    expect(weaponAttack(best, [], claw).damage).toContain('d8')
    expect(weaponAttack(best, [], jaws).damage).toContain('d10')
    expect(weaponAttack(best, [], claw).traits).toContain('Deadly d10')
    expect(weaponAttack(best, [], jaws).traits).toContain('Deadly d10')
    expect(mutagenItemBonus(best, 'Intimidation', 'skill')).toEqual({ source: 'Bestial Mutagen (Moderate)', value: 2 })
    expect(mutagenItemBonus({ ...best, feats: [] }, 'Intimidation', 'skill')).toBeUndefined()
    expect(mutagenItemBonus({ ...best, activeMutagen: undefined }, 'Intimidation', 'skill')).toBeUndefined()
  })

  it('applies save bonuses, temporary Hit Points, speed and armor class', () => {
    expect(savingThrowBreakdown(withMutagen('Juggernaut Mutagen'), [], 'Fortitude').total)
      .toBe(savingThrowBreakdown(base, [], 'Fortitude').total + 2)
    expect(temporaryHpGrant(withMutagen('Juggernaut Mutagen'), [])?.value).toBe(10)
    expect(movementSpeeds(withMutagen('Quicksilver Mutagen'), [])[0].feet)
      .toBe(movementSpeeds(base, [])[0].feet + 10)
    expect(armorClassBreakdown(withMutagen('Drakeheart Mutagen'), []).total).toBeGreaterThan(armorClassBreakdown(base, []).total)
  })

  it('applies both mutagens for a level 13 Mutagenist, including both drawbacks', () => {
    const c: Character = { ...base, level: 13, subclass: 'Mutagenist',
      feats: [{ name: 'Mutant Physique', type: 'Class Feat', level: 8 }],
      equipment: [{ name: 'Bestial Mutagen (Moderate)', qty: 1 }, { name: 'Quicksilver Mutagen (Greater)', qty: 1 }],
      activeMutagen: 'Bestial Mutagen', additionalActiveMutagen: 'Quicksilver Mutagen' }
    expect(activeMutagens(c).map(mutagen => mutagen.name)).toEqual(['Bestial Mutagen', 'Quicksilver Mutagen'])
    expect(mutagenItemBonus(c, 'Intimidation', 'skill')?.value).toBe(2)
    expect(mutagenItemBonus(c, 'Stealth', 'skill')?.value).toBe(3)
    expect(mutagenPenalty(c, 'Stealth', 'skill')?.value).toBe(2)
    expect(mutagenPenalty(c, 'Fortitude', 'save')?.value).toBe(2)
    expect(movementSpeeds(c, [])[0].feet).toBe(movementSpeeds({ ...c, additionalActiveMutagen: undefined }, [])[0].feet + 15)
    expect(ownedWeapons(c, []).some(weapon => weapon.id === 'pf2e:mutagen:bestial-claws-1')).toBe(true)
    expect(activeMutagens({ ...c, level: 12 })).toHaveLength(1)
    expect(activeMutagens({ ...c, subclass: 'Bomber' })).toHaveLength(1)
    expect(mutagenChange(c, [], 'Bestial Mutagen', false))
      .toEqual({ activeMutagen: 'Quicksilver Mutagen', additionalActiveMutagen: undefined })
    const perfect = { ...c, level: 20, feats: [...c.feats, { name: 'Perfect Mutagen', type: 'Class Feat', level: 20 }] }
    expect(mutagenPenalty(perfect, 'Stealth', 'skill')).toBeUndefined()
    expect(mutagenPenalty(perfect, 'Fortitude', 'save')).toBeUndefined()
  })

  it('stacks untyped drawbacks and attributes attack penalties to their mutagen', () => {
    const c: Character = { ...base, level: 13, subclass: 'Mutagenist',
      equipment: [{ name: 'Bestial Mutagen (Moderate)', qty: 1 }, { name: 'Cognitive Mutagen (Moderate)', qty: 1 }],
      activeMutagen: 'Bestial Mutagen', additionalActiveMutagen: 'Cognitive Mutagen' }
    expect(mutagenPenalty(c, 'Acrobatics', 'skill')?.value).toBe(4)
    expect(mutagenAttackModifiers(c, false, true, false, false)).toMatchObject({
      item: 2, source: 'Bestial Mutagen (Moderate)', penalty: 2, penaltySource: 'Cognitive Mutagen (Moderate)',
    })
  })

  it('grants the Mutagenist greater discovery through an active Versatile Researcher choice', () => {
      const c: Character = { ...base, level: 13, subclass: 'Bomber',
        feats: [{ name: 'Versatile Researcher', type: 'Class Feat', level: 12, choice: 'Mutagenist' }],
        equipment: [{ name: 'Bestial Mutagen (Moderate)', qty: 1 }, { name: 'Quicksilver Mutagen (Greater)', qty: 1 }],
        activeMutagen: 'Bestial Mutagen', additionalActiveMutagen: 'Quicksilver Mutagen' }
      expect(activeMutagens(c)).toHaveLength(2)
      expect(activeMutagens({ ...c, level: 12 })).toHaveLength(1)
      expect(activeMutagens({ ...c, feats: [{ ...c.feats[0], level: 14 }] })).toHaveLength(1)
      expect(activeMutagens({ ...c, feats: [] })).toHaveLength(1)
    })

  it('grants Toxicologist poison resistance only while the research field is active', () => {
      const c: Character = { ...base, level: 12, subclass: 'Bomber',
        feats: [{ name: 'Versatile Researcher', type: 'Class Feat', level: 12, choice: 'Toxicologist' }] }
      expect(resistances(c, [])).toContainEqual({ damage: 'Poison', value: 6, source: 'Toxicologist Field Discovery' })
      expect(resistances({ ...c, level: 11 }, [])).not.toContainEqual(expect.objectContaining({ source: 'Toxicologist Field Discovery' }))
      expect(resistances({ ...c, subclass: 'Toxicologist', feats: [], level: 4 }, []))
        .not.toContainEqual(expect.objectContaining({ source: 'Toxicologist Field Discovery' }))
  })
})
