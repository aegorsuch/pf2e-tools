import { describe, expect, it } from 'vitest'
import { armorClassBreakdown, resistances, movementSpeeds, ownedWeapons, savingThrowBreakdown, temporaryHpGrant, weaponAttack, weaponEntry } from './builder'
import { activeEnergyMutagen, activeMutagens, energyMutagenWeaknesses, mutagenAttackModifiers, mutagenChange, mutagenItemBonus, mutagenPenalty } from './mutagens'
import { mapAonHits } from './aon'
import { withUpgradedGradedGear, withoutStrayBatchEquipment } from './gradedItems'
import { FIST } from './supplemental'
import { getSettings, updateSettings } from './settings'
import type { Character } from './types'
import pfSnapshot from '../public/data/aon-pf2e.json?raw'

const base: Character = {
  id: 'm', systems: ['pf2e'], name: 'Test', level: 3, className: 'Alchemist',
  abilities: { str: 12, dex: 14, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const withMutagen = (name: string, extra: Partial<Character> = {}): Character => ({
  ...base, equipment: [{ name: `${name} (Moderate)`, qty: 1 }], activeMutagen: name, ...extra })

describe('Energy Mutagen', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pfSnapshot)
  const entries = mapAonHits(hits.filter(hit => /^equipment-1962(?:-|$)/.test(hit._id ?? '')
    || ['Longsword', 'Shortbow'].includes(String(hit._source?.name))), 'pf2e')
  const sword = { id: entries.find(entry => entry.name === 'Longsword')!.id,
    name: 'Longsword', potency: 0, striking: 0, runes: [] }

  it.each([
    ['Lesser', 'Acid', 5, '1'],
    ['Moderate', 'Cold', 10, '1d4'],
    ['Greater', 'Electricity', 15, '1d6'],
    ['Major', 'Fire', 20, '2d6'],
  ] as const)('applies %s %s resistance, melee weapon damage and the other three weaknesses', (grade, type, resistance, damage) => {
    const name = `Energy Mutagen (${type})`
    const c = withMutagen(name, { level: 20, equipment: [{ name: `${name} (${grade})`, qty: 1 }] })
    expect(entries.some(entry => entry.name === c.equipment[0].name)).toBe(true)
    expect(resistances(c, entries)).toContainEqual({ damage: type, value: resistance, source: c.equipment[0].name })
    expect(weaponAttack(c, entries, sword).additionalDamage).toContainEqual({
      source: c.equipment[0].name, value: `${damage} ${type.toLowerCase()}`, note: '',
    })
    expect(weaponAttack(c, entries, { ...sword, id: FIST.id, name: FIST.name }).additionalDamage).toContainEqual({
      source: c.equipment[0].name, value: `${damage} ${type.toLowerCase()}`, note: '',
    })
    const weaknesses = energyMutagenWeaknesses(c, entries)
    expect(weaknesses).toHaveLength(3)
    expect(weaknesses.every(weakness => weakness.damage !== type && weakness.value === 5)).toBe(true)
    expect(energyMutagenWeaknesses({ ...c, feats: [{ name: 'Perfect Mutagen', type: 'Class Feat', level: 20 }] }, entries))
      .toEqual([])
  })

  it('applies to melee unarmed attacks when the house rule is enabled, but never to ranged attacks', () => {
    const c = withMutagen('Energy Mutagen (Fire)')
    const bow = { ...sword, id: entries.find(entry => entry.name === 'Shortbow')!.id, name: 'Shortbow' }
    const fist = { ...sword, id: FIST.id, name: FIST.name }
    const rangedFist = { ...FIST, id: 'test:ranged-unarmed', name: 'Ranged Unarmed',
      data: { ...FIST.data, weapon_type: 'Ranged', range: 30 } }
    const rangedAttack = { ...fist, id: rangedFist.id, name: rangedFist.name }
    const previous = getSettings()
    try {
      updateSettings({ energyMutagenUnarmed: true })
      expect(weaponAttack(c, entries, fist).additionalDamage)
        .toContainEqual({ source: c.equipment[0].name, value: '1d4 fire', note: '' })
      for (const weapon of [bow, rangedAttack]) expect(weaponAttack(c, [...entries, rangedFist], weapon).additionalDamage)
        .not.toContainEqual(expect.objectContaining({ source: c.equipment[0].name }))
      expect(weaponAttack({ ...c, energyMutagenBenefitsEnded: true }, entries, fist).additionalDamage)
        .not.toContainEqual(expect.objectContaining({ source: c.equipment[0].name }))
      updateSettings({ energyMutagenUnarmed: false })
      expect(weaponAttack(c, entries, fist).additionalDamage)
        .not.toContainEqual(expect.objectContaining({ source: c.equipment[0].name }))
      expect(weaponAttack(c, entries, sword).additionalDamage)
        .toContainEqual({ source: c.equipment[0].name, value: '1d4 fire', note: '' })
    } finally {
      updateSettings(previous)
    }
  })

  it('does not apply until active and owned', () => {
    const c = withMutagen('Energy Mutagen (Fire)')
    expect(weaponAttack(c, entries, { ...sword, id: entries.find(entry => entry.name === 'Shortbow')!.id, name: 'Shortbow' }).additionalDamage)
      .not.toContainEqual(expect.objectContaining({ source: c.equipment[0].name }))
    for (const inactive of [{ ...c, activeMutagen: undefined }, { ...c, equipment: [] }]) {
      expect(activeEnergyMutagen(inactive, entries)).toBeUndefined()
      expect(energyMutagenWeaknesses(inactive, entries)).toEqual([])
      expect(resistances(inactive, entries)).not.toContainEqual(expect.objectContaining({ source: c.equipment[0].name }))
      expect(weaponAttack(inactive, entries, sword).additionalDamage)
        .not.toContainEqual(expect.objectContaining({ source: c.equipment[0].name }))
    }
  })

  it('upgrades each prepared attunement independently without deleting its inventory', () => {
    const c = withMutagen('Energy Mutagen (Fire)', { level: 17,
      dailyCrafting: { 'energy mutagen (fire)': 1, 'energy mutagen (acid)': 2 },
      equipment: [{ name: 'Energy Mutagen (Fire) (Lesser)', qty: 1 }, { name: 'Energy Mutagen (Acid) (Lesser)', qty: 2 }] })
    const upgraded = withUpgradedGradedGear(c, entries)
    expect(upgraded.equipment).toEqual([
      { name: 'Energy Mutagen (Fire) (Major)', qty: 1 }, { name: 'Energy Mutagen (Acid) (Major)', qty: 2 },
    ])
    expect(withoutStrayBatchEquipment(upgraded, entries)).toBeUndefined()
    expect(activeEnergyMutagen(upgraded, entries)).toMatchObject({ resistance: 20, damage: '2d6' })
  })

  it.each([
    [9, 0, 0], [10, 2, 3], [19, 2, 3], [20, 4, 6], [39, 6, 9], [40, 8, 12], [60, 8, 12],
  ])('uses full ten-minute intervals and caps cone damage with %i minutes remaining', (minutes, greater, major) => {
    const c = withMutagen('Energy Mutagen (Acid)', { energyMutagenMinutes: minutes })
    expect(activeEnergyMutagen({ ...c, equipment: [{ name: 'Energy Mutagen (Acid) (Greater)', qty: 1 }] }, entries))
      .toMatchObject({ breathDice: greater, breathDC: 25 })
    expect(activeEnergyMutagen({ ...c, equipment: [{ name: 'Energy Mutagen (Acid) (Major)', qty: 1 }] }, entries))
      .toMatchObject({ breathDice: major, breathDC: 32 })
    expect(activeEnergyMutagen(c, entries)?.breathDice).toBe(0)
  })

  it('ends benefits after the cone but retains drawbacks until the mutagen ends', () => {
    const c = withMutagen('Energy Mutagen (Fire)', { energyMutagenBenefitsEnded: true })
    expect(resistances(c, entries)).not.toContainEqual(expect.objectContaining({ source: c.equipment[0].name }))
    expect(weaponAttack(c, entries, sword).additionalDamage)
      .not.toContainEqual(expect.objectContaining({ source: c.equipment[0].name }))
    expect(energyMutagenWeaknesses(c, entries)).toHaveLength(3)
    expect(energyMutagenWeaknesses({ ...c, ...mutagenChange(c, entries, c.activeMutagen!, false) }, entries)).toEqual([])
    expect(mutagenChange(c, entries, c.activeMutagen!, true))
      .toMatchObject({ energyMutagenBenefitsEnded: false, energyMutagenMinutes: 60 })
  })

  it('replaces an energy attunement without dropping a Mutagenist second mutagen', () => {
    const c = withMutagen('Energy Mutagen (Acid)', { level: 13, subclass: 'Mutagenist',
      additionalActiveMutagen: 'Quicksilver Mutagen', equipment: [
        { name: 'Energy Mutagen (Acid) (Greater)', qty: 1 }, { name: 'Energy Mutagen (Fire) (Greater)', qty: 1 },
        { name: 'Quicksilver Mutagen (Moderate)', qty: 1 },
      ] })
    const next = { ...c, ...mutagenChange(c, entries, 'Energy Mutagen (Fire)', true) }
    expect(activeMutagens(next, entries).map(mutagen => mutagen.name)).toEqual(['Quicksilver Mutagen', 'Energy Mutagen (Fire)'])
  })
})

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
