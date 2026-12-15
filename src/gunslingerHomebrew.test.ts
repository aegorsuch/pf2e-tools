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

  it('reserves way feats for grants while preserving saved selections', () => {
    const character = { ...base, level: 6, subclass: 'Way of the Ace' }
    const slot = { key: 'class:6:0', category: 'class' as const, level: 6 }
    for (const name of ['Paired Shots', 'Pavise Shot', 'Defiant Dive', "Shootist's Interception"]) {
      expect(eligibleFeats(entries, character, slot).some(feat => feat.name === name)).toBe(false)
      const saved = { ...character, subclass: 'Way of the Sniper',
        feats: [{ name, type: 'Class Feat', level: 6, slot: slot.key }] }
      expect(eligibleFeats(entries, saved, slot).some(feat => feat.name === name)).toBe(true)
    }
    const versatile = { ...character, subclass: 'Way of the Balestriere', level: 14, feats: [
      { name: 'Versatile Gunslinger', type: 'Class Feat', level: 14, takenLevel: 14, choice: 'Way of the Ace' },
    ] }
    expect(automaticFeatGrants(versatile, entries)).toContainEqual({ name: 'Defiant Dive', source: 'Way of the Ace', level: 14 })
  })

  it('offers Recall Ammunition as a sixth-level Spellshot archetype feat', () => {
    const recall = gunslingerHomebrewFeats.find(feat => feat.name === 'Recall Ammunition')!
    const dedication: ContentEntry = { id: 'spellshot', kind: 'feat', name: 'Spellshot Dedication', source: 'official',
      systems: ['pf2e'], level: 2, traits: ['Archetype', 'Dedication'], description: '',
      data: { archetype: 'Spellshot' }, effects: [], updatedAt: 1 }
    const character = { ...base, level: 6, subclass: 'Way of the Spellshot', feats: [
      { name: dedication.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
    ] }
    const catalog = [dedication, ...entries]
    expect(recall.level).toBe(6)
    expect(recall.data).toMatchObject({ archetype: 'Spellshot', prerequisite: 'Way of the Spellshot', actions: 'Reaction' })
    expect(eligibleFeats(catalog, character, { key: 'archetype:6:0', category: 'archetype', level: 6 })).toContain(recall)
    expect(eligibleFeats(catalog, character, { key: 'class:6:0', category: 'class', level: 6 })).not.toContain(recall)
    expect(featPrerequisiteChecker({ ...character, subclass: 'Way of the Ace' }, catalog)(recall).missing)
      .toContain('Way of the Spellshot')
  })

  it('offers Phase Bullet at level 14 under Spellshot dedication', () => {
    const feat = gunslingerHomebrewFeats.find(entry => entry.name === 'Phase Bullet')!
    const dedication: ContentEntry = { id: 'spellshot', kind: 'feat', name: 'Spellshot Dedication', source: 'official',
      systems: ['pf2e'], level: 2, traits: ['Archetype', 'Dedication'], description: '',
      data: { archetype: 'Spellshot' }, effects: [], updatedAt: 1 }
    const character = { ...base, level: 14, subclass: 'Way of the Spellshot', feats: [
      { name: dedication.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
    ] }
    const catalog = [dedication, ...entries]
    expect(feat.data).toMatchObject({ archetype: 'Spellshot', prerequisite: 'Way of the Spellshot', actions: 'Two Actions' })
    expect(eligibleFeats(catalog, character, { key: 'archetype:14:0', category: 'archetype', level: 14 })).toContain(feat)
    expect(eligibleFeats(catalog, character, { key: 'archetype:12:0', category: 'archetype', level: 12 })).not.toContain(feat)
    expect(eligibleFeats(catalog, character, { key: 'class:14:0', category: 'class', level: 14 })).not.toContain(feat)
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
    expect(gunslingerHomebrewFeats.find(feat => feat.name === 'Locate Weak Spot')?.description)
      .toContain("You look for a gap in your opponent's defenses before firing.")
    const dawn = gunslingerHomebrewFeats.find(feat => feat.name === 'Guns At Dawn')!
    const selected = { ...ace, feats: [{ name: dawn.name, sourceId: dawn.id, type: 'Class Feat', level: 1 }] }
    expect(initiativeBonus(selected, entries) - initiativeBonus(ace, entries)).toBe(2)
    expect(eligibleFeats(entries, ace, { key: 'class:6:0', category: 'class', level: 6 }).some(feat => feat.id === gunBoots.id)).toBe(true)
  })

  it('offers Hair Trigger at level 16 without prerequisites', () => {
    const feat = gunslingerHomebrewFeats.find(entry => entry.name === 'Hair Trigger')!
    const character = { ...base, level: 16 }
    expect(feat.data.prerequisite).toBeUndefined()
    expect(eligibleFeats(entries, character, { key: 'class:16:0', category: 'class', level: 16 })).toContain(feat)
    expect(eligibleFeats(entries, character, { key: 'class:14:0', category: 'class', level: 14 })).not.toContain(feat)
  })

  it('removes Magnificent Stranger from new choices without losing saved selections', () => {
    const feat = gunslingerHomebrewFeats.find(entry => entry.name === 'Magnificent Stranger')!
    const slot = { key: 'class:20:0', category: 'class' as const, level: 20 }
    const character = { ...base, level: 20 }
    expect(eligibleFeats(entries, character, slot, { includeUnmetPrerequisites: true })).not.toContain(feat)
    const saved = { ...character, feats: [{ name: feat.name, type: 'Class Feat', level: 20, slot: slot.key }] }
    expect(eligibleFeats(entries, saved, slot, { includeUnmetPrerequisites: true })).toContain(feat)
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
