import { describe, expect, it } from 'vitest'
import { armorRanks, automaticFeatGrants, eligibleFeats, featPrerequisiteChecker, initiativeBonus,
  savingThrowBreakdown, subclassOptions, subclassSkillGrants } from './builder'
import { gunslingerHomebrewFeats, gunslingerHomebrewWays } from './gunslingerHomebrew'
import { subclassFeatureRows } from './subclassFeatures'
import { homebrewCharacterOptions } from './supplemental'
import type { Character, ContentEntry } from './types'

const base: Character = {
  id: 'gunslinger', systems: ['pf2e'], name: 'Test', level: 1, className: 'Gunslinger',
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const entries = homebrewCharacterOptions([])

describe('Gunslinger homebrew', () => {
  it('installs selectable ways with their skills, features, and level-gated feats', () => {
    expect(subclassOptions(base, entries).map(entry => entry.name))
      .toEqual(expect.arrayContaining(['Way of the Ace', 'Way of the Balestriere']))
    for (const [subclass, skill, flourish, reaction] of [
      ['Way of the Ace', 'Performance', 'Paired Shots', 'Defiant Dive'],
      ['Way of the Balestriere', 'Medicine', 'Pavise Shot', "Shootist's Interception"],
    ]) {
      const character = { ...base, subclass }
      expect(subclassSkillGrants(character, entries)).toContain(skill)
      expect(subclassFeatureRows(gunslingerHomebrewWays.find(way => way.name === subclass)!).map(row => row.name))
        .toEqual(['Way Specialty', 'Way Trigger'])
      expect(automaticFeatGrants(character, entries)).toContainEqual({ name: flourish, source: subclass, level: 1 })
      expect(automaticFeatGrants(character, entries).some(grant => grant.name === reaction)).toBe(false)
      expect(automaticFeatGrants({ ...character, level: 6 }, entries))
        .toContainEqual({ name: reaction, source: subclass, level: 6 })
    }
    const additional = { ...base, subclass: 'Way of the Ace', level: 14, feats: [
      { name: 'Versatile Gunslinger', type: 'Class Feat', level: 14, takenLevel: 14, choice: 'Way of the Balestriere' },
    ] }
    expect(automaticFeatGrants(additional, entries)).toContainEqual({ name: 'Pavise Shot', source: 'Way of the Balestriere', level: 14 })
    expect(automaticFeatGrants(additional, entries)).toContainEqual({ name: "Shootist's Interception", source: 'Way of the Balestriere', level: 14 })
    expect(automaticFeatGrants({ ...additional, level: 13 }, entries).some(grant => grant.name === 'Pavise Shot')).toBe(false)
  })

  it('scales Balestriere armor from class proficiency and keeps covered saves conditional', () => {
    const klass: ContentEntry = { id: 'gunslinger-class', kind: 'class', name: 'Gunslinger', source: 'official',
      systems: ['pf2e'], level: 1, traits: [], description: '', data: { defense_proficiency: 'Trained in medium armor' }, effects: [], updatedAt: 1 }
    const expertise: ContentEntry = { ...klass, id: 'expertise', kind: 'classFeature', name: 'Medium Armor Expertise', level: 7,
      data: { class: 'Gunslinger' }, description: 'Your proficiency ranks for medium armor increase to expert.' }
    const character: Character = { ...base, subclass: 'Way of the Balestriere', level: 7, shield: {
      id: 'shield', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, equipped: true, raised: true,
    } }
    const catalog = [klass, expertise, ...entries]
    expect(armorRanks({ ...character, level: 1 }, catalog).Heavy).toBe(1)
    expect(armorRanks(character, catalog).Heavy).toBe(2)
    expect(automaticFeatGrants(character, catalog)).toContainEqual({ name: 'Shield Block', source: character.subclass, level: 1 })
    const covered = savingThrowBreakdown(character, catalog, 'Reflex')
    const lowered = savingThrowBreakdown({ ...character, shield: { ...character.shield!, raised: false } }, catalog, 'Reflex')
    expect(covered.total).toBe(lowered.total)
    expect(covered.notes?.join(' ')).toContain('against effects passing through your shield')
    expect(lowered.notes?.join(' ') ?? '').not.toContain('Way of the Balestriere')
  })

  it('registers feat metadata, enforces way prerequisites, and grants initiative', () => {
    const gunBoots = gunslingerHomebrewFeats.find(feat => feat.name === 'Gun Boots')!
    const ace = { ...base, level: 6, subclass: 'Way of the Ace' }
    expect(featPrerequisiteChecker(ace, entries, 6)(gunBoots).missing).toEqual([])
    expect(featPrerequisiteChecker({ ...ace, subclass: 'Way of the Balestriere' }, entries, 6)(gunBoots).missing).not.toEqual([])
    expect(gunslingerHomebrewFeats.find(feat => feat.name === 'Rain Lead')?.data.actions).toBe('Two Actions or Three Actions')
    expect(gunslingerHomebrewFeats.find(feat => feat.name === 'Bullet Time')?.data.actions).toBe('Free Action')
    expect(gunslingerHomebrewFeats.find(feat => feat.name === 'Plant Shield')?.description).toContain("Requirements You're holding a shield.")
    const dawn = gunslingerHomebrewFeats.find(feat => feat.name === 'Guns At Dawn')!
    const selected = { ...ace, feats: [{ name: dawn.name, sourceId: dawn.id, type: 'Class Feat', level: 1 }] }
    expect(initiativeBonus(selected, entries) - initiativeBonus(ace, entries)).toBe(2)
    expect(eligibleFeats(entries, ace, { key: 'class:6:0', category: 'class', level: 6 }).some(feat => feat.id === gunBoots.id)).toBe(true)
  })

  it('removes Practiced Reloads from new archetype choices without hiding a saved selection', () => {
    const dedication: ContentEntry = { id: 'dedication', kind: 'feat', name: 'Gunslinger Dedication', source: 'official',
      systems: ['pf2e'], level: 2, traits: ['Archetype', 'Dedication', 'Multiclass'], description: '',
      data: { archetype: 'Gunslinger' }, effects: [], updatedAt: 1 }
    const practiced: ContentEntry = { ...dedication, id: 'practiced', name: 'Practiced Reloads', level: 4,
      traits: ['Archetype'], data: { archetype: 'Gunslinger', prerequisite: 'Gunslinger Dedication' } }
    const character = { ...base, className: 'Fighter', level: 6, feats: [
      { name: dedication.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
    ] }
    const slot = { key: 'archetype:4:0', category: 'archetype' as const, level: 4 }
    const catalog = [dedication, practiced, ...entries]
    expect(eligibleFeats(catalog, character, slot).some(feat => feat.name === practiced.name)).toBe(false)
    const saved = { ...character, feats: [...character.feats,
      { name: practiced.name, type: 'Archetype Feat', level: 4, slot: slot.key, sourceId: practiced.id }] }
    expect(eligibleFeats(catalog, saved, slot).some(feat => feat.id === practiced.id)).toBe(true)
    expect(eligibleFeats(catalog, character, slot).some(feat => feat.name === "Slinger's Readiness" && feat.source === 'homebrew')).toBe(true)
  })
})
