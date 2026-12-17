import { Children, isValidElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, it, onTestFinished, vi } from 'vitest'
import { ArmorProficiency, RageToggle, ResistanceSummary, SensesAndSpeed, SensesAndSpeedSummary, SkillsSection, SkillsSummary } from './SkillsSection'
import { FeatChoice } from './FeatChoice'
import { armorRanks, defenseSummary, initiativeBonus, ranksAt, skillRankBudget, speed, temporaryHpGrant, weaponRanks } from './builder'
import * as builder from './builder'
import type { Character, ContentEntry } from './types'
import { getSettings, updateSettings } from './settings'
import { ADVANCED_PILOTING_INSTRUMENTS, GREATER_GENETIC_BACKUP, KILLERS_BELT_MAJOR, PILOTING_INTERFACES, SUPERIOR_DATAJACK } from './supplemental'
import { INITIATE_TRAINING } from './featChoices'
import { SearchableSelect } from './SearchableSelect'
import { activeStatusNames, StatusesContent } from './StatusesSection'

beforeEach(() => {
  const previous = getSettings().pathfinderAgent
  updateSettings({ pathfinderAgent: false })
  onTestFinished(() => updateSettings({ pathfinderAgent: previous }))
})

const ranger: ContentEntry = {
  id: 'ranger', systems: ['pf2e'], kind: 'class', source: 'official', name: 'Ranger', level: 1,
  traits: [], description: '', effects: [], updatedAt: 0,
  data: {
    skill_proficiency: 'Trained in Nature, Trained in a number of additional skills equal to 4 plus your Intelligence modifier',
    perception_proficiency: 'Trained', fortitude_proficiency: 'Expert', reflex_proficiency: 'Trained', will_proficiency: 'Trained',
  },
}
const feyBound: ContentEntry = {
  id: 'fey-bound', systems: ['pf2e'], kind: 'background', source: 'official', name: 'Fey Bound', level: 1,
  traits: [], description: '', effects: [], updatedAt: 0, data: { skill: 'Fey Lore' },
}
const mechanic: ContentEntry = {
  id: 'mechanic', systems: ['sf2e'], kind: 'class', source: 'official', name: 'Mechanic', level: 1,
  traits: [], description: '', effects: [], updatedAt: 0,
  data: { skill_proficiency: 'Trained in Computers' },
}
const base: Character = {
  id: 'c', systems: ['pf2e'], name: 'Alex', level: 1, className: 'Ranger',
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}

const withoutRankNotes = (html: string) => html.replace(
  /<button[^>]*aria-label="[^"]+ proficiency note"[^>]*>\*<\/button><span[^>]*>[\s\S]*?<\/span>/g, '',
)

it('does not show Storyteller or Emancipator mask notes in skills', () => {
  const c: Character = { ...base, level: 20, feats: [
    { name: "Storyteller's Mask", type: 'Archetype Feat', level: 20 },
    { name: "Emancipator's Mask", type: 'Archetype Feat', level: 20 },
  ] }
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} />)
  expect(html).not.toContain('Storyteller&#x27;s Mask note')
  expect(html).not.toContain('Emancipator&#x27;s Mask note')
  expect(html).not.toContain('Immediately after a non-cantrip spell')
  expect(html).not.toContain('Roll twice and use the higher result when checking to free')
})

it('shows Ghoul Stomach jump bonuses only when installed', () => {
  const stomach = { id: 'stomach', entryId: 'stomach', name: 'Ghoul Stomach', slot: 'standard' }
  const c: Character = { ...base, systems: ['sf2e'], level: 19, augmentations: [stomach] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[]} save={() => {}} />)
  expect(render(c)).toContain('to High Jump or Long Jump (+3 item; item bonuses do not stack)')
  expect(render({ ...c, augmentations: [] })).not.toContain('to High Jump or Long Jump')
})

it('keeps armor and shield management out of defense while retaining defense stats', () => {
  const html = renderToStaticMarkup(<SkillsSection c={base} entries={[ranger]} save={() => {}} part="defense" />)
  expect(html).not.toContain('<h4>Armor</h4>')
  expect(html).not.toContain('<h4>Shield</h4>')
  expect(html).toContain('aria-label="Defense"')
})

it('shows skill ranks without calculating proficiency sources', () => {
  const c: Character = { ...base, skillPicks: ['Athletics'] }
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  expect(html).not.toContain('aria-label="Nature proficiency note"')
  expect(html).not.toContain('aria-label="Athletics proficiency note"')
  expect(html).toContain('aria-label="Nature Trained"')
})

it('marks legendary Intimidation with the Raging Intimidation feat grant', () => {
  const c: Character = { ...base, className: 'Barbarian', level: 15, skillPicks: ['Intimidation'],
    rankOverrides: { Intimidation: 4 },
    feats: [{ name: 'Raging Intimidation', type: 'Class Feat', level: 1, slot: 'class:1:0' }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[]} save={() => {}} />)
  const html = render(c)
  expect(html).toMatch(/aria-label="Intimidation Legendary"[^>]*>L<\/button><button[^>]*aria-label="Raging Intimidation note"/)
  expect(html).toContain('Gain Scare to Death when you become legendary in Intimidation.')
  expect(render({ ...c, rankOverrides: { Intimidation: 3 } })).toContain('aria-label="Raging Intimidation note"')
  expect(render({ ...c, feats: [] })).not.toContain('aria-label="Raging Intimidation note"')
  expect(render({ ...c, level: 7, feats: [{ ...c.feats[0], slot: 'class:8:0' }] }))
    .not.toContain('aria-label="Raging Intimidation note"')
})

it.each([
  ['Ring of Maniacal Devices', 'Thievery', 2],
  ['Ring of Maniacal Devices (Greater)', 'Thievery', 3],
  ['Humbug Pocket', 'Society', 2],
  ['Humbug Pocket (Greater)', 'Society', 3],
] as const)('adds %s directly to %s', (name, skill, bonus) => {
  const entry: ContentEntry = { id: name, name, kind: 'item', systems: ['pf2e'], source: 'official', level: 1,
    traits: [], description: '', data: {}, effects: [], updatedAt: 0 }
  const render = (c: Character) => renderToStaticMarkup(<SkillsSection c={c} entries={[entry]} save={() => {}} part="skills" />)
  const total = (html: string) => Number(html.match(new RegExp(`class="skill-name">${skill} <b>([+-]\\d+)`))?.[1])
  const baseline = total(render(base))
  const owned = { ...base, equipment: [{ name, qty: 1 }] }
  expect(total(render(owned))).toBe(baseline + bonus)
  expect(total(render({ ...owned, equipment: [{ name, qty: 0 }] }))).toBe(baseline)
  expect(total(render({ ...owned, systems: ['sf2e'] }))).toBe(baseline)
})

it('uses only the highest Society item bonus', () => {
  const entries: ContentEntry[] = ['Humbug Pocket', 'Humbug Pocket (Greater)'].map(name => ({
    id: name, name, kind: 'item', systems: ['pf2e'], source: 'official', level: 1,
    traits: [], description: '', data: {}, effects: [], updatedAt: 0,
  }))
  const render = (equipment: Character['equipment']) => renderToStaticMarkup(<SkillsSection
    c={{ ...base, equipment }} entries={entries} save={() => {}} part="skills" />)
  const total = (html: string) => Number(html.match(/class="skill-name">Society <b>([+-]\d+)/)?.[1])
  expect(total(render(entries.map(entry => ({ name: entry.name, qty: 1 }))))).toBe(total(render([])) + 3)
})

it('includes Outwit in prey-related skill totals while keeping Recall Knowledge conditional', () => {
  const c: Character = { ...base, level: 17, subclass: 'Outwit', huntPreyActive: true,
    lores: [{ name: 'Dragon Lore', rank: 1 }], rankOverrides: { Deception: 3, Crafting: 3 } }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} part="skills" />)
  const row = (html: string, name: string) => {
    const start = html.indexOf(`class="skill-name">${name} `)
    expect(start).toBeGreaterThan(-1)
    return html.slice(start, html.indexOf('class="skill-row', start))
  }
  const html = render(c)
  const baseline = render({ ...c, huntPreyActive: false })
  for (const [name, bonus] of [['Deception', 4], ['Intimidation', 2], ['Stealth', 2]] as const) {
    const activeRow = row(html, name)
    expect(Number(activeRow.match(/<b>([+-]\d+)/)?.[1]))
      .toBe(Number(row(baseline, name).match(/<b>([+-]\d+)/)?.[1]) + bonus)
    expect(activeRow).toContain('aria-label="Outwit Edge note"')
    expect(activeRow).toContain(`+${bonus} circumstance against your hunted prey is included`)
    expect(activeRow).not.toContain('<small>Circumstance</small>')
  }
  for (const name of ['Crafting', 'Dragon Lore']) {
    expect(row(html, name).match(/<b>([+-]\d+)/)?.[1]).toBe(row(baseline, name).match(/<b>([+-]\d+)/)?.[1])
    expect(row(html, name)).toContain('aria-label="Outwit Edge note"')
  }
  expect(html).not.toContain('</button> (Outwit Edge)')
  expect(row(html, 'Crafting')).toContain('to Recall Knowledge about your hunted prey (+4 circumstance')
  expect(row(html, 'Dragon Lore')).toContain('to Recall Knowledge about your hunted prey (+2 circumstance')
  expect(row(html, 'Athletics')).not.toContain('Outwit Edge note')
  expect(baseline).not.toContain('Outwit Edge note')
  const beforeMasterful = render({ ...c, level: 16 })
  expect(row(beforeMasterful, 'Deception')).toContain('+2 circumstance against your hunted prey is included')
})

it('does not stack Outwit with other circumstance bonuses', () => {
  const plate: ContentEntry = { ...ranger, id: 'hellknight', kind: 'armor', name: 'Hellknight Plate',
    data: { armor_category: 'Heavy', armor_group: 'Plate' } }
  const c: Character = { ...base, level: 7, subclass: 'Outwit', huntPreyActive: true,
    feats: [{ name: 'Hellknight Preferment', type: 'Archetype Feat', level: 6 }],
    armors: [{ id: 'armor', name: plate.name, worn: true, potency: 0, resilient: 0, runes: [] }] }
  const render = (character: Character) => renderToStaticMarkup(
    <SkillsSection c={character} entries={[ranger, plate]} save={() => {}} part="skills" />)
  const total = (html: string) => Number(html.match(/class="skill-name">Intimidation <b>([+-]\d+)/)?.[1])
  expect(total(render(c))).toBe(total(render({ ...c, huntPreyActive: false })) + 1)
})

it('shows ancestry feat effects only when acquired without changing ordinary skills', () => {
  const c: Character = { ...base, level: 9, feats: [
    { name: 'Cooperative Nature', type: 'Ancestry Feat', level: 1 },
    { name: 'Cooperative Soul', type: 'Ancestry Feat', level: 9 },
    { name: 'Woodcraft', type: 'Ancestry Feat', level: 1 },
    { name: 'Athletic Might', type: 'Ancestry Feat', level: 5 },
  ] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} part="skills" />)
  const html = render(c)
  expect(html).toContain('+4 circumstance; circumstance bonuses do not stack')
  expect(html).toContain('expert in the skill being aided')
  expect(html).toContain('critical failure to Sense Direction, Subsist, or Cover Tracks')
  expect(html).toContain('On an Athletics check to Climb or Swim, a success becomes a critical success.')
  expect(html.match(/aria-label="Athletic Might note"/g)).toHaveLength(1)
  expect(html.match(/class="skill-name">Athletics <b>([+-]\d+)/)?.[1])
    .toBe(render({ ...c, feats: [] }).match(/class="skill-name">Athletics <b>([+-]\d+)/)?.[1])
  const before = render({ ...c, level: 1 })
  expect(before).not.toContain('Cooperative Soul note')
  expect(before).not.toContain('Athletic Might note')
})

it('shows ancestry feat conditions without changing ordinary saves or hit points', () => {
  const c: Character = { ...base, level: 9, abilities: { ...base.abilities, con: 16 }, feats: [
    { name: 'Forlorn', type: 'Ancestry Feat', level: 1 },
    { name: 'Ancestral Suspicion', type: 'Ancestry Feat', level: 5 },
    { name: 'Victorious Vigor', type: 'Ancestry Feat', level: 5 },
    { name: 'Group Aid', type: 'Ancestry Feat', level: 9 },
  ] }
  const render = (character: Character, part: 'skills' | 'senses' | 'defense') =>
    renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} part={part} />)
  const defense = render(c, 'defense')
  expect(defense).toContain('+1 circumstance against emotion effects; a success becomes a critical success')
  expect(defense).toContain('+2 circumstance against effects that would make you controlled')
  expect(defense).not.toContain('Victorious Vigor note')
  expect(defenseSummary(c, [ranger])).toEqual(defenseSummary({ ...c, feats: [] }, [ranger]))
  expect(render(c, 'senses')).toContain('to Sense Motive when determining whether a creature is controlled')
  expect(render(c, 'skills')).toContain('Aid other allies on the same check')
  expect(render({ ...c, level: 4 }, 'defense')).not.toContain('Victorious Vigor note')
  expect(render({ ...c, level: 8 }, 'skills')).not.toContain('Group Aid note')
})

it('shows the conditional Natural Swimmer terrain benefit only with the feat', () => {
  const c: Character = { ...base, level: 4, feats: [{ name: 'Natural Swimmer', type: 'Class Feat', level: 4 }] }
  const render = (character: Character) => renderToStaticMarkup(<SensesAndSpeed c={character} entries={[]} save={() => {}} />)
  expect(render(c)).toContain('If you already have a permanent swim Speed')
  expect(render({ ...c, level: 3 })).not.toContain('If you already have a permanent swim Speed')
})

it('shows Plant Empathy and the Fey Tracker bonus in applicable skills', () => {
  const c: Character = { ...base, level: 6, feats: [
    { name: 'Plant Empathy', type: 'Class Feat', level: 1 },
    { name: 'Fey Tracker', type: 'Class Feat', level: 6 },
  ] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} part="skills" />)
  expect(render(c)).toContain('use Diplomacy with plants and fungi.')
  expect(render(c)).toContain('+2 to Track fey (+2 circumstance; circumstance bonuses do not stack).')
  expect(render({ ...c, level: 5 })).not.toContain('to Track fey')
  expect(render({ ...c, feats: [] })).not.toContain('use Diplomacy with plants and fungi.')
})

it("applies Meyel's Melody to Performance only when the feat is active", () => {
  const c: Character = { ...base, level: 9, feats: [{ name: "Meyel's Melody", type: 'Ancestry Feat', level: 9 }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} />)
  const active = render(c)
  expect(active).toContain('class="skill-name">Performance <b>+2')
  expect(active).toContain('aria-label="Meyel&#x27;s Melody note"')
  expect(active).toContain('+2 status bonus to Performance checks.')
  expect(render({ ...c, level: 8 })).toContain('class="skill-name">Performance <b>+0')
  expect(render({ ...c, feats: [] })).toContain('class="skill-name">Performance <b>+0')
})

it('uses Intelligence for Athletics while Investigator Athletic Strategist is active', () => {
  const investigator: ContentEntry = { ...ranger, id: 'investigator', name: 'Investigator',
    data: { ...ranger.data, skill_proficiency: 'Trained in Athletics' } }
  const strategist: Character = { ...base, className: 'Investigator', level: 5,
    abilities: { ...base.abilities, str: 12, int: 18 }, skillPicks: ['Athletics'],
    feats: [{ name: 'Athletic Strategist', type: 'Class Feat', level: 1 }] }
  const render = (c: Character) => renderToStaticMarkup(<SkillsSection c={c} entries={[investigator]} save={() => {}} part="skills" />)
  expect(withoutRankNotes(render(strategist))).toContain('class="skill-name">Athletics <b>+8')
  expect(withoutRankNotes(render({ ...strategist, deviseAStratagemActive: true }))).toContain('class="skill-name">Athletics <b>+11')
})

it('shows Tenacious Stance DC bonuses only while wearing armor in the stance', () => {
  const armor: ContentEntry = { ...ranger, id: 'plate', kind: 'armor', name: 'Plate',
    data: { armor_category: 'Heavy' } }
  const c: Character = { ...base, level: 2, activeStance: 'Tenacious Stance',
    feats: [{ name: 'Stalwart Defender Dedication', type: 'Archetype Feat', level: 2 }],
    armors: [{ id: 'plate', name: armor.name, potency: 0, resilient: 0, runes: [], worn: true }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger, armor]} save={() => {}} part="defense" />)
  expect(render(c)).toContain('against Shove or Trip (+2 circumstance; circumstance bonuses do not stack)')
  expect(render({ ...c, armors: [] })).not.toContain('Tenacious Stance note')
  expect(render({ ...c, activeStance: undefined })).not.toContain('Tenacious Stance note')
})

it('summarizes current senses and movement speeds in the section header', () => {
  const ancestry: ContentEntry = { ...ranger, id: 'elf', kind: 'ancestry', name: 'Elf',
    data: { vision: 'Low-Light Vision', speed: 25 } }
  const c: Character = { ...base, ancestry: 'Elf', level: 9,
    spells: [{ name: 'Stormwind Flight', rank: 4, cantrip: false }], activeSpells: ['Stormwind Flight'] }
  const render = (character: Character) => renderToStaticMarkup(<SensesAndSpeedSummary c={character} entries={[ancestry]} />)
  expect(render(c)).toContain('Low-Light Vision; Speed 25, Fly 25')
  expect(render({ ...c, feats: [{ name: 'Nightvision Adaptation', type: 'Ancestry Feat', level: 1 }] }))
    .toContain('Darkvision, Low-Light Vision; Speed 25, Fly 25')
  expect(render({ ...c, feats: [{ name: 'Nimble Hooves', type: 'Ancestry Feat', level: 1 }] }))
    .toContain('Low-Light Vision; Speed 30, Fly 30')
  expect(render({ ...c, activeSpells: [] })).toContain('Low-Light Vision; Speed 25</span>')
  expect(render({ ...c, ancestry: undefined })).toContain('No special senses; Speed 25, Fly 25')
  expect(render({ ...base, systems: ['sf2e'], ancestry: 'Shirren', level: 9,
    feats: [{ name: 'Basic Insectile Flight', type: 'Ancestry Feat', level: 9 }] }))
    .toContain('Speed 25, Fly 20')
})

it('omits Limited Telepathy from the Senses and Speed section and its summary', () => {
  const c: Character = { ...base, systems: ['sf2e'], ancestry: 'Lashunta' }
  const summary = renderToStaticMarkup(<SensesAndSpeedSummary c={c} entries={[]} />)
  const detail = renderToStaticMarkup(<SensesAndSpeed c={c} entries={[]} save={() => {}} />)
  expect(summary).not.toContain('Limited Telepathy')
  expect(detail).not.toContain('Limited Telepathy')
  expect(builder.senses(c, [])).toContainEqual({ value: 'Limited Telepathy 30 feet', source: 'Lashunta' })
})

it('capitalizes Motion Sense in the senses section and summary', () => {
  const c: Character = { ...base, ancestry: 'Fleshwarp', level: 9,
    feats: [{ name: 'Uncanny Awareness', type: 'Ancestry Feat', level: 9 }] }
  const summary = renderToStaticMarkup(<SensesAndSpeedSummary c={c} entries={[]} />)
  const detail = renderToStaticMarkup(<SensesAndSpeed c={c} entries={[]} save={() => {}} />)
  expect(summary).toContain('Motion Sense (Imprecise) 30')
  expect(detail).toContain('Motion Sense (Imprecise) 30')
})

it('formats sense ranges consistently in the summary and expanded section', () => {
  const c: Character = { ...base, level: 1, className: 'Ranger', activeSpells: ['Keen Smell'],
    feats: [{ name: 'Initiate Warden', type: 'Class Feat', level: 1, choice: 'Keen Smell' }] }
  const summary = renderToStaticMarkup(<SensesAndSpeedSummary c={c} entries={[]} />)
  const detail = renderToStaticMarkup(<SensesAndSpeed c={c} entries={[]} save={() => {}} />)
  expect(summary).toContain('Scent (Imprecise) 30; Speed')
  expect(detail).toContain('Scent (Imprecise) 30<button')
  expect(summary).not.toContain('Scent (imprecise) 30 feet')
})

it('shows professional weapon toolkit bonuses only while held', () => {
  const tool: ContentEntry = { ...mechanic, id: 'tool', kind: 'weapon', name: 'SLARP Rapid Laser Pistol', level: 4,
    traits: ['Tech'], data: { weapon_type: 'Ranged', weapon_category: 'Martial', hands: 1, damage: '2d6 F',
      weapon_tracking: 1, upgrade_slots: 2, professional_skills: 'Geology Lore;Physical Science Lore' } }
  const weapon = { id: 'weapon', name: tool.name, potency: 0, striking: 0, runes: [] }
  const c: Character = { ...base, systems: ['sf2e'], className: 'Witchwarper', level: 4,
    lores: [{ name: 'Geology Lore', rank: 1 }], weapons: [weapon] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[tool]} save={() => {}} />)
  expect(render(c)).toContain('when used as a toolkit (+1 item')
  expect(render({ ...c, weapons: [{ ...weapon, stowed: true }] })).not.toContain('when used as a toolkit')
})

it('calculates Barbarian movement actions from current Speed and ignores penalties only for Determined Dash', () => {
  const armor: ContentEntry = { ...ranger, id: 'armor', kind: 'armor', name: 'Heavy Armor',
    data: { armor_category: 'Heavy', speed_penalty: -10, strength: 4 } }
  const c: Character = { ...base, level: 10, className: 'Barbarian', raging: true,
    feats: ['Sudden Leap', 'Furious Sprint', 'Determined Dash'].map(name => ({ name, type: 'Class Feat', level: 8 })),
    armors: [{ id: 'armor', name: armor.name, worn: true, potency: 0, resilient: 0, runes: [] }] }
  const render = (character: Character) => renderToStaticMarkup(<SensesAndSpeed c={character} entries={[armor]} save={() => {}} />)
  const html = render(c)
  expect(html).toContain('up to 30 feet.')
  expect(html).toContain('up to 75 feet with two actions or 120 feet with three actions')
  expect(html).toContain('up to 50 feet with two actions or 75 feet with three actions')
  const calm = render({ ...c, raging: false })
  expect(calm).toContain('Sudden Leap note')
  expect(calm).not.toContain('Furious Sprint note')
  expect(calm).not.toContain('Determined Dash note')
  const future = render({ ...c, level: 7 })
  expect(future).not.toContain('Sudden Leap note')
})

it('calculates No Escape movement from current Speeds only while raging', () => {
  const c: Character = { ...base, level: 2, className: 'Barbarian', raging: true,
    feats: [{ name: 'No Escape', type: 'Class Feat', level: 2 }] }
  const render = (character: Character) => renderToStaticMarkup(<SensesAndSpeed c={character} entries={[]} save={() => {}} />)
  expect(render(c)).toContain('No Escape note')
  expect(render(c)).toContain('Land 25 feet')
  expect(render({ ...c, raging: false })).not.toContain('No Escape note')
  expect(render({ ...c, level: 1 })).not.toContain('No Escape note')
})

it('shows conditional Vesk glide and Ysoki zero-gravity movement rules without changing Speed', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic', ancestry: 'Vesk', level: 5,
    feats: ['Frilled Vesk Glide', 'Nimble Tail', 'Zero-G Tail']
      .map(name => ({ name, type: 'Ancestry Feat', level: 1 })) }
  const html = renderToStaticMarkup(<SensesAndSpeed c={c} entries={[]} save={() => {}} />)
  expect(html).toContain('glide up to 25 feet forward while descending 5 feet')
  expect(html).toContain('Push Off without a free hand')
  expect(html).toContain('Float up to your Speed instead of half your Speed')
  expect(html).toContain('Speed: <span>25</span>')
})

it('shows conditional Vesk Stride options without applying their Speed bonus permanently', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic', ancestry: 'Vesk', level: 9,
    feats: ['Close the Gap', 'Eager Combatant'].map(name => ({ name, type: 'Ancestry Feat', level: 1 })) }
  const html = renderToStaticMarkup(<SensesAndSpeed c={c} entries={[]} save={() => {}} />)
  expect(html).toContain('Once per hour, spend 1 action to Stride once or 2 actions to Stride twice')
  expect(html).toContain('free action to Stride in a straight line directly toward an enemy')
  expect(html).toContain('Speed: <span>25</span>')
})

it('shows conditional Vesk skill actions without changing skill modifiers', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic', ancestry: 'Vesk', heritage: 'Horizon Seeker Vesk', level: 13,
    feats: ['Rising to the Challenge', 'Opening Roar', 'Menacing Snarl', 'Terrifying Bravado', 'Wriggling Tail']
      .map(name => ({ name, type: 'Ancestry Feat', level: 1 })) }
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} />)
  expect(html).toContain('Rising to the Challenge note')
  expect(html).toContain('Opening Roar note')
  expect(html).toContain('Menacing Snarl note')
  expect(html).toContain('Terrifying Bravado note')
  expect(html).toContain('Wriggling Tail note')
})

it('shows scaled Offensive Defense as a weapon-like attack in Offense', () => {
  const soldierClass: ContentEntry = { ...mechanic, id: 'soldier', name: 'Soldier', kind: 'class',
    data: { attribute: 'Constitution', attack_proficiency: 'Trained in martial weapons', class_dc: 'Trained' } }
  const forceField: ContentEntry = { ...mechanic, id: 'force-field', name: 'Force Field (Superior)', kind: 'item',
    data: { item_subcategory: 'Armor Upgrades' } }
  const armorEntry: ContentEntry = { ...mechanic, id: 'armor', name: 'Armor', kind: 'armor', data: { armor_category: 'Light', upgrade_slots: 1 } }
  const c: Character = { ...base, systems: ['sf2e'], className: 'Soldier', level: 6,
    feats: [{ name: 'Offensive Defense', type: 'Class Feat', level: 6 }],
    armors: [{ id: 'armor', name: 'Armor', potency: 0, resilient: 0, runes: [], upgrades: [forceField.id], worn: true }] }
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={[soldierClass, forceField, armorEntry]} save={() => {}} part="offense" />)
  expect(html).toContain('Concussive Blast')
  expect(html).toContain('Two Actions')
  expect(html).toContain('Damage 2d10 B')
  expect(html).toContain('Area Fire')
  expect(html).toContain('Tracking +2')
})

it('shows conditional Operative movement, save, and intimidation feats', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Operative', level: 6,
    feats: ['Kick it into Overdrive', 'Destructive Dash', 'Tactical Advance', 'Unhindered Advance',
      'Swift Reposition', 'Stop Them In Their Tracks']
      .map(name => ({ name, type: 'Class Feat', level: 1 })) }
  const senses = renderToStaticMarkup(<SensesAndSpeed c={c} entries={[]} save={() => {}} />)
  expect(senses).toContain('Once per hour at the start of your turn, become quickened')
  expect(senses).toContain('spend 2 actions to Stride up to your Speed')
  expect(senses).toContain('without triggering reactions')
  expect(senses).toContain('Ignore difficult and greater difficult terrain')
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[]} part="defense" save={() => {}} />)
  expect(defense).toContain('Swift Reposition note')
  const skills = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} />)
  expect(skills).toContain('Stop Them In Their Tracks note')
})

it('shows Rage temporary HP and Second Wind only while raging', () => {
  const c: Character = { ...base, level: 8, className: 'Barbarian', raging: true,
    abilities: { ...base.abilities, con: 16 }, feats: [{ name: 'Second Wind', type: 'Class Feat', level: 2 }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[]} save={() => {}} part="defense" />)
  expect(render(c)).toContain('gain 11 temporary HP')
  expect(render(c)).toMatch(/<small>Hit Points<\/small><b>\d+\+11/)
  expect(render(c)).not.toContain('Temporary HP granted')
  expect(render(c)).toContain('Second Wind lets you gain them earlier')
  expect(render({ ...c, raging: false })).not.toContain('Second Wind lets you gain them earlier')
  expect(render({ ...c, raging: false })).not.toContain('Temporary HP granted')
  expect(render({ ...c, feats: [] })).not.toContain('Second Wind lets you gain them earlier')
})

it('adds Dragon Transformation temporary HP to Rage only', () => {
  const c: Character = { ...base, level: 16, className: 'Barbarian', raging: true,
    abilities: { ...base.abilities, con: 16 }, dragonTransformation: 'Horned',
    feats: [{ name: 'Dragon Transformation', type: 'Class Feat', level: 16 }] }
  expect(temporaryHpGrant(c, [])).toMatchObject({ value: 29, grants: [{ source: 'Rage and Dragon Transformation', value: 29 }] })
  expect(temporaryHpGrant({ ...c, dragonTransformation: undefined }, [])?.value).toBe(19)
})

it('shows Barbarian movement and combat skill action totals with Rage gating', () => {
  const c: Character = { ...base, level: 12, className: 'Barbarian', raging: true,
    abilities: { ...base.abilities, str: 18 },
    feats: ['Sudden Charge', "Predator's Pounce", 'Furious Bully', 'Unbalancing Sweep', 'Tangle of Battle',
      'Embrace the Pain', 'Terrifying Howl'].map(name => ({ name, type: 'Class Feat', level: 1 })) }
  const speedHtml = (character: Character) => renderToStaticMarkup(<SensesAndSpeed c={character} entries={[]} save={() => {}} />)
  const skillHtml = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[]} save={() => {}} part="skills" />)
  expect(speedHtml(c)).toContain('Land 50 feet')
  expect(speedHtml(c)).toContain('Stride up to 25 feet, then Strike')
  const skills = skillHtml(c)
  expect(skills).toContain('+6 to Shove or Trip up to three enemies')
  expect(skills).toContain('+6 to Grapple an adjacent enemy')
  expect(skills).toContain('+6 to Grapple a creature within reach')
  expect(skills).toContain('to Demoralize each enemy within 30 feet')
  const calm = skillHtml({ ...c, raging: false })
  expect(calm).toContain('+4 to Shove or Trip up to three enemies')
  expect(calm).not.toContain('Tangle of Battle note')
  expect(calm).not.toContain('Terrifying Howl note')
  expect(speedHtml({ ...c, raging: false })).not.toContain('Predator&#x27;s Pounce note')
})

it('shows Spiritual Guides and Towering Transformation only when applicable', () => {
  const c: Character = { ...base, level: 16, className: 'Barbarian', raging: true,
    dragonTransformation: 'Horned', feats: [
      { name: 'Dragon Transformation', type: 'Class Feat', level: 16 },
      { name: 'Spiritual Guides', type: 'Class Feat', level: 4 },
      { name: 'Towering Transformation', type: 'Class Feat', level: 14 },
    ] }
  const render = (character: Character, part: 'senses' | 'defense') =>
    renderToStaticMarkup(<SkillsSection c={character} entries={[]} save={() => {}} part={part} />)
  expect(render(c, 'senses')).toContain('failed (not critically failed) Perception or skill check')
  expect(render({ ...c, raging: false }, 'senses')).toContain('Spiritual Guides note')
  expect(render(c, 'defense')).toContain('enemies smaller than your new size within 30 feet')
  expect(render({ ...c, dragonTransformation: undefined }, 'defense')).not.toContain('Towering Transformation note')
  expect(render({ ...c, feats: c.feats.filter(feat => feat.name !== 'Towering Transformation') }, 'defense'))
    .not.toContain('Towering Transformation note')
})

it('shows condition recovery without a shared Rage note', () => {
  const c: Character = { ...base, level: 20, className: 'Barbarian', raging: true,
    feats: ['Inner Strength', 'Shake It Off', 'Creature Comforts', 'Share Rage', 'Contagious Rage']
      .map(name => ({ name, type: 'Class Feat', level: 1 })) }
  const render = (character: Character, part: 'skills' | 'defense') =>
    renderToStaticMarkup(<SkillsSection c={character} entries={[]} save={() => {}} part={part} />)
  expect(render(c, 'skills')).toContain('reduce your enfeebled condition by 1')
  const defense = render(c, 'defense')
  expect(defense).toContain('reduce sickened by 1 on failure')
  expect(defense).toContain('while under a morph or polymorph effect')
  expect(defense).not.toContain('Share Rage note')
  const calm = render({ ...c, raging: false }, 'defense')
  expect(calm).not.toContain('Shake It Off note')
  expect(calm).not.toContain('Share Rage note')
  expect(calm).toContain('Creature Comforts note')
})

it('omits requested hit point notes while keeping other notes', () => {
  const removed = ['Bloody Blows', 'Victorious Vigor', 'Rage', 'Share Rage',
    'Unstoppable Juggernaut', 'Scar-Thick Skin', 'Defy Death', "Lifeblood's Call"]
  const c: Character = { ...base, level: 20, className: 'Barbarian', raging: true,
    feats: [...removed.filter(name => name !== 'Rage'), 'Renewed Vigor', 'Contagious Rage', 'Second Wind', 'Toughness']
      .map(name => ({ name, type: 'Class Feat', level: 1 })) }
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="defense" />)
  for (const name of removed) expect(defense).not.toContain(`aria-label="${name} note"`)
  expect(defense).toContain('Renewed Vigor note')
})

it.each([['Critical failure', 0], ['Failure', 1], ['Success', 2], ['Critical success', 3]] as const)(
  'applies Shake It Off on %s after reducing frightened', (result, reduction) => {
    let c: Character = { ...base, className: 'Barbarian', level: 10, raging: true,
      feats: [{ name: 'Shake It Off', type: 'Class Feat', level: 2 }],
      conditions: { frightened: 3, sickened: 3, enfeebled: 2 } }
    const tree = () => SkillsSection({ c, entries: [], part: 'defense', save: patch => { c = { ...c, ...patch } } })
    const select = findSelect(tree(), 'Shake It Off save result')
    expect(select).toBeDefined()
    ;(select!.onChange as (event: { target: { value: string } }) => void)({ target: { value: result } })
    expect(c.conditions).toEqual({ frightened: 2, sickened: 3 - reduction, enfeebled: 2 })
    expect(findSelect(SkillsSection({ c: { ...c, raging: false }, entries: [], part: 'defense', save: () => {} }),
      'Shake It Off save result')).toBeUndefined()
  })

it.each([['Critical failure', 0], ['Failure', 0], ['Success', 2], ['Critical success', 3]] as const)(
  'applies Powerful Guts on %s', (result, reduction) => {
    let c: Character = { ...base, level: 5, feats: [{ name: 'Powerful Guts', type: 'Ancestry Feat', level: 5 }],
      conditions: { sickened: 4, frightened: 1 } }
    const tree = () => SkillsSection({ c, entries: [], part: 'defense', save: patch => { c = { ...c, ...patch } } })
    const select = findSelect(tree(), 'Powerful Guts save result')!
    ;(select.onChange as (event: { target: { value: string } }) => void)({ target: { value: result } })
    expect(c.conditions).toEqual({ sickened: 4 - reduction, frightened: 1 })
    expect(findSelect(SkillsSection({ c: { ...c, level: 4 }, entries: [], part: 'defense', save: () => {} }),
      'Powerful Guts save result')).toBeUndefined()
  })

it('omits Eerie Compression speed and shows active Augment Senses', () => {
  const c: Character = { ...base, level: 13, feats: [
    { name: 'Eerie Compression', type: 'Ancestry Feat', level: 9 },
    { name: 'Augment Senses', type: 'Ancestry Feat', level: 13 },
    { name: 'Slip the Grasp', type: 'Ancestry Feat', level: 9 },
  ], activeFeatEffects: ['Augment Senses'] }
  const render = (character: Character) => renderToStaticMarkup(<SensesAndSpeed c={character} entries={[]} save={() => {}} />)
  expect(render(c)).not.toContain('Squeeze')
  expect(renderToStaticMarkup(<SensesAndSpeedSummary c={c} entries={[]} />)).not.toContain('Squeeze')
  expect(render(c)).toContain('You cannot be flanked')
  expect(render({ ...c, activeFeatEffects: [] })).not.toContain('You cannot be flanked')
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="skills" />))
    .toContain('Increase multiple attack penalty after both actions')
})

it('reduces enfeebled and frightened with their respective reactions and updates skill totals', () => {
  let c: Character = { ...base, className: 'Barbarian', level: 10, raging: true,
    abilities: { ...base.abilities, str: 18 }, conditions: { enfeebled: 3, frightened: 2 },
    barbarianAnimal: 'Bear', animalRageForm: true,
    feats: ['Inner Strength', 'Creature Comforts', 'Animal Rage'].map(name => ({ name, type: 'Class Feat', level: 1 })) }
  const tree = (part: 'defense' | 'skills') => SkillsSection({ c, entries: [], part, save: patch => { c = { ...c, ...patch } } })
  expect(renderToStaticMarkup(tree('skills'))).toContain('class="skill-name">Athletics <b>+1')
  ;(findButtons(tree('defense')).get('Inner Strength')!.onClick as () => void)()
  expect(c.conditions?.enfeebled).toBe(2)
  expect(renderToStaticMarkup(tree('skills'))).toContain('class="skill-name">Athletics <b>+2')
  ;(findButtons(tree('defense')).get('Creature Comforts')!.onClick as () => void)()
  expect(c.conditions?.frightened).toBe(1)
  expect(defenseSummary(c, []).fortitude).toBe(defenseSummary({ ...c, conditions: {} }, []).fortitude - 1)
  c = { ...c, animalRageForm: false }
  expect(findButtons(tree('defense')).has('Creature Comforts')).toBe(false)
})

it('keeps condition inputs in Statuses rather than Defense', () => {
  const c: Character = { ...base, level: 10, feats: [{ name: 'Shake It Off', type: 'Class Feat', level: 2 }],
    conditions: { frightened: 3 } }
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[]} part="defense" save={() => {}} />)
  const statuses = renderToStaticMarkup(<StatusesContent c={c} entries={[]} save={() => {}} />)
  for (const name of ['Frightened', 'Sickened', 'Enfeebled', 'Doomed', 'Drained']) {
    expect(defense).not.toContain(`aria-label="${name} condition"`)
    expect(statuses).toContain(`aria-label="${name} status"`)
  }
})

it('assigns and refunds Erudite Lore through shared skill buttons without spending training', () => {
  let c: Character = { ...base, systems: ['sf2e'], className: 'Soldier', subclass: 'Erudite Warrior (Society)',
    lores: [{ name: 'Military Lore', rank: 0 }] }
  const tree = () => SkillsSection({ c, entries: [], save: patch => { c = { ...c, ...patch } } })
  const remaining = skillRankBudget(c, []).trained
  expect(renderToStaticMarkup(SkillsSummary({ c, entries: [] }))).toContain('0/1 Trained')
  expect(findButtons(tree()).get('Military Lore Trained')?.disabled).toBe(false)
  ;(findButtons(tree()).get('Military Lore Trained')!.onClick as () => void)()
  expect(c.subclassSkillChoices?.['Soldier:Erudite Warrior:lore']).toBe('Military Lore')
  expect(renderToStaticMarkup(SkillsSummary({ c, entries: [] }))).toContain('1/1 Trained')
  expect(skillRankBudget(c, []).trained).toBe(remaining)
  ;(findButtons(tree()).get('Military Lore Trained')!.onClick as () => void)()
  expect(c.subclassSkillChoices?.['Soldier:Erudite Warrior:lore']).toBe('')
  expect(ranksAt(c, [])['Military Lore']).toBe(0)
})

it('shows Reptile Rider’s conditional Nature bonus and granted Ride feat', () => {
  const c: Character = { ...base, ancestry: 'Lizardfolk',
    feats: [{ name: 'Reptile Rider', type: 'Ancestry Feat', level: 1 }] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  expect(markup).toContain('+4 to Handle an Animal that is a reptile, dinosaur, or similar (+1 circumstance).')
  expect(builder.automaticFeatGrants(c, [ranger])).toContainEqual(
    expect.objectContaining({ name: 'Ride', source: 'Reptile Rider' }))
})

it('uses shared skill buttons for a restricted divine skill without spending unrestricted training', () => {
  const disciple: ContentEntry = { ...feyBound, name: 'Disciple (Zon-Shelyn)', data: {
    skill: 'Zon-Shelyn Lore', background_skill_options: 'Crafting, Intimidation',
  } }
  let c: Character = { ...base, background: disciple.name, skillPicks: ['Athletics', 'Society', 'Survival', 'Medicine'] }
  const entries = [ranger, disciple]
  const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
  const click = (name: string) => {
    const button = findButtons(tree()).get(`${name} Trained`)!
    expect(button.disabled).toBeFalsy()
    ;(button.onClick as () => void)()
  }
  expect(skillRankBudget(c, entries).trained).toBe(0)
  expect(findButtons(tree()).get('Thievery Trained')?.disabled).toBeTruthy()
  expect(renderToStaticMarkup(SkillsSummary({ c, entries }))).toContain('4/5 Trained')
  click('Intimidation')
  expect(c.backgroundSkillChoices).toEqual({ [disciple.name]: 'Intimidation' })
  expect(ranksAt(c, entries).Intimidation).toBe(1)
  expect(ranksAt(c, entries).Crafting ?? 0).toBe(0)
  expect(skillRankBudget(c, entries).trained).toBe(0)
  expect(renderToStaticMarkup(SkillsSummary({ c, entries }))).toContain('5/5 Trained')
  click('Intimidation')
  click('Crafting')
  expect(ranksAt(c, entries).Crafting).toBe(1)
  expect(ranksAt(c, entries).Intimidation ?? 0).toBe(0)
  expect(c.skillPicks).toEqual(['Athletics', 'Society', 'Survival', 'Medicine'])
})

it('refunds duplicated class training when choosing a divine skill already trained by class', () => {
  const disciple: ContentEntry = { ...feyBound, name: 'Disciple (Example)', data: {
    background_skill_options: 'Nature, Crafting',
  } }
  let c = { ...base, background: disciple.name }
  const entries = [ranger, disciple]
  const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
  const choose = () => {
    const button = findButtons(tree()).get('Nature Trained')!
    expect(button.disabled).toBeFalsy()
    ;(button.onClick as () => void)()
  }
  choose()
  expect(skillRankBudget(c, entries).trained).toBe(5)
  choose()
  expect(skillRankBudget(c, entries).trained).toBe(4)
  expect(ranksAt(c, entries).Nature).toBe(1)
})

it('grants a replacement skill and chosen terrain Lore for Scout', () => {
  const klass: ContentEntry = { ...ranger, data: { ...ranger.data,
    skill_proficiency: 'Trained in Nature, Trained in Survival, Trained in a number of additional skills equal to 4 plus your Intelligence modifier' } }
  const scout: ContentEntry = { ...feyBound, name: 'Scout', data: {
    skill: 'Survival, Lore related to one terrain you scouted in (such as Forest Lore or Cavern Lore).',
  } }
  let c: Character = { ...base, background: 'Scout', skillPicks: [] }
  const entries = [klass, scout]
  const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
  expect(skillRankBudget(c, entries).trained).toBe(5)
  expect(skillRankBudget({ ...c, background: undefined }, entries).trained).toBe(4)
  expect(ranksAt(c, entries).Survival).toBe(1)
  const html = renderToStaticMarkup(tree())
  const commonLore = html.match(/<select aria-label="Common Lore"[\s\S]*?<\/select>/)?.[0] ?? ''
  for (const terrain of builder.FAVORED_TERRAINS) {
    expect(html).toContain(`>${terrain} Lore</option>`)
    expect(commonLore).toContain(`>${terrain} Lore</option>`)
  }
  expect(html).not.toContain('aria-label="Scout terrain Lore"')
  const variants = builder.backgroundVariants([scout])
  expect(variants.map(option => option.value)).toEqual(['Scout (Forest Lore)', 'Scout (Cavern Lore)'])
  const selected = variants.find(option => option.value === 'Scout (Forest Lore)')!
  c = { ...c, background: selected.background.name, backgroundLores: { Scout: [selected.lore!] } }
  expect(c.backgroundLores).toEqual({ Scout: ['Forest Lore'] })
  expect(ranksAt(c, entries)['Forest Lore']).toBe(1)
  expect(skillRankBudget(c, entries).trained).toBe(5)
  const restored = JSON.parse(JSON.stringify(c)) as Character
  expect(ranksAt(restored, entries)['Forest Lore']).toBe(1)
  expect(ranksAt({ ...restored, background: undefined }, entries)['Forest Lore']).toBeUndefined()
  expect(renderToStaticMarkup(tree())).toContain('Forest Lore')
})

it('offers clan trades in the general Lore picker in alphabetical order', () => {
  const html = renderToStaticMarkup(<SkillsSection c={base} entries={[ranger]} save={() => {}} />)
  const picker = html.match(/<select aria-label="Common Lore"[\s\S]*?<\/select>/)?.[0] ?? ''
  for (const lore of [...builder.CLAN_LORES, 'Brewing Lore', 'Distilling Lore', 'Traps Lore', 'Locks Lore',
    'Runes Lore', 'Highhelm Lore', 'Mortuary Lore', 'Metallurgy Lore', 'Water Filtration Lore',
    'Aquaculture Lore', 'Lumber Lore', 'Ranching Lore', 'Qadira Lore']) {
    expect(picker).toContain(`>${lore}</option>`)
  }
  const labels = [...picker.matchAll(/<option[^>]*>([^<]+)<\/option>/g)].map(match => match[1]).slice(1)
  expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b)))
})

it('includes current and other characters deity Lore in shared choices without duplicates or already trained Lore', () => {
  const c: Character = { ...base, deity: 'Sarenrae' }
  const choices = (character: Character) => {
    const markup = renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}}
      deityLores={['Zon-Shelyn Lore', 'sarenrae Lore', 'Abadar Lore']} />)
    const picker = markup.match(/<select aria-label="Common Lore"[\s\S]*?<\/select>/)?.[0] ?? ''
    return [...picker.matchAll(/<option[^>]*>([^<]+)<\/option>/g)].map(match => match[1]).slice(1)
  }
  const options = choices(c)
  expect(options).toContain('Zon-Shelyn Lore')
  expect(options.filter(name => name.toLowerCase() === 'sarenrae lore')).toHaveLength(0)
  expect(options.filter(name => name === 'Abadar Lore')).toHaveLength(1)
  expect(options).toEqual([...options].sort((a, b) => a.localeCompare(b)))
  expect(choices({ ...c, lores: [{ name: 'Zon-Shelyn Lore', rank: 1 }] })).not.toContain('Zon-Shelyn Lore')
})

it('shows chosen terrain Lore without a separate selector and leaves fixed Lore unchanged', () => {
  const nomad = { ...feyBound, name: 'Nomad',
    data: { skill: 'Survival, Lore related to one terrain you traveled in (such as Desert Lore or Swamp Lore).' } }
  const fixed = { ...feyBound, name: 'Surge Investigator', data: { skill: 'Nature, Occultism, Magical Terrain Lore' } }
  const nomadHtml = renderToStaticMarkup(<SkillsSection c={{ ...base, background: nomad.name,
    backgroundTerrainLore: { Nomad: 'Forest' } }} entries={[ranger, nomad]} save={() => {}} />)
  expect(nomadHtml).not.toContain('aria-label="Nomad terrain Lore"')
  expect(nomadHtml).toContain('Forest Lore')
  const fixedHtml = renderToStaticMarkup(<SkillsSection c={{ ...base, background: fixed.name }} entries={[ranger, fixed]} save={() => {}} />)
  expect(fixedHtml).not.toContain('terrain Lore"')
  expect(ranksAt({ ...base, background: fixed.name }, [ranger, fixed])['Magical Terrain Lore']).toBe(1)
})

it('shows conditional stonework Perception total without a toggle or changing ordinary Perception', () => {
  const c: Character = { ...base, feats: [{ name: "Stonemason's Eye", type: 'Ancestry Feat', level: 1 }],
    activeFeatEffects: ["Stonemason's Eye"] }
  const plain = { ...c, feats: [], activeFeatEffects: [] }
  const total = defenseSummary(plain, [ranger]).perception
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="senses" />)
  expect(html).not.toContain('Stonework Perception active')
  expect(html).toContain(`${builder.signed(total + 2)} to notice unusual stonework and stonework traps`)
  expect(defenseSummary(c, [ranger]).perception).toBe(total)
  expect(initiativeBonus(c, [ranger])).toBe(initiativeBonus(plain, [ranger]))
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, feats: [{ ...c.feats[0], level: 2 }] }}
    entries={[ranger]} save={() => {}} part="senses" />)).not.toContain('to notice unusual stonework')
  const stacked = { ...c, feats: [...c.feats, { name: 'Superior Sight', type: 'Ancestry Feat', level: 1 }] }
  const stackedHtml = renderToStaticMarkup(<SkillsSection c={stacked} entries={[ranger]} save={() => {}} part="senses" />)
  expect(stackedHtml).toContain(`${builder.signed(total + 2)} to notice unusual stonework and stonework traps`)
})

it.each([false, true])('shows Eye for Treasure as a conditional Crafting total despite saved active state %s', active => {
  const c: Character = { ...base, abilities: { ...base.abilities, int: 14 },
    feats: [{ name: 'Eye for Treasure', type: 'Ancestry Feat', level: 1 }],
    activeFeatEffects: active ? ['Eye for Treasure'] : [] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  expect(withoutRankNotes(markup)).toContain('Crafting <b>+5<button')
  expect(markup).toContain('aria-label="Eye for Treasure note"')
  expect(markup).toContain('+6 to Recall Knowledge using Crafting (+1 circumstance; circumstance bonuses do not stack).')
  expect(markup).not.toContain('<small>Circumstance</small>+1')
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="offense" />))
    .not.toContain('Crafting Recall Knowledge active')
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, feats: [{ ...c.feats[0], level: 2 }] }}
    entries={[ranger]} save={() => {}} />)).not.toContain('aria-label="Eye for Treasure note"')
})

it('shows Divine Certitude only on Religion and the selected deity’s divine skills', () => {
  const deity: ContentEntry = { ...ranger, id: 'deity', kind: 'deity', name: 'Example',
    data: { skill: 'Crafting, Nature' } }
  const c: Character = { ...base, className: 'Cleric', level: 12, deity: deity.name,
    feats: [{ name: 'Divine Certitude', type: 'Class Feat', level: 12, slot: 'class:12:0' }] }
  const render = (character: Character, entries = [deity]) =>
    renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} />)
  const row = (html: string, skill: string) => html.split('<div class="skill-row').find(part => part.includes(`class="skill-name">${skill} `)) ?? ''
  const html = render(c)
  for (const skill of ['Religion', 'Crafting', 'Nature']) {
    expect(row(html, skill)).toContain('On a Recall Knowledge check, a failure becomes a success.')
  }
  expect(row(html, 'Arcana')).not.toContain('Divine Certitude note')
  expect(row(render({ ...c, deity: undefined }), 'Religion')).toContain('Divine Certitude note')
  expect(row(render({ ...c, deity: undefined }), 'Crafting')).not.toContain('Divine Certitude note')
  expect(render({ ...c, level: 11 })).not.toContain('Divine Certitude note')
  expect(render({ ...c, feats: [] })).not.toContain('Divine Certitude note')
})

it('shows Divine Insight only on the selected deity Lore without showing it in statuses', () => {
  const deity: ContentEntry = { ...ranger, id: 'deity', kind: 'deity', name: 'Example', data: { skill: 'Nature' } }
  const c: Character = { ...base, className: 'Cleric', deity: deity.name,
    lores: [{ name: 'Example Lore', rank: 1 }, { name: 'Other Lore', rank: 1 }],
    hourlyFeatUses: { Other: true },
    feats: [{ name: 'Divine Insight', type: 'Class Feat', level: 1, slot: 'class:1:0' }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[deity]} save={() => {}} />)
  const row = (html: string, skill: string) => html.split('<div class="skill-row').find(part => part.includes(`class="skill-name">${skill} `)) ?? ''
  const html = render(c)
  expect(html).not.toContain('aria-label="Divine Insight used"')
  expect(row(html, 'Example Lore')).toContain('Divine Insight note')
  for (const skill of ['Religion', 'Nature', 'Other Lore', 'Arcana']) expect(row(html, skill)).not.toContain('Divine Insight note')
  expect(html).toContain('not Recall Knowledge')
  expect(render({ ...c, deity: undefined })).not.toContain('Divine Insight note')
  expect(render({ ...c, feats: [] })).not.toContain('Divine Insight note')
  expect(render({ ...c, level: 0 })).not.toContain('Divine Insight note')

  const used = { ...c, hourlyFeatUses: { Other: true, 'Divine Insight': true } }
  const save = vi.fn()
  expect(renderToStaticMarkup(StatusesContent({ c: used, entries: [deity], save }))).not.toContain('Divine Insight')
  expect(activeStatusNames({ ...{ c: used, entries: [deity], save } }).join(', ')).not.toContain('Divine Insight')
})

it('shows Poison Weapon state without counts in the Statuses header', () => {
  const c: Character = { ...base, level: 20, simplePoisonsSpent: 1, poisonWeaponActive: true,
    feats: [{ name: 'Poison Weapon', type: 'Class Feat', level: 1 }] }
  const html = activeStatusNames({ ...{ c, entries: [], save: () => {} } }).join(', ')
  expect(html).not.toContain('aria-label="Poison Weapon active (status summary)"')
  expect(html).toContain('Poison Weapon')
  expect(html).not.toContain('19/20')
  expect(html).not.toContain('(active)')
})

it('shows Hellknight Preferment at the Intimidation total instead of a separate circumstance column', () => {
  const plate: ContentEntry = { ...ranger, id: 'hellknight', kind: 'armor', name: 'Hellknight Plate',
    data: { armor_category: 'Heavy', armor_group: 'Plate' } }
  const c: Character = { ...base, level: 7, feats: [{ name: 'Hellknight Preferment', type: 'Archetype Feat', level: 6 }],
    armors: [{ id: 'armor', name: plate.name, worn: true, potency: 0, resilient: 0, runes: [] }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger, plate]} save={() => {}} />)
  const markup = render(c)
  expect(withoutRankNotes(markup)).toContain('Intimidation <b>+12<button')
  expect(markup).toContain('aria-label="Hellknight Preferment note"')
  expect(markup).toContain('+1 circumstance bonus to Intimidation while wearing Hellknight armor.')
  expect(markup).not.toContain('<small>Circumstance</small>+1')
  const notWorn = render({ ...c, armors: [] })
  expect(withoutRankNotes(notWorn)).toContain('Intimidation <b>+11')
  expect(notWorn).not.toContain('aria-label="Hellknight Preferment note"')
})

it('adds Holo-Roger circumstance bonus to Intimidation while active', () => {
  const c: Character = { ...base, systems: ['sf2e'], level: 7, skillPicks: ['Intimidation'],
    feats: [{ name: 'Space Pirate Dedication', type: 'Class Feat', level: 2 }] }
  const render = (character: Character) => renderToStaticMarkup(
    <SkillsSection c={character} entries={[]} save={() => {}} part="skills" />)
  const total = (markup: string) => {
    const row = markup.split('class="skill-name">Intimidation')[1]
    return Number(/aria-label="Intimidation ([+-]?\d+): show breakdown"/.exec(row)?.[1])
  }
  const inactive = render(c)
  const active = render({ ...c, holoRogerActive: true })
  expect(total(active)).toBe(total(inactive) + 1)
  expect(active).not.toContain('Holo-Roger')
  expect(active).not.toContain('circumstance bonuses do not stack')
  expect(inactive).not.toContain('Holo-Roger')
})

it('summarizes used/total skill allocations, including exchanged tokens and temporary Skill Download', () => {
  const klass = { ...ranger, data: { ...ranger.data,
    skill_proficiency: 'Trained in Nature, Trained in a number of additional skills equal to 5 plus your Intelligence modifier' } }
  let c: Character = { ...base, level: 5, skillPicks: ['Athletics', 'Acrobatics', 'Crafting'], skillIncreases: { 3: 'Athletics' } }
  const render = () => renderToStaticMarkup(<SkillsSummary c={c} entries={[klass]} />)
  expect(render()).toContain('3/5 Trained, 1/2 Expert, 0/0 Master, 0/0 Legendary')
  const previous = getSettings().skillTokenConversion
  try {
    updateSettings({ skillTokenConversion: true })
    c = { ...c, skillTokenUpgrades: builder.skillTokenPurchase(c, [klass], 'Acrobatics', 2, true) }
    expect(c.skillTokenUpgrades).toHaveLength(1)
    expect(render()).toContain('5/5 Trained, 1/2 Expert')
    updateSettings({ skillTokenConversion: false })
    expect(render()).toContain('3/5 Trained, 1/2 Expert')
  } finally { updateSettings({ skillTokenConversion: previous }) }
  c = { ...c, skillTokenUpgrades: undefined, feats: [{ name: 'Skill Download', type: 'Ancestry Feat', level: 1 }] }
  expect(render()).toContain('3/6 Trained')
  c = { ...c, feats: [{ ...c.feats[0], choice: 'Deception' }] }
  expect(render()).toContain('4/6 Trained')
})

it('shows Blast Resistance save upgrades alongside fire and sonic resistance only after acquisition', () => {
  const c: Character = { ...base, level: 5, feats: [{ name: 'Blast Resistance', type: 'Ancestry Feat', level: 5 }] }
  const note = 'Against an effect that causes dazzled or deafened, a successful saving throw becomes a critical success.'
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />)
  expect(html.match(/aria-label="Blast Resistance note"/g)).toHaveLength(3)
  expect(html).toContain(note)
  expect(builder.resistances(c, [ranger])).toEqual([
    { damage: 'Fire', value: 3, source: 'Blast Resistance' },
    { damage: 'Sonic', value: 3, source: 'Blast Resistance' },
  ])
  for (const inactive of [{ ...c, level: 4 }, { ...c, feats: [] }]) {
    expect(builder.resistances(inactive, [ranger])).toEqual([])
    expect(renderToStaticMarkup(<SkillsSection c={inactive} entries={[ranger]} save={() => {}} part="defense" />))
      .not.toContain(note)
  }
})

it.each([undefined, 'Darkvision'])('always shows Senses, including when ancestry vision is %s', vision => {
  const ancestry: ContentEntry = { ...ranger, id: 'ancestry', kind: 'ancestry', name: 'Test ancestry', data: vision ? { vision } : {} }
  const html = renderToStaticMarkup(<SensesAndSpeed c={{ ...base, ancestry: ancestry.name }} entries={[ancestry]}
    save={() => {}} />)
  expect(html).toContain(vision ? 'Senses: <span>Darkvision<button' : 'Senses: No special senses')
  if (vision) {
    expect(html).toContain('aria-label="Test ancestry note"')
    expect(html).not.toContain('No special senses')
  }
})

it('shows situational ancestry effects only while their feats are active without changing ordinary defenses', () => {
  const feats = [
    { name: 'Scar-Thick Skin', type: 'Ancestry Feat', level: 5 },
    { name: 'Athletic Might', type: 'Ancestry Feat', level: 5 },
    { name: 'Haughty Obstinacy', type: 'Ancestry Feat', level: 1 },
    { name: 'Sense Allies', type: 'Ancestry Feat', level: 5 },
    { name: 'Stubborn Persistence', type: 'Ancestry Feat', level: 13 },
  ]
  const c: Character = { ...base, level: 13, feats }
  const before = JSON.stringify(c)
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />)
  const skills = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  const senses = renderToStaticMarkup(<SensesAndSpeed c={c} entries={[ranger]} save={() => {}} />)
  expect(defense).not.toContain('Scar-Thick Skin note')
  expect(defense).toContain('DC 17 flat check')
  expect(defense).toContain('mental effects that directly control your actions')
  expect(skills).toContain('check to Climb or Swim, a success becomes a critical success')
  expect(skills).toContain('failure to Coerce you becomes a critical failure')
  expect(senses).toContain('DC 5 flat check to target a hidden willing ally within 60 feet')
  expect(defenseSummary(c, [ranger])).toEqual(defenseSummary({ ...c, feats: [] }, [ranger]))
  expect(JSON.stringify(c)).toBe(before)
  const disabled = { ...c, level: 4 }
  expect(renderToStaticMarkup(<SkillsSection c={disabled} entries={[ranger]} save={() => {}} part="defense" />))
    .not.toContain('Scar-Thick Skin note')
  expect(renderToStaticMarkup(<SkillsSection c={disabled} entries={[ranger]} save={() => {}} />))
    .not.toContain('Athletic Might note')
  expect(renderToStaticMarkup(<SensesAndSpeed c={disabled} entries={[ranger]} save={() => {}} />))
    .not.toContain('Sense Allies note')
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, feats: [] }} entries={[ranger]} save={() => {}} part="defense" />))
    .not.toContain('Stubborn Persistence note')
})

it("shows Cavalier's Banner's conditional Will save and DC without changing ordinary defenses", () => {
  const c: Character = { ...base, level: 4, feats: [{ name: "Cavalier's Banner", type: 'Archetype Feat', level: 4 }] }
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />)
  expect(html).toContain("Cavalier&#x27;s Banner note")
  expect(html).toContain('DC 17 against fear while within 30 feet')
  expect(html).toContain('applies to allies too')
  expect(defenseSummary(c, [ranger])).toEqual(defenseSummary({ ...c, feats: [] }, [ranger]))
  const future = renderToStaticMarkup(<SkillsSection c={{ ...c, level: 3 }} entries={[ranger]} save={() => {}} part="defense" />)
  expect(future).not.toContain("Cavalier&#x27;s Banner note")
  const standard = { ...c, level: 10, feats: [...c.feats, { name: 'Stalwart Standard', type: 'Archetype Feat', level: 10 }] }
  const banner = renderToStaticMarkup(<SkillsSection c={standard} entries={[ranger]} save={() => {}} part="defense" />)
  expect(banner).toContain('Allies benefiting from the banner gain +1 circumstance to Fortitude and Reflex DCs')
  expect(banner).toContain('within the last round')
  expect(defenseSummary(standard, [ranger])).toEqual(defenseSummary({ ...standard, feats: c.feats }, [ranger]))
})

it('shows Bloodsense conditions without increasing ordinary Perception', () => {
  const c: Character = { ...base, level: 2, className: 'Barbarian',
    feats: [{ name: 'Bloodsense', type: 'Class Feat', level: 2 }] }
  const render = (character: Character) => renderToStaticMarkup(
    <SkillsSection c={character} entries={[]} save={() => {}} part="senses" />)
  const html = render(c)
  expect(html).toContain('below half their maximum HP while actively Searching')
  expect(html).toContain('within 15 feet, use a +2 circumstance bonus')
  expect(defenseSummary(c, [])).toEqual(defenseSummary({ ...c, feats: [] }, []))
  expect(render({ ...c, level: 1 })).not.toContain('below half their maximum HP while actively Searching')
})

it('shows conditional Gnome defenses without changing ordinary modifiers', () => {
  const feats = ['Fey Fellowship', 'Illusion Sense', 'Grim Insight'].map(name =>
    ({ name, type: 'Ancestry Feat', level: 1 }))
  const c: Character = { ...base, level: 1, feats }
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />)
  expect(html).toContain('against fey (+2 circumstance)')
  expect(html).toContain('against illusions (+1 circumstance)')
  expect(html).toContain('a success becomes a critical success and the source is off-guard')
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="senses" />))
    .toContain('GM rolls a secret check to disbelieve')
  expect(defenseSummary(c, [ranger])).toEqual(defenseSummary({ ...c, feats: [] }, [ranger]))
})

it('shows Animal Elocutionist as a conditional Diplomacy bonus', () => {
  const c: Character = { ...base, feats: [{ name: 'Animal Elocutionist', type: 'Ancestry Feat', level: 1 }] }
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  expect(html).toContain('to Make an Impression on animals (+1 circumstance)')
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, level: 0 }} entries={[ranger]} save={() => {}} />))
    .not.toContain('to Make an Impression on animals')
})

it('shows Bouncy Goblin’s Tumble Through bonus only when active', () => {
  const c: Character = { ...base, feats: [{ name: 'Bouncy Goblin', type: 'Ancestry Feat', level: 1 }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} />)
  expect(render(c)).toContain('to Tumble Through a foe')
  expect(render(c)).toContain('(+2 circumstance)')
  expect(render({ ...c, level: 0 })).not.toContain('to Tumble Through a foe')
})

it('applies Briny Beverage wavesense only while its effect is active', () => {
  const c: Character = { ...base, feats: [{ name: 'Briny Beverage', type: 'Ancestry Feat', level: 1 }] }
  const render = (character: Character) => renderToStaticMarkup(<SensesAndSpeed c={character} entries={[ranger]} save={() => {}} />)
  expect(render(c)).toContain('Briny Beverage active')
  expect(render(c)).not.toContain('Wavesense (Imprecise) 20')
  expect(render({ ...c, activeFeatEffects: ['Briny Beverage'] })).toContain('Wavesense (Imprecise) 20')
  expect(render({ ...c, level: 0, activeFeatEffects: ['Briny Beverage'] })).not.toContain('Wavesense (Imprecise) 20')
})

it('applies mounted Reflex penalties and Born In The Saddle only while mounted', () => {
  const c: Character = { ...base, level: 4, companions: [{ id: 'mount', type: 'Horse', name: '' }],
    mountedCompanionId: 'mount', feats: [{ name: 'Born In The Saddle', type: 'Archetype Feat', level: 4 }] }
  const unmounted = { ...c, mountedCompanionId: undefined }
  const noFeat = { ...c, feats: [] }
  const baseReflex = defenseSummary(unmounted, [ranger]).reflex
  expect(defenseSummary(noFeat, [ranger]).reflex).toBe(baseReflex - 2)
  expect(defenseSummary(c, [ranger]).reflex).toBe(baseReflex - 1)
  expect(defenseSummary({ ...c, mountedCompanionId: 'missing' }, [ranger]).reflex).toBe(baseReflex)
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />))
    .toContain('Mounted: Born In The Saddle (circumstance)')
})

it('shows Druid terrain and shield benefits only when applicable', () => {
  const c: Character = { ...base, level: 12, feats: [
    { name: 'Shore Step', type: 'Class Feat', level: 1 },
    { name: 'Steadying Stone', type: 'Class Feat', level: 1 },
    { name: 'Forest Passage', type: 'Class Feat', level: 4 },
    { name: 'Necromantic Deflection', type: 'Class Feat', level: 12 },
  ], shield: { id: 's', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, raised: true } }
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />)
  expect(defense).toContain('against spells or effects that would knock you prone')
  expect(defense).toContain('against necromancy spells while your shield is raised (+2 circumstance)')
  expect(defenseSummary(c, [ranger])).toEqual(defenseSummary({ ...c, feats: [] }, [ranger]))
  const skills = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  expect(skills).toContain('Balance on a slippery or wet surface becomes a critical success')
  expect(skills).toContain('Balance on uneven earth or rock becomes a critical success')
  const speed = renderToStaticMarkup(<SensesAndSpeed c={c} entries={[ranger]} save={() => {}} />)
  expect(speed).toContain('Ignore difficult terrain caused by shallow water')
  expect(speed).toContain('Ignore difficult terrain caused by plants and fungi')
  const unraised = renderToStaticMarkup(<SkillsSection c={{ ...c, shield: { ...c.shield!, raised: false } }}
    entries={[ranger]} save={() => {}} part="defense" />)
  expect(unraised).not.toContain('Necromantic Deflection note')
})

it('saves Rage state through the shared toggle and isolates summary clicks', () => {
  let c: Character = { ...base, className: 'Barbarian' }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const entries: ContentEntry[] = [{ id: 'rage', systems: ['pf2e'], kind: 'classFeature', source: 'official',
    name: 'Rage', level: 1, traits: [], description: 'Gain Rage benefits.', data: {}, effects: [], updatedAt: 0 }]
  for (const checked of [true, false]) {
    const toggle = RageToggle({ c, entries, save })!
    const input = Children.toArray(toggle.props.children).find(child => isValidElement(child) && child.type === 'input')
    if (!isValidElement<{ onChange: (event: { target: { checked: boolean } }) => void }>(input)) throw new Error('Missing Rage input')
    input.props.onChange({ target: { checked } })
    expect(c.raging).toBe(checked)
    const markup = renderToStaticMarkup(<RageToggle c={c} entries={entries} save={save} summary />)
    expect(markup.includes('checked=""')).toBe(checked)
    expect(markup).toContain('aria-haspopup="dialog">Rage</button>')
  }
  const stopPropagation = vi.fn()
  RageToggle({ c, save, summary: true })!.props.onClick({ stopPropagation })
  expect(stopPropagation).toHaveBeenCalledOnce()
})

it.each<{ level: number; current: number; target: number; rank: string; increases: Record<string, string>; payment: string[] }>([
  { level: 3, current: 1, target: 2, rank: 'Expert', increases: { 3: 'Nature' }, payment: ['trained:0', 'trained:1'] },
  { level: 7, current: 2, target: 3, rank: 'Master', increases: { 7: 'Nature' }, payment: ['3', '5'] },
  { level: 15, current: 3, target: 4, rank: 'Legendary',
    increases: { 3: 'Nature', 5: 'Acrobatics', 11: 'Nature', 13: 'Acrobatics', 15: 'Nature' }, payment: ['7', '9'] },
])('automatically combines tokens when clicking $rank without a separate conversion form', ({ level, current, target, rank, increases, payment }) => {
  let c: Character = { ...base, level, rankOverrides: { Athletics: current }, skillPicks: ['Athletics', 'Acrobatics'],
    skillIncreases: increases }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  const button = findButtons(tree()).get(`Athletics ${rank}`)!
  expect(button.disabled).toBeFalsy()
  ;(button.onClick as () => void)()
  expect(ranksAt(c, [ranger]).Athletics).toBe(target)
  expect(c.skillTokenUpgrades?.at(-1)?.payment).toEqual(payment)
  expect(c.skillIncreases).toEqual(increases)
  expect(c.skillPicks).toEqual(['Athletics', 'Acrobatics'])
  const html = renderToStaticMarkup(tree())
  expect(html).not.toContain('Skill token rules')
  expect(html).not.toContain('Two unused Trained choices')
  expect(html).not.toContain('Converted skill upgrades')
  expect(html).not.toContain('Convert and upgrade')
  expect(html).not.toContain('Skill token upgrade"')
})

it('combines leftover Expert and Master tokens into Legendary after an expert feat grant', () => {
  const previous = getSettings().skillTokenConversion
  updateSettings({ skillTokenConversion: true })
  onTestFinished(() => updateSettings({ skillTokenConversion: previous }))
  let c: Character = { ...base, level: 15, skillPicks: ['Occultism', 'Athletics', 'Acrobatics'],
    feats: [{ name: 'Blackwatch Initiate', type: 'Class Feat', level: 8, takenLevel: 8 }],
    skillIncreases: { 9: 'Athletics', 11: 'Acrobatics', 13: 'Occultism', 15: 'Athletics' } }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  expect(ranksAt(c, [ranger]).Occultism).toBe(3)
  expect(skillRankBudget(c, [ranger])).toMatchObject({ expert: 2, master: 1, legendary: 0 })
  const button = findButtons(tree()).get('Occultism Legendary')!
  expect(button.disabled).toBeFalsy()
  ;(button.onClick as () => void)()
  expect(ranksAt(c, [ranger]).Occultism).toBe(4)
  expect(c.skillTokenUpgrades?.at(-1)?.payment).toEqual(['7', '3', '5'])
  expect(builder.skillTokenState(c, [ranger]).inactive).toEqual([])
  expect(ranksAt({ ...c, level: 14 }, [ranger]).Occultism).toBe(3)
})

it('combines unused Skill Mastery tokens into Legendary without spending paired choices twice', () => {
  const previous = getSettings().skillTokenConversion
  updateSettings({ skillTokenConversion: true })
  onTestFinished(() => updateSettings({ skillTokenConversion: previous }))
  let c: Character = { ...base, level: 20, rankOverrides: { Nature: 3, Society: 4 }, skillPicks: ['Nature'],
    feats: [0, 1, 2].map(index => ({ name: 'Skill Mastery (Rogue)', type: 'Archetype Feat', level: 8, slot: `archetype:8:${index}` })),
    skillIncreases: { 3: 'Society', 5: 'Society', 7: 'Society', 9: 'Society', 11: 'Society', 13: 'Society',
      15: 'Society', 17: 'Society', 19: 'Society',
      'skill-mastery:expert:rogue:archetype:8:0': 'Nature' } }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  const button = findButtons(tree()).get('Nature Legendary')!
  expect(button.disabled).toBeFalsy()
  ;(button.onClick as () => void)()
  expect(ranksAt(c, [ranger]).Nature).toBe(4)
  expect(c.skillTokenUpgrades?.at(-1)?.payment).toEqual([
    'skill-mastery:master:rogue:archetype:8:1', 'skill-mastery:master:rogue:archetype:8:2',
  ])
  expect(builder.skillTokenState(c, [ranger]).inactive).toEqual([])
})

it('converts training recursively at 2:1, persists purchases and refunds them without removing original ranks', () => {
  const klass = { ...ranger, data: { ...ranger.data,
    skill_proficiency: 'Trained in Nature, Trained in a number of additional skills equal to 20 plus your Intelligence modifier' } }
  const entries = [klass]
  let c: Character = { ...base, level: 15, skillPicks: ['Athletics', 'Acrobatics', 'Stealth', 'Deception'],
    skillIncreases: { 3: 'Nature', 5: 'Acrobatics', 7: 'Nature', 9: 'Acrobatics', 11: 'Stealth', 13: 'Deception', 15: 'Nature' } }
  const before = JSON.stringify(c)
  const available = skillRankBudget(c, entries).trained
  for (const [rank, spent] of [[2, 2], [3, 6], [4, 14]]) {
    const purchases = builder.skillTokenPurchase(c, entries, 'Athletics', rank, true)
    expect(purchases).toBeDefined()
    c = JSON.parse(JSON.stringify({ ...c, skillTokenUpgrades: purchases }))
    expect(ranksAt(c, entries).Athletics).toBe(rank)
    expect(skillRankBudget(c, entries).trained).toBe(available - spent)
  }
  expect(c.skillIncreases).toEqual(JSON.parse(before).skillIncreases)
  expect(ranksAt(c, entries, 15).Athletics).toBe(1)
  const previous = getSettings().skillTokenConversion
  try {
    updateSettings({ skillTokenConversion: false })
    expect(ranksAt(c, entries).Athletics).toBe(1)
    expect(skillRankBudget(c, entries).trained).toBe(available)
    updateSettings({ skillTokenConversion: true })
    expect(ranksAt(c, entries).Athletics).toBe(4)
  } finally { updateSettings({ skillTokenConversion: previous }) }
  const confirm = vi.fn(() => false)
  vi.stubGlobal('window', { confirm })
  try {
    const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
    const refund = () => (findButtons(tree()).get('Athletics Trained')!.onClick as () => void)()
    refund()
    expect(ranksAt(c, entries).Athletics).toBe(4)
    confirm.mockReturnValue(true)
    refund()
    expect(c.skillTokenUpgrades).toEqual([])
    expect(ranksAt(c, entries).Athletics).toBe(1)
    expect(skillRankBudget(c, entries).trained).toBe(available)
    expect(c.skillPicks).toEqual(JSON.parse(before).skillPicks)
  } finally { vi.unstubAllGlobals() }
})

it('accounts for multiple conversions at the same and different levels', () => {
  const previous = getSettings().skillTokenConversion
  updateSettings({ skillTokenConversion: true })
  onTestFinished(() => updateSettings({ skillTokenConversion: previous }))
  const klass = { ...ranger, data: { ...ranger.data,
    skill_proficiency: 'Trained in Nature, Trained in a number of additional skills equal to 20 plus your Intelligence modifier' } }
  const entries = [klass]
  let c: Character = { ...base, level: 3, skillPicks: ['Athletics', 'Acrobatics'] }
  c = { ...c, skillTokenUpgrades: builder.skillTokenPurchase(c, entries, 'Athletics', 2, true) }
  c = { ...c, skillTokenUpgrades: builder.skillTokenPurchase(c, entries, 'Acrobatics', 2, true) }
  c = { ...c, level: 7 }
  c = { ...c, skillTokenUpgrades: builder.skillTokenPurchase(c, entries, 'Athletics', 3, true) }
  const state = builder.skillTokenState(c, entries)
  expect(state.active).toHaveLength(3)
  expect(state.inactive).toEqual([])
  expect(state.ranks).toMatchObject({ Athletics: 3, Acrobatics: 2 })
  expect(skillRankBudget(c, entries).trained).toBe(14)
  expect(builder.skillTokenState({ ...c, level: 3 }, entries).inactive).toHaveLength(1)
  const refunded = { ...c, skillTokenUpgrades: c.skillTokenUpgrades?.filter(purchase => purchase.skill !== 'Acrobatics') }
  expect(skillRankBudget(refunded, entries).trained).toBe(16)
})

it.each([false, true])('spends a Physical Training replacement token from Skills (conversion: %s)', enabled => {
  const previous = getSettings().skillTokenConversion
  updateSettings({ skillTokenConversion: enabled })
  onTestFinished(() => updateSettings({ skillTokenConversion: previous }))
  let c: Character = { ...base, level: 8, skillPicks: ['Athletics', 'Acrobatics', 'Stealth'],
    rankOverrides: { Acrobatics: 2 },
    skillIncreases: { 3: 'Stealth', 5: 'Athletics', 7: 'Athletics' },
    feats: [{ name: 'Physical Training', type: 'Archetype Feat', level: 8, slot: 'class:8:0' }] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  const button = findButtons(tree()).get('Stealth Master')!
  expect(button.disabled).toBeFalsy()
  ;(button.onClick as () => void)()
  expect(c.skillIncreases?.['physical-training:8:Athletics']).toBe('Stealth')
  expect(ranksAt(c, [ranger]).Stealth).toBe(3)
})

it('spends a Physical Training token on a skill that became expert after the feat', () => {
  const previous = getSettings().skillTokenConversion
  updateSettings({ skillTokenConversion: false })
  onTestFinished(() => updateSettings({ skillTokenConversion: previous }))
  let c: Character = { ...base, level: 10, skillPicks: ['Athletics', 'Acrobatics', 'Stealth', 'Diplomacy'],
    rankOverrides: { Acrobatics: 2 },
    skillIncreases: { 3: 'Athletics', 5: 'Diplomacy', 7: 'Athletics', 9: 'Stealth' },
    feats: [{ name: 'Physical Training', type: 'Archetype Feat', level: 8, slot: 'class:8:0' }] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  const button = findButtons(tree()).get('Stealth Master')!
  expect(button.disabled).toBeFalsy()
  ;(button.onClick as () => void)()
  expect(ranksAt(c, [ranger]).Stealth).toBe(3)
})

it('returns usable change when a Legendary token buys Expert and preserves independent refunds', () => {
  const previous = getSettings().skillTokenConversion
  updateSettings({ skillTokenConversion: true })
  let c: Character = { ...base, level: 15, skillPicks: ['Athletics', 'Acrobatics', 'Stealth', 'Medicine'],
    rankOverrides: { Athletics: 1, Acrobatics: 1, Stealth: 2 },
    skillIncreases: { 3: 'Nature', 5: 'Nature', 7: 'Nature', 9: 'Nature', 11: 'Nature', 13: 'Nature' } }
  const confirm = vi.fn(() => true)
  vi.stubGlobal('window', { confirm })
  try {
    const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
    const click = (name: string) => {
      const button = findButtons(tree()).get(name)!
      expect(button.disabled).toBeFalsy()
      ;(button.onClick as () => void)()
    }
    expect(skillRankBudget(c, [ranger])).toMatchObject({ trained: 0, expert: 0, master: 0, legendary: 1 })
    click('Athletics Expert')
    expect(c.skillTokenUpgrades?.[0].payment).toEqual(['15~0~0'])
    expect(skillRankBudget(c, [ranger])).toMatchObject({ expert: 1, master: 1, legendary: 0 })
    expect(builder.skillRankAllocations(c, [ranger])).toEqual(expect.arrayContaining([
      { rank: 'Expert', used: 3, total: 4 }, { rank: 'Master', used: 4, total: 5 },
      { rank: 'Legendary', used: 0, total: 0 },
    ]))
    click('Acrobatics Expert')
    click('Stealth Master')
    expect(skillRankBudget(c, [ranger])).toMatchObject({ expert: 0, master: 0, legendary: 0 })
    expect(ranksAt(c, [ranger])).toMatchObject({ Athletics: 2, Acrobatics: 2, Stealth: 3 })
    click('Athletics Expert')
    expect(ranksAt(c, [ranger])).toMatchObject({ Athletics: 1, Acrobatics: 2, Stealth: 3 })
    expect(skillRankBudget(c, [ranger]).expert).toBe(1)
    expect(builder.skillTokenState(c, [ranger]).inactive).toEqual([])
  } finally {
    vi.unstubAllGlobals()
    updateSettings({ skillTokenConversion: previous })
  }
})

it.each<{ level: number; increases: Record<string, string>; payment: string[]; change: { trained: number; expert: number; master: number; legendary: number } }>([
  { level: 7, increases: { 3: 'Nature', 5: 'Nature' }, payment: ['7~0~0'], change: { trained: 1, expert: 1, master: 0, legendary: 0 } },
  { level: 15, increases: { 3: 'Nature', 5: 'Nature', 7: 'Nature', 9: 'Nature', 11: 'Nature', 13: 'Nature' },
    payment: ['15~0~0~0'], change: { trained: 1, expert: 1, master: 1, legendary: 0 } },
])('splits a higher token to train an untrained skill at level $level', ({ level, increases, payment, change }) => {
  const previous = getSettings().skillTokenConversion
  updateSettings({ skillTokenConversion: true })
  const confirm = vi.fn(() => true)
  vi.stubGlobal('window', { confirm })
  try {
    let c: Character = { ...base, level, skillPicks: ['Athletics', 'Acrobatics', 'Stealth', 'Medicine'], skillIncreases: increases }
    const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
    const click = (name: string) => {
      const button = findButtons(tree()).get(name)!
      expect(button.disabled).toBeFalsy()
      ;(button.onClick as () => void)()
    }
    click('Arcana Trained')
    expect(c.skillTokenUpgrades?.[0]).toMatchObject({ skill: 'Arcana', rank: 1, level, payment })
    expect(ranksAt(c, [ranger]).Arcana).toBe(1)
    expect(ranksAt(c, [ranger], level).Arcana ?? 0).toBe(0)
    expect(skillRankBudget(c, [ranger])).toMatchObject(change)
    click('Religion Trained')
    expect(ranksAt(c, [ranger]).Religion).toBe(1)
    expect(skillRankBudget(c, [ranger]).trained).toBe(0)
    click('Arcana Trained')
    expect(confirm).toHaveBeenCalledOnce()
    expect(ranksAt(c, [ranger]).Arcana ?? 0).toBe(0)
    expect(ranksAt(c, [ranger]).Religion).toBe(1)
    expect(skillRankBudget(c, [ranger]).trained).toBe(1)
    expect(builder.skillTokenState(c, [ranger]).inactive).toEqual([])
    updateSettings({ skillTokenConversion: false })
    expect(ranksAt(c, [ranger]).Religion ?? 0).toBe(0)
    expect(findButtons(tree()).get('Arcana Trained')?.disabled).toBe(true)
    updateSettings({ skillTokenConversion: true })
    expect(ranksAt(c, [ranger]).Religion).toBe(1)
  } finally {
    vi.unstubAllGlobals()
    updateSettings({ skillTokenConversion: previous })
  }
})

it('keeps split trained tokens restricted to their source skills', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic', level: 15,
    skillIncreases: { 3: 'Computers', 5: 'Computers', 7: 'Computers', 9: 'Computers', 11: 'Computers',
      13: 'Computers', 15: 'Medicine', 'mechanic-ingenuity:3': 'Computers', 'mechanic-ingenuity:7': 'Computers' } }
  const purchase = builder.skillTokenPurchase(c, [mechanic], 'Crafting', 1)
  expect(purchase?.[0].payment).toEqual(['mechanic-ingenuity:15~0~0~0'])
  expect(builder.skillTokenPurchase(c, [mechanic], 'Athletics', 1)).toBeUndefined()
  expect(builder.skillTokenPurchase(c, [mechanic], 'Crafting', 1, false, undefined, () => false)).toBeUndefined()
  const next = { ...c, skillTokenUpgrades: purchase }
  expect(ranksAt(next, [mechanic]).Crafting).toBe(1)
  expect(builder.skillTokenPurchase(next, [mechanic], 'Athletics', 1)).toBeUndefined()
})

it('keeps split Mechanic token change restricted to Computers and Crafting', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic', level: 15,
    rankOverrides: { Computers: 1, Crafting: 1, Athletics: 1 },
    skillIncreases: { 3: 'Athletics', 5: 'Athletics', 7: 'Athletics', 9: 'Athletics', 11: 'Athletics', 13: 'Athletics', 15: 'Athletics',
      'mechanic-ingenuity:3': 'Crafting', 'mechanic-ingenuity:7': 'Crafting' } }
  const purchases = builder.skillTokenPurchase(c, [mechanic], 'Computers', 2)!
  expect(purchases[0].payment).toEqual(['mechanic-ingenuity:15~0~0'])
  const next = { ...c, skillTokenUpgrades: purchases }
  expect(builder.skillTokenState(next, [mechanic]).available.map(token => token.key))
    .toEqual(expect.arrayContaining(['mechanic-ingenuity:15~0~1', 'mechanic-ingenuity:15~1']))
  expect(builder.skillTokenPurchase(next, [mechanic], 'Athletics', 2)).toBeUndefined()
  expect(builder.skillTokenPurchase(next, [mechanic], 'Crafting', 2)).toBeDefined()
})

it('refunds converted ranks through the rank buttons, keeping original allocations and honoring cancellation', () => {
  const klass = { ...ranger, data: { ...ranger.data,
    skill_proficiency: 'Trained in Nature, Trained in a number of additional skills equal to 20 plus your Intelligence modifier' } }
  const entries = [klass]
  let c: Character = { ...base, level: 7, skillPicks: ['Athletics', 'Acrobatics'],
    skillIncreases: { 3: 'Nature', 5: 'Acrobatics', 7: 'Nature' } }
  const original = JSON.parse(JSON.stringify(c)) as Character
  const initialBudget = skillRankBudget(c, entries).trained
  c = { ...c, skillTokenUpgrades: builder.skillTokenPurchase(c, entries, 'Athletics', 3, true) }
  const confirm = vi.fn(() => false)
  vi.stubGlobal('window', { confirm })
  try {
    const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
    const click = (rank: string) => {
      const button = findButtons(tree()).get(`Athletics ${rank}`)!
      expect(button.disabled).toBeFalsy()
      ;(button.onClick as () => void)()
    }
    click('Master')
    expect(ranksAt(c, entries).Athletics).toBe(3)
    confirm.mockReturnValue(true)
    click('Master')
    expect(ranksAt(c, entries).Athletics).toBe(2)
    expect(skillRankBudget(c, entries).trained).toBe(initialBudget - 2)
    click('Expert')
    expect(ranksAt(c, entries).Athletics).toBe(1)
    expect(c.skillTokenUpgrades).toEqual([])
    expect(skillRankBudget(c, entries).trained).toBe(initialBudget)
    expect(c.skillPicks).toEqual(original.skillPicks)
    expect(c.skillIncreases).toEqual(original.skillIncreases)
  } finally { vi.unstubAllGlobals() }
})

it.each([[7, 2, 3, ['3', '5']], [15, 3, 4, ['7', '9']]] as const)(
  'spends unused higher-tier tokens at level %i without trading away the existing rank', (level, current, target, payment) => {
    const c: Character = { ...base, level, rankOverrides: { Athletics: current } }
    const purchases = builder.skillTokenPurchase(c, [ranger], 'Athletics', target, true)!
    expect(purchases.at(-1)?.payment).toEqual(payment)
    const upgraded = { ...c, skillTokenUpgrades: purchases }
    expect(ranksAt(upgraded, [ranger]).Athletics).toBe(target)
    expect(c.rankOverrides?.Athletics).toBe(current)
    expect(builder.skillTokenPurchase({ ...c, level: target === 4 ? 14 : 6 }, [ranger], 'Athletics', target, true))
      .toBeUndefined()
    expect(builder.skillTokenPurchase(c, [ranger], 'Perception', target, true)).toBeUndefined()
  })

it('prevents double spending, missing funding and temporary Skill Download ranks from creating permanent purchases', () => {
  const c: Character = { ...base, level: 3, skillPicks: ['Athletics', 'Acrobatics'] }
  const purchases = builder.skillTokenPurchase(c, [ranger], 'Athletics', 2, true)!
  const upgraded = { ...c, skillTokenUpgrades: purchases }
  expect(builder.skillTokenPurchase(upgraded, [ranger], 'Acrobatics', 2, true)).toBeUndefined()
  const duplicate = { ...upgraded, skillTokenUpgrades: [...purchases, { ...purchases[0], skill: 'Acrobatics' }] }
  expect(builder.skillTokenState(duplicate, [ranger]).inactive).toHaveLength(1)
  expect(ranksAt(duplicate, [ranger])).toMatchObject({ Athletics: 2, Acrobatics: 1 })
  const spentElsewhere = { ...upgraded, skillPicks: [...c.skillPicks!, 'Deception', 'Medicine'] }
  expect(ranksAt(spentElsewhere, [ranger]).Athletics).toBe(1)
  expect(renderToStaticMarkup(<SkillsSection c={spentElsewhere} entries={[ranger]} save={() => {}} />))
    .toContain('Payment unavailable')
  const downloaded: Character = { ...base, level: 17, feats: [
    { name: 'Skill Download', type: 'Ancestry Feat', level: 1, choice: 'Athletics' },
  ] }
  expect(builder.skillTokenPurchase(downloaded, [ranger], 'Athletics', 4)).toBeUndefined()
})

it('keeps restricted Mechanic tokens restricted when combining them', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic', level: 7,
    rankOverrides: { Athletics: 2, Computers: 2 }, skillPicks: ['Athletics', 'Computers', 'Deception', 'Medicine'],
    skillIncreases: { 3: 'Nature', 7: 'Nature', 'mechanic-ingenuity:7': 'Computers' } }
  expect(builder.skillTokenPurchase(c, [ranger], 'Athletics', 3, true)).toBeUndefined()
  const purchases = builder.skillTokenPurchase(c, [ranger], 'Computers', 3, true)!
  expect(purchases.at(-1)?.payment.slice().sort()).toEqual(['5', 'mechanic-ingenuity:3'])
  expect(ranksAt({ ...c, skillTokenUpgrades: purchases }, [ranger]).Computers).toBe(3)
})

it('puts selected feat requirements on their exact rank buttons without granting proficiency', () => {
  const feat: ContentEntry = { ...ranger, id: 'nimble', kind: 'feat', name: 'Nimble Athlete', level: 4,
    traits: ['Ranger'], data: { prerequisite: 'expert in Athletics or Acrobatics' } }
  const ancestry = { ...feat, id: 'ancestry-study', name: 'Ancestral Study', traits: ['Human'],
    data: { prerequisite: 'trained in Arcana, master in Society' } }
  const archetype = { ...feat, id: 'archetype-study', name: 'Archetype Study', traits: ['Archetype'],
    data: { prerequisite: 'expert in Stealth' } }
  const excluded = ['Skill', 'General', 'Dedication'].map(category => ({ ...feat,
    id: category, name: `${category} Study`, traits: [category], data: { prerequisite: 'master in Athletics' } }))
  const c: Character = { ...base, level: 20, ancestry: 'Human', feats: [
    { name: feat.name, type: 'Class Feat', level: 4, slot: 'class:4:0' },
    { name: ancestry.name, type: 'Ancestry Feat', level: 9, slot: 'ancestry:9:0' },
    { name: archetype.name, type: 'Archetype Feat', level: 4, slot: 'archetype:4:0' },
    ...excluded.map(entry => ({ name: entry.name, type: `${entry.traits[0]} Feat`, level: 1,
      slot: `${entry.traits[0] === 'Dedication' ? 'archetype' : entry.traits[0].toLowerCase()}:1:0` })),
  ] }
  const entries = [ranger, feat, ancestry, archetype, ...excluded]
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={entries} save={() => {}} />)
  expect(markup).toContain('aria-label="Athletics Expert prerequisites note"')
  expect(markup).toContain('aria-label="Acrobatics Expert prerequisites note"')
  expect(markup).toContain('aria-label="Arcana Trained prerequisites note"')
  expect(markup).toContain('aria-label="Society Master prerequisites note"')
  expect(markup).toContain('aria-label="Stealth Expert prerequisites note"')
  expect(markup).not.toContain('aria-label="Athletics Master prerequisites note"')
  expect(markup).toContain('Nimble Athlete: expert in Athletics or Acrobatics')
  expect(markup).toContain('Current rank: Untrained')
  expect(ranksAt(c, entries).Athletics ?? 0).toBe(0)
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, level: 3 }} entries={entries} save={() => {}} />))
    .not.toContain('prerequisites note')
})

it('shows Ranger Snarecrafter Crafting requirements on Survival instead', () => {
  const snare: ContentEntry = { ...ranger, id: 'lightning-snares', kind: 'feat', name: 'Lightning Snares',
    level: 12, traits: ['Archetype'], data: { archetype: 'Snarecrafter', prerequisite: 'Snarecrafter Dedication; Master in Crafting' } }
  const character: Character = { ...base, level: 12, className: 'Ranger', rankOverrides: { Survival: 2 },
    feats: [{ name: 'Snarecrafter Dedication', type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
      { name: snare.name, type: 'Archetype Feat', level: 12, slot: 'archetype:12:0' }] }
  const render = (c: Character) => renderToStaticMarkup(<SkillsSection c={c} entries={[ranger, snare]} save={() => {}} />)
  const markup = render(character)
  expect(markup).toContain('aria-label="Survival Master prerequisites note"')
  expect(markup).toContain('Lightning Snares: Snarecrafter Dedication; Master in Survival (or Crafting). Current rank: Expert.')
  expect(markup).not.toContain('aria-label="Crafting Master prerequisites note"')
  const other = render({ ...character, className: 'Fighter' })
  expect(other).toContain('aria-label="Crafting Master prerequisites note"')
  expect(other).not.toContain('aria-label="Survival Master prerequisites note"')
})

it('shows Crafting as an alternative to Medicine prerequisites for Chirurgeons', () => {
  const dedication: ContentEntry = { ...ranger, id: 'pathfinder-agent', kind: 'feat', name: 'Pathfinder Agent Dedication',
    level: 2, traits: ['Archetype', 'Dedication'], data: { archetype: 'Pathfinder Agent' } }
  const snap: ContentEntry = { ...ranger, id: 'snap-out-of-it', kind: 'feat', name: 'Snap Out of It! (Pathfinder Agent)',
    level: 10, traits: ['Archetype', 'Skill'], data: { archetype: 'Pathfinder Agent', prerequisite: 'Master in Medicine; Pathfinder Agent Dedication' } }
  const c: Character = { ...base, className: 'Alchemist', subclass: 'Chirurgeon', level: 12,
    rankOverrides: { Crafting: 3, Medicine: 0 }, feats: [
      { name: dedication.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
    ] }
  const entries = [dedication, snap]
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={entries} save={() => {}} />)
  expect(markup).toContain('aria-label="Crafting Master prerequisites note"')
  expect(markup).toContain('Master in Medicine or Crafting; Pathfinder Agent Dedication')
  expect(builder.featPrerequisiteChecker(c, entries, c.level)(snap).missing).toEqual([])
  const other = renderToStaticMarkup(<SkillsSection c={{ ...c, subclass: 'Bomber' }} entries={entries} save={() => {}} />)
  expect(other).not.toContain('Medicine or Crafting')
  expect(other).not.toContain('aria-label="Crafting Master prerequisites note"')
})

it('shows available Fighter and ancestry skill requirements before selection and only includes owned archetypes', () => {
  const feat: ContentEntry = { ...ranger, kind: 'feat', id: 'flip', name: 'Farabellus Flip', level: 4, traits: ['Fighter'],
    data: { prerequisite: 'trained in Acrobatics; trained in medium armor' } }
  const entries: ContentEntry[] = [
    feat,
    { ...feat, id: 'display', name: 'Dazzling Display', data: { prerequisite: 'expert in Intimidation' } },
    { ...feat, id: 'ancestry', name: 'Human Acrobat', traits: ['Human'], data: { prerequisite: 'master in Acrobatics' } },
    { ...feat, id: 'medic', name: 'Medic Dedication', level: 2, traits: ['Archetype', 'Dedication'],
      data: { archetype: 'Medic', prerequisite: 'trained in Religion' } },
    { ...feat, id: 'medicine', name: 'Medic Training', traits: ['Archetype'],
      data: { archetype: 'Medic', prerequisite: 'master in Medicine' } },
    { ...feat, id: 'assassin', name: 'Assassin Training', traits: ['Archetype'],
      data: { archetype: 'Assassin', prerequisite: 'master in Stealth' } },
    { ...feat, id: 'wizard', name: 'Wizard Study', traits: ['Wizard'], data: { prerequisite: 'expert in Arcana' } },
    { ...feat, id: 'future', name: 'Future Fighter', level: 20, data: { prerequisite: 'legendary in Nature' } },
    { ...feat, id: 'skill', name: 'Fighter Skill', traits: ['Fighter', 'Skill'], data: { prerequisite: 'master in Crafting' } },
    { ...feat, id: 'general', name: 'Fighter General', traits: ['Fighter', 'General'], data: { prerequisite: 'master in Society' } },
  ]
  const c: Character = { ...base, level: 10, className: 'Fighter', ancestry: 'Human' }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} />)
  const markup = render(c)
  for (const rank of ['Acrobatics Trained', 'Acrobatics Master', 'Intimidation Expert']) {
    expect(markup).toContain(`aria-label="${rank} prerequisites note"`)
  }
  for (const rank of ['Medicine Master', 'Stealth Master', 'Arcana Expert', 'Nature Legendary', 'Crafting Master', 'Society Master', 'Religion Trained']) {
    expect(markup).not.toContain(`aria-label="${rank} prerequisites note"`)
  }
  const owned = { ...c, feats: [{ name: 'Medic Dedication', type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }] }
  expect(render(owned)).toContain('aria-label="Medicine Master prerequisites note"')
  expect(ranksAt(c, entries).Acrobatics ?? 0).toBe(0)
  expect(c.feats).toEqual([])
})

it('keeps skill ranks and prerequisite notes current when a character picture changes', () => {
  const fighterFeat: ContentEntry = { ...ranger, kind: 'feat', id: 'fighter-training',
    name: 'Fighter Training', level: 4, traits: ['Fighter'], data: { prerequisite: 'expert in Crafting' } }
  const entries = [ranger, fighterFeat]
  const c: Character = { ...base, level: 5, className: 'Fighter', skillPicks: ['Crafting'] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} />)
  const withPicture = { ...c, picture: { id: 'pic', name: 'Portrait', dataUrl: 'data:image/webp;base64,abc' } }
  expect(render(withPicture)).toBe(render(c))
  expect(render(withPicture)).toContain('aria-label="Crafting Expert prerequisites note"')
  expect(ranksAt(withPicture, entries).Crafting).toBe(1)
  const changed: Character = { ...withPicture, className: 'Ranger', skillPicks: ['Stealth'],
    picture: { ...withPicture.picture, dataUrl: 'data:image/webp;base64,xyz' } }
  expect(render(changed)).not.toContain('aria-label="Crafting Expert prerequisites note"')
  expect(ranksAt(changed, entries).Crafting ?? 0).toBe(0)
  expect(ranksAt(changed, entries).Stealth).toBe(1)
})

it('shows archetype skill feat rank requirements before and after selection', () => {
  const dedication: ContentEntry = { ...ranger, kind: 'feat', id: 'cavalier', name: 'Cavalier Dedication', level: 2,
    traits: ['Archetype', 'Dedication'], data: { archetype: 'Cavalier' } }
  const quick: ContentEntry = { ...dedication, id: 'quick', name: 'Quick Mount', level: 4, traits: ['Archetype', 'Skill'],
    data: { archetype: 'Cavalier, Mammoth Lord', prerequisite: 'Cavalier Dedication; Expert in Nature' } }
  const entries = [ranger, dedication, quick]
  const c: Character = { ...base, level: 6, feats: [
    { name: dedication.name, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' },
  ] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} />)
  expect(render({ ...c, feats: [] })).not.toContain('Quick Mount: Cavalier Dedication; Expert in Nature')
  expect(render(c)).toContain('aria-label="Nature Expert prerequisites note"')
  expect(render(c)).toContain('Quick Mount: Cavalier Dedication; Expert in Nature')
  const selected: Character = { ...c, feats: [...c.feats,
    { name: quick.name, type: 'Skill Feat', level: 4, slot: 'skill:4:0' }] }
  expect(render(selected)).toContain('Quick Mount: Cavalier Dedication; Expert in Nature')
  expect(render({ ...selected, level: 3 })).not.toContain('Quick Mount: Cavalier Dedication; Expert in Nature')
})

it.each([
  ['Arcane', 'Arcana'],
  ['Divine', 'Religion'],
  ['Primal', 'Nature'],
  ['Occult', 'Occultism'],
] as const)('shows Blood Magic prerequisites only on the %s tradition skill', (tradition, skill) => {
  const dedication: ContentEntry = { ...ranger, kind: 'feat', id: 'bloodrager', name: 'Bloodrager Dedication', level: 2,
    traits: ['Archetype', 'Dedication'], data: { archetype: 'Bloodrager', prerequisite: 'Bloodrager' } }
  const surging: ContentEntry = { ...dedication, id: 'surging', name: 'Surging Blood Magic', level: 12,
    traits: ['Archetype'], data: { archetype: 'Bloodrager',
      prerequisite: 'Rising Blood Magic; master in Arcana or Religion, depending on your chosen tradition' } }
  const exultant: ContentEntry = { ...surging, id: 'exultant', name: 'Exultant Blood Magic', level: 18,
    data: { archetype: 'Bloodrager',
      prerequisite: 'Surging Blood Magic; legendary in Arcana or Religion, depending on your chosen tradition' } }
  const entries = [ranger, dedication, surging, exultant]
  const c: Character = { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 20,
    feats: [{ name: dedication.name, type: 'Class Feat', level: 2, slot: 'class:2:0', choice: tradition }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} />)
  for (const character of [c, { ...c, feats: [...c.feats,
    { name: surging.name, type: 'Class Feat', level: 12, slot: 'class:12:0' }] }]) {
    const markup = render(character)
    expect(markup).toContain(`aria-label="${skill} Master prerequisites note"`)
    expect(markup).toContain(`aria-label="${skill} Legendary prerequisites note"`)
    expect(markup).toContain(`Surging Blood Magic: Rising Blood Magic; master in ${skill}`)
    expect(markup).toContain(`Exultant Blood Magic: Surging Blood Magic; legendary in ${skill}`)
    for (const other of ['Arcana', 'Religion', 'Nature', 'Occultism'].filter(name => name !== skill)) {
      expect(markup).not.toContain(`aria-label="${other} Master prerequisites note"`)
      expect(markup).not.toContain(`aria-label="${other} Legendary prerequisites note"`)
    }
  }
  expect(render({ ...c, feats: [{ ...c.feats[0], choice: undefined }] })).not.toContain('Blood Magic:')
  expect(render({ ...c, level: 11 })).not.toContain('Blood Magic:')
})

it.each([
  ['Arcane', 'Arcana', 'Intelligence'],
  ['Divine', 'Religion', 'Wisdom'],
  ['Primal', 'Nature', 'Wisdom'],
  ['Occult', 'Occultism', 'Intelligence'],
] as const)('uses Charisma for %s Bloodrager Insight skill checks', (tradition, skill, originalAbility) => {
  const c: Character = { ...base, className: 'Barbarian', subclass: 'Bloodrager', level: 2,
    abilities: { ...base.abilities, int: 18, wis: 18, cha: 12 }, rankOverrides: { [skill]: 1 },
    feats: [{ name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, slot: 'class:2:0', choice: tradition },
      { name: `Charismatic Bloodrager (${tradition})`, type: 'Archetype Feat', level: 2, slot: 'archetype:2:0' }] }
  const row = (character: Character, name: string = skill) =>
    renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} />)
      .split(`class="skill-name">${name}`)[1].split('class="skill-name">')[0]
  expect(row(c)).toContain('<small>Charisma</small>+1')
  expect(row(c)).toContain('<b>+5')
  expect(row({ ...c, feats: c.feats.slice(0, 1) })).toContain(`<small>${originalAbility}</small>+4`)
  expect(row({ ...c, subclass: 'Fury' })).toContain(`<small>${originalAbility}</small>+4`)
  expect(row({ ...c, feats: [{ ...c.feats[0], choice: 'Invalid' }, c.feats[1]] })).toContain(`<small>${originalAbility}</small>+4`)
  expect(row({ ...c, level: 1 })).toContain(`<small>${originalAbility}</small>+4`)
  expect(row(c, 'Medicine')).toContain('<small>Wisdom</small>+4')
})

it.each([['Arcane', 'Arcana'], ['Divine', 'Religion'], ['Primal', 'Nature'], ['Occult', 'Occultism']])(
  'refunds prior manual %s Bloodrager training without losing the saved pick', (tradition, skill) => {
    const barbarian: ContentEntry = { ...ranger, id: 'barbarian', name: 'Barbarian',
      data: { skill_proficiency: 'Trained in Athletics, Trained in a number of additional skills equal to 3 plus your Intelligence modifier' } }
    const before: Character = { ...base, level: 2, className: 'Barbarian', subclass: 'Bloodrager', skillPicks: [skill] }
    const after: Character = { ...before, feats: [
      { name: 'Bloodrager Dedication', type: 'Class Feat', level: 2, slot: 'class:2:0', choice: tradition },
    ] }
    expect(skillRankBudget(after, [barbarian]).trained).toBe(skillRankBudget(before, [barbarian]).trained + 1)
    expect(ranksAt(after, [barbarian])[skill]).toBe(1)
    const replacement = { ...after, skillPicks: [...after.skillPicks!, 'Deception'] }
    expect(skillRankBudget(replacement, [barbarian]).trained).toBe(skillRankBudget(before, [barbarian]).trained)
    expect(ranksAt(replacement, [barbarian]).Deception).toBe(1)
    expect(replacement.skillPicks).toEqual([skill, 'Deception'])
  },
)

it('scales the Killer belt bonus by character level for all saved variants', () => {
  const ordinary: ContentEntry = { ...KILLERS_BELT_MAJOR, id: 'ordinary-belt', name: "Killer's Belt",
    source: 'official', level: 4, effects: [] }
  const greater: ContentEntry = { ...ordinary, id: 'greater-belt', name: 'Greater Killer\u2019s Belt', level: 9 }
  const entries = [ranger, ordinary, greater, KILLERS_BELT_MAJOR]
  for (const belt of [ordinary, greater, KILLERS_BELT_MAJOR])
    for (const [level, value] of [[4, 1], [8, 1], [9, 2], [16, 2], [17, 3]] as const) {
      const c = { ...base, level, equipment: [{ name: belt.name, qty: 1 }] }
      expect(builder.killerBeltBonus(c, entries)?.value).toBe(value)
    }
  expect(builder.killerBeltBonus(base, entries)).toBeUndefined()
  expect(builder.killerBeltBonus({ ...base, equipment: [{ name: greater.name, qty: 0 }] }, entries)).toBeUndefined()
  expect(builder.killerBeltBonus({ ...base, equipment: [{ name: greater.name, qty: 1 }] },
    [{ ...greater, deleted: true }])).toBeUndefined()
})

it('applies the Voyager pack Survival item bonus without a source label or stacking copies and conditional item bonuses', () => {
  const pack: ContentEntry = { ...KILLERS_BELT_MAJOR, id: 'voyager', name: "Voyager's Pack", source: 'official', effects: [] }
  const arrowhead: ContentEntry = { ...pack, id: 'arrowhead', name: "Hunter's Arrowhead (Major)" }
  const entries = [ranger, pack, arrowhead]
  const c: Character = { ...base, equipment: [{ name: pack.name, qty: 2 }, { name: arrowhead.name, qty: 1 }] }
  const row = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} />)
    .split('class="skill-name">Survival')[1].split('class="skill-name">')[0]
  const withoutPack = { ...c, equipment: c.equipment.filter(item => item.name !== pack.name) }
  const ordinaryTotal = Number(/<b>\+?(-?\d+)/.exec(row(withoutPack))![1])
  const markup = row(c)
  expect(markup).toContain(`<b>+${ordinaryTotal + 3}`)
  expect(markup).toContain(`Survival +${ordinaryTotal + 3} against your Hunt Prey target`)
  expect(markup).not.toContain(pack.name)
  expect(builder.voyagerPackBonus(withoutPack, entries)).toBeUndefined()
  expect(builder.voyagerPackBonus({ ...c, equipment: [{ name: pack.name, qty: 0 }] }, entries)).toBeUndefined()
  expect(builder.voyagerPackBonus(c, [{ ...pack, deleted: true }])).toBeUndefined()
  expect(builder.voyagerPackBonus(c, [{ ...pack, systems: ['sf2e'] }])).toBeUndefined()
})

it('applies the highest Marvelous Medicines bonus to Medicine when using the toolkit', () => {
  const medicines: ContentEntry = { ...KILLERS_BELT_MAJOR, id: 'medicines', name: 'Marvelous Medicines', source: 'official', effects: [] }
  const greater: ContentEntry = { ...medicines, id: 'greater-medicines', name: 'Marvelous Medicines (Greater)' }
  const entries = [ranger, medicines, greater]
  const row = (character: Character, catalog = entries) => renderToStaticMarkup(
    <SkillsSection c={character} entries={catalog} save={() => {}} />,
  ).split('class="skill-name">Medicine')[1].split('class="skill-name">')[0]
  const total = Number(/<b>\+?(-?\d+)/.exec(row(base))![1])
  const c: Character = { ...base, equipment: [{ name: medicines.name, qty: 2 }, { name: greater.name, qty: 1 }] }
  expect(row(c)).toContain(`<b>+${total + 3}`)
  expect(row(c)).not.toContain('Marvelous Medicines (Greater) note')
  expect(row(c)).not.toContain('+3 item bonus when using the toolkit')
  expect(row({ ...c, equipment: [{ name: medicines.name, qty: 1 }] })).toContain(`<b>+${total + 2}`)
  expect(row({ ...c, equipment: [{ name: medicines.name, qty: 1 }] })).toContain('+2 item bonus when using the toolkit')
  expect(row({ ...c, equipment: [{ name: greater.name, qty: 0 }] })).toContain(`<b>+${total}`)
  expect(builder.marvelousMedicinesBonus(c, [ranger, { ...greater, deleted: true }])?.value).toBeUndefined()
  expect(builder.marvelousMedicinesBonus({ ...c, systems: ['sf2e'] }, entries)).toBeUndefined()
})

it("applies Antigrav Harness, Ephemeral Exoskeleton, and Programmer's Plushie item bonuses", () => {
  const gear = (name: string, skill: string): ContentEntry => ({
    ...mechanic, id: name, name, kind: 'item', level: 1, systems: ['sf2e'], data: { skill },
  })
  const items = [
    gear('Antigrav Harness (Commercial)', 'Acrobatics'),
    gear('Antigrav Harness (Tactical)', 'Acrobatics'),
    gear('Antigrav Harness (Advanced)', 'Acrobatics'),
    gear('Ephemeral Exoskeleton', 'Athletics'),
    gear("Programmer's Plushie (Commercial)", 'Computers'),
    gear("Programmer's Plushie (Tactical)", 'Computers'),
    gear("Programmer's Plushie (Advanced)", 'Computers'),
  ]
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic' }
  const total = (skill: string, equipment: Character['equipment']) => {
    const markup = renderToStaticMarkup(<SkillsSection c={{ ...c, equipment }} entries={[mechanic, ...items]} save={() => {}} />)
    const row = markup.split(`class="skill-name">${skill}`)[1].split('class="skill-name">')[0]
    return Number(/<b>\+?(-?\d+)/.exec(row)![1])
  }
  const cases = [
    ['Acrobatics', 'Antigrav Harness (Commercial)', 1],
    ['Acrobatics', 'Antigrav Harness (Tactical)', 2],
    ['Acrobatics', 'Antigrav Harness (Advanced)', 3],
    ['Athletics', 'Ephemeral Exoskeleton', 3],
    ['Computers', "Programmer's Plushie (Commercial)", 1],
    ['Computers', "Programmer's Plushie (Tactical)", 2],
    ['Computers', "Programmer's Plushie (Advanced)", 3],
  ] as const
  for (const [skill, name, bonus] of cases) {
    const ordinary = total(skill, [])
    expect(total(skill, [{ name, qty: 1 }])).toBe(ordinary + bonus)
    expect(total(skill, [{ name, qty: 2 }])).toBe(ordinary + bonus)
  }
})

it('shows Rider as a conditional Nature bonus without increasing ordinary Nature checks', () => {
  const c: Character = { ...base, feats: [{ name: 'Rider', type: 'Class Feat', level: 1 }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} />)
  const markup = render(c)
  expect(markup).toContain('+4 to Command an Animal checks for your own animal companion, if a check is required.')
  expect(ranksAt(c, [ranger]).Nature).toBe(ranksAt(base, [ranger]).Nature)
  expect(render(base)).not.toContain('Command an Animal checks for your own animal companion')
})

it('shows Beastie Blood only as a conditional Nature bonus', () => {
  const c: Character = { ...base, level: 5, systems: ['sf2e'], feats: [{ name: 'Beastie Blood', type: 'Ancestry Feat', level: 5 }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} />)
  expect(render(c)).toContain('Command an Animal when the target is trained as a mount (+1 circumstance; circumstance bonuses do not stack).')
  expect(render({ ...c, systems: ['pf2e'] })).not.toContain('target is trained as a mount')
})

it.each([[12, 18, 'Dexterity', 12], [20, 12, 'Strength', 13], [18, 18, 'Strength', 12]] as const)(
  'uses the higher Athletics ability with Nimble Athlete (Str %i, Dex %i)', (str, dex, ability, total) => {
    const c: Character = { ...base, level: 4, abilities: { ...base.abilities, str, dex },
      rankOverrides: { Athletics: 2 }, feats: [{ name: 'Nimble Athlete', type: 'Class Feat', level: 4 }] }
    const row = (character: Character) =>
      renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} />)
        .split('class="skill-name">Athletics')[1].split('class="skill-name">')[0]
    const markup = row(c)
    expect(markup).toContain(`<b>+${total}`)
    expect(markup).toContain(`<small>${ability}</small>`)
    expect(markup).not.toContain('Uses the higher of Strength or Dexterity')
    expect(row({ ...c, feats: [] })).toContain('<small>Strength</small>')
    expect(row({ ...c, feats: [{ ...c.feats[0], takenLevel: 6 }] })).toContain('<small>Strength</small>')
    expect(row({ ...c, level: 3 })).not.toContain('Nimble Athlete note')
    expect(c.abilities).toEqual({ ...base.abilities, str, dex })
  })

it('uses the higher Wisdom or Charisma for Insightful Outwit without changing other skills', () => {
  const c: Character = { ...base, level: 17, subclass: 'Outwit', huntPreyActive: true,
    abilities: { ...base.abilities, wis: 18, cha: 10 },
    rankOverrides: { Deception: 3, Intimidation: 2 },
    feats: [{ name: 'Insightful Outwit', type: 'Class Feat', level: 1, slot: 'class:1:0' }] }
  const render = (character: Character) =>
    renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} part="skills" />)
  const row = (html: string, name: string) => html.split(`class="skill-name">${name} `)[1].split('class="skill-row')[0]
  const html = render(c)
  const withoutFeat = render({ ...c, feats: [] })
  for (const skill of ['Deception', 'Intimidation']) {
    expect(Number(row(html, skill).match(/<b>([+-]\d+)/)?.[1]))
      .toBe(Number(row(withoutFeat, skill).match(/<b>([+-]\d+)/)?.[1]) + 4)
    expect(row(html, skill)).toContain('<small>Wisdom</small>')
  }
  expect(row(html, 'Deception')).toContain('+4 circumstance against your hunted prey is included')
  expect(row(html, 'Intimidation')).toContain('+2 circumstance against your hunted prey is included')
  expect(row(html, 'Diplomacy')).toContain('<small>Charisma</small>')
  for (const character of [
    { ...c, subclass: 'Precision' }, { ...c, className: 'Fighter' },
    { ...c, feats: [{ ...c.feats[0], takenLevel: 18 }] },
    { ...c, abilities: { ...c.abilities, cha: 20 } },
  ]) expect(row(render(character), 'Deception')).toContain('<small>Charisma</small>')
  expect(row(render({ ...c, huntPreyActive: false }), 'Deception')).toContain('<small>Wisdom</small>')
})

it.each([['Wildwood Ink', 1], ['Greater Wildwood Ink', 2], ['Wildwood Ink (Major)', 3]] as const)(
  'applies %s Stealth and shows the full forest total in a clickable note', (name, value) => {
    const ink: ContentEntry = { ...KILLERS_BELT_MAJOR, id: name, name, effects: [] }
    const entries = [ranger, ink]
    const c: Character = { ...base, abilities: { ...base.abilities, dex: 18 },
      skillPicks: ['Stealth'], equipment: [{ name, qty: 1 }] }
    const render = (character: Character, catalog = entries) =>
      renderToStaticMarkup(<SkillsSection c={character} entries={catalog} save={() => {}} />)
        .split('class="skill-name">Stealth')[1].split('class="skill-name">')[0]
    const normal = 7 + value
    const markup = render(c)
    expect(markup).toContain(`<b>+${normal}`)
    expect(markup).toContain(`aria-label="${builder.wildwoodInkBonus(c, entries)!.source} note"`)
    expect(markup).toMatch(/popoverTarget|popovertarget/)
    expect(markup).toContain(`Stealth +${normal + 1} in forests (${builder.wildwoodInkBonus(c, entries)!.source})`)
    expect(render({ ...c, equipment: [{ name, qty: 0 }] })).toContain('<b>+7')
    expect(render(c, [ranger, { ...ink, deleted: true }])).toContain('<b>+7')
    expect(render({ ...c, systems: ['sf2e'] })).not.toContain('in forests')
    const duplicate = { ...c, equipment: [{ name, qty: 2 }, { name, qty: 1 }] }
    expect(render(duplicate)).toContain(`<b>+${normal}`)
  })

it('grants current deity Lore without spending training and removes only its automatic grant', () => {
  const previous = getSettings()
  const entries = [ranger]
  const c: Character = { ...base, deity: 'Iomedae' }
  const download: Character = { ...c, systems: ['pf2e', 'sf2e'],
    feats: [{ name: 'Skill Download', type: 'Ancestry Feat', level: 1, choice: 'Iomedae Lore' }] }
  const saved = JSON.stringify(c)
  try {
    updateSettings({ deityLore: true, autoLores: false })
    for (const level of [1, 3, 7, 15, 20]) expect(ranksAt({ ...c, level }, entries)['Iomedae Lore']).toBe(1)
    expect(skillRankBudget(c, entries)).toEqual(skillRankBudget(base, entries))
    expect(builder.skillDownload(download, entries)).toEqual({ skill: 'Iomedae Lore', rank: 1 })
    expect(ranksAt({ ...c, level: 3, skillIncreases: { 3: 'Iomedae Lore' } }, entries)['Iomedae Lore']).toBe(2)
    const buttons = findButtons(SkillsSection({ c, entries, save: () => {} }))
    expect(buttons.has('Iomedae Lore Trained')).toBe(true)
    expect(buttons.get('Iomedae Lore Trained')?.disabled).toBe(true)
    for (const deity of [undefined, '', '   ']) {
      expect(builder.deityGrantedLores({ ...c, deity })).toEqual([])
      expect(ranksAt({ ...c, deity }, entries)['Iomedae Lore']).toBeUndefined()
    }
    const changed = ranksAt({ ...c, deity: 'Sarenrae' }, entries)
    expect(changed['Iomedae Lore']).toBeUndefined()
    expect(changed['Sarenrae Lore']).toBe(1)
    const manual: Character = { ...c, level: 3, lores: [{ name: 'Iomedae Lore', rank: 2 }] }
    expect(ranksAt({ ...manual, deity: undefined }, entries)['Iomedae Lore']).toBe(2)
    expect(JSON.stringify(c)).toBe(saved)
    updateSettings({ autoLores: true })
    expect(ranksAt({ ...c, level: 7 }, entries)['Iomedae Lore']).toBe(3)
    updateSettings({ deityLore: false })
    expect(ranksAt(c, entries)['Iomedae Lore']).toBeUndefined()
    expect(builder.skillDownload(download, entries)).toBeUndefined()
    expect(ranksAt(manual, entries)['Iomedae Lore']).toBe(2)
    expect(findButtons(SkillsSection({ c, entries, save: () => {} })).has('Iomedae Lore Trained')).toBe(false)
  } finally { updateSettings(previous) }
})

it('shows deity epithets in Lore labels without changing saved proficiency', () => {
  const previous = getSettings().deityLore
  try {
    updateSettings({ deityLore: true })
    const deity: ContentEntry = { ...ranger, id: 'belech', kind: 'deity', name: 'Belech', data: { epithet: 'Brother Bold' } }
    const c: Character = { ...base, level: 3, deity: 'Belech', skillIncreases: { 3: 'Belech Lore' } }
    const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger, deity]} save={() => {}} />)
    expect(markup).toContain('Belech, Brother Bold Lore')
    expect(markup).toContain('aria-label="Belech, Brother Bold Lore Expert"')
    expect(ranksAt(c, [ranger, deity])['Belech Lore']).toBe(2)
    expect(c.skillIncreases?.[3]).toBe('Belech Lore')
  } finally { updateSettings({ deityLore: previous }) }
})

it('shows Lamashtu Lore without granting her divine skill to an alchemist', () => {
  const previous = getSettings().deityLore
  try {
    updateSettings({ deityLore: true })
    const deity: ContentEntry = { ...ranger, id: 'lamashtu', kind: 'deity', name: 'Lamashtu',
      data: { epithet: 'Mother of Monsters', skill: 'Survival' } }
    const c: Character = { ...base, systems: ['pf2e', 'sf2e'], className: 'Alchemist', deity: 'Lamashtu', level: 8 }
    const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[deity]} save={() => {}} />)
    expect(markup).toContain('Lamashtu, Mother of Monsters Lore')
    expect(ranksAt(c, [deity]).Survival).toBeUndefined()
    expect(ranksAt(c, [deity])['Lamashtu Lore']).toBe(1)
  } finally { updateSettings({ deityLore: previous }) }
})

it('grants Underworld Investigator free trained Lore without Additional Lore progression', () => {
  const previous = getSettings().autoLores
  updateSettings({ autoLores: false })
  const feat = { name: 'Underworld Investigator', type: 'Class Feat', level: 1, slot: 'class:1:0' }
  const c: Character = { ...base, feats: [feat] }
  try {
    for (const level of [1, 3, 7, 15, 20]) expect(ranksAt({ ...c, level }, [ranger])['Underworld Lore']).toBe(1)
    expect(skillRankBudget(c, [ranger]).trained).toBe(skillRankBudget(base, [ranger]).trained)
    expect(builder.featLores(c, [ranger])).not.toContain('Underworld Lore')
    expect(builder.automaticFeatGrants(c, [ranger]).some(grant => grant.source === feat.name)).toBe(false)
    expect(ranksAt({ ...c, feats: [] }, [ranger])['Underworld Lore']).toBeUndefined()
    expect(ranksAt({ ...c, systems: ['sf2e'] }, [ranger])['Underworld Lore']).toBeUndefined()
    expect(ranksAt({ ...c, level: 9, feats: [{ ...feat, takenLevel: 9 }] }, [ranger], 9)['Underworld Lore']).toBeUndefined()
    expect(ranksAt({ ...c, level: 3, skillIncreases: { 3: 'Underworld Lore' } }, [ranger])['Underworld Lore']).toBe(2)
    const restored: Character = JSON.parse(JSON.stringify(c))
    const markup = renderToStaticMarkup(<SkillsSection c={restored} entries={[ranger]} save={() => {}} />)
    expect(markup).toContain('Underworld Lore')
    expect(markup).toContain('Underworld Investigator')
    expect(markup).toContain('Free trained Lore; does not use a skill training pick.')
    expect(builder.skillDownload({ ...c, systems: ['pf2e', 'sf2e'],
      feats: [feat, { name: 'Skill Download', type: 'Ancestry Feat', level: 1, choice: 'Underworld Lore' }] }, [ranger]))
      .toEqual({ skill: 'Underworld Lore', rank: 1 })
    updateSettings({ autoLores: true })
    expect(ranksAt({ ...c, level: 7 }, [ranger])['Underworld Lore']).toBe(3)
  } finally { updateSettings({ autoLores: previous }) }
})

it('shows Corpsefolk Lore training without a redundant note', () => {
  const c: Character = { ...base, systems: ['sf2e'], ancestry: 'Corpsefolk', level: 5,
    feats: [{ name: 'Corpsefolk Lore', type: 'Ancestry Feat', level: 1 }] }
  const entries = [{ ...ranger, systems: ['sf2e' as const] }]
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={entries} save={() => {}} />)
  expect(markup).toContain('Undead Lore')
  expect(markup).not.toContain('Corpsefolk Lore note')
  expect(ranksAt(c, entries)['Undead Lore']).toBe(2)
})

it('shows Pathfinder Agent Lore training without a redundant note', () => {
  const c: Character = { ...base, level: 2,
    feats: [{ name: 'Pathfinder Agent Dedication', type: 'Archetype Feat', level: 2 }] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  expect(markup).toContain('Pathfinder Lore')
  expect(markup).not.toContain('Pathfinder Agent Dedication note')
  expect(ranksAt(c, [ranger])['Pathfinder Lore']).toBe(1)
})

it.each(['Orc', 'Human'])('does not show an Experienced Laborer Lore picker in skills for %s', ancestry => {
  const previous = getSettings().autoLores
  updateSettings({ autoLores: false })
  const c: Character = { ...base, systems: ['sf2e'], ancestry, level: 7,
    feats: [
      ...(ancestry === 'Human' ? [{ name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: 'Orc' }] : []),
      { name: 'Experienced Laborer', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0' },
    ] }
  const entries = [{ ...ranger, systems: ['sf2e' as const] }]
  try {
    const markup = renderToStaticMarkup(<SkillsSection c={c} entries={entries} save={() => {}} />)
    expect(markup).not.toContain('aria-label="Experienced Laborer Lore"')
    expect(skillRankBudget(c, entries).trained).toBe(4)
    expect(builder.automaticFeatGrants(c, entries).some(grant => grant.source === 'Experienced Laborer')).toBe(false)
    const trained: Character = { ...c, skillPicks: ['Diplomacy'] }
    expect(ranksAt(trained, entries).Diplomacy).toBe(1)
    expect(skillRankBudget(trained, entries).trained).toBe(3)
    expect(skillRankBudget({ ...c, level: 0 }, entries).trained).toBe(4)
    expect(skillRankBudget({ ...c, systems: ['pf2e'] }, entries).trained).toBe(4)
    expect(skillRankBudget({ ...c, level: 8, feats: [{ ...c.feats.at(-1)!, takenLevel: 9 }] }, entries).trained).toBe(4)
  } finally { updateSettings({ autoLores: previous }) }
})

it('preserves saved Experienced Laborer Lore without spending a trained pick', () => {
  const c: Character = { ...base, systems: ['sf2e'], level: 7, lores: [{ name: 'mining Lore', rank: 0 }],
    feats: [{ name: 'Experienced Laborer', type: 'Ancestry Feat', level: 1, choice: '  Mining  Lore ' }],
    skillIncreases: { 3: 'mining Lore' } }
  const entries = [{ ...ranger, systems: ['sf2e' as const] }]
  const normalized = builder.normalizeConditionalSkillChoices(c, entries)
  expect(normalized.feats[0].choice).toBe('  Mining  Lore ')
  expect(normalized.skillPicks).toBeUndefined()
  expect(normalized.lores).toEqual(c.lores)
  expect(normalized.skillIncreases).toEqual(c.skillIncreases)
  expect(ranksAt(c, entries)['mining Lore']).toBe(2)
  expect(skillRankBudget(c, entries).trained).toBe(4)
  expect(builder.normalizeConditionalSkillChoices(normalized, entries)).toBe(normalized)
  expect(c.feats[0].choice).toBe('  Mining  Lore ')
  expect(skillRankBudget({ ...normalized, skillPicks: [] }, entries).trained).toBe(4)
})

it('adds Skilled Human trained and 5th-level expert tokens to standard skill controls', () => {
  let c: Character = { ...base, level: 5, ancestry: 'Human', heritage: 'Skilled Human', skillPicks: [] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } }, part: 'skills' })
  const withoutHeritage = { ...c, heritage: undefined }
  expect(skillRankBudget(c, [ranger]).trained - skillRankBudget(withoutHeritage, [ranger]).trained).toBe(1)
  expect(skillRankBudget(c, [ranger]).expert - skillRankBudget(withoutHeritage, [ranger]).expert).toBe(1)
  expect(renderToStaticMarkup(tree())).not.toContain('Skilled Human skill')
  const trainedButton = findButtons(tree()).get('Stealth Trained')!
  expect(trainedButton.disabled).toBe(false)
  ;(trainedButton.onClick as () => void)()
  expect(c.skillPicks).toContain('Stealth')
  expect(ranksAt(c, [ranger]).Stealth).toBe(1)
  expect(renderToStaticMarkup(tree())).toMatch(/<button type="button" class="on" aria-pressed="true" aria-label="Stealth Trained"/)
})

it.each([false, true])('spends the Skilled Human expert token on trained Crafting with conversion %s', conversion => {
  const previous = getSettings().skillTokenConversion
  updateSettings({ skillTokenConversion: conversion })
  onTestFinished(() => updateSettings({ skillTokenConversion: previous }))
  let c: Character = { ...base, level: 5, ancestry: 'Human', heritage: 'Skilled Human',
    skillPicks: ['Crafting', 'Stealth'], skillIncreases: { 3: 'Nature', 5: 'Stealth' } }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } }, part: 'skills' })
  expect(skillRankBudget(c, [ranger]).expert).toBe(1)
  expect(ranksAt(c, [ranger]).Crafting).toBe(1)
  const button = findButtons(tree()).get('Crafting Expert')!
  expect(button.disabled).toBe(false)
  ;(button.onClick as () => void)()
  expect(ranksAt(c, [ranger]).Crafting).toBe(2)
  expect(skillRankBudget(c, [ranger]).expert).toBe(0)
  expect(ranksAt(c, [ranger], 5).Crafting).toBe(1)
})

function findSelect(node: ReactNode, label: string): Record<string, unknown> | undefined {
  let found: Record<string, unknown> | undefined
  Children.forEach(node, child => {
    if (found || !isValidElement<Record<string, unknown>>(child)) return
    found = child.type === 'select' && child.props['aria-label'] === label
      ? child.props : findSelect(child.props.children as ReactNode, label)
  })
  return found
}

function findLorePicker(node: ReactNode, label: string): Record<string, unknown> | undefined {
  let found: Record<string, unknown> | undefined
  Children.forEach(node, child => {
    if (found || !isValidElement<Record<string, unknown>>(child)) return
    found = child.type === SearchableSelect && child.props['aria-label'] === label
      ? child.props : findLorePicker(child.props.children as ReactNode, label)
  })
  return found
}

it('saves restricted background Lore choices and rejects unrelated options', () => {
  const background: ContentEntry = { ...feyBound, name: 'Scout', data: { skill: 'Survival, Lore related to one terrain' } }
  const c: Character = { ...base, background: 'Scout', backgroundTerrainLore: { Scout: 'Forest' } }
  const save = vi.fn()
  const picker = findLorePicker(SkillsSection({ c, entries: [ranger, background], save }), 'Scout Lore 1')!
  expect(picker.value).toBe('Forest Lore')
  const onChange = picker.onChange as (event: { target: { value: string } }) => void
  onChange({ target: { value: 'Accounting Lore' } })
  expect(save).not.toHaveBeenCalled()
  onChange({ target: { value: 'Desert Lore' } })
  expect(save).toHaveBeenCalledWith(expect.objectContaining({
    backgroundLores: { Scout: ['Desert Lore'] }, backgroundTerrainLore: {},
  }))
})

it('preserves an existing non-profession Experienced Laborer choice without a skills picker', () => {
  const c: Character = { ...base, systems: ['sf2e'],
    feats: [{ name: 'Experienced Laborer', type: 'Ancestry Feat', level: 1, choice: 'Abadar Lore' }] }
  expect(findLorePicker(SkillsSection({ c, entries: [], save: vi.fn() }), 'Experienced Laborer Lore')).toBeUndefined()
  expect(ranksAt(c, [])['Abadar Lore']).toBe(1)
})

it('shows radioactive protection and Contaminate without a retinal HUD toggle', () => {
  const c: Character = { ...base, systems: ['sf2e'], ancestry: 'Ysoki', heritage: 'Test-Subject Ysoki',
    testSubjectAdaptation: 'Radioactive', ysokiDailyUses: { contaminate: true, retinalHud: false },
    feats: [{ name: 'Rat Retinal HUD', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0' }] }
  const offense = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="offense" />)
  expect(offense).toContain('actions/232-contaminate')
  expect(offense).not.toContain('feats/1217-rat-retinal-hud')
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="defense" />)
  expect(defense).toContain('sickened from radiation sickness')
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, testSubjectAdaptation: undefined, feats: [] }} entries={[]} save={() => {}} part="offense" />))
    .not.toContain('actions/232-contaminate')
})

it('applies scaled Test-Subject Datajack bonuses to Computers', () => {
  const previous = getSettings().testSubjectDatajackScaling
  try {
    updateSettings({ testSubjectDatajackScaling: true })
    const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic', ancestry: 'Ysoki',
      heritage: 'Test-Subject Ysoki', testSubjectAdaptation: 'Cybernetic Augmentation' }
    const total = (level: number) => {
      const row = renderToStaticMarkup(<SkillsSection c={{ ...c, level }} entries={[mechanic]} save={() => {}} part="skills" />)
        .split('class="skill-name">Computers')[1].split('class="skill-name">')[0]
      return Number(/<b>\+?(-?\d+)/.exec(row)![1])
    }
    for (const [level, bonus] of [[3, 0], [4, 1], [8, 2], [14, 2], [15, 3]]) {
      updateSettings({ testSubjectDatajackScaling: true })
      const scaled = total(level)
      updateSettings({ testSubjectDatajackScaling: false })
      expect(scaled).toBe(total(level) + bonus)
    }
  } finally {
    updateSettings({ testSubjectDatajackScaling: previous })
  }
})

it('omits the Datajack connection control and conditional note', () => {
  const c: Character = { ...base, systems: ['sf2e'], level: 15, className: 'Mechanic',
    augmentations: [{ id: 'datajack', entryId: SUPERIOR_DATAJACK.id, name: SUPERIOR_DATAJACK.name, slot: 'standard' }] }
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={[mechanic, SUPERIOR_DATAJACK]} save={() => {}} part="skills" />)
  expect(html).not.toContain('when accessing a system with the datajack')
  expect(html).not.toContain('Datajack connected')
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, augmentations: [] }} entries={[mechanic, SUPERIOR_DATAJACK]}
    save={() => {}} part="skills" />)).not.toContain('when accessing a system with the datajack')
})

it('always applies Datajack item bonuses without stacking other item bonuses', () => {
  const plushie: ContentEntry = { ...mechanic, id: 'plushie', kind: 'item', name: "Programmer's Plushie (Advanced)" }
  const c: Character = { ...base, systems: ['sf2e'], level: 15, className: 'Mechanic',
    augmentations: [{ id: 'jack', entryId: SUPERIOR_DATAJACK.id, name: SUPERIOR_DATAJACK.name, slot: 'standard' }] }
  const row = (character: Character) => renderToStaticMarkup(
    <SkillsSection c={character} entries={[mechanic, SUPERIOR_DATAJACK, plushie]} save={() => {}} part="skills" />,
  ).split('class="skill-name">Computers')[1].split('class="skill-name">')[0]
  const total = (character: Character) => Number(/<b>\+?(-?\d+)/.exec(row(character))![1])
  expect(total(c)).toBe(total({ ...c, augmentations: [] }) + 3)
  expect(total(c)).toBe(total({ ...c, datajackConnected: false }))
  expect(row(c)).not.toContain('Datajack connected')
  expect(total({ ...c, equipment: [{ name: plushie.name, qty: 1 }] })).toBe(total(c))
  expect(total({ ...c, augmentations: [] })).toBe(total(c) - 3)
})

it('applies Genetic Backup Medicine bonuses without stacking item bonuses', () => {
  const normal: ContentEntry = { ...GREATER_GENETIC_BACKUP, id: 'normal-genetic-backup', name: 'Genetic Backup', source: 'official', level: 13 }
  const medicines: ContentEntry = { ...normal, id: 'medicines', name: 'Marvelous Medicines (Greater)', systems: ['sf2e'] }
  const c: Character = { ...base, systems: ['sf2e'], equipment: [] }
  const entries = [normal, GREATER_GENETIC_BACKUP, medicines]
  const total = (names: string[]) => {
    const character = { ...c, equipment: names.map(name => ({ name, qty: 1 })) }
    const row = renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} part="skills" />)
      .split('class="skill-name">Medicine')[1].split('class="skill-name">')[0]
    return Number(/<b>\+?(-?\d+)/.exec(row)![1])
  }
  expect(total(['Genetic Backup'])).toBe(total([]) + 2)
  expect(total(['Genetic Backup (Greater)'])).toBe(total([]) + 3)
  expect(total(['Genetic Backup (Greater)', 'Marvelous Medicines (Greater)'])).toBe(total([]) + 3)
})

it('applies installed Piloting Interface grade bonuses and preserves the tactical benefit', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic' }
  const row = (character: Character, entries = PILOTING_INTERFACES) => renderToStaticMarkup(
    <SkillsSection c={character} entries={[mechanic, ...entries]} save={() => {}} part="skills" />,
  ).split('class="skill-name">Piloting')[1].split('class="skill-name">')[0]
  const total = (character: Character, entries = PILOTING_INTERFACES) => Number(/<b>\+?(-?\d+)/.exec(row(character, entries))![1])
  const installed = (entry: ContentEntry): Character => ({ ...c,
    augmentations: [{ id: 'interface', entryId: entry.id, name: entry.name, slot: 'standard' }] })
  const [commercial, tactical, advanced] = PILOTING_INTERFACES
  expect(total(installed(commercial))).toBe(total(c) + 1)
  expect(total(installed(tactical))).toBe(total(c) + 2)
  expect(total(installed(advanced))).toBe(total(c) + 3)
  expect(row(installed(tactical))).toContain('Ignore the usual Piloting penalties for Stunt and three-action Drive')
  expect(row(installed(commercial))).not.toContain('Ignore the usual Piloting penalties')
  expect(total(installed(tactical), [{ ...tactical, deleted: true }])).toBe(total(c))
  expect(builder.pilotingEquipmentBonus({ ...installed(tactical), systems: ['pf2e'] }, [tactical])).toBeUndefined()
})

it('applies Piloting Instruments only while installed in worn armor without stacking implants', () => {
  const armor: ContentEntry = { ...mechanic, id: 'armor', kind: 'armor', name: 'Test Armor',
    data: { armor_category: 'Light', upgrade_slots: 1 } }
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic',
    armors: [{ id: armor.id, name: armor.name, potency: 0, resilient: 0, runes: [],
      worn: true, upgrades: [ADVANCED_PILOTING_INSTRUMENTS.id] }] }
  const entries = [mechanic, armor, ADVANCED_PILOTING_INSTRUMENTS, ...PILOTING_INTERFACES]
  const total = (character: Character) => {
    const markup = renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} part="skills" />)
    return Number(/<b>\+?(-?\d+)/.exec(markup.split('class="skill-name">Piloting')[1])![1])
  }
  const baseline = { ...c, armors: [] }
  expect(total(c)).toBe(total(baseline) + 3)
  expect(total({ ...c, augmentations: [{ id: 'interface', entryId: PILOTING_INTERFACES[1].id,
    name: PILOTING_INTERFACES[1].name, slot: 'standard' }] })).toBe(total(c))
})

it('omits specified use toggles from Offense while retaining unrelated ones', () => {
  const removed = ['Rat Retinal HUD', 'Sensor Mask', 'Fire Crystal Beam', 'Slip From Sight', 'Wormhole Warren',
    'Dense Weave Musculature', 'Flying Rocket Punch', 'Uncanny Dash']
  const c: Character = { ...base, level: 20,
    feats: [...removed, "Grandmother's Curse"].map(name => ({ name, type: 'Ancestry Feat', level: 1 })) }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="offense" />)
  for (const name of removed) expect(markup).not.toContain(`${name} used`)
  expect(markup).not.toContain('Rat Retinal HUD</a> daily use')
  expect(markup).toContain('Grandmother&#x27;s Curse used')
})

it("shows Officer's Medical Training using the better Medicine ability and its replacement skill", () => {
  const background: ContentEntry = { ...feyBound, name: 'Medic', data: { skill: 'Medicine' } }
  const c: Character = { ...base, background: 'Medic', abilities: { ...base.abilities, int: 18, wis: 12 },
    feats: [{ name: "Officer's Medical Training", type: 'Class Feat', level: 1, slot: 'class:1:0', choice: 'Sailing Lore' }],
    lores: [{ name: 'Sailing Lore', rank: 0 }] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[background, ranger]} save={() => {}} />)
  expect(markup).toContain('Sailing Lore')
  expect(markup).toContain('You can use Intelligence instead of Wisdom for Medicine checks.')
  expect(withoutRankNotes(markup)).toMatch(/skill-name">Medicine <b>\+7/)
  expect(ranksAt(c, [background, ranger])['Sailing Lore']).toBe(1)
  const choice = renderToStaticMarkup(<FeatChoice c={c} entries={[background, ranger]} save={() => {}} index={0} />)
  expect(choice).not.toContain('replacement skill')
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, lores: [] }} entries={[background, ranger]} save={() => {}} />))
    .toContain('Sailing Lore')
  const betterWisdom = { ...c, abilities: { ...c.abilities, int: 10, wis: 18 } }
  expect(withoutRankNotes(renderToStaticMarkup(<SkillsSection c={betterWisdom} entries={[background, ranger]} save={() => {}} />)))
    .toMatch(/skill-name">Medicine <b>\+7/)
})

it('shows Pain Tolerance resistance and conditional save bonus without increasing ordinary saves', () => {
  const c: Character = { ...base, level: 7, feats: [{ name: 'Pain Tolerance', type: 'Class Feat', level: 6, slot: 'class:6:0' }] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />)
  expect(markup).toContain('Mental 3</span>')
  expect(markup).toContain('aria-label="Pain Tolerance note"')
  expect(markup).toContain('+12 against effects that would make you clumsy, drained, or enfeebled (+1 circumstance).')
  expect(defenseSummary(c, [ranger])).toEqual(defenseSummary({ ...c, feats: [] }, [ranger]))
  const before = renderToStaticMarkup(<SkillsSection c={{ ...c, level: 5 }} entries={[ranger]} save={() => {}} part="defense" />)
  expect(before).not.toContain('Pain Tolerance')
})

it('shows Round Ears and Earned Glory conditions without applying Impersonate bonuses to ordinary Deception', () => {
  const c: Character = { ...base, feats: ['Round Ears', 'Earned Glory'].map(name =>
    ({ name, type: 'Ancestry Feat', level: 1 })) }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  expect(markup).toContain('to Impersonate someone who is not aiuvarin (+4 circumstance)')
  expect(markup).toContain('critical failure becomes a failure (Impressive Performance)')
  expect(withoutRankNotes(markup)).toMatch(/skill-name">Deception <b>\+3/)
})

it('shows Ysoki conditional bonuses without applying them to ordinary totals', () => {
  const c: Character = { ...base, level: 7, feats: ['Radiation Resistant', 'Tinkering Fingers', 'Extended Family']
    .map(name => ({ name, type: 'Ancestry Feat', level: 1 })) }
  const skills = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />)
  expect(skills).toContain('Repair without a toolkit without the penalty')
  expect(skills).toContain('Make an Impression or Request against ysoki')
  expect(defense).toContain('Poison 7<button')
  expect(defense).toContain('Poison resistance applies only to damage from radiation effects.')
  expect(defense).toContain('+12 against radiation effects (+1 circumstance).')
  expect(defenseSummary(c, [ranger])).toEqual(defenseSummary({ ...c, feats: [] }, [ranger]))
})

it('shows Goblin Radioactive Resistance only for radiation damage and saves', () => {
  const c: Character = { ...base, systems: ['sf2e'], level: 7,
    feats: [{ name: 'Radioactive Resistance', type: 'Ancestry Feat', level: 1 }] }
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />)
  expect(defense).toContain('Fire 3<button')
  expect(defense).toContain('Poison 3<button')
  expect(defense).toContain('Fire and poison resistance applies only to damage from radiation effects.')
  expect(defense).toContain('against radiation effects (+1 circumstance).')
  expect(defenseSummary(c, [ranger])).toEqual(defenseSummary({ ...c, feats: [] }, [ranger]))
  expect(builder.resistances({ ...c, feats: [{ ...c.feats[0], takenLevel: 9 }] }, [ranger])
    .some(resistance => resistance.source === 'Radioactive Resistance')).toBe(false)
})

it('shows situational feat bonuses with totals without changing ordinary totals', () => {
  const c: Character = { ...base, level: 7, feats: ['Diamond Soul', 'Elven Verve', 'Elven Instincts']
    .map(name => ({ name, type: 'Ancestry Feat', level: 1 })) }
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />)
  const plain = defenseSummary({ ...c, feats: [] }, [ranger])
  expect(defense).toContain('against magic (+1 status).')
  expect(defense).toContain('immobilized, paralyzed, or slowed conditions (+1 circumstance).')
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="senses" />)).toContain('on Perception checks attempted as initiative rolls (+2 circumstance).')
  expect(defenseSummary(c, [ranger])).toEqual(plain)
})

it('displays Skill Download temporarily without changing permanent proficiency', () => {
  const c: Character = { ...base, level: 17, feats: [{ name: 'Skill Download', type: 'Ancestry Feat', level: 1, choice: 'Acrobatics' }] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  expect(markup).not.toContain('Skill Download skill')
  expect(markup).toContain('title="Skill Download: temporary proficiency"')
  expect(markup).toContain('Temporary proficiency until daily preparations')
  expect(markup).toMatch(/skill-name">Acrobatics <b>\+23/)
  expect(ranksAt(c, [ranger]).Acrobatics ?? 0).toBe(0)
  expect(builder.skillDownload({ ...c, level: 9 }, [ranger])).toEqual({ skill: 'Acrobatics', rank: 2 })
  expect(builder.skillDownload({ ...c, level: 1 }, [ranger])).toEqual({ skill: 'Acrobatics', rank: 1 })
  expect(builder.skillDownload({ ...c, feats: [] }, [ranger])).toBeUndefined()
})

it('does not show Machine Heart or Grandmother’s Favorite usage toggles', () => {
  const c: Character = { ...base, level: 17, dailyFeatUses: { 'Machine Heart': true, 'Sensor Mask': true },
    feats: [{ name: 'Machine Heart', type: 'Ancestry Feat', level: 17 },
      { name: "Grandmother's Favorite", type: 'Ancestry Feat', level: 17 },
      { name: 'Sensor Mask', type: 'Ancestry Feat', level: 9 },
      { name: 'Fire Crystal Beam', type: 'Ancestry Feat', level: 17 }] }
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="defense" />)
  expect(defense).not.toContain('Machine Heart used')
  expect(defense).not.toContain('Grandmother&#x27;s Favorite used')
  const offense = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="offense" />)
  expect(offense).not.toContain('Sensor Mask used')
  expect(offense).not.toContain('Fire Crystal Beam used')
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, level: 8 }} entries={[]} save={() => {}} part="offense" />))
    .not.toContain('Sensor Mask used')
})

it('tracks hourly Ysoki and Cyborg actions without granting them below their feat level', () => {
  const c: Character = { ...base, level: 13, hourlyFeatUses: { 'Uncanny Dash': true }, feats: [
    { name: 'Uncanny Dash', type: 'Ancestry Feat', level: 9 },
    { name: "Grandmother's Curse", type: 'Ancestry Feat', level: 9 },
    { name: 'Wormhole Warren', type: 'Ancestry Feat', level: 17 },
  ] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="offense" />)
  expect(markup).not.toContain('Uncanny Dash used')
  expect(markup).toContain('Grandmother&#x27;s Curse used')
  expect(markup).toContain('Once per hour. Clear after an hour has passed.')
  expect(markup).not.toContain('Wormhole Warren used')
})

it('uses the standard feat skill picker for Memories of Valor without changing permanent ranks', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic', ancestry: 'Vesk', heritage: 'Enshrined Vesk',
    level: 9, feats: [{ name: 'Memories of Valor', type: 'Ancestry Feat', level: 9 }] }
  const options = builder.featChoiceOptions('Memories of Valor', c, [mechanic], 'ancestry:9:0', 0)
  expect(options).toContain('Nature')
  expect(options).toContain('Computers')
  expect(builder.featChoiceOptions('Memories of Valor', { ...c, rankOverrides: { Nature: 3 } }, [mechanic], 'ancestry:9:0', 0))
    .not.toContain('Nature')
  let saved: Partial<Character> | undefined
  const picker = FeatChoice({ c, entries: [mechanic], save: patch => { saved = patch }, index: 0 })
  expect(renderToStaticMarkup(picker)).toContain('Memories of Valor skill')
  expect(renderToStaticMarkup(picker)).toContain('Nature')
  if (!isValidElement<Record<string, unknown>>(picker)) throw new Error('Expected Memories of Valor picker')
  ;(picker.props.onChange as (event: { target: { value: string } }) => void)({ target: { value: 'Nature' } })
  expect(saved?.feats?.[0].choice).toBe('Nature')
  const selected = { ...c, feats: [{ ...c.feats[0], choice: 'Nature' }] }
  const markup = renderToStaticMarkup(<SkillsSection c={selected} entries={[mechanic]} save={() => {}} />)
  expect(markup).toContain("Once per day, use one action to increase this skill&#x27;s proficiency")
  expect(markup).toContain('Memories of Valor used')
  expect(ranksAt(selected, [mechanic]).Nature).toBe(ranksAt(c, [mechanic]).Nature)
  expect(skillRankBudget(selected, [mechanic])).toEqual(skillRankBudget(c, [mechanic]))
  const hourly = { ...selected, level: 13, feats: [...selected.feats, { name: 'No Memory Left Behind', type: 'Ancestry Feat', level: 13 }] }
  expect(renderToStaticMarkup(<SkillsSection c={hourly} entries={[mechanic]} save={() => {}} />))
    .toContain('Once per hour, use one action')
})

it('allows permanent training in a downloaded skill without treating temporary rank as an increase', () => {
  let c: Character = { ...base, level: 9, skillPicks: [], feats: [
    { name: 'Skill Download', type: 'Ancestry Feat', level: 1, choice: 'Acrobatics' },
  ] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  expect(findButtons(tree()).get('Acrobatics Expert')!.disabled).toBe(false)
  ;(findButtons(tree()).get('Acrobatics Trained')!.onClick as () => void)()
  expect(c.skillPicks).toContain('Acrobatics')
  expect(ranksAt(c, [ranger]).Acrobatics).toBe(1)
  expect(findButtons(tree()).get('Acrobatics Expert')!.disabled).toBe(false)
})

it('shows subclass-granted Lore as a trained skill without an Additional Lore feat', () => {
  const c: Character = { ...base, className: 'Investigator', subclass: 'Empiricism',
    subclassSkillChoices: { 'Investigator:Empiricism': 'Lore', 'Investigator:Empiricism:lore': 'Sailing Lore' } }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} />)
  expect(markup).toContain('Sailing Lore')
  expect(ranksAt(c, [])['Sailing Lore']).toBe(1)
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, subclass: 'Forensic Medicine' }} entries={[]} save={() => {}} />))
    .not.toContain('aria-label="Sailing Lore proficiency"')
})

it('applies clan dagger filigree skill bonuses and marks conditional bonuses separately', () => {
  const c: Character = { ...base, level: 11,
    weapons: [{ id: 'dagger', name: 'Clan Dagger', potency: 0, striking: 0, runes: [], stowed: true }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} />)
  const markup = render(c)
  expect(markup).toMatch(/skill-name">Athletics <b>\+2/)
  expect(markup).toMatch(/skill-name">Diplomacy <b>\+2/)
  expect(markup).toMatch(/skill-name">Society <b>\+2/)
  expect(markup).toContain('to Coerce (+2 item bonus).')
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="senses" />))
    .toContain('to Sense Motive (+2 item bonus).')
  expect(render({ ...c, level: 4 })).not.toContain('Clan dagger filigree')
  expect(render({ ...c, weapons: [] })).not.toContain('Clan dagger filigree')
})

it('skips skill allocation calculations in offense and defense', () => {
  const budget = vi.spyOn(builder, 'skillRankBudget')
  try {
    for (const part of ['offense', 'defense', 'senses'] as const) {
      renderToStaticMarkup(<SkillsSection c={base} entries={[ranger]} save={() => {}} part={part} />)
    }
    expect(budget).not.toHaveBeenCalled()
    renderToStaticMarkup(<SkillsSection c={base} entries={[ranger]} save={() => {}} />)
    expect(budget).toHaveBeenCalled()
  } finally {
    budget.mockRestore()
  }
})

it('keeps the primary Mastermind skill choice in Skills', () => {
  const c: Character = { ...base, className: 'Rogue', subclass: 'Mastermind', rogueRacketSkills: { Mastermind: 'Religion' } }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} />)
  expect(markup).toContain('aria-label="Mastermind racket skill"')
  expect(markup).toContain('<option selected="">Religion</option>')
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="defense" />))
    .not.toContain('aria-label="Mastermind racket skill"')
})

it('automatically refunds redundant training while preserving conditional alternate grants', () => {
  const c: Character = { ...base, level: 5, skillPicks: ['Nature', 'Survival'] }
  expect(skillRankBudget(c, [ranger]).trained).toBe(3)
  expect(skillRankBudget({ ...c, className: undefined }, [ranger]).trained).toBe(0)
  const sf: Character = { ...base, systems: ['sf2e'], ancestry: 'Elf', skillPicks: ['Society'], feats: [
    { name: 'Cite the Deep Lore', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0', choice: 'Medicine' },
  ] }
  const sfRanger: ContentEntry = { ...ranger, systems: ['sf2e'] }
  expect(skillRankBudget(sf, [sfRanger]).trained).toBe(3)
  expect(ranksAt(sf, [sfRanger]).Medicine).toBe(1)
  expect(skillRankBudget({ ...sf, feats: [] }, [sfRanger]).trained).toBe(3)
})

it('locks Mission Lore proficiency to trained or expert based on legendary Society', () => {
  const c: Character = { ...base, systems: ['sf2e'], className: 'Mystic', level: 20, skillPicks: ['Society'],
    rankOverrides: { Society: 4, 'Mission Lore': 4 },
    feats: [{ name: 'Mission Briefing', type: 'Archetype Feat', level: 4, slot: 'archetype:4:0' }] }
  expect(ranksAt(c, [])).toMatchObject({ Society: 4, 'Mission Lore': 2 })
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} />)
  expect(markup).toContain('title="Mission Briefing sets this rank from your Society proficiency"')
  expect(markup).toContain('aria-label="Mission Lore Expert" disabled=""')
  expect(markup).toContain('aria-label="Mission Lore Legendary" disabled=""')
  expect(markup).toContain('aria-label="Mission Briefing note"')
  expect(markup).toContain('Legendary Society increases Mission Lore to expert.')
  const master = { ...c, rankOverrides: { Society: 3 } }
  for (const character of [master, c]) {
    const society = renderToStaticMarkup(<SkillsSection c={character} entries={[]} save={() => {}} />)
    expect(society).toMatch(/aria-label="Society Master"[^>]*>M<\/button><\/span>/)
    expect(society).toMatch(/aria-label="Society Legendary"[^>]*>L<\/button><button[^>]*aria-label="Mission Briefing note"/)
  }
  expect(renderToStaticMarkup(<SkillsSection c={{ ...master, feats: [] }} entries={[]} save={() => {}} />))
    .not.toContain('aria-label="Mission Briefing note"')
})

it('grants elf feat skills or provides replacement training in Skills without double counting', () => {
  const feats = ['Cite the Deep Lore', "Diplomat's Facade"].map(name =>
    ({ name, type: 'Ancestry Feat', level: 1, slot: `ancestry:1:${name}` }))
  const c: Character = { ...base, systems: ['sf2e'], ancestry: 'Elf', feats }
  const sfRanger: ContentEntry = { ...ranger, systems: ['sf2e'] }
  expect(ranksAt(c, [sfRanger])).toMatchObject({ Society: 1, Deception: 1 })
  expect(skillRankBudget(c, [sfRanger]).trained).toBe(4)
  const background: ContentEntry = { ...feyBound, systems: ['sf2e'], name: 'Diplomat', data: { skill: 'Society, Deception' } }
  const duplicates = { ...c, background: background.name }
  expect(skillRankBudget(duplicates, [sfRanger, background]).trained).toBe(6)
  expect(skillRankBudget({ ...c, skillPicks: ['Society', 'Deception'] }, [sfRanger]).trained).toBe(4)
  expect(skillRankBudget({ ...duplicates, skillPicks: ['Acrobatics', 'Medicine'] }, [sfRanger, background]).trained).toBe(4)
  expect(skillRankBudget({ ...duplicates, level: 0 }, [sfRanger, background]).trained).toBe(4)
  let edited = duplicates
  const tree = () => SkillsSection({ c: edited, entries: [sfRanger, background], save: patch => { edited = { ...edited, ...patch } } })
  expect(renderToStaticMarkup(tree())).toContain('<b>T</b>6')
  ;(findButtons(tree()).get('Acrobatics Trained')!.onClick as () => void)()
  ;(findButtons(tree()).get('Medicine Trained')!.onClick as () => void)()
  expect(edited.skillPicks).toEqual(['Acrobatics', 'Medicine'])
  expect(renderToStaticMarkup(tree())).toContain('<b>T</b>4')
})

it.each([
  ['Broken Hand Technique', 'Athletics', 'sf2e', 'Orc'],
  ['Spelunker', 'Acrobatics', 'sf2e', 'Orc'],
  ['Cite the Deep Lore', 'Society', 'sf2e', 'Elf'],
  ["Diplomat's Facade", 'Deception', 'sf2e', 'Elf'],
  ['Eye for Treasure', 'Crafting', 'pf2e', 'Dwarf'],
  ["Officer's Medical Training", 'Medicine', 'pf2e', 'Human'],
  ['Shiny', 'Performance', 'sf2e', 'Human'],
] as const)('puts %s replacement training in Skills', (name, skill, system, ancestry) => {
  const klass: ContentEntry = { ...ranger, systems: [system] }
  const background: ContentEntry = { ...feyBound, systems: [system], name: 'Training', data: { skill } }
  const feat = { name, type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0' }
  const untrained: Character = { ...base, systems: [system], ancestry, feats: [feat] }
  expect(ranksAt(untrained, [klass])[skill]).toBe(1)
  expect(skillRankBudget(untrained, [klass]).trained).toBe(4)
  expect(skillRankBudget({ ...untrained, skillPicks: [skill] }, [klass]).trained).toBe(4)
  let c: Character = { ...untrained, background: 'Training' }
  const entries = [klass, background]
  expect(skillRankBudget(c, entries).trained).toBe(5)
  expect(renderToStaticMarkup(<FeatChoice c={c} entries={entries} index={0} save={() => {}} />)).toBe('')
  const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
  ;(findButtons(tree()).get('Thievery Trained')!.onClick as () => void)()
  expect(c.skillPicks).toEqual(['Thievery'])
  expect(ranksAt(c, entries).Thievery).toBe(1)
  expect(skillRankBudget(c, entries).trained).toBe(4)
  expect(skillRankBudget({ ...c, level: 0 }, entries).trained).toBe(3)
})

it('adds Spelunker replacement training through Adopted Ancestry in Skills', () => {
  const klass: ContentEntry = { ...ranger, systems: ['sf2e'] }
  const background: ContentEntry = { ...feyBound, systems: ['sf2e'], name: 'Training', data: { skill: 'Acrobatics' } }
  let c: Character = { ...base, systems: ['sf2e'], ancestry: 'Human',
    feats: [
      { name: 'Adopted Ancestry', type: 'General Feat', level: 1, choice: 'Orc' },
      { name: 'Spelunker', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0' },
    ] }
  expect(ranksAt(c, [klass]).Acrobatics).toBe(1)
  expect(skillRankBudget(c, [klass]).trained).toBe(4)
  c = { ...c, background: 'Training' }
  const entries = [klass, background]
  expect(skillRankBudget(c, entries).trained).toBe(5)
  const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
  ;(findButtons(tree()).get('Thievery Trained')!.onClick as () => void)()
  expect(c.skillPicks).toEqual(['Thievery'])
  expect(ranksAt(c, entries).Thievery).toBe(1)
  expect(skillRankBudget(c, entries).trained).toBe(4)
})

it('migrates saved replacement skills into ordinary picks when editing Skills', () => {
  const klass: ContentEntry = { ...ranger, systems: ['sf2e'] }
  let c: Character = { ...base, systems: ['sf2e'], ancestry: 'Orc', skillPicks: ['Athletics'],
    feats: [{ name: 'Broken Hand Technique', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0', choice: 'Medicine' }] }
  const tree = () => SkillsSection({ c, entries: [klass], save: patch => { c = { ...c, ...patch } } })
  expect(findButtons(tree()).get('Medicine Trained')?.['aria-pressed']).toBe(true)
  ;(findButtons(tree()).get('Medicine Trained')!.onClick as () => void)()
  expect(c.feats[0].choice).toBeUndefined()
  expect(c.skillPicks).toEqual(['Athletics'])
  expect(ranksAt(c, [klass]).Medicine ?? 0).toBe(0)
  expect(skillRankBudget(c, [klass]).trained).toBe(4)
})

it('consolidates multiple Dwarven Lore replacements without losing saved choices', () => {
  const background: ContentEntry = { ...feyBound, name: 'Training', data: { skill: 'Crafting, Religion' } }
  let c: Character = { ...base, ancestry: 'Dwarf', background: 'Training',
    feats: [{ name: 'Dwarven Lore', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0', replacements: ['Society', 'Athletics'] }] }
  const entries = [ranger, background]
  const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
  expect(findButtons(tree()).get('Society Trained')?.['aria-pressed']).toBe(true)
  expect(findButtons(tree()).get('Athletics Trained')?.['aria-pressed']).toBe(true)
  ;(findButtons(tree()).get('Thievery Trained')!.onClick as () => void)()
  expect(c.feats[0].replacements).toBeUndefined()
  expect(c.skillPicks).toEqual(['Society', 'Athletics', 'Thievery'])
  expect(skillRankBudget(c, entries).trained).toBe(3)
})

it('preserves saved Lore and warmask replacement training when Skills are edited', () => {
  const background: ContentEntry = { ...feyBound, name: 'Medic', data: { skill: 'Medicine' } }
  let officer: Character = { ...base, background: 'Medic', feats: [
    { name: "Officer's Medical Training", type: 'Class Feat', level: 1, choice: 'Sailing Lore' },
  ] }
  const officerTree = () => SkillsSection({ c: officer, entries: [ranger, background], save: patch => { officer = { ...officer, ...patch } } })
  expect(findButtons(officerTree()).get('Sailing Lore Trained')?.['aria-pressed']).toBe(true)
  ;(findButtons(officerTree()).get('Thievery Trained')!.onClick as () => void)()
  expect(officer.feats[0].choice).toBeUndefined()
  expect(officer.skillPicks).toEqual(['Sailing Lore', 'Thievery'])
  expect(officer.lores).toContainEqual({ name: 'Sailing Lore', rank: 0 })
  expect(ranksAt(officer, [ranger, background])['Sailing Lore']).toBe(1)

  let orc: Character = { ...base, ancestry: 'Orc', skillPicks: ['Religion'], warmask: { alternateSkill: 'Medicine' },
    feats: [{ name: 'Orc Warmask', type: 'Ancestry Feat', level: 1, choice: 'The Gods' }] }
  const warmaskTree = () => SkillsSection({ c: orc, entries: [ranger], save: patch => { orc = { ...orc, ...patch } } })
  ;(findButtons(warmaskTree()).get('Thievery Trained')!.onClick as () => void)()
  expect(orc.feats[0].choice).toBe('The Gods')
  expect(orc.warmask?.alternateSkill).toBeUndefined()
  expect(orc.skillPicks).toEqual(['Religion', 'Medicine', 'Thievery'])
  expect(ranksAt(orc, [ranger]).Medicine).toBe(1)
})

it('keeps replacement training available for stale saved choices', () => {
  const background: ContentEntry = { ...feyBound, name: 'Medic', data: { skill: 'Medicine, Society' } }
  const c: Character = { ...base, background: 'Medic', feats: [
    { name: "Officer's Medical Training", type: 'Class Feat', level: 1, choice: 'Society' },
  ] }
  expect(skillRankBudget(c, [ranger, background]).trained).toBe(5)
})

it('spends the Pathfinder Agent expert token using ordinary skill controls at level 2', () => {
  const previous = getSettings().pathfinderAgent
  updateSettings({ pathfinderAgent: true })
  onTestFinished(() => updateSettings({ pathfinderAgent: previous }))
  let c: Character = { ...base, systems: ['pf2e'], className: 'Fighter', level: 2, skillPicks: ['Athletics'] }
  const tree = () => SkillsSection({ c, entries: [], save: patch => { c = { ...c, ...patch } } })
  expect(skillRankBudget(c, []).expert).toBe(1)
  expect(findButtons(tree()).get('Athletics Expert')?.disabled).toBe(false)
  expect(findButtons(tree()).get('Acrobatics Expert')?.disabled).toBe(true)
  ;(findButtons(tree()).get('Athletics Expert')!.onClick as () => void)()
  expect(c.skillIncreases?.['pathfinder-agent-expert']).toBe('Athletics')
  expect(ranksAt(c, []).Athletics).toBe(2)
  expect(skillRankBudget(c, []).expert).toBe(0)
  ;(findButtons(tree()).get('Athletics Expert')!.onClick as () => void)()
  expect(ranksAt(c, []).Athletics).toBe(1)
  expect(skillRankBudget(c, []).expert).toBe(1)
})

it.each([false, true])('spends Augmentation Surgeon replacement expert token through skill controls (conversion %s)', conversion => {
  const previous = getSettings().skillTokenConversion
  updateSettings({ skillTokenConversion: conversion })
  onTestFinished(() => updateSettings({ skillTokenConversion: previous }))
  let c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic', level: 6,
    feats: [{ name: 'Augmentation Surgeon', type: 'Archetype Feat', level: 6 }],
    skillPicks: ['Medicine', 'Athletics'], skillIncreases: { 3: 'Medicine' } }
  const tree = () => SkillsSection({ c, entries: [mechanic], save: patch => { c = { ...c, ...patch } } })
  const before = skillRankBudget(c, [mechanic]).expert
  expect(findButtons(tree()).get('Athletics Expert')?.disabled).toBe(false)
  ;(findButtons(tree()).get('Athletics Expert')!.onClick as () => void)()
  expect(c.skillIncreases?.['augmentation-surgeon-expert']).toBe('Athletics')
  expect(ranksAt(c, [mechanic]).Athletics).toBe(2)
  expect(skillRankBudget(c, [mechanic]).expert).toBe(before - 1)
})

it.each([false, true])('spends Greenwatch replacement expert token through skill controls (conversion %s)', conversion => {
  const previous = getSettings().skillTokenConversion
  updateSettings({ skillTokenConversion: conversion })
  onTestFinished(() => updateSettings({ skillTokenConversion: previous }))
  let c: Character = { ...base, systems: ['pf2e'], className: 'Ranger', level: 4,
    feats: [{ name: 'Greenwatch Initiate', type: 'Class Feat', level: 4, slot: 'class:4:0' }],
    skillPicks: ['Survival', 'Athletics'], skillIncreases: { 3: 'Survival' } }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  const before = skillRankBudget(c, [ranger]).expert
  expect(findButtons(tree()).get('Athletics Expert')?.disabled).toBe(false)
  ;(findButtons(tree()).get('Athletics Expert')!.onClick as () => void)()
  expect(c.skillIncreases?.['greenwatch-expert']).toBe('Athletics')
  expect(ranksAt(c, [ranger]).Athletics).toBe(2)
  expect(skillRankBudget(c, [ranger]).expert).toBe(before - 1)
})

it('preserves a previously selected Pathfinder Agent skill as a refundable expert token', () => {
  const previous = getSettings().pathfinderAgent
  updateSettings({ pathfinderAgent: true })
  onTestFinished(() => updateSettings({ pathfinderAgent: previous }))
  let c: Character = { ...base, systems: ['pf2e'], className: 'Fighter', level: 2, skillPicks: ['Athletics'],
    automaticFeatChoices: { [JSON.stringify(['Pathfinder Agent Dedication', 'Skill'])]: 'Athletics' } }
  const tree = () => SkillsSection({ c, entries: [], save: patch => { c = { ...c, ...patch } } })
  expect(ranksAt(c, []).Athletics).toBe(2)
  expect(skillRankBudget(c, []).expert).toBe(0)
  ;(findButtons(tree()).get('Athletics Expert')!.onClick as () => void)()
  expect(ranksAt(c, []).Athletics).toBe(1)
  expect(skillRankBudget(c, []).expert).toBe(1)
})

it("uses regular skill controls for both Officer's Education selections", () => {
  let c: Character = { ...base, level: 12, skillPicks: ['Athletics', 'Society'],
    feats: [
      { name: "Officer's Education", type: 'Class Feat', level: 8, slot: 'class:8:0' },
      { name: "Officer's Education", type: 'Class Feat', level: 8, slot: 'class:12:0' },
    ] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  expect(skillRankBudget(c, [ranger])).toMatchObject({ trained: 6, expert: 4 })
  ;(findButtons(tree()).get('Medicine Trained')!.onClick as () => void)()
  ;(findButtons(tree()).get('Athletics Expert')!.onClick as () => void)()
  ;(findButtons(tree()).get('Society Expert')!.onClick as () => void)()
  expect(c.skillIncreases).toMatchObject({
    'officer-education:class:8:0': 'Athletics', 'officer-education:class:12:0': 'Society',
  })
  expect(ranksAt(c, [ranger])).toMatchObject({ Athletics: 2, Society: 2, Medicine: 1 })
  ;(findButtons(tree()).get('Athletics Expert')!.onClick as () => void)()
  expect(ranksAt(c, [ranger]).Athletics).toBe(1)
  expect(skillRankBudget(c, [ranger]).expert).toBe(3)
})

it("spends Mechanic's Ingenuity increases through the ordinary skill array", () => {
  const mechanic: ContentEntry = { ...ranger, name: 'Mechanic', systems: ['sf2e'],
    data: { skill_proficiency: 'Trained in Computers, Trained in Crafting, Trained in a number of additional skills equal to 2 plus your Intelligence modifier' } }
  let c: Character = { ...base, systems: ['sf2e'], className: 'Mechanic', level: 7, skillPicks: ['Athletics'] }
  const tree = () => SkillsSection({ c, entries: [mechanic], save: patch => { c = { ...c, ...patch } } })
  ;(findButtons(tree()).get('Computers Expert')!.onClick as () => void)()
  ;(findButtons(tree()).get('Computers Master')!.onClick as () => void)()
  ;(findButtons(tree()).get('Athletics Expert')!.onClick as () => void)()
  expect(c.skillIncreases).toMatchObject({ 'mechanic-ingenuity:3': 'Computers', 'mechanic-ingenuity:7': 'Computers', 3: 'Athletics' })
  expect(ranksAt(c, [mechanic])).toMatchObject({ Computers: 3, Crafting: 1, Athletics: 2 })
  expect(ranksAt({ ...c, level: 2 }, [mechanic])).toMatchObject({ Computers: 1, Crafting: 1 })
  expect(ranksAt({ ...c, className: 'Ranger' }, [mechanic]).Computers ?? 0).toBe(0)
  ;(findButtons(tree()).get('Computers Master')!.onClick as () => void)()
  expect(c.skillIncreases?.['mechanic-ingenuity:7']).toBeUndefined()
})

it('adds regular trained and expert selections for longevity feats', () => {
  let c: Character = { ...base, level: 9, ancestry: 'Elf', skillPicks: ['Athletics'],
    feats: [
      { name: 'Ancestral Longevity', type: 'Ancestry Feat', level: 5, slot: 'ancestry:5:0' },
      { name: 'Expert Longevity', type: 'Ancestry Feat', level: 9, slot: 'ancestry:9:0' },
    ] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  expect(skillRankBudget(c, [ranger])).toMatchObject({ trained: 4, expert: 3 })
  expect(renderToStaticMarkup(tree())).not.toContain('Daily T')
  expect(renderToStaticMarkup(tree())).not.toContain('Daily E')
  ;(findButtons(tree()).get('Society Trained')!.onClick as () => void)()
  ;(findButtons(tree()).get('Society Expert')!.onClick as () => void)()
  expect(ranksAt(c, [ranger]).Society).toBe(2)
  expect(c.skillIncreases?.[builder.LONGEVITY_EXPERT_SLOT]).toBe('Society')
  expect(skillRankBudget(c, [ranger])).toMatchObject({ trained: 3, expert: 2 })
  ;(findButtons(tree()).get('Society Expert')!.onClick as () => void)()
  expect(ranksAt(c, [ranger]).Society).toBe(1)
  expect(skillRankBudget(c, [ranger]).expert).toBe(3)
  expect(skillRankBudget({ ...c, level: 4 }, [ranger]).trained).toBe(2)
  expect(skillRankBudget({ ...c, level: 8 }, [ranger]).expert).toBe(2)
})

it('grants Expert Longevity its own expert skill increase without Ancestral Longevity', () => {
  let c: Character = { ...base, level: 9, ancestry: 'Elf', skillPicks: ['Athletics'],
    feats: [{ name: 'Expert Longevity', type: 'Ancestry Feat', level: 9, slot: 'ancestry:9:0' }] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  expect(skillRankBudget(c, [ranger]).expert).toBe(3)
  ;(findButtons(tree()).get('Society Trained')!.onClick as () => void)()
  ;(findButtons(tree()).get('Society Expert')!.onClick as () => void)()
  expect(c.skillIncreases?.[builder.LONGEVITY_EXPERT_SLOT]).toBe('Society')
  expect(ranksAt(c, [ranger]).Society).toBe(2)
})

it('preserves legacy longevity choices and migrates them when editing skills', () => {
  let c: Character = { ...base, level: 9, ancestry: 'Elf', skillPicks: ['Athletics'],
    feats: [
      { name: 'Ancestral Longevity', type: 'Ancestry Feat', level: 5, slot: 'ancestry:5:0', choice: 'Acrobatics' },
      { name: 'Expert Longevity', type: 'Ancestry Feat', level: 9, slot: 'ancestry:9:0', choice: 'Athletics' },
    ] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  expect(ranksAt(c, [ranger])).toMatchObject({ Acrobatics: 1, Athletics: 2 })
  expect(skillRankBudget(c, [ranger])).toMatchObject({ trained: 3, expert: 2 })
  expect(findButtons(tree()).get('Acrobatics Trained')?.['aria-pressed']).toBe(true)
  expect(findButtons(tree()).get('Athletics Expert')?.['aria-pressed']).toBe(true)
  ;(findButtons(tree()).get('Medicine Trained')!.onClick as () => void)()
  expect(c.feats.map(feat => feat.choice)).toEqual([undefined, undefined])
  expect(c.skillPicks).toEqual(['Athletics', 'Acrobatics', 'Medicine'])
  expect(c.skillIncreases?.[builder.LONGEVITY_EXPERT_SLOT]).toBe('Athletics')
  expect(ranksAt(c, [ranger])).toMatchObject({ Acrobatics: 1, Athletics: 2, Medicine: 1 })
})

it('uses the extra expert selection before later master increases without granting master itself', () => {
  let c: Character = { ...base, level: 9, ancestry: 'Elf', skillPicks: ['Athletics', 'Society', 'Medicine'],
    skillIncreases: { 3: 'Athletics', 5: 'Society', 7: 'Medicine' }, feats: [
      { name: 'Ancestral Longevity', type: 'Ancestry Feat', level: 5, slot: 'ancestry:5:0' },
      { name: 'Expert Longevity', type: 'Ancestry Feat', level: 9, slot: 'ancestry:9:0' },
    ] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  expect(findButtons(tree()).get('Nature Master')?.disabled).toBe(false)
  ;(findButtons(tree()).get('Nature Master')!.onClick as () => void)()
  expect(c.skillIncreases).toMatchObject({ [builder.LONGEVITY_EXPERT_SLOT]: 'Nature', 9: 'Nature' })
  expect(ranksAt(c, [ranger]).Nature).toBe(3)
  expect(ranksAt({ ...c, level: 8 }, [ranger]).Nature).toBe(1)
  expect(skillRankBudget(c, [ranger])).toMatchObject({ expert: 0, master: 0 })
})

it('restores spent training when overlapping grants disappear without removing saved picks', () => {
  const c: Character = { ...base, level: 5, skillPicks: ['Nature', 'Society', 'Survival'] }
  const background: ContentEntry = { ...feyBound, name: 'Scholar', data: { skill: 'Society' } }
  expect(skillRankBudget({ ...c, background: background.name }, [ranger, background]).trained).toBe(3)
  expect(skillRankBudget({ ...c, background: undefined }, [ranger, background]).trained).toBe(2)
  expect(skillRankBudget({ ...c, className: undefined, background: background.name }, [ranger, background]).trained).toBe(0)
  expect(c.skillPicks).toEqual(['Nature', 'Society', 'Survival'])
})

it('keeps Toughness contribution in a note without changing the HP total', () => {
  const c: Character = { ...base, level: 20, ancestry: 'Human', abilities: { ...base.abilities, con: 20 },
    feats: [{ name: 'Toughness', type: 'General Feat', level: 1, slot: 'general:3:0' }] }
  const entries: ContentEntry[] = [{ ...ranger, data: { ...ranger.data, hp: 10 } },
    { ...ranger, id: 'human', kind: 'ancestry', name: 'Human', data: { hp: 8 } }]
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={entries} save={() => {}} part="defense" />)
  expect(markup).toContain('328<button')
  expect(markup).toContain('aria-label="Hit Points note"')
  expect(markup).toContain('+20 Toughness (Hit Points)')
  expect(markup).not.toContain('<small> (+20 Toughness)</small>')
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, feats: [] }} entries={entries} save={() => {}} part="defense" />))
    .not.toContain('Toughness')
})

it('shows only the highest resistance for each damage type', () => {
  const fire5: ContentEntry = { ...ranger, id: 'fire5', kind: 'feat', name: 'Fire Guard', data: { resistances: 'fire=5' } }
  const fire10: ContentEntry = { ...fire5, id: 'fire10', name: 'Fire Ward', data: { resistances: 'fire=10' } }
  const c: Character = { ...base, feats: [fire5, fire10].map(entry => ({ name: entry.name, type: 'Ancestry Feat', level: 1 })) }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[fire5, fire10]} save={() => {}} part="defense" />)
  expect(markup).toContain('Fire 10</span>')
  expect(markup).not.toContain('aria-label="Fire Ward note"')
  expect(markup).not.toContain('Fire Guard')
})

it.each([5, 3, 1])('groups radiation-only resistance under general fire resistance %i', value => {
  const fire: ContentEntry = { ...ranger, id: 'fire-guard', systems: ['sf2e'], kind: 'feat', name: 'Fire Guard', data: { resistances: `fire=${value}` } }
  const c: Character = { ...base, systems: ['sf2e'], level: 7, feats: [
    { name: fire.name, type: 'Ancestry Feat', level: 1 },
    { name: 'Radioactive Resistance', type: 'Ancestry Feat', level: 1 },
  ] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[fire]} save={() => {}} part="defense" />)
  expect(markup).toContain(`Fire ${value}${value < 3 ? '<button' : '</span>'}`)
  expect(markup).not.toContain(', Fire 3<button')
  if (value < 3) expect(markup).toContain('Grants Fire (radiation only) resistance 3.')
  else expect(markup).not.toContain('Grants Fire (radiation only) resistance 3.')
  expect(markup).toContain('aria-label="Radioactive Resistance note"')
  expect(markup).toContain('Poison 3<button')
})

it.each([10, 7, 5, 1])('groups radiation-only poison resistance under general poison resistance %i', value => {
  const poison: ContentEntry = { ...ranger, id: 'poison-guard', systems: ['sf2e'], kind: 'feat',
    name: 'Poison Guard', data: { resistances: `poison=${value}` } }
  const c: Character = { ...base, systems: ['sf2e'], level: 7, feats: [
    { name: poison.name, type: 'Ancestry Feat', level: 1 },
    { name: 'Radiation Resistant', type: 'Ancestry Feat', level: 1 },
    { name: 'Radioactive Resistance', type: 'Ancestry Feat', level: 1 },
  ] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[poison]} save={() => {}} part="defense" />)
  expect(markup).toContain(`Poison ${value}${value < 7 ? '<button' : '</span>'}`)
  if (value !== 7) expect(markup).not.toContain(', Poison 7<button')
  expect(markup).not.toContain(', Poison 3<button')
  if (value < 7) expect(markup).toContain('Grants Poison (radiation only) resistance 7.')
  else expect(markup).not.toContain('Grants Poison (radiation only) resistance 7.')
})

it('keeps Pioneer training fixed, refunds redundant picks, and notes conditional Terrain Expertise on Survival', () => {
  let c: Character = { ...base, systems: ['sf2e'], level: 7, heritage: 'Pioneer Human', pioneerTerrain: 'Forest',
    skillPicks: ['Survival'], activeFeatEffects: ['Terrain Expertise'] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  expect(renderToStaticMarkup(tree())).toContain('Survival <b>+9')
  expect(renderToStaticMarkup(tree())).toContain('+10 to Survival in Forest terrain')
  expect(renderToStaticMarkup(tree())).not.toContain('Terrain Expertise active')
  expect(findButtons(tree()).get('Survival Trained')?.disabled).toBe(false)
  ;(findButtons(tree()).get('Survival Trained')!.onClick as () => void)()
  expect(c.skillPicks).toEqual([])
  expect(ranksAt(c, [ranger]).Survival).toBe(1)
  expect(findButtons(tree()).get('Survival Trained')?.disabled).toBe(true)
  c = { ...c, activeFeatEffects: [] }
  expect(renderToStaticMarkup(tree())).toContain('Survival <b>+9')
  c = { ...c, pioneerEnvironment: 'Heat' }
  const defense = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />)
  expect(defense).toContain('heat environmental effects are one step less extreme')
  expect(defense).toContain('This is not damage resistance')
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, heritage: undefined }} entries={[ranger]} save={() => {}} part="defense" />))
    .not.toContain('environmental effects')
})

it('shows Wasteland Survival substitution and only qualifies Master-or-lower hazard requirements at Master', () => {
  const c: Character = { ...base, level: 13, heritage: 'Pioneer Human',
    feats: [{ name: 'Wasteland Warrior', type: 'Ancestry Feat', level: 13, slot: 'ancestry:13:0' }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} />)
  expect(render(c)).toContain('using Survival instead of Athletics or Thievery')
  expect(render(c)).toContain('At Master Survival, you qualify')
  expect(render({ ...c, rankOverrides: { Survival: 3 } })).toContain('Master Survival satisfies')
  expect(render({ ...c, rankOverrides: { Survival: 4 } })).toContain('but not Legendary')
  expect(render({ ...c, level: 12 })).not.toContain('Wasteland Warrior')
})

it('applies Eclectic Skill without granting proficiency ranks and shows its legendary Occultism benefit', () => {
  const c: Character = { ...base, level: 8, feats: [{ name: 'Eclectic Skill', type: 'Class Feat', level: 8 }],
    rankOverrides: { Occultism: 3, Nature: 1 } }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} />)
  expect(render(c)).toContain('Untrained proficiency bonus is +8; you can attempt trained skill checks.')
  expect(render(c)).not.toContain('</button> (Eclectic Skill)')
  expect(render(c)).not.toContain('Legendary Occultism lets you attempt expert skill checks')
  expect(builder.ranksAt(c, [ranger]).Deception ?? 0).toBe(0)
  expect(render({ ...c, rankOverrides: { Occultism: 4, Nature: 1 } }))
    .toContain('Legendary Occultism lets you attempt expert skill checks without expert proficiency.')
})

it('applies Clever Improviser only to untrained skills while leaving ranks, trained skills, Perception and saves unchanged', () => {
  const c: Character = { ...base, level: 5, feats: [
    { name: 'Clever Improviser', type: 'Ancestry Feat', level: 5, slot: 'ancestry:5:0' },
  ] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  expect(markup).toContain('Deception <b>+4</b>')
  expect(withoutRankNotes(markup)).toContain('Nature <b>+7</b>')
  expect(markup).not.toContain('your proficiency rank remains untrained')
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="defense" />))
    .toContain('Fortitude +9: show breakdown')
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="senses" />))
    .toContain('Perception <b>+7</b>')
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, level: 4 }} entries={[ranger]} save={() => {}} />))
    .toContain('Deception <b>+0</b>')
})

it.each([
  { source: 'Greenwatch Initiate', skill: 'Survival' },
  { source: 'Greywatch Initiate', skill: 'Deception' },
  { source: 'Blackwatch Initiate', skill: 'Occultism' },
  { source: 'Palewatch Initiate', skill: 'Religion' },
  { source: 'Magewatch Initiate', skill: 'Arcana' },
])('spends later skill increases after $source without using earlier increases', ({ source, skill }) => {
  let c: Character = { ...base, level: 7, skillPicks: [skill],
    feats: [{ name: source, type: 'Class Feat', level: 4, slot: 'class:4:0' }] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  expect(ranksAt(c, [ranger])[skill]).toBe(2)
  expect(renderToStaticMarkup(tree())).not.toContain(`${skill} proficiency note`)
  ;(findButtons(tree()).get(`${skill} Master`)!.onClick as () => void)()
  expect(c.skillIncreases).toEqual({ 7: skill })
  expect(ranksAt(c, [ranger])[skill]).toBe(3)
})

it.each(Object.entries(INITIATE_TRAINING))('returns redundant Expert spending from %s while preserving Master and allowing reuse', (source, training) => {
  const skill = training.skill
  let c: Character = { ...base, level: 7, skillPicks: [skill, 'Athletics'],
    skillIncreases: { 3: skill, 5: 'Nature', 7: skill },
    feats: [{ name: source, type: 'Class Feat', level: 4, slot: 'class:4:0' }] }
  const before = JSON.stringify(c)
  expect(skillRankBudget(c, [ranger]).expert).toBe(1)
  expect(ranksAt(c, [ranger])[skill]).toBe(3)
  expect(builder.normalizeGrantedSkillSpending(c, [ranger]).skillIncreases)
    .toEqual(source === 'Greenwatch Initiate' ? c.skillIncreases : { 5: 'Nature', 7: skill })
  expect(JSON.stringify(c)).toBe(before)
  expect(skillRankBudget({ ...c, feats: [] }, [ranger]).expert).toBe(0)
  expect(skillRankBudget({ ...c, level: 3 }, [ranger]).expert).toBe(0)
  const tree = SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  ;(findButtons(tree).get('Athletics Expert')!.onClick as () => void)()
  expect(c.skillIncreases).toEqual(source === 'Greenwatch Initiate'
    ? { 3: skill, 5: 'Nature', 7: skill, 'greenwatch-expert': 'Athletics' }
    : { 3: 'Athletics', 5: 'Nature', 7: skill })
  expect(ranksAt(c, [ranger])).toMatchObject({ [skill]: 3, Athletics: 2 })
  expect(skillRankBudget(c, [ranger]).expert).toBe(0)
})

it('returns converted Expert payments without refunding Master, preserves saved intent and reuses the actual tokens', () => {
  const klass = { ...ranger, data: { ...ranger.data,
    skill_proficiency: 'Trained in Nature, Trained in a number of additional skills equal to 20 plus your Intelligence modifier' } }
  const entries = [klass]
  let c: Character = { ...base, level: 3, skillPicks: ['Occultism', 'Athletics', 'Survival'], skillIncreases: { 3: 'Nature' } }
  c = { ...c, skillTokenUpgrades: builder.skillTokenPurchase(c, entries, 'Occultism', 2, true) }
  const payment = c.skillTokenUpgrades![0].payment
  c = { ...c, level: 7, skillIncreases: { ...c.skillIncreases, 5: 'Survival', 7: 'Nature' } }
  c = { ...c, skillTokenUpgrades: builder.skillTokenPurchase(c, entries, 'Occultism', 3, true) }
  const paid = c
  c = { ...c, feats: [{ name: 'Blackwatch Initiate', type: 'Class Feat', level: 4, slot: 'class:4:0' }] }
  const before = JSON.stringify(c)
  const normalized = builder.normalizeGrantedSkillSpending(c, entries)
  expect(normalized.skillTokenUpgrades?.map(purchase => purchase.rank)).toEqual([3])
  expect(builder.skillTokenState(c, entries).inactive).toEqual([])
  expect(ranksAt(c, entries).Occultism).toBe(3)
  expect(skillRankBudget(c, entries).trained).toBe(skillRankBudget({ ...c, skillTokenUpgrades: [] }, entries).trained - 4)
  expect(JSON.stringify(c)).toBe(before)
  expect(builder.normalizeGrantedSkillSpending({ ...c, feats: [] }, entries).skillTokenUpgrades).toEqual(paid.skillTokenUpgrades)
  expect(builder.normalizeGrantedSkillSpending({ ...c, level: 8, feats: [{ ...c.feats[0], takenLevel: 8 }] }, entries).skillTokenUpgrades)
    .toEqual(paid.skillTokenUpgrades)
  const conversion = getSettings().skillTokenConversion
  try {
    updateSettings({ skillTokenConversion: false })
    expect(builder.normalizeGrantedSkillSpending(c, entries).skillTokenUpgrades).toEqual(paid.skillTokenUpgrades)
  } finally { updateSettings({ skillTokenConversion: conversion }) }
  const tree = SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
  ;(findButtons(tree).get('Athletics Expert')!.onClick as () => void)()
  expect(c.skillTokenUpgrades?.find(purchase => purchase.skill === 'Athletics')?.payment).toEqual(payment)
  expect(c.skillTokenUpgrades?.some(purchase => purchase.skill === 'Occultism' && purchase.rank === 2)).toBe(false)
  expect(ranksAt(c, entries)).toMatchObject({ Occultism: 3, Athletics: 2 })
})

it.each([false, true])('preserves earlier skill prerequisites when final-rank planning is %s', finalRanks => {
  const previous = getSettings().planSkillPrerequisites
  const prerequisite: ContentEntry = { ...ranger, id: 'expert-feat', kind: 'feat', name: 'Expert Test',
    data: { prerequisite: 'Expert in Occultism' } }
  const c: Character = { ...base, level: 8, skillPicks: ['Occultism'], skillIncreases: { 3: 'Occultism' },
    feats: [{ name: prerequisite.name, type: 'Skill Feat', level: 6 },
      { name: 'Blackwatch Initiate', type: 'Class Feat', level: 8, takenLevel: 8 }] }
  try {
    updateSettings({ planSkillPrerequisites: finalRanks })
    expect(builder.normalizeGrantedSkillSpending(c, [ranger, prerequisite]).skillIncreases)
      .toEqual(finalRanks ? {} : { 3: 'Occultism' })
  } finally { updateSettings({ planSkillPrerequisites: previous }) }
})

it('keeps Ancestral Skills training fixed, refunds redundant picks and spends only later increases', () => {
  const feat: ContentEntry = { ...ranger, id: 'ancestral-skills', systems: ['sf2e'], kind: 'feat',
    name: 'Ancestral Skills', traits: ['Human'], data: {}, description: 'Option(s): Diplomacy, Society' }
  let c: Character = { ...base, systems: ['sf2e'], ancestry: 'Human', level: 5, skillPicks: ['Society'],
    feats: [{ name: feat.name, level: 1, type: 'Ancestry Feat', slot: 'ancestry:5:0' }] }
  const tree = () => SkillsSection({ c, entries: [ranger, feat], save: patch => { c = { ...c, ...patch } } })
  expect(findButtons(tree()).get('Diplomacy Trained')?.disabled).toBe(true)
  expect(findButtons(tree()).get('Diplomacy Expert')?.disabled).toBe(false)
  expect(findButtons(tree()).get('Society Trained')?.disabled).toBe(false)
  ;(findButtons(tree()).get('Society Trained')!.onClick as () => void)()
  expect(c.skillPicks).toEqual([])
  expect(ranksAt(c, [ranger, feat]).Society).toBe(1)
  c = { ...c, level: 7 }
  ;(findButtons(tree()).get('Diplomacy Expert')!.onClick as () => void)()
  expect(c.skillTokenUpgrades?.[0].payment).toEqual(['7~0'])
  expect(ranksAt(c, [ranger, feat]).Diplomacy).toBe(2)
})

it('keeps movement terrain synchronized without a redundant feat selector and applies Terrain Master automatically', () => {
  let c: Character = { ...base, level: 11, feats: [
    { name: 'Favored Terrain', type: 'Class Feat', level: 2, slot: 'class:2:0', choice: 'Plains' },
    { name: 'Terrain Master', type: 'Class Feat', level: 8, slot: 'class:8:0' },
  ] }
  const tree = () => SensesAndSpeed({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  const controls = new Map<string, Record<string, unknown>>()
  const walk = (node: ReactNode) => {
    Children.forEach(node, child => {
      if (!isValidElement<Record<string, unknown>>(child)) return
      if (typeof child.type === 'function' && ['FeatEffectToggle', 'FavoredTerrainSelector'].includes(child.type.name)) {
        walk((child.type as (props: Record<string, unknown>) => ReactNode)(child.props))
        return
      }
      if (typeof child.props['aria-label'] === 'string') controls.set(child.props['aria-label'], child.props)
      walk(child.props.children as ReactNode)
    })
  }
  walk(tree())
  expect(controls.get('Favored Terrain')!.value).toBe('Plains')
  expect(controls.has('In favored terrain')).toBe(false)
  expect(renderToStaticMarkup(tree())).not.toContain('>Original terrain</option>')
  expect(renderToStaticMarkup(tree())).not.toContain('Terrain Master: choose after')
  ;(controls.get('Favored Terrain')!.onChange as (event: { target: { value: string } }) => void)({ target: { value: 'Aquatic' } })
  c = JSON.parse(JSON.stringify(c))
  const markup = renderToStaticMarkup(tree())
  expect(markup).toContain('Favored Terrain (Aquatic)')
  expect(markup).toContain('Swim 25')
  expect(markup).toContain('ignore non-magical difficult terrain')
  expect(c.feats[0].choice).toBe('Aquatic')
  const featTree = () => FeatChoice({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } }, index: 0 })
  expect(featTree()).toBeNull()
  walk(tree())
  ;(controls.get('Favored Terrain')!.onChange as (event: { target: { value: string } }) => void)({ target: { value: 'Plains' } })
  walk(tree())
  expect(controls.get('Favored Terrain')!.value).toBe('Plains')
  expect(c.favoredTerrain).toBeUndefined()
  expect(renderToStaticMarkup(tree())).toContain('35')
  c = { ...c, favoredTerrain: 'Forest' }
  walk(tree())
  expect(controls.get('Favored Terrain')!.value).toBe('Forest')
  ;(controls.get('Favored Terrain')!.onChange as (event: { target: { value: string } }) => void)({ target: { value: 'Desert' } })
  expect(c.feats[0].choice).toBe('Desert')
  expect(c.favoredTerrain).toBeUndefined()
  const beforeMaster = renderToStaticMarkup(<SensesAndSpeed c={{ ...c, level: 7 }} entries={[ranger]} save={() => {}} />)
  expect(beforeMaster).not.toContain('aria-label="Favored Terrain"')
  expect(beforeMaster).not.toContain('aria-label="In favored terrain"')
  expect(beforeMaster).not.toContain('ignore non-magical difficult terrain')
  const noChoice = { ...c, level: 7, favoredTerrain: undefined, activeFeatEffects: ['Favored Terrain'],
    feats: c.feats.map(feat => feat.name === 'Favored Terrain' ? { ...feat, choice: undefined } : feat) }
  expect(renderToStaticMarkup(<SensesAndSpeed c={noChoice} entries={[ranger]} save={() => {}} />))
    .not.toContain('Choose a Favored Terrain in your class feats')
})

it('allocates paid increases after Scrapper grants instead of spending earlier increases and invalidating the variant', () => {
  let c: Character = { ...base, level: 5, skillPicks: ['Crafting'],
    feats: [{ name: 'Technomagical Scrapper', type: 'Ancestry Feat', level: 5, slot: 'ancestry:5:0', choice: 'Occultism to Trained' }] }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  expect(findButtons(tree()).get('Occultism Expert')?.disabled).toBe(false)
  c = { ...c, level: 7 }
  expect(findButtons(tree()).get('Occultism Expert')?.disabled).toBe(false)
  ;(findButtons(tree()).get('Occultism Expert')!.onClick as () => void)()
  expect(c.skillTokenUpgrades?.[0].payment).toEqual(['7~0'])
  expect(ranksAt(c, [ranger])).toMatchObject({ Occultism: 2, Crafting: 2 })
  expect(c.feats[0].choice).toBe('Occultism to Trained')
  c = { ...c, skillIncreases: {}, skillTokenUpgrades: [] }
  ;(findButtons(tree()).get('Crafting Master')!.onClick as () => void)()
  expect(c.skillIncreases).toEqual({ 7: 'Crafting' })
  expect(ranksAt(c, [ranger]).Crafting).toBe(3)
})

it.each([
  ['Sunweave', 1], ['Greater Sunweave', 2], ['Sunweave (Greater)', 2],
  ['Major Sunweave', 3], ['Sunweave (Major)', 3], ['Moonweave', 0],
])('applies %s to worn-armor Perception, item breakdown, and initiative', (rune, bonus) => {
  const c: Character = { ...base, armors: [{ id: 'armor', name: 'Armor', worn: true, potency: 0, resilient: 1, runes: [rune] }] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} part="senses" />)
  expect(markup).toContain(`Perception <b>+${3 + bonus}</b>`)
  expect(markup).toContain(`<small>Item</small>+${bonus}`)
  expect(defenseSummary(c, [ranger]).perception).toBe(3 + bonus)
  expect(initiativeBonus(c, [ranger])).toBe(3 + bonus)
  expect(defenseSummary({ ...c, armors: [] }, [ranger]).perception).toBe(3)
})

it('does not stack multiple Sunweave item bonuses', () => {
  const c: Character = { ...base, armors: [{ id: 'armor', name: 'Armor', worn: true, potency: 0, resilient: 0,
    runes: ['Sunweave', 'Sunweave (Major)', 'Greater Sunweave'] }] }
  expect(defenseSummary(c, [ranger]).perception).toBe(6)
})

it('adds and marks Imitate Fauna status bonus only while the known spell is active', () => {
  const c: Character = { ...base, spells: [{ name: 'Imitate Fauna', rank: 2, cantrip: false }], activeSpells: ['Imitate Fauna'] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  expect(markup).toMatch(/Deception <b>\+4<button[^>]*>\*<\/button><span/)
  expect(markup).toMatch(/role="note">\+4 status bonus when using Impersonate as an animal\. \(Imitate Fauna\)<\/span>/)
  expect(markup).toContain('aria-label="Imitate Fauna note"')
  expect(markup).toContain('popover="auto"')
  for (const patch of [{ activeSpells: [] }, { spells: [] }]) {
    const inactive = renderToStaticMarkup(<SkillsSection c={{ ...c, ...patch }} entries={[ranger]} save={() => {}} />)
    expect(inactive).toContain('Deception <b>+0</b>')
    expect(inactive).not.toContain('Imitate Fauna note')
  }
})

it('applies the Tailwind status Speed bonus only while the known spell is active', () => {
  const c: Character = { ...base, spells: [{ name: 'Tailwind', rank: 1, cantrip: false }] }
  const off = speed(c, [])
  expect(speed({ ...c, activeSpells: ['Tailwind'] }, [])).toBe(off + 10)
  expect(speed({ ...c, spells: [], activeSpells: ['Tailwind'] }, [])).toBe(off)
})

it('applies Athletic Rush to Athletics and Speed only while the known spell is active', () => {
  const c: Character = { ...base, spells: [{ name: 'Athletic Rush', rank: 1, cantrip: false }],
    activeSpells: ['Athletic Rush'], feats: [{ name: 'Fleet', type: 'General Feat', level: 1 }] }
  const render = (character: Character) => renderToStaticMarkup(<>
    <SkillsSection c={character} entries={[ranger]} save={() => {}} />
    <SensesAndSpeed c={character} entries={[ranger]} save={() => {}} />
  </>)
  const markup = render(c)
  expect(markup).toMatch(/Athletics <b>\+2<button[^>]*>\*<\/button><span/)
  expect(markup).toContain('aria-label="Athletic Rush note"')
  expect(markup).toContain('+10 Athletic Rush (status)')
  expect(builder.speed(c, [ranger])).toBe(40)
  expect(markup).toContain('Deception <b>+0</b>')
  for (const patch of [{ activeSpells: [] }, { spells: [] }]) {
    const inactive = { ...c, ...patch }
    expect(render(inactive)).toContain('Athletics <b>+0</b>')
    expect(render(inactive)).not.toContain('Athletic Rush note')
    expect(builder.speed(inactive, [ranger])).toBe(30)
  }
})

it('shows Prayer for Aid on Religion only while the feat is active', () => {
  const c: Character = { ...base, level: 2, feats: [{ name: 'Prayer for Aid', type: 'Class Feat', level: 2 }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[ranger]} save={() => {}} />)
  const markup = render(c)
  expect(markup).toContain('aria-label="Prayer for Aid note"')
  expect(markup).toContain('you may roll Religion for the Aid reaction')
  expect(markup).toContain('automatically critically fail')
  expect(render({ ...c, feats: [] })).not.toContain('Prayer for Aid note')
  expect(render({ ...c, level: 1 })).not.toContain('Prayer for Aid note')
})

it('marks Shiny Aid bonuses without adding them to ordinary skill totals', () => {
  const c: Character = { ...base, systems: ['sf2e'], feats: [{ name: 'Shiny', type: 'Ancestry Feat', level: 1 }] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  expect(markup).toMatch(/Deception <b>\+0<button[^>]*>\*<\/button><span/)
  expect(withoutRankNotes(markup)).toMatch(/Performance <b>\+3<button[^>]*>\*<\/button><span/)
  expect(markup).not.toContain('</button> (Shiny)')
  expect(markup).toContain('Deception +3 when using Aid. (Shiny)')
  expect(markup).toContain('Performance +6 when using Aid. (Shiny)')
  expect(markup.match(/when using Aid\./g)).toHaveLength(8)
  expect(renderToStaticMarkup(<SkillsSection c={{ ...c, feats: [] }} entries={[ranger]} save={() => {}} />))
    .not.toContain('Shiny note')
})

it('keeps speed bonus sources in a note and omits redundant Initiative helper', () => {
  const c: Character = { ...base, feats: ['Fleet', 'Nimble Elf', 'Incredible Initiative']
    .map((name) => ({ name, type: 'General Feat', level: 1 })) }
  const markup = renderToStaticMarkup(<SensesAndSpeed c={c} entries={[ranger]} save={() => {}} />)
  expect(markup).toContain('35<button')
  expect(markup).toContain('aria-label="Land Speed note"')
  expect(markup).toContain('+5 Fleet; +5 Nimble Elf (Land Speed)')
  expect(markup).not.toContain('35 (+5 Fleet')
  expect(markup).not.toContain('Initiative:')
  expect(initiativeBonus(c, [ranger])).toBe(5)
})

it('shows Quicksilver Mutant Physique movement benefits only while both effects apply', () => {
  const c: Character = { ...base, level: 8, feats: [{ name: 'Mutant Physique', type: 'Class Feat', level: 8 }],
    equipment: [{ name: 'Quicksilver Mutagen (Moderate)', qty: 1 }], activeMutagen: 'Quicksilver Mutagen' }
  const render = (character: Character) => renderToStaticMarkup(<SensesAndSpeed c={character} entries={[]} save={() => {}} />)
  expect(render(c)).toContain('aria-label="Mutant Physique note"')
  expect(render(c)).toContain('Step up to 10 feet; fit through tight spaces as if one size smaller, in addition to the effects of Squeezing.')
  expect(render({ ...c, level: 13, className: 'Alchemist', subclass: 'Mutagenist',
    equipment: [{ name: 'Bestial Mutagen (Moderate)', qty: 1 }, ...c.equipment],
    activeMutagen: 'Bestial Mutagen', additionalActiveMutagen: 'Quicksilver Mutagen' })).toContain('Mutant Physique note')
  for (const inactive of [{ ...c, feats: [] }, { ...c, level: 7 }, { ...c, activeMutagen: undefined }, { ...c, equipment: [] }])
    expect(render(inactive)).not.toContain('Mutant Physique note')
})

it('does not add a redundant source note to Mutant Physique physical resistance', () => {
  const c: Character = { ...base, level: 20, feats: [{ name: 'Mutant Physique', type: 'Class Feat', level: 8 }],
    equipment: [{ name: 'Juggernaut Mutagen (Greater)', qty: 1 }], activeMutagen: 'Juggernaut Mutagen' }
  const html = renderToStaticMarkup(<ResistanceSummary c={c} entries={[]} />)
  expect(html).toContain('Physical 10</span>')
  expect(html).not.toContain('Mutant Physique note')
})

it('shows unconditional subset resistance and source inline without an asterisk', () => {
  const slashingWard: ContentEntry = { ...ranger, id: 'slashing-ward', kind: 'feat', name: 'Slashing Ward',
    data: { resistances: 'Slashing=3' } }
  const reboundingBreastplate: ContentEntry = { ...ranger, id: 'rebounding-breastplate', kind: 'feat',
    name: 'Rebounding Breastplate', data: { resistances: 'Slashing (except adamantine)=5' } }
  const c: Character = { ...base, feats: [
    { name: slashingWard.name, type: 'General Feat', level: 1 },
    { name: reboundingBreastplate.name, type: 'General Feat', level: 1 },
  ] }
  const html = renderToStaticMarkup(<ResistanceSummary c={c} entries={[slashingWard, reboundingBreastplate]} />)
  expect(html).toContain('Grants Slashing (except adamantine) resistance 5. (Rebounding Breastplate)')
  expect(html).not.toContain('aria-label="Rebounding Breastplate note"')
})

it('shows Chirurgeon Crafting as an alternative to Medicine without changing its rank', () => {
  const c: Character = { ...base, level: 12, className: 'Alchemist', subclass: 'Bomber',
    abilities: { ...base.abilities, int: 18 }, rankOverrides: { Crafting: 2, Medicine: 0 },
    feats: [{ name: 'Versatile Researcher', type: 'Class Feat', level: 12, choice: 'Chirurgeon' }] }
  const render = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[]} save={() => {}} part="skills" />)
  expect(render(c)).toContain('You can use Crafting +20 for Medicine checks')
  expect(render({ ...c, level: 11 })).not.toContain('You can use Crafting')
})

it('shows Uncanny Dash speeds in a source note instead of a temporary active toggle', () => {
  const c: Character = { ...base, level: 13, systems: ['sf2e'], feats: [
    { name: 'Gg-os Frame', type: 'Ancestry Feat', level: 1 },
    { name: 'Uncanny Dash', type: 'Ancestry Feat', level: 9 },
  ], activeFeatEffects: ['Uncanny Dash'] }
  const markup = renderToStaticMarkup(<SensesAndSpeed c={c} entries={[]} save={() => {}} />)
  expect(markup).not.toContain('aria-label="Uncanny Dash active"')
  expect(markup).toContain('aria-label="Uncanny Dash note"')
  expect(markup).toContain('During Uncanny Dash, your conditional Speeds are Land 40 feet')
})

it('shows calculated armor specialization with its source and clickable full rules', () => {
  const armor: ContentEntry = {
    ...ranger, id: 'wooden-breastplate', kind: 'armor', name: 'Wooden Breastplate',
    data: { armor_group: 'Wood', armor_category: 'Medium' },
  }
  const group: ContentEntry = {
    ...ranger, id: 'wood', kind: 'armorGroup', name: 'Wood',
    description: 'Wood armor splinters, protecting you from critical hits.', data: {},
  }
  const feat: ContentEntry = {
    ...ranger, id: 'skins', kind: 'feat', name: 'Skins of the Slain',
    data: { grants_armor_specialization: true, grants_armor_groups: 'Wood' },
  }
  const c: Character = {
    ...base,
    feats: [{ name: feat.name, type: 'Class Feat', level: 1 }],
    armors: [{ id: 'armor', name: armor.name, worn: true, potency: 3, resilient: 0, runes: [] }],
  }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger, armor, group, feat]} save={() => {}} part="defense" />)
  expect(markup).toMatch(/Armor Specialization: Wood, 6 Piercing Damage<button[^>]*>\*<\/button>/)
  expect(markup).toContain(group.description)
  expect(markup).toContain('popover="auto"')
})

it('clarifies armor specialization trigger conditions for Plate and Chain', () => {
  const armorSpecFeat: ContentEntry = {
    ...ranger, id: 'armor-spec', kind: 'feat', name: 'Armor Specialization',
    data: { grants_armor_specialization: true },
  }
  const renderSpecialization = (groupName: string, category: string) => {
    const armor: ContentEntry = {
      ...ranger, id: `armor-${groupName}`, kind: 'armor', name: `${groupName} Armor`,
      data: { armor_group: groupName, armor_category: category },
    }
    const group: ContentEntry = {
      ...ranger, id: `group-${groupName}`, kind: 'armorGroup', name: groupName,
      description: `${groupName} specialization rules.`, data: {},
    }
    const c: Character = {
      ...base, feats: [{ name: armorSpecFeat.name, type: 'Class Feat', level: 1 }],
      armors: [{ id: 'armor', name: armor.name, worn: true, potency: 0, resilient: 0, runes: [] }],
    }
    return renderToStaticMarkup(<SkillsSection c={c} entries={[ranger, armor, group, armorSpecFeat]} save={() => {}} part="defense" />)
  }
  expect(renderSpecialization('Plate', 'Heavy')).toContain('Plate resistance applies to all slashing damage, not only critical hits.')
  expect(renderSpecialization('Chain', 'Heavy')).toContain('Chain reduction applies only when you are critically hit.')
})

function findButtons(node: ReactNode) {
  const buttons = new Map<string, Record<string, unknown>>()
  Children.forEach(node, (child) => {
    if (!isValidElement<Record<string, unknown>>(child)) return
    if (child.type === 'button') buttons.set(String(child.props['aria-label']), child.props)
    findButtonsInto(child.props.children as ReactNode, buttons)
  })
  return buttons
}

function findButtonsInto(node: ReactNode, buttons: Map<string, Record<string, unknown>>) {
  Children.forEach(node, (child) => {
    if (!isValidElement<Record<string, unknown>>(child)) return
    if (child.type === 'button') buttons.set(String(child.props['aria-label']), child.props)
    findButtonsInto(child.props.children as ReactNode, buttons)
  })
}

it.each([[1, 'Trained'], [9, 'Expert'], [17, 'Master']] as const)(
  'assigns and changes Skill Download through the skill array at level %i',
  (level, rank) => {
    const feat: ContentEntry = { ...ranger, id: 'download', kind: 'feat', name: 'Skill Download',
      description: 'During your daily preparations, you become trained in one skill of your choice.' }
    let c: Character = { ...base, level, feats: [{ name: feat.name, type: 'Ancestry Feat', level: 1 }],
      skillPicks: ['Acrobatics', 'Arcana', 'Athletics', 'Crafting'],
      skillIncreases: Object.fromEntries(builder.skillIncreaseLevels({ ...base, level }).map(n => [String(n), 'Nature'])) }
    const entries = [ranger, feat]
    const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
    const before = skillRankBudget(c, entries)
    const click = (label: string) => {
      const button = findButtons(tree()).get(label)!
      expect(button.disabled).toBe(false)
      ;(button.onClick as () => void)()
    }
    click(`Deception ${rank}`)
    expect(builder.skillDownload(c, entries)?.skill).toBe('Deception')
    expect(ranksAt(c, entries).Deception ?? 0).toBe(0)
    expect(skillRankBudget(c, entries)).toEqual(before)
    click(`Diplomacy ${rank}`)
    expect(builder.skillDownload(c, entries)?.skill).toBe('Diplomacy')
    click(`Diplomacy ${rank}`)
    expect(builder.skillDownload(c, entries)).toBeUndefined()
    expect(skillRankBudget(c, entries)).toEqual(before)
  },
)

it('uses Skill Download before permanent selections without spending them', () => {
  const feat: ContentEntry = { ...ranger, id: 'download', kind: 'feat', name: 'Skill Download',
    description: 'During your daily preparations, you become trained in one skill of your choice.' }
  let c: Character = { ...base, feats: [{ name: feat.name, type: 'Ancestry Feat', level: 1 }] }
  const entries = [ranger, feat]
  const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
  expect(skillRankBudget(c, entries).trained).toBe(4)
  ;(findButtons(tree()).get('Acrobatics Trained')!.onClick as () => void)()
  expect(builder.skillDownload(c, entries)?.skill).toBe('Acrobatics')
  expect(skillRankBudget(c, entries).trained).toBe(4)
  ;(findButtons(tree()).get('Athletics Trained')!.onClick as () => void)()
  expect(c.skillPicks).toContain('Athletics')
  expect(skillRankBudget(c, entries).trained).toBe(3)
})

it('grants Consult the Stars one temporary trained skill from eligible key abilities', () => {
  const feat: ContentEntry = { ...ranger, id: 'consult-the-stars', kind: 'feat', name: 'Consult the Stars',
    description: 'You become trained in one skill of your choice.' }
  let c: Character = { ...base, level: 17, feats: [{ name: feat.name, type: 'Ancestry Feat', level: 1 }],
    lores: [{ name: 'Underworld Lore', rank: 0 }] }
  const entries = [ranger, feat]
  const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
  const before = skillRankBudget(c, entries)
  const buttons = findButtons(tree())
  expect(buttons.get('Deception Trained')?.disabled).toBe(false)
  ;(buttons.get('Deception Trained')!.onClick as () => void)()
  expect(builder.skillDownload(c, entries)).toEqual({ skill: 'Deception', rank: 1 })
  expect(ranksAt(c, entries).Deception ?? 0).toBe(0)
  expect(skillRankBudget(c, entries)).toEqual(before)
  for (const skill of ['Arcana', 'Religion', 'Underworld Lore']) {
    const choice = { ...c, feats: [{ ...c.feats[0], choice: skill }] }
    expect(builder.skillDownload(choice, entries)).toEqual({ skill, rank: 1 })
  }
  for (const skill of ['Acrobatics', 'Athletics']) {
    const choice = { ...c, feats: [{ ...c.feats[0], choice: skill }] }
    expect(builder.skillDownload(choice, entries)).toBeUndefined()
  }
})

it('applies Eclectic Obsession only while active and only to a chosen Lore', () => {
  let c: Character = { ...base, level: 5, feats: [{ name: 'Eclectic Obsession', type: 'Ancestry Feat', level: 5 }],
    lores: [{ name: 'Sailing Lore', rank: 0 }, { name: 'Herbalism Lore', rank: 0 }],
    skillPicks: ['Acrobatics', 'Arcana', 'Athletics', 'Crafting'],
    activeFeatEffects: ['Eclectic Obsession'] }
  const entries = [ranger]
  const tree = () => SkillsSection({ c, entries, save: patch => { c = { ...c, ...patch } } })
  const before = skillRankBudget(c, entries)
  ;(findButtons(tree()).get('Sailing Lore Trained')!.onClick as () => void)()
  expect(c.feats[0].choice).toBe('Sailing Lore')
  expect(builder.temporarySkillTrainings(c, entries)).toMatchObject([{ skill: 'Sailing Lore', rank: 1 }])
  expect(ranksAt(c, entries)['Sailing Lore']).toBe(0)
  expect(skillRankBudget(c, entries)).toEqual(before)
  expect(renderToStaticMarkup(tree())).toContain('10 minutes or until you critically fail')
  expect(builder.temporarySkillTrainings({ ...c, activeFeatEffects: [] }, entries)).toEqual([])
  expect(builder.temporarySkillTrainings({ ...c, level: 4 }, entries)).toEqual([])
  expect(builder.temporarySkillTrainings({ ...c, feats: [{ ...c.feats[0], choice: 'Athletics' }] }, entries)[0].skill).toBeUndefined()
  ;(findButtons(tree()).get('Herbalism Lore Trained')!.onClick as () => void)()
  expect(builder.temporarySkillTrainings(c, entries)[0].skill).toBe('Herbalism Lore')
})

it.each(['Vesk Lore', 'Damoritosh Lore', 'Pact Worlds Lore'] as const)('shows temporary Stellar Nomad %s without granting permanent prerequisites', lore => {
  const c: Character = { ...base, systems: ['sf2e'], ancestry: 'Kasatha', heritage: 'Stellar Nomad Kasatha',
    stellarNomadLore: lore, lores: [] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="skills" />)
  expect(markup).toContain(`aria-label="${lore} Trained"`)
  expect(markup).toContain('Stellar Nomad Kasatha')
  expect(ranksAt(c, [])[lore] ?? 0).toBe(0)
  const absent = renderToStaticMarkup(<SkillsSection c={{ ...c, heritage: undefined }} entries={[]} save={() => {}} part="skills" />)
  expect(absent).not.toContain(`aria-label="${lore} Trained"`)
})

it('applies Current Spell AC without stacking circumstance bonuses and annotates its conditional saves', () => {
  const c: Character = { ...base, level: 6, className: 'Druid',
    feats: [{ name: 'Current Spell', type: 'Class Feat', level: 6 }], currentSpell: 'air' }
  const plain = { ...c, currentSpell: undefined }
  const active = builder.armorClassBreakdown(c, [])
  expect(active.total).toBe(builder.armorClassBreakdown(plain, []).total + 1)
  expect(active.notes).toContain(`Current Spell: AC ${active.total + 1} against ranged attacks; circumstance bonuses do not stack.`)
  expect(builder.savingThrowBreakdown(c, [], 'Reflex').notes).toContain(
    'Current Spell: +1 circumstance against air effects; circumstance bonuses do not stack.')
  expect(builder.savingThrowBreakdown({ ...c, currentSpell: 'air and water' }, [], 'Will').notes).toContain(
    'Current Spell: +1 circumstance against air or water effects; circumstance bonuses do not stack.')
  expect(builder.savingThrowBreakdown(plain, [], 'Reflex').total).toBe(builder.savingThrowBreakdown(c, [], 'Reflex').total)
  const shield = { ...c, shield: { id: 's', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, raised: true } }
  const shieldEntry: ContentEntry = { ...ranger, kind: 'shield', name: 'Steel Shield', data: { ac: 2 } }
  expect(builder.armorClassBreakdown(shield, [shieldEntry]).total)
    .toBe(builder.armorClassBreakdown({ ...shield, currentSpell: undefined }, [shieldEntry]).total)
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="defense" />))
    .toContain('aria-label="Current Spell active trait"')
  expect(builder.armorClassBreakdown({ ...c, level: 5 }, []).total).toBe(builder.armorClassBreakdown({ ...plain, level: 5 }, []).total)
})

it('shows Bashing Charge and Farabellus Flip conditional bonuses without stacking AC', () => {
  const c: Character = { ...base, level: 4, feats: [
    { name: 'Bashing Charge', type: 'Class Feat', level: 2 },
    { name: 'Farabellus Flip', type: 'Class Feat', level: 4 },
  ] }
  const skills = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="skills" />)
  expect(skills).toContain('+1 to Force Open an obstacle during Bashing Charge')
  const defense = (character: Character, entries: ContentEntry[]) =>
    renderToStaticMarkup(<SkillsSection c={character} entries={entries} save={() => {}} part="defense" />)
  expect(defense(c, [])).toContain(`Reaction against a melee Strike: AC ${builder.armorClass(c, []) + 2}`)
  const shield = { ...c, shield: { id: 's', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, raised: true } }
  const entry: ContentEntry = { ...ranger, kind: 'shield', name: 'Steel Shield', data: { ac: 2 } }
  expect(defense(shield, [entry])).toContain(`Reaction against a melee Strike: AC ${builder.armorClass(shield, [entry])}`)
  expect(defense({ ...c, level: 3 }, [])).not.toContain('Farabellus Flip')
})

it('shows temporary Fisheye and Timeless Nature conditional save benefits without changing permanent ranks', () => {
  const c: Character = { ...base, level: 14, feats: [
    { name: 'Fisheye', type: 'Ancestry Feat', level: 1 },
    { name: 'Timeless Nature', type: 'Class Feat', level: 14 },
  ], activeFeatEffects: ['Fisheye'] }
  const active = builder.savingThrowBreakdown(c, [], 'Fortitude')
  expect(active.notes).toContain('Fisheye: +1 circumstance against inhaled or olfactory effects; a success becomes a critical success. Circumstance bonuses do not stack.')
  expect(active.notes).toContain('Timeless Nature: +2 status against diseases and primal magic; status bonuses do not stack.')
  const inactive = { ...c, activeFeatEffects: [] }
  expect(builder.savingThrowBreakdown(inactive, [], 'Fortitude').notes?.some(note => note.startsWith('Fisheye:'))).toBe(false)
  expect(ranksAt(c, [])).toEqual(ranksAt(inactive, []))
  const removed = { ...c, feats: [] }
  expect(builder.savingThrowBreakdown(removed, [], 'Fortitude').notes?.some(note => note.startsWith('Fisheye:'))).not.toBe(true)
  const breathControl = { ...inactive, feats: [...inactive.feats, { name: 'Breath Control', type: 'General Feat', level: 1 }] }
  expect(builder.savingThrowBreakdown(breathControl, [], 'Fortitude').notes)
    .toContain('Breath Control: +1 circumstance against inhaled effects; a success becomes a critical success. Circumstance bonuses do not stack.')
  const html = renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={() => {}} part="defense" />)
  expect(html).toContain('aria-label="Fisheye active" checked=""')
  expect(html).toContain('Temporary Breath Control cannot qualify you for permanent options.')
})

it('shows Fire Lung smoke and persistent fire benefits only when the feat is active', () => {
  const c: Character = { ...base, feats: [{ name: 'Fire Lung', type: 'Class Feat', level: 1 }] }
  const markup = (character: Character) => renderToStaticMarkup(<SensesAndSpeed c={character} entries={[]} save={() => {}} />)
  expect(markup(c)).toContain('Recover from persistent fire on DC 10')
  expect(markup({ ...c, feats: [] })).not.toContain('Recover from persistent fire on DC 10')
})

it('shows level-scaled Gnome healing benefits without changing maximum Hit Points', () => {
  const c: Character = { ...base, level: 9, abilities: { ...base.abilities, con: 16 },
    feats: [{ name: 'Life-Giving Magic', type: 'Ancestry Feat', level: 1 },
      { name: 'Vivacious Conduit', type: 'Ancestry Feat', level: 9 }] }
  const markup = (character: Character) => renderToStaticMarkup(<SkillsSection c={character} entries={[]} save={() => {}} part="defense" />)
  expect(markup(c)).toContain('gain 4 temporary Hit Points')
  expect(markup(c)).toContain('regain 12 Hit Points')
  expect(markup({ ...c, level: 8 })).not.toContain('regain 12 Hit Points')
  expect(builder.maxHp(c, [])).toBe(builder.maxHp({ ...c, feats: [] }, []))
})

it('applies Verdant Rest plant form AC, immobility, Reflex limitation and mutually exclusive forms', () => {
  const c: Character = { ...base, level: 14, feats: [{ name: 'Verdant Metamorphosis', type: 'Class Feat', level: 14 }],
    activeSpells: ['Untamed Form'], weapons: [{ id: 'sword', name: 'Longsword', potency: 0, striking: 0, runes: [] }] }
  const resting = { ...c, ...builder.featEffectChange(c, 'Verdant Metamorphosis', true) }
  expect(resting.activeSpells).toEqual([])
  expect(builder.armorClass(resting, [])).toBe(30)
  expect(builder.speed(resting, [])).toBe(0)
  expect(builder.movementSpeeds(resting, [])).toMatchObject([{ name: 'Land', feet: 0 }])
  expect(builder.savingThrowBreakdown(resting, [], 'Reflex').notes)
    .toContain('Verdant Rest: Reflex successes and critical successes become failures.')
  expect(builder.ownedWeapons(resting, []).some(weapon => weapon.id === 'sword')).toBe(true)
  const next = { ...resting, ...builder.spellActiveChange(resting, 'Untamed Form', true) }
  expect(builder.isFeatEffectActive(next, 'Verdant Metamorphosis')).toBe(false)
  expect(builder.armorClass(next, [])).not.toBe(30)
  expect(builder.speed({ ...resting, level: 13 }, [])).not.toBe(0)
  const html = renderToStaticMarkup(<SkillsSection c={resting} entries={[]} save={() => {}} part="defense" />)
  expect(html).toContain('aria-label="Verdant Rest active" checked=""')
  expect(html).toContain('Cannot move or affect anything outside the plant')
})

it('shows Uplifting Winds only for an existing fly Speed without stacking status bonuses', () => {
  const c: Character = { ...base, level: 16, feats: [
    { name: 'Uplifting Winds', type: 'Class Feat', level: 16 },
    { name: 'Reinforced Skeleton', type: 'Ancestry Feat', level: 1, choice: 'Cold, Piercing' },
  ], spells: [{ name: 'Stormwind Flight', rank: 4, cantrip: false }], activeSpells: ['Stormwind Flight'] }
  const normal = builder.movementSpeeds(c, []).find(speed => speed.name === 'Fly')
  const boosted = builder.movementSpeeds(c, [], { includeUpliftingWinds: true }).find(speed => speed.name === 'Fly')
  expect(normal?.feet).toBe(30)
  expect(boosted?.feet).toBe(35)
  expect(builder.movementSpeeds({ ...c, activeSpells: [] }, [], { includeUpliftingWinds: true })
    .some(speed => speed.name === 'Fly')).toBe(false)
  const markup = renderToStaticMarkup(<SensesAndSpeed c={c} entries={[]} save={() => {}} />)
  expect(markup).toContain('Fly Speed 35 feet (+10 status, nonstacking)')
  expect(markup).toContain('casting an air or electricity spell')
})

it('gives Subtle Cyborg Deception or an extra skill-array choice when already trained', () => {
  const background: ContentEntry = { ...feyBound, name: 'Deceiver', data: { skill: 'Deception' } }
  const c: Character = { ...base, systems: ['sf2e'], feats: [{ name: 'Subtle Cyborg', type: 'Ancestry Feat', level: 1 }] }
  expect(ranksAt(c, [ranger]).Deception).toBe(1)
  expect(skillRankBudget(c, [ranger]).trained).toBe(4)
  const duplicate = { ...c, background: background.name }
  expect(skillRankBudget(duplicate, [ranger, background]).trained).toBe(5)
  expect(ranksAt({ ...duplicate, skillPicks: ['Diplomacy'] }, [ranger, background]).Diplomacy).toBe(1)
  expect(skillRankBudget({ ...duplicate, skillPicks: ['Diplomacy'] }, [ranger, background]).trained).toBe(4)
})

it('offers one alphabetized Lore list from both sources without already-known Lore', () => {
  const c: Character = { ...base, lores: [{ name: 'sailing Lore', rank: 0 }] }
  const markup = renderToStaticMarkup(<SkillsSection c={c} entries={[ranger]} save={() => {}} />)
  const list = /<select[^>]*aria-label="Common Lore"[^>]*>([\s\S]*?)<\/select>/.exec(markup)![1]
  const options = [...list.matchAll(/<option value="([^"]+)"/g)].map(match => match[1])
  expect(options).toEqual([...options].sort((a, b) => a.localeCompare(b)))
  expect(new Set(options.map(name => name.toLowerCase())).size).toBe(options.length)
  expect(options).toEqual(expect.arrayContaining([
    'Academia Lore', 'Abadar Lore', 'Erastil Lore', 'Astral Plane Lore', 'Outer Rifts Lore', 'Pathfinder Society Lore',
    'Corporate Lore', 'Piracy Lore', 'Necrovite Lore', 'Apostae Lore', 'Heaven Lore',
  ]))
  for (const name of ['Sailing Lore', 'Magic Lore', 'Adventuring Lore', 'Planar Lore']) expect(options).not.toContain(name)
})

it('adds listed or custom Lore, trains it, and removes it using regular skill selections', () => {
  let c: Character = { ...base, level: 5 }
  const tree = () => SkillsSection({ c, entries: [ranger], save: patch => { c = { ...c, ...patch } } })
  const findForm = (node: ReactNode): Record<string, unknown> | undefined => {
    let found: Record<string, unknown> | undefined
    Children.forEach(node, child => {
      if (found || !isValidElement<Record<string, unknown>>(child)) return
      found = child.type === 'form' && child.props['aria-label'] === 'Add Lore' ? child.props : findForm(child.props.children as ReactNode)
    })
    return found
  }
  class Input {
    value = ''
    error = ''
    setCustomValidity(message: string) { this.error = message }
    reportValidity() { return !this.error }
  }
  const input = new Input()
  const form = { elements: { namedItem: () => input }, reset: vi.fn(), closest: () => ({ removeAttribute: vi.fn() }) }
  const confirm = vi.fn(() => true)
  vi.stubGlobal('HTMLInputElement', Input)
  vi.stubGlobal('window', { confirm })
  const submit = (value: string) => {
    input.value = value
    input.error = ''
    ;(findForm(tree())!.onSubmit as (event: unknown) => void)({ preventDefault: () => {}, currentTarget: form })
  }
  try {
    expect(renderToStaticMarkup(tree())).toContain('aria-label="Add Lore skill"')
    submit('  sailing  ')
    expect(c.lores).toEqual([{ name: 'sailing Lore', rank: 0 }])
    expect(skillRankBudget(c, [ranger]).trained).toBe(4)
    expect(renderToStaticMarkup(tree())).toContain('sailing Lore')
    submit('SAILING LORE')
    expect(input.error).toBe('This Lore skill already exists.')
    expect(c.lores).toHaveLength(1)
    submit(' ')
    expect(input.error).toBe('Enter a Lore specialty.')
    ;(findButtons(tree()).get('sailing Lore Trained')!.onClick as () => void)()
    expect(ranksAt(c, [ranger])['sailing Lore']).toBe(1)
    expect(skillRankBudget(c, [ranger]).trained).toBe(3)
    ;(findButtons(tree()).get('sailing Lore Expert')!.onClick as () => void)()
    confirm.mockReturnValueOnce(false)
    ;(findButtons(tree()).get('Remove sailing Lore')!.onClick as () => void)()
    expect(c.lores).toHaveLength(1)
    ;(findButtons(tree()).get('Remove sailing Lore')!.onClick as () => void)()
    expect(c.lores).toEqual([])
    expect(c.skillPicks).toEqual([])
    expect(c.skillIncreases).toEqual({})
    expect(skillRankBudget(c, [ranger]).trained).toBe(4)
    for (const name of ['Academia Lore', 'Corporate Lore']) {
      ;(findSelect(tree(), 'Common Lore')!.onChange as (event: unknown) => void)({
        currentTarget: { value: name, form },
      })
      expect(input.value).toBe(name)
      expect(c.lores).not.toContainEqual({ name, rank: 0 })
      submit(input.value)
      expect(c.lores).toContainEqual({ name, rank: 0 })
      expect(ranksAt(c, [ranger])[name]).toBe(0)
    }
  } finally {
    vi.unstubAllGlobals()
  }
})

it('automatically trains and advances added Lore only while the Lore house rule is enabled', () => {
  const previous = getSettings()
  const name = 'Realm of the Mammoth Lords Lore'
  const c: Character = { ...base, level: 1, lores: [{ name, rank: 0 }] }
  try {
    updateSettings({ autoLores: true })
    for (const [level, rank] of [[1, 1], [3, 2], [7, 3], [15, 4], [20, 4]]) {
      expect(ranksAt({ ...c, level }, [ranger])[name]).toBe(rank)
    }
    const level7 = { ...c, level: 7 }
    const html = renderToStaticMarkup(<SkillsSection c={level7} entries={[ranger]} save={() => {}} />)
    expect(html).toContain(name)
    expect(findButtons(SkillsSection({ c: level7, entries: [ranger], save: () => {} })).get(`${name} Master`)?.['aria-pressed']).toBe(true)
    expect(level7.lores).toEqual([{ name, rank: 0 }])
    updateSettings({ autoLores: false })
    expect(ranksAt(level7, [ranger])[name]).toBe(0)
    expect(ranksAt({ ...level7, skillPicks: [name] }, [ranger])[name]).toBe(1)
  } finally {
    updateSettings(previous)
  }
})

it('uses skill circles for class picks and shows remaining rank budgets', () => {
  let c: Character = { ...base, level: 5, skillIncreases: { 3: 'Nature' } }
  const entries = [ranger]
  const props = () => ({ c, entries, save: (patch: Partial<Character>) => { c = { ...c, ...patch } } })
  const markup = renderToStaticMarkup(<SkillsSection {...props()} />)
  expect(markup).not.toContain('Class Skills')
  expect(markup).toContain('<b>T</b>4')
  expect(markup).toContain('<b>E</b>1')

  const buttons = findButtons(SkillsSection(props()))
  const society = buttons.get('Society Trained')
  if (!society) throw new Error('Missing Society trained control')
  ;(society.onClick as () => void)()
  expect(c.skillPicks).toEqual(['Society'])
  expect(renderToStaticMarkup(<SkillsSection {...props()} />)).toContain('<b>T</b>3')
})

it('locks class/background grants and derives defense proficiency without overrides', () => {
  let c: Character = {
    ...base, level: 3, background: 'Fey Bound', skillPicks: ['Society'],
    rankOverrides: { Nature: 0, 'Fey Lore': 0, Perception: 0, Fortitude: 0, Reflex: 4 },
  }
  const entries = [ranger, feyBound]
  const props = () => ({ c, entries, save: (patch: Partial<Character>) => { c = { ...c, ...patch } } })
  const buttons = findButtons(SkillsSection(props()))
  expect(ranksAt(c, entries)).toMatchObject({ Nature: 1, 'Fey Lore': 1, Perception: 1, Fortitude: 2, Reflex: 1 })

  for (const name of ['Nature', 'Fey Lore']) {
    const trained = buttons.get(`${name} Trained`)
    if (!trained) throw new Error(`Missing ${name} trained control`)
    expect(trained.disabled).toBe(true)
    ;(trained.onClick as () => void)()
  }
  for (const [part, names] of [['senses', ['Perception']], ['defense', ['Fortitude', 'Reflex']]] as const) {
    const partButtons = findButtons(SkillsSection({ ...props(), part }))
    for (const name of names) expect(partButtons.get(`${name} Expert`)?.disabled).toBe(true)
  }
  expect(c.skillPicks).toEqual(['Society'])

  const natureExpert = buttons.get('Nature Expert')
  if (!natureExpert) throw new Error('Missing Nature expert control')
  ;(natureExpert.onClick as () => void)()
  expect(ranksAt(c, entries).Nature).toBe(2)
  expect(c.skillIncreases).toEqual({ 3: 'Nature' })

  c = { ...c, level: 7 }
  const masterButtons = findButtons(SkillsSection(props()))
  const natureMaster = masterButtons.get('Nature Master')
  if (!natureMaster) throw new Error('Missing Nature master control')
  expect(natureMaster.disabled).toBe(false)
  ;(natureMaster.onClick as () => void)()
  expect(ranksAt(c, entries).Nature).toBe(3)
  expect(c.skillIncreases).toEqual({ 3: 'Nature', 7: 'Nature' })
})

it('sorts all skills with Lore and allows trained and Lore rank increases', () => {
  let c: Character = { ...base, level: 8, background: 'Fey Bound', skillPicks: ['Society'] }
  const entries = [ranger, feyBound]
  const props = () => ({ c, entries, save: (patch: Partial<Character>) => { c = { ...c, ...patch } } })
  const markup = renderToStaticMarkup(<SkillsSection {...props()} />)
  expect(markup.indexOf('class="skill-name">Diplomacy')).toBeLessThan(markup.indexOf('class="skill-name">Fey Lore'))
  expect(markup.indexOf('class="skill-name">Fey Lore')).toBeLessThan(markup.indexOf('class="skill-name">Intimidation'))
  expect(markup).not.toContain('Perception')
  expect(markup).not.toContain('Fortitude')
  const offense = renderToStaticMarkup(<SkillsSection {...props()} part="offense" />)
  expect(offense).not.toContain('skill-name">Perception')
  expect(renderToStaticMarkup(<SkillsSection {...props()} part="senses" />)).toContain('skill-name">Perception')
  const defense = renderToStaticMarkup(<SkillsSection {...props()} part="defense" />)
  expect(defense.indexOf('Fortitude')).toBeLessThan(defense.indexOf('Reflex'))
  expect(defense.indexOf('Reflex')).toBeLessThan(defense.indexOf('Will'))

  const buttons = findButtons(SkillsSection(props()))
  const acrobatics = buttons.get('Acrobatics Trained')
  const loreExpert = buttons.get('Fey Lore Expert')
  if (!acrobatics || !loreExpert) throw new Error('Missing skill proficiency controls')
  expect(acrobatics.disabled).toBe(false)
  expect(loreExpert.disabled).toBe(false)
  ;(acrobatics.onClick as () => void)()
  ;(loreExpert.onClick as () => void)()
  expect(c.skillPicks).toEqual(['Society', 'Acrobatics'])
  expect(c.skillIncreases).toEqual({ 3: 'Fey Lore' })
  expect(ranksAt(c, entries)['Fey Lore']).toBe(2)
})

it('raises save and Perception ranks from class feature text and summarizes defenses', () => {
  const feature = (name: string, level: number, description: string): ContentEntry => ({
    id: name, systems: ['pf2e'], kind: 'classFeature', source: 'official', name, level, traits: [],
    description, data: { class: 'Ranger' }, effects: [], updatedAt: 0,
  })
  const entries = [
    ranger,
    feature('Iron Will', 3, 'Your proficiency rank for Will saves increases to expert.'),
    feature('Evasion', 7, 'Your proficiency rank for Reflex saves increases to master.'),
    feature('Juggernaut', 11, 'Your proficiency rank for Fortitude saves increases to master.'),
    feature('Greater Natural Reflexes', 15, 'Your proficiency rank for Reflex saves increases to legendary.'),
    feature('Ranger Expertise', 9, 'Your proficiency rank for your ranger class DC increases to expert.'),
  ]
  const c: Character = { ...base, level: 20 }
  expect(ranksAt(c, entries)).toMatchObject({ Fortitude: 3, Reflex: 4, Will: 2 })
  expect(defenseSummary(c, entries)).toMatchObject({ fortitude: 26, reflex: 28, will: 24 })
})

it('shows weapon proficiency in Offense and armor proficiency in Equipment', () => {
  const klass: ContentEntry = {
    ...ranger,
    data: {
      ...ranger.data,
      attack_proficiency: 'Trained in simple weapons, Trained in martial weapons, Trained in unarmed attacks',
      defense_proficiency: 'Trained in light armor, Trained in medium armor, Trained in unarmored defense',
    },
  }
  const upgrades = (name: string, level: number, description: string): ContentEntry => ({
    id: name, systems: ['pf2e'], kind: 'classFeature', source: 'official', name, level, traits: [],
    description, data: { class: 'Ranger' }, effects: [], updatedAt: 0,
  })
  const entries = [
    klass,
    upgrades('Weapon Mastery', 13, 'Your proficiency ranks for simple and martial weapons and unarmed attacks increase to master.'),
    upgrades('Medium Armor Expertise', 11, 'Your proficiency ranks for light armor, medium armor, and unarmored defense increase to expert.'),
  ]
  const c: Character = { ...base, level: 13 }
  expect(weaponRanks(c, entries)).toEqual({ Simple: 3, Martial: 3, Advanced: 0, Unarmed: 3 })
  expect(armorRanks(c, entries)).toEqual({ Light: 2, Medium: 2, Heavy: 0, Unarmored: 2 })
  const props = { c, entries, save: () => {} }
  const offense = renderToStaticMarkup(<SkillsSection {...props} part="offense" />)
  expect(offense).not.toContain('Initiative bonus')
  expect(offense).toContain('class="prof-badges"')
  expect(renderToStaticMarkup(<SkillsSection {...props} part="defense" />)).not.toContain('class="prof-badges"')
  expect(renderToStaticMarkup(<ArmorProficiency c={c} entries={entries} />)).toContain('Unarmored')
})
