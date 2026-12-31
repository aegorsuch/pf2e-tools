import { expect, it, onTestFinished } from 'vitest'
import { activeFamiliarAbilities, familiarAbilityCapacity, familiarAbilityEffects, familiarAbilityEntries, familiarAbilitySlots, familiarMedicRank,
  familiarAbilityUnavailableReason, familiarSelection, familiarSpellBenefits, specificFamiliarGrants, specificFamiliarOptions,
  specificFamiliarSections, combineWaspAndAquaticFamiliar } from './familiarAbilities'
import { automaticFeatGrants, featChoiceOptions } from './builder'
import { getSettings, updateSettings } from './settings'
import { mapAonHits } from './aon'
import pf2eSnapshot from '../public/data/aon-pf2e.json?raw'
import type { Character, ContentEntry } from './types'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { MinionsContent } from './MinionsSection'

const character: Character = {
  id: 'familiar-rules', systems: ['pf2e'], name: 'Test', level: 8,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 18, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  spellcasting: { ability: 'wis', tradition: 'Primal', rank: 4, slots: { 1: 2, 2: 2, 3: 2, 4: 1 } },
}

const ability = (name: string, description: string): ContentEntry => ({
  id: `familiar:${name}`, systems: ['pf2e'], name, kind: 'familiar', source: 'official', level: 1,
  traits: [], description, data: { ability_type: 'Familiar' }, effects: [], updatedAt: 0,
})

it('grants an alchemical familiar with a free permanent Construct ability', () => {
  const c: Character = { ...character, className: 'Alchemist',
    feats: [{ name: 'Alchemical Familiar', type: 'Class Feat', level: 1 }] }
  const selection = familiarSelection(c)
  expect(selection.familiar).toBe(true)
  const slots = familiarAbilitySlots(c, [], false)
  expect(slots.activeSpecific).toMatchObject({ name: 'Alchemical Familiar', source: 'homebrew' })
  expect(slots.selectableAbilityLimit).toBe(2)
  expect(activeFamiliarAbilities(c, [])).toContain('Construct')
  expect(familiarSelection({ ...c, level: 0 }).familiar).toBe(false)
  expect(specificFamiliarOptions(character, []).some(option => option.entry.name === 'Alchemical Familiar')).toBe(false)
})

it('keeps an alchemical familiar when it qualifies for a homunculus', () => {
  const c: Character = { ...character, className: 'Alchemist', level: 8,
    feats: [{ name: 'Alchemical Familiar', type: 'Class Feat', level: 1 },
      { name: 'Enhanced Familiar', type: 'Class Feat', level: 2 }],
    familiar: { abilities: ['Tough', 'Flier', 'Scent', 'Speech'] } }
  expect(familiarAbilitySlots(c, []).activeSpecific?.name).toBe('Alchemical Familiar')
  const improved = { ...c, feats: [...c.feats, { name: 'Improved Familiar', type: 'Class Feat', level: 4 }] }
  expect(familiarAbilitySlots(improved, []).activeSpecific?.name).toBe('Alchemical Familiar')
  expect(familiarAbilitySlots(improved, []).selectableAbilityLimit).toBe(4)
  expect(activeFamiliarAbilities(improved, [])).toContain('Construct')
  expect(improved.familiar?.abilities).toEqual(['Tough', 'Flier', 'Scent', 'Speech'])
  const incredible = { ...c, feats: [...c.feats, { name: 'Incredible Familiar', type: 'Class Feat', level: 8 }] }
  expect(familiarAbilitySlots(incredible, []).activeSpecific?.name).toBe('Alchemical Familiar')
  expect(familiarAbilitySlots({ ...incredible, level: 7 }, []).activeSpecific?.name).toBe('Alchemical Familiar')
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const catalog = mapAonHits(hits.filter(hit => hit._source?.name === 'Homunculus'), 'pf2e')
  expect(familiarAbilitySlots(improved, catalog).activeSpecific?.name).toBe('Alchemical Familiar')
  const porter: Character = { ...character, className: 'Wizard', feats: [
    { name: 'Familiar', type: 'Class Feat', level: 1 }, { name: 'Incredible Familiar', type: 'Class Feat', level: 8 }],
    familiar: { specificFamiliar: 'Homunculus', abilityOptions: { porter: 'Valet' } } }
  expect(activeFamiliarAbilities(porter, catalog)).toContain('Valet')
  expect(activeFamiliarAbilities({ ...porter, level: 1 }, catalog)).not.toContain('Valet')
})

it('grants familiar capacity from relevant archetype and mythic feats', () => {
  const alchemist: Character = { ...character, className: 'Alchemist', level: 20,
    feats: [{ name: 'Alchemical Familiar', type: 'Class Feat', level: 1 },
      { name: 'Familiar Master Dedication', type: 'Archetype Feat', level: 2 },
      { name: 'Emissary Familiar', type: 'Archetype Feat', level: 4 },
      { name: 'Reincarnated Companion', type: 'Mythic Feat', level: 14 }] }
  expect(familiarSelection(alchemist).dailyAbilityLimit).toBe(8)
  expect(familiarAbilitySlots(alchemist, []).selectableAbilityLimit).toBe(7)
  expect(activeFamiliarAbilities(alchemist, [])).toEqual(['Construct', 'Synchronize Spirit'])
  expect(automaticFeatGrants(alchemist, [])).toContainEqual({ name: 'Enhanced Familiar', source: 'Familiar Master Dedication', level: 2 })
  expect(automaticFeatGrants(alchemist, [])).toContainEqual({ name: 'Enhanced Familiar', source: 'Emissary Familiar', level: 4 })
  const newFamiliar = { ...alchemist, feats: [{ name: 'Familiar Master Dedication', type: 'Archetype Feat', level: 2 }] }
  expect(familiarSelection(newFamiliar)).toMatchObject({ familiar: true, dailyAbilityLimit: 2 })
  expect(automaticFeatGrants(newFamiliar, [])).not.toContainEqual(expect.objectContaining({ name: 'Enhanced Familiar' }))
  const later = { ...newFamiliar, feats: [...newFamiliar.feats, { name: 'Alchemical Familiar', type: 'Class Feat', level: 4 }] }
  expect(familiarSelection(later).dailyAbilityLimit).toBe(2)
  expect(familiarSelection({ ...alchemist, level: 3 }).dailyAbilityLimit).toBe(4)
})

it('excludes pet abilities while retaining familiar and master abilities', () => {
  const flier = ability('Flier', 'Fly speed.')
  const petFlier = { ...flier, id: 'pet:flier', data: { ability_type: 'Pet' } }
  const petOnly = { ...ability('Pet Only', ''), data: { ability_type: 'Pet' } }
  const battery = { ...ability('Spell Battery', ''), data: { ability_type: 'Master' } }
  const entries = familiarAbilityEntries([petFlier, battery, petOnly, flier], character)
  expect(entries).toEqual(expect.arrayContaining([flier, battery]))
  expect(entries).not.toEqual(expect.arrayContaining([petFlier, petOnly]))
})

it('derives familiar HP, movement, senses, resistance, and skilled modifiers from selected abilities', () => {
  const effects = familiarAbilityEffects([
    'Tough', 'Amphibious', 'Burrower', 'Climber', 'Flier', 'Fast Movement', 'Darkvision',
    'Scent', 'Echolocation', 'Resistance', 'Greater Resistance', 'Major Resistance', 'Skilled',
  ], 8, { fastMovement: 'Fly', resistance: ['fire', 'cold'], skilled: ['Arcana'] }, 4)

  expect(effects.hitPoints).toBe(56)
  expect(effects.speeds).toEqual([
    { movement: 'Land', feet: 40 }, { movement: 'Swim', feet: 40 }, { movement: 'Burrow', feet: 40 },
    { movement: 'Climb', feet: 40 }, { movement: 'Fly', feet: 40 },
  ])
  expect(effects.senses).toEqual(['Darkvision', 'Scent (imprecise, 30 feet)', 'Hearing (precise, 20 feet)'])
  expect(effects.resistances).toEqual([{ damage: 'fire', value: 8 }, { damage: 'cold', value: 8 }])
  expect(effects.skilled).toEqual([{ skill: 'Arcana', modifier: 12 }])
})

it('restores selected-speed Fast Movement when the house rule is disabled', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ familiarFastMovementAllSpeeds: false, minionHighestSpeeds: false })
  expect(familiarAbilityEffects(['Fast Movement', 'Burrower', 'Flier'], 8, { fastMovement: 'Fly' }).speeds)
    .toEqual([{ movement: 'Land', feet: 25 }, { movement: 'Burrow', feet: 5 }, { movement: 'Fly', feet: 40 }])
})

it('enforces explicit ability prerequisites, repeatability, and undead trait restrictions', () => {
  const greater = ability('Greater Resistance', 'Your familiar must have the resistance ability to select this.')
  const major = ability('Major Resistance', 'Your familiar must have the greater resistance ability and you must be at least 8th level.')
  const skilled = ability('Skilled', 'You can select this ability repeatedly, choosing a different skill each time.')
  const dragon = ability('Dragon', 'Your familiar has the dragon trait instead of the animal trait.')
  const constructed = ability('Constructed', 'Your aeon wyrd is immune to bleed.')

  expect(familiarAbilityUnavailableReason(greater, character, [])).toContain('Requires the resistance')
  expect(familiarAbilityUnavailableReason(major, { ...character, level: 7 }, ['Resistance', 'Greater Resistance']))
    .toContain('Requires level 8')
  expect(familiarAbilityUnavailableReason(major, character, ['Resistance', 'Greater Resistance'])).toBeUndefined()
  expect(familiarAbilityUnavailableReason(skilled, character, ['Skilled'])).toBeUndefined()
  expect(familiarAbilityUnavailableReason(ability('Tough', ''), character, ['Tough'])).toContain('already been selected')
  expect(familiarAbilityUnavailableReason(dragon, character, [], true)).toContain('changes its trait')
  expect(familiarAbilityUnavailableReason(constructed, character, [], true)).toContain('changes its trait')
})

it('uses automatic Necromancer spellcasting for familiar ability requirements', () => {
  const necromancer: Character = { ...character, className: 'Necromancer', level: 11, spellcasting: undefined }
  const skilled = ability('Skilled', 'Choose a skill.')
  const spellcasting = ability('Spellcasting', 'You must be able to cast 6th-rank spells using spell slots to select this.')
  expect(familiarAbilityUnavailableReason(skilled, necromancer, [])).toBeUndefined()
  expect(familiarAbilityUnavailableReason(spellcasting, necromancer, [])).toBeUndefined()
  expect(familiarAbilityUnavailableReason(spellcasting, { ...necromancer, level: 9 }, []))
    .toContain('Requires spell slots of rank 6')
})

it('activates spell benefits only for valid familiar choices within the daily limit', () => {
  const entries = [
    { ...ability('Cantrip Connection', 'You must be able to prepare cantrips or add them to your repertoire.'), data: { ability_type: 'Master' } },
    { ...ability('Spell Battery', 'You must be able to cast 4th-rank spells using spell slots.'), data: { ability_type: 'Master' } },
  ]
  const c: Character = { ...character, className: 'Necromancer', level: 8,
    feats: [{ name: 'Undead Familiar', type: 'Class Feat', level: 1 }],
    familiar: { abilities: ['Cantrip Connection', 'Spell Battery'] } }
  const slots = { 0: 5, 1: 2, 4: 2 }
  expect(familiarSpellBenefits(c, entries, slots)).toEqual({ cantrip: true, batteryRank: undefined })
  const enhanced = { ...c, feats: [...c.feats, { name: 'Enhanced Undead Familiar', type: 'Class Feat', level: 2 }] }
  expect(familiarSpellBenefits(enhanced, entries, slots)).toEqual({ cantrip: true, batteryRank: 1 })
  expect(familiarSpellBenefits({ ...enhanced, level: 6 }, entries, { 0: 5, 3: 2 }))
    .toEqual({ cantrip: true, batteryRank: undefined })
  expect(familiarSpellBenefits({ ...enhanced, level: 19 }, entries, { 0: 5, 9: 2, 10: 1 }).batteryRank).toBe(6)
  expect(familiarSpellBenefits({ ...enhanced, feats: [] }, entries, slots))
    .toEqual({ cantrip: false, batteryRank: undefined })
  expect(familiarSpellBenefits(enhanced, [], slots)).toEqual({ cantrip: false, batteryRank: undefined })
  const manual = { ...character, className: 'Wizard', feats: [{ name: 'Familiar', type: 'Class Feat', level: 1 }],
    familiar: { abilities: ['Cantrip Connection', 'Spell Battery'] } }
  expect(familiarSpellBenefits(manual, entries, { 0: 5, 1: 2, 4: 1 })).toEqual({ cantrip: true, batteryRank: 1 })
  expect(familiarSpellBenefits({ ...manual, familiar: { abilities: ['Spell Battery', 'Spell Battery'] } }, entries, slots))
    .toEqual({ cantrip: false, batteryRank: undefined })
})

it('applies aquatic familiar master abilities independently of the primary familiar', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ aquaticPetFamiliar: true })
  const entries = [
    { ...ability('Cantrip Connection', 'You must be able to prepare cantrips or add them to your repertoire.'), data: { ability_type: 'Master' } },
    { ...ability('Spell Battery', 'You must be able to cast 4th-rank spells using spell slots.'), data: { ability_type: 'Master' } },
    ability('Flier', ''),
  ]
  const c: Character = { ...character, className: 'Druid',
    feats: [{ name: 'Leshy Familiar', type: 'Class Feat', level: 1 }, { name: 'Friend of the Sea', type: 'Class Feat', level: 1 }],
    familiar: { leshyAbility: 'Fungus', abilities: ['Flier'] },
    pet: { abilities: ['Darkvision', '', 'Cantrip Connection', 'Tough', 'Spell Battery'] } }
  expect(activeFamiliarAbilities(c, entries)).toEqual(expect.arrayContaining(['Flier', 'Cantrip Connection', 'Spell Battery']))
  expect(familiarSpellBenefits(c, entries, { 0: 5, 1: 2, 4: 1 })).toEqual({ cantrip: true, batteryRank: 1 })
  updateSettings({ aquaticPetFamiliar: false })
  expect(familiarSpellBenefits(c, entries, { 0: 5, 1: 2, 4: 1 })).toEqual({ cantrip: false, batteryRank: undefined })
})

it('combines Calistria’s wasp and aquatic familiar abilities when enabled', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ aquaticPetFamiliar: true, combineFamiliarAndPet: true })
  const c: Character = { ...character, deity: 'Calistria',
    feats: [{ name: 'Friend of the Sea', type: 'Class Feat', level: 1 }],
    divineIntercessions: { Calistria: ['moderate-boon'] },
    waspFamiliar: { abilities: ['Resistance', 'Climber', 'Fast Movement', 'Echolocation'] },
    pet: { abilities: ['Darkvision', 'Tough', 'Scent', 'Amphibious'] } }
  const entries = ['Resistance', 'Climber', 'Fast Movement', 'Echolocation', 'Scent', 'Amphibious'].map(name => ability(name, ''))
  expect(combineWaspAndAquaticFamiliar(c)).toBe(true)
  expect(activeFamiliarAbilities(c, entries)).toEqual([
    'Resistance', 'Climber', 'Fast Movement', 'Echolocation', 'Scent', 'Amphibious', 'Darkvision', 'Tough', 'Burrower', 'Flier',
  ])
  updateSettings({ combineFamiliarAndPet: false })
  expect(combineWaspAndAquaticFamiliar(c)).toBe(false)
})

it('recognizes Animist Spirit Familiar and offers only the Spirit specific familiar', () => {
  const c: Character = { ...character, className: 'Animist', feats: [
    { name: 'Spirit Familiar (Animist)', type: 'Class Feat', level: 1 },
  ], familiar: { abilities: ['Flier'] } }
  expect(familiarSelection(c)).toMatchObject({ familiar: true, spiritFamiliar: true, dailyAbilityLimit: 2 })
  expect(activeFamiliarAbilities(c, [ability('Flier', '')])).toEqual(['Flier'])
  const options = specificFamiliarOptions(c, [])
  expect(options.map(option => option.entry.name)).toEqual(['Spirit Familiar'])
  expect(options[0].entry.traits).toContain('Spirit')
})

it('locks the Necromancer Undead Familiar to the Undead specific familiar', () => {
  const c: Character = { ...character, className: 'Necromancer', feats: [{ name: 'Undead Familiar', type: 'Class Feat', level: 1 }],
    familiar: { abilities: [], specificFamiliar: 'Calligraphy Wyrm' } }
  const options = specificFamiliarOptions(c, [])
  expect(options.map(option => option.entry.name)).toEqual(['Undead Familiar'])
  expect(options[0].entry.traits).toContain('Undead')
})

it('reserves one Witch familiar ability for the selected patron', () => {
  const patron: ContentEntry = {
    ...ability('Wilding Steward', ''),
    id: 'patron:wilding-steward',
    kind: 'subclass',
    data: { class: 'Witch', grants_familiar_ability: 'Familiar of Keen Senses',
      familiar_ability_description: 'Your familiar gains scent or tremorsense after you Cast or Sustain a hex.' },
  }
  const abilities = ['Flier', 'Tough', 'Skilled', 'Fast Movement'].map(name => ability(name, ''))
  const witch: Character = { ...character, className: 'Witch', subclass: 'Wilding Steward', level: 1,
    familiar: { abilities: abilities.map(entry => entry.name) } }

  expect(familiarAbilityCapacity(witch, [patron])).toMatchObject({
    dailyAbilityLimit: 4,
    selectableAbilityLimit: 3,
    patronAbility: { name: 'Familiar of Keen Senses', description: expect.stringContaining('scent or tremorsense') },
  })
  expect(activeFamiliarAbilities(witch, [...abilities, patron])).toEqual(['Flier', 'Tough', 'Skilled'])
  expect(familiarAbilityCapacity({ ...witch, subclass: undefined,
    imported: { source: 'pathbuilder', raw: { build: { class: 'Witch', specials: ['Wilding Steward'] } }, unmapped: [] } },
  [patron]).selectableAbilityLimit).toBe(3)
})

it('reserves the Divine Emissary slot for divine emissary abilities', () => {
  const witch: Character = { ...character, className: 'Witch', level: 6,
    feats: [{ name: 'Divine Emissary', type: 'Class Feat', level: 6 }] }
  const entries = familiarAbilityEntries([], witch)
  const get = (name: string) => entries.find(entry => entry.name === name)!
  expect(entries.map(entry => entry.name)).toContain('Erudite')
  expect(familiarAbilityUnavailableReason(get('Erudite'), witch, ['Flier', 'Tough', 'Scent'], false, [])).toBeUndefined()
  expect(familiarAbilityUnavailableReason(ability('Speech', ''), witch, ['Flier', 'Tough', 'Scent', 'Darkvision', 'Climber'], false, [])).toMatch(/Divine Emissary/)
  expect(familiarAbilityUnavailableReason(get('Luminous'), witch, ['Erudite'], false, [])).toMatch(/Only one/)
  expect(familiarAbilityUnavailableReason(get('Erudite'), { ...witch, feats: [] }, [], false, [])).toMatch(/requires/i)
})

it('reserves restricted feat slots separately from specific familiar requirements and choices', () => {
  const patron: ContentEntry = { ...ability('Patron', ''), kind: 'subclass',
    data: { class: 'Witch', grants_familiar_ability: 'Patron Gift', familiar_ability_description: 'Gift.' } }
  const imp = { ...ability('Imp', ''), data: { ability_type: 'Specific Familiar',
    required_abilities: 4, granted_abilities: 'Darkvision, Flier' } }
  const witch: Character = { ...character, className: 'Witch', subclass: 'Patron', level: 12,
    feats: [{ name: 'Divine Emissary', type: 'Class Feat', level: 6, choice: 'Radiant' }],
    familiar: { specificFamiliar: 'Imp', abilities: ['Tough', 'Radiant'] } }
  const entries = [patron, imp, ability('Tough', '')]
  expect(specificFamiliarOptions(witch, entries).find(option => option.entry.name === 'Imp')?.available).toBe(true)
  expect(activeFamiliarAbilities(witch, entries)).toEqual(['Tough', 'Radiant', 'Darkvision', 'Flier'])
  const tooExpensive = { ...imp, data: { ...imp.data, required_abilities: 6 } }
  expect(specificFamiliarOptions(witch, [patron, tooExpensive]).find(option => option.entry.name === 'Imp')?.available).toBe(false)
  const noVariant = { ...witch, level: 8, familiar: { abilities: ['Tough', 'Climber', 'Speech', 'Scent', 'Flier'] },
    feats: [{ name: 'Divine Emissary', type: 'Class Feat', level: 6 }] }
  expect(activeFamiliarAbilities(noVariant, [patron, ...['Tough', 'Climber', 'Speech', 'Scent', 'Flier'].map(name => ability(name, ''))]))
    .toEqual(['Tough', 'Climber', 'Speech', 'Scent'])
})

it('offers feat variants with spell-slot prerequisites and applies Radiant resistance', () => {
  const witch: Character = { ...character, className: 'Witch', level: 6 }
  expect(featChoiceOptions('Divine Emissary', witch, [], '')).toEqual(['Erudite', 'Luminous', 'Medic', 'Radiant'])
  expect(featChoiceOptions('Divine Emissary', { ...witch, level: 3 }, [], '')).not.toContain('Medic')
  expect(familiarMedicRank({ ...witch, level: 3 })).toBeUndefined()
  expect(familiarMedicRank(witch)).toBe(1)
  expect(familiarAbilityEffects(['Radiant'], 7, {}, 0).resistances)
    .toEqual([{ damage: 'evil', value: 3 }, { damage: 'negative', value: 3 }])
  const druid: Character = { ...witch, className: 'Druid', level: 3 }
  expect(featChoiceOptions('Leshy Familiar Secrets', druid, [], '')).toEqual(['Grasping Tendrils', 'Purify Air', 'Verdant Burst'])
  expect(featChoiceOptions('Leshy Familiar Secrets', { ...druid, level: 1 }, [], '')).not.toContain('Verdant Burst')
})

it('shows Nosoi poison and remastered void resistance in familiar defenses, scaling without stacking', () => {
  const hits: Parameters<typeof mapAonHits>[0] = JSON.parse(pf2eSnapshot)
  const entries = mapAonHits(hits.filter(hit => ['familiar-specific-11', 'familiar-ability-75', 'familiar-ability-76']
    .includes(String(hit._id))), 'pf2e')
  const c: Character = { ...character, className: 'Thaumaturge', familiar: { specificFamiliar: 'Nosoi' },
    feats: [{ name: 'Familiar', type: 'Class Feat', level: 1 }, { name: 'Incredible Familiar', type: 'Class Feat', level: 8 }] }
  const html = renderToStaticMarkup(createElement(MinionsContent, { c, entries, save: () => {} }))
  const defenses = html.slice(html.indexOf('<h5>Defenses</h5>')).split('</section>', 1)[0]
  expect(defenses).toContain('void 4, poison 4')
  expect(familiarAbilityEffects(['Nosoi Resistance'], 7).resistances)
    .toEqual([{ damage: 'void', value: 3 }, { damage: 'poison', value: 3 }])
  expect(familiarAbilityEffects(['Nosoi Resistance', 'Greater Resistance'], 8, { resistance: ['poison'] }).resistances)
    .toEqual([{ damage: 'poison', value: 7 }, { damage: 'void', value: 4 }])
})

it('gives Glyph Familiar one daily ability plus fixed Construct, Flier and Tough', () => {
  const feat = (name: string) => ({ name, type: 'Class Feat', level: 1 })
  const glyph = { ...character, feats: [feat('Glyph Familiar')] }
  expect(familiarAbilityCapacity(glyph, []).dailyAbilityLimit).toBe(1)
  expect(familiarAbilityCapacity({ ...glyph, feats: [...glyph.feats, feat('Enhanced Glyph Familiar')] }, []).dailyAbilityLimit).toBe(2)
  expect(activeFamiliarAbilities(glyph, [])).toEqual(['Construct', 'Flier', 'Tough'])
})

it('activates specific familiar grants only with access and remaining ability capacity', () => {
  const specific = { ...ability('Calligraphy Wyrm', ''), data: { ability_type: 'Specific Familiar',
    required_abilities: 6, access: 'affiliation with Cobyslarni or the Pathfinder Society',
    granted_abilities: 'Darkvision, Flier, Skilled (Arcana, Society)' } }
  const witch: Character = { ...character, className: 'Witch', level: 12,
    feats: [{ name: 'Incredible Familiar', type: 'Class Feat', level: 1 }],
    familiar: { specificFamiliar: specific.name, abilities: ['Tough'] } }
  const entries = [specific, ability('Tough', '')]
  expect(activeFamiliarAbilities(witch, entries)).toEqual(['Tough', 'Darkvision', 'Flier', 'Skilled', 'Dragon'])
  const approved = { ...witch, featAccessOverrides: [specific.id] }
  expect(activeFamiliarAbilities(approved, entries)).toEqual(['Tough', 'Darkvision', 'Flier', 'Skilled', 'Dragon'])
  const trained = { ...witch, achievements: ['Trained with the Pathfinder Society'] }
  expect(activeFamiliarAbilities(trained, entries)).toEqual(['Tough', 'Darkvision', 'Flier', 'Skilled', 'Dragon'])
  expect(activeFamiliarAbilities({ ...approved, level: 1, feats: [] }, entries)).toEqual(['Tough'])
  expect(activeFamiliarAbilities({ ...trained, level: 1, feats: [] }, entries)).toEqual(['Tough'])
})

it('offers specific familiars by required abilities, reduced by Improved Familiar', () => {
  const specific = { ...ability('Imp', 'Required Number of Abilities 6'), data: { ability_type: 'Specific Familiar' } }
  const wizard: Character = { ...character, className: 'Wizard',
    feats: [{ name: 'Enhanced Familiar', type: 'Class Feat', level: 2 }, { name: 'Familiar', type: 'Class Feat', level: 1 }] }
  expect(specificFamiliarOptions(wizard, [specific]).filter(o => o.entry.name === 'Imp').map(o => [o.required, o.available])).toEqual([[6, false]])
  const improved = { ...wizard, feats: [...wizard.feats, { name: 'Improved Familiar', type: 'Archetype Feat', level: 4 }] }
  expect(specificFamiliarOptions(improved, [specific]).filter(o => o.entry.name === 'Imp').map(o => [o.required, o.available])).toEqual([[4, true]])
  const selected = { ...specific, data: { ...specific.data, access: 'GM approval', granted_abilities: 'Flier' } }
  const withFamiliar = { ...improved, familiar: { specificFamiliar: 'Imp', abilities: ['Tough'] } }
  expect(activeFamiliarAbilities(withFamiliar, [selected, ability('Tough', '')])).toEqual(['Tough'])
  expect(activeFamiliarAbilities({ ...withFamiliar, featAccessOverrides: [selected.id] }, [selected, ability('Tough', '')]))
    .toEqual(['Flier'])
})

it('does not list a specific familiar’s granted actions as specific familiars', () => {
  const familiar = { ...ability('Faerie Dragon', 'Required Number of Abilities 3'),
    data: { ability_type: 'Specific Familiar' } }
  const breathWeapon = { ...ability('Breath Weapon', 'The faerie dragon breathes euphoric gas.'),
    data: { ability_type: 'Specific Familiar - Faerie Dragon' } }
  const boundToMortal = { ...ability('Bound to Mortal', 'Your familiar gains unique benefits from its bond to you.'),
    data: { ability_type: 'Specific Familiar - Spirit Guide' } }
  const options = specificFamiliarOptions(character, [familiar, breathWeapon, boundToMortal])
  expect(options.map(option => option.entry.name)).toContain('Faerie Dragon')
  expect(options.map(option => option.entry.name)).not.toContain('Breath Weapon')
  expect(options.map(option => option.entry.name)).not.toContain('Bound to Mortal')
})

it('offers Robot Familiar as a homebrew copy of Clockwork Familiar mechanics', () => {
  const wizard: Character = { ...character, className: 'Wizard',
    feats: [{ name: 'Familiar', type: 'Class Feat', level: 1 }] }
  const robot = specificFamiliarOptions(wizard, []).find(option => option.entry.name === 'Robot Familiar')
  expect(robot).toMatchObject({
    required: 3,
    entry: { source: 'homebrew', traits: ['Robot', 'Construct'], data: {
      ability_type: 'Specific Familiar', required_abilities: 3, granted_abilities: 'Darkvision',
    } },
  })
  const abilities = familiarAbilityEntries([], wizard).filter(entry => entry.data.ability_type === 'Specific Familiar - Robot Familiar')
  expect(abilities.map(entry => entry.name)).toEqual(expect.arrayContaining([
    'Construct Body', 'Electricity Vulnerability', 'Power Core', 'Smoke Screen', 'Standby Mode',
  ]))
  expect(abilities).toHaveLength(5)
  expect(abilities.find(entry => entry.name === 'Smoke Screen')?.data.actions).toBe('Single Action')
  const technomancer: Character = { ...wizard, systems: ['sf2e'], className: 'Technomancer' }
  expect(specificFamiliarOptions(technomancer, []).map(option => option.entry.name)).toContain('Robot Familiar')
  expect(familiarAbilityEntries([], technomancer).filter(entry => entry.data.ability_type === 'Specific Familiar - Robot Familiar')).toHaveLength(5)
  expect(abilities.find(entry => entry.name === 'Standby Mode')?.data.actions).toBe('Two Actions')
})

it('offers a Starfinder Data Wyrm with Calligraphy Wyrm-style abilities', () => {
  const technomancer: Character = { ...character, systems: ['sf2e'], className: 'Technomancer',
    feats: [
      { name: 'Familiar', type: 'Class Feat', level: 1 },
      { name: 'Enhanced Familiar', type: 'Class Feat', level: 2 },
      { name: 'Incredible Familiar', type: 'Class Feat', level: 8 },
    ] }
  const dataWyrm = specificFamiliarOptions(technomancer, []).find(option => option.entry.name === 'Data Wyrm')
  expect(dataWyrm).toMatchObject({
    required: 6,
    available: true,
    entry: { source: 'homebrew', traits: ['Tech'], data: {
      ability_type: 'Specific Familiar', required_abilities: 6,
      granted_abilities: 'Darkvision, Flier, Manual Dexterity, Scent, Skilled (Arcana, Society), Speech',
    } },
  })
  const abilities = familiarAbilityEntries([], technomancer)
    .filter(entry => entry.data.ability_type === 'Specific Familiar - Data Wyrm')
  expect(abilities.map(entry => entry.name)).toEqual(['Data Stylus', 'Glyph Burst'])
  const glyphBurst = abilities.find(entry => entry.name === 'Glyph Burst')
  expect(glyphBurst).toMatchObject({ traits: ['Arcane'], data: { actions: 'Single Action', frequency: 'once per 10 minutes' } })
})

it('applies class-specific Improved and Incredible Familiar equivalents', () => {
  const specific = { ...ability('Imp', 'Required Number of Abilities 6'), data: { ability_type: 'Specific Familiar' } }
  const witch: Character = { ...character, className: 'Witch',
    feats: [{ name: 'Improved Familiar (Witch)', type: 'Class Feat', level: 4 }] }
  expect(specificFamiliarOptions(witch, [specific]).find(option => option.entry.name === 'Imp')?.required).toBe(4)
  const animist: Character = { ...character, className: 'Animist', level: 10,
    feats: [{ name: 'Incredible Familiar (Animist)', type: 'Class Feat', level: 10 }] }
  expect(familiarSelection(animist).dailyAbilityLimit).toBe(6)
})

it('applies granted abilities of the selected specific familiar without using daily slots', () => {
  const wyrm = { ...ability('Calligraphy Wyrm', 'Required Number of Abilities 2\nGranted Abilities darkvision, flier, manual dexterity, scent, skilled (arcana, society), speech\nInk Spray'),
    data: { ability_type: 'Specific Familiar' } }
  expect(specificFamiliarGrants(wyrm)).toEqual({ abilities: ['Darkvision', 'Flier', 'Manual Dexterity', 'Scent', 'Skilled', 'Speech', 'Dragon'], skilled: ['Arcana', 'Society'] })
  const wizard: Character = { ...character, className: 'Wizard', familiar: { specificFamiliar: 'Calligraphy Wyrm' },
    feats: [{ name: 'Familiar', type: 'Class Feat', level: 1 }] }
  expect(activeFamiliarAbilities(wizard, [wyrm])).toEqual(['Darkvision', 'Flier', 'Manual Dexterity', 'Scent', 'Skilled', 'Speech', 'Dragon'])
})

it('offers Calligraphy Wyrm with granted abilities and unique actions without synced data', () => {
  const wizard: Character = { ...character, className: 'Wizard', familiar: { specificFamiliar: 'Calligraphy Wyrm' },
    feats: [{ name: 'Familiar', type: 'Class Feat', level: 1 }, { name: 'Incredible Familiar', type: 'Class Feat', level: 8 }] }
  const [wyrm] = specificFamiliarOptions(wizard, [])
  expect(wyrm).toMatchObject({ required: 6, available: true })
  expect(specificFamiliarGrants(wyrm.entry).abilities).toEqual(['Darkvision', 'Flier', 'Manual Dexterity', 'Scent', 'Skilled', 'Speech', 'Dragon'])
  const sections = specificFamiliarSections(wyrm.entry)
  expect(sections.summary[0]).toMatch(/^Calligraphy wyrms are curious dragons/)
  expect(sections.summary[1]).toContain('know-it-alls')
  expect(sections.abilities.map(text => text.split(' ')[0])).toEqual(['Ink', 'Stylus'])
})

it('offers the homebrew Nine-Tailed Fox with one required ability and granted Scent', () => {
  const wizard: Character = { ...character, className: 'Wizard', familiar: { specificFamiliar: 'Nine-Tailed Fox', abilities: ['Tough'] },
    feats: [{ name: 'Familiar', type: 'Class Feat', level: 1 }] }
  const fox = specificFamiliarOptions(wizard, []).find(option => option.entry.name === 'Nine-Tailed Fox')!
  expect(fox).toMatchObject({ required: 1, available: true, entry: { source: 'homebrew' } })
  expect(specificFamiliarGrants(fox.entry).abilities).toEqual(['Scent'])
  expect(activeFamiliarAbilities(wizard, [ability('Tough', '')])).toEqual(['Tough', 'Scent'])
})

it('offers Squox only in Starfinder and applies its specific familiar grants and trick', () => {
  const starfinder: Character = { ...character, systems: ['sf2e'], className: 'Technomancer',
    feats: [{ name: 'Familiar', type: 'Class Feat', level: 1 }],
    familiar: { specificFamiliar: 'Squox', abilities: [] } }
  const squox = specificFamiliarOptions(starfinder, []).find(option => option.entry.name === 'Squox')
  expect(squox).toMatchObject({ required: 2, available: true, entry: { source: 'homebrew', traits: ['Tiny', 'Animal'] } })
  expect(specificFamiliarOptions(character, []).some(option => option.entry.name === 'Squox')).toBe(false)
  expect(specificFamiliarGrants(squox?.entry)).toEqual({ abilities: ['Scent', 'Climber', 'Skilled'], skilled: ['Acrobatics'] })
  expect(activeFamiliarAbilities(starfinder, [])).toEqual(['Scent', 'Climber', 'Skilled'])
  const trick = familiarAbilityEntries([], starfinder).find(entry => entry.name === 'Squox Tricks')
  expect(trick).toMatchObject({ systems: ['sf2e'], data: { ability_type: 'Specific Familiar - Squox' } })
  expect(trick?.description).toContain('Disarm or Trip with its tail')
})

it('splits a specific familiar into summary and unique actions', () => {
  const wyrm = ability('Calligraphy Wyrm', 'Calligraphy wyrms are curious dragons.\n\nGranted Abilities darkvision, flier, speech\n\nInk Spray Arcane Frequency once per 10 minutes; Effect The wyrm splatters ink.\n\nStylus Claws The wyrm has stylus-shaped claws.')
  expect(specificFamiliarSections(wyrm)).toEqual({ summary: ['Calligraphy wyrms are curious dragons.'],
    abilities: ['Ink Spray Arcane Frequency once per 10 minutes; Effect The wyrm splatters ink.', 'Stylus Claws The wyrm has stylus-shaped claws.'] })
})

it('gives Improved Familiar Attunement a familiar with extra abilities at 6th, 12th and 18th level', () => {
  const wizard: Character = { ...character, className: 'Wizard', arcaneThesis: 'Improved Familiar Attunement' }
  expect([1, 6, 12, 18].map(level => familiarSelection({ ...wizard, level }).dailyAbilityLimit)).toEqual([3, 4, 5, 6])
  expect(familiarSelection(wizard).familiar).toBe(true)
})
