import { expect, it } from 'vitest'
import { availableStances, canUseThunderAndFang, effectiveWeapon, eligibleFeats, featSelectionPrerequisiteChecker, ownedWeapons, shieldAttachmentOptions, shieldRaised, weaponAttack } from './builder'
import { getSettings, updateSettings } from './settings'
import { homebrewCharacterOptions } from './supplemental'
import type { Character, ContentEntry, OwnedShield, OwnedWeapon } from './types'

const feat = homebrewCharacterOptions([]).find(entry => entry.name === 'Thunder and Fang')!
const earthbreaker: ContentEntry = {
  id: 'earthbreaker', name: 'Earthbreaker', kind: 'weapon', systems: ['pf2e'], source: 'official', level: 0,
  traits: ['Two-Hand d10'], description: '', data: { hands: 1, damage: '1d6 bludgeoning', weapon_type: 'Melee',
    weapon_category: 'Martial', weapon_group: 'Hammer' }, effects: [], updatedAt: 0,
}
const klar: ContentEntry = {
  id: 'klar', name: 'Klar', kind: 'shield', systems: ['pf2e'], source: 'official', level: 0, traits: [],
  description: '', data: { ac: 1 }, effects: [], updatedAt: 0,
}
const entries = [feat, earthbreaker, klar]
const hammer: OwnedWeapon = { id: 'hammer', name: 'Earthbreaker', potency: 0, striking: 0, runes: [] }
const shield: OwnedShield = { id: 'shield', name: 'Klar', equipped: true, raised: false, hardness: 3, hp: 10, damage: 0 }
const character: Character = {
  id: 'test', name: 'Test', systems: ['pf2e'], level: 9, ancestry: 'Human', ethnicity: 'Shoanti',
  abilities: { str: 14, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], weapons: [hammer], shield, equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

it('requires Shoanti ethnicity and Strength, and only appears in an appropriate ancestry slot', () => {
  const slot = { category: 'ancestry' as const, level: 9, key: 'ancestry:9:0' }
  expect(eligibleFeats(entries, character, slot)).toContain(feat)
  expect(featSelectionPrerequisiteChecker({ ...character, ethnicity: 'Kellid' }, entries, slot)(feat).missing).toContain('Shoanti ethnicity')
  expect(featSelectionPrerequisiteChecker({ ...character, abilities: { ...character.abilities, str: 12 } }, entries, slot)(feat).missing).toContain('Strength +2')
  expect(eligibleFeats(entries, { ...character, ancestry: 'Elf' }, slot)).not.toContain(feat)
  expect(eligibleFeats(entries, character, { ...slot, level: 5 })).not.toContain(feat)
})

it('raises a klar and grants its blade Agile only while wielding an earthbreaker one-handed', () => {
  const c: Character = { ...character, activeStance: 'Thunder and Fang', feats: [{ name: feat.name, sourceId: feat.id, type: 'Ancestry Feat', level: 9 }] }
  const blade = ownedWeapons(c, entries).find(weapon => weapon.name === 'Klar Blade')!
  expect(availableStances(c, entries)).toContain(feat)
  expect(feat.data.actions).toBe('Single Action')
  expect(canUseThunderAndFang(c)).toBe(true)
  expect(shieldRaised({ ...c, activeStance: undefined })).toBe(false)
  expect(shieldRaised({ ...c, activeStance: 'Other Stance' })).toBe(false)
  expect(shieldAttachmentOptions(shield)).toEqual([])
  expect(shieldRaised(c)).toBe(true)
  expect(weaponAttack(c, entries, blade).multipleAttackPenalties).toEqual([0, -4, -8])
  expect(weaponAttack(c, entries, blade).traits).toContain('Agile')
  expect(weaponAttack({ ...c, feats: [] }, entries, blade).traits).not.toContain('Agile')
  expect(weaponAttack({ ...c, feats: [] }, entries, blade).multipleAttackPenalties).toEqual([0, -5, -10])
  for (const other of [
    { ...c, weapons: [{ ...hammer, stowed: true }] },
    { ...c, weapons: [{ ...hammer, handsHeld: 2 as const }] },
    { ...c, shield: { ...shield, equipped: false } },
    { ...c, shield: { ...shield, damage: 5 } },
    { ...c, shield: { ...shield, name: 'Steel Shield' } },
    { ...c, feats: [] },
    { ...c, level: 8 },
  ]) expect(shieldRaised(other)).toBe(false)
  expect(weaponAttack({ ...c, weapons: [{ ...hammer, stowed: true }] }, entries, blade).multipleAttackPenalties).toEqual([0, -5, -10])
  const barbarian = { ...c, className: 'Barbarian', raging: false }
  expect(weaponAttack(barbarian, entries, blade).traits).toContain('Agile')
  const raging = { ...barbarian, raging: true }
  const ragingAttack = weaponAttack(raging, entries, blade)
  expect(shieldRaised(raging)).toBe(true)
  expect(ragingAttack.traits).not.toContain('Agile')
  expect(ragingAttack.multipleAttackPenalties).toEqual([0, -5, -10])
  expect(ragingAttack.rageDamage).toBe(2)
  expect(weaponAttack({ ...c, raging: true }, entries, blade).traits).toContain('Agile')
  const graceful = { ...c, feats: [...c.feats, { name: 'Agile Grace', type: 'Class Feat', level: 8 }] }
  expect(weaponAttack(graceful, entries, blade).multipleAttackPenalties).toEqual([0, -3, -6])
})

it.each(['Sanguine Klar', 'Sanguine Klar (Greater)'])('allows Thunder and Fang with %s and Faultline Hammer', name => {
  const c: Character = { ...character, activeStance: 'Thunder and Fang',
    feats: [{ name: feat.name, sourceId: feat.id, type: 'Ancestry Feat', level: 9 }],
    shield: { ...shield, name, hardness: 8, hp: 64 },
    weapons: [{ ...hammer, name: 'Faultline Hammer' }] }
  const blade = ownedWeapons(c, entries).find(weapon => weapon.name === 'Klar Blade')!
  expect(canUseThunderAndFang(c)).toBe(true)
  expect(shieldRaised(c)).toBe(true)
  expect(weaponAttack(c, entries, blade).traits).toContain('Agile')
  expect(canUseThunderAndFang({ ...c, weapons: [{ ...c.weapons![0], handsHeld: 2 }] })).toBe(false)
  expect(canUseThunderAndFang({ ...c, weapons: [{ ...c.weapons![0], stowed: true }] })).toBe(false)
  expect(canUseThunderAndFang({ ...c, shield: { ...c.shield!, damage: 1000 } })).toBe(false)
})

it('scales earthbreaker runes within capacity and becomes orichalcum at level 18', ({ onTestFinished }) => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ earthbreakerScaling: true })
  expect(effectiveWeapon({ ...character, level: 2 }, entries, hammer).runes).toEqual([])
  expect(effectiveWeapon({ ...character, level: 3 }, entries, hammer).runes).toEqual(['Crushing'])
  expect(effectiveWeapon({ ...character, level: 10 }, entries, hammer).runes).toEqual(['Crushing (Greater)', 'Grievous'])
  expect(effectiveWeapon({ ...character, level: 17 }, entries, hammer).runes).toEqual(['Crushing (Greater)', 'Grievous', 'Impactful (Greater)'])
  expect(effectiveWeapon({ ...character, level: 18 }, entries, hammer)).toMatchObject({
    material: 'Orichalcum', runes: ['Crushing (Greater)', 'Grievous', 'Impactful (Greater)', 'Shockwave'],
  })
  updateSettings({ earthbreakerScaling: false })
  expect(effectiveWeapon({ ...character, level: 20 }, entries, hammer).runes).toEqual([])
  expect(effectiveWeapon({ ...character, level: 20 }, entries, hammer).material).toBeUndefined()
})
