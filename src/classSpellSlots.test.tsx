import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, onTestFinished } from 'vitest'
import { animistApparitionSlots, classExtraSlots, junkomancerSpellOptions, junkomancerSpellSlots, classRepertoireRows, classSpellcasting, classSpellSlots, eligibleFeats, featPrerequisiteChecker, focusSpells, knowsSpell,
  languageAllowance, featChoiceOptions } from './builder'
import { AnimistApparitionSpells, SpellsSection } from './SpellsSection'
import { SearchableSelect } from './SearchableSelect'
import { FeatSlots } from './FeatSlots'
import { homebrewCharacterOptions } from './supplemental'
import { arcaneTattooSchools, featSpellOptions, grantedFeatSpells } from './featSpells'
import { mapAonHit } from './aon'
import pf2eSnapshot from '../public/data/aon-pf2e.json?raw'
import { TECHNOMANCER_LANGUAGE_RULES } from './technomancer'
import type { Character, ContentEntry } from './types'
import { getSettings, updateSettings } from './settings'

const base: Character = {
  id: 'caster', name: 'Caster', className: 'Bard', systems: ['pf2e'], level: 1,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 18 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const baseEntry = (name: string): ContentEntry => ({
  id: name, name, kind: 'class', systems: ['pf2e'], source: 'official', level: 1, traits: [],
  data: {}, description: '', effects: [], updatedAt: 0,
})
const findElement = (node: ReactNode, type: unknown, label: string): ReactElement<Record<string, unknown>> | undefined => {
  let found: ReactElement<Record<string, unknown>> | undefined
  Children.forEach(node, child => {
    if (found || !isValidElement<Record<string, unknown>>(child)) return
    found = child.type === type && child.props['aria-label'] === label
      ? child : findElement(child.props.children as ReactNode, type, label)
  })
  return found
}

it.each([[6, 1], [7, 1], [8, 2], [9, 2], [10, 3], [18, 7], [19, 7], [20, 8]])(
  'grants one Ceremonial Knife slot at level %i with rank %i', (level, rank) => {
    const dagger: ContentEntry = { ...baseEntry('Dagger'), kind: 'weapon', data: { weapon_group: 'Knife' } }
    const c: Character = { ...base, className: 'Witch', level,
      feats: [{ name: 'Ceremonial Knife', type: 'Class Feat', level: 6 }],
      weapons: ['first', 'second'].map(id => ({ id, name: dagger.name, potency: 0, striking: 0, runes: [] })) }
    const slots = (character: Character, entries = [dagger]) =>
      classExtraSlots(character, entries).filter(slot => slot.source === 'Ceremonial Knife')
    expect(slots(c)).toEqual([{ key: 'ceremonial-knife', rank, source: 'Ceremonial Knife' }])
    expect(slots({ ...c, weapons: [] })).toEqual([])
    expect(slots({ ...c, feats: [] })).toEqual([])
    expect(slots({ ...c, className: 'Wizard' })).toEqual([])
    expect(slots({ ...c, level: 5 })).toEqual([])
    expect(slots(c, [{ ...dagger, data: { weapon_group: 'Sword' } }])).toEqual([])
    expect(slots(c, [{ ...dagger, data: { weapon_group: 'Knife', weapon_category: 'Unarmed' } }])).toEqual([])
    expect(slots({ ...c, weapons: undefined, equipment: [{ name: 'Dagger', qty: 1 }] })).toHaveLength(1)
  })

it.each([
  ['Champion', 'Divine Warrior', 'Divine', 'cha'],
  ['Ranger', 'Primal Warrior', 'Primal', 'wis'],
] as const)('adds fixed %s class cantrips through %s', (className, name, tradition, ability) => {
  const feat = homebrewCharacterOptions([]).find(entry => entry.name === name)!
  const spell = (spellName: string, spellTradition: string, traits = ['Cantrip']): ContentEntry => ({
    id: spellName, name: spellName, kind: 'spell', systems: ['pf2e'], source: 'official', level: 1,
    traits, data: { tradition: spellTradition }, description: '', effects: [], updatedAt: 0,
  })

  const entries = [feat, spell('Guidance', 'Divine, Primal'), spell('Test Cantrip', tradition), spell('Bramble Bush', 'Primal'),
    spell('Protect Companion', 'Divine, Primal'), spell('Divine Lance', 'Divine'), spell('Poison Dart', 'Divine, Primal'),
    spell('Electric Arc', 'Arcane, Primal'), spell('Ignition', 'Arcane, Primal'),
    spell('Needle Darts', 'Arcane, Divine, Occult'),
    spell('Other Tradition', tradition === 'Divine' ? 'Primal' : 'Divine'),
    spell('Focus Cantrip', tradition, ['Cantrip', 'Focus']), spell('Ranked Spell', tradition, [])]
  const c: Character = { ...base, className, level: 5, abilities: { ...base.abilities, wis: 16 },
    feats: [{ name, type: 'Class Feat', level: 1, sourceId: feat.id, slot: 'class:1:0' }] }
  expect(eligibleFeats(entries, { ...c, feats: [] }, { key: 'class:1:0', category: 'class', level: 1 })).toContain(feat)
  expect(classSpellSlots(c)).toEqual({ 0: 2 })
  expect(classExtraSlots(c, entries).filter(slot => slot.source === name).map(slot => slot.spell))
    .toEqual(name === 'Primal Warrior' ? ['Electric Arc', 'Ignition'] : ['Divine Lance', 'Needle Darts'])
  expect(classSpellcasting(c, entries)).toMatchObject({ traditions: [tradition], ability })
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(html).toContain('Class Spells')
  expect(html).not.toContain('Protect Companion')
  expect(html).not.toContain('Clear Protect Companion spell slot')
  if (name === 'Primal Warrior') {
    expect(feat.description).toContain('electric arc and ignition cantrips')
    expect(html).toContain('Electric Arc')
    expect(html).toContain('Ignition')
    expect(html).not.toContain('Poison Dart')
    expect(html).not.toContain('Bramble Bush')
    expect(html).not.toContain('Clear Electric Arc spell slot')
    expect(html).not.toContain('Clear Ignition spell slot')
    expect(html).not.toContain('Cantrip slot 1')
    expect(html).not.toContain('Clear Bramble Bush spell slot')
  } else {
    expect(feat.description).toContain('divine lance and needle darts cantrips')
    expect(html).toContain('Needle Darts')
    expect(html).not.toContain('Clear Needle Darts spell slot')
    expect(html).toContain('Divine Lance')
    expect(html).not.toContain('Clear Divine Lance spell slot')
    expect(html).not.toContain('Cantrip slot 1')
    expect(html).not.toContain('Cantrip slot 2')
  }
  expect(html).not.toContain('Other Tradition')
  expect(html).not.toContain('Focus Cantrip')
  expect(html).not.toContain('Ranked Spell')
  expect(html).toContain(`${tradition} DC ${ability === 'cha' ? 21 : 20}`)
  const selected: Character = { ...c, spellcasting: { ability, tradition, rank: 1, slots: {},
    prepared: { '0:0': 'Guidance', '0:1': 'Test Cantrip' } } }
  expect(knowsSpell(selected, entries, 'Protect Companion')).toBe(false)
  expect(knowsSpell(selected, entries, 'Needle Darts')).toBe(name === 'Divine Warrior')
  expect(knowsSpell(selected, entries, 'Electric Arc')).toBe(name === 'Primal Warrior')
  expect(knowsSpell(selected, entries, 'Ignition')).toBe(name === 'Primal Warrior')
  expect(knowsSpell(selected, entries, 'Poison Dart')).toBe(false)
  expect(knowsSpell(selected, entries, 'Guidance')).toBe(false)
  expect(knowsSpell(selected, entries, 'Bramble Bush')).toBe(false)
  expect(knowsSpell(selected, entries, 'Test Cantrip')).toBe(false)
  expect(knowsSpell({ ...selected, feats: [] }, entries, 'Guidance')).toBe(false)
  const selectedHtml = renderToStaticMarkup(<SpellsSection c={selected} entries={entries} save={() => {}} />)
  expect(selectedHtml).toContain('Cantrips')
  expect(selectedHtml).not.toContain('Heightened Level')
  expect(selectedHtml).not.toContain('Clear Protect Companion spell slot')
  expect(selectedHtml).not.toContain('Clear Guidance spell slot')
  if (name === 'Divine Warrior') expect(selectedHtml).not.toContain('Clear Divine Lance spell slot')
  expect(classSpellSlots({ ...c, feats: [] })).toBeUndefined()
  expect(classSpellSlots({ ...c, level: 0 })).toEqual({})
  if (name === 'Primal Warrior') {
    expect(languageAllowance(c, entries).locked).toContain('Wildsong')
    expect(languageAllowance({ ...c, level: 0 }, entries).locked).not.toContain('Wildsong')
  }
})

it('replaces Electric Arc with Vitality Lash for Pharasma vindicators with Primal Warrior', () => {
  const feat = homebrewCharacterOptions([]).find(entry => entry.name === 'Primal Warrior')!
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(pf2eSnapshot)
  const entries = [feat, ...hits.filter(hit => ['Ignition', 'Electric Arc', 'Vitality Lash'].includes(String(hit._source?.name)))
    .map(hit => mapAonHit(hit, 'pf2e')!)]
  const c: Character = { ...base, className: 'Ranger', subclass: 'Vindication', deity: 'Pharasma', level: 5,
    feats: [{ name: feat.name, type: 'Class Feat', level: 1, sourceId: feat.id }] }
  const fixed = (character: Character) => classExtraSlots(character, entries)
    .filter(slot => slot.source === 'Primal Warrior').map(slot => slot.spell)
  expect(fixed(c)).toEqual(['Vitality Lash', 'Ignition'])
  expect(knowsSpell(c, entries, 'Vitality Lash')).toBe(true)
  expect(knowsSpell(c, entries, 'Electric Arc')).toBe(false)
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(html).toContain('Vitality Lash')
  expect(html).toContain('Ignition')
  expect(html).not.toContain('Electric Arc')
  expect(html).not.toContain('Clear Vitality Lash spell slot')
  expect(fixed({ ...c, deity: 'Desna' })).toEqual(['Electric Arc', 'Ignition'])
  expect(fixed({ ...c, subclass: 'Precision' })).toEqual(['Electric Arc', 'Ignition'])
  expect(fixed({ ...c, feats: [] })).toEqual([])
})

it('keeps Tinkerer innate while Westyr grants a class slot', () => {
  const previous = getSettings().innateAutoHeighten
  updateSettings({ innateAutoHeighten: false })
  onTestFinished(() => updateSettings({ innateAutoHeighten: previous }))
  const cantrip = { ...baseEntry('Guidance'), kind: 'spell' as const, traits: ['Cantrip'], data: { tradition: 'Divine' } }
  const levelOne = { ...baseEntry('Fear'), kind: 'spell' as const, data: { tradition: 'Arcane, Occult' } }
  const disguise = { ...levelOne, id: 'Illusory Disguise', name: 'Illusory Disguise' }
  const tinkerer = { name: 'Wayfinder Resonance Tinkerer', type: 'Archetype Feat', level: 4 }
  const repository = { name: "Westyr's Wayfinder Repository", type: 'Archetype Feat', level: 6 }
  const infiltrator = { name: 'Wayfinder Resonance Infiltrator', type: 'Archetype Feat', level: 8 }
  const entries = [cantrip, levelOne, disguise, { ...baseEntry('Wizard'), data: { tradition: 'Arcane' } }]
  const fighter: Character = { ...base, className: 'Fighter', level: 8, feats: [tinkerer, repository, infiltrator] }
  const innateHtml = renderToStaticMarkup(<SpellsSection c={fighter} entries={entries} save={() => {}} />)
  expect(innateHtml).toContain('Innate Spells')
  expect(innateHtml).toContain('aria-label="Wayfinder Resonance Tinkerer cantrip"')
  expect(innateHtml).not.toContain('aria-label="Westyr&#x27;s Wayfinder Repository spell"')
  const disguiseGrant = grantedFeatSpells(fighter, entries).find(grant => grant.source === infiltrator.name)
  expect(disguiseGrant).toMatchObject({ entry: { name: disguise.name }, rank: 2,
    rule: { kind: 'innate', tradition: 'arcane', frequency: 'once per day', fixedRank: true } })
  expect(grantedFeatSpells({ ...fighter, level: 7 }, entries).some(grant => grant.source === infiltrator.name)).toBe(false)
  expect(featSpellOptions(fighter, entries, repository)).toBeUndefined()
  const caster: Character = { ...fighter, className: 'Wizard', feats: [tinkerer, repository],
    spells: [{ name: levelOne.name, entryId: levelOne.id, rank: 1, cantrip: false }] }
  expect(classSpellSlots(caster)?.[1]).toBe(5)
  const classHtml = renderToStaticMarkup(<SpellsSection c={caster} entries={entries} save={() => {}} />)
  expect(classHtml).toContain('Cantrips (0/6)')
  expect(classHtml).toContain('Innate Spells')
  expect(classHtml.match(/aria-label="Wayfinder Resonance Tinkerer cantrip"/g)).toHaveLength(2)
  expect(classHtml).not.toContain('aria-label="Westyr&#x27;s Wayfinder Repository spell"')
  expect(classHtml).toContain('Spell Rank 1 (0/5)')
  const selected: Character = { ...caster, feats: [{ ...tinkerer, choice: cantrip.name }, { ...repository, choice: levelOne.name }] }
  expect(grantedFeatSpells(selected, entries).map(grant => [grant.entry.name, grant.rank, grant.rule.frequency]))
    .toEqual([['Guidance', 4, 'at will']])
  expect(grantedFeatSpells({ ...fighter, level: 3 }, entries)).toEqual([])
})

it('requires class slots and grants Westyr rank 1 or a cantrip without adding repertoire spells', () => {
  const repository = { name: "Westyr's Wayfinder Repository", type: 'Archetype Feat', level: 6 }
  const feat: ContentEntry = { ...baseEntry(repository.name), kind: 'feat' }
  const caster: Character = { ...base, level: 6, feats: [repository] }
  expect(classSpellSlots(caster)?.[1]).toBe((classSpellSlots({ ...caster, feats: [] })?.[1] ?? 0) + 1)
  expect(classRepertoireRows(caster)).toEqual(classRepertoireRows({ ...caster, feats: [] }))
  expect(classSpellSlots({ ...caster, level: 5 })).toEqual(classSpellSlots({ ...caster, level: 5, feats: [] }))
  const champion: Character = { ...caster, className: 'Champion', feats: [
    { name: 'Divine Warrior', type: 'Class Feat', level: 1 }, repository] }
  expect(classSpellSlots(champion)).toEqual({ 0: 3 })
  expect(renderToStaticMarkup(<SpellsSection c={champion} entries={[feat]} save={() => {}} />))
    .toContain('Cantrip slot 1')
  expect(featPrerequisiteChecker(champion, [feat])(feat).missing).toEqual([])
  const higherRanksOnly: Character = { ...caster, className: 'Wizard', feats: [
    { name: 'Flexible Spellcaster Dedication', type: 'Archetype Feat', level: 2 }, repository],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 1, slots: { 0: 5, 2: 2 } } }
  expect(featPrerequisiteChecker(higherRanksOnly, [feat])(feat).missing).toContain('class spell slots or class cantrip slots')
  const fighter: Character = { ...caster, className: 'Fighter',
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 1, slots: { 0: 2, 1: 1 } } }
  expect(classSpellSlots(fighter)).toBeUndefined()
  expect(featPrerequisiteChecker(fighter, [feat])(feat).missing).toContain('class spell slots or class cantrip slots')
  const flexible: Character = { ...caster, className: 'Wizard', feats: [
    { name: 'Flexible Spellcaster Dedication', type: 'Archetype Feat', level: 2 }, repository],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 1, slots: { 0: 5, 1: 2 } } }
  expect(featPrerequisiteChecker(flexible, [feat])(feat).missing).toEqual([])
  expect(renderToStaticMarkup(<SpellsSection c={flexible} entries={[feat, { ...baseEntry('Wizard'), data: { tradition: 'Arcane' } }]} save={() => {}} />))
    .toContain('Spell Rank 1 (0/3)')
})

it('adds a rank 1 casting slot, not a repertoire spell, for Bloodrager Westyr', () => {
  const c: Character = { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 6,
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Divine' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
      { name: "Westyr's Wayfinder Repository", type: 'Archetype Feat', level: 6 }] }
  expect(classSpellSlots(c)).toEqual({ 0: 2, 1: 2, 2: 1 })
  expect(classRepertoireRows(c)).toEqual({ 0: 2, 1: 1, 2: 1 })
  const fear: ContentEntry = { ...baseEntry('Fear'), kind: 'spell', data: { tradition: 'Divine' } }
  const withSpent = (spentSlots: string[]) => renderToStaticMarkup(<SpellsSection c={{ ...c,
    spellcasting: { ability: 'cha', tradition: 'Divine', rank: 1, slots: {},
      prepared: { '1:0': 'Fear' }, spentSlots } }} entries={[fear]} save={() => {}} />)
  expect(withSpent([])).toContain('aria-label="2 of 2 rank 1 spell slots remaining"')
  expect(withSpent(['1:0'])).toContain('aria-label="1 of 2 rank 1 spell slots remaining"')
  expect(withSpent(['1:0'])).toContain('aria-label="Cast spell slot rank 1 slot 1"')
  expect(withSpent(['1:0'])).not.toContain('disabled="" aria-label="Cast spell slot rank 1 slot 1"')
  expect(withSpent(['1:0', '1:1'])).toContain('disabled="" aria-label="Cast spell slot rank 1 slot 1"')
  const withoutRepository = { ...c, feats: c.feats.filter(feat => feat.name !== "Westyr's Wayfinder Repository") }
  expect(classSpellSlots(withoutRepository)?.[1]).toBe(1)
  expect(renderToStaticMarkup(<SpellsSection c={withoutRepository} entries={[fear]} save={() => {}} />))
    .not.toContain('rank 1 spell slots remaining')
})

it('retains the official Westyr feat prerequisites alongside its class-slot requirement', () => {
  const previous = getSettings().pathfinderAgent
  updateSettings({ pathfinderAgent: false })
  onTestFinished(() => updateSettings({ pathfinderAgent: previous }))
  const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(pf2eSnapshot)
  const entry = mapAonHit(hits.find(hit => hit._id === 'feat-2273')!, 'pf2e')!
  const entries = [entry, ...['Pathfinder Agent Dedication', 'Wayfinder Resonance Tinkerer']
    .map(name => ({ ...baseEntry(name), kind: 'feat' as const }))]
  const caster: Character = { ...base, className: 'Wizard', level: 6, feats: [] }
  expect(featPrerequisiteChecker(caster, entries)(entry).missing).toEqual(
    expect.arrayContaining(['Pathfinder Agent Dedication', 'Wayfinder Resonance Tinkerer']))
  const prerequisites = ['Pathfinder Agent Dedication', 'Wayfinder Resonance Tinkerer']
    .map(name => ({ name, type: 'Archetype Feat', level: 2 }))
  expect(featPrerequisiteChecker({ ...caster, feats: prerequisites }, entries)(entry).missing).toEqual([])
})

it.each(['Wizard', 'Cleric'])('grants Westyr slots from %s dedication spellcasting', dedication => {
  const repository = { name: "Westyr's Wayfinder Repository", type: 'Archetype Feat', level: 6 }
  const feat: ContentEntry = { ...baseEntry(repository.name), kind: 'feat' }
  const dedicationFeat = { name: `${dedication} Dedication`, type: 'Archetype Feat', level: 2 }
  const basic = { name: `Basic ${dedication} Spellcasting`, type: 'Archetype Feat', level: 4 }
  const cantrips: Character = { ...base, className: 'Fighter', level: 6, feats: [dedicationFeat, repository] }
  expect(featPrerequisiteChecker(cantrips, [feat])(feat).missing).toEqual([])
  expect(classSpellSlots(cantrips)).toEqual({ 0: 3 })
  expect(renderToStaticMarkup(<SpellsSection c={cantrips} entries={[feat]} save={() => {}} />))
    .toContain('Cantrip slot 3')
  const caster = { ...cantrips, feats: [dedicationFeat, basic, repository] }
  expect(classSpellSlots(caster)).toEqual({ 0: 2, 1: 2, 2: 1 })
  expect(renderToStaticMarkup(<SpellsSection c={caster} entries={[feat]} save={() => {}} />))
    .toContain('Spell Rank 1 (0/2)')
  expect(classSpellSlots({ ...caster, level: 3 })).toEqual({ 0: 2 })
  expect(featPrerequisiteChecker({ ...caster, feats: [{ ...dedicationFeat, level: 7 }, repository] }, [feat])(feat).missing)
    .toContain('class spell slots or class cantrip slots')
})

it('uses manually configured slots for other spellcasting dedications without granting two bonuses', () => {
  const repository = { name: "Westyr's Wayfinder Repository", type: 'Archetype Feat', level: 6 }
  const feat: ContentEntry = { ...baseEntry(repository.name), kind: 'feat' }
  const caster: Character = { ...base, className: 'Fighter', level: 6, feats: [repository,
    { name: 'Sorcerer Dedication', type: 'Archetype Feat', level: 2 },
    { name: 'Basic Sorcerer Spellcasting', type: 'Archetype Feat', level: 4 }],
    spellcasting: { ability: 'cha', tradition: 'Arcane', rank: 1, slots: { 0: 2, 1: 1 } } }
  expect(featPrerequisiteChecker(caster, [feat])(feat).missing).toEqual([])
  expect(renderToStaticMarkup(<SpellsSection c={caster} entries={[feat]} save={() => {}} />))
    .toContain('Spell Rank 1 (0/2)')
  expect(classSpellSlots({ ...caster, className: 'Bard' })?.[1])
    .toBe((classSpellSlots({ ...caster, className: 'Bard', feats: caster.feats.slice(1) })?.[1] ?? 0) + 1)
})

it('heightens Wayfinder Illusory Disguise with the innate heightening house rule', () => {
  const previous = getSettings().innateAutoHeighten
  onTestFinished(() => updateSettings({ innateAutoHeighten: previous }))
  const spell: ContentEntry = { ...baseEntry('Illusory Disguise'), kind: 'spell' }
  const character: Character = { ...base, level: 8,
    feats: [{ name: 'Wayfinder Resonance Infiltrator', type: 'Archetype Feat', level: 8 }] }
  updateSettings({ innateAutoHeighten: true })
  expect(grantedFeatSpells(character, [spell])[0]?.rank).toBe(4)
  expect(grantedFeatSpells({ ...character, level: 13 }, [spell])[0]?.rank).toBe(7)
  updateSettings({ innateAutoHeighten: false })
  expect(grantedFeatSpells(character, [spell])[0]?.rank).toBe(2)
})

it('excludes a feat-granted spell from class spell choices', () => {
  const grant: ContentEntry = { ...baseEntry('Tangle Vine Grant'), id: 'tangle-vine-grant', kind: 'feat',
    spellGrants: [{ kind: 'innate', spells: ['Tangle Vine'], tradition: 'primal', frequency: 'at will', heightened: true }] }
  const tangleVine: ContentEntry = { ...baseEntry('Tangle Vine'), id: 'tangle-vine', kind: 'spell',
    traits: ['Cantrip'], data: { tradition: 'Primal' } }
  const c: Character = { ...base, className: 'Druid', level: 1,
    feats: [{ name: grant.name, type: 'Ancestry Feat', level: 1, sourceId: grant.id, slot: 'ancestry:1:0' }] }
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={[grant, tangleVine]} save={() => {}} />)
  const cantripPicker = /<select[^>]*aria-label="Cantrip slot 1"[\s\S]*?<\/select>/.exec(html)?.[0]
  expect(cantripPicker).toBeDefined()
  expect(cantripPicker).not.toContain('Tangle Vine')
})

it('excludes item and class spells from other Witchwarper and innate choices', () => {
  const previous = getSettings().uniqueInnateSpellChoices
  onTestFinished(() => updateSettings({ uniqueInnateSpellChoices: previous }))
  updateSettings({ uniqueInnateSpellChoices: true })
  const spell = (name: string): ContentEntry => ({ ...baseEntry(name), id: name.toLowerCase(), kind: 'spell',
    systems: ['sf2e'], traits: ['Cantrip'], data: { tradition: 'Arcane' } })
  const vine = spell('Tangle Vine')
  const frostbite = spell('Frostbite')
  const other = spell('Other Cantrip')
  const germinator: ContentEntry = { ...baseEntry('Tangle Vine Germinator'), id: 'germinator',
    kind: 'item', systems: ['sf2e'], data: { item_category: 'Augmentations' } }
  const nanites: ContentEntry = { ...baseEntry('Magitech Nanites'), id: 'nanites', kind: 'feat', systems: ['sf2e'] }
  const entries = [vine, frostbite, other, germinator, nanites]
  const c: Character = { ...base, className: 'Witchwarper', systems: ['sf2e'], subclass: 'Analyst',
    boosts: { class: 'int' }, feats: [{ name: nanites.name, type: 'Ancestry Feat', level: 1 }],
    augmentations: [{ id: 'implant', entryId: germinator.id, name: germinator.name, slot: 'standard' }],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 1, slots: {}, repertoire: { '0:1': frostbite.id } } }
  const picker = (html: string, label: string) =>
    new RegExp(`<select[^>]*aria-label="${label}"[\\s\\S]*?</select>`).exec(html)?.[0] ?? ''
  const render = (character: Character) => renderToStaticMarkup(<SpellsSection c={character} entries={entries} save={() => {}} />)
  const html = render(c)
  const innate = picker(html, 'Magitech Nanites cantrip 1')
  const classPicker = picker(html, 'Witchwarper cantrip 3')
  expect(innate).toContain('Other Cantrip')
  expect(innate).not.toContain('Frostbite')
  expect(innate).not.toContain('Tangle Vine')
  expect(classPicker).toContain('Other Cantrip')
  expect(classPicker).not.toContain('Tangle Vine')
  expect(render({ ...c, augmentations: [] })).toContain('Tangle Vine')
  updateSettings({ uniqueInnateSpellChoices: false })
  expect(picker(render(c), 'Magitech Nanites cantrip 1')).toContain('Frostbite')
  expect(picker(render(c), 'Witchwarper cantrip 3')).toContain('Tangle Vine')
})

it('shows remastered tattoo spells alongside class spells with separate innate uses', () => {
  const feat: ContentEntry = { ...baseEntry('Arcane Tattoos'), kind: 'feat', traits: ['Human'] }
  const school: ContentEntry = { ...baseEntry('School of the Boundary'), kind: 'subclass',
    data: { class: 'Wizard' }, description: 'Curriculum Cantrips: Void Warp; 1st: Grim Tendrils; 2nd: Darkness; 3rd: Bind Undead; School Spells' }
  const spell: ContentEntry = { ...baseEntry('Void Warp'), kind: 'spell', traits: ['Cantrip'],
    data: { tradition: 'Arcane, Primal' } }
  const tendrils: ContentEntry = { ...baseEntry('Grim Tendrils'), kind: 'spell', level: 1, data: { tradition: 'Arcane' } }
  const darkness: ContentEntry = { ...baseEntry('Darkness'), kind: 'spell', level: 2, data: { tradition: 'Arcane' } }
  const bind: ContentEntry = { ...baseEntry('Bind Undead'), kind: 'spell', level: 3, data: { tradition: 'Arcane' } }
  const unrelated: ContentEntry = { ...spell, id: 'Other', name: 'Other' }
  const sorcerer: ContentEntry = { ...baseEntry('Sorcerer'), data: { tradition: 'Arcane' } }
  const selection = { name: feat.name, type: 'Ancestry Feat', level: 1, sourceId: feat.id,
    choice: school.name, spellChoice: spell.name }
  const ornate = { name: 'Ornate Tattoo', type: 'Ancestry Feat', level: 5, choice: tendrils.name }
  const virtue = { name: 'Virtue-Forged Tattoos', type: 'Ancestry Feat', level: 9, choice: darkness.name }
  const c: Character = { ...base, className: 'Sorcerer', ancestry: 'Human', level: 9, feats: [selection, ornate, virtue] }
  const entries = [feat, school, spell, tendrils, darkness, bind, unrelated, sorcerer]
  expect(featSpellOptions(c, entries, selection)?.map(option => option.name)).toEqual(['Void Warp'])
  expect(featSpellOptions(c, entries, ornate)?.map(option => option.name)).toEqual(['Grim Tendrils'])
  expect(featSpellOptions(c, entries, virtue)?.map(option => option.name)).toEqual(['Bind Undead', 'Darkness', 'Grim Tendrils'])
  expect(grantedFeatSpells(c, entries).find(grant => grant.source === feat.name))
    .toMatchObject({ entry: { name: 'Void Warp' }, rank: 5, rule: { kind: 'innate', frequency: 'at will' } })
  expect(grantedFeatSpells(c, entries).find(grant => grant.source === virtue.name))
    .toMatchObject({ entry: { name: 'Darkness' }, rank: 5, rule: { kind: 'innate', frequency: 'once per day' } })
  expect(classSpellSlots(c)?.[0]).toBe(5)
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  const classSection = html.slice(html.indexOf('class-spell-slots'), html.indexOf('<div hidden=""', html.indexOf('class-spell-slots')))
  expect(classSection).toContain('Clear Void Warp spell slot')
  expect(classSection).toContain('Clear Grim Tendrils spell slot')
  expect(classSection).toContain('Clear Darkness spell slot')
  expect(html).not.toContain('Arcane Spell Rank 5')
  const noncaster = { ...c, className: 'Fighter' }
  const innateHtml = renderToStaticMarkup(<SpellsSection c={noncaster} entries={entries} save={() => {}} />)
  expect(innateHtml).toContain('Arcane Spell Rank 5')
  expect(innateHtml).toContain('Clear Void Warp spell slot')
  const unselected = { ...noncaster, feats: [{ ...selection, spellChoice: undefined }] }
  const unselectedHtml = renderToStaticMarkup(<SpellsSection c={unselected} entries={entries} save={() => {}} />)
  expect(unselectedHtml).toContain('Innate Spells')
  expect(unselectedHtml).toContain('aria-label="Arcane Tattoos spell"')
})

it('uses actual Boundary curriculum for tattoo choices', () => {
  const hits = JSON.parse(pf2eSnapshot)
  const entries: ContentEntry[] = hits.filter((hit: { _source?: { category?: string; name?: string } }) =>
    hit._source?.category === 'spell' || hit._source?.name === 'School of the Boundary')
    .map((hit: Parameters<typeof mapAonHit>[0]) => mapAonHit(hit, 'pf2e'))
    .filter((entry: ContentEntry | null): entry is ContentEntry => !!entry)
  const tattoo = { name: 'Arcane Tattoos', type: 'Ancestry Feat', level: 1, choice: 'School of the Boundary' }
  const c: Character = { ...base, level: 9, feats: [tattoo] }
  expect(featSpellOptions(c, entries, tattoo)?.map(entry => entry.name)).toEqual(['Telekinetic Hand', 'Void Warp'])
  const ornate = { name: 'Ornate Tattoo', type: 'Ancestry Feat', level: 5 }
  expect(featSpellOptions(c, entries, ornate)?.map(entry => entry.name))
    .toEqual(['Grim Tendrils', 'Phantasmal Minion', 'Summon Undead'])
})

it('reuses tattoo school lookups and refreshes them for replacement catalogs', () => {
  const school = (name: string): ContentEntry => ({ ...baseEntry(name), kind: 'subclass',
    data: { class: 'Wizard' }, description: 'Curriculum Cantrips: Shield; School Spells' })
  const entries = [school('School B'), school('School A')]
  let reads = 0
  const catalog = new Proxy(entries, { get(target, property, receiver) {
    if (property === 'filter') reads++
    return Reflect.get(target, property, receiver)
  } })
  expect(arcaneTattooSchools(catalog).map(entry => entry.name)).toEqual(['School A', 'School B'])
  expect(arcaneTattooSchools(catalog).map(entry => entry.name)).toEqual(['School A', 'School B'])
  expect(reads).toBe(1)
  const replacement = [school('School C')]
  expect(arcaneTattooSchools(replacement).map(entry => entry.name)).toEqual(['School C'])
})

it('grants Imperial bloodline focus spells when their feats are selected', () => {
  const hits = JSON.parse(pf2eSnapshot)
  const bloodline = mapAonHit(hits.find((hit: { _source?: { category?: string; name?: string } }) =>
    hit._source?.category === 'bloodline' && hit._source.name === 'Imperial'), 'pf2e')!
  const c: Character = { ...base, className: 'Sorcerer', subclass: 'Imperial', level: 10,
    feats: [{ name: 'Advanced Bloodline', type: 'Class Feat', level: 6 },
      { name: 'Greater Bloodline', type: 'Class Feat', level: 10 }] }
  expect(focusSpells(c, [bloodline]).spells.map(spell => spell.name))
    .toEqual(['Ancestral Memories', 'Arcane Countermeasure', 'Extend Blood Magic'])
  expect(focusSpells({ ...c, level: 1 }, [bloodline]).spells.map(spell => spell.name)).toEqual(['Ancestral Memories'])
})

it('derives sorcerer tradition from bloodline and draconic exemplar', () => {
  const hits = JSON.parse(pf2eSnapshot)
  const entries: ContentEntry[] = hits.filter((hit: { _source?: { category?: string; name?: string } }) =>
    hit._source?.category === 'bloodline' && ['Imperial', 'Angelic', 'Elemental', 'Draconic'].includes(hit._source.name ?? ''))
    .map((hit: Parameters<typeof mapAonHit>[0]) => mapAonHit(hit, 'pf2e'))
    .filter((entry: ContentEntry | null): entry is ContentEntry => !!entry)
  entries.push({ ...baseEntry('Sorcerer'), data: { tradition: 'Arcane, Divine, Occult, Primal' } })
  const c: Character = { ...base, className: 'Sorcerer' }
  for (const [subclass, tradition] of [['Imperial', 'Arcane'], ['Angelic', 'Divine'], ['Elemental', 'Primal']]) {
    expect(classSpellcasting({ ...c, subclass }, entries)?.traditions).toEqual([tradition])
  }
  for (const tradition of ['Arcane', 'Divine', 'Occult', 'Primal']) {
    expect(classSpellcasting({ ...c, subclass: 'Draconic',
      subclassSkillChoices: { 'Sorcerer:Draconic': tradition } }, entries)?.traditions).toEqual([tradition])
  }
  expect(classSpellcasting({ ...c, subclass: 'Draconic' }, entries)).toBeUndefined()
})

it('does not reoffer a learned cantrip that is also granted by another source', () => {
  const grant: ContentEntry = { ...baseEntry('Protect Companion Grant'), id: 'protect-companion-grant', kind: 'feat',
    spellGrants: [{ kind: 'innate', spells: ['Protect Companion'], tradition: 'divine', frequency: 'at will', heightened: true }] }
  const spell: ContentEntry = { ...baseEntry('Protect Companion'), kind: 'spell', traits: ['Cantrip'],
    data: { tradition: 'Divine' } }
  const cleric: ContentEntry = { ...baseEntry('Cleric'), data: { tradition: 'Divine' } }
  const c: Character = { ...base, className: 'Cleric', level: 1,
    spells: [{ name: spell.name, rank: 0, cantrip: true, entryId: spell.id }],
    feats: [{ name: grant.name, type: 'Ancestry Feat', level: 1, sourceId: grant.id }] }
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={[grant, spell, cleric]} save={() => {}} />)
  const cantripPicker = /<select[^>]*aria-label="Cantrip slot 1"[\s\S]*?<\/select>/.exec(html)?.[0]
  expect(cantripPicker).toBeDefined()
  expect(cantripPicker).not.toContain('Protect Companion')
})

it('shows duplicate same-system spell records only once in a class slot picker', () => {
  const ray = (id: string): ContentEntry => ({ ...baseEntry('Admonishing Ray'), id, kind: 'spell', level: 1,
    data: { tradition: 'Occult' } })
  const bard: ContentEntry = { ...baseEntry('Bard'), data: { tradition: 'Occult' } }
  const c: Character = { ...base, className: 'Bard', level: 1,
    spells: [
      { name: 'Admonishing Ray', rank: 1, cantrip: false, entryId: 'admonishing-ray-one' },
      { name: 'Admonishing Ray', rank: 1, cantrip: false, entryId: 'admonishing-ray-two' },
    ] }
  const html = renderToStaticMarkup(<SpellsSection c={c}
    entries={[ray('admonishing-ray-one'), ray('admonishing-ray-two'), bard]} save={() => {}} />)
  const rankPicker = /<select[^>]*aria-label="Spell Rank 1 slot 1"[\s\S]*?<\/select>/.exec(html)?.[0]
  expect(rankPicker).toBeDefined()
  expect(rankPicker?.match(/Admonishing Ray/g)).toHaveLength(1)
})

it.each([
  ['Bard', 1, { 0: 5, 1: 2 }],
  ['Bard', 3, { 0: 5, 1: 3, 2: 2 }],
  ['Cleric', 1, { 0: 5, 1: 6 }],
  ['Druid', 1, { 0: 5, 1: 2 }],
  ['Witch', 2, { 0: 5, 1: 3 }],
  ['Wizard', 19, { 0: 6, 1: 4, 2: 4, 3: 4, 4: 4, 5: 4, 6: 4, 7: 4, 8: 4, 9: 4, 10: 1 }],
  ['Oracle', 1, { 0: 5, 1: 3 }],
  ['Sorcerer', 3, { 0: 5, 1: 4, 2: 3 }],
  ['Magus', 3, { 0: 5, 1: 2, 2: 1 }],
  ['Summoner', 1, { 0: 5, 1: 1 }],
  ['Psychic', 3, { 0: 6, 1: 2, 2: 1 }],
  ['Animist', 19, { 0: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2 }],
])('derives %s slot progression at level %i without saved slot counts', (className, level, expected) => {
  expect(classSpellSlots({ ...base, className, level })).toEqual(expected)
})

it.each([
  [1, { 0: 2, 1: 1 }],
  [7, { 0: 3, 1: 1, 2: 1, 3: 1, 4: 1 }],
  [10, { 0: 3, 1: 2, 2: 2, 3: 2, 4: 1, 5: 1 }],
  [19, { 0: 4, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 1, 10: 1 }],
])('derives Animist apparition spell slots at level %i', (level, expected) => {
  expect(animistApparitionSlots({ ...base, className: 'Animist', level })).toEqual(expected)
})

it('keeps Animist prepared spells separate from spontaneous apparition spells', () => {
  const spell = (id: string, name: string, level: number, tradition: string, traits: string[] = []) => ({
    ...baseEntry(name), id, kind: 'spell' as const, level, traits, data: { tradition },
  })
  const entries = [ { ...baseEntry('Animist'), data: { tradition: 'Divine' } },
    spell('guidance', 'Guidance', 1, 'Divine', ['Cantrip']),
    spell('arcane-spell', 'Arcane Apparition Spell', 1, 'Arcane'),
    spell('divine-spell', 'Divine Prepared Spell', 1, 'Divine') ]
  let c: Character = { ...base, className: 'Animist', level: 1, abilities: { ...base.abilities, wis: 18 } }
  const save = (patch: Partial<Character>) => {
    if (patch.spellcasting) c = { ...c, spellcasting: {
      ...(c.spellcasting ?? { ability: 'wis', tradition: 'Divine', rank: 1, slots: {} }),
      ...patch.spellcasting,
    } }
    else c = { ...c, ...patch }
  }
  expect(classSpellSlots(c)).toEqual({ 0: 2, 1: 1 })
  expect(animistApparitionSlots(c)).toEqual({ 0: 2, 1: 1 })
  const markup = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(markup).toContain('Apparition Spellcasting')
  expect(markup).toContain('Apparition Spell Rank 1')
  expect(markup).toContain('Divine Prepared Spell')
  expect(markup).toContain('Arcane Apparition Spell (Rank 1)')
  expect(markup).not.toContain('Arcane Apparition Spell</option>')

  const add = findElement(AnimistApparitionSpells({ c, entries, save }), SearchableSelect, 'Add apparition spell')
  if (!isValidElement<{ onChange: (event: { target: { value: string } }) => void }>(add)) throw new Error('Missing apparition spell picker')
  add.props.onChange({ target: { value: 'arcane-spell' } })
  expect(c.spellcasting?.apparitionRepertoire).toEqual(['arcane-spell'])

  const slot = findElement(AnimistApparitionSpells({ c, entries, save }), SearchableSelect, 'Apparition spell rank 1 slot 1')
  if (!isValidElement<{ onChange: (event: { target: { value: string } }) => void }>(slot)) throw new Error('Missing apparition slot picker')
  slot.props.onChange({ target: { value: 'arcane-spell' } })
  expect(c.spellcasting?.apparitionSlots?.['apparition:1:0']).toBe('arcane-spell')
})

it.each([
  ['Mystic', 1, { 0: 5, 1: 3 }],
  ['Mystic', 3, { 0: 5, 1: 4, 2: 3 }],
  ['Technomancer', 1, { 0: 5, 1: 2 }],
  ['Technomancer', 3, { 0: 5, 1: 3, 2: 2 }],
])('derives Starfinder %s slots at level %i', (className, level, expected) => {
  expect(classSpellSlots({ ...base, systems: ['sf2e'], className, level })).toEqual(expected)
})

it.each([
  ['Mystic', 4],
  ['Technomancer', 3],
])('adds the Starfinder rank-10 slot for %s at level 19', (className, slotsPerRank) => {
  const slots = classSpellSlots({ ...base, systems: ['sf2e'], className, level: 19 })!
  expect(slots[9]).toBe(slotsPerRank)
  expect(slots[10]).toBe(1)
})

it('derives Mystic connection tradition and caster ability from selected class', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mystic', subclass: 'Elemental', level: 7 }
  expect(classSpellcasting(c, [])).toEqual({ traditions: ['Primal'], rank: 2, ability: 'wis' })
  expect(classSpellcasting({ ...c, subclass: 'Shadow' }, [])?.traditions).toEqual(['Divine'])
  expect(classSpellcasting({ ...c, className: 'Technomancer', subclass: '' }, []))
    .toMatchObject({ traditions: ['Arcane'], ability: 'int' })
})

it('lets Avenger characters switch existing Occult spell slots to Divine', () => {
  const avenger: ContentEntry = { ...baseEntry('Avenger'), kind: 'subclass', data: { class: 'Rogue' } }
  const c: Character = { ...base, className: 'Rogue', subclass: 'Avenger',
    spellcasting: { ability: 'cha', tradition: 'Occult', rank: 1, slots: { 1: 1 } } }
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={[avenger]} save={() => {}} />)
  expect(html).toContain('<option selected="">Occult</option>')
  expect(html).toContain('<option>Divine</option>')
})

it('scales Bloodrager spell attack and DC proficiency with active spellcasting feats', () => {
  const c: Character = { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 20,
    feats: [
      { name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Divine' },
      { name: 'Surging Blood Magic', type: 'Class Feat', level: 12 },
      { name: 'Exultant Blood Magic', type: 'Class Feat', level: 18 },
    ] }
  expect(classSpellcasting({ ...c, level: 1 }, [])).toBeUndefined()
  expect(classSpellcasting({ ...c, level: 11 }, [])).toEqual({ traditions: ['Divine'], ability: 'cha', rank: 1 })
  expect(classSpellcasting({ ...c, level: 12 }, [])).toEqual({ traditions: ['Divine'], ability: 'cha', rank: 2 })
  expect(classSpellcasting({ ...c, level: 18 }, [])).toEqual({ traditions: ['Divine'], ability: 'cha', rank: 3 })
  expect(classSpellcasting({ ...c, feats: c.feats.slice(0, 1) }, [])?.rank).toBe(1)
  expect(classSpellcasting({ ...c, systems: ['sf2e'] }, [])).toBeUndefined()
})

it('derives Bloodrager cantrips, spellcasting slots and repertoire from active feats', () => {
  const c: Character = { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 20,
    feats: [
      { name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Divine' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
      { name: 'Surging Blood Magic', type: 'Class Feat', level: 12 },
      { name: 'Exultant Blood Magic', type: 'Class Feat', level: 18 },
    ] }
  expect(classSpellSlots({ ...c, level: 1 })).toBeUndefined()
  expect(classSpellSlots({ ...c, level: 2 })).toEqual({ 0: 2 })
  expect(classSpellSlots({ ...c, level: 6 })).toEqual({ 0: 2, 1: 1, 2: 1 })
  expect(classSpellSlots({ ...c, level: 12 })).toEqual({ 0: 2, 1: 1, 2: 1, 3: 1, 4: 1 })
  expect(classSpellSlots(c)).toEqual({ 0: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2 })
  expect(classRepertoireRows(c)).toEqual({ 0: 2, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 })
  expect(classSpellSlots({ ...c, feats: c.feats.slice(0, 1) })).toEqual({ 0: 2 })
  expect(classSpellSlots({ ...c, systems: ['sf2e'] })).toBeUndefined()
})

it('offers Bloodrager repertoire spells from the chosen tradition without manual spell setup', () => {
  const c: Character = { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 8,
    feats: [
      { name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Divine' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
    ] }
  const spell = (name: string, tradition: string, cantrip = false, traits: string[] = []): ContentEntry => ({
    id: name, name, kind: 'spell', systems: ['pf2e'], source: 'official', level: 1,
    traits: [...(cantrip ? ['Cantrip', 'Attack'] : []), ...traits], data: { tradition }, description: '', effects: [], updatedAt: 0,
  })
  const entries = [spell('Divine Cantrip', 'Divine', true), spell('Divine Spell', 'Divine'),
    spell('Flense', 'Arcane, Divine', false, ['Uncommon']),
    spell('Bone Flense', 'Arcane, Divine, Primal', false, ['Rare']), spell('Arcane Spell', 'Arcane')]
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(html).toContain('Cantrip slot 1')
  expect(html).toContain('Cantrip slot 2')
  expect(html).toContain('Spell Rank 1 slot 1')
  expect(html).toContain('Divine Cantrip')
  expect(html).toContain('Divine Spell')
  expect(html).toContain('Flense')
  expect(html).toContain('Bone Flense')
  expect(html).not.toContain('Arcane Spell')
  expect(html).not.toContain('Spell slots:')
})

it.each(['Bard', 'Bloodrager'])('offers rank 2 Tailwind without a rank 1 selection for %s', className => {
  const c: Character = className === 'Bard'
    ? { ...base, level: 8, spellcasting: { ability: 'cha', tradition: 'Occult', rank: 1, slots: { 1: 2, 2: 2 }, prepared: {} } }
    : { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 8,
      feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Occult' },
        { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 }] }
  const spell = (name: string): ContentEntry => ({ ...baseEntry(name), kind: 'spell',
    data: { tradition: 'Occult' } })
  const entries = [{ ...baseEntry('Bard'), data: { tradition: 'Occult' } }, spell('Tailwind'), spell('Other Spell')]
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  const picker = /<select[^>]*aria-label="Spell Rank 2 slot 1"[\s\S]*?<\/select>/.exec(html)?.[0]
  expect(picker).toContain('Tailwind')
  expect(picker).not.toContain('Other Spell')
})

it.each(['Primal', 'Occult'])('uses %s Bloodrager spellcasting, repertoire, attack cantrip rules, and rage damage', tradition => {
  const attack: ContentEntry = { ...baseEntry('Gouging Claw'), kind: 'spell', traits: ['Cantrip', 'Attack'],
    data: { tradition, actions: 'Two Actions' } }
  const primalSpell: ContentEntry = { ...baseEntry(`${tradition} Spell`), kind: 'spell', data: { tradition } }
  const divineSpell: ContentEntry = { ...baseEntry('Divine Spell'), kind: 'spell', data: { tradition: 'Divine' } }
  const c: Character = { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 20, raging: true,
    feats: [
      { name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: tradition },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
      { name: 'Surging Blood Magic', type: 'Class Feat', level: 12 },
      { name: 'Exultant Blood Magic', type: 'Class Feat', level: 18 },
    ], spellcasting: { ability: 'cha', tradition: 'Divine', rank: 1, slots: {},
      prepared: { '0:0': attack.id, '1:0': primalSpell.id } } }
  expect(classSpellcasting(c, [])).toEqual({ traditions: [tradition], ability: 'cha', rank: 3 })
  expect(classSpellSlots(c)).toEqual({ 0: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2 })
  expect(classRepertoireRows(c)).toEqual({ 0: 2, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 })
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={[attack, primalSpell, divineSpell]} save={() => {}} />)
  expect(html).toContain(`${tradition} Spell`)
  expect(html).not.toContain('Divine Spell')
  expect(html).toContain('11d6+8 piercing or slashing')
  expect(html).toContain('aria-label="Cast spell slot rank 1 slot 1"')
})

it('applies Bloodrager Rage only to spell attacks at each specialization tier', () => {
  const attack: ContentEntry = { ...baseEntry('Gouging Claw'), kind: 'spell', traits: ['Cantrip', 'Attack'],
    data: { tradition: 'Divine', actions: 'Two Actions' } }
  const save: ContentEntry = { ...baseEntry('Frostbite'), kind: 'spell', traits: ['Cantrip'],
    data: { tradition: 'Divine', actions: 'Two Actions', saving_throw: 'Fortitude' } }
  const c: Character = { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 2, raging: true,
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Divine' }],
    spellcasting: { ability: 'cha', tradition: 'Divine', rank: 1, slots: { 0: 2 },
      prepared: { '0:0': attack.id, '0:1': save.id } } }
  for (const [level, bonus] of [[2, 2], [7, 4], [15, 8]] as const) {
    const html = renderToStaticMarkup(<SpellsSection c={{ ...c, level }} entries={[attack, save]} save={() => {}} />)
    const dice = Math.ceil(level / 2) + 1
    expect(html).toContain(`${dice}d6+${bonus} piercing or slashing`)
    expect(html).toContain(`${dice}d4 cold`)
    expect(html).not.toContain(`${dice}d4+${bonus} cold`)
    expect(renderToStaticMarkup(<SpellsSection c={{ ...c, level, raging: false }} entries={[attack, save]} save={() => {}} />))
      .not.toContain(`${dice}d6+${bonus} piercing or slashing`)
  }
})

it('applies drained Blood Magic progression only to repertoire spell attacks', () => {
  const attack: ContentEntry = { ...baseEntry('Gouging Claw'), kind: 'spell', traits: ['Cantrip', 'Attack'],
    data: { tradition: 'Divine', actions: 'Two Actions' } }
  const c: Character = { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 20, raging: true,
    feats: [
      { name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Divine' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
      { name: 'Surging Blood Magic', type: 'Class Feat', level: 12 },
      { name: 'Exultant Blood Magic', type: 'Class Feat', level: 18 },
    ],
    spellcasting: { ability: 'cha', tradition: 'Divine', rank: 3, slots: { 0: 2 }, prepared: { '0:0': attack.id } } }
  for (const [drained, feats, bonus] of [
    [0, c.feats, 8], [1, c.feats, 9], [2, c.feats.slice(0, 2), 9],
    [2, c.feats.slice(0, 3), 11], [2, c.feats, 16],
  ] as const) {
    const html = renderToStaticMarkup(<SpellsSection c={{ ...c, conditions: { drained }, feats: [...feats] }}
      entries={[attack]} save={() => {}} />)
    expect(html).toContain(`11d6+${bonus} piercing or slashing`)
    expect(html).toContain(`Rage: ${Math.floor(bonus / 2)} persistent bleed`)
  }
})

it('keeps Bloodrager casting slots independent from repertoire and requires an attack cantrip', () => {
  const c: Character = { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 18,
    feats: [
      { name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, choice: 'Divine' },
      { name: 'Rising Blood Magic', type: 'Class Feat', level: 4 },
      { name: 'Surging Blood Magic', type: 'Class Feat', level: 12 },
      { name: 'Exultant Blood Magic', type: 'Class Feat', level: 18 },
    ],
    spellcasting: { ability: 'cha', tradition: 'Divine', rank: 3, slots: {},
      prepared: { '0:0': 'Guidance', '1:0': 'Fear' }, spentSlots: ['1:0'] } }
  const spell = (name: string, traits: string[]): ContentEntry => ({
    id: name, name, kind: 'spell', systems: ['pf2e'], source: 'official', level: 1,
    traits, data: { tradition: 'Divine' }, description: '', effects: [], updatedAt: 0,
  })
  const entries = [spell('Guidance', ['Cantrip']), spell('Light', ['Cantrip']), spell('Divine Lance', ['Cantrip', 'Attack']), spell('Fear', [])]
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(html).toContain('Divine Lance')
  expect(html).not.toContain('>Light</option>')
  expect(html).toContain('aria-label="Cast spell slot rank 1 slot 1"')
  expect(html).not.toContain('disabled="" aria-label="Cast spell slot rank 1 slot 1"')
  const exhausted = renderToStaticMarkup(<SpellsSection c={{ ...c, spellcasting: { ...c.spellcasting!, spentSlots: ['1:0', '1:1'] } }}
    entries={entries} save={() => {}} />)
  expect(exhausted).toContain('disabled="" aria-label="Cast spell slot rank 1 slot 1"')
})

it('renders automatically computed slots without manual slot controls or saved spellcasting data', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Technomancer', level: 3 }
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={[]} save={() => {}} />)
  expect(html).toContain('Spell Rank 1 slot 1')
  expect(html).toContain('Spell Rank 2 slot 2')
  expect(html).not.toContain('Spell slots:')
  expect(html).not.toContain('type="number"')
})

it('shows selected spell slots and combines slot increase sources under one note', () => {
  const c: Character = { ...base, level: 2, feats: [
    { name: 'Cantrip Expansion', type: 'Class Feat', level: 2 },
    { name: 'Familiar', type: 'Class Feat', level: 1 },
  ], familiar: { abilities: ['Cantrip Connection'] },
    spellcasting: { ability: 'cha', tradition: 'Occult', rank: 1, slots: {}, spentSlots: ['1:0'],
      prepared: { '1:0': 'Selected Spell' } } }
  const cantripConnection: ContentEntry = { ...baseEntry('Cantrip Connection'), kind: 'familiar',
    data: { ability_type: 'Master' }, description: 'You must be able to prepare cantrips or add them to your repertoire.' }
  const selectedSpell: ContentEntry = { ...baseEntry('Selected Spell'), kind: 'spell', level: 1, data: { tradition: 'Occult' } }
  const entries = [{ ...baseEntry('Bard'), data: { tradition: 'Occult' } }, cantripConnection, selectedSpell]
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(html).toContain('Cantrips (0/8)')
  expect(html).toContain('Spell Rank 1 (1/3)')
  expect(html).toContain('title="+2 Cantrip Expansion; +1 Cantrip Connection (Cantrip slots)"')
  expect(html).toContain('aria-label="Cantrip slots note"')
})

it('pads selected spell counts to match the total width', () => {
  const c: Character = { ...base, className: 'Custom', level: 20,
    spellcasting: { ability: 'cha', tradition: 'Occult', rank: 1, slots: { 1: 10, 2: 2 },
      prepared: { '1:0': 'Selected Spell' } } }
  const entries = [{ ...baseEntry('Custom'), data: { tradition: 'Occult' } }]
  const render = (character: Character) => renderToStaticMarkup(<SpellsSection c={character} entries={entries} save={() => {}} />)
  expect(render(c)).toContain('Spell Rank 1 (01/10)')
  expect(render(c)).toContain('Spell Rank 2 (0/2)')
  expect(render({ ...c, spellcasting: { ...c.spellcasting!, prepared: {} } })).toContain('Spell Rank 1 (00/10)')
  const prepared = Object.fromEntries(Array.from({ length: 10 }, (_, index) => [`1:${index}`, 'Selected Spell']))
  expect(render({ ...c, spellcasting: { ...c.spellcasting!, prepared } })).toContain('Spell Rank 1 (10/10)')
})

it('adds the selected Technomancer programming language spell cache automatically', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Technomancer', level: 3,
    technomancerProgrammingLanguage: 'DPS++' }
  const entries = ['Supercharge Weapon', 'Caustic Conversion', 'Electrotether'].map((name, index): ContentEntry => ({
    id: name, name, kind: 'spell', systems: ['sf2e'], source: 'official', level: index + 1,
    traits: [], data: { tradition: 'Arcane' }, description: '', effects: [], updatedAt: 0,
  }))
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(html).toContain('Supercharge Weapon')
  expect(html).toContain('Caustic Conversion')
  expect(html).toContain('Electrotether')
})

it('makes the Viper greater hack Supercharge Prism rollable', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Technomancer', level: 18,
    technomancerProgrammingLanguage: 'Viper',
    feats: [{ name: 'Greater Magic Hack', type: 'Class Feat', level: 18 }] }
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={[]} save={() => {}} />)
  expect(html).toContain('Supercharge Prism')
  expect(html).toContain('aria-label="Roll Supercharge Prism: Damage"')
  expect(html).toContain('10d6 force')
  expect(html).toContain('10d6 temporary HP')
  expect(html).toContain('Reflex')
  expect(html).toContain('20-foot line')
})

it('gives a Junkomancer Technomancer one junk spell database slot per junkomancer feat', () => {
  const technomancer: Character = { ...base, systems: ['sf2e'], className: 'Technomancer', level: 4,
    feats: [{ name: 'Junkomancer Dedication', type: 'Dedication', level: 2, slot: 'archetype:2:g103' },
      { name: 'Junk Ammo', type: 'Archetype', level: 4, slot: 'archetype:4:0' }] }
  const entries: ContentEntry[] = [
    { ...baseEntry('Junk Armor'), id: 'junk-armor', kind: 'spell', systems: ['sf2e'], level: 1, traits: ['Junk'], data: {} },
    { ...baseEntry('Junk Form'), id: 'junk-form', kind: 'spell', systems: ['sf2e'], level: 6, traits: ['Junk'], data: {} },
    { ...baseEntry('Junk Rare'), id: 'junk-rare', kind: 'spell', systems: ['sf2e'], level: 1, traits: ['Junk', 'Rare'], data: {} },
  ]
  expect(junkomancerSpellSlots(technomancer).map(slot => slot.feat)).toEqual(['Junkomancer Dedication', 'Junk Ammo'])
  expect(junkomancerSpellSlots({ ...technomancer, feats: [] })).toEqual([])
  expect(junkomancerSpellOptions(technomancer, entries).map(entry => entry.name)).toEqual(['Junk Armor'])
  expect(classExtraSlots(technomancer, entries).some(slot => slot.source === 'Junkomancer')).toBe(false)
})

it('adds Cache Caster as a highest-rank cache-only slot and Root Access as a tenth-rank slot', () => {
  const language = 'DPS++'
  const cacheNames = TECHNOMANCER_LANGUAGE_RULES[language].spellCache
  const cacheCaster: Character = { ...base, systems: ['sf2e'], className: 'Technomancer', level: 14,
    technomancerProgrammingLanguage: language,
    feats: [{ name: 'Cache Caster', type: 'Class Feat', level: 14 }],
    spells: [{ name: 'Outside Cache', entryId: 'outside-cache', rank: 7, cantrip: false }],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 1, slots: {}, prepared: { '7:0': 'Outside Cache' } } }
  const entries: ContentEntry[] = [
    ...cacheNames.map((name, index): ContentEntry => ({ ...baseEntry(name), id: `cache-${index}`, kind: 'spell',
      systems: ['sf2e'], level: index + 1, data: { tradition: 'Arcane' } })),
    { ...baseEntry('Outside Cache'), id: 'outside-cache', kind: 'spell', systems: ['sf2e'], level: 7,
      data: { tradition: 'Arcane' } },
  ]
  const baseSlots = classSpellSlots({ ...cacheCaster, feats: [] })!
  const rank = Math.max(...Object.keys(baseSlots).map(Number))
  const extra = classExtraSlots(cacheCaster, entries).find(slot => slot.source === 'Cache Caster')
  expect(extra).toMatchObject({ rank, allowedSpells: cacheNames })
  expect(classSpellSlots(cacheCaster)?.[rank]).toBe(baseSlots[rank] + 1)

  const html = renderToStaticMarkup(<SpellsSection c={cacheCaster} entries={entries} save={() => {}} />)
  const cacheOptions = new RegExp(`<select aria-label="Spell Rank ${rank} slot ${baseSlots[rank] + 1}"[^>]*>([\\s\\S]*?)<\\/select>`)
    .exec(html)?.[1] ?? ''
  expect(cacheOptions).not.toBe('')
  expect(cacheOptions).toContain(cacheNames[rank - 1])
  expect(cacheOptions).not.toContain(cacheNames[7])
  expect(cacheOptions).not.toContain(cacheNames[8])
  expect(cacheOptions).not.toContain('Outside Cache')
  expect(html).toContain(`Spell Rank ${rank} (1/${baseSlots[rank] + 1})`)

  const level20Base: Character = { ...base, systems: ['sf2e'], className: 'Technomancer', level: 20,
    technomancerProgrammingLanguage: language }
  const level20Slots = classSpellSlots(level20Base)!
  const level20: Character = { ...level20Base,
    feats: [{ name: 'Cache Caster', type: 'Class Feat', level: 14 }, { name: 'Root Access', type: 'Class Feat', level: 20 }] }
  expect(classSpellSlots(level20)?.[9]).toBe(level20Slots[9] + 1)
  expect(classSpellSlots(level20)?.[10]).toBe(2)
  expect(classExtraSlots(level20).find(slot => slot.source === 'Cache Caster')?.rank).toBe(9)
})

it('adds the Cache Caster slot to flexible Technomancer manual slots', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Technomancer', level: 14,
    technomancerProgrammingLanguage: 'DPS++',
    feats: [{ name: 'Flexible Spellcaster Dedication', type: 'Archetype Feat', level: 2 },
      { name: 'Cache Caster', type: 'Class Feat', level: 14 }],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 1,
      slots: { 0: 5, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2 } } }
  expect(classSpellSlots(c)).toBeUndefined()
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={[]} save={() => {}} />)
  expect(html).toContain('Spell Rank 7 (0/3)')
})

it('adds Cleric Divine Font slots at the highest spell rank, restricted to Heal or Harm', () => {
  const c: Character = { ...base, className: 'Cleric', systems: ['pf2e'], level: 1 }
  const entry = (name: string, kind: ContentEntry['kind'], data: ContentEntry['data']): ContentEntry => ({
    id: name, name, kind, systems: ['pf2e'], source: 'official', level: 1, traits: [],
    data, description: '', effects: [], updatedAt: 0,
  })
  const entries = [
    entry('Cleric', 'class', { tradition: 'Divine', attribute: 'Wisdom' }),
    entry('Heal', 'spell', { tradition: 'Divine' }),
    entry('Harm', 'spell', { tradition: 'Divine' }),
    entry('Fear', 'spell', { tradition: 'Divine' }),
  ]
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(html).toContain('Spell Rank 1 slot 6')
  const font = /<select[^>]*aria-label="Spell Rank 1 slot 3"[\s\S]*?<\/select>/.exec(html)?.[0]
  expect(font).toBeDefined()
  expect(font).not.toContain('value="Heal"')
  expect(font).not.toContain('value="Harm"')
  expect(font).not.toContain('value="Fear"')
  expect(classSpellSlots({ ...c, level: 5 })?.[3]).toBe(7)
  expect(classSpellSlots({ ...c, level: 15 })?.[8]).toBe(8)
})

it('automatically prepares the chosen divine font and keeps versatile font selectable', () => {
  const deity: ContentEntry = { ...baseEntry('Patron'), kind: 'deity', data: { divine_font: 'Heal, Harm' } }
  const spells = ['Heal', 'Harm'].map(name => ({ ...baseEntry(name), kind: 'spell' as const, data: { tradition: 'Divine' } }))
  const c: Character = { ...base, className: 'Cleric', deity: deity.name, divineFont: 'Heal', level: 1, systems: ['pf2e'] }
  const entries = [deity, { ...baseEntry('Cleric'), data: { tradition: 'Divine', attribute: 'Wisdom' } }, ...spells]
  const extras = classExtraSlots(c, entries).filter(extra => extra.source === 'Divine Font')
  expect(extras).toHaveLength(4)
  expect(extras.every(extra => extra.spell === 'Heal')).toBe(true)
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(html).toContain('aria-label="Cast spell slot rank 1 slot 6">Cast</button>')
  expect(html).not.toContain('aria-label="Remove Heal"')
  const harm = classExtraSlots({ ...c, divineFont: 'Harm' }, entries).filter(extra => extra.source === 'Divine Font')
  expect(harm.every(extra => extra.spell === 'Harm')).toBe(true)
  expect(classExtraSlots({ ...c, divineFont: undefined }, entries).filter(extra => extra.source === 'Divine Font')
    .every(extra => !extra.spell && extra.allowedSpells?.length === 0)).toBe(true)
  expect(classExtraSlots({ ...c, divineFont: undefined }, [{ ...deity, data: { divine_font: 'Heal' } }])
    .filter(extra => extra.source === 'Divine Font').every(extra => extra.spell === 'Heal')).toBe(true)
  const versatile = classExtraSlots({ ...c, level: 2, feats: [{ name: 'Versatile Font', type: 'Class Feat', level: 2 }] }, entries)
    .filter(extra => extra.source === 'Divine Font')
  expect(versatile.every(extra => !extra.spell && extra.allowedSpells?.length === 2)).toBe(true)
})

it('offers divine spells and deity spells at their granted ranks to clerics', () => {
  const deity: ContentEntry = { ...baseEntry('Patron'), kind: 'deity',
    data: { cleric_spells: '1st: Breathe Fire; 3rd: Fireball' } }
  const entries: ContentEntry[] = [deity, { ...baseEntry('Cleric'), data: { tradition: 'Divine', attribute: 'Wisdom' } },
    { ...baseEntry('Bless'), kind: 'spell', level: 1, data: { tradition: 'Divine' } },
    { ...baseEntry('Breathe Fire'), kind: 'spell', level: 1, data: { tradition: 'Arcane, Primal' } },
    { ...baseEntry('Fireball'), kind: 'spell', level: 2, data: { tradition: 'Arcane, Primal' } },
    { ...baseEntry('Arcane Only'), kind: 'spell', level: 1, data: { tradition: 'Arcane' } }]
  const c: Character = { ...base, className: 'Cleric', deity: deity.name, level: 5, systems: ['pf2e'] }
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  const picker = (rank: number) => new RegExp(`<select[^>]*aria-label="Spell Rank ${rank} slot 1"[\\s\\S]*?<\\/select>`).exec(html)?.[0] ?? ''
  expect(picker(1)).toContain('Bless')
  expect(picker(1)).toContain('Breathe Fire')
  expect(picker(1)).not.toContain('Arcane Only')
  expect(picker(2)).not.toContain('Fireball')
  expect(picker(3)).toContain('Fireball')
})

it('adds Gouging Claw and Puff of Poison to Calistria Divine spell options only', () => {
  const cantrip = (name: string): ContentEntry => ({
    ...baseEntry(name), id: name, kind: 'spell', level: 1, traits: ['Cantrip'],
    data: { tradition: 'Arcane, Primal' },
  })
  const entries = [
    { ...baseEntry('Cleric'), data: { tradition: 'Divine', attribute: 'Wisdom' } },
    cantrip('Gouging Claw'),
    cantrip('Puff of Poison'),
  ]
  const picker = (deity: string) => {
    const c: Character = { ...base, className: 'Cleric', deity, level: 1 }
    return /<select[^>]*aria-label="Cantrip slot 1"[\s\S]*?<\/select>/
      .exec(renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />))?.[0] ?? ''
  }
  const calistria = picker('Calistria')
  expect(calistria).toContain('Gouging Claw')
  expect(calistria).toContain('Puff of Poison')
  expect(picker('Erastil')).not.toContain('Gouging Claw')
  expect(picker('Erastil')).not.toContain('Puff of Poison')
})

it('uses PF2e spell variants for Rogue Cleric Dedication slots, including Loaner Spell', () => {
  const pf2eVoidWarp: ContentEntry = {
    ...baseEntry('Void Warp'), id: 'void-warp-pf2e', kind: 'spell', level: 1, traits: ['Cantrip'],
    data: { tradition: 'Divine' },
  }
  const sf2eVoidWarp: ContentEntry = {
    ...pf2eVoidWarp, id: 'void-warp-sf2e', systems: ['sf2e'] as ContentEntry['systems'],
  }
  const c: Character = { ...base, className: 'Rogue', systems: ['pf2e', 'sf2e'], level: 10,
    feats: [
      { name: 'Cleric Dedication', type: 'Archetype Feat', level: 2 },
      { name: 'Basic Cleric Spellcasting', type: 'Archetype Feat', level: 4 },
      { name: 'Loaner Spell', type: 'Class Feat', level: 8 },
    ],
    spells: [
      { name: 'Void Warp', rank: 1, cantrip: true, entryId: pf2eVoidWarp.id },
      { name: 'Void Warp', rank: 1, cantrip: true, entryId: sf2eVoidWarp.id },
    ] }
  const entries: ContentEntry[] = [
    { ...baseEntry('Rogue'), systems: ['pf2e'] as ContentEntry['systems'] }, pf2eVoidWarp, sf2eVoidWarp,
  ]
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  const cantripPicker = /<select[^>]*aria-label="Cantrip slot 1"[\s\S]*?<\/select>/.exec(html)?.[0] ?? ''
  expect(cantripPicker).toContain('value="void-warp-pf2e"')
  expect(cantripPicker).not.toContain('value="void-warp-sf2e"')
  expect(html).toContain('aria-label="Spell Rank 3 slot 2"')
  expect(html).not.toContain('aria-label="Loaner Spell"')
})

it('keeps flexible prepared casting on manual slot settings', () => {
  const c: Character = { ...base, className: 'Wizard', level: 2,
    feats: [{ name: 'Flexible Spellcaster Dedication', type: 'Class Feat', level: 2 }] }
  expect(classSpellSlots(c)).toBeUndefined()
})

it('Divine Breadth adds cleric archetype slots for any Cleric Dedication', () => {
  const feat = (name: string, slot: string) => ({ name, type: 'Archetype Feat', level: 2, slot })
  const c: Character = { ...base, className: 'Fighter', level: 10, feats: [feat('Cleric Dedication', 'archetype:2:0'),
    feat('Basic Cleric Spellcasting', 'archetype:4:0'), feat('Divine Breadth', 'archetype:8:0')] }
  expect(classSpellSlots({ ...c, feats: c.feats.slice(0, 2) })).toEqual({ 0: 2, 1: 1, 2: 1, 3: 1 })
  expect(classSpellSlots(c)).toEqual({ 0: 2, 1: 2, 2: 1, 3: 1 })
})

it('turns Loaner Spell into an extra slot of up to 3rd rank for a multiclass caster', () => {
  const feat = (name: string, slot: string) => ({ name, type: 'Archetype Feat', level: 2, slot })
  const c: Character = { ...base, className: 'Rogue', level: 10, feats: [feat('Cleric Dedication', 'archetype:2:0'),
    feat('Basic Cleric Spellcasting', 'archetype:4:0'), { name: 'Loaner Spell', type: 'Class Feat', level: 8, slot: 'class:8:0' }] }
  expect(classSpellSlots(c)).toEqual({ 0: 2, 1: 1, 2: 1, 3: 2 })
  expect(classSpellSlots({ ...c, feats: c.feats.slice(0, 2) })).toEqual({ 0: 2, 1: 1, 2: 1, 3: 1 })
  expect(classSpellSlots({ ...c, level: 18, feats: [...c.feats, feat('Expert Cleric Spellcasting', 'archetype:12:0')] })?.[3]).toBe(2)
})

it.each([1, 2, 3])('adds Loaner Spell to the highest available manual dedication slot up to rank %i', highest => {
  const c: Character = { ...base, className: 'Rogue', level: 12, feats: [
    { name: 'Druid Dedication', type: 'Archetype Feat', level: 2 },
    { name: 'Basic Druid Spellcasting', type: 'Archetype Feat', level: 4 },
    { name: 'Loaner Spell', type: 'Class Feat', level: 8, slot: 'class:8:0', choice: 'Old choice' },
  ], spellcasting: { ability: 'wis', tradition: 'Primal', rank: 1, slots: { [highest]: 1, 4: 1 } } }
  const entries: ContentEntry[] = [
    { ...baseEntry('Rogue'), kind: 'class' },
    { ...baseEntry('Druid'), kind: 'class', data: { tradition: 'Primal' } },
    { ...baseEntry('Loaner Spell'), kind: 'feat', level: 8, traits: ['Rogue'] },
    { ...baseEntry('Old choice'), kind: 'spell', level: 1, data: { tradition: 'Primal', target: '1 creature' } },
  ]
  const markup = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(markup).toContain(`aria-label="Spell Rank ${highest} slot 2"`)
  expect(markup).not.toContain('aria-label="Loaner Spell"')
  expect(markup).not.toContain('Loaner Spell · Spell Rank')
  const feats = renderToStaticMarkup(<FeatSlots c={c} entries={entries} save={() => {}} categories={['class']} title="Class Feats" />)
  expect(feats).not.toContain('Loaner Spell (Old choice)')
  expect(feats).not.toContain('aria-label="Loaner Spell spell"')
  expect(featSpellOptions(c, entries, c.feats[2])).toBeUndefined()
  expect(c.spellcasting?.slots[highest]).toBe(1)
})

it('provides a class slot without spell variants even before dedication slots exist', () => {
  const c: Character = { ...base, className: 'Rogue', level: 8, feats: [
    { name: 'Druid Dedication', type: 'Archetype Feat', level: 2 },
    { name: 'Basic Druid Spellcasting', type: 'Archetype Feat', level: 10 },
    { name: 'Loaner Spell', type: 'Class Feat', level: 8 },
  ], spellcasting: { ability: 'wis', tradition: 'Primal', rank: 1, slots: { 0: 2, 1: 1 } } }
  expect(featChoiceOptions('Loaner Spell', c, [], 'class:8:0')).toBeUndefined()
  expect(featChoiceOptions('Loaner Spell', { ...c, feats: [] }, [], 'class:8:0')).toBeUndefined()
  expect(featSpellOptions(c, [], c.feats[2])).toBeUndefined()
  expect(renderToStaticMarkup(<SpellsSection c={c} entries={[]} save={() => {}} />))
    .toContain('aria-label="Spell Rank 1 slot 2"')
  const noSlots = { ...c, spellcasting: { ...c.spellcasting!, slots: { 0: 2, 3: 0 } } }
  expect(renderToStaticMarkup(<SpellsSection c={noSlots} entries={[]} save={() => {}} />))
    .toContain('aria-label="Spell Rank 3 slot 1"')
})

it('adds Loaner Spell to class caster slots without adding spontaneous repertoire entries', () => {
  const feat = { name: 'Loaner Spell', type: 'Class Feat', level: 8, slot: 'class:8:0' }
  const wizard: Character = { ...base, className: 'Wizard', level: 10, feats: [feat] }
  const bard: Character = { ...base, level: 10, feats: [feat] }
  for (const c of [wizard, bard]) {
    const without = { ...c, feats: [] }
    expect(classSpellSlots(c)?.[3]).toBe((classSpellSlots(without)?.[3] ?? 0) + 1)
  }
  expect(classRepertoireRows(bard)).toEqual(classRepertoireRows({ ...bard, feats: [] }))
  expect(classSpellSlots({ ...wizard, level: 7 })?.[3]).toBe(classSpellSlots({ ...wizard, level: 7, feats: [] })?.[3])
})

it('creates a rank 3 class slot for a character without spellcasting', () => {
  const c: Character = { ...base, className: 'Rogue', level: 10, feats: [
    { name: 'Loaner Spell', type: 'Class Feat', level: 8, slot: 'class:8:0', choice: 'Old choice' },
  ] }
  const entries = [{ ...baseEntry('Rogue'), kind: 'class' as const },
    { ...baseEntry('Loaner Spell'), kind: 'feat' as const, level: 8, traits: ['Rogue'] }]
  const markup = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  const feats = renderToStaticMarkup(<FeatSlots c={c} entries={entries} save={() => {}} categories={['class']} title="Class Feats" />)
  expect(markup).toContain('aria-label="Spell Rank 3 slot 1"')
  expect(markup).not.toContain('aria-label="Loaner Spell"')
  expect(feats).not.toContain('Loaner Spell (Old choice)')
  expect(c.feats[0].choice).toBe('Old choice')
  const spell = { ...baseEntry('Fireball'), kind: 'spell' as const, level: 3, data: { tradition: 'Arcane' } }
  const selectedTradition = { ...c, spellcasting: { ability: 'int' as const, tradition: 'Arcane', rank: 1, slots: {} } }
  const withSpells = renderToStaticMarkup(<SpellsSection c={selectedTradition} entries={[...entries, spell]} save={() => {}} />)
  expect(withSpells).toContain('value="Fireball"')
})

it.each(['Bard', 'Sorcerer', 'Oracle', 'Psychic', 'Summoner'])('shows the Westyr bonus slot tracker for spontaneous %s', className => {
  const repo = { name: "Westyr's Wayfinder Repository", type: 'Archetype Feat', level: 6 }
  const c: Character = { ...base, className, level: 6, feats: [repo] }
  const entries = [{ ...baseEntry(className), data: { tradition: 'Arcane' } }]
  const slots = classSpellSlots(c)![1]
  const html = (character: Character) => renderToStaticMarkup(<SpellsSection c={character} entries={entries} save={() => {}} />)
  expect(html(c)).toContain(`aria-label="${slots} of ${slots} rank 1 spell slots remaining"`)
  expect(html({ ...c, feats: [] })).not.toContain('rank 1 spell slots remaining')
})