import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { additionalSkillCount, ancestryFeatTraits, automaticFeatGrants, championDevotionOptions, classExtraSlots, dailyLongevityRanks, eligibleFeats, featChoiceOptions, featLores, featPrerequisiteChecker, featSelectionLevel, featSelectionPrerequisiteChecker, featTakenLevel, focusSpells, maxHp, movementSpeeds, orphanedArchetypeFeats, plannedSlots, ranksAt, resistances, senses, syncClassArchetypeDedication, syncOrderExplorerFeats } from './builder'
import { createFeatPrerequisiteChecker, featPrerequisiteSources, featPrerequisiteSuggestions, ignoresFeatPrerequisites, type PrerequisiteFacts } from './featPrerequisites'
import { mapAonHit, mapAonHits } from './aon'
import snapshot from '../public/data/aon-pf2e.json?raw'
import starfinderSnapshot from '../public/data/aon-sf2e.json?raw'
import { getSettings, updateSettings } from './settings'
import * as featChoices from './featChoices'
import * as featSpells from './featSpells'
import type { Character, ContentEntry } from './types'
import { homebrewCharacterOptions } from './supplemental'
import { normalizeConditionalSkillChoices, skillRankBudget } from './builder'
import { featSectionGrants } from './FeatSlots'

const entry = (kind: ContentEntry['kind'], name: string, data: ContentEntry['data'] = {}, level = 1, traits: string[] = []): ContentEntry =>
  ({ id: `${kind}:${name}`, systems: ['pf2e'], kind, source: 'official', name, data, level, traits, description: '', effects: [], updatedAt: 1 })
const base: Character = {
  id: 'c', systems: ['pf2e'], name: 'Prerequisite test', level: 20, className: 'Barbarian', subclass: 'Fury',
  abilities: { str: 14, dex: 12, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const selected = (name: string, level = 1) => ({ name, type: 'Class Feat', level: 1, slot: `class:${level}:0` })
const target = (prerequisite: string) => entry('feat', 'Target', { prerequisite }, 1, ['Barbarian'])
const check = (prerequisite: string, c = base, entries: ContentEntry[] = [], level = c.level) =>
  featPrerequisiteChecker(c, entries, level)(target(prerequisite))

it('uses Additional Companion for the published pack feats', () => {
  const previous = getSettings().packFeatsAdditionalCompanion
  onTestFinished(() => updateSettings({ packFeatsAdditionalCompanion: previous }))
  updateSettings({ packFeatsAdditionalCompanion: true })
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['Beastmaster Dedication', 'Additional Companion', 'Lead the Pack', 'Pack Takedown']
    .includes(String(hit._source?.name))), 'pf2e')
  const c: Character = { ...base, level: 20, rankOverrides: { Nature: 1 }, feats: [
    { name: 'Beastmaster Dedication', type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
    { name: 'Additional Companion', type: 'Archetype Feat', level: 4, slot: 'archetype:4:0' },
  ] }
  for (const name of ['Lead the Pack', 'Pack Takedown']) {
    const feat = entries.find(candidate => candidate.name === name)!
    const slot = { key: `archetype:${feat.level}:0`, category: 'archetype' as const, level: feat.level }
    expect(featSelectionPrerequisiteChecker(c, entries, slot)(feat)).toEqual({ missing: [], manual: [] })
    expect(featSelectionPrerequisiteChecker({ ...c, feats: c.feats.slice(0, 1) }, entries, slot)(feat).missing)
      .toContain('Additional Companion')
  }
})

it('offers Vicious Snares as a level 14 Snarecrafter feat with its prerequisites', () => {
  const feat = homebrewCharacterOptions([]).find(option => option.id === 'homebrew:vicious-snares')!
  expect(feat).toMatchObject({ name: 'Vicious Snares', level: 14, data: { archetype: 'Snarecrafter',
    prerequisite: 'Snare Crafting; expert in Crafting' } })
  const c: Character = { ...base, level: 14, rankOverrides: { Crafting: 2 },
    feats: [{ name: 'Snare Crafting', type: 'Skill Feat', level: 1 }] }
  const entries = [feat, entry('feat', 'Snare Crafting', {}, 1, ['Skill'])]
  expect(featPrerequisiteChecker(c, entries)(feat)).toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...c, feats: [] }, entries)(feat).missing).toContain('Snare Crafting')
  expect(featPrerequisiteChecker({ ...c, rankOverrides: { Crafting: 1 } }, entries)(feat).missing).toContain('expert in Crafting')
})

it('offers Snare Hopping as a level 4 Ranger feat that grants the spell', () => {
  const feat = homebrewCharacterOptions([]).find(option => option.id === 'homebrew:snare-hopping')!
  expect(feat).toMatchObject({ name: 'Snare Hopping', level: 4, traits: ['Ranger'],
    data: { class: 'Ranger', grants_focus_spells: 'Snare Hopping' } })
  const c: Character = { ...base, className: 'Ranger', level: 4, feats: [
    { name: feat.name, type: 'Class Feat', level: 4, sourceId: feat.id }] }
  expect(featPrerequisiteChecker(c, [feat])(feat)).toEqual({ missing: [], manual: [] })
  expect(focusSpells(c, [feat]).spells.map(spell => spell.name)).toContain('Snare Hopping')
})

it('recognizes School of Swords membership from an existing Swordmaster Dedication', () => {
  const membership = 'member of the Pathfinder Society affiliated with the School of Swords'
  const dedication = entry('feat', 'Swordmaster Dedication', {
    prerequisite: `Strength 14, Dexterity 14, or Constitution 14; ${membership}`,
  }, 2, ['Archetype', 'Dedication'])
  const followup = entry('feat', 'Harrying Strike', { prerequisite: 'Swordmaster Dedication' }, 4, ['Archetype'])
  const c: Character = { ...base, level: 4, feats: [{ name: dedication.name, type: 'Archetype Feat', level: 2 }] }
  expect(featPrerequisiteChecker(c, [dedication, followup])(followup)).toEqual({ missing: [], manual: [] })
  expect(check(membership, { ...c, feats: [] }).manual).toContain(membership)
  expect(check(membership, { ...c, feats: [{ ...c.feats[0], level: 6 }] }).manual).toContain(membership)
  expect(featPrerequisiteChecker({ ...c, abilities: { ...c.abilities, str: 10 } }, [dedication, followup])(followup).missing.length).toBeGreaterThan(0)
})

it('clears the membership prerequisite throughout the official Swordmaster feat chain', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => hit._source?.name === 'Swordmaster Dedication'
    || /\bSwordmaster Dedication\b/i.test(String(hit._source?.prerequisite ?? ''))), 'pf2e')
  const followups = entries.filter(entry => entry.name !== 'Swordmaster Dedication')
  expect(followups.length).toBeGreaterThan(10)
  const c: Character = { ...base, feats: [{ name: 'Swordmaster Dedication', type: 'Archetype Feat', level: 2 }] }
  const checkFeat = featPrerequisiteChecker(c, entries)
  for (const feat of followups) {
    const result = checkFeat(feat)
    expect(result.manual.join(' '), feat.name).not.toContain('School of Swords')
  }
})

it('checks Recollect Studies dedication and expert Recall Knowledge skills', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => hit._source?.name === 'Swordmaster Dedication'
    || hit._source?.name === 'Recollect Studies'), 'pf2e')
  const feat = entries.find(item => item.name === 'Recollect Studies')!
  const c: Character = { ...base, level: 12, abilities: { ...base.abilities, str: 14 },
    feats: [{ name: 'Swordmaster Dedication', type: 'Archetype Feat', level: 2 }],
    rankOverrides: { Arcana: 2 } }
  const result = (character: Character) => featPrerequisiteChecker(character, entries)(feat)
  expect(result(c)).toEqual({ missing: [], manual: [] })
  expect(result({ ...c, rankOverrides: { Arcana: 1, Athletics: 3 } }).missing).toContain('expert in a skill used to Recall Knowledge')
  expect(result({ ...c, rankOverrides: {}, lores: [{ name: 'Dragon Lore', rank: 2 }] })).toEqual({ missing: [], manual: [] })
  expect(result({ ...c, feats: [] }).missing).toContain('Swordmaster Dedication')
})

it('allows Chirurgeon Crafting rank for Medicine prerequisites without changing Medicine proficiency', () => {
  const c: Character = { ...base, className: 'Alchemist', level: 12, subclass: 'Bomber',
    rankOverrides: { Crafting: 2, Medicine: 0 },
    feats: [{ name: 'Versatile Researcher', type: 'Class Feat', level: 12, choice: 'Chirurgeon' }] }
  expect(check('expert in Medicine', c).missing).toEqual([])
  expect(ranksAt(c, []).Medicine ?? 0).toBe(0)
  expect(check('expert in Medicine', { ...c, level: 11 }).missing).toContain('expert in Medicine')
  expect(check('expert in Medicine', { ...c, feats: [] }).missing).toContain('expert in Medicine')
  expect(check('expert in Medicine', { ...c, subclass: 'Chirurgeon', feats: [] }).missing).toEqual([])
})

it('treats every Alchemist as having Advanced Alchemy', () => {
  const entries = [entry('feat', 'Advanced Alchemy', {}, 4, ['Archetype'])]
  expect(check('Advanced Alchemy', { ...base, className: 'Alchemist', subclass: undefined }, entries).missing).toEqual([])
  expect(check('Advanced Alchemy', base, entries).missing).toContain('Advanced Alchemy')
})

it('defines the Grafted archetype with chained Grafter feats', () => {
  const feats = homebrewCharacterOptions([]).filter(feat => feat.data.archetype === 'Grafted')
  expect(feats.map(feat => [feat.name, feat.level, feat.data.prerequisite ?? ''])).toEqual([
    ['Grafted Dedication', 2, ''], ['Greater Grafted Body', 4, 'Grafted Dedication'],
    ['Major Grafted Body', 12, 'Greater Grafted Body'], ['True Grafted Body', 20, 'Major Grafted Body'],
    ['Finely Grown', 6, 'Grafted Dedication'], ['Graft Surgeon', 4, 'Grafted Dedication'],
    ['Reduce Reuse Recycle (Grafted)', 8, 'Grafted Dedication; Master in Survival'],
    ['Graft Surge', 10, 'Grafted Dedication'], ['Grafted Harmony', 12, 'Grafted Dedication']])
  expect(feats[0].traits).toContain('Dedication')
  expect(feats.slice(1).every(feat => feat.traits.includes('Archetype') && !feat.traits.includes('Alchemist'))).toBe(true)
  const c: Character = { ...base, level: 12, feats: [selected('Grafted Dedication', 2)] }
  const checker = featPrerequisiteChecker(c, feats)
  expect(checker(feats[1]).missing).not.toContain('Grafted Dedication')
  expect(checker(feats[2]).missing).toContain('Greater Grafted Body')
  expect(checker(feats[8]).missing).not.toContain('Grafted Dedication')
  expect(featPrerequisiteChecker({ ...c, feats: [] }, feats)(feats[8]).missing).toContain('Grafted Dedication')
})

it('defines Tattooed dedication and body feats for both Tattooed archetypes', () => {
  const feats = homebrewCharacterOptions([]).filter(feat => feat.name === 'Tattooed Body'
    || feat.data.archetype === 'Tattooed' || feat.data.archetype === 'Tattooed, Tattooed Historian')
  expect(feats.map(feat => [feat.name, feat.level, feat.data.prerequisite ?? ''])).toEqual([
    ['Tattooed Body', 1, ''], ['Tattooed Dedication', 2, ''],
    ['Greater Tattooed Body', 4, 'Tattooed Body'], ['Major Tattooed Body', 12, 'Greater Tattooed Body'],
    ['True Tattooed Body', 20, 'Major Tattooed Body'], ['Finely Inked', 6, ''], ['Tattooed Harmony', 12, ''],
  ])
  expect(feats[0].traits).toEqual(['General'])
  expect(feats[1].traits).toContain('Dedication')
  expect(feats.every(feat => feat.systems.includes('pf2e'))).toBe(true)

  const dedication = entry('feat', 'Tattooed Historian Dedication', { archetype: 'Tattooed Historian' }, 2, ['Archetype', 'Dedication'])
  const body = feats.find(feat => feat.name === 'Tattooed Body')!
  const greater = feats.find(feat => feat.name === 'Greater Tattooed Body')!
  expect(eligibleFeats(feats, base, { category: 'general', level: 1, key: 'general:1:0' })
    .map(feat => feat.name)).toContain('Tattooed Body')
  const c: Character = { ...base, level: 4, feats: [
    { name: dedication.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
  ] }
  const archetypeSlot = { category: 'archetype' as const, level: 4, key: 'archetype:4:0' }
  const available = eligibleFeats([...feats, dedication], c, archetypeSlot)
  expect(available.map(feat => feat.name)).toContain('Tattooed Body')
  expect(automaticFeatGrants({ ...base, level: 2, feats: [
    { name: 'Tattooed Dedication', type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
  ] }, feats).map(grant => grant.name)).toContain('Tattooed Body')

  const withBody: Character = { ...c, feats: [...c.feats,
    { name: body.name, type: 'General Feat', level: 3, slot: 'general:3:0', sourceId: body.id }] }
  expect(eligibleFeats([...feats, dedication], withBody, archetypeSlot).map(feat => feat.name)).toContain(greater.name)
  expect(featPrerequisiteChecker(withBody, feats)(greater).missing).toEqual([])
  expect(featPrerequisiteChecker(c, feats)(greater).missing).toContain('Tattooed Body')
})

it('orders eligible feats by level and their displayed names', () => {
  const entries = [
    entry('feat', 'Anchoring Arrow', {}, 2, ['Barbarian']),
    entry('feat', 'Anchoring Rope', {}, 2, ['Barbarian']),
    entry('feat', 'Zebra', {}, 1, ['Barbarian']),
    entry('feat', 'Aardvark', {}, 4, ['Barbarian']),
  ]
  const slot = { category: 'class' as const, level: 4, key: 'class:4:0' }
  expect(eligibleFeats(entries, base, slot, { includeUnmetPrerequisites: true }).map(feat => feat.name))
    .toEqual(['Zebra', 'Anchoring Rope', 'Anchoring Arrow', 'Aardvark'])
})

it.each([false, true])('allows three Major Lessons at minimum levels 10, 14, and 18 (repeatable metadata: %s)', repeatable => {
  const lesson = entry('feat', 'Major Lesson', { repeatable }, 10, ['Witch'])
  const c: Character = { ...base, className: 'Witch', feats: [] }
  const slot = (level: number) => ({ key: `class:${level}:0`, category: 'class' as const, level })
  const first = { ...selected(lesson.name, 10), choice: 'Curse of Death' }
  const second = { ...selected(lesson.name, 14), choice: 'Return the Favor' }
  const third = { ...selected(lesson.name, 18), choice: 'Glacial Heart' }
  const once = { ...c, feats: [first] }
  const twice = { ...c, feats: [first, second] }
  const thrice = { ...c, feats: [first, second, third] }
  expect(eligibleFeats([lesson], c, slot(8))).not.toContain(lesson)
  expect(eligibleFeats([lesson], c, slot(10))).toContain(lesson)
  expect(eligibleFeats([lesson], once, slot(12))).not.toContain(lesson)
  expect(eligibleFeats([lesson], once, slot(14))).toContain(lesson)
  expect(eligibleFeats([lesson], twice, slot(16))).not.toContain(lesson)
  expect(eligibleFeats([lesson], twice, slot(18))).toContain(lesson)
  expect(eligibleFeats([lesson], thrice, slot(20))).not.toContain(lesson)
  expect(featSelectionLevel(lesson, c, [lesson], 'class', slot(10))).toBe(10)
  expect(featSelectionLevel(lesson, once, [lesson], 'class', slot(14))).toBe(14)
  expect(featSelectionLevel(lesson, twice, [lesson], 'class', slot(18))).toBe(18)
  for (const level of [10, 14, 18]) {
    expect(eligibleFeats([lesson], thrice, slot(level))).toContain(lesson)
    expect(featSelectionLevel(lesson, thrice, [lesson], 'class', slot(level))).toBe(level)
  }
  expect(eligibleFeats([lesson], { ...c, feats: [second, third] }, slot(10))).toContain(lesson)
  expect(featSelectionPrerequisiteChecker(once, [lesson], slot(12))(lesson).missing).toContain('Level 14')
  expect(featSelectionPrerequisiteChecker(twice, [lesson], slot(16))(lesson).missing).toContain('Level 18')
  expect(featSelectionPrerequisiteChecker(thrice, [lesson], slot(20))(lesson).missing)
    .toContain('Major Lesson can only be selected three times')
  const duplicate = { ...twice, feats: [first, { ...second, choice: first.choice }] }
  expect(featSelectionPrerequisiteChecker(duplicate, [lesson], slot(14))(lesson).missing).toContain('a different lesson')
})

it('restricts Clan Pistol feat selection to actual Dwarves, including bonus slots', () => {
  const clanPistol = entry('feat', 'Clan Pistol', {}, 1, ['Dwarf', 'Human', 'General'])
  const entries = [clanPistol]
  const dwarf = { ...base, ancestry: 'Dwarf' }
  const human = { ...base, ancestry: 'Human', feats: [
    { name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: 'Dwarf' },
  ] }
  for (const slot of [
    { category: 'ancestry' as const, level: 1, key: 'ancestry:1:0' },
    { category: 'general' as const, level: 3, key: 'general:3:0' },
    { category: 'bonus' as const, level: 1, key: 'bonus:1:0' },
  ]) {
    expect(eligibleFeats(entries, dwarf, slot, { includeUnmetPrerequisites: true })).toContain(clanPistol)
    expect(eligibleFeats(entries, human, slot, { includeUnmetPrerequisites: true })).not.toContain(clanPistol)
  }
})

it('offers Cave Skitter only with Cave Climber and at the correct ancestry feat level', () => {
  const feat = homebrewCharacterOptions([]).find(item => item.name === 'Cave Skitter')!
  const cave = entry('feat', 'Cave Climber', {}, 9, ['Goblin'])
  const entries = [feat, cave]
  const goblin = { ...base, level: 17, ancestry: 'Goblin',
    feats: [{ name: 'Cave Climber', type: 'Ancestry Feat', level: 9 }] }
  const slot = { category: 'ancestry' as const, level: 17, key: 'ancestry:17:0' }
  expect(feat).toMatchObject({ source: 'homebrew', level: 17, traits: ['Goblin'], data: { prerequisite: 'Cave Climber' } })
  expect(featPrerequisiteChecker({ ...goblin, feats: [] }, entries)(feat).missing).toContain('Cave Climber')
  expect(featPrerequisiteChecker(goblin, entries)(feat)).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats(entries, goblin, slot)).toContain(feat)
  expect(eligibleFeats(entries, { ...goblin, feats: [] }, slot)).not.toContain(feat)
  expect(eligibleFeats(entries, { ...goblin, ancestry: 'Elf' }, slot)).not.toContain(feat)
  expect(eligibleFeats(entries, goblin, { ...slot, level: 13, key: 'ancestry:13:0' })).not.toContain(feat)
  const planning = { ...goblin, level: 1, feats: [{ ...goblin.feats[0], slot: 'ancestry:9:0' }] }
  expect(eligibleFeats(entries, planning, slot)).toContain(feat)
  expect(eligibleFeats(entries, { ...planning, feats: [] }, slot)).not.toContain(feat)
})

it('checks Elemental Fist against the selected Inner Upheaval spell', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entries = mapAonHits(hits.filter(hit => ['Elemental Fist', 'Qi Spells', 'Inner Upheaval', 'Qi Rush']
    .includes(String(hit._source?.name))), 'pf2e')
  const elemental = entries.find(item => item.name === 'Elemental Fist')!
  const monk: Character = { ...base, className: 'Monk', level: 2,
    feats: [{ ...selected('Qi Spells'), choice: 'Inner Upheaval' }] }
  expect(featPrerequisiteChecker(monk, entries)(elemental)).toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...monk, feats: [{ ...monk.feats[0], choice: 'Qi Rush' }] }, entries)(elemental).missing)
    .toHaveLength(1)
  expect(featPrerequisiteChecker({ ...monk, feats: [{ ...monk.feats[0], slot: 'class:4:0' }] }, entries)(elemental).missing)
    .toHaveLength(1)
})

it('checks Dragon Prince against each Dragon Spit variant and its prerequisite', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const data = mapAonHits(hits.filter(hit => ['Dragon Spit', 'Dragon Prince'].includes(String(hit._source?.name))), 'pf2e')
  const prince = data.find(feat => feat.name === 'Dragon Prince')!
  const c: Character = { ...base, level: 9, ancestry: 'Human', ethnicity: 'Tian-Dan' }
  for (const energy of ['Acid', 'Electricity', 'Fire', 'Cold']) {
    const feat = { name: `Dragon Spit (${energy})`, type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0' }
    expect(featPrerequisiteChecker({ ...c, feats: [feat] }, data)(prince)).toEqual({ missing: [], manual: [] })
    expect(featPrerequisiteChecker({ ...c, ethnicity: 'Other', feats: [feat] }, data)(prince).missing)
      .toContain('Tian-Dan ethnicity')
    expect(featPrerequisiteChecker({ ...c, feats: [{ ...feat, slot: 'ancestry:13:0' }] }, data)(prince).missing)
      .toContain('Dragon Spit')
  }
  expect(featPrerequisiteChecker(c, data)(prince).missing).toContain('Dragon Spit')
})

it('treats the legacy Ki Spells prerequisite as Qi Spells', () => {
  const qi = entry('feat', 'Qi Spells')
  const c = { ...base, feats: [selected('Qi Spells')] }
  expect(check('ki spells', c, [qi])).toEqual({ missing: [], manual: [] })
  expect(check('ki spells', base, [qi]).missing).toEqual(['ki spells'])
})

it('uses the official Impressive Healing Mines prerequisite without rechecking Healing Mines', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(starfinderSnapshot)
  const entries = hits.filter(hit => ['Healing Mines', 'Impressive Healing Mines'].includes(String(hit._source?.name)))
    .map(hit => mapAonHit(hit, 'sf2e')).filter((item): item is ContentEntry => !!item)
  const impressive = entries.find(item => item.name === 'Impressive Healing Mines')!
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic', subclass: 'Turret', level: 12,
    feats: [
      { name: 'Healing Mines', type: 'Class Feat', level: 2, slot: 'class:4:0' },
      { name: 'Exocortex Experimenter', type: 'Class Feat', level: 6, slot: 'class:6:0', choice: 'Mine' },
    ] }
  const slot = { category: 'class' as const, level: 12, key: 'class:12:0' }
  expect(impressive.data.prerequisite).toBe('Healing Mines')
  expect(featSelectionPrerequisiteChecker(c, entries, slot)(impressive)).toEqual({ missing: [], manual: [] })
  expect(featSelectionPrerequisiteChecker({ ...c, feats: c.feats.slice(1) }, entries, slot)(impressive).missing)
    .toEqual(['Healing Mines'])
})

it('automatically checks Hardware Expansion for the Technomancer Overclock class feature', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(starfinderSnapshot)
  const entries = hits.filter(hit => hit._source?.name === 'Hardware Expansion'
    || hit._source?.category === 'class-feature' && hit._source.class === 'Technomancer')
    .map(hit => mapAonHit(hit, 'sf2e')).filter((item): item is ContentEntry => !!item)
  const hardwareExpansion = entries.find(item => item.name === 'Hardware Expansion')!
  const technomancer: Character = { ...base, systems: ['sf2e'], className: 'Technomancer', level: 12 }

  expect(hardwareExpansion.data.prerequisite).toBe('Overclock gear')
  expect(featPrerequisiteChecker(technomancer, entries)(hardwareExpansion)).toEqual({ missing: [], manual: [] })
})

it('checks Discordant Voice against Courageous Anthem, including the Bard class grant', () => {
  const voice = entry('feat', 'Discordant Voice', { prerequisite: '_Courageous Anthem_' }, 18, ['Bard'])
  const bard = { ...base, className: 'Bard', level: 18 }
  expect(featPrerequisiteChecker(bard, [voice])(voice)).toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...bard, className: 'Fighter' }, [voice])(voice).missing).toEqual(['_Courageous Anthem_'])
  const learned: Character = { ...bard, className: 'Fighter', spells: [{ name: 'Courageous Anthem', rank: 1, cantrip: true }] }
  expect(featPrerequisiteChecker(learned, [voice])(voice)).toEqual({ missing: [], manual: [] })
})

it('checks Chorus Companion for a Zoophonia muse and an effectively mature animal companion', () => {
  const chorus = entry('feat', 'Chorus Companion', {
    prerequisite: 'Zoophonia muse; mature animal companion',
  }, 12, ['Bard'])
  const zoophonia = entry('subclass', 'Zoophonia', { class: 'Bard' })
  const mature = entry('feat', 'Mature Animal Companion (Druid)')
  const beastmasterMature = entry('feat', 'Mature Beastmaster Companion')
  const trainedMature = entry('feat', 'Mature Trained Companion')
  const advanced = entry('feat', 'Incredible Companion (Druid)')
  const construct = entry('companion', 'Construct Companion', {}, 1, ['Construct', 'Minion'])
  const horse = entry('companion', 'Horse', {}, 1, ['Animal', 'Minion'])
  const data = [chorus, zoophonia, mature, beastmasterMature, trainedMature, advanced, construct, horse]
  const bard: Character = { ...base, level: 12, className: 'Bard', subclass: 'Zoophonia',
    companions: [{ id: 'horse', type: 'Horse', name: '' }], feats: [selected(mature.name, 4)] }
  const checkChorus = (c: Character, level = 12) => featPrerequisiteChecker(c, data, level)(chorus)

  expect(checkChorus(bard)).toEqual({ missing: [], manual: [] })
  expect(checkChorus({ ...bard, subclass: 'Maestro' }).missing).toContain('Zoophonia muse')
  expect(checkChorus({ ...bard, feats: [] }).missing).toContain('mature animal companion')
  expect(checkChorus({ ...bard, feats: [selected(mature.name, 14)] }).missing).toContain('mature animal companion')
  expect(checkChorus({ ...bard, companions: undefined }).missing).toContain('mature animal companion')
  expect(checkChorus({ ...bard, companions: [{ id: 'construct', type: construct.name, name: '' }] })
    .missing).toContain('mature animal companion')
  expect(checkChorus({ ...bard, feats: [selected(beastmasterMature.name, 4)] }).missing).toEqual([])
  expect(checkChorus({ ...bard, feats: [selected(trainedMature.name, 4)] }).missing).toEqual([])
  expect(checkChorus({ ...bard, feats: [selected(advanced.name, 8)] }).missing).toEqual([])
  expect(checkChorus({ ...bard, className: 'Druid' }).missing).toContain('Zoophonia muse')

  const additionalMuse = { ...bard, subclass: 'Maestro',
    feats: [selected(mature.name, 4), { ...selected('Multifarious Muse', 2), choice: 'Zoophonia' }] }
  expect(checkChorus(additionalMuse)).toEqual({ missing: [], manual: [] })
  expect(checkChorus({ ...additionalMuse, feats: [selected(mature.name, 4),
    { ...selected('Multifarious Muse', 14), choice: 'Zoophonia' }] }).missing).toContain('Zoophonia muse')
})

it('checks Small or smaller prerequisites from the character size', () => {
  const ancestry = entry('ancestry', 'Test Ancestry', { size: 'Small' })
  const c = { ...base, ancestry: ancestry.name }
  const test = (size: string) => check('Small size or smaller', c, [{ ...ancestry, data: { size } }])
  expect(test('Small')).toEqual({ missing: [], manual: [] })
  expect(test('Tiny')).toEqual({ missing: [], manual: [] })
  expect(test('Medium').missing).toEqual(['Small size or smaller'])
  expect(test('Small or Medium').manual).toEqual(['Small size or smaller'])
  expect(check('Small size or smaller', c, []).manual).toEqual(['Small size or smaller'])
  const heritage = entry('heritage', 'Large Heritage', { size: 'Large' })
  expect(check('Small size or smaller', { ...c, heritage: heritage.name }, [ancestry, heritage]).missing)
    .toEqual(['Small size or smaller'])
})

it('checks Space Pirate prerequisites and grants Piloting based on prior training', () => {
  const feat: ContentEntry = { ...entry('feat', 'Space Pirate Dedication', { prerequisite: 'trained in Intimidation' }, 2,
    ['Archetype', 'Dedication']), systems: ['sf2e'] }
  const c: Character = { ...base, systems: ['sf2e'], level: 2, className: undefined,
    feats: [{ name: feat.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }] }
  expect(featPrerequisiteChecker(c, [feat], 2)(feat).missing).toContain('trained in Intimidation')
  expect(featPrerequisiteChecker({ ...c, skillPicks: ['Intimidation'] }, [feat], 2)(feat).missing).toEqual([])
  expect(ranksAt(c, [feat]).Piloting).toBe(1)
  expect(ranksAt({ ...c, skillPicks: ['Piloting'] }, [feat]).Piloting).toBe(2)
  expect(ranksAt({ ...c, skillPicks: ['Intimidation'] }, [feat]).Intimidation).toBe(2)
  expect(ranksAt({ ...c, level: 3, skillIncreases: { 3: 'Piloting' } }, [feat]).Piloting).toBe(2)
  expect(ranksAt({ ...c, skillPicks: ['Piloting'], level: 7, skillIncreases: { 7: 'Piloting' } }, [feat]).Piloting).toBe(3)
  expect(ranksAt({ ...c, level: 1 }, [feat]).Piloting ?? 0).toBe(0)
  expect(ranksAt({ ...c, systems: ['pf2e'] }, [feat]).Piloting ?? 0).toBe(0)
})

it('accepts Strength 16 for Staff Acrobat and honors its no-prerequisite house rule', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  const dedication = entry('feat', 'Staff Acrobat Dedication',
    { prerequisite: 'Dexterity 16; trained in Acrobatics; trained in Athletics' }, 2, ['Archetype', 'Dedication'])
  const entries = [dedication]
  updateSettings({ staffAcrobatNoPrerequisites: false })
  const strong = { ...base, level: 2, abilities: { ...base.abilities, str: 16, dex: 12 },
    rankOverrides: { Acrobatics: 1, Athletics: 1 } }
  expect(featPrerequisiteChecker(strong, entries, 2)(dedication)).toEqual({ missing: [], manual: [] })
  const notStrongEnough = { ...strong, abilities: { ...strong.abilities, str: 14 } }
  expect(featPrerequisiteChecker(notStrongEnough, entries, 2)(dedication).missing)
    .toContain('Dexterity 16 or Strength 16')
  updateSettings({ staffAcrobatNoPrerequisites: true })
  expect(featPrerequisiteChecker(notStrongEnough, entries, 2)(dedication)).toEqual({ missing: [], manual: [] })
})

it('ignores Whirlwind Stance prerequisites under its house rule', () => {
  const previous = getSettings().whirlwindStanceNoPrerequisites
  onTestFinished(() => updateSettings({ whirlwindStanceNoPrerequisites: previous }))
  const stance = entry('feat', 'Whirlwind Stance', { prerequisite: 'trained in Acrobatics' }, 10, ['Archetype', 'Stance'])
  updateSettings({ whirlwindStanceNoPrerequisites: true })
  expect(ignoresFeatPrerequisites(stance)).toBe(true)
  expect(featPrerequisiteChecker(base, [stance], 20)(stance)).toEqual({ missing: [], manual: [] })
  updateSettings({ whirlwindStanceNoPrerequisites: false })
  expect(ignoresFeatPrerequisites(stance)).toBe(false)
  expect(featPrerequisiteChecker(base, [stance], 20)(stance).missing).toContain('trained in Acrobatics')
})

it('checks Recall Knowledge master prerequisites for Pathfinder Agent feats', () => {
  const previous = getSettings().pathfinderAgent
  updateSettings({ pathfinderAgent: true })
  onTestFinished(() => updateSettings({ pathfinderAgent: previous }))
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const feats = ['feat-1127', 'feat-2227'].map(id => mapAonHit(hits.find(hit => hit._id === id)!, 'pf2e')!)
  const dedication = entry('feat', 'Pathfinder Agent Dedication', { archetype: 'Pathfinder Agent' }, 2, ['Archetype', 'Dedication'])
  const entries = [dedication, ...feats]
  const slot = { key: 'skill:8:0', category: 'skill' as const, level: 8 }
  const c: Character = { ...base, className: 'Fighter', level: 8, rankOverrides: { Athletics: 3, Arcana: 2 } }
  for (const feat of feats) {
    expect(featSelectionPrerequisiteChecker(c, entries, slot)(feat).missing).toHaveLength(1)
    expect(featSelectionPrerequisiteChecker({ ...c, rankOverrides: { Nature: 3 } }, entries, slot)(feat))
      .toEqual({ missing: [], manual: [] })
    expect(featSelectionPrerequisiteChecker({ ...c, lores: [{ name: 'Dragon Lore', rank: 3 }] }, entries, slot)(feat))
      .toEqual({ missing: [], manual: [] })
  }
})

it('requires matching expert Recall Knowledge skills and Assurance for Automatic Knowledge variants', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const knowledge = mapAonHit(hits.find(hit => hit._id === 'feat-5122')!, 'pf2e')!
  const assurance = entry('feat', 'Assurance', { repeatable: true }, 1, ['General', 'Skill'])
  const entries = [knowledge, assurance]
  const slot = { key: 'skill:4:0', category: 'skill' as const, level: 4 }
  const c: Character = { ...base, level: 4, rankOverrides: { Arcana: 2, Nature: 2, Athletics: 2, Religion: 1 },
    lores: [{ name: 'Sailing Lore', rank: 2 }],
    feats: ['Arcana', 'Athletics', 'Religion', 'Sailing Lore'].map((choice, index) =>
      ({ name: 'Assurance', choice, type: 'Skill Feat', level: 1, slot: `skill:1:${index}` })) }
  expect(featChoiceOptions(knowledge.name, c, entries, slot.key)).toEqual(['Arcana', 'Sailing Lore'])
  expect(featSelectionPrerequisiteChecker(c, entries, slot)(knowledge)).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats(entries, c, slot)).toContain(knowledge)
  const wrongSkill = { ...c, feats: c.feats.filter(feat => feat.choice !== 'Arcana' && feat.choice !== 'Sailing Lore') }
  expect(featChoiceOptions(knowledge.name, wrongSkill, entries, slot.key)).toEqual([])
  expect(featSelectionPrerequisiteChecker(wrongSkill, entries, slot)(knowledge).missing).toHaveLength(1)
  expect(eligibleFeats(entries, wrongSkill, slot)).not.toContain(knowledge)
  const selectedKnowledge = { ...c, feats: [...c.feats,
    { name: knowledge.name, choice: 'Arcana', type: 'Skill Feat', level: 2, slot: slot.key }] }
  expect(featChoiceOptions(knowledge.name, selectedKnowledge, entries, slot.key, c.feats.length)).toEqual(['Arcana', 'Sailing Lore'])
  expect(featChoiceOptions(knowledge.name, selectedKnowledge, entries, 'skill:6:0')).toEqual(['Sailing Lore'])
  const laterAssurance = { ...c, feats: c.feats.map(feat => feat.choice === 'Arcana' ? { ...feat, slot: 'skill:6:0' } : feat) }
  expect(featChoiceOptions(knowledge.name, laterAssurance, entries, slot.key)).toEqual(['Arcana', 'Sailing Lore'])
  expect(featPrerequisiteChecker(laterAssurance, entries, 4)(knowledge)).toEqual({ missing: [], manual: [] })
  const planned = { ...laterAssurance, feats: laterAssurance.feats.filter(feat => feat.choice !== 'Sailing Lore') }
  expect(featPrerequisiteChecker(planned, entries, 4)(knowledge).missing).toHaveLength(1)
  expect(featSelectionPrerequisiteChecker(planned, entries, slot)(knowledge)).toEqual({ missing: [], manual: [] })
  const gnome = { ...c, ancestry: 'Gnome', lores: [{ name: 'Sailing Lore', rank: 2 }],
    feats: [{ name: 'Gnome Obsession', choice: 'Sailing Lore', type: 'Ancestry Feat', level: 1 }] }
  expect(featChoiceOptions(knowledge.name, gnome, entries, slot.key)).toEqual(['Sailing Lore'])
})

it('keeps feat eligibility specific to the current class and adopted ancestry after warming the trait index', () => {
  const entries: ContentEntry[] = [
    entry('feat', 'Fighter Choice', {}, 1, ['Fighter']),
    entry('feat', 'Ranger Choice', {}, 1, ['Ranger']),
    entry('feat', 'Human Choice', {}, 1, ['Human']),
    entry('feat', 'Elf Choice', {}, 1, ['Elf']),
    { ...entry('feat', 'Deleted Choice', {}, 1, ['Fighter']), deleted: true },
  ]
  const character: Character = { ...base, className: 'Fighter', ancestry: 'Human', level: 1 }
  const classSlot = { key: 'class:1:0', category: 'class' as const, level: 1 }
  const ancestrySlot = { key: 'ancestry:1:0', category: 'ancestry' as const, level: 1 }
  const names = (c: Character, slot: typeof classSlot | typeof ancestrySlot) =>
    eligibleFeats(entries, c, slot, { includeUnmetPrerequisites: true }).map(feat => feat.name)
  expect(names(character, classSlot)).toEqual(['Fighter Choice'])
  expect(names({ ...character, className: 'Ranger' }, classSlot)).toEqual(['Ranger Choice'])
  expect(names(character, ancestrySlot)).toEqual(['Human Choice'])
  const adopted = { ...character, feats: [{ name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: 'Elf' }] }
  expect(names(adopted, ancestrySlot)).toEqual(['Human Choice', 'Elf Choice'])
  expect(names(character, ancestrySlot)).toEqual(['Human Choice'])
})

it('checks lineage availability against the current system when a trait index is reused', () => {
  const entries: ContentEntry[] = [
    entry('feat', 'Human Lineage', {}, 1, ['Human', 'Lineage']),
    { ...entry('feat', 'Other Lineage', {}, 1, ['Human', 'Lineage']), systems: ['sf2e'] },
  ]
  const character: Character = { ...base, ancestry: 'Human', level: 1,
    feats: [{ name: 'Other Lineage', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:1' }] }
  const slot = { key: 'ancestry:1:0', category: 'ancestry' as const, level: 1 }
  const names = (c: Character) => eligibleFeats(entries, c, slot, { includeUnmetPrerequisites: true }).map(feat => feat.name)
  expect(names(character)).toContain('Human Lineage')
  expect(names({ ...character, systems: ['sf2e'] })).not.toContain('Human Lineage')
  expect(names(character)).toContain('Human Lineage')
})

it('checks Warrior of Legend feat chains and the Clear the Way house rule', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const names = ['Warrior Of Legend Dedication', 'Mauler Dedication', 'Clear the Way', 'Heroic Defiance',
    "Hero-God's Bond", "Martyr's Parry", 'Spear of Doom', "Razor's Edge", 'Piercing Doom',
    'Know thy Doom', 'Only My Doom May Claim Me']
  const entries = names.map(name => mapAonHit(hits.find(hit => hit._source?.name === name)!, 'pf2e')!)
  const byName = (name: string) => entries.find(entry => entry.name === name)!
  const initial: Character = { ...base, level: 20, className: 'Fighter', subclass: 'Warrior of Legend', feats: [] }
  const c = { ...initial, ...syncClassArchetypeDedication(initial, entries) }
  const selectedAt = (name: string, level: number) => ({ name, type: 'Class Feat', level, slot: `class:${level}:0` })
  const slot = (level: number) => ({ key: `class:${level}:0`, category: 'class' as const, level })
  const clear = byName('Clear the Way')
  const previous = getSettings().warriorLegendClearTheWay
  try {
    updateSettings({ warriorLegendClearTheWay: true })
    for (const name of ['Heroic Defiance', "Hero-God's Bond", 'Spear of Doom', 'Piercing Doom',
      'Know thy Doom', 'Only My Doom May Claim Me']) {
      expect(featPrerequisiteChecker(c, entries)(byName(name)), name).toEqual({ missing: [], manual: [] })
      expect(featPrerequisiteChecker({ ...c, feats: [] }, entries)(byName(name)).missing, name)
        .toContain('Warrior Of Legend Dedication')
    }
    const chained = { ...c, feats: [...c.feats, selectedAt("Hero-God's Bond", 6), selectedAt('Spear of Doom', 10)] }
    for (const name of ["Martyr's Parry", "Razor's Edge"]) {
      expect(featPrerequisiteChecker(chained, entries)(byName(name)), name).toEqual({ missing: [], manual: [] })
      expect(featPrerequisiteChecker(c, entries)(byName(name)).missing.length, name).toBeGreaterThan(0)
    }
    expect(featSelectionPrerequisiteChecker(c, entries, slot(6))(clear)).toEqual({ missing: [], manual: [] })
    expect(eligibleFeats(entries, c, slot(6))).toContain(clear)
    expect(eligibleFeats(entries, c, slot(4))).not.toContain(clear)
    expect(eligibleFeats(entries, { ...c, feats: [] }, slot(6))).not.toContain(clear)
    expect(featPrerequisiteChecker({ ...c, subclass: undefined }, entries)(clear).missing).toContain('Mauler Dedication')
    updateSettings({ warriorLegendClearTheWay: false })
    expect(featSelectionPrerequisiteChecker(c, entries, slot(6))(clear).missing).toContain('Mauler Dedication')
    expect(eligibleFeats(entries, c, slot(6))).not.toContain(clear)
    const mauler = { ...initial, subclass: undefined, feats: [selectedAt('Mauler Dedication', 2)] }
    expect(featPrerequisiteChecker(mauler, entries)(clear)).toEqual({ missing: [], manual: [] })
  } finally { updateSettings({ warriorLegendClearTheWay: previous }) }
})

it('checks Divine Strike against its prerequisite feat and deity favored weapon rank', () => {
  const strike = homebrewCharacterOptions([]).find(feat => feat.name === 'Divine Strike')!
  const deity = entry('deity', 'Patron', { favored_weapon: 'staff' })
  const staff = entry('weapon', 'Staff', { weapon_category: 'Simple', damage: '1d4 bludgeoning' })
  const cleric = entry('class', 'Cleric', { attack_proficiency: 'Expert in simple weapons' })
  const c: Character = { ...base, className: 'Cleric', level: 10, deity: 'Patron', feats: [selected('Channel Smite', 4)] }
  const entries = [strike, deity, staff, cleric]
  const result = (character: Character, content = entries) => featPrerequisiteChecker(character, content)(strike)
  expect(result(c)).toEqual({ missing: [], manual: [] })
  expect(result({ ...c, feats: [selected('Sacred Strike', 4)] })).toEqual({ missing: [], manual: [] })
  expect(result({ ...c, feats: [] }).missing).toContain('Channel Smite or Sacred Strike')
  expect(result({ ...c, deity: undefined }).missing).toContain("expert with your deity's favored weapon")
  expect(result(c, [strike, deity, staff, { ...cleric, data: { attack_proficiency: 'Trained in simple weapons' } }]).missing)
    .toContain("expert with your deity's favored weapon")
  expect(result(c, [strike, deity, cleric]).manual).toContain("expert with your deity's favored weapon")
  expect(result(c, [strike, staff, cleric]).manual).toContain("expert with your deity's favored weapon")
})

it('offers Avenger Dervish Dance and Favored Weapon Symbol as level 4 archetype feats, not Rogue class feats', () => {
  const options = homebrewCharacterOptions([])
  for (const name of ['Dervish Dance (Avenger)', 'Favored Weapon Symbol (Avenger)']) {
    const feat = options.find(item => item.name === name)!
    expect(feat).toMatchObject({ level: 4 })
    expect(feat.data.class).toBeUndefined()
    expect(feat.data.archetype).toBe('Avenger')
  }
})

it('offers Dervish Dance to qualified clerics and Sarenrae Avengers', () => {
  const feat = homebrewCharacterOptions([]).find(item => item.name === 'Dervish Dance')!
  const avengerFeat = homebrewCharacterOptions([]).find(item => item.name === 'Dervish Dance (Avenger)')!
  const scimitar = entry('weapon', 'Scimitar', { weapon_category: 'Martial', weapon_type: 'Melee', damage: '1d6 slashing', hands: 1 })
  const deity = entry('deity', 'Sarenrae', { favored_weapon: 'scimitar' })
  const cleric = entry('class', 'Cleric', { attack_proficiency: 'Trained in martial weapons' })
  const rogue = entry('class', 'Rogue', { attack_proficiency: 'Trained in martial weapons' })
  const dedication = entry('feat', 'Avenger Dedication', { archetype: 'Avenger' }, 2, ['Archetype', 'Dedication'])
  const entries = [feat, avengerFeat, scimitar, deity, cleric, rogue, dedication]
  const c: Character = { ...base, level: 1, className: 'Cleric', deity: 'Sarenrae',
    abilities: { ...base.abilities, dex: 14 }, rankOverrides: { Performance: 1 } }
  const slot = { category: 'class' as const, key: 'class:1:0', level: 1 }
  const result = (character: Character, catalog = entries) => featPrerequisiteChecker(character, catalog)(feat)
  expect(result(c)).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats(entries, c, slot)).toContain(feat)
  const avenger = { ...c, level: 4, className: 'Rogue', subclass: 'Avenger' }
  const avengerResult = (character: Character) => featPrerequisiteChecker(character, entries)(avengerFeat)
  expect(avengerResult(avenger)).toEqual({ missing: [], manual: [] })
  expect(avengerFeat).toMatchObject({ level: 4, data: { archetype: 'Avenger' } })
  expect(eligibleFeats(entries, avenger, slot)).not.toContain(feat)
  expect(eligibleFeats(entries, { ...avenger, feats: [{ name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0' }] },
    { category: 'archetype', key: 'archetype:4:0', level: 4 })).toContain(avengerFeat)
  expect(eligibleFeats(entries, { ...avenger, feats: [{ name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0' }] },
    { category: 'archetype', key: 'archetype:2:0', level: 2 })).not.toContain(avengerFeat)
  const withDedication = { ...avenger, level: 6, feats: [{ name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0' }] }
  const laterSlot = { category: 'archetype' as const, key: 'archetype:6:0', level: 6 }
  expect(eligibleFeats(entries, withDedication, laterSlot)).toContain(avengerFeat)
  const previouslySelected = { ...withDedication, feats: [...withDedication.feats,
    { name: feat.name, type: 'Class Feat', level: 1, slot: 'class:1:0' }] }
  expect(eligibleFeats(entries, previouslySelected, { category: 'archetype', key: 'archetype:4:0', level: 4 })).not.toContain(avengerFeat)
  const savedLater = { ...withDedication, feats: [...withDedication.feats,
    { name: avengerFeat.name, type: 'Archetype Feat', level: 6, slot: laterSlot.key }] }
  expect(eligibleFeats(entries, savedLater, laterSlot)).toContain(avengerFeat)
  expect(eligibleFeats(entries, savedLater, laterSlot, { includeUnmetPrerequisites: true })).toContain(avengerFeat)
  expect(eligibleFeats(entries, withDedication, { category: 'class', key: 'class:6:0', level: 6 },
    { includeUnmetPrerequisites: true })).toContain(avengerFeat)
  expect(avengerResult({ ...avenger, subclass: 'Thief' }).missing).toContain('Avenger racket')
  expect(result({ ...c, deity: 'Desna' }).missing).toContain('worshipper of Sarenrae')
  expect(result({ ...c, abilities: { ...c.abilities, dex: 12 } }).missing).toContain('Dexterity 14')
  expect(result({ ...c, rankOverrides: { Performance: 0 } }).missing).toContain('trained in Performance')
  expect(result(c, [feat, scimitar, deity, { ...cleric, data: { attack_proficiency: 'Trained in simple weapons' } }]).missing)
    .not.toContain('trained in scimitars')
  expect(result(c, [feat, scimitar, { ...deity, data: { favored_weapon: 'staff' } },
    { ...cleric, data: { attack_proficiency: 'Trained in simple weapons' } }]).missing)
    .toContain('trained in scimitars')
})

it('does not qualify an Investigator for Blind-Fight until Perception becomes master at level 9', () => {
  const blindFight = entry('feat', 'Blind-Fight', { prerequisite: 'master in Perception' }, 8, ['Investigator'])
  const investigator = entry('class', 'Investigator', { perception_proficiency: 'Expert' })
  const expertise = { ...entry('classFeature', 'Investigator Expertise', { class: 'Investigator' }, 9),
    description: 'Your proficiency rank for Perception increases to master.' }
  const c: Character = { ...base, className: 'Investigator', level: 8 }
  expect(featPrerequisiteChecker(c, [blindFight, investigator, expertise], 8)(blindFight).missing)
    .toContain('master in Perception')
  expect(featPrerequisiteChecker({ ...c, level: 10 }, [blindFight, investigator, expertise], 10)(blindFight))
    .toEqual({ missing: [], manual: [] })
})

it('checks Guiding Heal against known deity font options without guessing a mixed font choice', () => {
  const feat = homebrewCharacterOptions([]).find(item => item.name === 'Guiding Heal')!
  const deity = entry('deity', 'Patron', { divine_font: 'Heal' })
  const c: Character = { ...base, className: 'Cleric', level: 2, deity: 'Patron' }
  const result = (font: string) => featPrerequisiteChecker(c, [feat, { ...deity, data: { divine_font: font } }])(feat)
  expect(result('Heal')).toEqual({ missing: [], manual: [] })
  expect(result('Harm').missing).toEqual(['healing font'])
  expect(result('Heal, Harm').manual).toEqual(['healing font'])
  expect(featPrerequisiteChecker({ ...c, deity: undefined }, [feat])(feat).manual).toEqual(['healing font'])
})

it('checks official Cleric prerequisites against actual deity, sanctification, and font', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const names = ['False Faith', 'Healing Hands', 'Harming Hands', 'Divine Castigation', 'Versatile Font',
    'Sacred Ground', 'Sanctify Armament', 'Eternal Blessing', 'Eternal Bane', 'Warpriest’s Armor', 'Castigating Weapon']
  const feats = names.flatMap(name => {
    const hit = hits.find(item => item._source?.name === name)
    const feat = hit && mapAonHit(hit, 'pf2e')
    return feat ? [feat] : []
  })
  const find = (name: string) => feats.find(feat => feat.name === name)!
  const patron = entry('deity', 'Patron', { divine_font: 'Heal, Harm', sanctification: 'holy, unholy' })
  const cleric: Character = { ...base, className: 'Cleric', deity: 'Patron', divineFont: 'Heal', sanctification: 'Holy' }
  const result = (name: string, c: Character = cleric, deity: ContentEntry = patron) =>
    featPrerequisiteChecker(c, [...feats, deity])(find(name))
  expect(result('Healing Hands')).toEqual({ missing: [], manual: [] })
  expect(result('Harming Hands').missing).toEqual(['harmful font'])
  expect(result('Harming Hands', { ...cleric, divineFont: 'Harm' })).toEqual({ missing: [], manual: [] })
  expect(result('Healing Hands', { ...cleric, divineFont: undefined }).manual).toEqual(['healing font'])
  expect(result('Versatile Font', { ...cleric, divineFont: undefined })).toEqual({ missing: [], manual: [] })
  expect(result('Versatile Font', cleric, { ...patron, data: { divine_font: 'Heal' } }).missing)
    .toContain('deity that allows clerics to have both fonts')
  expect(result('Sacred Ground')).toEqual({ missing: [], manual: [] })
  expect(result('Divine Castigation')).toEqual({ missing: [], manual: [] })
  expect(result('Castigating Weapon', { ...cleric, feats: [], weapons: [
    { id: 'holy-weapon', name: 'Holy weapon', potency: 0, striking: 0, runes: ['Holy'] },
  ] }).missing).toEqual(['Divine Castigation'])
  expect(result('Castigating Weapon', { ...cleric, feats: [selected('Divine Castigation')] }))
    .toEqual({ missing: [], manual: [] })
  expect(result('Sanctify Armament', { ...cleric, sanctification: undefined }).missing).toEqual(['holy or unholy trait'])
  expect(result('Eternal Blessing')).toEqual({ missing: [], manual: [] })
  expect(result('Eternal Bane').missing).toEqual(['unholy'])
  expect(result('False Faith').missing).toEqual(['worshipper of Droskar'])
  expect(result('False Faith', { ...cleric, deity: 'Droskar' })).toEqual({ missing: [], manual: [] })
  const multiclass = { ...cleric, className: 'Rogue', feats: [selected('Cleric Dedication', 2)] }
  expect(result('Healing Hands', multiclass).missing).toEqual(['healing font'])
  expect(result('Versatile Font', multiclass).missing).toContain('harmful font or healing font')
  expect(result('Divine Castigation', multiclass)).toEqual({ missing: [], manual: [] })
  expect(classExtraSlots(cleric, [patron]).find(slot => slot.source === 'Divine Font')?.allowedSpells).toEqual(['Heal'])
  expect(classExtraSlots({ ...cleric, feats: [selected('Versatile Font', 2)] }, [patron])
    .find(slot => slot.source === 'Divine Font')?.allowedSpells).toEqual(['Heal', 'Harm'])
})

it('shows level 4 Cleric feats at archetype level 8 and permits planned Divine Breadth', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const names = ['Cleric Dedication', 'Basic Cleric Spellcasting', 'Divine Breadth', 'Cantrip Expansion', 'Directed Channel']
  const catalog = hits.filter(hit => names.includes(String(hit._source?.name)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((item): item is ContentEntry => !!item)
  const find = (name: string) => catalog.find(feat => feat.name === name)!
  const c: Character = { ...base, className: 'Rogue', subclass: 'Avenger', abilities: { ...base.abilities, wis: 18 },
    feats: [
      { name: 'Basic Cleric Spellcasting', type: 'Archetype Feat', level: 4, slot: 'archetype:4:0' },
      { name: 'Cantrip Expansion', type: 'Archetype Feat', level: 2, slot: 'archetype:4:1' },
      { name: 'Cleric Dedication', type: 'Archetype Feat', level: 2, takenLevel: 10, slot: 'archetype:1:eldritch-trickster:class:10:0' },
    ] }
  const slot = { category: 'archetype' as const, key: 'archetype:8:0', level: 8 }
  expect(featSelectionLevel(find('Directed Channel'), c, catalog, 'archetype', slot)).toBe(8)
  expect(eligibleFeats(catalog, c, slot)).toContain(find('Directed Channel'))
  expect(featSelectionPrerequisiteChecker(c, catalog, slot)(find('Divine Breadth'))).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats(catalog, c, slot)).toContain(find('Divine Breadth'))
})

it('offers actual Domain Initiate through Cleric Dedication, including another domain', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const catalog = hits.filter(hit => ['Domain Initiate', 'Cleric Dedication', 'Sarenrae'].includes(String(hit._source?.name)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((item): item is ContentEntry => !!item)
  const domain = catalog.find(item => item.name === 'Domain Initiate')!
  const c: Character = { ...base, className: 'Rogue', subclass: 'Avenger', deity: 'Sarenrae',
    abilities: { ...base.abilities, wis: 18 }, feats: [
    { name: 'Cleric Dedication', type: 'Archetype Feat', level: 2, takenLevel: 10, slot: 'archetype:1:eldritch-trickster:class:10:0' },
  ] }
  const slot = { category: 'archetype' as const, key: 'archetype:4:0', level: 4 }
  expect(featSelectionPrerequisiteChecker(c, catalog, slot)(domain)).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats(catalog, c, slot)).toContain(domain)
  const prior = { ...c, feats: [...c.feats, { name: domain.name, type: 'Archetype Feat', level: 1, slot: slot.key, choice: 'Fire' }] }
  expect(orphanedArchetypeFeats(prior, catalog)).not.toContainEqual(prior.feats[1])
  const later = { ...slot, key: 'archetype:6:0', level: 6 }
  expect(eligibleFeats(catalog, prior, later)).toContain(domain)
  expect(featChoiceOptions(domain.name, prior, catalog, later.key)).toContain('Healing')
  expect(featChoiceOptions(domain.name, prior, catalog, later.key)).not.toContain('Fire')
})

it.each([['Second Sting', 14], ['Improved Twin Riposte (Fighter)', 16]])(
  'offers the official %s at Avenger level %i', (name, level) => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const catalog = hits.filter(hit => [name, 'Avenger Dedication', 'Twin Riposte'].includes(String(hit._source?.name)))
    .map(hit => mapAonHit(hit, 'pf2e')).filter((item): item is ContentEntry => !!item)
  const feat = catalog.find(item => item.name === name)!
  const dedication = catalog.find(item => item.name === 'Avenger Dedication')!
  const c: Character = { ...base, className: 'Rogue', subclass: 'Avenger', feats: [
    { name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0' },
    ...(name === 'Second Sting' ? [] : [{ name: 'Twin Riposte', type: 'Class Feat', level: 10, slot: 'class:12:0' }]),
  ] }
  const slot = { category: 'class' as const, key: `class:${level}:0`, level }
  expect(String(feat.data.archetype_levels)).toContain(`Avenger:${level}`)
  expect(featSelectionLevel(feat, c, catalog, 'class', slot)).toBe(level)
  expect(eligibleFeats(catalog, c, slot)).toContain(feat)
  expect(eligibleFeats(catalog, c, { ...slot, key: `class:${level - 2}:0`, level: level - 2 })).not.toContain(feat)
  expect(featSelectionLevel(feat, c, catalog, 'archetype', { key: `archetype:${level}:0`, level })).toBe(level)
})

it('checks undead creation and legacy class prerequisites separately for Reanimator feats', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const names = ['Undying Conviction', "Necromancer's Visage", 'Sepulchral Sublimation']
  const feats = names.map(name => mapAonHit(hits.find(hit => hit._source?.name === name)!, 'pf2e')!)
  const deity = entry('deity', 'Patron', { divine_font: 'Harm' })
  const entries = [...feats, deity]
  const wizard: Character = { ...base, className: 'Wizard', subclass: 'Necromancy', rituals: ['Create Undead'] }
  for (const feat of feats) {
    const result = (c: Character, content = entries, level = c.level) => featPrerequisiteChecker(c, content, level)(feat)
    expect(result(wizard), feat.name).toEqual({ missing: [], manual: [] })
    expect(result({ ...wizard, className: 'Oracle', subclass: 'Bones' })).toEqual({ missing: [], manual: [] })
    expect(result({ ...wizard, className: 'Cleric', deity: 'Patron' })).toEqual({ missing: [], manual: [] })
    expect(result({ ...wizard, className: 'Cleric', deity: 'Patron' },
      [...feats, { ...deity, data: { divine_font: 'Heal, Harm' } }]).manual).toHaveLength(1)
    expect(result({ ...wizard, className: 'Cleric', deity: 'Patron' },
      [...feats, { ...deity, data: { divine_font: 'Heal' } }]).missing).toHaveLength(1)
    expect(result({ ...wizard, className: 'Necromancer', subclass: undefined }).missing).toHaveLength(1)
    expect(result({ ...wizard, rituals: [] }).manual).toContain(
      feat.name === 'Undying Conviction' ? 'able to create or control undead' : 'ability to create or control undead')
    const creator = { ...wizard, rituals: [], feats: [selected('Undead Creator', 8)] }
    expect(result(creator)).toEqual({ missing: [], manual: [] })
    expect(result(creator, entries, 4).manual).toHaveLength(1)
    expect(result({ ...wizard, rituals: [], spells: [{ name: 'Summon Undead', rank: 1, cantrip: false }] }))
      .toEqual({ missing: [], manual: [] })
  }
})

it('grants focus spells from actual legacy and remastered Wizard school records', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const school = (name: string) => mapAonHit(hits.find(hit =>
    hit._source?.category === 'arcane-school' && hit._source.name === name)!, 'pf2e')!
  const legacy = school('Necromancy')
  const remaster = school('School of Ars Grammatica')
  const wizard: Character = { ...base, className: 'Wizard', subclass: legacy.name, level: 1, feats: [] }
  expect(focusSpells(wizard, [legacy]).spells[0]?.name.toLowerCase()).toBe('call of the grave')
  expect(focusSpells({ ...wizard, subclass: remaster.name }, [remaster]).spells[0]?.name.toLowerCase())
    .toBe('protective wards')
})

it.each([
  ["Drifter's Juke", 'Drifter', 6],
  ['Phalanx Breaker', 'Vanguard', 6],
  ["Pistolero's Challenge", 'Pistolero', 6],
  ["Sniper's Aim", 'Sniper', 6],
  ['Triggerbrand Salvo', 'Triggerbrand', 6],
  ['Spellshot Dedication', 'Spellshot', 2],
  ['Disruptive Blur', 'Drifter', 14],
  ['Blast Tackle', 'Vanguard', 14],
  ['Headshot', 'Sniper', 14],
  ['Triggerbrand Blitz', 'Triggerbrand', 14],
] as const)('checks %s against its Gunslinger way', (name, way, level) => {
  const prerequisite = `way of the ${way.toLowerCase()}`
  const wayEntry = entry('subclass', `Way of the ${way}`, { class: 'Gunslinger' })
  const feat = entry('feat', name, { prerequisite }, level, ['Gunslinger'])
  const c: Character = { ...base, className: 'Gunslinger', subclass: wayEntry.name, level }
  const checkFeat = (character: Character, entries = [wayEntry, feat]) => featPrerequisiteChecker(character, entries)(feat)
  expect(checkFeat(c)).toEqual({ missing: [], manual: [] })
  expect(checkFeat({ ...c, subclass: 'Way of the Other' }).missing).toEqual([prerequisite])
  expect(checkFeat({ ...c, subclass: undefined }).missing).toEqual([prerequisite])
  expect(checkFeat({ ...c, className: 'Fighter' }).missing).toEqual([prerequisite])
  expect(checkFeat(c, [feat])).toEqual({ missing: [], manual: [] })
  const slot = { key: `class:${level}:0`, category: 'class' as const, level }
  expect(eligibleFeats([wayEntry, feat], c, slot)).toContain(feat)
  expect(eligibleFeats([wayEntry, feat], { ...c, subclass: 'Way of the Other' }, slot)).not.toContain(feat)
})

it('reserves the second-level class feat for Spellshot Dedication and restores displaced choices', () => {
  const dedication = entry('feat', 'Spellshot Dedication', {
    archetype: 'Spellshot', prerequisite: 'way of the spellshot',
  }, 2, ['Archetype', 'Dedication'])
  const displaced = { name: 'Other Feat', type: 'Class Feat', level: 2, slot: 'class:2:0' }
  const c: Character = { ...base, className: 'Gunslinger', subclass: 'Way of the Spellshot', level: 2, feats: [displaced] }
  const synced = { ...c, ...syncClassArchetypeDedication(c, [dedication]) }
  expect(synced.feats).toContainEqual(expect.objectContaining({ name: dedication.name, slot: 'class:2:0' }))
  expect(plannedSlots(synced, [dedication]).find(slot => slot.key === 'class:2:0')?.grantedFeat).toBe(dedication.name)
  expect(synced.classArchetypeDisplacedFeats?.[0].feat).toEqual(displaced)
  const switched = { ...synced, subclass: 'Way of the Vanguard' }
  expect({ ...switched, ...syncClassArchetypeDedication(switched, [dedication]) }.feats).toContainEqual(displaced)
  expect(syncClassArchetypeDedication({ ...c, level: 1, feats: [] }, [dedication])).toBeUndefined()
})

it('filters archetype feats by owned dedication while keeping missing-requirement details', () => {
  const spellshot = entry('feat', 'Spellshot Dedication', { archetype: 'Spellshot' }, 2, ['Archetype', 'Dedication'])
  const otherDedication = entry('feat', 'Other Dedication', { archetype: 'Other' }, 2, ['Archetype', 'Dedication'])
  const wizard = entry('feat', 'Wizard Option', { archetype: 'Wizard' }, 4, ['Archetype'])
  const shared = entry('feat', 'Shared Option', { archetype: 'Other, Spellshot' }, 4, [])
  const other = entry('feat', 'Other Option', { archetype: 'Other' }, 4, ['Archetype'])
  const generic = entry('feat', 'Generic Option', {}, 4, ['Archetype'])
  const catalog = [spellshot, otherDedication, wizard, shared, other, generic]
  const c: Character = { ...base, className: 'Gunslinger', feats: [
    { name: spellshot.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
  ] }
  const slot = { key: 'archetype:4:0', category: 'archetype' as const, level: 4 }
  const choices = eligibleFeats(catalog, c, slot, { includeUnmetPrerequisites: true })
  expect(choices).toEqual(expect.arrayContaining([otherDedication, wizard, shared, generic]))
  expect(choices).not.toContain(other)
  expect(featSelectionPrerequisiteChecker(c, catalog, slot)(other).missing).toContain('Other Dedication')
  const withoutDedication = eligibleFeats(catalog, { ...c, feats: [] }, slot, { includeUnmetPrerequisites: true })
  expect(withoutDedication).toContain(generic)
  expect(withoutDedication).not.toContain(wizard)
  expect(withoutDedication).not.toContain(shared)
})

it('allows Steel Skin through Stalwart Defender at level 6 while retaining Survival training', () => {
  const defender = entry('feat', 'Stalwart Defender Dedication', { archetype: 'Stalwart Defender' }, 2, ['Archetype', 'Dedication'])
  const sentinel = entry('feat', 'Sentinel Dedication', { archetype: 'Sentinel' }, 2, ['Archetype', 'Dedication'])
  const skin = entry('feat', 'Steel Skin', {
    archetype: 'Sentinel, Stalwart Defender', archetype_levels: 'Stalwart Defender:6',
    prerequisite: 'Sentinel Dedication; trained in Survival',
  }, 4, ['Archetype', 'Skill'])
  const entries = [defender, sentinel, skin]
  const c: Character = { ...base, level: 6, className: 'Fighter', rankOverrides: { Survival: 1 },
    feats: [{ name: defender.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }] }
  for (const category of ['archetype', 'skill'] as const) {
    const slot = (level: number) => ({ key: `${category}:${level}:0`, category, level })
    expect(eligibleFeats(entries, c, slot(4))).not.toContain(skin)
    expect(eligibleFeats(entries, c, slot(6))).toContain(skin)
    expect(eligibleFeats(entries, { ...c, rankOverrides: { Survival: 0 } }, slot(6))).not.toContain(skin)
    expect(eligibleFeats(entries, { ...c, feats: [] }, slot(6))).not.toContain(skin)
    const sentinelCharacter = { ...c, feats: [{ ...c.feats[0], name: sentinel.name }] }
    expect(eligibleFeats(entries, sentinelCharacter, slot(4))).toContain(skin)
  }
  const other = entry('feat', 'Other Sentinel Feat', { archetype: 'Sentinel', prerequisite: 'Sentinel Dedication' }, 4, ['Archetype'])
  expect(featPrerequisiteChecker(c, [...entries, other])(other).missing).toContain('Sentinel Dedication')
  const previous = getSettings().dwarfStalwartDefender
  try {
    updateSettings({ dwarfStalwartDefender: true })
    const granted = { ...c, ancestry: 'Dwarf', className: 'Wizard', feats: [] }
    expect(featPrerequisiteChecker(granted, entries)(skin).missing).toEqual([])
  } finally { updateSettings({ dwarfStalwartDefender: previous }) }
})

it('allows Armored Rebuff through Stalwart Defender at level 10 or Sentinel at level 8', () => {
  const defender = entry('feat', 'Stalwart Defender Dedication', { archetype: 'Stalwart Defender' }, 2, ['Archetype', 'Dedication'])
  const sentinel = entry('feat', 'Sentinel Dedication', { archetype: 'Sentinel' }, 2, ['Archetype', 'Dedication'])
  const rebuff = entry('feat', 'Armored Rebuff', {
    archetype: 'Sentinel, Stalwart Defender', archetype_levels: 'Stalwart Defender:10', prerequisite: 'Sentinel Dedication',
  }, 8, ['Archetype'])
  const entries = [defender, sentinel, rebuff]
  const c: Character = { ...base, level: 10, feats: [
    { name: defender.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
  ] }
  const slot = (level: number) => ({ key: `archetype:${level}:0`, category: 'archetype' as const, level })
  expect(eligibleFeats(entries, c, slot(8))).not.toContain(rebuff)
  expect(eligibleFeats(entries, c, slot(10))).toContain(rebuff)
  expect(eligibleFeats(entries, { ...c, feats: [] }, slot(10))).not.toContain(rebuff)
  expect(eligibleFeats(entries, { ...c, feats: [{ ...c.feats[0], name: sentinel.name }] }, slot(8))).toContain(rebuff)
})

it('allows Mighty Bulwark through Stalwart Defender at level 12 or Sentinel at level 10', () => {
  const defender = entry('feat', 'Stalwart Defender Dedication', { archetype: 'Stalwart Defender' }, 2, ['Archetype', 'Dedication'])
  const sentinel = entry('feat', 'Sentinel Dedication', { archetype: 'Sentinel' }, 2, ['Archetype', 'Dedication'])
  const mighty = mapAonHit({ _id: 'mighty-bulwark', _source: {
    name: 'Mighty Bulwark', category: 'feat', level: 8, trait: ['Archetype', 'Guardian'],
    archetype: ['Sentinel', 'Stalwart Defender'], prerequisite: 'Sentinel Dedication',
    markdown: '**Archetypes** [Stalwart Defender](/Archetypes.aspx?ID=205) (Level 12), [Sentinel](/Archetypes.aspx?ID=264) (Level 10)',
  } }, 'pf2e')!
  const entries = [defender, sentinel, mighty]
  const c: Character = { ...base, level: 12, feats: [
    { name: defender.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
  ] }
  const slot = (level: number) => ({ key: `archetype:${level}:0`, category: 'archetype' as const, level })
  expect(eligibleFeats(entries, c, slot(10))).not.toContain(mighty)
  expect(eligibleFeats(entries, c, slot(12))).toContain(mighty)
  expect(eligibleFeats(entries, { ...c, feats: [] }, slot(12))).not.toContain(mighty)
  expect(eligibleFeats(entries, { ...c, feats: [{ ...c.feats[0], name: sentinel.name }] }, slot(10))).toContain(mighty)
  const previous = getSettings().dwarfStalwartDefender
  try {
    updateSettings({ dwarfStalwartDefender: true })
    expect(featPrerequisiteChecker({ ...c, ancestry: 'Dwarf', feats: [] }, entries)(mighty).missing).toEqual([])
  } finally { updateSettings({ dwarfStalwartDefender: previous }) }
})

it('allows Guardians to select Mighty Bulwark and Shield Salvation as class feats', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const names = ['Mighty Bulwark', 'Shield Salvation', 'Sentinel Dedication', 'Bastion Dedication']
  const entries = names.map(name => mapAonHit(hits.find(hit => hit._source?.name === name)!, 'pf2e')!)
  const c: Character = { ...base, className: 'Guardian', level: 10, feats: [] }
  const slot = (level: number) => ({ key: `class:${level}:0`, category: 'class' as const, level })
  expect(eligibleFeats(entries, c, slot(8))).toContain(entries[0])
  expect(eligibleFeats(entries, c, slot(8))).not.toContain(entries[1])
  expect(eligibleFeats(entries, c, slot(10))).toContain(entries[1])
  expect(featSelectionPrerequisiteChecker(c, entries, slot(8))(entries[0]).missing).toEqual([])
  expect(featSelectionPrerequisiteChecker(c, entries, slot(10))(entries[1]).missing).toEqual([])
  const selectedFeats = entries.slice(0, 2).map((feat, index) => ({
    name: feat.name, type: 'Class Feat', level: feat.level, slot: `class:${feat.level}:${index}`,
  }))
  expect(orphanedArchetypeFeats({ ...c, feats: selectedFeats }, entries)).toEqual([])
  const archetypeSlot = { key: 'archetype:10:0', category: 'archetype' as const, level: 10 }
  expect(eligibleFeats(entries, c, archetypeSlot)).not.toContain(entries[0])
  expect(featSelectionPrerequisiteChecker({ ...c, className: 'Fighter' }, entries, slot(10))(entries[1]).missing)
    .toContain('Bastion Dedication')
})

it('allows all Cavaliers to meet Stalwart Standard prerequisites', () => {
  const cavalier = entry('feat', 'Cavalier Dedication', { archetype: 'Cavalier' }, 2, ['Archetype', 'Dedication'])
  const knight = entry('feat', 'Knight Vigilant', { archetype: 'Knight Vigilant' }, 6, ['Archetype', 'Dedication'])
  const banner = entry('feat', "Cavalier's Banner", { archetype: 'Cavalier', prerequisite: cavalier.name }, 4, ['Archetype'])
  const standard = entry('feat', 'Stalwart Standard', {
    archetype: 'Cavalier, Knight Vigilant', archetype_levels: 'Knight Vigilant:10',
    prerequisite: "Cavalier's Banner; Knight Vigilant",
  }, 10, ['Archetype'])
  const entries = [cavalier, knight, banner, standard]
  const c: Character = { ...base, level: 10, feats: [
    { name: cavalier.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
    { name: banner.name, type: 'Archetype Feat', level: 4, slot: 'archetype:4:0' },
    { name: knight.name, type: 'Archetype Feat', level: 6, slot: 'archetype:6:0' },
  ] }
  const slot = { key: 'archetype:10:0', category: 'archetype' as const, level: 10 }
  expect(eligibleFeats(entries, c, slot)).toContain(standard)
  expect(eligibleFeats(entries, { ...c, feats: [c.feats[0]] }, slot)).toContain(standard)
  expect(featSelectionPrerequisiteChecker({ ...c, feats: [c.feats[2]] }, entries, slot)(standard).missing)
    .toContain("Cavalier's Banner")
  expect(eligibleFeats(entries, { ...c, feats: [] }, slot)).not.toContain(standard)
  const future = { ...c, feats: [{ ...c.feats[0], slot: 'archetype:12:0' }] }
  expect(featPrerequisiteChecker(future, entries, 10)(standard).missing).toContain('Knight Vigilant')
})

it('waives prerequisites only for the active house-rule dedication', () => {
  const settings = getSettings()
  onTestFinished(() => updateSettings(settings))
  updateSettings({ commanderCaptain: true })
  const dedication = entry('feat', 'Captain Dedication', { prerequisite: 'Charisma +4; trained in Acrobatics', archetype: 'Captain' }, 2, ['Archetype', 'Dedication'])
  const c: Character = { ...base, className: 'Commander', level: 2, feats: [] }
  const granted = plannedSlots(c, [dedication]).find(slot => slot.key === 'archetype:2:g85')!
  expect(featSelectionPrerequisiteChecker(c, [dedication], granted)(dedication)).toEqual({ missing: [], manual: [] })
  expect(featSelectionPrerequisiteChecker(c, [dedication], { key: 'archetype:2:0', category: 'archetype', level: 2 })(dedication).missing.length).toBeGreaterThan(0)
  updateSettings({ commanderCaptain: false })
  expect(featSelectionPrerequisiteChecker(c, [dedication], granted)(dedication).missing.length).toBeGreaterThan(0)
})

it('allows Captain Dedication alongside companions while retaining Charisma prerequisites', () => {
  const restriction = "you don't have an animal companion, construct companion, or other companion that functions similarly"
  const dedication = entry('feat', 'Captain Dedication', { prerequisite: `Charisma +2; ${restriction}`, archetype: 'Captain' }, 2, ['Archetype', 'Dedication'])
  const c: Character = { ...base, level: 2, abilities: { ...base.abilities, cha: 14 } }
  const verify = (character: Character) => featPrerequisiteChecker(character, [dedication])(dedication)
  expect(verify(c)).toEqual({ missing: [], manual: [] })
  expect(verify({ ...c, companions: [{ id: 'a', name: '', type: 'Wolf' }] })).toEqual({ missing: [], manual: [] })
  expect(verify({ ...c, feats: [selected('Beastmaster Dedication', 2)] })).toEqual({ missing: [], manual: [] })
  expect(verify({ ...c, className: 'Inventor', subclass: 'Construct' })).toEqual({ missing: [], manual: [] })
  expect(verify({ ...c, familiar: { name: 'Familiar' } })).toEqual({ missing: [], manual: [] })
  expect(verify({ ...c, abilities: { ...c.abilities, cha: 10 } }).missing).toContain('Charisma +2')
})

it('allows companions after Captain Dedication and honors waived Commander prerequisites for Additional Follower', () => {
  const settings = getSettings()
  onTestFinished(() => updateSettings(settings))
  const companion = entry('feat', 'Animal Companion', {}, 4, ['Fighter'])
  const c: Character = { ...base, level: 4, feats: [
    { name: 'Captain Dedication', type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
  ] }
  const slot = { key: 'class:4:0', category: 'class' as const, level: 4 }
  expect(featSelectionPrerequisiteChecker(c, [companion], slot)(companion).missing).toEqual([])
  updateSettings({ commanderCaptain: true })
  const commander = { ...c, className: 'Commander', feats: [{ ...c.feats[0], slot: 'archetype:2:g85' }] }
  expect(featSelectionPrerequisiteChecker(commander, [companion], slot)(companion).missing).toEqual([])
  const captain = entry('feat', 'Captain Dedication', { prerequisite: "Charisma +2; you don't have an animal companion, construct companion, or other companion that functions similarly", archetype: 'Captain' }, 2, ['Archetype', 'Dedication'])
  const additional = entry('feat', 'Additional Follower', { prerequisite: 'Captain Dedication', archetype: 'Captain', repeatable: true }, 4, ['Archetype'])
  const withCompanion = { ...commander, companions: [{ id: 'wolf', name: '', type: 'Wolf' }] }
  expect(featPrerequisiteChecker(withCompanion, [captain, additional])(additional)).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats([captain, additional], withCompanion, { key: 'archetype:4:0', category: 'archetype', level: 4 })).toContain(additional)
  const full = { ...withCompanion, level: 10, feats: [...withCompanion.feats, ...[4, 6, 8].map(level =>
    ({ name: 'Additional Follower', type: 'Archetype Feat', level, slot: `archetype:${level}:0` }))] }
  expect(eligibleFeats([captain, additional], full, { key: 'archetype:10:0', category: 'archetype', level: 10 })).not.toContain(additional)
  expect(eligibleFeats([captain, additional], full, { key: 'archetype:8:0', category: 'archetype', level: 8 })).toContain(additional)
})

it('allows Commanders with Captain Dedication to substitute Intelligence for Captain feat Charisma requirements', () => {
  const captain = entry('feat', 'Captain Test', { prerequisite: 'Charisma +2', archetype: 'Captain' }, 4, ['Archetype'])
  const other = entry('feat', 'Other Test', { prerequisite: 'Charisma +2', archetype: 'Other' }, 4, ['Archetype'])
  const c: Character = { ...base, className: 'Commander', level: 4, abilities: { ...base.abilities, int: 16, cha: 10 },
    feats: [{ name: 'Captain Dedication', type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }] }
  const entries = [captain, other]
  expect(featPrerequisiteChecker(c, entries)(captain).missing).toEqual([])
  expect(featPrerequisiteChecker(c, entries)(other).missing.length).toBeGreaterThan(0)
  expect(featPrerequisiteChecker({ ...c, className: 'Fighter' }, entries)(captain).missing.length).toBeGreaterThan(0)
  expect(featPrerequisiteChecker({ ...c, feats: [] }, entries)(captain).missing.length).toBeGreaterThan(0)
})

it.each([
  ['Barbarian', 'Bloodrager', 'Bloodrager'],
  ['Ranger', 'Vindication', 'Vindicator'],
  ['Rogue', 'Avenger', 'Avenger'],
  ['Gunslinger', 'Way of the Spellshot', 'Spellshot'],
  ['Wizard', 'School of Thassilonian Rune Magic', 'Runelord'],
])('locks %s class archetype dedication at level 2', (className, subclass, name) => {
  const dedication = entry('feat', `${name} Dedication`, { prerequisite: name === 'Spellshot' ? 'way of the spellshot' : name },
    2, ['Archetype', 'Dedication'])
  const c: Character = { ...base, className, subclass, level: 2, feats: [] }
  const synced = { ...c, ...syncClassArchetypeDedication(c, [dedication]) }
  const slot = plannedSlots(synced, [dedication]).find(item => item.key === 'class:2:0')!
  expect(slot.grantedFeat).toBe(dedication.name)
  expect(slot.displayCategory).toBe(['Avenger', 'Spellshot', 'Vindicator'].includes(name) ? 'archetype' : undefined)
  expect(synced.feats).toEqual([{ name: dedication.name, type: 'Class Feat', level: 2, slot: slot.key, sourceId: dedication.id }])
  expect(featSelectionPrerequisiteChecker(synced, [dedication], slot)(dedication)).toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...synced, subclass: '' }, [dedication])(dedication).missing)
    .toEqual([name === 'Spellshot' ? 'way of the spellshot' : name])
  expect(syncClassArchetypeDedication(synced, [dedication])).toBeUndefined()
  expect(syncClassArchetypeDedication({ ...c, level: 1 }, [dedication])).toBeUndefined()
  expect(syncClassArchetypeDedication({ ...synced, level: 1 }, [dedication])).toBeUndefined()
})

it('resolves class archetype dedications in catalog order and refreshes when the catalog changes', () => {
  const c: Character = { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 2, feats: [] }
  const dedication = entry('feat', 'BLOODRAGER DEDICATION', {}, 2, ['Archetype', 'Dedication'])
  const deleted = { ...dedication, id: 'deleted', deleted: true }
  const otherSystem: ContentEntry = { ...dedication, id: 'sf', systems: ['sf2e'] }
  const first = { ...dedication, id: 'first' }
  const second = { ...dedication, id: 'second' }
  const entries = [deleted, otherSystem, first, second]
  for (const character of [c, { ...c, skillPicks: ['Athletics'] }]) {
    expect(syncClassArchetypeDedication(character, entries)?.feats?.[0].sourceId).toBe('first')
  }
  expect(syncClassArchetypeDedication(c, [second, first])?.feats?.[0].sourceId).toBe('second')
  expect(syncClassArchetypeDedication(c, [deleted, otherSystem])?.feats?.[0].sourceId).toBeUndefined()
})

it('preserves displaced feats and previously selected dedication choices when switching archetypes', () => {
  const dedication = entry('feat', 'Bloodrager Dedication', { prerequisite: 'Bloodrager' }, 2, ['Archetype', 'Dedication'])
  const displaced = { name: 'Other Feat', type: 'Class Feat', level: 2, slot: 'class:2:0', choice: 'Choice' }
  const previous = { name: dedication.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0', choice: 'Divine' }
  const c: Character = { ...base, level: 4, subclass: 'Bloodrager', feats: [displaced, previous], entryIds: [dedication.id] }
  const locked = { ...c, ...syncClassArchetypeDedication(c, [dedication]) }
  expect(locked.feats).toMatchObject([{ ...previous, type: 'Class Feat', slot: 'class:2:0' }])
  expect(locked.classArchetypeDisplacedFeats?.[0].feat).toEqual(displaced)
  const updated = { ...locked, feats: locked.feats.map(feat => ({ ...feat, choice: 'Arcane' })) }
  const switched = { ...updated, subclass: 'Fury' }
  const restored = { ...switched, ...syncClassArchetypeDedication(switched, [dedication]) }
  expect(restored.feats).toContainEqual(displaced)
  expect(restored.feats).toContainEqual({ ...previous, choice: 'Arcane' })
  expect(restored.entryIds).toContain(dedication.id)
  expect(syncClassArchetypeDedication(restored, [dedication])).toBeUndefined()
})

it('checks every Bloodrager feat prerequisite and the selected tradition skill', () => {
  const feats = [
    entry('feat', 'Bloodrager Dedication', { prerequisite: 'Bloodrager', archetype: 'Bloodrager' }, 2, ['Archetype', 'Dedication']),
    ...[
      ['Blood Calls Blood', 4, 'Bloodrager Dedication'],
      ['Rising Blood Magic', 4, 'Bloodrager Dedication'],
      ['Siphon Magic', 6, 'Bloodrager Dedication'],
      ['Spelldrinker', 8, 'Rising Blood Magic'],
      ['Hematocritical', 10, 'Bloodrager Dedication'],
      ['Surging Blood Magic', 12, 'Rising Blood Magic; master in Arcana or Religion, depending on your chosen tradition'],
      ['Exultant Blood Magic', 18, 'Surging Blood Magic; legendary in Arcana or Religion, depending on your chosen tradition'],
    ].map(([name, level, prerequisite]) => entry('feat', name as string, { prerequisite, archetype: 'Bloodrager' }, level as number, ['Archetype'])),
  ]
  const byName = (name: string) => feats.find(feat => feat.name === name)!
  const dedicated: Character = { ...base, level: 20, subclass: 'Bloodrager', rankOverrides: { Arcana: 4, Religion: 2 },
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, slot: 'class:2:0', choice: 'Arcane' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4, slot: 'class:4:0' },
      { name: 'Surging Blood Magic', type: 'Class Feat', level: 12, slot: 'class:12:0' }] }
  for (const name of ['Blood Calls Blood', 'Rising Blood Magic', 'Siphon Magic', 'Spelldrinker',
    'Hematocritical', 'Surging Blood Magic', 'Exultant Blood Magic']) {
    expect(featPrerequisiteChecker(dedicated, feats)(byName(name))).toEqual({ missing: [], manual: [] })
  }
  const divine = { ...dedicated, feats: dedicated.feats.map(feat => feat.name === 'Bloodrager Dedication' ? { ...feat, choice: 'Divine' } : feat) }
  expect(featPrerequisiteChecker({ ...divine, rankOverrides: { Arcana: 0, Religion: 4 } }, feats)(byName('Exultant Blood Magic')))
    .toEqual({ missing: [], manual: [] })
  const primal = { ...dedicated, feats: dedicated.feats.map(feat => feat.name === 'Bloodrager Dedication' ? { ...feat, choice: 'Primal' } : feat) }
  expect(featPrerequisiteChecker({ ...primal, rankOverrides: { Arcana: 0, Religion: 0 } }, feats)(byName('Surging Blood Magic')))
    .toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...primal, rankOverrides: { Arcana: 0, Religion: 0 } }, feats)(byName('Exultant Blood Magic')))
    .toEqual({ missing: [], manual: [] })
  const occult = { ...dedicated, feats: dedicated.feats.map(feat => feat.name === 'Bloodrager Dedication' ? { ...feat, choice: 'Occult' } : feat) }
  expect(featPrerequisiteChecker(occult, feats)(byName('Exultant Blood Magic'))).toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...dedicated, feats: dedicated.feats.map(feat =>
    feat.name === 'Bloodrager Dedication' ? { ...feat, choice: undefined } : feat) }, feats)(byName('Surging Blood Magic')).missing)
    .toContain('master in Arcana or Religion, depending on your chosen tradition')
  expect(featPrerequisiteChecker({ ...dedicated, feats: dedicated.feats.slice(0, 1) }, feats)(byName('Spelldrinker')).missing)
    .toContain('Rising Blood Magic')
  expect(featPrerequisiteChecker({ ...dedicated, feats: [] }, feats)(byName('Blood Calls Blood')).missing)
    .toContain('Bloodrager Dedication')
})

it('offers Charismatic Bloodrager feats only for the matching Bloodrager tradition', () => {
  const feats = homebrewCharacterOptions([]).filter(feat => feat.name.startsWith('Charismatic Bloodrager ('))
  expect(feats).toHaveLength(4)
  const dedication = entry('feat', 'Bloodrager Dedication', { prerequisite: 'Bloodrager', archetype: 'Bloodrager' }, 2, ['Archetype', 'Dedication'])
  const entries = [dedication, ...feats]
  const c: Character = { ...base, level: 2, subclass: 'Bloodrager',
    feats: [{ name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0', choice: 'Occult' }] }
  const slot = { category: 'archetype' as const, level: 2, key: 'archetype:2:0' }
  for (const feat of feats) {
    const tradition = /\((.+)\)/.exec(feat.name)![1]
    const matching = { ...c, feats: [{ ...c.feats[0], choice: tradition }] }
    expect(feat.level).toBe(2)
    expect(eligibleFeats(entries, matching, slot)).toContain(feat)
    const other = tradition === 'Occult' ? 'Arcane' : 'Occult'
    expect(eligibleFeats(entries, { ...c, feats: [{ ...c.feats[0], choice: other }] }, slot)).not.toContain(feat)
    expect(eligibleFeats(entries, { ...matching, subclass: 'Fury' }, slot)).not.toContain(feat)
    expect(eligibleFeats(entries, { ...matching, className: 'Ranger' }, slot)).not.toContain(feat)
    expect(eligibleFeats(entries, { ...matching, feats: [] }, slot)).not.toContain(feat)
    expect(eligibleFeats(entries, matching, { ...slot, level: 1 })).not.toContain(feat)
    expect(eligibleFeats(entries, matching, { ...slot, category: 'class', key: 'class:2:bloodrager' })).not.toContain(feat)
  }
})

it('offers Bloodrager archetype feats in class slots at their archetype levels', () => {
  const dedication = entry('feat', 'Bloodrager Dedication', { prerequisite: 'Bloodrager', archetype: 'Bloodrager' }, 2, ['Archetype', 'Dedication'])
  const rising = entry('feat', 'Rising Blood Magic', { prerequisite: dedication.name, archetype: 'Bloodrager' }, 4, ['Archetype'])
  const energy = entry('feat', 'Energy Ward', { archetype: 'Bloodrager', archetype_levels: 'Bloodrager:12' }, 6, ['Sorcerer'])
  const entries = [dedication, rising, energy]
  const c: Character = { ...base, level: 12, subclass: 'Bloodrager',
    feats: [{ name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0', choice: 'Arcane' }] }
  const slot = (level: number) => ({ key: `class:${level}:0`, category: 'class' as const, level })
  expect(eligibleFeats(entries, c, slot(4))).toContain(rising)
  expect(eligibleFeats(entries, c, slot(6))).not.toContain(energy)
  expect(eligibleFeats(entries, c, slot(12))).toContain(energy)
  expect(eligibleFeats(entries, { ...c, feats: [] }, slot(4))).not.toContain(rising)
  expect(eligibleFeats(entries, { ...c, subclass: 'Fury' }, slot(4))).not.toContain(rising)
})

it('requires the Tusks feat for Demonblood Frenzy', () => {
  const prerequisite = 'tusks unarmed attack'
  const frenzy = entry('feat', 'Demonblood Frenzy', { prerequisite }, 5, ['Orc'])
  const tusks = entry('feat', 'Tusks', {}, 1, ['Orc'])
  const entries = [frenzy, tusks]
  const orc: Character = { ...base, ancestry: 'Orc', level: 5 }
  const result = (c: Character) => featPrerequisiteChecker(c, entries, 5)(frenzy)
  expect(result(orc).missing).toEqual([prerequisite])
  expect(result({ ...orc, feats: [selected('Iron Fists')] }).missing).toEqual([prerequisite])
  expect(result({ ...orc, feats: [selected('Tusks')] })).toEqual({ missing: [], manual: [] })
  expect(result({ ...orc, feats: [selected('Tusks (Orc)')] })).toEqual({ missing: [], manual: [] })
  expect(result({ ...orc, feats: [selected('Tusks', 9)] }).missing).toEqual([prerequisite])
  expect(featPrerequisiteChecker(orc, [], 5)(frenzy).missing).toEqual([prerequisite])
})

it('checks Bloodletting Fangs against granted fangs unarmed attacks', () => {
  const prerequisite = 'fangs unarmed attack'
  const bloodletting = entry('feat', 'Bloodletting Fangs', { prerequisite }, 9, ['Dhampir'])
  const fangs = entry('feat', 'Fangs', {}, 1, ['Dhampir'])
  const armaments = entry('feat', 'Iruxi Armaments', {}, 1, ['Iruxi'])
  const entries = [bloodletting, fangs, armaments]
  const c: Character = { ...base, level: 9, ancestry: 'Human', heritage: 'Dhampir' }
  const slot = { category: 'ancestry' as const, key: 'ancestry:9:0', level: 9 }
  const result = (character: Character) => featPrerequisiteChecker(character, entries, 9)(bloodletting)
  expect(result(c)).toEqual({ missing: [prerequisite], manual: [] })
  expect(eligibleFeats(entries, c, slot)).not.toContain(bloodletting)
  expect(result({ ...c, feats: [selected('Fangs')] })).toEqual({ missing: [], manual: [] })
  expect(result({ ...c, feats: [selected('Fangs', 10)] }).missing).toEqual([prerequisite])
  expect(result({ ...c, feats: [{ ...selected('Iruxi Armaments'), choice: 'Fangs' }] })).toEqual({ missing: [], manual: [] })
  expect(result({ ...c, feats: [{ ...selected('Iruxi Armaments'), choice: 'Claws' }] }).missing).toEqual([prerequisite])
  expect(eligibleFeats(entries, { ...c, feats: [selected('Fangs')] }, slot)).toContain(bloodletting)
  expect(featSelectionPrerequisiteChecker({ ...c, feats: [selected('Fangs', 10)] }, entries, slot)(bloodletting))
    .toEqual({ missing: [], manual: [] })
})

it('checks Summon Nephilim Kin against selected Nephilim lineage feats', () => {
  const prerequisite = 'any nephilim lineage feat'
  const summon = entry('feat', 'Summon Nephilim Kin', { prerequisite }, 13, ['Nephilim'])
  const pitborn = entry('feat', 'Pitborn', {}, 1, ['Nephilim', 'Lineage'])
  const custom = entry('feat', 'Custom Lineage', {}, 1, ['Nephilim', 'Lineage'])
  const otherLineage = entry('feat', 'Other Lineage', {}, 1, ['Elf', 'Lineage'])
  const otherNephilim = entry('feat', 'Nephilim Lore', {}, 1, ['Nephilim'])
  const entries = [summon, pitborn, custom, otherLineage, otherNephilim]
  const c: Character = { ...base, level: 13, ancestry: 'Human', heritage: 'Nephilim' }
  const slot = { key: 'ancestry:13:0', category: 'ancestry' as const, level: 13 }
  const result = (character: Character, content = entries) => featSelectionPrerequisiteChecker(character, content, slot)(summon)
  expect(result(c)).toEqual({ missing: [prerequisite], manual: [] })
  expect(eligibleFeats(entries, c, slot)).not.toContain(summon)
  for (const lineage of [pitborn, custom]) {
    const withLineage = { ...c, feats: [{ ...selected(lineage.name), type: 'Ancestry Feat', sourceId: lineage.id }] }
    expect(result(withLineage)).toEqual({ missing: [], manual: [] })
    expect(eligibleFeats(entries, withLineage, slot)).toContain(summon)
  }
  for (const other of [otherLineage, otherNephilim]) {
    expect(result({ ...c, feats: [selected(other.name)] })).toEqual({ missing: [prerequisite], manual: [] })
  }
  expect(featPrerequisiteChecker({ ...c, feats: [selected('Pitborn', 15)] }, entries, 13)(summon))
    .toEqual({ missing: [prerequisite], manual: [] })
  expect(result({ ...c, feats: [selected('Pitborn', 15)] })).toEqual({ missing: [], manual: [] })
  expect(result({ ...c, feats: [selected('Unknown Feat')] })).toEqual({ missing: [], manual: [prerequisite] })
  const differentSource = { ...otherLineage, id: 'alternate', name: pitborn.name }
  const selectedOther = { ...c, feats: [{ ...selected(pitborn.name), sourceId: differentSource.id }] }
  expect(result(selectedOther, [...entries, differentSource])).toEqual({ missing: [prerequisite], manual: [] })
})

it('checks Celestial Mercy against celestial lineage feats', () => {
  const prerequisite = 'Angelkin, Lawbringer, Musetouched, or another lineage feat associated with celestials'
  const celestialPrerequisite = 'Angelkin, Lawbringer, Musetouched, or or another lineage feat associated with celestials'
  const mercy = entry('feat', 'Celestial Mercy', { prerequisite }, 13, ['Nephilim'])
  const celestialMagic = entry('feat', 'Celestial Magic', { prerequisite: celestialPrerequisite }, 9, ['Nephilim'])
  const lineages = ['Angelkin', 'Lawbringer', 'Musetouched', 'Pitborn'].map(name =>
    entry('feat', name, {}, 1, ['Nephilim', 'Lineage']))
  const custom = entry('feat', 'Custom Lineage', {}, 1, ['Nephilim', 'Lineage'])
  const entries = [mercy, celestialMagic, ...lineages, custom]
  const c: Character = { ...base, level: 13, ancestry: 'Human', heritage: 'Nephilim' }
  const slot = { key: 'ancestry:13:0', category: 'ancestry' as const, level: 13 }
  const result = (character: Character) => featSelectionPrerequisiteChecker(character, entries, slot)(mercy)
  const celestialResult = (character: Character) => featSelectionPrerequisiteChecker(character, entries,
    { key: 'ancestry:9:0', category: 'ancestry', level: 9 })(celestialMagic)
  expect(result(c)).toEqual({ missing: [prerequisite], manual: [] })
  expect(celestialResult(c)).toEqual({ missing: [celestialPrerequisite], manual: [] })
  expect(result({ ...c, feats: [selected('Pitborn')] })).toEqual({ missing: [prerequisite], manual: [] })
  expect(celestialResult({ ...c, feats: [selected('Pitborn')] }))
    .toEqual({ missing: [celestialPrerequisite], manual: [] })
  expect(result({ ...c, feats: [selected('Custom Lineage')] })).toEqual({ missing: [], manual: [prerequisite] })
  expect(celestialResult({ ...c, feats: [selected('Custom Lineage')] }))
    .toEqual({ missing: [], manual: [celestialPrerequisite] })
  for (const lineage of lineages.slice(0, 3)) {
    const withLineage = { ...c, feats: [selected(lineage.name)] }
    expect(result(withLineage)).toEqual({ missing: [], manual: [] })
    expect(eligibleFeats(entries, withLineage, slot)).toContain(mercy)
    expect(celestialResult(withLineage)).toEqual({ missing: [], manual: [] })
  }
  const gainedThroughScion = { ...c, feats: [selected('Pitborn'), { ...selected('Angelkin', 5), takenLevel: 5 }] }
  expect(result(gainedThroughScion)).toEqual({ missing: [], manual: [] })
})

it('checks Fiendish Magic against fiend-associated lineage feats', () => {
  const prerequisite = 'Grimspawn, Hellspawn, Pitborn or another lineage feat associated with fiends'
  const magic = entry('feat', 'Fiendish Magic', { prerequisite }, 9, ['Nephilim'])
  const lineages = ['Grimspawn', 'Pitborn', 'Hellspawn', 'Faultspawn', 'Angelkin'].map(name =>
    entry('feat', name, {}, 1, ['Nephilim', 'Lineage']))
  const custom = entry('feat', 'Custom Lineage', {}, 1, ['Nephilim', 'Lineage'])
  const entries = [magic, ...lineages, custom]
  const c: Character = { ...base, level: 9, ancestry: 'Human', heritage: 'Nephilim' }
  const slot = { key: 'ancestry:9:0', category: 'ancestry' as const, level: 9 }
  const result = (character: Character) => featSelectionPrerequisiteChecker(character, entries, slot)(magic)
  expect(result(c)).toEqual({ missing: [prerequisite], manual: [] })
  expect(result({ ...c, feats: [selected('Angelkin')] })).toEqual({ missing: [prerequisite], manual: [] })
  expect(result({ ...c, feats: [selected('Custom Lineage')] })).toEqual({ missing: [], manual: [prerequisite] })
  for (const lineage of lineages.slice(0, 4)) {
    const withLineage = { ...c, feats: [selected(lineage.name)] }
    expect(result(withLineage)).toEqual({ missing: [], manual: [] })
    expect(eligibleFeats(entries, withLineage, slot)).toContain(magic)
  }
})

it('checks Slip Sideways against fiend- or Maelstrom-associated lineage feats', () => {
  const prerequisite = 'Grimspawn, Pitborn, or Hellspawn, or another lineage feat associated with fiends or the Maelstrom'
  const slipSideways = entry('feat', 'Slip Sideways', { prerequisite }, 13, ['Nephilim'])
  const lineages = ['Grimspawn', 'Pitborn', 'Hellspawn', 'Faultspawn', 'Proteankin', 'Angelkin', 'Aeonbound'].map(name =>
    entry('feat', name, {}, 1, ['Nephilim', 'Lineage']))
  const custom = entry('feat', 'Custom Lineage', {}, 1, ['Nephilim', 'Lineage'])
  const entries = [slipSideways, ...lineages, custom]
  const c: Character = { ...base, level: 13, ancestry: 'Human', heritage: 'Nephilim' }
  const slot = { key: 'ancestry:13:0', category: 'ancestry' as const, level: 13 }
  const result = (character: Character) => featSelectionPrerequisiteChecker(character, entries, slot)(slipSideways)
  expect(result(c)).toEqual({ missing: [prerequisite], manual: [] })
  expect(result({ ...c, feats: [selected('Angelkin')] })).toEqual({ missing: [prerequisite], manual: [] })
  expect(result({ ...c, feats: [selected('Aeonbound')] })).toEqual({ missing: [prerequisite], manual: [] })
  expect(result({ ...c, feats: [selected('Custom Lineage')] })).toEqual({ missing: [], manual: [prerequisite] })
  for (const lineage of lineages.slice(0, 5)) {
    const withLineage = { ...c, feats: [selected(lineage.name)] }
    expect(result(withLineage)).toEqual({ missing: [], manual: [] })
    expect(eligibleFeats(entries, withLineage, slot)).toContain(slipSideways)
  }
})

it('grants Celestial Mercy as a fourth-rank divine innate spell twice daily', () => {
  const previous = getSettings().innateAutoHeighten
  updateSettings({ innateAutoHeighten: false })
  onTestFinished(() => updateSettings({ innateAutoHeighten: previous }))
  const mercy = mapAonHit({ _id: 'celestial-mercy', _source: {
    category: 'feat', name: 'Celestial Mercy', level: 13,
    markdown: 'You can cast [_cleanse affliction_](/Spells.aspx?ID=1467) twice per day as a 4th-rank divine [innate spell](/Rules.aspx?ID=279).',
  } }, 'pf2e')!
  const spell = entry('spell', 'Cleanse Affliction', {}, 2)
  const c: Character = { ...base, level: 13, feats: [{ ...selected('Celestial Mercy', 13), takenLevel: 13 }] }
  const [grant] = featSpells.grantedFeatSpells(c, [mercy, spell])
  expect(grant).toMatchObject({ entry: spell, rank: 4, rule: { kind: 'innate', tradition: 'divine', frequency: 'twice per day' } })
  expect(featSpells.dailyInnateUses(c, grant)?.limit).toBe(2)
  expect(featSpells.unresolvedFeatSpells(c, [mercy])).toMatchObject([{ name: 'Cleanse Affliction' }])
})

it('requires a damage-changing instinct for Scouring Rage', () => {
  const prerequisite = 'an instinct that allows you to change your additional damage from Rage to a different damage type'
  for (const subclass of ['Dragon', 'Spirit', 'Elemental'])
    expect(check(prerequisite, { ...base, subclass })).toEqual({ missing: [], manual: [] })
  for (const subclass of ['Fury', 'Animal', 'Giant', 'Superstition'])
    expect(check(prerequisite, { ...base, subclass }).missing).toEqual([prerequisite])
  expect(check(prerequisite, { ...base, subclass: 'Custom' }).manual).toEqual([prerequisite])
})

it.each([
  ['Fundamental Understanding', 'analyst paradox', 'Analyst'],
  ['Warp Wounds', 'anomaly paradox', 'Anomaly'],
  ['Scrub Psyche', 'Gap influenced paradox', 'Gap Influenced'],
  ['Predictive Positioning', 'precog paradox', 'Precog'],
])('checks %s against the selected Witchwarper paradox', (name, prerequisite, subclass) => {
  const feat: ContentEntry = { ...entry('feat', name, { prerequisite }, 2, ['Witchwarper']), systems: ['sf2e'] }
  const c: Character = { ...base, systems: ['sf2e'], className: 'Witchwarper', subclass, level: 2 }
  const slot = { key: 'class:2:0', category: 'class' as const, level: 2 }
  expect(featSelectionPrerequisiteChecker(c, [feat], slot)(feat)).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats([feat], c, slot)).toContain(feat)
  for (const other of [{ ...c, subclass: undefined }, { ...c, subclass: 'Invalid' },
    { ...c, subclass: subclass === 'Analyst' ? 'Anomaly' : 'Analyst' }, { ...c, className: 'Mystic' },
    { ...c, systems: ['pf2e'] as Character['systems'] }]) {
    expect(featPrerequisiteChecker(other, [feat])(feat).missing).toEqual([prerequisite])
  }
})

it('requires mastery in another paradox skill for Folded Paradoxes', () => {
  const prerequisite = 'master in a paradox skill for a paradox other than your chosen paradox'
  const feat: ContentEntry = { ...entry('feat', 'Folded Paradoxes', { prerequisite }, 12, ['Witchwarper']), systems: ['sf2e'] }
  const c: Character = { ...base, systems: ['sf2e'], className: 'Witchwarper', subclass: 'Analyst', level: 12,
    rankOverrides: { Computers: 3 } }
  const checkFeat = (character: Character) => featPrerequisiteChecker(character, [feat])(feat)
  expect(checkFeat(c).missing).toEqual([prerequisite])
  expect(checkFeat({ ...c, rankOverrides: { Computers: 3, Deception: 3 } })).toEqual({ missing: [], manual: [] })
  expect(checkFeat({ ...c, rankOverrides: { Piloting: 2 } }).missing).toEqual([prerequisite])
  expect(checkFeat({ ...c, subclass: undefined, rankOverrides: { Piloting: 3 } }).missing).toEqual([prerequisite])
})

it('grants Fury instinct a separate first-level barbarian feat slot', () => {
  const c: Character = { ...base, level: 2, subclass: 'Fury' }
  const slot = plannedSlots(c, []).find(item => item.key === 'class:1:fury-instinct')
  expect(slot).toMatchObject({ category: 'class', level: 1, maxFeatLevel: 1 })
  const first = entry('feat', 'First', {}, 1, ['Barbarian'])
  const second = entry('feat', 'Second', {}, 2, ['Barbarian'])
  expect(eligibleFeats([first, second], c, slot!)).toContain(first)
  expect(eligibleFeats([first, second], c, slot!)).not.toContain(second)
  expect(plannedSlots({ ...c, subclass: 'Giant' }, []).some(item => item.key === slot!.key)).toBe(false)
})

it('checks Kijimuna or primal magic from a gnome heritage or feat', () => {
  const prerequisite = 'Kijimuna Gnome heritage or at least one primal innate spell from a gnome heritage or feat'
  const magic = mapAonHit({ _id: 'first-world', _source: { name: 'First World Magic', category: 'feat', level: 1, trait: ['Gnome'],
    markdown: 'Header\n\n---\n\nChoose one cantrip from the [primal](/SpellLists.aspx?Tradition=4) spell list. You can cast this cantrip as an innate spell at will.' } }, 'pf2e')!
  const light = entry('spell', 'Light', { tradition: 'primal' }, 1, ['Cantrip'])
  const heritage = { ...entry('heritage', 'Fey-Touched Gnome'), description: 'You can cast this spell as a primal innate spell at will.' }
  const otherMagic = { ...magic, id: 'other', name: 'Other Magic', traits: ['Elf'] }
  const c: Character = { ...base, ancestry: 'Gnome', level: 13,
    feats: [{ ...selected(magic.name, 1), type: 'Ancestry Feat', choice: light.name }] }
  const entries = [magic, otherMagic, light, heritage]
  for (const name of ['Arboreal Conversationalist', 'Kijimuna Whistle']) {
    const feat = entry('feat', name, { prerequisite }, 13, ['Gnome'])
    const result = (character: Character) => featPrerequisiteChecker(character, [...entries, feat])(feat)
    expect(result(c)).toEqual({ missing: [], manual: [] })
    expect(result({ ...c, feats: [], heritage: 'Kijimuna Gnome' })).toEqual({ missing: [], manual: [] })
    expect(result({ ...c, feats: [], heritage: heritage.name })).toEqual({ missing: [], manual: [] })
    expect(result({ ...c, feats: [] }).missing).toHaveLength(1)
    expect(result({ ...c, feats: [{ ...c.feats[0], name: otherMagic.name }] }).missing).toHaveLength(1)
    expect(result({ ...c, feats: [{ ...c.feats[0], choice: undefined }] }).missing).toHaveLength(1)
  }
})

it('checks Energized Font against actual Gnome innate and focus spell traditions', () => {
  const previous = getSettings().consolidateInnateTraditions
  onTestFinished(() => updateSettings({ consolidateInnateTraditions: previous }))
  updateSettings({ consolidateInnateTraditions: true })
  const prerequisite = 'focus pool; at least one innate spell from a gnome heritage or ancestry feat that shares a tradition with at least one of your focus spells'
  const font = entry('feat', 'Energized Font', { prerequisite }, 5, ['Gnome'])
  const magic = mapAonHit({ _id: 'first-world', _source: { name: 'First World Magic', category: 'feat', level: 1, trait: ['Gnome'],
    markdown: 'Header\n\n---\n\nChoose one cantrip from the [primal](/SpellLists.aspx?Tradition=4) spell list. You can cast this cantrip as an innate spell at will.' } }, 'pf2e')!
  const light = entry('spell', 'Light', { tradition: 'primal' }, 1, ['Cantrip'])
  const c: Character = { ...base, ancestry: 'Gnome', className: 'Druid', order: 'Leaf', level: 5,
    feats: [{ ...selected(magic.name), type: 'Ancestry Feat', choice: light.name }] }
  const entries = [font, magic, light]
  const result = (character: Character) => featPrerequisiteChecker(character, entries)(font)
  expect(result(c)).toEqual({ missing: [], manual: [] })
  expect(result({ ...c, feats: [] }).missing).toContain(prerequisite.split('; ')[1])
  expect(result({ ...c, feats: [{ ...c.feats[0], choice: undefined }] }).missing).toContain(prerequisite.split('; ')[1])
  const wellspring = { ...c, heritage: 'Wellspring Gnome', gnomeHeritageMagic: { tradition: 'Occult' as const } }
  expect(result(wellspring)).toEqual({ missing: [], manual: [] })
  updateSettings({ consolidateInnateTraditions: false })
  expect(result(wellspring).missing)
    .toContain(prerequisite.split('; ')[1])
  updateSettings({ consolidateInnateTraditions: true })
  expect(result({ ...c, order: undefined, className: 'Fighter' }).missing).toContain('focus pool')
  const otherMagic = { ...magic, traits: ['Elf'] }
  expect(featPrerequisiteChecker(c, [font, otherMagic, light])(font).missing).toContain(prerequisite.split('; ')[1])
  const unknownFocus = entry('feat', 'Unknown Focus', { grants_focus_spells: 'Unknown Spell' })
  expect(featPrerequisiteChecker({ ...c, className: 'Fighter', order: undefined,
    feats: [...c.feats, selected(unknownFocus.name)] }, [...entries, unknownFocus])(font).manual)
    .toContain(prerequisite.split('; ')[1])
})

it.each(['Disarming Intercept', 'Intercept Attack'])('recognizes Guardian class action prerequisite %s', prerequisite => {
  const interceptor = entry('feat', 'Energy Interceptor', { prerequisite }, 2, ['Guardian'])
  expect(featPrerequisiteChecker({ ...base, className: 'Guardian' }, [interceptor])(interceptor))
    .toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...base, className: 'Fighter' }, [interceptor])(interceptor).missing)
    .toEqual([prerequisite])
})

it('qualifies Signifer through class spellcasting or class focus spells, not item or archetype-only spells', () => {
  const signifer = entry('feat', 'Hellknight Signifer Preferment', { prerequisite: 'you have a spellcasting class feature.' })
  const wizard = entry('class', 'Wizard', { tradition: 'Arcane' })
  const focus = entry('feat', 'Class Focus Magic', { grants_focus_spells: 'Test Focus' })
  const entries = [signifer, wizard, focus]
  for (const className of ['Wizard', 'Druid', 'Champion']) {
    expect(featPrerequisiteChecker({ ...base, className }, entries)(signifer)).toEqual({ missing: [], manual: [] })
  }
  const ranger = { ...base, className: 'Ranger', feats: [selected(focus.name, 1)] }
  expect(featPrerequisiteChecker(ranger, entries)(signifer)).toEqual({ missing: [], manual: [] })
  expect(check('spellcasting class feature', ranger, entries).missing).toHaveLength(1)
  const fromArchetype = { ...ranger, className: 'Fighter',
    feats: [{ ...ranger.feats[0], type: 'Archetype Feat', slot: 'archetype:2:0' }] }
  for (const c of [fromArchetype, { ...base, className: 'Fighter', spells: [{ name: 'Light', rank: 1, cantrip: true }] }]) {
    expect(featPrerequisiteChecker(c, entries)(signifer).missing).toHaveLength(1)
  }
  expect(featPrerequisiteChecker({ ...ranger, feats: [selected(focus.name, 8)] }, entries, 6)(signifer).missing).toHaveLength(1)
})

it('does not let Consult the Stars satisfy permanent skill prerequisites', () => {
  const consult: Character = { ...base, feats: [{ ...selected('Consult the Stars'), choice: 'Deception' }] }
  expect(check('trained in Deception', consult).missing).not.toEqual([])
})

it('recognizes Laws of Mortality for Godless Healing and Mortal Healing without bypassing other prerequisites', () => {
  const battle = entry('feat', 'Battle Medicine', {}, 1, ['General', 'Skill'])
  const godless = entry('feat', 'Godless Healing', { prerequisite: 'Battle Medicine; can’t have a patron deity' }, 2, ['General', 'Skill'])
  const mortal = entry('feat', 'Mortal Healing', { prerequisite: 'Expert in Medicine; you follow the Laws of Mortality' }, 2, ['General', 'Skill'])
  const entries = [battle, godless, mortal]
  const c: Character = { ...base, level: 5, deity: 'Laws of Mortality', skillPicks: ['Medicine'],
    skillIncreases: { 3: 'Medicine' }, feats: [selected('Battle Medicine')] }
  const checkFeat = (character: Character, feat: ContentEntry) => featPrerequisiteChecker(character, entries)(feat)
  expect(checkFeat(c, godless)).toEqual({ missing: [], manual: [] })
  expect(checkFeat(c, mortal)).toEqual({ missing: [], manual: [] })
  expect(checkFeat({ ...c, feats: [] }, godless).missing).toEqual(['Battle Medicine'])
  expect(checkFeat({ ...c, skillIncreases: {} }, mortal).missing).toEqual(['Expert in Medicine'])
  for (const deity of [undefined, 'Iomedae']) {
    expect(checkFeat({ ...c, deity }, godless).manual).toEqual(['can’t have a patron deity'])
    expect(checkFeat({ ...c, deity }, mortal).manual).toEqual(['you follow the Laws of Mortality'])
  }
})

it('omits Numb to Death narrative verification while retaining Diehard and other prerequisites', () => {
  const diehard = entry('feat', 'Diehard', {}, 1, ['General'])
  const numb = entry('feat', 'Numb to Death', { prerequisite: 'Diehard; you have died at least once; trained in Medicine' }, 7, ['General'])
  const dependent = entry('feat', 'Deathly Follow-up', { prerequisite: 'Numb to Death' }, 9, ['General'])
  const entries = [diehard, numb, dependent]
  const c: Character = { ...base, level: 9, feats: [selected('Diehard')], skillPicks: ['Medicine'] }
  expect(featPrerequisiteChecker(c, entries)(numb)).toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...c, feats: [] }, entries)(numb).missing).toEqual(['Diehard'])
  expect(featPrerequisiteChecker({ ...c, skillPicks: [] }, entries)(numb).missing).toEqual(['trained in Medicine'])
  expect(featPrerequisiteChecker({ ...c, feats: [...c.feats, selected('Numb to Death', 7)] }, entries)(dependent))
    .toEqual({ missing: [], manual: [] })
  expect(check('you have died at least once', c, entries).manual).toEqual(['you have died at least once'])
})

it.each([
  ["Pilgrim's Token", 'Trained in Religion; follower of a specific religion', 'Trained in Religion'],
  ['Sanctify Water', 'Expert in Religion; you follow a deity with “holy” or “unholy” sanctification', 'Expert in Religion'],
  ['Exhort the Faithful', 'Expert in Religion; follower of a specific religion', 'Expert in Religion'],
  ['Battle Prayer', 'Master in Religion; you follow a deity', 'Master in Religion'],
  ['Sacred Defense', 'Master in Religion; you follow a deity', 'Master in Religion'],
])('removes %s prerequisites without changing other feats', (name, prerequisite, skillRequirement) => {
  const feat = entry('feat', name, { prerequisite }, 1, ['General', 'Skill'])
  const other = entry('feat', 'Other Feat', { prerequisite }, 1, ['General', 'Skill'])
  const c: Character = { ...base, level: 1, className: 'Fighter', deity: undefined, skillPicks: [] }
  const checkFeat = featPrerequisiteChecker(c, [feat, other])
  expect(checkFeat(feat)).toEqual({ missing: [], manual: [] })
  expect(checkFeat(other).missing).toContain(skillRequirement)
  if (prerequisite.endsWith('you follow a deity')) {
    expect(checkFeat(other).missing).toContain('you follow a deity')
    expect(checkFeat(other).manual).toHaveLength(0)
  } else expect(checkFeat(other).manual).toHaveLength(1)
})

it.each(['Religious Talisman', 'Deific Obedience'])('removes %s prerequisites for Starfinder characters', (name) => {
  const talisman: ContentEntry = { ...entry('feat', name,
    { prerequisite: 'Master in Religion; follower of a specific religion' }, 7, ['General', 'Skill']), systems: ['sf2e'] }
  const c: Character = { ...base, systems: ['sf2e'], deity: undefined, skillPicks: [] }
  expect(featPrerequisiteChecker(c, [talisman])(talisman)).toEqual({ missing: [], manual: [] })
})

it('checks swim-Speed prerequisites against automatically calculated movement', () => {
  const swimmer: Character = { ...base, level: 4, className: 'Druid', feats: [selected('Natural Swimmer', 4)] }
  expect(check('You have a swim Speed', swimmer)).toEqual({ missing: [], manual: [] })
  expect(check('You have a swim Speed', { ...swimmer, feats: [] }).missing).not.toEqual([])
})

it('qualifies Wetlander Lizardfolk for Marsh Runner through its swim Speed', () => {
  const marshRunner = entry('feat', 'Marsh Runner', { prerequisite: 'You have a swim Speed' })
  const wetlander: Character = { ...base, ancestry: 'Lizardfolk', heritage: 'Wetlander Lizardfolk' }
  const heritage = entry('heritage', 'Wetlander Lizardfolk')

  expect(featPrerequisiteChecker(wetlander, [heritage, marshRunner])(marshRunner)).toEqual({ missing: [], manual: [] })
})

it('plans feat-derived prerequisites only from selected build feats without activating future benefits', () => {
  const swimmer = entry('feat', 'Swift Swimmer', {}, 5, ['Lizardfolk'])
  const marsh = entry('feat', 'Marsh Runner', { prerequisite: 'You have a swim Speed' }, 1, ['Lizardfolk'])
  const entries = [swimmer, marsh]
  const slot = { key: 'ancestry:1:0', category: 'ancestry' as const, level: 1 }
  const c: Character = { ...base, level: 1, ancestry: 'Lizardfolk', heritage: 'Bakuwa Lizardfolk',
    feats: [{ ...selected(swimmer.name, 5), type: 'Ancestry Feat', slot: 'ancestry:5:0' }] }
  const saved = JSON.stringify(c)
  expect(movementSpeeds(c, entries).some(speed => speed.name === 'Swim')).toBe(false)
  expect(featPrerequisiteChecker(c, entries)(marsh).missing).toEqual(['You have a swim Speed'])
  expect(featSelectionPrerequisiteChecker(c, entries, slot)(marsh)).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats(entries, c, slot)).toContain(marsh)
  expect(eligibleFeats(entries, { ...c, feats: [] }, slot)).not.toContain(marsh)
  expect(eligibleFeats(entries, { ...c, feats: [{ ...c.feats[0], slot: slot.key }] }, slot)).not.toContain(marsh)
  expect(JSON.stringify(c)).toBe(saved)
})

it('grants Ride from Reptile Rider', () => {
  const c: Character = { ...base, feats: [selected('Reptile Rider')] }
  expect(automaticFeatGrants(c, [])).toContainEqual({ name: 'Ride', source: 'Reptile Rider', level: 1 })
})

it('keeps Hallowed Dead and Unholy Dead mutually exclusive without a prerequisite warning', () => {
  const feats = ['Hallowed Dead', 'Unholy Dead'].map(name => entry('feat', name))
  const c: Character = { ...base, feats: [selected('Hallowed Dead')] }
  const slot = { key: 'class:2:0', category: 'class' as const, level: 2 }
  const unholyDead = feats.find(feat => feat.name === 'Unholy Dead')!
  expect(eligibleFeats(feats, c, slot, { includeUnmetPrerequisites: true })).not.toContain(unholyDead)
  expect(featSelectionPrerequisiteChecker(c, feats, slot)(unholyDead)).toEqual({ missing: [], manual: [] })
})

it.each(['The Hallowed Dead', 'Hallowed Dead'])('checks only possession of %s for Hallowed Earth', name => {
  const hallowed = entry('feat', name, { prerequisite: "You aren't unholy." }, 1, ['Necromancer'])
  const earth = entry('feat', 'Hallowed Earth', { prerequisite: 'The Hallowed Dead' }, 6, ['Necromancer'])
  const entries = [hallowed, earth]
  const c: Character = { ...base, className: 'Necromancer', level: 8, feats: [selected(name)] }
  expect(featPrerequisiteChecker(c, entries)(earth)).toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...c, feats: [] }, entries)(earth).missing).toEqual(['The Hallowed Dead'])
  expect(featPrerequisiteChecker({ ...c, feats: [selected(name, 8)] }, entries, 6)(earth).missing).toEqual(['The Hallowed Dead'])
  expect(featPrerequisiteChecker(c, entries)(hallowed)).toEqual({ missing: [], manual: [] })
})

it.each([
  ['The Unholy Dead', 'holy', 'Holy', 'The Hallowed Dead'],
  ['The Hallowed Dead', 'unholy', 'Unholy', 'The Unholy Dead'],
] as const)('automatically checks %s against actual sanctification and opposing feat grants', (name, forbidden, sanctification, opposing) => {
  const prerequisite = `You aren\u2019t ${forbidden}.`
  const feat = entry('feat', name, { prerequisite }, 1, ['Necromancer'])
  const c: Character = { ...base, className: 'Necromancer', level: 1 }
  const slot = { key: 'class:1:0', category: 'class' as const, level: 1 }
  expect(featSelectionPrerequisiteChecker(c, [feat], slot)(feat)).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats([feat], c, slot)).toContain(feat)
  expect(featPrerequisiteChecker({ ...c, sanctification }, [feat])(feat))
    .toEqual({ missing: [prerequisite], manual: [] })
  for (const granted of [opposing, opposing.replace(/^The /, '')]) {
    const character = { ...c, feats: [{ ...selected(granted), slot: 'bonus:1:0' }] }
    expect(featPrerequisiteChecker(character, [feat])(feat)).toEqual({ missing: [prerequisite], manual: [] })
    expect(eligibleFeats([feat], character, slot, { includeUnmetPrerequisites: true })).not.toContain(feat)
  }
  const future = { ...c, feats: [selected(opposing, 8)] }
  expect(featPrerequisiteChecker(future, [feat])(feat)).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats([feat], future, slot, { includeUnmetPrerequisites: true })).not.toContain(feat)
  const self = { ...c, feats: [{ ...selected(name), slot: slot.key }] }
  expect(featSelectionPrerequisiteChecker(self, [feat], slot)(feat)).toEqual({ missing: [], manual: [] })
})

it('keeps Vow of Mortal Defiance exclusive with sanctification', () => {
  const vow = entry('feat', 'Vow of Mortal Defiance', { prerequisite: 'You are not sanctified with the holy or unholy trait.' }, 1, ['Exemplar'])
  const soul = entry('feat', 'Sanctified Soul', {}, 1, ['Exemplar'])
  const entries = [vow, soul]
  const slot = { key: 'class:2:0', category: 'class' as const, level: 2 }
  const c: Character = { ...base, className: 'Exemplar', level: 2, feats: [] }
  expect(featPrerequisiteChecker(c, entries)(vow)).toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...c, sanctification: 'Holy' }, entries)(vow).missing).toHaveLength(1)
  expect(featPrerequisiteChecker({ ...c, sanctification: 'Unholy' }, entries)(vow).missing).toHaveLength(1)
  for (const [chosen, blocked] of [[vow, soul], [soul, vow]]) {
    const character = { ...c, feats: [{ ...selected(chosen.name), slot: 'class:1:0', choice: chosen === soul ? 'Holy' : undefined }] }
    expect(eligibleFeats(entries, character, slot, { includeUnmetPrerequisites: true })).not.toContain(blocked)
  }
})

it('uses Sanctified Soul variants for sanctification prerequisites', () => {
  const holy = entry('feat', 'Holy Only', { prerequisite: 'You are holy.' }, 1)
  const unholy = entry('feat', 'Unholy Only', { prerequisite: 'You are unholy.' }, 1)
  const c: Character = { ...base, level: 1, feats: [{ ...selected('Sanctified Soul'), choice: 'Holy' }] }
  expect(featChoiceOptions('Sanctified Soul', c, [], '')).toEqual(['Holy', 'Unholy'])
  expect(featPrerequisiteChecker(c, [holy, unholy])(holy).missing).toEqual([])
  expect(featPrerequisiteChecker(c, [holy, unholy])(unholy).missing).toEqual(['You are unholy.'])
  const fallen = { ...c, feats: [{ ...c.feats[0], choice: 'Unholy' }] }
  expect(featPrerequisiteChecker(fallen, [holy, unholy])(unholy).missing).toEqual([])
  expect(featPrerequisiteChecker(fallen, [holy, unholy])(holy).missing).toEqual(['You are holy.'])
})

it('checks Soul Thief against selected or feat-granted unholy sanctification', () => {
  const soulThief = entry('feat', 'Soul Thief', { prerequisite: 'You are unholy.' }, 20, ['Necromancer', 'Unholy'])
  const unholy = entry('feat', 'The Unholy Dead', { prerequisite: "You aren't holy." }, 1, ['Necromancer'])
  const entries = [soulThief, unholy]
  const c: Character = { ...base, className: 'Necromancer', level: 20 }
  expect(featPrerequisiteChecker(c, entries)(soulThief)).toEqual({ missing: ['You are unholy.'], manual: [] })
  expect(featPrerequisiteChecker({ ...c, sanctification: 'Unholy' }, entries)(soulThief))
    .toEqual({ missing: [], manual: [] })
  for (const name of ['The Unholy Dead', 'Unholy Dead']) {
    expect(featPrerequisiteChecker({ ...c, feats: [selected(name)] }, entries)(soulThief))
      .toEqual({ missing: [], manual: [] })
  }
  expect(featPrerequisiteChecker({ ...c, sanctification: 'Holy' }, entries)(soulThief).missing)
    .toEqual(['You are unholy.'])
})

it.each(['Hellknight Preferment', 'Hellknight Signifer Preferment', 'Hellknight-Errant'])(
  'makes %s exclusive with both other preferment paths, even when browsing unmet prerequisites', name => {
    const feats = ['Hellknight Preferment', 'Hellknight Signifer Preferment', 'Hellknight-Errant']
      .map(name => entry('feat', name, {}, 6, ['Archetype']))
    const c = { ...base, feats: [{ ...selected(name, 6), slot: 'bonus:6:0' }] }
    const slot = { key: 'bonus:12:0', category: 'bonus' as const, level: 12 }
    for (const includeUnmetPrerequisites of [false, true]) {
      expect(eligibleFeats(feats, c, slot, { includeUnmetPrerequisites })).toEqual([])
    }
    expect(featSelectionPrerequisiteChecker(c, feats, { ...slot, key: 'bonus:6:0', level: 6 })(feats.find(feat => feat.name === name)!).missing).toEqual([])
    for (const other of feats.filter(feat => feat.name !== name)) {
      expect(featSelectionPrerequisiteChecker(c, feats, slot)(other).missing.join(' ')).toContain(`cannot be combined with ${name}`)
    }
  })

it('does not recalculate spell grants for unrelated feat and attribute prerequisites', () => {
  const c: Character = { ...base, feats: [selected('Orc Ferocity')] }
  const grants = vi.spyOn(featSpells, 'grantedFeatSpells')
  try {
    expect(check('Orc Ferocity; Strength +2', c, [entry('feat', 'Orc Ferocity')])).toEqual({ missing: [], manual: [] })
    expect(grants).not.toHaveBeenCalled()
    expect(check('focus pool', { ...c, className: 'Champion' })).toEqual({ missing: [], manual: [] })
    expect(grants).toHaveBeenCalled()
  } finally { grants.mockRestore() }
})

it('grants Earned Glory Performance and Impressive Performance only after its taken level', () => {
  const feat = { name: 'Earned Glory', type: 'Ancestry Feat', level: 1, slot: 'ancestry:5:0' }
  const c: Character = { ...base, level: 5, ancestry: 'Human', heritage: 'Aiuvarin', feats: [feat] }
  expect(ranksAt(c, []).Performance).toBe(1)
  expect(automaticFeatGrants(c, [])).toContainEqual({ name: 'Impressive Performance', source: 'Earned Glory', level: 5 })
  expect(additionalSkillCount(c, [])).toBe(additionalSkillCount({ ...c, feats: [] }, []))
  const earlier = { ...c, level: 4 }
  expect(ranksAt(earlier, []).Performance ?? 0).toBe(0)
  expect(automaticFeatGrants(earlier, []).some(grant => grant.source === 'Earned Glory')).toBe(false)
  expect(ranksAt({ ...c, systems: ['sf2e'] }, []).Performance ?? 0).toBe(0)
})

it('recognizes the additional Elf Atavism heritage for prerequisites without discarding Aiuvarin', () => {
  const heritage = entry('heritage', 'Arctic Elf', { ancestry: 'Elf' })
  const c: Character = { ...base, ancestry: 'Human', heritage: 'Aiuvarin',
    feats: [{ name: 'Elf Atavism', type: 'Ancestry Feat', level: 1, choice: 'Arctic Elf' }] }
  expect(check('Arctic Elf heritage', c, [heritage])).toEqual({ missing: [], manual: [] })
  expect(check('Arctic Elf heritage', { ...c, feats: [] }, [heritage]).missing).not.toEqual([])
  expect(check('Arctic Elf heritage', { ...c, feats: [{ ...c.feats[0], takenLevel: 21 }] }, [heritage]).missing).not.toEqual([])
})

it.each<[string, string, string | undefined]>([
  ['Round Ears', 'Deception', undefined],
  ['Sociable', 'Diplomacy', 'Hobnobber'],
])('automates %s training, duplicate replacement tokens and its skill feat', (name, skill, bonus) => {
  const c: Character = { ...base, level: 1, feats: [{ name, type: 'Ancestry Feat', level: 1 }] }
  expect(ranksAt(c, [])[skill]).toBe(1)
  expect(automaticFeatGrants(c, [])).toEqual(bonus ? [{ name: bonus, source: name, level: 1 }] : [])
  const background = entry('background', 'Socialite', { skill })
  const duplicate = { ...c, background: background.name }
  expect(additionalSkillCount(duplicate, [background])).toBe(additionalSkillCount({ ...duplicate, feats: [] }, [background]) + 1)
  expect(skillRankBudget(duplicate, [background]).trained).toBe(1)
  expect(ranksAt({ ...duplicate, skillPicks: ['Crafting'] }, [background])).toMatchObject({ [skill]: 1, Crafting: 1 })
  const earlier = { ...c, feats: [{ ...c.feats[0], takenLevel: 5 }] }
  expect(ranksAt(earlier, [])[skill] ?? 0).toBe(0)
  expect(automaticFeatGrants(earlier, [])).toEqual([])
})

it.each(['class', 'background'] as const)('adds one reusable trained slot when Earned Glory duplicates %s Performance', source => {
  const entries = [entry('class', 'Bard', { skill_proficiency: source === 'class'
    ? 'Trained in Performance, Trained in a number of additional skills equal to 4 plus your Intelligence modifier'
    : 'Trained in a number of additional skills equal to 4 plus your Intelligence modifier' }),
  entry('background', 'Performer', { skill: 'Performance' })]
  const c: Character = { ...base, level: 1, className: 'Bard', background: source === 'background' ? 'Performer' : undefined,
    feats: [{ name: 'Earned Glory', type: 'Ancestry Feat', level: 1 }] }
  expect(additionalSkillCount(c, entries)).toBe(5)
  expect(skillRankBudget(c, entries).trained).toBe(5)
  const spent = { ...c, skillPicks: ['Diplomacy'] }
  expect(ranksAt(spent, entries)).toMatchObject({ Performance: 1, Diplomacy: 1 })
  expect(skillRankBudget(spent, entries).trained).toBe(4)
  const legacy = normalizeConditionalSkillChoices({ ...c, feats: [{ ...c.feats[0], choice: 'Diplomacy' }] }, entries)
  expect(legacy.feats[0].choice).toBeUndefined()
  expect(legacy.skillPicks).toEqual(['Diplomacy'])
  expect(skillRankBudget(legacy, entries).trained).toBe(4)
  expect(ranksAt(legacy, entries)).toMatchObject({ Performance: 1, Diplomacy: 1 })
})

it.each(['class', 'background'] as const)('adds one spendable trained slot when Shiny duplicates %s Performance', source => {
  const data = [
    { ...entry('class', 'Bard', { skill_proficiency: source === 'class'
      ? 'Trained in Performance, Trained in a number of additional skills equal to 4 plus your Intelligence modifier'
      : 'Trained in a number of additional skills equal to 4 plus your Intelligence modifier' }), systems: ['sf2e' as const] },
    { ...entry('background', 'Performer', { skill: 'Performance' }), systems: ['sf2e' as const] },
  ]
  const feat = { name: 'Shiny', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0' }
  const c: Character = { ...base, systems: ['sf2e'], level: 1, className: 'Bard',
    background: source === 'background' ? 'Performer' : undefined, feats: [feat] }
  expect(skillRankBudget(c, data).trained).toBe(5)
  expect(skillRankBudget({ ...c, skillPicks: ['Diplomacy'] }, data).trained).toBe(4)
  const legacy = normalizeConditionalSkillChoices({ ...c, feats: [{ ...feat, choice: 'Diplomacy' }] }, data)
  expect(legacy.skillPicks).toContain('Diplomacy')
  expect(skillRankBudget(legacy, data).trained).toBe(4)
})

it.each(['Champion', 'Envoy', 'Fighter', 'Gunslinger', 'Monk', 'Operative', 'Ranger', 'Rogue', 'Swashbuckler'])(
  'offers Nimble Athlete only with actual expert Athletics for %s', className => {
    const feat = homebrewCharacterOptions([]).find(entry => entry.name === 'Nimble Athlete')!
    const c: Character = { ...base, systems: ['Operative', 'Envoy'].includes(className) ? ['sf2e'] : ['pf2e'],
      className, level: 4, rankOverrides: { Athletics: 2 } }
    const slot = { key: 'class:4:0', category: 'class' as const, level: 4 }
    expect(eligibleFeats([feat], c, slot)).toContain(feat)
    expect(eligibleFeats([feat], { ...c, rankOverrides: {} }, slot)).not.toContain(feat)
    expect(eligibleFeats([feat], c, { ...slot, level: 2 })).not.toContain(feat)
    expect(eligibleFeats([feat], { ...c, className: 'Wizard' }, slot)).not.toContain(feat)
    expect(eligibleFeats([feat], c, { ...slot, category: 'general' })).not.toContain(feat)
  })

it('offers Insightful Outwit only to Rangers with the Outwit edge', () => {
  const feat = homebrewCharacterOptions([]).find(entry => entry.name === 'Insightful Outwit')!
  const c: Character = { ...base, className: 'Ranger', subclass: 'Outwit', level: 1 }
  const slot = { key: 'class:1:0', category: 'class' as const, level: 1 }
  expect(feat).toMatchObject({ source: 'homebrew', level: 1, traits: ['Ranger'] })
  expect(eligibleFeats([feat], c, slot)).toContain(feat)
  expect(eligibleFeats([feat], { ...c, subclass: 'Precision' }, slot)).not.toContain(feat)
  expect(eligibleFeats([feat], { ...c, subclass: undefined }, slot)).not.toContain(feat)
  expect(eligibleFeats([feat], { ...c, className: 'Fighter' }, slot)).not.toContain(feat)
})

it.each([
  ['expert in Athletics', true],
  ['expert in Athletics and Stealth', false],
  ['master in Athletics', false],
  ['trained in Stealth', false],
  ['expert in Sailing Lore', true],
  ['trained in Warfare Lore', false],
  ['expert in one Lore skill', true],
  ['master in one Lore skill', false],
  ['expert in any skill', true],
  ['master in any skill', false],
] as const)('uses actual final-build ranks for %s in earlier slots', (prerequisite, allowed) => {
  const feat = target(prerequisite)
  const c: Character = { ...base, skillPicks: ['Athletics'], skillIncreases: { 15: 'Athletics', 17: 'Sailing Lore' },
    lores: [{ name: 'Sailing Lore', rank: 1 }] }
  const slot = { key: 'class:4:0', category: 'class' as const, level: 4 }
  const before = JSON.stringify(c)
  expect(ranksAt({ ...c, level: 4 }, []).Athletics).toBe(1)
  expect(ranksAt(c, [])).toMatchObject({ Athletics: 2, 'Sailing Lore': 2 })
  expect(eligibleFeats([feat], c, slot).includes(feat)).toBe(allowed)
  expect(JSON.stringify(c)).toBe(before)
})

it.each([['Greywatch', 'Deception'], ['Blackwatch', 'Occultism'], ['Palewatch', 'Religion'], ['Magewatch', 'Arcana']])('does not let %s Initiate qualify through its own skill grant', (watch, skill) => {
  const feat = homebrewCharacterOptions([]).find(entry => entry.name === `${watch} Initiate`)!
  const c: Character = { ...base, className: 'Ranger',
    feats: [{ name: feat.name, type: 'Class Feat', level: 4, slot: 'class:4:0' }] }
  const slot = { key: 'class:4:0', category: 'class' as const, level: 4 }
  expect(ranksAt(c, [feat])[skill]).toBe(2)
  expect(featSelectionPrerequisiteChecker(c, [feat], slot)(feat).missing).toContain(`Trained in ${skill}`)
})

it('uses later allocated skills only in planning mode and leaves other prerequisites strict', () => {
  const previous = getSettings().planSkillPrerequisites
  const c: Character = { ...base, className: 'Ranger', level: 20,
    skillPicks: ['Athletics'], skillIncreases: { 15: 'Athletics' } }
  const nimble = homebrewCharacterOptions([]).find(entry => entry.name === 'Nimble Athlete')!
  const slot = { key: 'class:4:0', category: 'class' as const, level: 4 }
  try {
    updateSettings({ planSkillPrerequisites: true })
    expect(featSelectionPrerequisiteChecker(c, [nimble], slot)(nimble).missing).toEqual([])
    for (const prerequisite of ['legendary in Perception', 'legendary in Fortitude', 'legendary in heavy armor',
      'legendary with martial weapons', 'Strength +4', 'Living Weapon']) {
      expect(featSelectionPrerequisiteChecker(c, [entry('feat', 'Living Weapon')], slot)(target(prerequisite)).missing.length,
        prerequisite).toBeGreaterThan(0)
    }
    expect(featSelectionPrerequisiteChecker({ ...c, level: 2 }, [nimble], slot)(nimble).missing).toContain('expert in Athletics')
    expect(featSelectionPrerequisiteChecker({ ...c, level: 14 }, [nimble], slot)(nimble).missing).toContain('expert in Athletics')
    expect(featSelectionPrerequisiteChecker({ ...c, level: 15 }, [nimble], slot)(nimble).missing).toEqual([])
    updateSettings({ planSkillPrerequisites: false })
    expect(featSelectionPrerequisiteChecker(c, [nimble], slot)(nimble).missing).toContain('expert in Athletics')
    expect(featSelectionPrerequisiteChecker({ ...c, feats: [selected('Swift Swimmer', 9)] }, [nimble], slot)(nimble).missing)
      .toContain('expert in Athletics')
    expect(featSelectionPrerequisiteChecker({ ...c, rankOverrides: { Athletics: 2 } }, [nimble], slot)(nimble).missing).toEqual([])
  } finally { updateSettings({ planSkillPrerequisites: previous }) }
})

it('does not evaluate skill ranks for feat references or armor and weapon prerequisites', () => {
  const ranks = vi.fn(() => ({ Crafting: 1 }))
  const features = vi.fn(() => [])
  const facts: PrerequisiteFacts = {
    className: 'Barbarian', additionalSubclasses: [], orders: [], get features() { return features() }, senses: [],
    feats: [{ name: 'Earlier Technique', level: 1, category: 'class' }, { name: 'Later Technique', level: 2, category: 'class' }],
    abilities: base.abilities,
    armor: { Light: 1 }, weapons: { Martial: 1 }, get ranks() { return ranks() },
  }
  const earlier = entry('feat', 'Earlier Technique', { prerequisite: 'Level 1' }, 1, ['Barbarian'])
  const later = entry('feat', 'Later Technique', { prerequisite: 'Earlier Technique' }, 2, ['Barbarian'])
  const checker = createFeatPrerequisiteChecker([earlier, later], { level: 3, entryIds: [], knownOrders: [], facts: () => facts })
  for (const prerequisite of ['Earlier Technique', 'Later Technique', 'trained in light armor', 'trained with martial weapons']) {
    expect(checker(target(prerequisite))).toEqual({ missing: [], manual: [] })
  }
  expect(features).not.toHaveBeenCalled()
  expect(ranks).not.toHaveBeenCalled()
  expect(checker(target('trained in Crafting')).missing).toEqual([])
  expect(ranks).toHaveBeenCalled()
})

it.each([false, true])('preserves automatic grants when the selected copy has unmet prerequisites (granted: %s)', granted => {
  const earlier = entry('feat', 'Earlier Technique', { prerequisite: 'trained in Crafting' })
  const facts: PrerequisiteFacts = {
    additionalSubclasses: [], orders: [], features: granted ? [earlier.name] : [], senses: [],
    feats: [{ name: earlier.name, level: 1 }], abilities: base.abilities, armor: {}, weapons: {}, ranks: { Crafting: 0 },
  }
  const checker = createFeatPrerequisiteChecker([earlier], { level: 3, entryIds: [], knownOrders: [], facts: () => facts })
  expect(checker(target(earlier.name)).missing).toEqual(granted ? [] : ['trained in Crafting'])
})

it('only builds archetype prerequisite state for archetype candidates', () => {
  const archetype = vi.fn(() => 'Beastmaster')
  const dedication = entry('feat', 'Beastmaster Dedication', { get archetype() { return archetype() } }, 2, ['Archetype', 'Dedication'])
  const followup = entry('feat', 'Rogue Followup', { archetype: 'Rogue' }, 4, ['Archetype'])
  const ordinary = entry('feat', 'Ordinary Class Feat', {}, 4, ['Barbarian'])
  const c: Character = { ...base, feats: [selected(dedication.name, 2)] }
  const checker = featSelectionPrerequisiteChecker(c, [dedication, followup, ordinary],
    { key: 'class:4:0', category: 'class', level: 4 })
  expect(checker(ordinary).missing).toEqual([])
  expect(archetype).not.toHaveBeenCalled()
  expect(checker(followup).missing).toContain('Rogue Dedication')
  expect(archetype).toHaveBeenCalled()
})

it.each(['Cyborg', 'SRO'])('limits Additional Arms for %s while preserving its current slot and the opt-out', trait => {
  const previous = getSettings().singleAdditionalArms
  const arms = { ...entry('feat', 'Additional Arms', { repeatable: true }, 9, [trait]), systems: ['sf2e' as const] }
  const c: Character = { ...base, systems: ['sf2e'], ancestry: trait === 'SRO' ? trait : 'Human',
    heritage: trait === 'Cyborg' ? trait : undefined,
    feats: [{ name: arms.name, type: 'Ancestry Feat', level: 9, slot: 'ancestry:9:0' }] }
  const slot = { key: 'ancestry:13:0', category: 'ancestry' as const, level: 13 }
  try {
    updateSettings({ singleAdditionalArms: true })
    expect(eligibleFeats([arms], { ...c, feats: [] }, slot)).toContain(arms)
    expect(eligibleFeats([arms], c, slot, { includeUnmetPrerequisites: true })).not.toContain(arms)
    expect(eligibleFeats([arms], c, { ...slot, key: 'ancestry:9:0', level: 9 })).toContain(arms)
    expect(featSelectionPrerequisiteChecker(c, [arms], slot)(arms).missing.join()).toContain('only be selected once')
    updateSettings({ singleAdditionalArms: false })
    expect(eligibleFeats([arms], c, slot)).toContain(arms)
    expect(featSelectionPrerequisiteChecker(c, [arms], slot)(arms).missing).toEqual([])
  } finally { updateSettings({ singleAdditionalArms: previous }) }
})

it('optionally limits Distant Telepath while preserving its existing slot', () => {
  const previous = getSettings().singleDistantTelepath
  const feat = { ...entry('feat', 'Distant Telepath', { repeatable: true }, 1, ['Lashunta']), systems: ['sf2e' as const] }
  const c: Character = { ...base, systems: ['sf2e'], ancestry: 'Lashunta',
    feats: [{ name: feat.name, type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0' }] }
  const slot = { key: 'ancestry:5:0', category: 'ancestry' as const, level: 5 }
  try {
    updateSettings({ singleDistantTelepath: true })
    expect(eligibleFeats([feat], { ...c, feats: [] }, slot)).toContain(feat)
    expect(eligibleFeats([feat], c, slot, { includeUnmetPrerequisites: true })).not.toContain(feat)
    expect(eligibleFeats([feat], c, { ...slot, key: 'ancestry:1:0', level: 1 })).toContain(feat)
    expect(featSelectionPrerequisiteChecker(c, [feat], slot)(feat).missing.join()).toContain('only be selected once')
    updateSettings({ singleDistantTelepath: false })
    expect(eligibleFeats([feat], c, slot)).toContain(feat)
    expect(featSelectionPrerequisiteChecker(c, [feat], slot)(feat).missing).toEqual([])
  } finally { updateSettings({ singleDistantTelepath: previous }) }
})

it('limits Augmented Body to one selection or grant unless its house rule is disabled', () => {
  const previous = getSettings().singleAugmentedBody
  onTestFinished(() => updateSettings({ singleAugmentedBody: previous }))
  const feat = { ...entry('feat', 'Augmented Body', { repeatable: true }, 1, ['General']), systems: ['sf2e' as const] }
  const c: Character = { ...base, systems: ['sf2e'], level: 10,
    feats: [{ name: feat.name, type: 'General Feat', level: 1, slot: 'general:3:0' }] }
  const slot = { key: 'general:7:0', category: 'general' as const, level: 7 }
  updateSettings({ singleAugmentedBody: true })
  expect(eligibleFeats([feat], { ...c, feats: [] }, slot)).toContain(feat)
  expect(eligibleFeats([feat], c, slot, { includeUnmetPrerequisites: true })).not.toContain(feat)
  expect(eligibleFeats([feat], c, { ...slot, key: 'general:3:0', level: 3 })).toContain(feat)
  expect(featSelectionPrerequisiteChecker(c, [feat], slot)(feat).missing.join()).toContain('only be selected once')
  const granted = { ...c, feats: [{ name: 'Augmented Dedication', type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }] }
  expect(eligibleFeats([feat], granted, slot)).not.toContain(feat)
  expect(featSelectionPrerequisiteChecker(granted, [feat], slot)(feat).missing.join()).toContain('only be selected once')
  updateSettings({ singleAugmentedBody: false })
  expect(eligibleFeats([feat], c, slot)).toContain(feat)
  expect(eligibleFeats([feat], granted, slot)).toContain(feat)
})

it.each(['Machine Heart', 'Mortal Heart'])('optionally excludes the other Cyborg heart after %s', name => {
  const previous = getSettings().exclusiveCyborgHearts
  const data = ['Machine Heart', 'Mortal Heart'].map(name =>
    ({ ...entry('feat', name, {}, 17, ['Cyborg']), systems: ['sf2e' as const] }))
  const other = data.find(feat => feat.name !== name)!
  const selected = data.find(feat => feat.name === name)!
  const c: Character = { ...base, systems: ['sf2e'], ancestry: 'Human', heritage: 'Cyborg',
    feats: [{ name, type: 'Ancestry Feat', level: 17, slot: 'ancestry:17:0' }] }
  const slot = { key: 'ancestry:19:0', category: 'ancestry' as const, level: 19 }
  try {
    updateSettings({ exclusiveCyborgHearts: true })
    expect(eligibleFeats(data, c, slot, { includeUnmetPrerequisites: true })).not.toContain(other)
    expect(eligibleFeats(data, c, { ...slot, key: 'ancestry:17:0', level: 17 })).toContain(selected)
    expect(featSelectionPrerequisiteChecker(c, data, slot)(other).missing.join()).toContain('cannot be combined')
    updateSettings({ exclusiveCyborgHearts: false })
    expect(eligibleFeats(data, c, slot)).toContain(other)
    expect(featSelectionPrerequisiteChecker(c, data, slot)(other).missing).toEqual([])
  } finally { updateSettings({ exclusiveCyborgHearts: previous }) }
})

it('offers Reduce Reuse Recycle with both prerequisites and grants Monster Crafting', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(starfinderSnapshot)
  const feat = mapAonHit(hits.find(hit => hit._id === 'feats--2946-reduce-reuse-recycle')!, 'sf2e')!
  const dedication = mapAonHit(hits.find(hit => hit._id === 'feats--2942-augmented-dedication')!, 'sf2e')!
  expect(feat.data.grants_feats).toBe('Monster Crafting')
  const entries = [feat, dedication]
  const slot = { key: 'archetype:8:0', category: 'archetype' as const, level: 8 }
  const skilled: Character = { ...base, systems: ['sf2e'], level: 8, rankOverrides: { Survival: 3 } }
  expect(featPrerequisiteChecker(skilled, entries, 8)(feat).missing).toContain('Augmented Dedication')
  const qualified = { ...skilled, feats: [{
    name: dedication.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0',
  }] }
  expect(featPrerequisiteChecker(qualified, entries, 8)(feat)).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats(entries, skilled, slot)).not.toContain(feat)
  expect(eligibleFeats(entries, qualified, slot)).toContain(feat)
  const mechanic: Character = { ...qualified, className: 'Mechanic', skillPicks: ['Survival'],
    rankOverrides: undefined, skillIncreases: { 3: 'Survival', 7: 'Survival' },
    feats: [{ ...qualified.feats[0], slot: 'archetype:2:g83' }] }
  expect(ranksAt(mechanic, entries).Survival).toBe(3)
  expect(featSelectionPrerequisiteChecker(mechanic, entries, slot)(feat)).toEqual({ missing: [], manual: [] })
  expect(eligibleFeats(entries, mechanic, slot)).toContain(feat)
  expect(automaticFeatGrants({ ...qualified, feats: [...qualified.feats, {
    name: feat.name, type: 'Archetype Feat', level: 8, slot: slot.key,
  }] }, entries)).toContainEqual({ name: 'Monster Crafting', source: feat.name, level: 8 })
})

it('offers only the class-system recycling feat and prevents taking both versions', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(starfinderSnapshot)
  const augmented = mapAonHit(hits.find(hit => hit._id === 'feats--2946-reduce-reuse-recycle')!, 'sf2e')!
  const grafted = homebrewCharacterOptions([]).find(feat => feat.id === 'homebrew:grafted-reduce-reuse-recycle')!
  const surgeon = homebrewCharacterOptions([]).find(feat => feat.id === 'homebrew:graft-surgeon')!
  const dedication = homebrewCharacterOptions([]).find(feat => feat.name === 'Grafted Dedication')!
  const augmentedDedication = mapAonHit(hits.find(hit => hit._id === 'feats--2942-augmented-dedication')!, 'sf2e')!
  const klass = (name: string, systems: Character['systems']): ContentEntry =>
    ({ ...entry('class', name), systems })
  const entries = [augmented, grafted, surgeon, dedication, augmentedDedication, klass('Fighter', ['pf2e']), klass('Mechanic', ['sf2e'])]
  const slot = { key: 'archetype:8:0', category: 'archetype' as const, level: 8 }
  const character: Character = { ...base, systems: ['pf2e', 'sf2e'], className: 'Fighter', level: 8,
    rankOverrides: { Survival: 3 }, feats: [
      { name: 'Grafted Dedication', type: 'Archetype Feat', level: 2 },
      { name: 'Augmented Dedication', type: 'Archetype Feat', level: 2 },
    ] }
  const list = (c: Character) => eligibleFeats(entries, c, slot, { includeUnmetPrerequisites: true })
  expect(list(character)).toContain(grafted)
  expect(list(character)).not.toContain(augmented)
  const mechanic = { ...character, className: 'Mechanic' }
  expect(list(mechanic)).toContain(augmented)
  expect(list(mechanic)).not.toContain(grafted)
  expect(list({ ...mechanic, feats: [...mechanic.feats,
    { name: grafted.name, type: 'Archetype Feat', level: 8, slot: 'archetype:6:0' }] })).not.toContain(augmented)
  expect(list({ ...character, feats: [...character.feats,
    { name: augmented.name, type: 'Archetype Feat', level: 8, slot: 'archetype:6:0' }] })).not.toContain(grafted)
  for (const [feat, granted] of [[grafted, 'Monster Crafting'], [surgeon, 'Graft Technician']] as const) {
    const c = { ...character, feats: [...character.feats,
      { name: feat.name, sourceId: feat.id, type: 'Archetype Feat', level: feat.level }] }
    expect(automaticFeatGrants(c, entries)).toContainEqual({ name: granted, source: feat.name, level: feat.level })
    expect(automaticFeatGrants({ ...c, level: feat.level - 1 }, entries))
      .not.toContainEqual(expect.objectContaining({ name: granted, source: feat.name }))
  }
})

it('offers Graft Surge at level 10 with Grafted Dedication', () => {
  const feat = homebrewCharacterOptions([]).find(entry => entry.name === 'Graft Surge')!
  const dedication = homebrewCharacterOptions([]).find(entry => entry.name === 'Grafted Dedication')!
  const slot = { key: 'archetype:10:0', category: 'archetype' as const, level: 10 }
  const c: Character = { ...base, level: 10, feats: [{ name: dedication.name, type: 'Archetype Feat', level: 2 }] }
  expect(eligibleFeats([feat, dedication], c, slot)).toContain(feat)
  expect(eligibleFeats([feat, dedication], { ...c, feats: [] }, slot)).not.toContain(feat)
  expect(eligibleFeats([feat, dedication], c, { ...slot, level: 8 })).not.toContain(feat)
})

it('plans Enhanced Senses from selected sense-granting feats but never its own effects', () => {
  const feat = { ...entry('feat', 'Enhanced Senses', { prerequisite: 'a sense with a listed range' }, 1, ['Ysoki']),
    systems: ['sf2e' as const] }
  const c: Character = { ...base, systems: ['sf2e'], ancestry: 'Ysoki',
    feats: [{ name: 'Enhanced Olfactory System', type: 'Ancestry Feat', level: 1, slot: 'ancestry:5:0' }] }
  const slot = { key: 'ancestry:1:0', category: 'ancestry' as const, level: 1 }
  expect(featSelectionPrerequisiteChecker(c, [feat], slot)(feat))
    .toEqual({ missing: [], manual: [] })
  expect(eligibleFeats([feat], c, slot)).toContain(feat)
  expect(eligibleFeats([feat], { ...c, feats: [] }, slot)).not.toContain(feat)
  expect(featSelectionPrerequisiteChecker(c, [feat], { ...slot, level: 5 })(feat))
    .toEqual({ missing: [], manual: [] })
  const self = { ...feat, data: { ...feat.data, grants_vision: 'Scent (imprecise) 30 feet' } }
  expect(featSelectionPrerequisiteChecker({ ...c, feats: [
    { name: feat.name, type: 'Ancestry Feat', level: 1, slot: slot.key },
  ] }, [self], slot)(self)).toEqual({ missing: ['a sense with a listed range'], manual: [] })
})

it.each([
  ['Low-Light Vision', false], ['Darkvision', false], ['Limited Telepathy 30 feet', false],
  ['Scent (imprecise) 30 feet', true], ['Lifesense (precise) 60 feet', true],
  ['Tremorsense (imprecise) 0 feet', false],
])('recognizes a listed sense range for %s', (vision, qualifies) => {
  const c = { ...base, ancestry: 'Test' }
  expect(check('a sense with a listed range', c, [entry('ancestry', 'Test', { vision })]))
    .toEqual({ missing: qualifies ? [] : ['a sense with a listed range'], manual: [] })
})

it.each([
  ['Maraquoi', 'Dermal Hearing', 30], ['Moyishuu', 'Emotionsense', 20], ['Talphi', 'Scent', 30],
] as const)('uses the native %s sense for Enhanced Senses without granting adopted physiology', (ancestry, sense, feet) => {
  const c: Character = { ...base, systems: ['sf2e'], ancestry, level: 1, feats: [] }
  expect(check('a sense with a listed range', c)).toEqual({ missing: [], manual: [] })
  expect(senses({ ...c, feats: [{ name: 'Enhanced Senses', type: 'Ancestry Feat', level: 1 }] }, []))
    .toContainEqual({ value: `${sense} (imprecise) ${feet + 30} feet`, source: `${ancestry}, Enhanced Senses` })
  expect(check('a sense with a listed range', { ...c, ancestry: 'Human',
    feats: [{ name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: ancestry }] }).missing)
    .toEqual(['a sense with a listed range'])
})

it('requires the Acid Quake heritage for the restricted Fonqugon Enhanced Senses source', () => {
  const feat = { ...entry('feat', 'Enhanced Senses', { prerequisite: 'a sense with a listed range' }, 1, ['Fonqugon']),
    systems: ['sf2e' as const], description: 'Option(s): acid quake fonqugon heritage only' }
  const c: Character = { ...base, systems: ['sf2e'], ancestry: 'Fonqugon', heritage: 'Acid Quake Fonqugon', level: 1, feats: [] }
  const slot = { key: 'ancestry:1:0', category: 'ancestry' as const, level: 1 }
  expect(featSelectionPrerequisiteChecker(c, [feat], slot)(feat)).toEqual({ missing: [], manual: [] })
  expect(featSelectionPrerequisiteChecker({ ...c, heritage: 'Cyborg',
    feats: [{ name: 'Enhanced Olfactory System', type: 'Ancestry Feat', level: 1 }] }, [feat], slot)(feat).missing)
    .toEqual(['acid quake fonqugon heritage'])
})

it('defers compound-name matching regex creation during feat source lookup', () => {
  const entries = [entry('feat', 'Alpha and Beta', {}, 1, ['General'])]
  const NativeRegExp = globalThis.RegExp
  class GuardedRegExp extends NativeRegExp {
    constructor(pattern: string | RegExp, flags?: string) {
      if (typeof pattern === 'string' && pattern.startsWith('(^|[^a-z0-9])')) {
        throw new Error('Compound-name matcher should not be needed for source lookup')
      }
      super(pattern, flags)
    }
  }
  vi.stubGlobal('RegExp', GuardedRegExp)
  try {
    expect(featPrerequisiteSources(entries, { name: 'Alpha and Beta', entryIds: [], category: 'general' })).toEqual(entries)
  } finally {
    vi.unstubAllGlobals()
  }
})

it('checks champion blessing prerequisites at the feat selection level', () => {
  const c: Character = { ...base, className: 'Champion', blessing: 'Blessed Shield',
    feats: [{ ...selected('Second Blessing', 8), choice: 'Blessed Armament' }] }
  expect(check('blessed shield', c, [], 2).missing).toEqual(['blessed shield'])
  expect(check('blessed shield', c, [], 3).missing).toEqual([])
  expect(check('blessed armament', c, [], 7).missing).toEqual(['blessed armament'])
  expect(check('blessed armament', c, [], 8).missing).toEqual([])
  expect(check('blessed swiftness', c).missing).toEqual(['blessed swiftness'])
})

it('grants trained Crafting from Munitions Crafter without lowering existing proficiency', () => {
  const c: Character = { ...base, className: 'Gunslinger', level: 1, feats: [selected('Munitions Crafter')] }
  expect(ranksAt(c, []).Crafting).toBe(1)
  expect(ranksAt({ ...c, rankOverrides: { Crafting: 3 } }, []).Crafting).toBe(3)
  expect(ranksAt({ ...c, level: 0 }, []).Crafting).toBeUndefined()
})

it("grants Officer's Medical Training skills and Battle Medicine at the feat's level", () => {
  const name = "Officer's Medical Training"
  const c: Character = { ...base, className: 'Commander', level: 1, feats: [selected(name)] }
  expect(ranksAt(c, []).Medicine).toBe(1)
  expect(automaticFeatGrants(c, [])).toContainEqual({ name: 'Battle Medicine', source: name, level: 1 })
  expect(check('Battle Medicine', c)).toEqual({ missing: [], manual: [] })
  expect(ranksAt({ ...c, level: 0 }, []).Medicine ?? 0).toBe(0)
  expect(automaticFeatGrants({ ...c, level: 0 }, []).some(grant => grant.name === 'Battle Medicine')).toBe(false)

  const healer = entry('background', 'Healer', { skill: 'Medicine' })
  const already = { ...c, background: 'Healer', feats: [{ ...c.feats[0], choice: 'Society' }] }
  expect(featChoiceOptions(name, already, [healer], 'class:1:0', 0)).toContain('Society')
  expect(featChoiceOptions(name, already, [healer], 'class:1:0', 0)).not.toContain('Medicine')
  expect(ranksAt(already, [healer])).toMatchObject({ Medicine: 1, Society: 1 })
  expect(ranksAt({ ...already, feats: [{ ...already.feats[0], choice: 'Medicine' }] }, [healer]).Society ?? 0).toBe(0)
  expect(ranksAt({ ...already, feats: [] }, [healer]).Society ?? 0).toBe(0)

  const lore = { ...already, lores: [{ name: 'Sailing Lore', rank: 0 }], feats: [{ ...already.feats[0], choice: 'Sailing Lore' }] }
  expect(featChoiceOptions(name, lore, [healer], 'class:1:0', 0)).toContain('Sailing Lore')
  expect(ranksAt(lore, [healer])['Sailing Lore']).toBe(1)
  expect(ranksAt({ ...lore, lores: [] }, [healer])['Sailing Lore']).toBe(1)
  const previous = getSettings()
  try {
    updateSettings({ autoLores: true, autoClassSkills: false })
    expect(ranksAt({ ...lore, level: 7, lores: [] }, [healer])['Sailing Lore']).toBe(3)
  } finally { updateSettings(previous) }
})

it('grants Shield Block from matching class features or the Warpriest doctrine', () => {
  const classes = ['Champion', 'Fighter', 'Druid', 'Inventor', 'Exemplar', 'Commander', 'Guardian', 'Runesmith']
  const features = classes.map(name => ({ ...entry('classFeature', 'Shield Block', { class: name }), id: `shield:${name}` }))
  for (const className of classes) {
    const c = { ...base, level: 1, className }
    expect(automaticFeatGrants(c, features)).toContainEqual({ name: 'Shield Block', source: className, level: 1 })
    expect(check('Shield Block', c, features)).toEqual({ missing: [], manual: [] })
    expect(automaticFeatGrants({ ...c, level: 0 }, features)).not.toContainEqual(expect.objectContaining({ name: 'Shield Block' }))
  }
  const cleric = { ...base, level: 1, className: 'Cleric', subclass: 'Warpriest' }
  expect(automaticFeatGrants(cleric, features)).toContainEqual({ name: 'Shield Block', source: 'Warpriest', level: 1 })
  expect(check('Shield Block', cleric, features)).toEqual({ missing: [], manual: [] })
  expect(automaticFeatGrants({ ...cleric, subclass: 'Cloistered Cleric' }, features))
    .not.toContainEqual(expect.objectContaining({ name: 'Shield Block' }))
  expect(automaticFeatGrants({ ...cleric, systems: ['sf2e'] }, features))
    .not.toContainEqual(expect.objectContaining({ name: 'Shield Block' }))
  const fighter = { ...base, level: 1, className: 'Fighter' }
  const feature = features.find(item => item.data.class === 'Fighter')!
  expect(automaticFeatGrants(fighter, [{ ...feature, id: 'foreign', systems: ['sf2e'] }, feature]))
    .toContainEqual({ name: 'Shield Block', source: 'Fighter', level: 1 })
})

it("recognizes simple-weapon training for Clan's Edge's clan dagger prerequisite", () => {
  const wizard = entry('class', 'Wizard', { attack_proficiency: 'Trained in simple weapons' })
  const clanEdge = entry('feat', "Clan's Edge", { prerequisite: 'Trained in clan daggers' }, 1, ['Dwarf'])
  const dwarf = { ...base, className: 'Wizard', ancestry: 'Dwarf', level: 1 }
  expect(featPrerequisiteChecker(dwarf, [wizard, clanEdge])(clanEdge)).toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker({ ...dwarf, className: 'Witch' }, [clanEdge])(clanEdge))
    .toEqual({ missing: ['Trained in clan daggers'], manual: [] })
})

it('checks champion sanctification and devotion spell prerequisites from actual choices', () => {
  const deity = entry('deity', 'Patron', { divine_font: 'Heal', sanctification: 'holy, unholy' })
  const c: Character = { ...base, className: 'Champion', deity: deity.name, sanctification: 'Holy', devotionSpell: 'Lay on Hands' }
  const entries = [deity]
  expect(championDevotionOptions(c, entries)).toEqual(['Shields of the Spirit', 'Lay on Hands'])
  expect(focusSpells(c, entries)).toMatchObject({ points: 1, spells: [{ name: 'Lay On Hands', source: 'Devotion Spells' }] })
  expect(check('holy', c, entries).missing).toEqual([])
  expect(check('unholy', c, entries).missing).toEqual(['unholy'])
  expect(check("you aren't unholy", c, entries).missing).toEqual([])
  expect(check('devotion spell (_lay on hands_)', c, entries).missing).toEqual([])
  expect(check('_touch of the void_', c, entries).missing).toEqual(['_touch of the void_'])
  expect(check('holy', c).manual).toEqual(['holy'])
  const unsanctified = { ...c, sanctification: undefined, devotionSpell: 'Touch of the Void' as const }
  expect(check('holy', unsanctified, entries).missing).toEqual(['holy'])
  expect(focusSpells(unsanctified, entries).spells).toEqual([])
  expect(check('champion’s aura', c, entries).missing).toEqual([])
  const justice = { ...c, subclass: 'Justice' }
  const resistance = 'champion’s reaction that grants an ally resistance to an enemy’s damage (including the grandeur, justice, liberation, and redemption causes)'
  const strike = 'champion’s reaction that grants extra damage with your Strikes (including the desecration, iniquity, and obedience causes)'
  expect(check(resistance, justice, entries).missing).toEqual([])
  expect(check(strike, justice, entries).missing).toEqual([strike])
  expect(check(resistance, { ...c, subclass: 'Iniquity' }, entries).missing).toEqual([resistance])
  expect(check(resistance, c, entries).manual).toEqual([resistance])
  const oath = entry('feat', 'Oath', {}, 2, ['Champion', 'Oath'])
  const sworn = { ...c, feats: [selected('Oath', 2)] }
  expect(check('Any feat with the oath trait', sworn, [oath], 1).missing).toHaveLength(1)
  expect(check('Any feat with the oath trait', sworn, [oath], 2).missing).toEqual([])
})

it.each(['Champion', 'Cleric'])('checks Holy Light against the %s deity rather than personal sanctification', className => {
  const holyLight = entry('feat', 'Holy Light', { prerequisite: 'you follow a good-aligned deity' }, 10, ['Champion', 'Cleric'])
  const c: Character = { ...base, className, deity: 'Patron', sanctification: 'Holy' }
  const slot = { key: 'class:10:0', category: 'class' as const, level: 10 }
  for (const alignment of ['LG', 'NG', 'CG', 'LE', 'NE', 'CE', 'LN', 'N', 'CN']) {
    const deity = entry('deity', c.deity!, { alignment, sanctification: 'holy, unholy' })
    const entries = [deity, holyLight]
    const allowed = alignment.endsWith('G')
    expect(featPrerequisiteChecker(c, entries)(holyLight))
      .toEqual({ missing: allowed ? [] : ['you follow a good-aligned deity'], manual: [] })
    expect(eligibleFeats(entries, c, slot).includes(holyLight)).toBe(allowed)
    expect(eligibleFeats(entries, { ...c, sanctification: undefined }, slot).includes(holyLight)).toBe(allowed)
  }
  expect(featPrerequisiteChecker({ ...c, deity: undefined }, [holyLight])(holyLight).missing)
    .toEqual(['you follow a good-aligned deity'])
  expect(featPrerequisiteChecker(c, [holyLight])(holyLight))
    .toEqual({ missing: [], manual: ['you follow a good-aligned deity'] })
})

it('requires Fiendsbane Oath and its good tenets for Banishing Blow', () => {
  const oath = entry('feat', 'Fiendsbane Oath', { prerequisite: 'tenets of good' }, 2, ['Champion', 'Oath'])
  const blow = entry('feat', 'Banishing Blow', { prerequisite: oath.name }, 20, ['Champion'])
  const entries = [oath, blow]
  const c: Character = { ...base, className: 'Champion', subclass: 'Justice', feats: [selected(oath.name, 2)] }
  const slot = { key: 'class:20:0', category: 'class' as const, level: 20 }
  expect(eligibleFeats(entries, c, slot)).toContain(blow)
  expect(featPrerequisiteChecker({ ...c, feats: [] }, entries)(blow))
    .toEqual({ missing: [oath.name], manual: [] })
  for (const subclass of ['Obedience', 'Tyrant']) {
    const tyrant = { ...c, subclass, legacyTenetsOfGood: true }
    expect(featPrerequisiteChecker(tyrant, entries)(blow)).toEqual({ missing: ['tenets of good'], manual: [] })
    expect(eligibleFeats(entries, tyrant, slot)).not.toContain(blow)
  }
})

it.each([
  ['Lasting Doubt', 'redeemer cause', 'Redemption', 'Redeemer'],
  ['Liberating Stride', 'liberator cause', 'Liberation', 'Liberator'],
])('checks %s automatically for remastered and legacy Champion causes', (name, prerequisite, remastered, legacy) => {
  const feat = entry('feat', name, { prerequisite }, 12, ['Champion'])
  const evaluate = (className: string, subclass?: string) =>
    featPrerequisiteChecker({ ...base, className, subclass }, [feat])(feat)
  for (const cause of [remastered, legacy]) expect(evaluate('Champion', cause)).toEqual({ missing: [], manual: [] })
  for (const cause of ['Justice', 'Grandeur', 'Redemption', 'Liberation', undefined].filter(cause => cause !== remastered))
    expect(evaluate('Champion', cause)).toEqual({ missing: [prerequisite], manual: [] })
  expect(evaluate('Fighter', remastered)).toEqual({ missing: [prerequisite], manual: [] })
})

it('treats Reactive Strike as the legacy Attack of Opportunity prerequisite at its acquisition level', () => {
  const reactive = entry('feat', 'Reactive Strike', {}, 6, ['Champion'])
  const stance = entry('feat', 'Impassable Wall Stance', { prerequisite: 'Attack of Opportunity' }, 8, ['Champion'])
  const fighterStrike = entry('classFeature', 'Reactive Strike', { class: 'Fighter' }, 1)
  const entries = [reactive, stance, fighterStrike]
  const champion: Character = { ...base, className: 'Champion', feats: [selected('Reactive Strike', 6)] }
  expect(featPrerequisiteChecker(champion, entries, 8)(stance)).toEqual({ missing: [], manual: [] })
  expect(featPrerequisiteChecker(champion, entries, 5)(stance).missing).toEqual(['Attack of Opportunity'])
  expect(featPrerequisiteChecker({ ...champion, feats: [] }, entries, 8)(stance).missing).toEqual(['Attack of Opportunity'])
  expect(featPrerequisiteChecker({ ...base, className: 'Fighter', feats: [] }, entries, 8)(stance))
    .toEqual({ missing: [], manual: [] })
})

it('maps Champion causes to Tenets of Good and Evil prerequisites', () => {
  const c: Character = { ...base, className: 'Champion', subclass: 'Justice' }
  const good = entry('feat', 'Esoteric Oath', { prerequisite: 'tenets of good' }, 2, ['Champion', 'Oath'])
  const evil = entry('feat', 'Evil Oath', { prerequisite: 'tenets of evil' }, 2, ['Champion', 'Oath'])
  const evaluate = (character: Character, feat: ContentEntry, level = character.level) =>
    featPrerequisiteChecker(character, [feat], level)(feat)
  for (const cause of ['Justice', 'Grandeur', 'Liberation', 'Redemption', 'Paladin', 'Redeemer', 'Liberator']) {
    expect(evaluate({ ...c, subclass: cause }, good)).toEqual({ missing: [], manual: [] })
    expect(evaluate({ ...c, subclass: cause }, evil)).toEqual({ missing: ['tenets of evil'], manual: [] })
  }
  for (const cause of ['Desecration', 'Iniquity', 'Obedience', 'Desecrator', 'Antipaladin', 'Tyrant']) {
    expect(evaluate({ ...c, subclass: cause }, evil)).toEqual({ missing: [], manual: [] })
    expect(evaluate({ ...c, subclass: cause }, good)).toEqual({ missing: ['tenets of good'], manual: [] })
  }
  expect(evaluate({ ...c, subclass: undefined }, good)).toEqual({ missing: [], manual: ['tenets of good'] })
  expect(evaluate({ ...c, subclass: undefined, legacyTenetsOfGood: true }, good)).toEqual({ missing: [], manual: [] })
  expect(evaluate({ ...c, legacyTenetsOfGood: true }, good, 0)).toEqual({ missing: [], manual: ['tenets of good'] })
  expect(evaluate({ ...c, className: 'Fighter', legacyTenetsOfGood: true }, good)).toEqual({ missing: [], manual: ['tenets of good'] })
  expect(evaluate(JSON.parse(JSON.stringify({ ...c, subclass: undefined, legacyTenetsOfGood: true })), good))
    .toEqual({ missing: [], manual: [] })
})

it('requires a master skill for Exceptional Artisan and restricts its bonus feat to the selected skill', () => {
  const c: Character = { ...base, systems: ['sf2e'], level: 9, ancestry: 'Orc', rankOverrides: { Crafting: 3 },
    feats: [{ name: 'Exceptional Artisan', type: 'Ancestry Feat', level: 9, choice: 'Crafting', slot: 'ancestry:9:0' }] }
  expect(check('master in at least one skill', c).missing).toEqual([])
  expect(check('master in at least one skill', { ...c, rankOverrides: {} }).missing).toHaveLength(1)
  expect(featChoiceOptions('Exceptional Artisan', c, [], c.feats[0].slot!)).toEqual(['Crafting'])
  expect(automaticFeatGrants(c, [])).toContainEqual({ name: 'Assurance', source: 'Exceptional Artisan (Crafting)', level: 9 })
  const slot = plannedSlots(c).find(candidate => candidate.grantedBy === 'Exceptional Artisan')!
  const skillFeat = (name: string, skill: string): ContentEntry => ({ ...entry('feat', name, { skill }, 1, ['General', 'Skill']), systems: ['sf2e'] })
  expect(eligibleFeats([skillFeat('Quick Repair', 'Crafting'), skillFeat('Quick Squeeze', 'Acrobatics')], c, slot)
    .map(feat => feat.name)).toEqual(['Quick Repair'])
  expect(eligibleFeats([skillFeat('Quick Repair', 'Crafting')], { ...c, rankOverrides: {} }, slot)).toEqual([])
})

it('grants both prescient feats at the level Predictive Purchase is taken', () => {
  const previous = getSettings().pathfinderAgent
  updateSettings({ pathfinderAgent: false })
  onTestFinished(() => updateSettings({ pathfinderAgent: previous }))
  const c: Character = { ...base, level: 10, feats: [selected('Predictive Purchase', 10)] }
  expect(automaticFeatGrants(c, [])).toEqual(expect.arrayContaining([
    { name: 'Prescient Planner', source: 'Predictive Purchase', level: 10 },
    { name: 'Prescient Consumable', source: 'Predictive Purchase', level: 10 },
  ]))
  expect(automaticFeatGrants({ ...c, level: 9 }, [])).toEqual([])
})

it('grants both prescient feats from Rogue Predictive Purchase at the archetype selection level', () => {
  const c: Character = { ...base, systems: ['pf2e', 'sf2e'], className: 'Ranger', level: 20,
    feats: [{ name: 'Predictive Purchase (Rogue)', type: 'Dedication Feat', level: 8, slot: 'archetype:16:4' }] }
  const grants = automaticFeatGrants(c, []).filter(feat => feat.source === 'Predictive Purchase (Rogue)')
  expect(grants).toEqual([
    { name: 'Prescient Planner', source: 'Predictive Purchase (Rogue)', level: 16 },
    { name: 'Prescient Consumable', source: 'Predictive Purchase (Rogue)', level: 16 },
  ])
  expect(featSectionGrants(c, [], ['general']).automaticFeats.map(({ name, source, level }) => ({ name, source, level })))
    .toEqual(grants)
  expect(automaticFeatGrants({ ...c, level: 15 }, []).some(feat => feat.source === 'Predictive Purchase (Rogue)')).toBe(false)
  expect(automaticFeatGrants({ ...c, systems: ['sf2e'] }, []).some(feat => feat.source === 'Predictive Purchase (Rogue)')).toBe(false)
  const legacy = { ...c, feats: [{ name: 'Advanced Trickery', type: 'Dedication Feat', level: 6,
    slot: 'archetype:16:4', choice: 'Predictive Purchase (Rogue)' }] }
  expect(automaticFeatGrants(legacy, []).filter(feat => feat.source === 'Predictive Purchase (Rogue)')).toEqual(grants)
})

it('recognizes the automatic Pathfinder Agent dedication for prerequisites and dedication limits', () => {
  const previous = getSettings()
  updateSettings({ pathfinderAgent: true, ignoreArchetypeFeatMinimums: false, planSkillPrerequisites: false })
  onTestFinished(() => updateSettings(previous))
  const dedication = entry('feat', 'Pathfinder Agent Dedication', { archetype: 'Pathfinder Agent' }, 2, ['Archetype', 'Dedication'])
  const followup = entry('feat', 'Thorough Reports', { archetype: 'Pathfinder Agent', prerequisite: 'Pathfinder Agent Dedication' }, 4, ['Archetype'])
  const other = entry('feat', 'Medic Dedication', { archetype: 'Medic' }, 2, ['Archetype', 'Dedication'])
  const entries = [dedication, followup, other]
  const c: Character = { ...base, className: 'Fighter', level: 4, feats: [] }
  const slot = { key: 'archetype:4:0', category: 'archetype' as const, level: 4 }
  expect(featPrerequisiteChecker(c, entries)(followup).missing).toEqual([])
  expect(featPrerequisiteChecker(c, entries, 1)(followup).missing).toContain('Pathfinder Agent Dedication')
  expect(featSelectionPrerequisiteChecker(c, entries, slot)(other).missing)
    .toContain('2 more Pathfinder Agent archetype feats before another dedication')
  updateSettings({ pathfinderAgent: false })
  expect(featPrerequisiteChecker(c, entries)(followup).missing).toContain('Pathfinder Agent Dedication')
})

it('shows Predictive Purchase grants in General Feats, matching their official traits', () => {
  const c: Character = { ...base, className: 'Investigator', level: 10, feats: [selected('Predictive Purchase', 6)] }
  const entries = [
    entry('feat', 'Predictive Purchase', { class: 'Investigator' }, 6, ['Investigator']),
    entry('feat', 'Prescient Planner', {}, 3, ['General']),
    entry('feat', 'Prescient Consumable', {}, 7, ['General']),
  ]
  expect(featSectionGrants(c, entries, ['general']).automaticFeats.map(feat => feat.name))
    .toEqual(['Prescient Planner', 'Prescient Consumable'])
  expect(featSectionGrants(c, entries, ['skill']).automaticFeats).toEqual([])
})

it('enforces the Rogue sneak attack dice prerequisite at the selection level', () => {
  const c: Character = { ...base, className: 'Rogue' }
  expect(check('sneak attack 2d6', c, [], 4).missing).toEqual(['sneak attack 2d6'])
  expect(check('sneak attack 2d6', c, [], 5).missing).toEqual([])
  const archetype: Character = { ...base, className: 'Fighter', level: 10,
    feats: [selected('Rogue Dedication', 2), selected('Sneak Attacker', 4)] }
  expect(check('sneak attack 2d6', archetype, []).missing).toEqual(['sneak attack 2d6'])
  expect(check('sneak attack', archetype, [], 4).missing).toEqual([])
  expect(check('sneak attack', archetype, [], 3).missing).toEqual(['sneak attack'])
  expect(check('sneak attack', { ...archetype, feats: [archetype.feats[0]] }, []).missing).toEqual(['sneak attack'])
  const shadow: Character = { ...archetype, feats: [selected('Shadow Sneak Attack', 8)] }
  expect(check('sneak attack', shadow, [], 8).missing).toEqual([])
  expect(check('sneak attack 2d6', shadow, [], 8).missing).toEqual(['sneak attack 2d6'])
})

it('checks proficiency in sawtooth sabers, including weapon familiarity', () => {
  const saber = entry('weapon', 'Sawtooth Saber', { weapon_category: 'Advanced' }, 0)
  const rogue = entry('class', 'Rogue', { attack_proficiency: 'Trained in martial weapons' })
  const c: Character = { ...base, className: 'Rogue', level: 8 }
  expect(check('trained in sawtooth sabers', c, [saber, rogue]).missing).toEqual(['trained in sawtooth sabers'])
  const trained = { ...c, feats: [{ ...selected('Weapon Proficiency'), choice: 'Sawtooth Saber' }] }
  expect(check('trained in sawtooth sabers', trained, [saber, rogue]).missing).toEqual([])
  expect(check('trained in sawtooth sabers', c, [rogue]).manual).toEqual(['trained in sawtooth sabers'])
})

it('plans Sawtooth Grapple using later selected sawtooth saber proficiency', () => {
  const saber = entry('weapon', 'Sawtooth Saber', { weapon_category: 'Advanced' }, 0)
  const rogue = entry('class', 'Rogue', { attack_proficiency: 'Trained in martial weapons' })
  const grapple = entry('feat', 'Sawtooth Grapple', { prerequisite: 'trained in sawtooth sabers' }, 8, ['Rogue'])
  const proficiency = entry('feat', 'Weapon Proficiency', {}, 1, ['General'])
  const entries = [saber, rogue, grapple, proficiency]
  const slot = { category: 'class' as const, key: 'class:8:0', level: 8 }
  const c: Character = { ...base, className: 'Rogue', level: 8,
    feats: [{ ...selected('Weapon Proficiency', 10), type: 'General Feat', choice: 'Sawtooth Saber' }] }
  expect(featPrerequisiteChecker(c, entries)(grapple).missing).toContain('trained in sawtooth sabers')
  expect(featSelectionPrerequisiteChecker(c, entries, slot)(grapple).missing).toEqual([])
  expect(eligibleFeats(entries, c, slot)).toContain(grapple)
  expect(featSelectionPrerequisiteChecker({ ...c, feats: [] }, entries, slot)(grapple).missing)
    .toContain('trained in sawtooth sabers')
  const martial = { ...c, level: 11, feats: [selected('Martial Experience', 5)] }
  expect(featPrerequisiteChecker(martial, entries, 8)(grapple).missing).toContain('trained in sawtooth sabers')
  expect(featPrerequisiteChecker(martial, entries)(grapple).missing).toEqual([])
  expect(featSelectionPrerequisiteChecker(martial, entries, slot)(grapple).missing).toEqual([])
  expect(eligibleFeats(entries, martial, slot)).toContain(grapple)
  expect(featSelectionPrerequisiteChecker({ ...martial, level: 10 }, entries, slot)(grapple).missing)
    .toContain('trained in sawtooth sabers')
  expect(featSelectionPrerequisiteChecker({ ...martial, feats: [] }, entries, slot)(grapple).missing)
    .toContain('trained in sawtooth sabers')
})

it('checks proficiency in a selected Hellknight order favored weapon without requiring ownership', () => {
  const weapons = [
    entry('weapon', 'Mace', { weapon_category: 'Simple' }, 0),
    entry('weapon', 'Whip', { weapon_category: 'Martial' }, 0),
    entry('weapon', 'Scourge', { weapon_category: 'Martial' }, 0),
    entry('weapon', 'Flail', { weapon_category: 'Martial' }, 0),
    entry('weapon', 'Spiked Chain', { weapon_category: 'Martial' }, 0),
  ]
  const wizard = entry('class', 'Wizard', { attack_proficiency: 'Expert in simple weapons, Trained in martial weapons' })
  const dedication = { name: 'Hellknight Dedication', type: 'Archetype Feat', level: 2, choice: 'Order of the Scourge' }
  const c: Character = { ...base, className: 'Wizard', level: 12, feats: [dedication], weapons: [] }
  const requirement = "expert in at least one of your order's favored weapons"
  expect(check(requirement, c, [wizard, ...weapons])).toEqual({ missing: [], manual: [] })
  const chain = { ...c, feats: [{ ...dedication, choice: 'Order of the Chain' }] }
  expect(check(requirement, chain, [wizard, ...weapons]).missing).toEqual([requirement])
  expect(check("trained in your order's favored weapon", chain, [wizard, ...weapons])).toEqual({ missing: [], manual: [] })
  expect(check(requirement, c, [wizard, ...weapons.filter(weapon => weapon.name !== 'Mace')]).manual).toEqual([requirement])
  expect(check(requirement, { ...c, feats: [] }, [wizard, ...weapons]).manual).toEqual([requirement])
  expect(check(requirement, { ...c, feats: [{ ...dedication, choice: 'Order of the Crucible' }] }, [wizard, ...weapons]).manual).toEqual([requirement])
  expect(check(requirement, { ...c, level: 1 }, [wizard, ...weapons]).manual).toEqual([requirement])
})

it('grants Free Heart background skills and feat without its attribute boosts', () => {
  const background = entry('background', 'Performer', { skill: 'Performance, Theater Lore', feat: 'Fascinating Performance', ability: 'Charisma' })
  const rare = entry('background', 'Secret', { rarity: 'rare' })
  const klass = entry('class', 'Bard', { skill_proficiency: 'Trained in Performance' })
  const c: Character = { ...base, level: 1, className: 'Bard', ancestry: 'Elf',
    feats: [{ ...selected('Free Heart'), choice: 'Performer' }] }
  const entries = [background, rare, klass]
  expect(featChoiceOptions('Free Heart', c, entries, '')).toEqual(['Performer'])
  expect(ranksAt(c, entries)).toMatchObject({ Performance: 1, 'Theater Lore': 1 })
  expect(automaticFeatGrants(c, entries)).toContainEqual({ name: 'Fascinating Performance', source: 'Free Heart (Performer)', level: 1 })
  expect(additionalSkillCount(c, entries)).toBe(additionalSkillCount({ ...c, feats: [] }, entries) + 1)
  expect(ranksAt({ ...c, level: 0 }, entries)['Theater Lore']).toBeUndefined()
})

it('preserves legacy longevity choices as regular proficiency for prerequisites', () => {
  const c: Character = { ...base, level: 9, ancestry: 'Elf', skillPicks: ['Athletics'], feats: [
    { ...selected('Ancestral Longevity', 5), choice: 'Acrobatics' },
    { ...selected('Expert Longevity', 9), choice: 'Athletics' },
  ] }
  expect(dailyLongevityRanks(c, [])).toMatchObject({ Acrobatics: 1, Athletics: 2 })
  expect(ranksAt(c, []).Acrobatics).toBe(1)
  expect(check('trained in Acrobatics', c).missing).toEqual([])
  expect(check('expert in Athletics', c).missing).toEqual([])
  expect(ranksAt(c, [], 5).Acrobatics).toBeUndefined()
  expect(ranksAt(c, [], 9).Athletics).toBe(1)
  expect(dailyLongevityRanks({ ...c, level: 8 }, []).Athletics).toBe(1)
  expect(dailyLongevityRanks({ ...c, feats: [c.feats[1]] }, []).Athletics).toBe(2)
})

it.each(['Celestial Form', 'Fiendish Form'])('%s grants darkvision even when flight is disabled', name => {
  const c: Character = { ...base, level: 18, feats: [selected(name, 18)] }
  expect(senses(c, [])).toContainEqual({ value: 'Darkvision', source: name })
  expect(senses({ ...c, level: 17 }, [])).toEqual([])
})

it('grants Greater Darkvision from Defy the Darkness', () => {
  const c: Character = { ...base, ancestry: 'Dwarf', level: 5, feats: [selected('Defy the Darkness', 5)] }
  const sensesForCharacter = senses(c, [])
  expect(sensesForCharacter).toContainEqual({ value: 'Greater Darkvision', source: 'Defy the Darkness' })
  expect(sensesForCharacter).not.toContainEqual(expect.objectContaining({ value: 'Darkvision' }))
})

it('grants Adopted Ancestry (Orc) from Orc Kinship and applies Orc ancestry feat access', () => {
  const c: Character = { ...base, ancestry: 'Dwarf', level: 1, feats: [selected('Orc Kinship', 1)] }
  expect(automaticFeatGrants(c, [])).toContainEqual({
    name: 'Adopted Ancestry', choice: 'Orc', source: 'Orc Kinship', level: 1,
  })
  expect(ancestryFeatTraits(c)).toContain('orc')
  expect(ancestryFeatTraits({ ...c, level: 0 })).not.toContain('orc')
})

it('suggests exact General and Skill feat prerequisites for this class and ancestry without confusing longer feat names', () => {
  const titan = entry('feat', 'Titan Wrestler', {}, 1, ['General', 'Skill'])
  const diehard = entry('feat', 'Diehard', {}, 1, ['General'])
  const advanced = entry('feat', 'Greater Titan Wrestler', {}, 8, ['Fighter'])
  const data = [
    titan, diehard, advanced,
    entry('feat', 'The Harder They Fall (Ranger)', { prerequisite: 'Titan Wrestler' }, 8, ['Ranger']),
    entry('feat', 'Ancestral Resolve', { prerequisite: 'Diehard; expert in Survival' }, 9, ['Human']),
    entry('feat', 'Adopted Resolve', { prerequisite: 'Diehard' }, 9, ['Dwarf']),
    entry('feat', 'Other Class', { prerequisite: 'Titan Wrestler' }, 8, ['Rogue']),
    entry('feat', 'Not the Same Prerequisite', { prerequisite: advanced.name }, 10, ['Ranger']),
    { ...entry('feat', 'Deleted', { prerequisite: 'Titan Wrestler' }, 1, ['Ranger']), deleted: true },
    entry('feat', 'Descriptive Mention', {}, 1, ['Ranger']),
  ]
  data[data.length - 1].description = 'Titan Wrestler is useful but not required.'
  const context = { className: 'Ranger', ancestryTraits: ['Human'] }
  const suggestions = featPrerequisiteSuggestions(data, context)
  expect(suggestions.get(titan.name)).toEqual(['The Harder They Fall (Ranger)'])
  expect(suggestions.get(diehard.name)).toEqual(['Ancestral Resolve'])
  expect(suggestions.has(advanced.name)).toBe(false)
  expect(featPrerequisiteSuggestions(data, { ...context, ancestryTraits: ['Dwarf'] }).get(diehard.name)).toEqual(['Adopted Resolve'])
  expect(featPrerequisiteSuggestions(data, { ...context, className: 'Rogue' }).get(titan.name)).toEqual(['Other Class'])
  expect(featPrerequisiteSuggestions(data, { ...context, knownFeats: ['Titan Wrestler'] }).has(titan.name)).toBe(false)
  expect(featPrerequisiteSuggestions(data, { ancestryTraits: ['Dwarf', 'Human'] }).get(diehard.name))
    .toEqual(['Adopted Resolve', 'Ancestral Resolve'])
  expect(featPrerequisiteSuggestions(data, { ancestryTraits: ['human', 'dwarf'], knownFeats: ['DIEHARD'] }).has(diehard.name))
    .toBe(false)
  expect(featPrerequisiteSuggestions(data, { ancestryTraits: ['Human'] }).get(diehard.name)).toEqual(['Ancestral Resolve'])
  expect(featPrerequisiteSuggestions(data, { ancestryTraits: [] }).size).toBe(0)
})

describe('shared prerequisite enforcement', () => {
  let previousPlanning: boolean
  beforeEach(() => {
    previousPlanning = getSettings().planSkillPrerequisites
    updateSettings({ planSkillPrerequisites: false })
  })
  afterEach(() => updateSettings({ planSkillPrerequisites: previousPlanning }))
  it('does not resolve ancestry skill sources for unrelated selected feats', () => {
    const character: Character = { ...base, systems: ['sf2e'], ancestry: 'Human',
      feats: Array.from({ length: 100 }, (_, index) => selected(`Unrelated feat ${index}`)) }
    const source = vi.spyOn(featChoices, 'selectedFeatEntry')
    try {
      automaticFeatGrants(character, [])
      expect(source.mock.calls.filter(([, , name]) => name.startsWith('Unrelated feat'))).toHaveLength(0)
    } finally { source.mockRestore() }
  })
  it.each(['Orc', 'Human'])('resolves the legacy selected Orc Rugged Survivalist in a mixed catalog for %s', ancestry => {
    const pathfinder = entry('feat', 'Rugged Survivalist', { archetype: 'Swordmaster' }, 7, ['Archetype', 'Skill'])
    const starfinder: ContentEntry = { ...pathfinder, id: 'sf-rugged', systems: ['sf2e'], traits: ['Orc'], level: 9 }
    const character: Character = { ...base, systems: ['pf2e', 'sf2e'], ancestry, entryIds: [starfinder.id],
      feats: [
        ...(ancestry === 'Human' ? [{ name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: 'Orc' }] : []),
        { name: 'Rugged Survivalist', type: 'Ancestry Feat', level: 9, slot: 'ancestry:9:0' },
      ] }
    expect(automaticFeatGrants(character, [pathfinder, starfinder]))
      .toContainEqual({ name: 'Forager', source: 'Rugged Survivalist', level: 9 })
    expect(automaticFeatGrants({ ...character, entryIds: [pathfinder.id] }, [pathfinder, starfinder])
      .some(grant => grant.name === 'Forager')).toBe(false)
  })
  it.each([
    ['Cite the Deep Lore', 'Society', 'Blend In', 'Elf'],
    ["Diplomat's Facade", 'Deception', 'Lie to Me', 'Elf'],
    ['Broken Hand Technique', 'Athletics', 'Titan Wrestler', 'Orc'],
    ['Spelunker', 'Acrobatics', 'Quick Squeeze', 'Orc'],
    ['Rugged Survivalist', 'Survival', 'Forager', 'Orc'],
  ])('keeps %s effects available through Adopted Ancestry', (name, skill, bonus, ancestry) => {
    const character: Character = { ...base, systems: ['sf2e'], ancestry: 'Human',
      feats: [{ name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: ancestry }, selected(name)] }
    if (name !== 'Rugged Survivalist') expect(ranksAt(character, [])[skill]).toBe(1)
    expect(automaticFeatGrants(character, [])).toContainEqual({ name: bonus, source: name, level: 1 })
  })
  it('uses the selected adopted Ancestral Skills variant for skills and ancestry Lore', () => {
    const native = { ...entry('feat', 'Ancestral Skills', {}, 1, ['Human']), id: 'human-skills',
      systems: ['sf2e' as const], description: 'Option(s): Diplomacy, Society' }
    const adopted = { ...native, id: 'elf-skills', traits: ['Elf'], description: 'Option(s): Arcana, Nature' }
    const character: Character = { ...base, systems: ['sf2e'], ancestry: 'Human', entryIds: [adopted.id],
      feats: [
        { name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: 'Elf' },
        { name: 'Ancestral Skills', type: 'Ancestry Feat', level: 1, sourceId: adopted.id },
      ] }
    const entries = [native, adopted]
    expect(ranksAt(character, entries)).toMatchObject({ Arcana: 1, Nature: 1, 'Elf Lore': 4 })
    expect(ranksAt(character, entries).Diplomacy ?? 0).toBe(0)
    expect(featLores(character, entries)).toEqual(['Elf Lore'])
    expect(automaticFeatGrants(character, entries)).toContainEqual({
      name: 'Additional Lore', choice: 'Elf', source: 'Ancestral Skills', level: 1,
    })
    const legacy = { ...character, feats: character.feats.map(feat => ({ ...feat, sourceId: undefined })) }
    expect(featLores(legacy, entries)).toEqual(['Elf Lore'])
    const lore = { ...adopted, name: 'Elven Lore', id: 'elven-lore',
      description: 'You become trained in Arcana and Nature. You gain the Additional Lore general feat for Elf Lore.' }
    const withLore = { ...character, feats: [...character.feats.filter(feat => feat.name !== 'Ancestral Skills'), selected(lore.name)] }
    expect(ranksAt(withLore, [native, adopted, lore])).toMatchObject({ Arcana: 1, Nature: 1, 'Elf Lore': 4 })
    const eligible = eligibleFeats([native, adopted, lore], { ...withLore, feats: withLore.feats.slice(0, 1) },
      { key: 'ancestry:1:0', category: 'ancestry', level: 1 })
    expect(eligible).toContain(native)
    expect(eligible).not.toContain(adopted)
  })
  it('applies adopted climb and the selected burrowing variant without granting native ancestry statistics', () => {
    const slow = { ...entry('feat', 'Burrowing Specialist', {}, 9, ['Ysoki']), id: 'ysoki-burrow',
      systems: ['sf2e' as const], description: 'Option(s): 10 feet' }
    const fast = { ...slow, id: 'talphi-burrow', traits: ['Talphi'], description: 'Option(s): 25 feet' }
    const character: Character = { ...base, systems: ['pf2e', 'sf2e'], ancestry: 'Human',
      feats: [
        { name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: 'Elf' },
        { name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: 'Talphi' },
        { name: 'Tree Climber', type: 'Ancestry Feat', level: 1 },
        { name: 'Burrowing Specialist', type: 'Ancestry Feat', level: 9, sourceId: fast.id },
      ] }
    expect(movementSpeeds(character, [slow, fast])).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: 'Climb', feet: 25, source: 'Tree Climber' }),
      expect.objectContaining({ name: 'Burrow', feet: 25, source: 'Burrowing Specialist' }),
    ]))
    expect(senses({ ...character, feats: character.feats.slice(0, 2) }, [])).toEqual([])
  })
  it('grants fixed resistances from ancestry feats', () => {
    const character: Character = { ...base, level: 10, feats: [{ name: 'Skeletal Resistance', type: 'Ancestry Feat', level: 9 }] }
    expect(resistances(character, [])).toEqual(expect.arrayContaining([
      expect.objectContaining({ damage: 'Slashing', value: 2, source: 'Skeletal Resistance' }),
    ]))
  })
  it('grants passive ancestry movement Speeds', () => {
    const character: Character = { ...base, feats: [
      { name: 'Cave Climber', type: 'Ancestry Feat', level: 9 }, { name: 'Warren Digger', type: 'Ancestry Feat', level: 13 },
      { name: 'Fledgling Flight', type: 'Ancestry Feat', level: 1 }, { name: 'Full Flight', type: 'Ancestry Feat', level: 9 },
    ], level: 13 }
    expect(movementSpeeds(character, [])).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: 'Climb', feet: 10 }), expect.objectContaining({ name: 'Burrow', feet: 15 }),
      expect.objectContaining({ name: 'Fly', feet: 25 }),
    ]))
  })
  it('grants flight from Dragon\'s Rage Wings only while raging', () => {
    const character: Character = { ...base, level: 12, feats: [{ name: "Dragon's Rage Wings", type: 'Class Feat', level: 12 }] }
    expect(movementSpeeds(character, []).some(s => s.name === 'Fly')).toBe(false)
    expect(movementSpeeds({ ...character, raging: true }, []).some(s => s.source === "Dragon's Rage Wings")).toBe(false)
    expect(movementSpeeds({ ...character, raging: true, activeFeatEffects: ["Dragon's Rage Wings"] }, [])
      .some(s => s.source === "Dragon's Rage Wings")).toBe(true)
    expect(movementSpeeds({ ...character, raging: false, activeFeatEffects: ["Dragon's Rage Wings"] }, [])
      .some(s => s.source === "Dragon's Rage Wings")).toBe(false)
  })
  it('grants half-Speed climb and swim from Flamboyant Athlete', () => {
    const character: Character = { ...base, level: 2, feats: [{ name: 'Flamboyant Athlete', type: 'Class Feat', level: 2 }] }
    const speeds = movementSpeeds(character, [])
    expect(speeds.filter(s => s.source === 'Flamboyant Athlete').map(s => s.name)).toEqual(['Climb', 'Swim'])
  })
  it.each(['Adopted Ancestry', 'Dromaar'])('grants Orc Spelunker benefits through %s', access => {
    const character: Character = { ...base, systems: ['sf2e'], ancestry: 'Human',
      heritage: access === 'Dromaar' ? 'Dromaar' : undefined,
      feats: [...(access === 'Adopted Ancestry'
        ? [{ name: access, type: 'General Feat', level: 1, choice: 'Orc' }] : []), selected('Spelunker')] }
    expect(ranksAt(character, []).Acrobatics).toBe(1)
    expect(automaticFeatGrants(character, [])).toContainEqual({ name: 'Quick Squeeze', source: 'Spelunker', level: 1 })
    expect(automaticFeatGrants({ ...character, level: 0 }, []).some(grant => grant.source === 'Spelunker')).toBe(false)
  })
  it('does not confuse Shisk Spelunker with Orc Spelunker in a mixed-system character', () => {
    const character: Character = { ...base, systems: ['pf2e', 'sf2e'], ancestry: 'Shisk', feats: [selected('Spelunker')] }
    expect(ranksAt(character, []).Acrobatics ?? 0).toBe(0)
    expect(automaticFeatGrants(character, []).some(grant => grant.source === 'Spelunker')).toBe(false)
  })
  it.each(['Spelunker', 'Rugged Survivalist'])('preserves the selected Pathfinder %s variant when Starfinder is also enabled', name => {
    const source = entry('feat', name, {}, 1, name === 'Spelunker' ? ['Shisk'] : ['Archetype', 'Skill'])
    const character: Character = { ...base, systems: ['pf2e', 'sf2e'], ancestry: 'Orc',
      feats: [
        { name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: 'Shisk' },
        { name, type: 'Ancestry Feat', level: 1, sourceId: source.id },
      ] }
    expect(automaticFeatGrants(character, [source]).some(grant => grant.source === name)).toBe(false)
    expect(ranksAt(character, [source]).Acrobatics ?? 0).toBe(0)
  })
  it.each([
    ['Cite the Deep Lore', 'Society', 'Blend In', 'Elf'],
    ["Diplomat's Facade", 'Deception', 'Lie to Me', 'Elf'],
    ['Broken Hand Technique', 'Athletics', 'Titan Wrestler', 'Orc'],
    ['Spelunker', 'Acrobatics', 'Quick Squeeze', 'Orc'],
  ])('grants %s skill and feat, with an alternate when already trained', (name, skill, bonus, ancestry) => {
    const character: Character = { ...base, systems: ['sf2e'], ancestry, feats: [selected(name)] }
    expect(ranksAt(character, [])[skill]).toBe(1)
    expect(automaticFeatGrants(character, [])).toContainEqual({ name: bonus, source: name, level: 1 })
    const duplicate = { ...character, skillPicks: [skill], feats: [{ ...character.feats[0], choice: 'Medicine' }] }
    expect(featChoiceOptions(name, duplicate, [], 'class:1:0', 0)).toContain('Medicine')
    expect(ranksAt(duplicate, []).Medicine).toBe(1)
    expect(automaticFeatGrants({ ...character, systems: ['pf2e'] }, []).some(grant => grant.source === name)).toBe(false)
  })
  it('grants Hold-Scarred Orc ancestry HP and Diehard', () => {
    const orc: Character = { ...base, level: 1, ancestry: 'Orc', heritage: 'Hold-Scarred Orc' }
    const ancestry = entry('ancestry', 'Orc', { hp: 10 })
    expect(maxHp(orc, [ancestry])).toBe(12)
    expect(automaticFeatGrants(orc, [])).toContainEqual({ name: 'Diehard', source: 'Hold-Scarred Orc', level: 1 })
    expect(check('Diehard', orc).missing).toEqual([])
    expect(maxHp({ ...orc, heritage: undefined }, [ancestry])).toBe(10)
  })
  it('grants Forager from the Starfinder Orc Rugged Survivalist, not the Pathfinder archetype', () => {
    const previous = getSettings().pathfinderAgent
    updateSettings({ pathfinderAgent: false })
    onTestFinished(() => updateSettings({ pathfinderAgent: previous }))
    const orc: Character = { ...base, systems: ['sf2e'], ancestry: 'Orc', feats: [selected('Rugged Survivalist', 9)] }
    expect(automaticFeatGrants(orc, [])).toContainEqual({ name: 'Forager', source: 'Rugged Survivalist', level: 9 })
    expect(automaticFeatGrants({ ...orc, level: 8 }, [])).toEqual([])
    expect(automaticFeatGrants({ ...orc, systems: ['pf2e'] }, [])).toEqual([])
  })
  it('hides redundant Orc ancestral unarmed attack when Tusks or Iron Fists is already selected', () => {
    const feat: ContentEntry = { ...entry('feat', 'Ancestral Unarmed Attack', {}, 1, ['Orc']), systems: ['sf2e'] }
    const orc: Character = { ...base, systems: ['sf2e'], ancestry: 'Orc', level: 5 }
    const slot = { category: 'ancestry' as const, key: 'ancestry:5:0', level: 5 }
    expect(eligibleFeats([feat], { ...orc, feats: [] }, slot)).toEqual([feat])
    expect(eligibleFeats([feat], { ...orc, feats: [selected('Tusks')] }, slot)).toEqual([])
    expect(eligibleFeats([feat], { ...orc, feats: [selected('Iron Fists')] }, slot)).toEqual([])
  })
  it('hides available redundant attack feats for native and adopted Orcs but preserves a saved broad choice', () => {
    const broad = { ...entry('feat', 'Ancestral Unarmed Attack', {}, 1, ['Orc']), systems: ['sf2e' as const] }
    const tusks = entry('feat', 'Tusks', {}, 1, ['Orc'])
    const slot = { category: 'ancestry' as const, key: 'ancestry:1:0', level: 1 }
    const orc: Character = { ...base, systems: ['pf2e', 'sf2e'], ancestry: 'Orc', level: 1 }
    expect(eligibleFeats([broad, tusks], orc, slot)).toEqual([tusks])
    const adopted = { ...orc, ancestry: 'Human', feats: [{ ...selected('Adopted Ancestry'), choice: 'Orc' }] }
    expect(eligibleFeats([broad, tusks], adopted, slot)).toEqual([tusks])
    expect(eligibleFeats([broad, tusks], { ...orc, systems: ['sf2e'] }, slot)).toContain(broad)
    expect(eligibleFeats([broad, tusks], { ...orc, feats: [
      { name: broad.name, type: 'Ancestry Feat', level: 1, slot: slot.key, sourceId: broad.id },
    ] }, slot)).toContain(broad)
  })
  it.each([
    ['Orc', 'Tusks'], ['Orc', 'Iron Fists'], ['Barathu', 'Tentacle Whip'], ['Pahtra', 'Predatory'], ['Vesk', 'Brutal Anatomy'],
  ])('recognizes %s %s as an ancestral unarmed attack prerequisite', (ancestry, name) => {
    const source = entry('feat', name, {}, 1, [ancestry])
    const broad = entry('feat', 'Ancestral Unarmed Attack', {}, 1, [ancestry])
    const c = { ...base, ancestry, feats: [selected(name)] }
    expect(check('Ancestral Unarmed Attack', c, [source, broad]).missing).toEqual([])
    expect(check('Ancestral Unarmed Attack', { ...c, level: 5, feats: [selected(name, 9)] }, [source, broad]).missing).not.toEqual([])
  })
  it('validates specific attack heritage requirements and excludes dependent upgrades from aliases', () => {
    const broad = entry('feat', 'Ancestral Unarmed Attack')
    const fang = entry('feat', 'Fang Sharpener', { prerequisite: 'Irongut Goblin or Razortooth Goblin' }, 1, ['Goblin'])
    const irongut = entry('heritage', 'Irongut Goblin', {}, 1, ['Goblin'])
    const razortooth = entry('heritage', 'Razortooth Goblin', {}, 1, ['Goblin'])
    const goblin = { ...base, ancestry: 'Goblin', feats: [selected(fang.name)] }
    expect(check('Ancestral Unarmed Attack', goblin, [broad, fang, irongut, razortooth]).missing).not.toEqual([])
    expect(check('Ancestral Unarmed Attack', { ...goblin, heritage: irongut.name }, [broad, fang, irongut, razortooth]).missing).toEqual([])
    const upgrade = entry('feat', 'Bug Bite', { prerequisite: 'Ancestral Unarmed Attack' }, 1, ['Shirren'])
    expect(check('Ancestral Unarmed Attack', { ...base, ancestry: 'Shirren', feats: [selected(upgrade.name)] }, [broad, upgrade]).missing)
      .not.toEqual([])
  })
  it('allows Dromaar to select Orc ancestry feats such as Iron Fists', () => {
    const ironFists = entry('feat', 'Iron Fists', {}, 1, ['Orc'])
    const slot = { category: 'ancestry' as const, key: 'ancestry:1:0', level: 1 }
    const dromaarHuman: Character = { ...base, ancestry: 'Human', heritage: 'Dromaar', level: 1 }
    expect(eligibleFeats([ironFists], dromaarHuman, slot)).toEqual([ironFists])
    expect(eligibleFeats([ironFists], { ...dromaarHuman, heritage: undefined }, slot)).toEqual([])
  })
  it('grants Beast Trainer and Hold Mark choices only at their acquisition levels', () => {
    const previous = getSettings().pathfinderAgent
    updateSettings({ pathfinderAgent: false })
    onTestFinished(() => updateSettings({ pathfinderAgent: previous }))
    const orc: Character = { ...base, ancestry: 'Orc', feats: [
      { ...selected('Beast Trainer', 5), choice: 'Pet' },
      { ...selected('Hold Mark', 9), choice: 'Empty Hand' },
    ] }
    expect(ranksAt(orc, []).Nature).toBe(1)
    expect(ranksAt(orc, []).Intimidation).toBe(1)
    expect(automaticFeatGrants(orc, [])).toContainEqual({ name: 'Pet', source: 'Beast Trainer', level: 5 })
    expect(ranksAt({ ...orc, level: 4 }, []).Nature ?? 0).toBe(0)
    expect(ranksAt({ ...orc, level: 8 }, []).Intimidation ?? 0).toBe(0)
    expect(automaticFeatGrants({ ...orc, feats: [{ ...orc.feats[0], choice: 'Train Animal' }] }, []))
      .toContainEqual({ name: 'Train Animal', source: 'Beast Trainer', level: 5 })
    expect(automaticFeatGrants({ ...orc, feats: [{ ...orc.feats[0], choice: undefined }] }, [])).toEqual([])
  })
  it('requires a prior primal innate spell for First World Adept and a familiar for familiar feats', () => {
    const source = mapAonHit({ _id: 'first-world', _source: { name: 'First World Magic', category: 'feat', level: 1, trait: ['Gnome'],
      markdown: 'Header\n\n---\n\nChoose one cantrip from the [primal](/SpellLists.aspx?Tradition=4) spell list. You can cast this cantrip as an innate spell at will.' } }, 'pf2e')!
    const spell = entry('spell', 'Light', { tradition: 'primal' }, 1, ['Cantrip'])
    const gnome: Character = { ...base, className: 'Ranger', ancestry: 'Gnome', level: 9,
      feats: [{ ...selected(source.name, 1), type: 'Ancestry Feat', choice: spell.name }] }
    expect(check('at least one primal innate spell', gnome, [source, spell]).missing).toEqual([])
    expect(check('at least one primal innate spell', { ...gnome, feats: [] }, [source, spell]).missing).toHaveLength(1)
    expect(check('at least one primal innate spell', { ...gnome, feats: [{ ...gnome.feats[0], choice: undefined }] }, [source, spell]).missing).toHaveLength(1)
    expect(check('a familiar', gnome).missing).toHaveLength(1)
    expect(check('a familiar', { ...gnome, feats: [selected('Animal Accomplice')] }).missing).toEqual([])
  })
  it('requires limited telepathy for Distant Telepath', () => {
    const elf: Character = { ...base, systems: ['sf2e'], ancestry: 'Elf', heritage: 'Asanan Elf' }
    expect(check('limited telepathy', elf).missing).toEqual([])
    expect(check('limited telepathy', { ...elf, heritage: 'Other Elf' }).missing).toEqual(['limited telepathy'])
    expect(check('limited telepathy', { ...elf, ancestry: 'Lashunta', heritage: undefined }).missing).toEqual([])
    expect(check('limited telepathy', { ...elf, ancestry: 'Lashunta', heritage: 'Static Mind Lashunta' }).missing).toEqual(['limited telepathy'])
    expect(check('limited telepathy', { ...elf, ancestry: 'Worlanisi', heritage: 'Luckless Worlanisi' }).missing).toEqual(['limited telepathy'])
    expect(check('limited telepathy', { ...elf, ancestry: 'Human', heritage: 'Damai Human' }).missing).toEqual([])
    expect(check('limited telepathy', { ...elf, systems: ['pf2e'] }).missing).toEqual(['limited telepathy'])
  })
  it('only checks selected feat descriptions for telepathy when needed', () => {
    const description = vi.fn(() => 'You gain limited telepathy.')
    const source = { ...entry('feat', 'Telepathic Gift'), get description() { return description() } }
    const character = { ...base, ancestry: 'Human', feats: [selected(source.name)] }
    const checker = featPrerequisiteChecker(character, [source])
    expect(checker(target('expert in Crafting')).missing).toContain('expert in Crafting')
    expect(description).not.toHaveBeenCalled()
    expect(checker(target('limited telepathy')).missing).toEqual([])
    expect(description).toHaveBeenCalledOnce()
    expect(checker(target('limited telepathy')).missing).toEqual([])
    expect(description).toHaveBeenCalledOnce()
    expect(check('limited telepathy', { ...character, feats: [selected(source.name, 9)], level: 8 }, [source]).missing)
      .toEqual(['limited telepathy'])
    expect(featPrerequisiteChecker(character, [source], character.level, 0)(target('limited telepathy')).missing)
      .toEqual(['limited telepathy'])
  })
  it('requires a construct companion for No! No! I Created You!', () => {
    const inventor: Character = { ...base, className: 'Inventor', subclass: 'Construct' }
    expect(check('construct companion', inventor).missing).toEqual([])
    expect(check('construct companion', { ...inventor, subclass: 'Armor' }).missing).toEqual(['construct companion'])
    expect(check('construct companion', { ...inventor, subclass: 'Armor', feats: [{ ...selected('Second Innovation', 8), choice: 'Construct' }] }, [], 7).missing).toEqual(['construct companion'])
    expect(check('construct companion', { ...inventor, subclass: 'Armor', feats: [{ ...selected('Second Innovation', 8), choice: 'Construct' }] }).missing).toEqual([])
  })
  it('permits a second Ubiquitous Gadgets only at level 14 or later', () => {
    const gadget = entry('feat', 'Ubiquitous Gadgets', { prerequisite: 'Gadget Specialist', repeatable: true }, 8, ['Inventor'])
    const inventor: Character = { ...base, className: 'Inventor', level: 16,
      feats: [selected('Gadget Specialist', 4), selected('Ubiquitous Gadgets', 8)] }
    const slot = (level: number) => ({ key: `class:${level}:0`, category: 'class' as const, level })
    expect(eligibleFeats([gadget], inventor, slot(12))).toEqual([])
    expect(eligibleFeats([gadget], inventor, slot(14))).toEqual([gadget])
    expect(eligibleFeats([gadget], { ...inventor, feats: [...inventor.feats, selected('Ubiquitous Gadgets', 14)] }, slot(16))).toEqual([])
    const planned = { ...inventor, feats: [selected('Gadget Specialist', 4),
      { ...selected('Ubiquitous Gadgets', 14), slot: 'class:14:0' }] }
    expect(eligibleFeats([gadget], planned, slot(8))).toEqual([gadget])
  })
  it('permits Rupture Stomp twice, with the second selection at level 16 or later', () => {
    const dedication = entry('feat', 'Stalwart Defender Dedication', { archetype: 'Stalwart Defender' }, 2, ['Archetype', 'Dedication'])
    const stomp = entry('feat', 'Rupture Stomp', {
      prerequisite: dedication.name, archetype: 'Stalwart Defender', repeatable: true,
    }, 8, ['Archetype'])
    const c: Character = { ...base, level: 20, feats: [
      { name: dedication.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
      { name: stomp.name, type: 'Archetype Feat', level: 8, slot: 'archetype:8:0' },
    ] }
    const entries = [dedication, stomp]
    const slot = (level: number) => ({ key: `archetype:${level}:0`, category: 'archetype' as const, level })
    expect(eligibleFeats(entries, c, slot(14))).not.toContain(stomp)
    expect(eligibleFeats(entries, c, slot(16))).toContain(stomp)
    expect(eligibleFeats(entries, { ...c, feats: [...c.feats,
      { name: stomp.name, type: 'Archetype Feat', level: 8, slot: 'archetype:16:0' }] }, slot(18))).not.toContain(stomp)
    expect(eligibleFeats(entries, { ...c, feats: [c.feats[0],
      { ...c.feats[1], slot: 'archetype:18:0' }] }, slot(16))).not.toContain(stomp)
  })
  it('grants each Order Explorer a first-level feat from its chosen order at the acquisition level', () => {
    const animal = entry('feat', 'Animal Companion', { prerequisite: 'animal order' }, 1, ['Druid'])
    const flame = entry('feat', 'Leshy Familiar', { prerequisite: 'leaf order' }, 1, ['Druid'])
    const general = entry('feat', 'Other Druid Feat', {}, 1, ['Druid'])
    const c: Character = { ...base, className: 'Druid', order: 'Storm', level: 4, feats: [
      { ...selected('Order Explorer', 2), choice: 'Animal' },
      { ...selected('Order Explorer', 4), choice: 'Leaf' },
    ] }
    const slots = plannedSlots(c).filter(slot => slot.grantedBy === 'Order Explorer')
    expect(slots.map(slot => [slot.level, slot.maxFeatLevel, slot.grantedOrder])).toEqual([[2, 1, 'Animal'], [4, 1, 'Leaf']])
    expect(eligibleFeats([animal, flame, general], c, slots[0])).toEqual([animal])
    expect(eligibleFeats([animal, flame, general], c, slots[1])).toEqual([flame])
    const untamed = entry('feat', 'Untamed Form', { prerequisite: 'untamed order' }, 1, ['Druid'])
    const wild = { ...c, feats: [{ ...selected('Order Explorer', 2), choice: 'Wild' }] }
    expect(eligibleFeats([untamed], wild, plannedSlots(wild).find(slot => slot.grantedBy === 'Order Explorer')!)).toEqual([untamed])
    expect(plannedSlots({ ...c, level: 1 }).filter(slot => slot.grantedBy === 'Order Explorer')).toEqual([])
  })
  it.each([
    ['Animal', 'Animal Companion', 'animal'], ['Flame', 'Fire Lung', 'flame'],
    ['Leaf', 'Leshy Familiar', 'leaf'], ['Stone', 'Steadying Stone', 'stone'],
    ['Storm', 'Storm Born', 'storm'], ['Wave', 'Shore Step', 'wave'], ['Wild', 'Untamed Form', 'untamed'],
  ])('automatically selects the available %s order feat', (order, name, prerequisite) => {
    const feat = entry('feat', name, { prerequisite: `${prerequisite} order` }, 1, ['Druid'])
    const c: Character = { ...base, className: 'Druid', order: 'Leaf', level: 4, feats: [
      { ...selected('Order Explorer', 2), choice: order },
    ] }
    const patch = syncOrderExplorerFeats(c, [feat])!
    const granted = patch.feats!.find(selectedFeat => selectedFeat.name === name)
    expect(granted).toMatchObject({ name, takenLevel: 2, slot: 'class:1:order-explorer:class:2:0' })
    expect(patch.entryIds).toContain(feat.id)
    expect(syncOrderExplorerFeats({ ...c, ...patch }, [feat])).toBeUndefined()
    expect(syncOrderExplorerFeats({ ...c, level: 1 }, [feat])).toBeUndefined()
  })

  it('updates old order selections when the order changes, but leaves genuine alternatives to the user', () => {
    const fire = entry('feat', 'Fire Lung', { prerequisite: 'flame order' }, 1, ['Druid'])
    const wave = entry('feat', 'Shore Step', { prerequisite: 'wave order' }, 1, ['Druid'])
    const anotherWave = entry('feat', 'Another Wave Feat', { prerequisite: 'wave order' }, 1, ['Druid'])
    const slot = 'class:1:order-explorer:class:2:0'
    const c: Character = { ...base, className: 'Druid', order: 'Animal', level: 4,
      feats: [{ ...selected('Order Explorer', 2), choice: 'Wave' }, { ...selected('Fire Lung'), slot, takenLevel: 2 }],
      entryIds: [fire.id] }
    expect(syncOrderExplorerFeats(c, [])).toBeUndefined()
    const patch = syncOrderExplorerFeats(c, [fire, wave])!
    expect(patch.feats!.map(feat => feat.name)).toEqual(['Order Explorer', 'Shore Step'])
    expect(patch.entryIds).toEqual([wave.id])
    const multiple = syncOrderExplorerFeats(c, [fire, wave, anotherWave])!
    expect(multiple.feats!.map(feat => feat.name)).toEqual(['Order Explorer'])
    expect(syncOrderExplorerFeats({ ...c, feats: [...c.feats.slice(0, 1), { ...selected('Shore Step'), slot }] },
      [fire, wave, anotherWave])).toBeUndefined()
  })
  it.each([
    ['Ranger', 'Snarecrafter Dedication', 'Snarecrafter', 'rangerSnarecrafter', 'archetype:2:g99'],
    ['Champion', 'Cavalier Dedication', 'Cavalier', 'championCavalier', 'archetype:2:g98'],
    ['Druid', 'Cavalier Dedication', 'Cavalier', 'druidCavalier', 'archetype:2:g97'],
    ['Ranger', 'Cavalier Dedication', 'Cavalier', 'rangerCavalier', 'archetype:2:g96'],
  ] as const)('exempts only the active locked %s dedication from the dedication lock', (className, name, archetype, setting, lockedSlot) => {
    const previous = getSettings()[setting]
    const previousMinimums = getSettings().ignoreArchetypeFeatMinimums
    updateSettings({ ignoreArchetypeFeatMinimums: false })
    const dedication = entry('feat', name, { archetype }, 2, ['Archetype', 'Dedication'])
    const followup = entry('feat', 'Archetype Training', { archetype }, 4, ['Archetype'])
    const medic = entry('feat', 'Medic Dedication', { archetype: 'Medic', prerequisite: 'trained in Medicine' }, 2, ['Archetype', 'Dedication'])
    const wizard = entry('feat', 'Wizard Dedication', { archetype: 'Wizard' }, 2, ['Archetype', 'Dedication'])
    const data = [dedication, followup, medic, wizard]
    const c: Character = { ...base, className, level: 6, skillPicks: ['Medicine'],
      feats: [{ ...selected(name, 2), slot: lockedSlot }] }
    const slot = { key: 'archetype:4:0', category: 'archetype' as const, level: 4 }
    try {
      updateSettings({ [setting]: true })
      expect(featSelectionPrerequisiteChecker(c, data, slot)(medic).missing).toEqual([])
      expect(featSelectionPrerequisiteChecker(c, data, slot)(followup).missing).toEqual([])
      expect(featSelectionPrerequisiteChecker({ ...c, skillPicks: [] }, data, slot)(medic).missing).toContain('trained in Medicine')
      const withMedic = { ...c, feats: [...c.feats, { ...selected(medic.name, 4), slot: 'archetype:4:0' }] }
      expect(featSelectionPrerequisiteChecker(withMedic, data, { ...slot, key: 'archetype:6:0', level: 6 })(wizard).missing)
        .toContain('2 more Medic archetype feats before another dedication')
      expect(featSelectionPrerequisiteChecker({ ...c, feats: [{ ...c.feats[0], slot: 'archetype:2:0' }] }, data, slot)(medic).missing)
        .toContain(`2 more ${archetype} archetype feats before another dedication`)
      updateSettings({ [setting]: false })
      expect(featSelectionPrerequisiteChecker(c, data, slot)(medic).missing)
        .toContain(`2 more ${archetype} archetype feats before another dedication`)
    } finally { updateSettings({ [setting]: previous, ignoreArchetypeFeatMinimums: previousMinimums }) }
  })

  it('requires actual warden spells, specific warden choices, and acquisition-level availability', () => {
    const natural = entry('feat', 'Natural Conduit', { prerequisite: 'warden spells' }, 4, ['Ranger'])
    const strength = entry('feat', 'Animal Strength', { prerequisite: '_animal feature_ warden spell' }, 6, ['Ranger'])
    const gravity = entry('spell', 'Gravity Weapon', { warden_spell_tier: 'Initiate' }, 1, ['Focus', 'Ranger'])
    const animal = entry('spell', 'Animal Feature', { warden_spell_tier: 'Advanced' }, 2, ['Focus', 'Ranger'])
    const data = [natural, strength, gravity, animal, entry('feat', 'Unrelated Focus', { grants_focus_spells: 'Other Spell' })]
    const c: Character = { ...base, className: 'Ranger', level: 8,
      feats: [{ ...selected('Initiate Warden', 1), choice: gravity.name }] }
    expect(featPrerequisiteChecker({ ...c, feats: [] }, data)(natural)).toEqual({ missing: ['warden spells'], manual: [] })
    expect(featPrerequisiteChecker({ ...c, feats: [selected('Unrelated Focus')] }, data)(natural).missing).toEqual(['warden spells'])
    expect(featPrerequisiteChecker(c, data)(natural)).toEqual({ missing: [], manual: [] })
    expect(featPrerequisiteChecker(c, data)(strength)).toEqual({ missing: ['_animal feature_ warden spell'], manual: [] })
    const learned = { ...c, feats: [...c.feats, { ...selected('Advanced Warden', 4), choice: animal.name }] }
    expect(featPrerequisiteChecker(learned, data, 6)(strength)).toEqual({ missing: [], manual: [] })
    expect(featPrerequisiteChecker(learned, data, 3)(strength).missing).toEqual(['_animal feature_ warden spell'])
    expect(featPrerequisiteChecker({ ...c, feats: [selected('Initiate Warden')] }, data)(natural).missing).toEqual(['warden spells'])
  })

  it('enforces animal-companion and bare hunter-edge capabilities instead of treating absent capabilities as manual', () => {
    const companion = target('an animal companion')
    const manifold = target("hunter's edge, masterful hunter")
    const edge = entry('classFeature', "Hunter's Edge", { class: 'Ranger' })
    const hunter = entry('classFeature', 'Masterful Hunter', { class: 'Ranger' }, 17)
    const data = [companion, manifold, edge, hunter]
    const c: Character = { ...base, className: 'Ranger', level: 18 }
    expect(featPrerequisiteChecker(c, data)(companion)).toEqual({ missing: ['an animal companion'], manual: [] })
    expect(featPrerequisiteChecker({ ...c, companions: [{ id: 'bear', name: '', type: 'Bear' }] }, data)(companion)).toEqual({ missing: [], manual: [] })
    expect(featPrerequisiteChecker(c, data)(manifold)).toEqual({ missing: [], manual: [] })
    expect(featPrerequisiteChecker(c, data, 16)(manifold)).toEqual({ missing: ['masterful hunter'], manual: [] })
    expect(featPrerequisiteChecker({ ...c, className: 'Fighter' }, data)(manifold).missing).toEqual(["hunter's edge", 'masterful hunter'])
  })

  it('checks Fiendish Mount prerequisites against Faithful Steed and evil tenets', () => {
    const mount = entry('feat', 'Fiendish Mount', { prerequisite: 'divine ally (steed); tenets of evil' }, 20)
    const data = [mount, entry('feat', 'Faithful Steed')]
    const c: Character = { ...base, className: 'Champion', level: 20, subclass: 'Desecrator', feats: [selected('Faithful Steed')] }
    expect(featPrerequisiteChecker(c, data)(mount)).toEqual({ missing: [], manual: [] })
    expect(featPrerequisiteChecker({ ...c, subclass: 'Redeemer' }, data)(mount).missing).toEqual(['tenets of evil'])
    expect(featPrerequisiteChecker({ ...c, feats: [] }, data)(mount).manual).toEqual(['divine ally (steed)'])
  })

  it('accepts a faithful steed for Ferocious Beasts without requiring the Animal Companion feat', () => {
    const beasts = entry('feat', 'Ferocious Beasts', {
      prerequisite: 'Bonded Animal, animal companion, or Pet; Orc Ferocity',
    }, 13, ['Orc'])
    const data = [beasts, ...['Bonded Animal', 'Animal Companion', 'Pet', 'Orc Ferocity', 'Faithful Steed']
      .map(name => entry('feat', name))]
    const ferocity = { ...selected('Orc Ferocity'), type: 'Ancestry Feat', slot: 'ancestry:1:0' }
    const c: Character = { ...base, className: 'Champion', ancestry: 'Orc', level: 13,
      feats: [ferocity, selected('Faithful Steed')], companions: [{ id: 'steed', name: '', type: 'Horse' }] }
    const slot = { category: 'ancestry' as const, level: 13, key: 'ancestry:13:0' }
    expect(featSelectionPrerequisiteChecker(c, data, slot)(beasts)).toEqual({ missing: [], manual: [] })
    expect(featSelectionPrerequisiteChecker({ ...c, companions: [] }, data, slot)(beasts).missing)
      .toContain('Bonded Animal, animal companion, or Pet')
    expect(featSelectionPrerequisiteChecker({ ...c, feats: [selected('Faithful Steed')] }, data, slot)(beasts))
      .toEqual({ missing: ['Orc Ferocity'], manual: [] })
    expect(featPrerequisiteChecker(c, data)(target('Animal Companion'))).toEqual({ missing: ['Animal Companion'], manual: [] })
    for (const name of ['Bonded Animal', 'Pet']) {
      expect(featSelectionPrerequisiteChecker({ ...c, companions: [], feats: [ferocity, selected(name)] }, data, slot)(beasts))
        .toEqual({ missing: [], manual: [] })
    }
  })

  it('allows Rangers to substitute Survival only for Snarecrafter archetype Crafting prerequisites, including prerequisite chains', () => {
    const dedication = entry('feat', 'Snarecrafter Dedication', { archetype: 'Snarecrafter', prerequisite: 'trained in Crafting' }, 2, ['Archetype', 'Dedication'])
    const snares = entry('feat', 'Powerful Snares', { archetype: 'Snarecrafter', prerequisite: 'master in Crafting; Snarecrafter Dedication' }, 8, ['Archetype'])
    const unrelated = entry('feat', 'Other Craft', { prerequisite: 'master in Crafting' }, 8, ['Ranger'])
    const data = [dedication, snares, unrelated]
    const c: Character = { ...base, className: 'Ranger', level: 8, rankOverrides: { Survival: 3 },
      feats: [{ ...selected(dedication.name, 2), type: 'Archetype Feat', slot: 'archetype:2:0' }] }
    expect(featPrerequisiteChecker(c, data)(snares)).toEqual({ missing: [], manual: [] })
    expect(featPrerequisiteChecker(c, data)({ ...snares, data: { ...snares.data,
      prerequisite: '[Ranger] master in Crafting; Snarecrafter Dedication' } })).toEqual({ missing: [], manual: [] })
    expect(featPrerequisiteChecker(c, data)(unrelated).missing).toEqual(['master in Crafting'])
    expect(featPrerequisiteChecker({ ...c, className: 'Fighter' }, data)(snares).missing).toContain('master in Crafting')
    expect(featPrerequisiteChecker({ ...c, rankOverrides: { Survival: 2 } }, data)(snares).missing).toEqual(['master in Crafting'])
    expect(featPrerequisiteChecker({ ...c, feats: [] }, data)(snares).missing).toEqual(['Snarecrafter Dedication'])
  })

  it('grants Multitalented only second-level multiclass dedications, bypassing dedication locks but preserving other prerequisites', () => {
    const previous = getSettings().ignoreArchetypeFeatMinimums
    onTestFinished(() => updateSettings({ ignoreArchetypeFeatMinimums: previous }))
    updateSettings({ ignoreArchetypeFeatMinimums: false })
    const cavalier = entry('feat', 'Cavalier Dedication', { archetype: 'Cavalier' }, 2, ['Archetype', 'Dedication'])
    const wizard = entry('feat', 'Wizard Dedication', { archetype: 'Wizard', prerequisite: 'Intelligence +2; trained in Arcana' }, 2,
      ['Archetype', 'Dedication', 'Multiclass'])
    const ownClass = entry('feat', 'Barbarian Dedication', { archetype: 'Barbarian' }, 2, ['Archetype', 'Dedication', 'Multiclass'])
    const medic = entry('feat', 'Medic Dedication', { archetype: 'Medic' }, 2, ['Archetype', 'Dedication'])
    const highLevel = entry('feat', 'High Dedication', { archetype: 'High' }, 4, ['Archetype', 'Dedication', 'Multiclass'])
    const nonDedication = entry('feat', 'Other Archetype Feat', { archetype: 'Wizard' }, 2, ['Archetype', 'Multiclass'])
    const data = [cavalier, wizard, ownClass, medic, highLevel, nonDedication]
    const c: Character = { ...base, level: 9, ancestry: 'Human', skillPicks: ['Arcana'],
      feats: [
        { name: cavalier.name, type: 'Dedication Feat', level: 2, slot: 'archetype:2:0' },
        { name: 'Multitalented', type: 'Ancestry Feat', level: 9, slot: 'ancestry:9:0' },
      ] }
    const slot = plannedSlots(c).find(slot => slot.grantedBy === 'Multitalented')!
    expect(slot).toMatchObject({ category: 'archetype', level: 9, maxFeatLevel: 2 })
    expect(featTakenLevel({ name: wizard.name, type: 'Dedication Feat', level: 2, slot: slot.key })).toBe(9)
    expect(featSelectionPrerequisiteChecker(c, data, slot)(wizard).missing).toEqual(['Intelligence +2'])
    const aiuvarin = { ...c, heritage: 'Aiuvarin' }
    expect(eligibleFeats(data, aiuvarin, slot).map(feat => feat.name)).toEqual([wizard.name])
    expect(featSelectionPrerequisiteChecker({ ...aiuvarin, skillPicks: [] }, data, slot)(wizard).missing).toEqual(['trained in Arcana'])
    const normal = { key: 'archetype:8:0', category: 'archetype' as const, level: 8 }
    expect(featSelectionPrerequisiteChecker(aiuvarin, data, normal)(wizard).missing).toContain('Intelligence +2')
    expect(featSelectionPrerequisiteChecker(aiuvarin, data, normal)(wizard).missing)
      .toContain('2 more Cavalier archetype feats before another dedication')
    expect(eligibleFeats(data, { ...c, abilities: { ...c.abilities, int: 14 } }, slot)).toContain(wizard)
    expect(plannedSlots({ ...c, level: 8 }).some(slot => slot.grantedBy === 'Multitalented')).toBe(false)
    expect(plannedSlots({ ...c, feats: c.feats.slice(0, 1) }).some(slot => slot.grantedBy === 'Multitalented')).toBe(false)
  })

  it('enforces Adapted Cantrip, Adaptive Adept, and Inner Wellspring at selection level', () => {
    const cantrip = entry('feat', 'Adapted Cantrip', { prerequisite: 'spellcasting class feature' }, 1, ['Human'])
    const adept = entry('feat', 'Adaptive Adept', { prerequisite: 'Adapted Cantrip; can cast 3rd-rank spells' }, 5, ['Human'])
    const inner = entry('feat', 'Inner Wellspring', { prerequisite: 'focus pool' }, 13, ['Human'])
    const wizard = entry('class', 'Wizard', { tradition: 'Arcane' })
    const focus = entry('feat', 'Focus Grant', { grants_focus_spells: 'Focus Spell' })
    const mystic = entry('classFeature', 'Mystic Spellcasting', { class: 'Mystic' })
    const data = [cantrip, adept, inner, wizard, focus, mystic]
    const c = { ...base, ancestry: 'Human', level: 13, className: 'Fighter' }
    const first = { key: 'ancestry:1:0', category: 'ancestry' as const, level: 1 }
    const fifth = { key: 'ancestry:5:0', category: 'ancestry' as const, level: 5 }
    const thirteenth = { key: 'ancestry:13:0', category: 'ancestry' as const, level: 13 }
    expect(eligibleFeats(data, c, first)).not.toContain(cantrip)
    expect(eligibleFeats(data, { ...c, className: 'Mystic' }, first)).toContain(cantrip)
    expect(eligibleFeats(data, c, thirteenth)).not.toContain(inner)
    expect(eligibleFeats(data, { ...c, feats: [selected('Focus Grant', 2)] }, thirteenth)).toContain(inner)
    const caster = { ...c, className: 'Wizard', feats: [{ ...selected('Adapted Cantrip', 1), slot: 'ancestry:1:0' }] }
    expect(eligibleFeats(data, caster, fifth)).toContain(adept)
    expect(featPrerequisiteChecker(caster, data, 4)(adept).missing).toContain('can cast 3rd-rank spells')
    expect(eligibleFeats(data, { ...caster, feats: [] }, fifth)).not.toContain(adept)
    expect(eligibleFeats(data, { ...caster, className: 'Fighter' }, fifth)).not.toContain(adept)
    expect(check('can cast 3rd-level spells', caster, data, 5).missing).toEqual([])
  })
  it.each([['Gloomseer', 'Nidalese'], ['Dragon Spit', 'Tian-Dan'], ['Wavetouched Paragon', 'Bonuwat']])('enforces %s ethnicity as a prerequisite, not overridable access', (name, ethnicity) => {
    const feat = entry('feat', name, { prerequisite: `${ethnicity} ethnicity` }, 1, ['Human'])
    const c: Character = { ...base, level: 1, ancestry: 'Human', featAccessOverrides: [feat.id] }
    const slot = { key: 'ancestry:1:0', category: 'ancestry' as const, level: 1 }
    for (const ethnicity of [undefined, 'Kellid']) {
      const character = { ...c, ethnicity }
      expect(featSelectionPrerequisiteChecker(character, [feat], slot)(feat)).toEqual({ missing: [String(feat.data.prerequisite)], manual: [] })
      expect(eligibleFeats([feat], character, slot)).not.toContain(feat)
    }
    expect(featSelectionPrerequisiteChecker({ ...c, ethnicity: ethnicity.toLowerCase() }, [feat], slot)(feat)).toEqual({ missing: [], manual: [] })
    expect(eligibleFeats([feat], { ...c, ethnicity }, slot)).toContain(feat)
    expect(check(`${ethnicity} ethnicity or Kellid ethnicity`, { ...c, ethnicity: 'Kellid' })).toEqual({ missing: [], manual: [] })
  })

  it.each([
    ['Grondaksen (Underground)', 'underground dwarf'],
    ['Holtaksen (Mountain)', 'mountain dwarf'],
    ['Ergaksen (Surface)', 'surface dwarf'],
  ])('retains existing dwarf ethnicity prerequisites for %s', (ethnicity, legacy) => {
    expect(check(`${legacy} ethnicity`, { ...base, ancestry: 'Dwarf', ethnicity })).toEqual({ missing: [], manual: [] })
    expect(check(`${ethnicity} ethnicity`, { ...base, ancestry: 'Dwarf', ethnicity: legacy })).toEqual({ missing: [], manual: [] })
    expect(check(`${legacy} ethnicity`, { ...base, ancestry: 'Dwarf', ethnicity: 'Kellid' }).missing).toEqual([`${legacy} ethnicity`])
  })

  it('combines ethnicity alternatives with other required prerequisites', () => {
    const alternatives = 'Garundi ethnicity, Mauxi ethnicity, or Tian-Yae ethnicity'
    expect(check(alternatives, { ...base, ethnicity: 'Mauxi' })).toEqual({ missing: [], manual: [] })
    expect(check(alternatives, { ...base, ethnicity: 'Kellid' })).toEqual({ missing: [alternatives], manual: [] })
    expect(check('Nidalese ethnicity; Strength +3', { ...base, ethnicity: 'Nidalese' })).toEqual({ missing: ['Strength +3'], manual: [] })
    expect(check('Nidalese ethnicity; Strength +3', { ...base, ethnicity: 'Kellid', abilities: { ...base.abilities, str: 16 } }))
      .toEqual({ missing: ['Nidalese ethnicity'], manual: [] })
  })

  it('toggles dedication feat minimums without bypassing other prerequisites', () => {
    const previous = getSettings().ignoreArchetypeFeatMinimums
    onTestFinished(() => updateSettings({ ignoreArchetypeFeatMinimums: previous }))
    const hellknight = entry('feat', 'Hellknight Dedication', { archetype: 'Hellknight' }, 2, ['Archetype', 'Dedication'])
    const medic = entry('feat', 'Medic Dedication', { archetype: 'Medic', prerequisite: 'trained in Medicine' }, 2, ['Archetype', 'Dedication'])
    const medicFeat = entry('feat', 'Medic Training', { archetype: 'Medic' }, 4, ['Archetype'])
    const c: Character = { ...base, level: 6, feats: [selected(hellknight.name, 2)] }
    const data = [hellknight, medic, medicFeat]
    const slot = { key: 'archetype:6:0', category: 'archetype' as const, level: 6 }
    updateSettings({ ignoreArchetypeFeatMinimums: true })
    expect(featSelectionPrerequisiteChecker(c, data, slot)(medic).missing).toEqual(['trained in Medicine'])
    expect(featSelectionPrerequisiteChecker({ ...c, skillPicks: ['Medicine'] }, data, slot)(medic).missing).toEqual([])
    expect(featSelectionPrerequisiteChecker(c, data, slot)(medicFeat).missing).toContain('Medic Dedication')
    updateSettings({ ignoreArchetypeFeatMinimums: false })
    expect(featSelectionPrerequisiteChecker({ ...c, skillPicks: ['Medicine'] }, data, slot)(medic).missing)
      .toContain('2 more Hellknight archetype feats before another dedication')
  })

  it('explains dedication locks while allowing pickers to include unmet options', () => {
    const previous = getSettings().ignoreArchetypeFeatMinimums
    onTestFinished(() => updateSettings({ ignoreArchetypeFeatMinimums: previous }))
    updateSettings({ ignoreArchetypeFeatMinimums: false })
    const dedication = entry('feat', 'Cavalier Dedication', { archetype: 'Cavalier' }, 2, ['Archetype', 'Dedication'])
    const other = entry('feat', 'Defend Mount', { archetype: 'Cavalier' }, 4, ['Archetype'])
    const medic = entry('feat', 'Medic Dedication', { archetype: 'Medic' }, 2, ['Archetype', 'Dedication'])
    const c: Character = { ...base, level: 6, feats: [selected(dedication.name, 2), selected(other.name, 4)] }
    const data = [dedication, other, medic]
    const slot = { key: 'archetype:6:0', category: 'archetype' as const, level: 6 }
    expect(featSelectionPrerequisiteChecker(c, data, slot)(medic).missing).toEqual(['1 more Cavalier archetype feat before another dedication'])
    expect(eligibleFeats(data, c, slot)).not.toContain(medic)
    expect(eligibleFeats(data, c, slot, { includeUnmetPrerequisites: true })).toContain(medic)
  })

  it('explains required companion types without leaving a redundant manual warning', () => {
    const c: Character = { ...base, className: 'Ranger', level: 6 }
    const slot = { key: 'class:6:0', category: 'class' as const, level: 6 }
    for (const name of ['Chiardmar Steed', 'Nidarrmar Steed']) {
      const steed = entry('feat', name, { prerequisite: 'horse animal companion' }, 6, ['Ranger'])
      expect(featSelectionPrerequisiteChecker(c, [steed], slot)(steed)).toEqual({ missing: ['horse animal companion'], manual: [] })
      for (const type of ['Horse', 'Nidalese Pony']) {
        expect(featSelectionPrerequisiteChecker({ ...c, companions: [{ id: 'horse', type, name: '' }] }, [steed], slot)(steed))
          .toEqual({ missing: [], manual: [] })
        expect(eligibleFeats([steed], { ...c, companions: [{ id: 'horse', type, name: '' }] }, slot)).toContain(steed)
      }
      expect(featSelectionPrerequisiteChecker({ ...c, companions: [{ id: 'wolf', type: 'Wolf', name: 'Horse' }] }, [steed], slot)(steed).missing)
        .toContain('horse animal companion')
      expect(eligibleFeats([steed], c, slot, { includeUnmetPrerequisites: true })).toContain(steed)
    }
  })

  it('plans selected feat chains while enforcing their prerequisites and self-exclusion', () => {
    const giant = entry('subclass', 'Giant', { class: 'Barbarian' })
    const parent = entry('feat', "Giant's Stature", { prerequisite: 'Giant instinct' }, 6, ['Barbarian'])
    const child = entry('feat', "Titan's Stature", { prerequisite: "Giant's Stature" }, 12, ['Barbarian'])
    const data = [giant, parent, child]
    const slot = { key: 'class:12:0', category: 'class' as const, level: 12 }
    const c = { ...base, subclass: 'Giant', feats: [selected(parent.name, 6)] }
    expect(eligibleFeats(data, base, slot)).not.toContain(child)
    expect(eligibleFeats(data, c, slot)).toContain(child)
    expect(eligibleFeats(data, { ...c, subclass: 'Fury' }, slot)).not.toContain(child)
    expect(eligibleFeats(data, { ...c, feats: [selected(parent.name, 14)] }, slot)).toContain(child)
    expect(featPrerequisiteChecker(c, data, 12, 0)(child).missing).toEqual([parent.name])
    expect(c.feats).toEqual([selected(parent.name, 6)])
  })

  it.each([
    ['Barbarian', 'Animal', 'instinct'], ['Bard', 'Maestro', 'muse'],
    ['Cleric', 'Warpriest', 'doctrine'], ['Rogue', 'Ruffian', 'racket'],
    ['Sorcerer', 'Angelic', 'bloodline'], ['Witch', 'Resentment', 'patron'],
    ['Alchemist', 'Bomber', 'research field'], ['Champion', 'Justice', 'cause'],
    ['Oracle', 'Battle', 'mystery'], ['Investigator', 'Empiricism', 'methodology'],
    ['Inventor', 'Armor', 'innovation'], ['Gunslinger', 'Pistolero', 'way'],
    ['Magus', 'Laughing Shadow', 'hybrid study'], ['Psychic', 'The Tangible Dream', 'conscious mind'],
    ['Animist', 'Medium', 'practice'], ['Summoner', 'Dragon', 'eidolon'],
    ['Swashbuckler', 'Fencer', 'style'], ['Wizard', 'School of Battle Magic', 'arcane school'],
    ['Ranger', 'Precision', "hunter's edge"],
  ])('checks %s specialization requirements using the same evaluator', (className, subclass, role) => {
    const data = [entry('subclass', subclass, { class: className })]
    const prerequisite = `${subclass} ${role}`
    expect(check(prerequisite, { ...base, className, subclass }, data)).toEqual({ missing: [], manual: [] })
    expect(check(prerequisite, { ...base, className, subclass: 'Other' }, data).missing).toEqual([prerequisite])
  })

  it.each([
    ['Personalized Poisoning', 'Alchemical Sciences', 2],
    ['Alchemical Discoveries', 'Alchemical Sciences', 4],
    ["Scalpel's Point", 'Forensic Medicine', 4],
    ["Make 'em Sweat", 'Interrogation', 10],
    ['Share Tincture', 'Alchemical Sciences', 12],
    ['Surgical Shock', 'Forensic Medicine', 12],
  ])('recognizes %s methodology prerequisites through Versatile Investigator', (name, method, level) => {
    const methods = ['Alchemical Sciences', 'Forensic Medicine', 'Interrogation']
      .map(value => entry('subclass', value, { class: 'Investigator' }))
    const feat = entry('feat', name, { prerequisite: `${method} methodology` }, level, ['Investigator'])
    const data = [...methods, feat]
    const versatile = { name: 'Versatile Investigator', type: 'Class Feat', level: 10,
      slot: 'class:10:0', choice: method }
    const investigator: Character = { ...base, className: 'Investigator', level: 20, feats: [versatile] }
    expect(featPrerequisiteChecker(investigator, data)(feat)).toEqual({ missing: [], manual: [] })

    const otherMethod = methods.find(entry => entry.name !== method)!.name
    expect(featPrerequisiteChecker({ ...investigator, feats: [{ ...versatile, choice: otherMethod }] }, data)(feat).missing)
      .toEqual([`${method} methodology`])
  })

  it('recognizes a Way granted through Versatile Gunslinger for Way-specific prerequisites', () => {
    const ways = ['Way of the Sniper', 'Way of the Pistolero']
      .map(name => entry('subclass', name, { class: 'Gunslinger' }))
    const feat = entry('feat', 'Pistolero Feat', { prerequisite: 'Way of the Pistolero' }, 16, ['Gunslinger'])
    const challenge = entry('feat', 'Come at Me!', { prerequisite: "Pistolero's Challenge" }, 14, ['Gunslinger'])
    const versatile = { name: 'Versatile Gunslinger', type: 'Class Feat', level: 14,
      slot: 'class:14:0', takenLevel: 14, choice: 'Way of the Pistolero' }
    const gunslinger: Character = { ...base, className: 'Gunslinger', subclass: 'Way of the Sniper',
      level: 16, feats: [versatile] }
    expect(featPrerequisiteChecker(gunslinger, [...ways, feat])(feat)).toEqual({ missing: [], manual: [] })
    expect(featPrerequisiteChecker(gunslinger, [...ways, challenge])(challenge)).toEqual({ missing: [], manual: [] })
    expect(featPrerequisiteChecker({ ...gunslinger, feats: [] }, [...ways, feat])(feat).missing)
      .toEqual(['Way of the Pistolero'])
    expect(featPrerequisiteChecker({ ...gunslinger, feats: [] }, [...ways, challenge])(challenge).missing)
      .toEqual(["Pistolero's Challenge"])
  })

  it('lets Spellshot Dedication satisfy Wizard Dedication prerequisites', () => {
    const spellshot = entry('feat', 'Spellshot Dedication', { archetype: 'Spellshot' }, 2, ['Archetype', 'Dedication'])
    const wizardFeat = entry('feat', 'Arcane School Spell', { archetype: 'Wizard', prerequisite: 'Wizard Dedication' }, 4, ['Archetype'])
    const c: Character = { ...base, className: 'Gunslinger', level: 4,
      feats: [{ name: spellshot.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }] }
    const entries = [spellshot, wizardFeat]
    expect(featPrerequisiteChecker(c, entries)(wizardFeat)).toEqual({ missing: [], manual: [] })
    expect(eligibleFeats(entries, c, { key: 'archetype:4:0', category: 'archetype', level: 4 })).toContain(wizardFeat)
  })

  it('checks Witch patron tradition prerequisites such as arcane or primal patron', () => {
    const patron = entry('subclass', 'Wild', { class: 'Witch', tradition: 'Primal' })
    const witch = { ...base, className: 'Witch', subclass: 'Wild' }
    expect(check('arcane or primal patron', witch, [patron])).toEqual({ missing: [], manual: [] })
    expect(check('divine or occult patron', witch, [patron]).missing).toEqual(['divine or occult patron'])
  })

  it('recognizes additional druid orders, Untamed/Wild naming, and class-qualified prerequisites', () => {
    const c = { ...base, className: 'Druid', order: 'Storm', subclass: undefined,
      feats: [{ ...selected('Order Explorer', 2), choice: 'Wild' }] }
    expect(check('animal instinct or untamed order', c, [entry('subclass', 'Animal', { class: 'Barbarian' })])).toEqual({ missing: [], manual: [] })
    expect(check('animal order', c).missing).toEqual(['animal order'])
    expect(check('[Druid] animal order', { ...c, order: 'Animal' }).missing).toEqual([])
    expect(check('[Druid] animal order', { ...base, className: 'Ranger' }).missing).toEqual([])
    expect(check('[Druid] animal order', c).missing).toEqual(['animal order'])
  })

  it('counts automatic muse feats, additional muses, animal-order companions, and modeled spellcasting', () => {
    const muse = { ...entry('subclass', 'Maestro', { class: 'Bard' }),
      description: 'Muse Feat Lingering Composition\n\nMuse Spell soothe' }
    const enigma = entry('subclass', 'Enigma', { class: 'Bard' })
    const data = [muse, enigma, entry('feat', 'Lingering Composition'), entry('feat', 'Animal Companion'),
      entry('class', 'Bard', { tradition: 'Occult' })]
    const bard: Character = { ...base, className: 'Bard', subclass: 'Enigma',
      feats: [{ ...selected('Multifarious Muse', 2), choice: 'Maestro' }] }
    expect(check('maestro muse; Lingering Composition; spellcasting class feature', bard, data))
      .toEqual({ missing: [], manual: [] })
    expect(check('Lingering Composition', { ...bard, feats: [] }, data).missing).toHaveLength(1)
    expect(check('Animal Companion', { ...base, className: 'Druid', order: 'Animal' }, data)).toEqual({ missing: [], manual: [] })
    expect(check('ability to cast spells', bard, data)).toEqual({ missing: [], manual: [] })
  })

  it.each([
    ['pf2e', 'Lizardfolk', 'Cloudleaper Lizardfolk', 'Iruxi Glide'],
    ['pf2e', 'Tengu', 'Wavediver Tengu', 'Waxed Feathers'],
    ['pf2e', 'Leshy', 'Pine Leshy', 'Towering Growth'],
    ['sf2e', 'Vesk', 'Frilled Vesk', 'Frilled Vesk Glide'],
    ['sf2e', 'Vesk', 'Enshrined Vesk', 'Shape Statue'],
    ['sf2e', 'Vesk', 'Fork-Tongued Vesk', 'Venomous Cocktail'],
    ['sf2e', 'Vesk', 'Horizon Seeker Vesk', 'Wriggling Tail'],
    ['sf2e', 'Vesk', 'Fork-Tongued Vesk', 'Envenom Magazine'],
    ['sf2e', 'Vesk', 'Enshrined Vesk', 'Memories of Valor'],
    ['sf2e', 'Vesk', 'Enshrined Vesk', 'Fortified Monument'],
    ['sf2e', 'Vesk', 'Wavecrested Vesk', 'Regenerative Blood'],
    ['sf2e', 'Lashunta', 'Damaya Lashunta', 'Psychic Scholar'],
    ['sf2e', 'Android', 'Hellforged Android', 'Hardened Plates'],
  ] as const)('checks %s %s ancestry feat heritage prerequisites', (system, ancestry, heritage, name) => {
    const data = [
      { ...entry('heritage', heritage), systems: [system] },
      { ...entry('feat', name, { prerequisite: `${heritage} heritage` }, 1, [ancestry]), systems: [system] },
    ]
    const c: Character = { ...base, systems: [system], ancestry, heritage }
    const slot = { key: 'ancestry:5:0', category: 'ancestry' as const, level: 5 }
    expect(eligibleFeats(data, c, slot)).toContain(data[1])
    expect(eligibleFeats(data, { ...c, heritage: 'Different heritage' }, slot)).not.toContain(data[1])
    expect(eligibleFeats(data, { ...c, ancestry: 'Human' }, slot)).not.toContain(data[1])
  })

  it('checks Vesk prerequisite alternatives and feat chains', () => {
    const platedHeritage = entry('heritage', 'Plated Vesk')
    const enshrinedHeritage = entry('heritage', 'Enshrined Vesk')
    const armorAce = entry('feat', 'Armor Ace', {}, 1, ['Vesk'])
    const platedDeflection = entry('feat', 'Plated Deflection', { prerequisite: 'Plated Vesk heritage or Armor Ace' }, 9, ['Vesk'])
    const memories = entry('feat', 'Memories of Valor', { prerequisite: 'Enshrined Vesk heritage' }, 9, ['Vesk'])
    const noMemory = entry('feat', 'No Memory Left Behind', { prerequisite: 'Memories of Valor' }, 13, ['Vesk'])
    const entries = [platedHeritage, enshrinedHeritage, armorAce, platedDeflection, memories, noMemory]
    const check = (character: Character, feat: ContentEntry) => featPrerequisiteChecker(character, entries)(feat)
    const plated: Character = { ...base, systems: ['sf2e'], ancestry: 'Vesk', heritage: 'Plated Vesk', level: 13 }
    const armored: Character = { ...plated, heritage: 'Frilled Vesk', feats: [selected('Armor Ace')] }
    expect(check(plated, platedDeflection)).toEqual({ missing: [], manual: [] })
    expect(check(armored, platedDeflection)).toEqual({ missing: [], manual: [] })
    expect(check({ ...plated, heritage: 'Frilled Vesk' }, platedDeflection).missing).toEqual(['Plated Vesk heritage or Armor Ace'])

    const enshrined: Character = { ...plated, heritage: 'Enshrined Vesk',
      feats: [{ ...selected('Memories of Valor', 9), type: 'Ancestry Feat', level: 9, slot: 'ancestry:9:0' }] }
    expect(check(enshrined, noMemory)).toEqual({ missing: [], manual: [] })
    expect(check({ ...enshrined, heritage: 'Frilled Vesk' }, noMemory).missing).toEqual(['Enshrined Vesk heritage'])
    expect(check({ ...enshrined, feats: [] }, noMemory).missing).toEqual(['Memories of Valor'])
  })

  it('requires an environmental Elf heritage when selecting Wandering Heart', () => {
    const prerequisite = 'Arctic Elf, Cavern Elf, Desert Elf, Woodland Elf, or any other elf heritage based on adapting to an environment'
    for (const heritage of ['Arctic Elf', 'Cavern Elf', 'Desert Elf', 'Woodland Elf', 'Aquatic Elf']) {
      expect(check(prerequisite, { ...base, ancestry: 'Elf', heritage })).toEqual({ missing: [], manual: [] })
    }
    for (const heritage of ['Ancient Elf', 'Seer Elf', 'Whisper Elf', undefined]) {
      expect(check(prerequisite, { ...base, ancestry: 'Elf', heritage }).missing).toEqual([prerequisite])
    }
    expect(check(prerequisite, { ...base, ancestry: 'Elf', heritage: 'Dhampir' }).missing).toEqual([prerequisite])
    expect(check(prerequisite, { ...base, ancestry: 'Elf', heritage: 'Unrecognized Elf' }))
      .toEqual({ missing: [], manual: [prerequisite] })
    const feat = entry('feat', 'Wandering Heart', { prerequisite }, 13, ['Elf'])
    const slot = { key: 'ancestry:13:0', category: 'ancestry' as const, level: 13 }
    const elf = { ...base, level: 13, ancestry: 'Elf' }
    expect(featSelectionPrerequisiteChecker({ ...elf, heritage: 'Whisper Elf' }, [feat], slot)(feat).missing)
      .toContain(prerequisite)
    expect(eligibleFeats([feat], { ...elf, heritage: 'Woodland Elf' }, slot)).toContain(feat)
    expect(eligibleFeats([feat], { ...elf, heritage: 'Ancient Elf' }, slot)).not.toContain(feat)
    expect(eligibleFeats([feat], { ...elf, heritage: 'Whisper Elf' }, slot)).not.toContain(feat)
    expect(eligibleFeats([feat], { ...elf, ancestry: 'Human', heritage: 'Ancient Elf' }, slot)).not.toContain(feat)
  })

  it('ignores selected feat prerequisites for Otherworldly Acumen, Expert Longevity, and Universal Longevity', () => {
    for (const name of ['Otherworldly Acumen', 'Expert Longevity', 'Universal Longevity']) {
      const feat = entry('feat', name, { prerequisite: 'a prerequisite that is no longer required' }, 9, ['Elf'])
      expect(featPrerequisiteChecker(base, [feat])(feat)).toEqual({ missing: [], manual: [] })
    }
  })

  it('restricts Otherworldly Magic to Elf ancestry without inventing a prerequisite', () => {
    const feat = entry('feat', 'Otherworldly Magic', {}, 1, ['Elf'])
    const slot = { key: 'ancestry:1:0', category: 'ancestry' as const, level: 1 }
    expect(eligibleFeats([feat], { ...base, ancestry: 'Elf' }, slot)).toContain(feat)
    expect(eligibleFeats([feat], { ...base, ancestry: 'Human' }, slot)).not.toContain(feat)
  })

  it('handles AND, OR, parentheses, Oxford lists, and inherited rank or specialization wording', () => {
    const data = [entry('feat', 'Cleave'), entry('feat', 'Knockback'), entry('feat', 'Thrash'),
      ...['Armor', 'Construct', 'Weapon'].map((name) => entry('subclass', name, { class: 'Inventor' }))]
    const c = { ...base, skillPicks: ['Athletics', 'Nature'], feats: [selected('Cleave')],
      skillIncreases: { 3: 'Athletics', 5: 'Nature' } }
    expect(check('Cleave; (Knockback or Thrash)', c, data).missing).toEqual(['Knockback or Thrash'])
    expect(check('Cleave or Knockback', c, data).missing).toEqual([])
    expect(check('Cleave; expert in Athletics and Nature', c, data)).toEqual({ missing: [], manual: [] })
    expect(check('Trained in Arcana, Occultism, or Religion', c, data).missing).toHaveLength(1)
    expect(check('Trained in Arcana, Nature, Occultism, or Religion', c, data)).toEqual({ missing: [], manual: [] })
    expect(check('armor, construct, or weapon innovation', { ...base, className: 'Inventor', subclass: 'Armor' }, data)).toEqual({ missing: [], manual: [] })
    expect(check('armor, construct, or weapon innovation', { ...base, className: 'Inventor', subclass: 'Other' }, data).missing).toHaveLength(1)
  })

  it('does not split conjunctions or commas inside known feat names', () => {
    const names = ['Come and Get Me', 'Poisoned Sticks and Stones', 'Ready, Set, Go']
    const data = names.map((name) => entry('feat', name))
    const c = { ...base, feats: names.map((name, i) => selected(name, i + 1)) }
    expect(check('Come and Get Me; Poisoned Sticks and Stones', c, data)).toEqual({ missing: [], manual: [] })
    expect(check('Come and Get Me and Ready, Set, Go', c, data)).toEqual({ missing: [], manual: [] })
    expect(check('Come and Get Me and Ready, Set, Go', { ...c, feats: [c.feats[0]] }, data).missing).toEqual(['Ready, Set, Go'])
  })

  it.each([
    ['Trained in Medicine or Tian Xia Lore', 'Medicine', 'Tian Xia Lore', 1],
    ['Expert in Crafting or Cooking Lore', 'Crafting', 'Cooking Lore', 2],
    ['Expert in Religion or Expert in Undead Lore', 'Religion', 'Undead Lore', 2],
    ['Master in Crafting, Master in Medicine, or Herbalism Lore', 'Medicine', 'Herbalism Lore', 3],
  ] as const)('accepts either qualified skill in %s without treating the whole expression as a Lore name', (prerequisite, skill, lore, rank) => {
    const c: Character = { ...base, skillPicks: [skill],
      skillIncreases: Object.fromEntries([3, 7].slice(0, rank - 1).map((level) => [level, skill])) }
    expect(check(prerequisite, c)).toEqual({ missing: [], manual: [] })
    expect(check(prerequisite, { ...base, lores: [{ name: lore, rank }] })).toEqual({ missing: [], manual: [] })
    expect(check(prerequisite).missing).toHaveLength(1)
  })

  it('resolves named ancestry feat prerequisites using their ancestry source rather than another same-named feat', () => {
    const ancestry = entry('feat', 'Draconic Scent', {}, 1, ['Dragonblood'])
    const archetype = { ...entry('feat', 'Draconic Scent', { prerequisite: 'Dragon Disciple Dedication' }, 1, ['Archetype']),
      id: 'archetype:scent' }
    const c: Character = { ...base, ancestry: 'Human', heritage: 'Dragonblood',
      feats: [{ ...selected('Draconic Scent'), type: 'Ancestry Feat', slot: 'ancestry:1:0' }] }
    expect(check('Draconic Scent', c, [archetype, ancestry, entry('feat', 'Dragon Disciple Dedication')]))
      .toEqual({ missing: [], manual: [] })
  })

  it('allows ancestry feats granted by a versatile heritage without granting access to other heritages', () => {
    const feat = entry('feat', 'Draconic Scent', {}, 1, ['Dragonblood'])
    const slot = { key: 'ancestry:1:0', category: 'ancestry' as const, level: 1 }
    expect(eligibleFeats([feat], { ...base, ancestry: 'Human', heritage: 'Dragonblood' }, slot)).toContain(feat)
    expect(eligibleFeats([feat], { ...base, ancestry: 'Human', heritage: 'Aiuvarin' }, slot)).not.toContain(feat)
  })

  it('uses level-appropriate skill ranks, abilities, class features, and background-granted feats', () => {
    const c: Character = { ...base, skillPicks: ['Athletics'], skillIncreases: { 3: 'Athletics', 7: 'Athletics' } }
    expect(check('master in Athletics', c, [], 6).missing).toHaveLength(1)
    expect(check('master in Athletics', c, [], 7).missing).toHaveLength(0)
    expect(check('Strength +2; Dexterity 12', c).missing).toEqual([])
    expect(check('Intelligence +1', c).missing).toEqual(['Intelligence +1'])
    const data = [entry('classFeature', 'Weapon Specialization', { class: 'Barbarian' }, 7),
      entry('feat', 'Shield Block'), entry('background', 'Guard', { feat: 'Shield Block' })]
    expect(check('weapon specialization', c, data, 6).missing).toHaveLength(1)
    expect(check('weapon specialization', c, data, 7).missing).toHaveLength(0)
    expect(check('Shield Block', { ...c, background: 'Guard' }, data)).toEqual({ missing: [], manual: [] })
  })

  it('checks armor, weapons, saves, Lore, and senses without treating unknown qualifications as satisfied', () => {
    const klass = entry('class', 'Barbarian', {
      attack_proficiency: 'Trained in martial weapons', defense_proficiency: 'Trained in medium armor',
      fortitude_proficiency: 'Expert',
    })
    const c = { ...base, ancestry: 'Elf', lores: [{ name: 'Warfare Lore', rank: 3 }] }
    const data = [klass, entry('ancestry', 'Elf', { vision: 'Low-Light Vision' })]
    expect(check('trained in medium armor and martial weapons; expert in Fortitude saves', c, data)).toEqual({ missing: [], manual: [] })
    expect(check('master in one or more Lore skills', c, data)).toEqual({ missing: [], manual: [] })
    expect(check('trained in Astrology Lore or trained in Occultism', c, data).missing).toHaveLength(1)
    expect(check('low-light vision or scent', c, data)).toEqual({ missing: [], manual: [] })
    expect(check('you have permanent wings', c, data)).toEqual({ missing: [], manual: ['you have permanent wings'] })
    expect(check('trained in a skill with the Recall Knowledge action', c, data).manual).toHaveLength(1)
    expect(check('Cleave or a special blessing from your GM', c, [...data, entry('feat', 'Cleave')]))
      .toEqual({ missing: [], manual: ['Cleave or a special blessing from your GM'] })
  })

  it('uses Aiuvarin-granted low-light vision for vision prerequisites', () => {
    const aiuvarin = entry('heritage', 'Aiuvarin', { grants_vision: 'Low-Light Vision' })
    const feat = entry('feat', 'Nocturnal Senses', { prerequisite: 'low-light vision or scent' }, 6, ['Barbarian'])
    const c = { ...base, level: 6, className: 'Barbarian', ancestry: 'Human', heritage: 'Aiuvarin' }
    expect(featPrerequisiteChecker(c, [aiuvarin, feat])(feat).missing).toEqual([])
  })

  it.each([
    ['Ancestral Linguistics', 'Ancestral Longevity'],
    ['Ancestral Longevity', 'at least 100 years old'],
  ])('does not enforce %s prerequisite %s', (name, prerequisite) => {
    const feat = entry('feat', name, { prerequisite }, 1, ['Elf'])
    expect(featPrerequisiteChecker({ ...base, level: 1, ancestry: 'Human' }, [feat])(feat).missing).toEqual([])
  })

  it('reports cyclic dependencies and ambiguous source versions rather than accepting them', () => {
    const a = entry('feat', 'First', { prerequisite: 'Second' })
    const b = entry('feat', 'Second', { prerequisite: 'First' })
    const c = { ...base, feats: [selected('First'), selected('Second')] }
    expect(check('First', c, [a, b]).missing.join()).toContain('Circular prerequisite')
    const variant = { ...a, id: 'variant', data: { prerequisite: 'Third' } }
    expect(check('First', c, [a, variant]).manual).toEqual(['Verify source version of First'])
    expect(check('First', { ...c, entryIds: ['variant'] }, [a, variant, entry('feat', 'Third')]).missing).toEqual(['Third'])
  })
})

it('treats Hellknight plate proficiency prerequisites as heavy armor', () => {
  const c = { ...base, className: 'Fighter' }
  for (const text of ['trained in Hellknight plate', 'expert in Hellknight half plate or Hellknight plate']) {
    expect(check(text, c).manual).toEqual([])
  }
})

it('does not ask to verify Hellknight Test membership prerequisites', () => {
  expect(check('passed the Hellknight Test', base).manual).toEqual([])
})

describe('sorcerer bloodline prerequisites', () => {
  const facts = (over: Partial<PrerequisiteFacts>) => ({ className: 'Sorcerer', subclass: 'Imperial', feats: [], features: [], ...over }) as PrerequisiteFacts
  const run = (text: string, f: PrerequisiteFacts) => createFeatPrerequisiteChecker([], { level: 12, entryIds: [], knownOrders: [], facts: () => f })(target(text))
  it('evaluates creature-based bloodlines', () => {
    expect(run('a bloodline based on a specific type of creature', facts({ subclass: 'Aberrant' }))).toEqual({ missing: [], manual: [] })
    expect(run('a bloodline that corresponds with a creature trait', facts({ subclass: 'Imperial' })).missing).toHaveLength(1)
  })
  it('evaluates bloodline spell and tradition automatically', () => {
    expect(run('bloodline spell', facts({})).missing).toEqual([])
    expect(run('bloodline spell', facts({ subclass: undefined })).missing).toEqual(['bloodline spell'])
    expect(run('able to cast arcane or occult spells', facts({ spellTraditions: ['Occult'], knowsSpell: () => false }))).toEqual({ missing: [], manual: [] })
    expect(run('able to cast arcane or occult spells', facts({ spellTraditions: ['Divine'], knowsSpell: () => false })).missing).toEqual(['able to cast arcane or occult spells'])
    expect(run('able to cast arcane or occult spells; able to cast junk armor', facts({ spellTraditions: ['Arcane'], knowsSpell: () => true }))).toEqual({ missing: [], manual: [] })
    expect(run('able to cast junk armor', facts({ knowsSpell: name => name === 'Junk Armor' }))).toEqual({ missing: [], manual: [] })
    expect(run('able to cast junk armor', facts({ knowsSpell: () => false })).missing).toEqual(['able to cast junk armor'])
    expect(run('ServoShell programming language', facts({ programmingLanguages: ['ServoShell'] }))).toEqual({ missing: [], manual: [] })
    expect(run('FORTRUN or ServoShell programming language', facts({ programmingLanguages: ['ServoShell'] }))).toEqual({ missing: [], manual: [] })
    expect(run('ServoShell programming language', facts({ programmingLanguages: ['Viper'] })).missing).toEqual(['ServoShell programming language'])
    expect(run('bloodline that grants arcane spells', facts({ bloodlineTraditions: ['Arcane'] }))).toEqual({ missing: [], manual: [] })
    expect(run('bloodline that grants divine spells', facts({ bloodlineTraditions: ['Arcane'] })).missing).toEqual(['bloodline that grants divine spells'])
  })
})

describe('sorcerer bloodline spells', () => {
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
  const entries = hits.filter(hit => hit._source?.category === 'bloodline' || hit._source?.category === 'spell')
    .map(hit => mapAonHit(hit, 'pf2e')).filter((item): item is ContentEntry => !!item)
  const sorcerer = (subclass: string, extra: Partial<Character> = {}): Character =>
    ({ ...base, className: 'Sorcerer', subclass, level: 5, ...extra })
  it('grants gifts and the initial bloodline spell', () => {
    const c = sorcerer('Imperial')
    expect(classExtraSlots(c, entries).filter(s => s.key.startsWith('bloodline-gift')).map(s => s.spell))
      .toEqual(['Detect Magic', 'Force Barrage', 'Dispel Magic', 'Haste'])
    expect(focusSpells(c, entries).spells.map(s => s.name)).toEqual(['Ancestral Memories'])
  })
  it('uses the draconic exemplar for tradition and gifts', () => {
    const c = sorcerer('Draconic', { subclassSkillChoices: { 'Sorcerer:Draconic': 'Divine' } })
    expect(classExtraSlots(c, entries).find(s => s.key === 'bloodline-gift:2')?.spell).toBe('Augury')
  })
})

it('Greater Mental Evolution adds a repertoire spell per rank', async () => {
  const { classRepertoireRows } = await import('./builder')
  const sorc: Character = { ...base, className: 'Sorcerer', subclass: 'Imperial', level: 16 }
  const withFeat = { ...sorc, feats: [{ name: 'Greater Mental Evolution', type: 'Class Feat', level: 16, slot: 'class:16:0' }] }
  expect(classRepertoireRows(withFeat)![3]).toBe(classRepertoireRows(sorc)![3]! + 1)
})
