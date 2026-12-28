import { Children, isValidElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, onTestFinished, vi } from 'vitest'
import * as builder from './builder'
import { activeBattleForm, armorClass, bulkLimits, favoredTerrainBenefits, maxHp, movementSpeeds, ownedWeapons, protectCompanionApplies, protectCompanionTarget, savingThrowBreakdown, temporaryHpGrant, weaponAttack } from './builder'
import { activeStatusNames, DeviseAStratagemToggle, HuntPreyToggle, StatusesContent, StatusesSummary, parryTrait } from './StatusesSection'
import { automatedSpellStatusControls, ProtectCompanionOptions, SpiritOfTheBeastOptions, ZealousConvictionToggle } from './SpellsSection'
import { SearchableSelect } from './SearchableSelect'
import { fulminatingShotBonus } from './fulminatingShot'
import type { Character, ContentEntry } from './types'
import { getSettings, updateSettings } from './settings'
import { ANCESTRAL_AVATAR } from './battleForms'
import { FavoredTerrainSelector, SkillsSection } from './SkillsSection'
import { ablativePlatingChange, shieldDamageChange, shieldStats, shieldTemporaryHp } from './builder'

it('shows only the distinct active status count, including conditions', () => {
  const c: Character = { id: 'status-count', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<StatusesSummary c={character} entries={[]} save={() => {}} />)
  expect(render(c)).toContain('<strong>Statuses</strong><span>0</span>')
  const active = { ...c, activeSpells: ['Bless', 'Bless'], conditions: { doomed: 1, frightened: 2 } }
  const html = render(active)
  expect(html).toContain('<strong>Statuses</strong><span>3</span>')
  expect(html).not.toContain('Bless')
  expect(html).not.toContain('Active')
  expect(html).not.toContain('<button')
  expect(render({ ...active, conditions: { doomed: 0 } })).toContain('<span>1</span>')
  const feats: Character = { ...c, feats: [
    { name: 'Poison Weapon', type: 'Skill Feat', level: 1 },
    { name: 'Sacred Defense', type: 'Skill Feat', level: 1 },
  ] }
  expect(render(feats)).toContain('<span>0</span>')
  expect(render({ ...feats, poisonWeaponActive: true, activeFeatEffects: ['Sacred Defense'] })).toContain('<span>2</span>')
})

it('shows Cheetah’s Elixir as an available and active status', () => {
  const name = "Cheetah's Elixir (Greater)"
  const c: Character = { id: 'elixir-status', name: 'Test', systems: ['pf2e'], level: 9,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [{ name, qty: 1 }], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<StatusesContent c={character} entries={[]} save={() => {}} />)
  expect(render(c)).toContain('Cheetah&#x27;s Elixir (Greater) active (statuses)')
  expect(renderToStaticMarkup(<StatusesSummary c={{ ...c, activeFeatEffects: [name] }} entries={[]} save={() => {}} />))
    .toContain('<strong>Statuses</strong><span>1</span>')
})

function findToggle(node: ReactNode, label: string): ((event: { target: { checked: boolean } }) => void) | undefined {
  let result: ((event: { target: { checked: boolean } }) => void) | undefined
  Children.forEach(node, child => {
    if (result || !isValidElement<Record<string, unknown>>(child)) return
    result = child.type === 'input' && child.props['aria-label'] === label
      ? child.props.onChange as typeof result
      : findToggle(child.props.children as ReactNode, label)
  })
  return result
}

function findButton(node: ReactNode, label: string): (() => void) | undefined {
  let result: (() => void) | undefined
  Children.forEach(node, child => {
    if (result || !isValidElement<Record<string, unknown>>(child)) return
    result = child.type === 'button' && child.props['aria-label'] === label
      ? () => (child.props.onClick as (event: { preventDefault: () => void; stopPropagation: () => void }) => void)(
        { preventDefault() {}, stopPropagation() {} })
      : findButton(child.props.children as ReactNode, label)
  })
  return result
}

function findSelect(node: ReactNode, label: string): ((event: { target: { value: string } }) => void) | undefined {
  let result: ((event: { target: { value: string } }) => void) | undefined
  Children.forEach(node, child => {
    if (result || !isValidElement<Record<string, unknown>>(child)) return
    result = (child.type === 'select' || child.type === SearchableSelect) && child.props['aria-label'] === label
      ? child.props.onChange as typeof result
      : findSelect(child.props.children as ReactNode, label)
  })
  return result
}

it.each([
  ['Avatar', 'spell'], ['Untamed Shift', 'spell'], ['Heroic Defiance', 'feat'], ['Zealous Conviction', 'spell'],
] as const)('skips unused %s description lookups in statuses', (name, kind) => {
  let reads = 0
  const entry: ContentEntry = { id: name, get name() { reads++; return name }, kind,
    systems: ['pf2e'], source: 'official', level: 1, traits: [], description: '',
    data: {}, effects: [], updatedAt: 0 }
  const c: Character = { id: 'hidden-status-work', name: 'Test', systems: ['pf2e'], level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const props = { c, entries: [entry], save: () => {} }
  StatusesContent(props)
  reads = 0
  StatusesContent(props)
  expect(reads).toBe(0)
})

it('toggles Ant Haul from statuses and updates both Bulk limits', () => {
  const spell: ContentEntry = { id: 'ant-haul', name: 'Ant Haul', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: 'Carry more Bulk.', data: {}, effects: [], updatedAt: 0 }
  let c: Character = { id: 'ant-haul-test', name: 'Test', systems: ['pf2e'], level: 1, className: 'Druid',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    spellcasting: { ability: 'wis', tradition: 'Primal', rank: 1, slots: {}, prepared: { '1:0': spell.id } },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = () => StatusesContent({ c, entries: [spell], save })
  expect(bulkLimits(c, [spell])).toMatchObject({ encumbered: 5, maximum: 10 })
  findToggle(content(), 'Ant Haul status')!({ target: { checked: true } })
  expect(c.activeSpells).toContain('Ant Haul')
  expect(bulkLimits(c, [spell])).toMatchObject({ encumbered: 8, maximum: 16,
    bonuses: [{ source: 'Ant Haul', encumbered: 3, maximum: 6 }] })
  expect(activeStatusNames({ c: c, entries: [spell] }).join(', ')).toContain('Ant Haul')
  findToggle(content(), 'Ant Haul status')!({ target: { checked: false } })
  expect(c.activeSpells).not.toContain('Ant Haul')
  expect(bulkLimits(c, [spell])).toMatchObject({ encumbered: 5, maximum: 10 })
  expect(findToggle(StatusesContent({ c: { ...c, spellcasting: undefined }, entries: [spell], save }), 'Ant Haul status')).toBeUndefined()
})

it.each([2, 3, 5, 10])('locks Environmental Endurance at rank %i without status helper text', rank => {
  const previous = getSettings().dailySpellStatuses
  onTestFinished(() => updateSettings({ dailySpellStatuses: previous }))
  updateSettings({ dailySpellStatuses: true })
  const spell: ContentEntry = { id: 'endurance', name: 'Environmental Endurance', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: [], description: '', data: { actions: '10 minutes', duration_text: 'Until your next daily preparations' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'endurance-test', name: 'Test', systems: ['pf2e'], level: rank * 2,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    spells: [{ name: spell.name, rank, cantrip: false }], feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const props = { c, entries: [spell], save: () => {} }
  const markup = renderToStaticMarkup(<StatusesContent {...props} />)
  expect(markup).not.toContain(`rank ${rank}:`)
  expect(markup).not.toContain('10 minutes')
  expect(markup).toMatch(/aria-label="Environmental Endurance status"[^>]*disabled=""[^>]*checked=""/)
  expect(activeStatusNames({ ...props }).join(', ')).toContain('Environmental Endurance')
  expect(c.activeSpells).toBeUndefined()
  updateSettings({ dailySpellStatuses: false })
  expect(builder.isSpellActive(c, [spell], spell.name)).toBe(false)
  expect(renderToStaticMarkup(<StatusesContent {...props} />)).not.toContain(`rank ${rank}:`)
})

it('locks eight-hour False Vitality while available and applies its temporary HP', () => {
  const previous = getSettings().dailySpellStatuses
  onTestFinished(() => updateSettings({ dailySpellStatuses: previous }))
  updateSettings({ dailySpellStatuses: true })
  const spell: ContentEntry = { id: 'false-vitality', name: 'False Vitality', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: [], description: '', data: { duration_text: '8 hours' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'vitality-test', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    spells: [{ name: spell.name, rank: 2, cantrip: false }], feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const props = { c, entries: [spell], save: () => {} }
  expect(renderToStaticMarkup(<StatusesContent {...props} />))
    .toMatch(/aria-label="False Vitality status"[^>]*disabled=""[^>]*checked=""/)
  expect(activeStatusNames(props)).toContain('False Vitality')
  expect(temporaryHpGrant(c, [spell])).toMatchObject({ value: 34, grants: [{ source: 'False Vitality', value: 34 }] })
  expect(temporaryHpGrant({ ...c, spells: [] }, [spell])).toBeUndefined()
  expect(builder.dailySpellRank(c, [{ ...spell, data: { duration_text: '1 hour' } }], spell.name)).toBeUndefined()
  const prepared: Character = { ...c, className: 'Wizard', spells: [],
    spellcasting: { ability: 'int', tradition: 'Arcane', rank: 2, slots: {}, prepared: { '3:0': spell.id } } }
  expect(renderToStaticMarkup(<StatusesContent c={prepared} entries={[spell]} save={() => {}} />))
    .toMatch(/aria-label="False Vitality status"[^>]*disabled=""[^>]*checked=""/)
  expect(temporaryHpGrant(prepared, [spell])?.value).toBe(13)
  updateSettings({ dailySpellStatuses: false })
  expect(temporaryHpGrant(c, [spell])).toBeUndefined()
  expect(renderToStaticMarkup(<StatusesContent {...props} />))
    .not.toMatch(/aria-label="False Vitality status"[^>]*disabled=""/)
})

it('uses selected spell slot rank for daily statuses without activating unrelated spells', () => {
  const previous = getSettings().dailySpellStatuses
  onTestFinished(() => updateSettings({ dailySpellStatuses: previous }))
  updateSettings({ dailySpellStatuses: true })
  const spell: ContentEntry = { id: 'endurance-slot', name: 'Environmental Endurance', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 2, traits: [], description: '', data: { duration_text: 'Until your next daily preparations' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'endurance-slot-test', name: 'Test', systems: ['pf2e'], level: 10, className: 'Druid',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    spellcasting: { ability: 'wis', tradition: 'Primal', rank: 1, slots: {}, prepared: { '3:0': spell.id } },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  expect(builder.dailySpellRank(c, [spell], spell.name)).toBe(3)
  expect(renderToStaticMarkup(<StatusesContent c={c} entries={[spell]} save={() => {}} />))
    .toMatch(/aria-label="Environmental Endurance status"[^>]*disabled=""[^>]*checked=""/)
  expect(builder.dailySpellRank({ ...c, spellcasting: { ...c.spellcasting!, prepared: {} } }, [spell], spell.name)).toBeUndefined()
  expect(builder.isSpellActive({ ...c, spells: [{ name: 'Light', rank: 1, cantrip: true }] }, [], 'Light')).toBe(false)
})

it.each(['Speak with Plants', 'Vanishing Tracks'])('keeps known %s locked in spell and status controls', name => {
  const previous = getSettings().explorationSpellStatuses
  onTestFinished(() => updateSettings({ explorationSpellStatuses: previous }))
  updateSettings({ explorationSpellStatuses: true })
  const spell: ContentEntry = { id: name, name, systems: ['pf2e'], kind: 'spell',
    source: 'official', level: name === 'Speak with Plants' ? 3 : 1, traits: [], description: '',
    data: { actions: 'Two Actions' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'exploration-test', name: 'Test', systems: ['pf2e'], level: 8,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    spells: [{ name, rank: spell.level, cantrip: false }], feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const props = { c, entries: [spell], save: () => {} }
  expect(builder.isSpellActive(c, [spell], name)).toBe(true)
  expect(renderToStaticMarkup(<StatusesContent {...props} />))
    .toMatch(new RegExp(`aria-label="${name} status"[^>]*disabled=""[^>]*checked=""`))
  const summary = activeStatusNames({ ...props }).join(', ')
  expect(summary).toContain(name)
  expect(activeStatusNames({ ...props, c: { ...c, activeSpells: [name] } }).join(', ').split(name)).toHaveLength(2)
  expect(builder.isSpellActive({ ...c, spells: [] }, [spell], name)).toBe(false)
  expect(activeStatusNames({ ...props, c: { ...c, spells: [], activeSpells: [name] } }).join(', ')).not.toContain(name)
  updateSettings({ explorationSpellStatuses: false })
  expect(builder.isSpellActive(c, [spell], name)).toBe(false)
  expect(builder.isSpellActive({ ...c, activeSpells: [name] }, [spell], name)).toBe(true)
  expect(renderToStaticMarkup(<StatusesContent {...props} />))
    .not.toMatch(new RegExp(`aria-label="${name} status"[^>]*disabled=""`))
})

it.each([['Speak with Plants', 3], ['Vanishing Tracks', 1]] as const)(
  'shows locked %s selected in class slots', (name, rank) => {
    const previous = getSettings().explorationSpellStatuses
    onTestFinished(() => updateSettings({ explorationSpellStatuses: previous }))
    updateSettings({ explorationSpellStatuses: true })
    const spell: ContentEntry = { id: name, name, systems: ['pf2e'], kind: 'spell',
      source: 'official', level: rank, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }
    const c: Character = { id: 'class-exploration', name: 'Test', systems: ['pf2e'], level: 8, className: 'Druid',
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      spellcasting: { ability: 'wis', tradition: 'Primal', rank: 1, slots: {}, prepared: { [`${rank}:0`]: spell.id } },
      feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
    const html = renderToStaticMarkup(<StatusesContent c={c} entries={[spell]} save={() => {}} />)
    expect(html).toMatch(new RegExp(`aria-label="${name} status"[^>]*disabled=""[^>]*checked=""`))
  },
)

it('toggles Torch Goblin from statuses', () => {
  let c: Character = { id: 'torch', name: 'Test', systems: ['pf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Torch Goblin', type: 'Ancestry Feat', level: 5 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  findToggle(StatusesContent({ c, entries: [], save }), 'Torch Goblin active')!({ target: { checked: true } })
  expect(c.activeFeatEffects).toContain('Torch Goblin')
  findToggle(StatusesContent({ c, entries: [], save }), 'Torch Goblin active')!({ target: { checked: false } })
  expect(c.activeFeatEffects).not.toContain('Torch Goblin')
})

it('controls Come and Get Me from statuses while raging', () => {
  const feat: ContentEntry = { id: 'come-and-get-me', name: 'Come and Get Me', systems: ['pf2e'], kind: 'feat',
    source: 'official', level: 10, traits: ['Barbarian'], description: 'You become off-guard.',
    data: { actions: 'Single Action' }, effects: [], updatedAt: 0 }
  let c: Character = { id: 'barbarian', name: 'Test', systems: ['pf2e'], level: 10, className: 'Barbarian',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, raging: false,
    feats: [{ name: feat.name, type: 'Class Feat', level: 10, sourceId: feat.id }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = () => StatusesContent({ c, entries: [feat], save })
  expect(renderToStaticMarkup(content())).toContain('aria-label="Come and Get Me status" disabled=""')
  expect(renderToStaticMarkup(<StatusesContent c={{ ...c, level: 9 }} entries={[feat]} save={save} />))
    .not.toContain('Come and Get Me status')
  c = { ...c, raging: true }
  findToggle(content(), 'Come and Get Me status')!({ target: { checked: true } })
  expect(c.activeFeatEffects).toContain(feat.name)
  expect(renderToStaticMarkup(content())).toMatch(/aria-label="Come and Get Me status" checked=""/)
  expect(activeStatusNames({ c: c, entries: [feat] }).join(', ')).toContain('Come and Get Me')
  findToggle(content(), 'Come and Get Me status')!({ target: { checked: false } })
  expect(c.activeFeatEffects).not.toContain(feat.name)
})

it('shows shield action details and toggles a klar in statuses', () => {
  let c: Character = { id: 'klar', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    shield: { id: 'klar', name: 'Klar', hardness: 3, hp: 12, damage: 0, equipped: true, raised: false } }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = StatusesContent({ c, entries: [], save })
  const markup = renderToStaticMarkup(content)
  expect(markup).toContain('aria-label="Raise Klar status"')
  expect(markup).toContain('aria-haspopup="dialog">Raise Klar (+2 AC)</button>')
  expect(markup).toContain('until the start of your next turn')
  findToggle(content, 'Raise Klar status')!({ target: { checked: true } })
  expect(c.shield?.raised).toBe(true)
  expect(activeStatusNames({ c: c, entries: [] }).join(', '))
    .toContain('Raise Klar')
  findToggle(StatusesContent({ c, entries: [], save }), 'Raise Klar status')!({ target: { checked: false } })
  expect(c.shield?.raised).toBe(false)
})

it('omits Divine Strike from statuses even when its use is recorded', () => {
  const c: Character = { id: 'divine-strike', name: 'Test', systems: ['pf2e'], level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Divine Strike', type: 'Class Feat', level: 10, slot: 'class:10:0' }],
    dailyFeatUses: { Other: true, 'Divine Strike': true }, equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = () => {}
  expect(renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={save} part="offense" />)).not.toContain('Divine Strike used')
  expect(renderToStaticMarkup(<StatusesContent c={c} entries={[]} save={save} />)).not.toContain('Divine Strike')
  expect(activeStatusNames({ c: c, entries: [] }).join(', ')).not.toContain('Divine Strike')
})

it('toggles Cloud Array in statuses only for a character with the active feat', () => {
  const feat: ContentEntry = { id: 'cloud-array', name: 'Cloud Array', systems: ['sf2e'], kind: 'feat',
    source: 'official', level: 4, traits: ['Archetype'], description: 'The cloud persists for 1 round.',
    data: { actions: 'Single Action' }, effects: [], updatedAt: 0 }
  let c: Character = { id: 'cloud', name: 'Test', systems: ['sf2e'], level: 4,
    abilities: { str: 10, dex: 10, con: 14, int: 10, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Archetype Feat', level: 4, sourceId: feat.id }],
    activeFeatEffects: ['Other'], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = () => StatusesContent({ c, entries: [feat], save })
  expect(renderToStaticMarkup(content())).toContain('aria-label="Cloud Array status"')
  findToggle(content(), 'Cloud Array status')!({ target: { checked: true } })
  expect(c.activeFeatEffects).toEqual(['Other', 'Cloud Array'])
  expect(activeStatusNames({ c: c, entries: [feat] }).join(', ')).toContain('Cloud Array')
  findToggle(content(), 'Cloud Array status')!({ target: { checked: false } })
  expect(c.activeFeatEffects).toEqual(['Other'])
  for (const character of [{ ...c, level: 3 }, { ...c, feats: [] }, { ...c, systems: ['pf2e'] as Character['systems'] }]) {
    expect(renderToStaticMarkup(<StatusesContent c={character} entries={[feat]} save={save} />)).not.toContain('Cloud Array status')
    expect(activeStatusNames({ c: { ...character, activeFeatEffects: ['Cloud Array'] }, entries: [feat] }).join(', '))
      .not.toContain('Cloud Array')
  }
})

it('toggles Telluric Power from statuses and only lists it for an active feat', () => {
  const feat: ContentEntry = { id: 'telluric', name: 'Telluric Power', systems: ['pf2e'], kind: 'feat',
    source: 'official', level: 13, traits: ['Dwarf'], description: '', data: {}, effects: [], updatedAt: 0 }
  let c: Character = { id: 'telluric', name: 'Test', systems: ['pf2e'], level: 13,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Ancestry Feat', level: 13, sourceId: feat.id }],
    activeFeatEffects: ['Other'], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  findToggle(StatusesContent({ c, entries: [feat], save }), 'Telluric Power status')!({ target: { checked: true } })
  expect(c.activeFeatEffects).toEqual(['Other', 'Telluric Power'])
  const summary = StatusesSummary({ c, entries: [feat], save })
  expect(activeStatusNames({ c, entries: [feat] })).toContain('Telluric Power')
  expect(renderToStaticMarkup(summary)).not.toContain('type="checkbox"')
  findToggle(StatusesContent({ c, entries: [feat], save }), 'Telluric Power status')!({ target: { checked: false } })
  expect(c.activeFeatEffects).toEqual(['Other'])
  expect(renderToStaticMarkup(<StatusesContent c={{ ...c, level: 12 }} entries={[feat]} save={save} />))
    .not.toContain('Telluric Power status')
})

it('counts Sacred Defense and toggles it in statuses', () => {
  const feat: ContentEntry = { id: 'sacred-defense', name: 'Sacred Defense', systems: ['pf2e'], kind: 'feat',
    source: 'official', level: 7, traits: ['General', 'Skill'], description: 'Protective blessing.',
    data: { actions: 'Single Action' }, effects: [], updatedAt: 0 }
  let c: Character = { id: 'sacred', name: 'Test', systems: ['pf2e'], level: 7,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: feat.name, type: 'Skill Feat', level: 7, sourceId: feat.id }],
    activeFeatEffects: ['Other'], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = () => StatusesContent({ c, entries: [feat], save })
  const summary = () => StatusesSummary({ c, entries: [feat], save })
  expect(renderToStaticMarkup(content())).toContain('aria-haspopup="dialog">Sacred Defense')
  expect(activeStatusNames({ c, entries: [feat] })).not.toContain('Sacred Defense')
  expect(renderToStaticMarkup(summary())).not.toContain('type="checkbox"')
  findToggle(content(), 'Sacred Defense status')!({ target: { checked: true } })
  expect(c.activeFeatEffects).toEqual(['Other', 'Sacred Defense'])
  expect(activeStatusNames({ c, entries: [feat] })).toContain('Sacred Defense')
  expect(renderToStaticMarkup(summary())).not.toContain('type="checkbox"')
  findToggle(content(), 'Sacred Defense status')!({ target: { checked: false } })
  expect(c.activeFeatEffects).toEqual(['Other'])
  const lowerLevel = { ...c, level: 6, activeFeatEffects: ['Sacred Defense'] }
  expect(renderToStaticMarkup(<StatusesContent c={lowerLevel} entries={[feat]} save={save} />)).not.toContain('Sacred Defense')
  expect(activeStatusNames({ c: lowerLevel, entries: [feat] }).join(', ')).not.toContain('Sacred Defense')
})

it('activates and dismisses Invoke the Leviathan in statuses', () => {
  let c: Character = { id: 'leviathan', name: 'Test', systems: ['sf2e'], level: 17,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Invoke the Leviathan', type: 'Ancestry Feat', level: 17 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = () => StatusesContent({ c, entries: [], save })
  findButton(content(), 'Invoke the Leviathan active')!()
  expect(c.dailyFeatUses?.['Invoke the Leviathan']).toBe(true)
  expect(activeBattleForm(c, [])).toMatchObject({ size: 'Gargantuan', temporaryHp: 10, athletics: 25 })
  expect(armorClass(c, [])).toBe(39)
  expect(movementSpeeds(c, []).map(speed => [speed.name, speed.feet])).toEqual([['Land', 10], ['Swim', 60], ['Fly', 40]])
  expect(weaponAttack(c, [], ownedWeapons(c, [])[0])).toMatchObject({ damage: '3d10+15 bludgeoning', reach: 30 })
  expect(renderToStaticMarkup(content())).toContain('Damage: 3d10+15 sonic')
  expect(activeStatusNames({ c: c, entries: [] }).join(', ')).toContain('Invoke the Leviathan')
  findButton(content(), 'Invoke the Leviathan active')!()
  expect(activeBattleForm(c, [])).toBeUndefined()
  expect(renderToStaticMarkup(content())).toContain('Healing: 5d8 HP')
  expect(renderToStaticMarkup(content())).toMatch(/aria-label="Invoke the Leviathan active"[^>]*disabled=""/)
})

it('toggles Boost independently for each held weapon and shows active damage in statuses', () => {
  const caster: ContentEntry = { id: 'caster', name: 'Advanced Plasma Caster', systems: ['sf2e'], kind: 'weapon',
    source: 'official', level: 8, traits: ['Boost d10'], description: '', effects: [], updatedAt: 0,
    data: { damage: '2d8 fire', hands: 1, weapon_type: 'Ranged', weapon_category: 'Martial' } }
  const rifle: ContentEntry = { ...caster, id: 'rifle', name: 'Boost Rifle', level: 1, traits: ['Boost d4'] }
  let c: Character = { id: 'boost-status', name: 'Test', systems: ['sf2e'], level: 10, feats: [],
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    weapons: [caster, rifle].map(entry => ({ id: entry.id, name: entry.name, potency: 0, striking: 0, runes: [] })),
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = [caster, rifle]
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  findButton(StatusesContent({ c, entries, save }), 'Boost: Advanced Plasma Caster')!()
  expect(c.boostedWeaponIds).toEqual(['caster'])
  expect(activeStatusNames({ c: c, entries: entries }).join(', ')).toContain('Boost (Advanced Plasma Caster: 2d10)')
  expect(renderToStaticMarkup(<StatusesContent c={c} entries={entries} save={save} />))
    .toContain('aria-label="Boost: Advanced Plasma Caster" aria-pressed="true"')
  findButton(StatusesContent({ c, entries, save }), 'Boost: Boost Rifle')!()
  expect(c.boostedWeaponIds).toEqual(['caster', 'rifle'])
  findButton(StatusesContent({ c, entries, save }), 'Boost: Advanced Plasma Caster')!()
  expect(c.boostedWeaponIds).toEqual(['rifle'])
  c = { ...c, weapons: c.weapons?.map(item => item.id === 'rifle' ? { ...item, stowed: true } : item) }
  expect(activeStatusNames({ c: c, entries: entries }).join(', ')).toContain('Boost (Boost Rifle')
  findButton(StatusesContent({ c, entries, save }), 'Boost: Boost Rifle')!()
  expect(c.boostedWeaponIds).toEqual([])
  expect(renderToStaticMarkup(<StatusesContent c={c} entries={entries} save={save} />)).not.toContain('Boost (Boost Rifle')
})

it('does not show fist-only Hydraulic Pistons Boost on hand weapons', () => {
  const weapons: ContentEntry[] = ['Battleglove', 'Crimson Claw'].map(name => ({
    id: name, name, systems: ['sf2e'], kind: 'weapon', source: 'official', level: 1,
    traits: ['Agile', 'Free-Hand'], description: '', effects: [], updatedAt: 0,
    data: { damage: '1d4 bludgeoning', hands: 1, weapon_type: 'Melee', weapon_category: 'Simple' },
  }))
  const c: Character = { id: 'pistons', name: 'Test', systems: ['sf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Hydraulic Pistons', type: 'Ancestry Feat', level: 5 }],
    weapons: weapons.map(entry => ({ id: entry.id, name: entry.name, potency: 0, striking: 0, runes: [] })),
    boostedWeaponIds: weapons.map(entry => entry.id), equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<StatusesContent c={c} entries={weapons} save={() => {}} />)
  expect(renderToStaticMarkup(<StatusesContent c={{ ...c, weapons: [] }} entries={weapons} save={() => {}} />))
    .toContain('aria-label="Boost: Fist"')
  expect(markup).not.toContain('aria-label="Boost: Battleglove"')
  expect(markup).not.toContain('aria-label="Boost: Crimson Claw"')
  const summary = activeStatusNames({ c: c, entries: weapons }).join(', ')
  expect(summary).not.toContain('Boost (Battleglove')
  expect(summary).not.toContain('Boost (Crimson Claw')
})

it('changes favored terrain from statuses only after gaining Terrain Master', () => {
  let c: Character = { id: 'terrain-status', name: 'Test', systems: ['pf2e'], level: 11, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Favored Terrain', type: 'Class Feat', level: 2, choice: 'Plains' },
      { name: 'Terrain Master', type: 'Class Feat', level: 8 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const render = () => renderToStaticMarkup(<StatusesContent c={c} entries={[]} save={save} />)
  expect(render()).toContain('aria-label="Favored Terrain status terrain"')
  expect(render()).not.toContain('aria-label="Favored Terrain options"')
  expect(render()).not.toMatch(/Favored Terrain<\/button>\s*<label>Favored Terrain/)
  expect(render()).toMatch(/aria-label="Favored Terrain status" disabled="" checked=""/)
  const selector = FavoredTerrainSelector({ c, save, status: true })!
  const select = Children.toArray(selector.props.children).find(child => isValidElement(child) && child.type === 'select')
  if (!isValidElement<{ onChange: (event: { target: { value: string } }) => void }>(select)) throw Error('Missing terrain selector')
  select.props.onChange({ target: { value: 'Aquatic' } })
  expect(favoredTerrainBenefits(c, [])?.terrain).toBe('Aquatic')
  expect(render()).toContain('<option selected="">Aquatic</option>')
  c = { ...c, favoredTerrain: 'Forest' }
  expect(render()).toContain('<option selected="">Forest</option>')
  c = { ...c, favoredTerrain: undefined, feats: c.feats.map(feat =>
    feat.name === 'Favored Terrain' ? { ...feat, choice: 'Invalid' } : feat) }
  expect(render()).toContain('<option value="" selected="">Choose terrain</option>')
  c = { ...c, feats: c.feats.map(feat => feat.name === 'Favored Terrain' ? { ...feat, choice: undefined } : feat) }
  expect(render()).toContain('<option value="" selected="">Choose terrain</option>')
  c = { ...c, level: 7 }
  expect(render()).not.toContain('aria-label="Favored Terrain status terrain"')
  expect(render()).not.toMatch(/aria-label="Favored Terrain status"[^>]*disabled/)
  c = { ...c, level: 11, feats: c.feats.filter(feat => feat.name !== 'Favored Terrain') }
  expect(render()).not.toContain('aria-label="Favored Terrain status terrain"')
})

it('switches Crimson Claw between Fire and Slashing from Statuses', () => {
  let c: Character = { id: 'crimson-status', name: 'Test', systems: ['sf2e'], level: 1, feats: [],
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    weapons: [{ id: 'crimson-claw', name: 'Crimson Claw', potency: 0, striking: 0, runes: [] }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entry: ContentEntry = { id: 'crimson-claw', name: 'Crimson Claw', systems: ['sf2e'], kind: 'weapon',
    source: 'official', level: 1, traits: [], description: '', effects: [], updatedAt: 0,
    data: { damage: '2d6 fire', hands: 1, weapon_type: 'Melee', weapon_category: 'Advanced' },
    weaponModes: [
      { id: 'mode-1', damageType: 'fire', traits: ['Powered'] },
      { id: 'mode-2', damageType: 'slashing', traits: ['Analog'] },
    ] }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const toggle = findToggle(StatusesContent({ c, entries: [entry], save }), 'Crimson Claw mode status: Crimson Claw')!
  toggle({ target: { checked: false } })
  expect(c.weapons![0].weaponMode).toBe('mode-2')
  expect(renderToStaticMarkup(<StatusesContent c={c} entries={[entry]} save={save} />))
    .toContain('Crimson Claw: Slashing')
})

it('hides graded Crimson Claw mode status when natural claws provide Versatile S', () => {
  const entry: ContentEntry = { id: 'claw', name: 'Ultimate Crimson Claw', systems: ['sf2e'], kind: 'weapon',
    source: 'official', level: 1, traits: [], description: '', effects: [], updatedAt: 0,
    data: { damage: '1d4 fire', hands: 1, weapon_type: 'Melee', weapon_category: 'Advanced' },
    weaponModes: [{ id: 'fire', damageType: 'fire', traits: ['Powered'] },
      { id: 'slash', damageType: 'slashing', traits: ['Analog'] }] }
  const c: Character = { id: 'crimson-status-graded', name: 'Test', systems: ['sf2e'], ancestry: 'Pahtra',
    level: 1, feats: [{ name: 'Predatory', choice: 'Claw', type: 'Ancestry Feat', level: 1 }],
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    weapons: [{ id: 'claw', name: entry.name, potency: 0, striking: 0, runes: [] }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<StatusesContent c={character} entries={[entry]} save={() => {}} />)
  expect(render(c)).not.toContain('Crimson Claw mode status:')
  expect(render({ ...c, feats: [] })).toContain('Crimson Claw mode status: Ultimate Crimson Claw')
})

it.each([['Ranger', undefined], ['Ranger', 'Vindication'], ['Rogue', 'Avenger']] as const)(
  'shows Hunt Prey rules and retains the status toggle for %s', (className, subclass) => {
    let c: Character = { id: 'hunt-prey', name: 'Test', systems: ['pf2e'], level: 4, className, subclass,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
      equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
    const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
    const tree = () => HuntPreyToggle({ c, entries: [], save })
    const markup = renderToStaticMarkup(tree())
    expect(markup).toContain('aria-haspopup="dialog">Hunt Prey')
    expect(markup).toContain('Survival checks to Track it')
    expect(markup).toContain('until your next daily preparations')
    const header = renderToStaticMarkup(<HuntPreyToggle c={c} entries={[]} save={save} summary />)
    expect(header).toContain('aria-haspopup="dialog">Hunt Prey')
    expect(header).toContain('Survival checks to Track it')
    findToggle(tree(), 'Hunt Prey active')!({ target: { checked: true } })
    expect(c.huntPreyActive).toBe(true)
    expect(renderToStaticMarkup(tree())).toMatch(/aria-label="Hunt Prey active" checked=""/)
    findToggle(tree(), 'Hunt Prey active')!({ target: { checked: false } })
    expect(c.huntPreyActive).toBe(false)
  })

it('synchronizes condition and Zealous Conviction state with character statistics', () => {
  let c: Character = { id: 'statuses', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  function findInput(node: ReactNode, label: string): ((event: { target: { value: string } }) => void) | undefined {
    let result: ((event: { target: { value: string } }) => void) | undefined
    Children.forEach(node, child => {
      if (!isValidElement<Record<string, unknown>>(child)) return
      if (child.type === 'input' && child.props['aria-label'] === label)
        result = child.props.onChange as typeof result
      else result ??= findInput(child.props.children as ReactNode, label)
    })

    return result
  }
  const baseline = savingThrowBreakdown(c, [], 'Will').total
  findInput(StatusesContent({ c, entries: [], save }), 'Frightened status')!({ target: { value: '2' } })
  expect(c.conditions?.frightened).toBe(2)
  expect(savingThrowBreakdown(c, [], 'Will').total).toBe(baseline - 2)
  const fortitude = savingThrowBreakdown(c, [], 'Fortitude').total
  const hp = maxHp(c, [])
  findInput(StatusesContent({ c, entries: [], save }), 'Drained status')!({ target: { value: '3' } })
  expect(c.conditions?.drained).toBe(3)
  expect(savingThrowBreakdown(c, [], 'Fortitude').total).toBe(fortitude - 1)
  expect(maxHp(c, [])).toBe(hp - 60)
  const toggle = ZealousConvictionToggle({ c, save, rank: 10 })
  expect(renderToStaticMarkup(toggle)).toContain('> Zealous Conviction</label>')
  const input = Children.toArray(toggle.props.children).find(child => isValidElement(child) && child.type === 'input')
  if (!isValidElement<{ onChange: (event: { target: { checked: boolean } }) => void }>(input)) throw Error('Missing toggle')
  input.props.onChange({ target: { checked: true } })
  expect(c.zealousConvictionRank).toBe(10)
  const summary = activeStatusNames({ c: c, entries: [] }).join(', ')
  expect(summary).toContain('Frightened 2')
  expect(summary).toContain('Drained 3')
  expect(summary).toContain('Zealous Conviction')
  input.props.onChange({ target: { checked: false } })
  expect(c.zealousConvictionRank).toBeUndefined()
})

it('applies cursed weakness doomed only when its damage is reported', () => {
  let c: Character = { id: 'warrior', name: 'Test', systems: ['pf2e'], level: 1, className: 'Fighter',
    subclass: 'Warrior of Legend', warriorLegendDamageType: 'Piercing',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const button = () => {
    let result: { onClick: () => void; disabled?: boolean } | undefined
    const visit = (node: ReactNode) => Children.forEach(node, child => {
      if (!isValidElement<Record<string, unknown>>(child)) return
      if (child.type === 'button' && child.props['aria-label'] === 'Took piercing damage')
        result = child.props as typeof result
      else visit(child.props.children as ReactNode)
    })
    visit(StatusesContent({ c, entries: [], save }))
    return result
  }
  for (const doomed of [0, 1, 2, 3]) {
    c = { ...c, conditions: { doomed, frightened: 1 } }
    expect(button()?.disabled).toBe(doomed >= 2)
    button()!.onClick()
    expect(c.conditions).toEqual({ doomed: Math.max(doomed, 2), frightened: 1 })
  }
  c = { ...c, subclass: undefined }
  expect(button()).toBeUndefined()
})

it('shows clickable Heroic Defiance and Zealous Conviction with status checkboxes', () => {
  const entry = (kind: 'feat' | 'spell', name: string): ContentEntry => ({
    id: name, name, kind, systems: ['pf2e'], source: 'official', level: 1, traits: [],
    description: `${name} rules`, data: { actions: kind === 'feat' ? 'Reaction' : 'Two Actions' }, effects: [], updatedAt: 0,
  })
  const entries = [entry('feat', 'Heroic Defiance'), entry('feat', 'Heroic Presence'), entry('spell', 'Zealous Conviction')]
  let c: Character = { id: 'heroic-status', name: 'Test', systems: ['pf2e'], level: 20, className: 'Fighter',
    subclass: 'Warrior of Legend', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Heroic Defiance', type: 'Class Feat', level: 4 },
      { name: 'Heroic Presence', type: 'Class Feat', level: 12 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const tree = () => StatusesContent({ c, entries, save })
  const markup = renderToStaticMarkup(tree())
  for (const name of ['Heroic Defiance', 'Zealous Conviction']) {
    expect(markup).toContain(`aria-haspopup="dialog">${name}</button>`)
    expect(markup).toContain(`aria-label="${name} options"`)
  }
  findToggle(tree(), 'Heroic Defiance active')!({ target: { checked: true } })
  findToggle(tree(), 'Zealous Conviction active on self')!({ target: { checked: true } })
  expect(c.activeFeatEffects).toContain('Heroic Defiance')
  expect(c.zealousConvictionRank).toBe(10)
  expect(renderToStaticMarkup(tree())).toMatch(/aria-label="Heroic Defiance active" checked=""/)
  expect(renderToStaticMarkup(tree())).toMatch(/aria-label="Zealous Conviction active on self" checked=""/)
  findToggle(tree(), 'Heroic Defiance active')!({ target: { checked: false } })
  findToggle(tree(), 'Zealous Conviction active on self')!({ target: { checked: false } })
  expect(c.activeFeatEffects).not.toContain('Heroic Defiance')
  expect(c.zealousConvictionRank).toBeUndefined()
})

it('tracks Purify Air within the familiar aura without changing ordinary saves', () => {
  let c: Character = { id: 'purify-air', name: 'Test', systems: ['pf2e'], level: 4, className: 'Druid',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Leshy Familiar', type: 'Class Feat', level: 1 },
      { name: 'Leshy Familiar Secrets', type: 'Class Feat', level: 4, choice: 'Purify Air' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const baseline = savingThrowBreakdown(c, [], 'Fortitude').total
  const html = renderToStaticMarkup(<StatusesContent c={c} entries={[]} save={save} />)
  expect(html).toContain('aria-haspopup="dialog">Purify Air</button>')
  expect(html).toContain('Recycles air for one Medium creature')
  expect(activeStatusNames({ c: c, entries: [] }).join(', ')).not.toContain('Purify Air')
  findToggle(StatusesContent({ c, entries: [], save }), 'Purify Air status')!({ target: { checked: true } })
  expect(activeStatusNames({ c: c, entries: [] }).join(', ')).toContain('Purify Air')
  for (const name of ['Fortitude', 'Reflex', 'Will'] as const) {
    const breakdown = savingThrowBreakdown(c, [], name)
    expect(breakdown.total).toBe(baseline)
    expect(breakdown.notes).toContainEqual(expect.stringContaining('Purify Air: +2 circumstance'))
  }
  c = { ...c, feats: c.feats.map(feat => feat.name === 'Leshy Familiar Secrets' ? { ...feat, choice: 'Verdant Burst' } : feat) }
  expect(findToggle(StatusesContent({ c, entries: [], save }), 'Purify Air status')).toBeUndefined()
  expect(activeStatusNames({ c: c, entries: [] }).join(', ')).not.toContain('Purify Air')
  expect(savingThrowBreakdown(c, [], 'Fortitude').notes ?? []).not.toContainEqual(expect.stringContaining('Purify Air'))
  c = { ...c, feats: c.feats.map(feat => feat.name === 'Leshy Familiar Secrets' ? { ...feat, choice: undefined } : feat),
    familiar: { ...c.familiar, leshySecret: 'Purify Air' } }
  expect(findToggle(StatusesContent({ c, entries: [], save }), 'Purify Air status')).toBeTypeOf('function')
  findToggle(StatusesContent({ c, entries: [], save }), 'Purify Air status')!({ target: { checked: false } })
  expect(activeStatusNames({ c: c, entries: [] }).join(', ')).not.toContain('Purify Air')
})

it('includes Harden Flesh in the active summary only while the feat is active', () => {
  const c: Character = { id: 'druid', name: 'Test', systems: ['pf2e'], level: 10, className: 'Druid',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Harden Flesh', type: 'Class Feat', level: 10 }], hardenFleshActive: true,
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  expect(activeStatusNames({ c: c, entries: [] }).join(', ')).toContain('Harden Flesh')
  expect(activeStatusNames({ c: { ...c, feats: [] }, entries: [] }).join(', ')).not.toContain('Harden Flesh')
  expect(activeStatusNames({ c: { ...c, hardenFleshActive: false }, entries: [] }).join(', ')).not.toContain('Harden Flesh')
})

it('reuses spell status lookups while preserving source order, systems, and catalog changes', () => {
  let reads = 0
  const c: Character = { id: 'spell-status-index', name: 'Test', systems: ['pf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    spells: [{ name: 'Athletic Rush', rank: 1, cantrip: false }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const first: ContentEntry = { id: 'first', get name() { reads++; return 'athletic rush' },
    kind: 'spell', systems: ['pf2e'], source: 'official', level: 1, traits: [],
    description: 'First eligible spell.', data: { actions: 'Single Action' }, effects: [], updatedAt: 0 }
  const entries: ContentEntry[] = [
    { ...first, id: 'deleted', deleted: true, description: 'Deleted spell.' },
    { ...first, id: 'starfinder', systems: ['sf2e'], description: 'Starfinder spell.' },
    { ...first, id: 'feat', kind: 'feat', description: 'Not a spell.' },
    first, { ...first, id: 'later', description: 'Later eligible spell.' },
  ]
  const controls = (character = c, catalog = entries) =>
    automatedSpellStatusControls({ c: character, entries: catalog, save: () => {} })
  controls()
  reads = 0
  controls()
  expect(reads).toBe(0)
  const markup = (character = c, catalog = entries) =>
    renderToStaticMarkup(<>{controls(character, catalog).map(control => <span key={control.name}>{control.element}</span>)}</>)
  expect(markup()).toContain('First eligible spell.')
  expect(markup()).not.toMatch(/Deleted spell\.|Starfinder spell\.|Not a spell\.|Later eligible spell\./)
  expect(markup({ ...c, systems: ['sf2e'] })).toContain('Starfinder spell.')
  const changed = entries.map(entry => entry.id === first.id ? { ...entry, deleted: true } : entry)
  expect(markup(c, changed)).toContain('Later eligible spell.')
  expect(markup(c, changed)).not.toContain('First eligible spell.')
})

it('keeps indexed status actions source-ordered, system-specific, and current after catalog replacement', () => {
  const c: Character = { id: 'actions', name: 'Test', systems: ['pf2e'], level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Harden Flesh', type: 'Class Feat', level: 10 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const first: ContentEntry = { id: 'first', name: 'harden flesh', kind: 'feat', systems: ['pf2e'], source: 'official',
    level: 10, traits: [], description: 'First eligible action.', data: { actions: 'Single Action' }, effects: [], updatedAt: 0 }
  const entries: ContentEntry[] = [
    { ...first, id: 'deleted', deleted: true, description: 'Deleted action.' },
    { ...first, id: 'starfinder', systems: ['sf2e'], description: 'Starfinder action.' },
    { ...first, id: 'item', kind: 'item', description: 'Not an action feat.' },
    { ...first, id: 'passive', data: {}, description: 'Passive feat.' },
    first, { ...first, id: 'later', kind: 'classFeature', description: 'Later eligible action.' },
  ]
  const markup = (character: Character, catalog = entries) =>
    renderToStaticMarkup(<StatusesContent c={character} entries={catalog} save={() => {}} />)
  expect(markup(c)).toContain('First eligible action.')
  expect(markup(c)).not.toMatch(/Deleted action\.|Starfinder action\.|Not an action feat\.|Passive feat\.|Later eligible action\./)
  expect(markup({ ...c, systems: ['sf2e'] })).toContain('Starfinder action.')
  const changed = entries.map(entry => entry.id === first.id ? { ...entry, deleted: true } : entry)
  expect(markup(c, changed)).toContain('Later eligible action.')
  expect(markup(c, changed)).not.toContain('First eligible action.')
})

it('toggles Ancestral Embrace Avatar in statuses and reports its active form', () => {
  let c: Character = { id: 'avatar', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    armors: [{ id: 'armor', name: 'Ancestral Embrace Leather Armor', worn: true, potency: 0, resilient: 0, runes: [] }] }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = () => StatusesContent({ c, entries: [], save })
  expect(renderToStaticMarkup(content())).toContain('aria-label="Avatar status"')
  findToggle(content(), 'Avatar status')!({ target: { checked: true } })
  expect(activeBattleForm(c, [])).toMatchObject({ source: ANCESTRAL_AVATAR, speed: 70, ac: 45, attack: 33 })
  expect(activeStatusNames({ c: c, entries: [] }).join(', ')).toContain('Avatar')
  findToggle(content(), 'Avatar status')!({ target: { checked: false } })
  expect(activeBattleForm(c, [])).toBeUndefined()
  c = { ...c, activeSpells: [ANCESTRAL_AVATAR], armors: [{ ...c.armors![0], worn: false },
    { id: 'other', name: 'Other Armor', worn: true, potency: 0, resilient: 0, runes: [] }] }
  expect(renderToStaticMarkup(content())).not.toContain('aria-label="Avatar status"')
  expect(activeStatusNames({ c: c, entries: [] }).join(', ')).not.toContain('Avatar')
})

it.each([false, true])('avoids unused or repeated Protect Companion target derivation (all targets=%s)', allTargets => {
  const previous = getSettings().protectCompanionAll
  onTestFinished(() => updateSettings({ protectCompanionAll: previous }))
  updateSettings({ protectCompanionAll: allTargets })
  let reads = 0
  const c: Character = { id: 'protect-target-work', name: 'Test', systems: ['pf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    get companions() { reads++; return [{ id: 'bear', type: 'Bear', name: '' }] } }
  const tree = ProtectCompanionOptions({ c, save: () => {} })
  expect(findToggle(tree, 'Protect Companion active')).toBeDefined()
  expect(reads).toBe(allTargets ? 0 : 1)
  const specific = ProtectCompanionOptions({ c, save: () => {}, companionId: 'bear' })
  expect(findToggle(specific, 'Protect Companion on Bear')).toBeDefined()
  expect(reads).toBe(allTargets ? 1 : 2)
})

it('synchronizes Protect Companion target and active state', () => {
  const previous = getSettings().protectCompanionAll
  onTestFinished(() => updateSettings({ protectCompanionAll: previous }))
  updateSettings({ protectCompanionAll: false })
  let c: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    companions: [{ id: 'one', name: 'One', type: 'Bear' }, { id: 'two', name: 'Two', type: 'Bear' }] }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const toggle = ProtectCompanionOptions({ c, save, companionId: 'two' })
  const label = Children.toArray(toggle.props.children).find(child => isValidElement(child) && child.type === 'label')
  if (!isValidElement<{ children: ReactNode }>(label)) throw Error('Missing label')
  const input = Children.toArray(label.props.children).find(child => isValidElement(child) && child.type === 'input')
  if (!isValidElement<{ onChange: (event: { target: { checked: boolean } }) => void }>(input)) throw Error('Missing toggle')
  input.props.onChange({ target: { checked: true } })
  expect(c.protectCompanionId).toBe('two')
  expect(c.activeSpells).toContain('Protect Companion')
  expect(activeStatusNames({ c: c, entries: [] }).join(', ')).toContain('Protect Companion')
  input.props.onChange({ target: { checked: false } })
  expect(c.activeSpells).not.toContain('Protect Companion')
})

it('allows Protect Companion with only a familiar, including Calistria’s wasp', () => {
  const previous = getSettings().protectCompanionAll
  onTestFinished(() => updateSettings({ protectCompanionAll: previous }))
  updateSettings({ protectCompanionAll: false })
  let c: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 5, className: 'Witch',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    spells: [{ name: 'Protect Companion', rank: 0, cantrip: true }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  expect(protectCompanionTarget(c)?.familiar).toBe('primary')
  findToggle(ProtectCompanionOptions({ c, save }), 'Protect Companion active')!({ target: { checked: true } })
  expect(c.protectCompanionFamiliar).toBe('primary')
  expect(c.activeSpells).toContain('Protect Companion')
  c = { ...c, className: 'Druid', deity: 'Calistria', divineIntercessions: { Calistria: ['moderate-boon'] } }
  expect(protectCompanionTarget(c)?.familiar).toBe('wasp')
  findToggle(ProtectCompanionOptions({ c, save, familiarTarget: 'wasp' }), 'Protect Companion on Wasp Familiar')!
    ({ target: { checked: true } })
  expect(c.protectCompanionFamiliar).toBe('wasp')
})

it('activates Protect Companion without a selectable target and preserves its saved target', () => {
  const previous = getSettings().protectCompanionAll
  onTestFinished(() => updateSettings({ protectCompanionAll: previous }))
  updateSettings({ protectCompanionAll: true })
  let c: Character = { id: 'c', name: 'Test', systems: ['pf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    spells: [{ name: 'Protect Companion', rank: 0, cantrip: true }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    protectCompanionId: 'bear' }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  expect(renderToStaticMarkup(<ProtectCompanionOptions c={c} save={save} />)).not.toContain('disabled=""')
  findToggle(ProtectCompanionOptions({ c, save }), 'Protect Companion active')!({ target: { checked: true } })
  expect(c.protectCompanionId).toBe('bear')
  expect(protectCompanionApplies(c, [])).toBe(true)
  c = { ...c, companions: [{ id: 'bear', name: 'Bear', type: 'Bear' }, { id: 'wolf', name: 'Wolf', type: 'Wolf' }] }
  expect(renderToStaticMarkup(<ProtectCompanionOptions c={c} save={save} />)).not.toContain('Protect Companion target')
  expect(protectCompanionApplies(c, [], { companionId: 'wolf' })).toBe(true)
  updateSettings({ protectCompanionAll: false })
  expect(protectCompanionApplies(c, [], { companionId: 'bear' })).toBe(true)
  expect(protectCompanionApplies(c, [], { companionId: 'wolf' })).toBe(true)
  expect(protectCompanionApplies(c, [], { companionId: 'missing' })).toBe(false)
  expect(protectCompanionApplies(c, [])).toBe(false)
  expect(renderToStaticMarkup(<ProtectCompanionOptions c={c} save={save} />)).toContain('Protect Companion target')
  updateSettings({ protectCompanionAll: true })
  expect(protectCompanionApplies(c, [], { companionId: 'wolf' })).toBe(true)
  expect(protectCompanionApplies({ ...c, spells: [] }, [])).toBe(false)
})

it('shows Protect Companion details and an action control in statuses', () => {
  const c: Character = { id: 'protect', name: 'Test', systems: ['pf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    activeSpells: ['Protect Companion'], companions: [{ id: 'one', type: 'Bear', name: '' }] }
  const spell: ContentEntry = { id: 'protect', name: 'Protect Companion', kind: 'spell', systems: ['pf2e'], source: 'official',
    level: 1, traits: ['Cantrip'], description: 'The target gains a circumstance bonus to AC.',
    data: { actions: 'Single Action' }, effects: [], updatedAt: 0 }
  const html = renderToStaticMarkup(<StatusesContent c={c} entries={[spell]} save={() => {}} />)
  expect(html).toContain('aria-haspopup="dialog">Protect Companion</button>')
  expect(html).toContain('The target gains a circumstance bonus to AC.')
  expect(html).toContain('aria-label="Protect Companion options"')
  expect(html).toContain('aria-label="Single Action"')
  expect(html).toContain('aria-label="Protect Companion active"')
})

it('tracks Bless in Statuses and summary', () => {
  const entry: ContentEntry = { id: 'bless', name: 'Bless', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 1, traits: [], description: '', data: { actions: 'Two Actions', tradition: 'Divine' },
    effects: [], updatedAt: 1 }
  let c: Character = { id: 'bless', name: 'Test', systems: ['pf2e'], level: 3,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 18, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spells: [{ name: 'Bless', rank: 1, cantrip: false }],
  }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const findBlessChange = (node: ReactNode): ((event: { target: { checked: boolean } }) => void) | undefined => {
    let result: ((event: { target: { checked: boolean } }) => void) | undefined
    Children.forEach(node, child => {
      if (!isValidElement<Record<string, unknown>>(child)) return
      if (child.type === 'input' && child.props['aria-label'] === 'Bless status')
        result = child.props.onChange as typeof result
      else result ??= findBlessChange(child.props.children as ReactNode)
    })
    return result
  }
  const change = findBlessChange(StatusesContent({ c, entries: [entry], save }))
  if (!change) throw Error('Missing Bless status toggle')
  const html = renderToStaticMarkup(<StatusesContent c={c} entries={[entry]} save={save} />)
  expect(html).toContain('aria-haspopup="dialog">Bless</button>')
  expect(html).toContain('aria-label="Bless options"')
  expect(activeStatusNames({ c: c, entries: [entry] }).join(', ')).not.toContain('Bless')
  change({ target: { checked: true } })
  expect(c.activeSpells).toContain('Bless')
  expect(activeStatusNames({ c: c, entries: [entry] }).join(', ')).toContain('Bless')
  change({ target: { checked: false } })
  expect(c.activeSpells).not.toContain('Bless')
})

it('opens feat status details and action controls', () => {
  const feat: ContentEntry = { id: 'stratagem', name: 'Devise a Stratagem', systems: ['pf2e'], kind: 'classFeature',
    source: 'official', level: 1, traits: [], description: 'Plan an attack.', data: { actions: 'Single Action' },
    effects: [], updatedAt: 1 }
  const c: Character = { id: 'investigator', name: 'Test', systems: ['pf2e'], level: 1, className: 'Investigator',
    abilities: { str: 10, dex: 10, con: 10, int: 18, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const html = renderToStaticMarkup(<StatusesContent c={c} entries={[feat]} save={() => {}} />)
  expect(html).toContain('aria-haspopup="dialog">Devise a Stratagem</button>')
  expect(html).toContain('aria-label="Devise a Stratagem options"')
  expect(html).toContain('aria-label="Devise a Stratagem active"')
  expect(html).toContain('Plan an attack.')
})

it('toggles Summon Celestial status and tracks Summon Fiend with its active summon', () => {
  const lineage: ContentEntry = { id: 'angelkin', name: 'Angelkin', systems: ['pf2e'], kind: 'feat',
    source: 'official', level: 1, traits: ['Nephilim', 'Lineage'], description: '', data: {}, effects: [], updatedAt: 1 }
  const feat: ContentEntry = { ...lineage, id: 'summon-nephilim-kin', name: 'Summon Nephilim Kin', level: 13,
    traits: ['Nephilim'] }
  const celestial: ContentEntry = { ...lineage, id: 'summon-celestial', name: 'Summon Celestial', kind: 'spell',
    level: 5, traits: [], data: { actions: 'Three Actions' } }
  const fiend = { id: 'fiend', name: 'Test Fiend', level: 5, traits: ['Fiend'], url: '',
    abilities: [10, 10, 10, 10, 10, 10], saves: [0, 0, 0], senses: '', skills: '', speed: '',
    resistances: '', weaknesses: '', attacks: [] }
  let c: Character = { id: 'summons', name: 'Test', systems: ['pf2e'], level: 13, ancestry: 'Human', heritage: 'Nephilim',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Angelkin', type: 'Ancestry Feat', level: 1, slot: 'ancestry:1:0', sourceId: lineage.id },
      { name: 'Summon Nephilim Kin', type: 'Ancestry Feat', level: 13, slot: 'ancestry:13:0', sourceId: feat.id }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0, summonedFiend: fiend }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const entries = [lineage, feat, celestial]
  const fiendToggle = findToggle(StatusesContent({ c, entries, save }), 'Summon Fiend status')
  if (!fiendToggle) throw Error('Missing summon status toggle')
  const castToggle = findToggle(StatusesContent({ c, entries, save }), 'Summon Celestial status')
  if (!castToggle) throw Error('Missing cast Summon Celestial status toggle')
  castToggle({ target: { checked: true } })
  expect(c.activeSpells).toContain('Summon Celestial')
  c = { ...c, summonedFiend: { ...fiend, traits: ['Celestial'] } }
  const celestialToggle = findToggle(StatusesContent({ c, entries, save }), 'Summon Celestial status')
  if (!celestialToggle) throw Error('Missing celestial status toggle')
  c = { ...c, summonedFiend: fiend }
  expect(activeStatusNames({ c: c, entries: entries }).join(', ')).toContain('Summon Fiend')
})

it('tracks Fulminating Shot element and level-scaled damage in Statuses', () => {
  let c: Character = { id: 'fulminating', name: 'Test', systems: ['pf2e'], level: 12,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [
      { name: 'Fulminating Shot', type: 'Archetype Feat', level: 6 },
    ], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const findControl = (node: ReactNode, tag: string, label: string): {
    onChange: (event: { target: { value?: string; checked?: boolean } }) => void
  } | undefined => {
    let result: { onChange: (event: { target: { value?: string; checked?: boolean } }) => void } | undefined
    Children.forEach(node, child => {
      if (!isValidElement<Record<string, unknown>>(child)) return
      if (child.type === tag && child.props['aria-label'] === label)
        result = { onChange: child.props.onChange as (event: { target: { value?: string; checked?: boolean } }) => void }
      else result ??= findControl(child.props.children as ReactNode, tag, label)
    })
    return result
  }
  const select = findControl(StatusesContent({ c, entries: [], save }), 'select', 'Fulminating Shot element')
  if (!select) throw Error('Missing Fulminating Shot element selector')
  select.onChange({ target: { value: 'Fire' } })
  const toggle = findControl(StatusesContent({ c, entries: [], save }), 'input', 'Fulminating Shot status')
  if (!toggle) throw Error('Missing Fulminating Shot status toggle')
  toggle.onChange({ target: { checked: true } })
  expect(fulminatingShotBonus(c)).toBe('2d6 fire')
  expect(activeStatusNames({ c: c, entries: [] }).join(', '))
    .toContain('Fulminating Shot (2d6 fire)')
})

it('tracks temporary Magic Warrior Mask flight and resistance effects', () => {
  let c: Character = { id: 'magic-warrior-status', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [
      { name: 'Sky Master Mask', type: 'Archetype Feat', level: 20 },
      { name: 'Thick Hide Mask', type: 'Archetype Feat', level: 20 },
    ], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const findInput = (node: ReactNode, label: string): {
    onChange: (event: { target: { checked: boolean } }) => void
  } | undefined => {
    let result: { onChange: (event: { target: { checked: boolean } }) => void } | undefined
    Children.forEach(node, child => {
      if (!isValidElement<Record<string, unknown>>(child)) return
      if (child.type === 'input' && child.props['aria-label'] === label)
        result = { onChange: child.props.onChange as (event: { target: { checked: boolean } }) => void }
      else result ??= findInput(child.props.children as ReactNode, label)
    })
    return result
  }
  const flight = findInput(StatusesContent({ c, entries: [], save }), 'Sky Master Mask doubled flight')
  if (!flight) throw Error('Missing Sky Master Mask status control')
  flight.onChange({ target: { checked: true } })
  const resistance = findInput(StatusesContent({ c, entries: [], save }), 'Thick Hide Mask resistance active')
  if (!resistance) throw Error('Missing Thick Hide Mask status control')
  resistance.onChange({ target: { checked: true } })
  expect(c.activeFeatEffects).toEqual(['Sky Master Mask', 'Thick Hide Mask'])
})

it('toggles Entrench Melee from Statuses and summarizes it while active', () => {
  const armor: ContentEntry = { id: 'bastion', name: 'Immortal Bastion Plate', systems: ['pf2e'], kind: 'armor',
    source: 'official', level: 10, traits: [], description: '', data: { ac: 6, armor_category: 'Heavy' },
    effects: [], updatedAt: 1 }
  const fighter: ContentEntry = { id: 'fighter', name: 'Fighter', systems: ['pf2e'], kind: 'class',
    source: 'official', level: 0, traits: [], description: '', data: { heavy_armor_proficiency: 'Trained' },
    effects: [], updatedAt: 1 }
  let c: Character = { id: 'bastion-status', name: 'Test', systems: ['pf2e'], level: 10, className: 'Fighter',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], armors: [{ id: 'bastion', name: armor.name, potency: 0, resilient: 0, runes: [], worn: true }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = [armor, fighter]
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const markup = renderToStaticMarkup(<StatusesContent c={c} entries={entries} save={save} />)
  expect(markup).toContain('aria-label="Entrench Melee active: Immortal Bastion Plate" aria-pressed="false"')
  expect(markup).toContain('a +2 circumstance bonus to AC against melee attacks until the start of your next turn')
  expect(markup).toContain('aria-label="Entrench Melee options"')
  expect(markup).toContain('aria-label="Single Action"')
  expect(markup).not.toContain('Entrench Melee: Immortal Bastion Plate')
  findButton(StatusesContent({ c, entries, save }), 'Entrench Melee active: Immortal Bastion Plate')!()
  expect(c.armors?.[0].entrenchMeleeActive).toBe(true)
  expect(renderToStaticMarkup(<StatusesContent c={c} entries={entries} save={save} />))
    .toContain('aria-label="Entrench Melee active: Immortal Bastion Plate" aria-pressed="true"')
  findButton(StatusesContent({ c, entries, save }), 'Entrench Melee active: Immortal Bastion Plate')!()
  expect(c.armors?.[0].entrenchMeleeActive).toBe(false)
  findButton(StatusesContent({ c, entries, save }), 'Entrench Melee active: Immortal Bastion Plate')!()
  expect(activeStatusNames({ c, entries })).toContain('Entrench Melee')
  findButton(StatusesContent({ c, entries, save }), 'Entrench Melee active: Immortal Bastion Plate')!()
  expect(c.armors?.[0].entrenchMeleeActive).toBe(false)
  const unworn = { ...c, armors: [{ ...c.armors![0], worn: false },
    { id: 'other', name: 'Other Armor', worn: true, potency: 0, resilient: 0, runes: [] }] }
  expect(renderToStaticMarkup(<StatusesContent c={unworn} entries={entries} save={save} />))
    .toContain('aria-label="Entrench Melee active: Immortal Bastion Plate" aria-pressed="false" disabled=""')
})

it('toggles Parry with one control that includes its AC bonus', () => {
  const parry = vi.spyOn(builder, 'parryValue')
  onTestFinished(() => parry.mockRestore())
  const weapon: ContentEntry = { id: 'parrying-weapon', name: 'Parrying Weapon', systems: ['pf2e'], kind: 'weapon',
    source: 'official', level: 1, traits: ['Parry'], description: '', data: { weapon_type: 'Melee', hands: 2 },
    effects: [], updatedAt: 1 }
  let c: Character = { id: 'parry-status', name: 'Test', systems: ['pf2e'], level: 2, className: 'Fighter',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Raise Haft', type: 'Class Feat', level: 2 }],
    equipment: [], weapons: [{ id: weapon.id, name: weapon.name, potency: 0, striking: 0, runes: [] }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = StatusesContent({ c, entries: [weapon], save })
  expect(parry).toHaveBeenCalledTimes(1)
  const markup = renderToStaticMarkup(content)
  expect(markup).toContain('aria-label="Parry active"')
  expect(markup).toContain('aria-label="Single Action"')
  expect(markup).toContain('(+2 AC)')
  expect(markup).not.toContain('✓')
  findToggle(content, 'Parry active')!({ target: { checked: true } })
  expect(c.parrying).toBe(true)
  const activeMarkup = renderToStaticMarkup(StatusesContent({ c, entries: [weapon], save }))
  expect(activeMarkup).toContain('aria-label="Parry active" checked=""')
})

it('labels Solar Shield and hides inactive Parry without trapping an existing active Parry', () => {
  const weapon: ContentEntry = { id: 'parry-weapon', name: 'Parry Weapon', systems: ['sf2e'], kind: 'weapon',
    source: 'official', level: 1, traits: ['Parry'], description: '', data: { weapon_type: 'Melee', hands: 1 },
    effects: [], updatedAt: 0 }
  const c: Character = { id: 'solar-shield-status', name: 'Test', systems: ['sf2e'], level: 2, className: 'Solarian',
    solarianAttunement: 'Photon', feats: [{ name: 'Solar Shield', type: 'Class Feat', level: 1 }],
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    weapons: [{ id: weapon.id, name: weapon.name, potency: 0, striking: 0, runes: [] }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const render = (character: Character) => renderToStaticMarkup(<StatusesContent c={character} entries={[weapon]} save={() => {}} />)
  expect(render(c)).toContain('aria-label="Raise Solar Shield status"')
  expect(render(c)).not.toContain('aria-label="Parry active"')
  expect(render({ ...c, parrying: true })).toContain('aria-label="Parry active" checked=""')
  expect(render({ ...c, solarianAttunement: 'Unattuned' })).toContain('aria-label="Parry active"')
  const ordinary = { ...c, solarianAttunement: 'Unattuned' as const,
    shield: { id: 'shield', name: 'Steel Shield', hardness: 5, hp: 20, damage: 0, equipped: true, raised: false } }
  expect(render(ordinary)).toContain('aria-label="Raise Shield status"')
  expect(render(ordinary)).toContain('aria-label="Parry active"')
})

it('reuses Parry candidates while preserving source order, systems, bonuses and catalog changes', () => {
  const c: Character = { id: 'parry-index', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const parry: ContentEntry = { id: 'parry-first', name: 'Parry', systems: ['pf2e'], kind: 'trait',
    source: 'official', level: 0, traits: [], description: 'Gain a +1 circumstance bonus to AC.',
    data: {}, effects: [], updatedAt: 0 }
  let reads = 0
  const unrelated: ContentEntry = { ...parry, name: 'Unrelated',
    get kind(): ContentEntry['kind'] { reads++; return 'trait' } }
  const starfinder: ContentEntry = { ...parry, id: 'sf-parry', systems: ['sf2e'] }
  const entries: ContentEntry[] = [unrelated, { ...parry, kind: 'spell' }, { ...parry, deleted: true },
    { ...parry, name: 'parry' }, starfinder, parry, { ...parry, id: 'parry-later' }]
  expect(parryTrait(c, entries, 1)).toBe(parry)
  expect(parryTrait({ ...c, systems: ['sf2e'] }, entries, 1)).toBe(starfinder)
  expect(parryTrait({ ...c, systems: ['pf2e', 'sf2e'] }, entries, 1)).toBe(starfinder)
  expect(parryTrait(c, entries, 2).description).toContain('+2 circumstance bonus to AC')
  expect(parryTrait(c, entries, 1)).toBe(parry)
  expect(parry.description).toContain('+1 circumstance bonus to AC')
  expect(reads).toBe(1)
  const replacement = { ...parry, id: 'updated-parry', description: 'Updated: +1 circumstance bonus to AC.' }
  expect(parryTrait(c, [replacement, ...entries], 1)).toBe(replacement)
  expect(parryTrait({ ...c, systems: [] }, entries, 2).description).toContain('+2 circumstance bonus to AC')
})

it('shows Tactical Protection Grid parry as +2 in its rules description', () => {
  const weapon: ContentEntry = { id: 'tech-weapon', name: 'Tech Weapon', systems: ['sf2e'], kind: 'weapon',
    source: 'official', level: 1, traits: ['Tech'], description: '',
    data: { weapon_category: 'Martial', weapon_type: 'Melee', hands: 1, upgrade_slots: 1 }, effects: [], updatedAt: 0 }
  const grid: ContentEntry = { id: 'grid', name: 'Protection Grid (Tactical)', systems: ['sf2e'], kind: 'item',
    source: 'official', level: 17, traits: [], description: 'The weapon gains parry; the circumstance bonus increases to +2.',
    data: { item_subcategory: 'Weapon Upgrades' }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'tactical-parry', name: 'Test', systems: ['sf2e'], level: 17,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [],
    weapons: [{ id: weapon.id, name: weapon.name, potency: 0, striking: 0, runes: [], upgrades: [grid.id] }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const entries = [weapon, grid]
  const parry = parryTrait(c, entries)
  const markup = renderToStaticMarkup(<StatusesContent c={{ ...c, parrying: true }} entries={entries} save={() => {}} />)

  expect(parry.description).toContain('+2 circumstance bonus to AC')
  expect(parry.description).not.toContain('+1 circumstance bonus to AC')
  expect(markup).toContain('+2 circumstance bonus to AC')
  expect(markup).not.toContain('+1 circumstance bonus to AC')
  expect(markup).toContain('(+2 AC)')
})

it('locks Parry on for Whirlwind Stance while wielding a parry staff', () => {
  const stance: ContentEntry = { id: 'whirlwind', name: 'Whirlwind Stance', systems: ['pf2e'], kind: 'feat',
    source: 'official', level: 10, traits: ['Archetype', 'Flourish', 'Stance'],
    description: 'You gain a +2 circumstance bonus to AC while in this stance.', data: {}, effects: [], updatedAt: 0 }
  const staff: ContentEntry = { id: 'staff', name: 'Bo Staff', systems: ['pf2e'], kind: 'weapon',
    source: 'official', level: 1, traits: ['Parry'], description: '', data: { weapon_type: 'Melee', hands: 2 },
    effects: [], updatedAt: 0 }
  const c: Character = { id: 'whirlwind-status', name: 'Test', systems: ['pf2e'], level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: stance.name, type: 'Archetype Feat', level: 10 }], activeStance: stance.name,
    weapons: [{ id: staff.id, name: staff.name, potency: 0, striking: 0, runes: [] }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = renderToStaticMarkup(<StatusesContent c={c} entries={[stance, staff]} save={() => {}} />)
  expect(markup).toMatch(/aria-label="Parry active" disabled="" checked=""/)
  expect(markup).toContain('aria-label="Parry options"')
  expect(markup).toContain('Current bonus: +2 circumstance bonus to AC')
  expect(activeStatusNames({ c: c, entries: [stance, staff] }).join(', '))
    .toContain('Parry')
})

it('locks Parry on for Whirlwind Stance with a parry spear under the spear house rule', () => {
  const stance: ContentEntry = { id: 'whirlwind-spear', name: 'Whirlwind Stance', systems: ['pf2e'], kind: 'feat',
    source: 'official', level: 10, traits: ['Archetype', 'Flourish', 'Stance'], description: '', data: {}, effects: [], updatedAt: 0 }
  const spear: ContentEntry = { id: 'spear', name: 'Spear', systems: ['pf2e'], kind: 'weapon',
    source: 'official', level: 1, traits: ['Parry'], description: '',
    data: { weapon_type: 'Melee', weapon_group: 'Spear', hands: 2 }, effects: [], updatedAt: 0 }
  const c: Character = { id: 'whirlwind-spear-status', name: 'Test', systems: ['pf2e'], level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: stance.name, type: 'Archetype Feat', level: 10 }], activeStance: stance.name,
    weapons: [{ id: spear.id, name: spear.name, potency: 0, striking: 0, runes: [] }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const previous = getSettings().staffAcrobatSpear
  try {
    updateSettings({ staffAcrobatSpear: true })
    const markup = renderToStaticMarkup(<StatusesContent c={c} entries={[stance, spear]} save={() => {}} />)
    expect(markup).toMatch(/aria-label="Parry active" disabled="" checked=""/)
  } finally {
    updateSettings({ staffAcrobatSpear: previous })
  }
})

it('counts active spells and Rage in the status header', () => {
  const content = (name: string, kind: ContentEntry['kind']): ContentEntry => ({
    id: name, name, systems: ['pf2e'], kind, source: 'official', level: 1, traits: [],
    description: `${name} rules.`, data: {}, effects: [], updatedAt: 0,
  })
  const entries = [
    content('Rage', 'classFeature'), content('Oaken Resilience', 'spell'),
    content('Zealous Conviction', 'spell'), content('Avatar', 'spell'),
  ]
  const c: Character = { id: 'status-learn-more', name: 'Test', systems: ['pf2e'], level: 10, className: 'Barbarian',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], raging: true,
    activeSpells: ['Oaken Resilience', 'Avatar'], zealousConvictionRank: 5,
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const markup = activeStatusNames({ c: c, entries: entries }).join(', ')
  for (const name of ['Rage', 'Oaken Resilience', 'Zealous Conviction', 'Avatar']) {
    expect(markup).toContain(name)
  }
  expect(renderToStaticMarkup(<StatusesSummary c={c} entries={entries} save={() => {}} />))
    .toContain('<span>4</span>')
})

it('tracks Badger Rage in Statuses on Badger companions only', () => {
  let c: Character = { id: 'badger-status', name: 'Test', systems: ['pf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    companions: [{ id: 'badger', name: 'Bristle', type: 'Badger' }, { id: 'horse', name: 'Buddy', type: 'Horse' }] }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = StatusesContent({ c, entries: [], save })
  const markup = renderToStaticMarkup(content)
  expect(markup).toContain('aria-label="Badger Rage on Bristle"')
  expect(markup).toContain('aria-label="Single Action"')
  expect(markup).toContain('Badger Rage</button>')
  expect(renderToStaticMarkup(content)).not.toContain('Badger Rage on Buddy')
  findButton(content, 'Badger Rage on Bristle')!()
  expect(c.companions?.[0].badgerRageActive).toBe(true)
  expect(c.companions?.[1].badgerRageActive).toBeUndefined()
  expect(activeStatusNames({ c, entries: [] })).toContain('Badger Rage (Bristle)')
  findButton(StatusesContent({ c, entries: [], save }), 'Badger Rage on Bristle')!()
  expect(c.companions?.[0].badgerRageActive).toBe(false)
})

it('shows Mounted and Spirit of the Beast in Statuses for eligible companions', () => {
  const spell: ContentEntry = { id: 'spirit', name: 'Spirit of the Beast', kind: 'spell', systems: ['pf2e'],
    source: 'official', level: 2, traits: ['Focus'], description: '', data: { actions: 'Single Action' }, effects: [], updatedAt: 0 }
  let c: Character = { id: 'companion-statuses', name: 'Test', systems: ['pf2e'], level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Cavalier Dedication', type: 'Archetype Feat', level: 2 }],
    spells: [{ name: spell.name, rank: 2, cantrip: false }],
    companions: [{ id: 'bear', type: 'Bear', name: 'Bristle' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const entries = [spell]
  const content = () => StatusesContent({ c, entries, save })
  expect(renderToStaticMarkup(content())).toContain('aria-label="Mounted on Bristle"')
  expect(renderToStaticMarkup(content())).toContain('aria-label="Spirit of the Beast aspect on Bristle"')
  findToggle(content(), 'Mounted on Bristle')!({ target: { checked: true } })
  expect(c.mountedCompanionId).toBe('bear')
  expect(activeStatusNames({ c: c, entries: entries }).join(', '))
    .toContain('Mounted (Bristle)')
  findToggle(content(), 'Mounted on Bristle')!({ target: { checked: false } })
  expect(c.mountedCompanionId).toBeUndefined()

  expect(renderToStaticMarkup(SpiritOfTheBeastOptions({ c, save, companionId: 'bear' })))
    .toContain('aria-label="Spirit of the Beast aspect on Bristle"')
  findSelect(SpiritOfTheBeastOptions({ c, save, companionId: 'bear' }), 'Spirit of the Beast aspect on Bristle')!
    ({ target: { value: 'Might' } })
  expect(c.companions?.[0].spiritAspect).toBe('Might')
  expect(activeStatusNames({ c, entries })).toContain('Spirit of the Beast (Bristle: Aspect of Might)')
  findSelect(SpiritOfTheBeastOptions({ c, save, companionId: 'bear' }), 'Spirit of the Beast aspect on Bristle')!
    ({ target: { value: '' } })
  expect(c.companions?.[0].spiritAspect).toBeUndefined()
  c = { ...c, level: 20, feats: [...c.feats, { name: 'Spirit of the Alpha', type: 'Archetype Feat', level: 20 }],
    companions: [{ ...c.companions![0], spiritAspect: 'Might' }] }
  const upgraded = activeStatusNames({ c, entries })
  expect(upgraded).toContain('Aspect of the Alpha (Bristle)')
  expect(upgraded.join(', ')).not.toContain('Spirit of the Beast (Bristle:')
  const choices = renderToStaticMarkup(SpiritOfTheBeastOptions({ c, save, companionId: 'bear' }))
  expect(choices).toContain('<option value="Alpha" selected="">Aspect of the Alpha</option>')
  expect(choices).not.toContain('Aspect of Might')
  const alphaInput = renderToStaticMarkup(content()).match(/<input[^>]*aria-label="Aspect of the Alpha: Bristle status"[^>]*>/)![0]
  expect(alphaInput).toContain('disabled=""')
  expect(alphaInput).toContain('checked=""')
  expect(renderToStaticMarkup(content())).toContain('Aspect of the Alpha</button> (Bristle)')
  const multipleAlpha = { ...c, companions: [...c.companions!, { id: 'antelope', type: 'Antelope', name: '' }] }
  expect(renderToStaticMarkup(StatusesContent({ c: multipleAlpha, entries, save })))
    .toContain('Aspect of the Alpha</button> (Antelope)')
  expect(activeStatusNames({ c: multipleAlpha, entries })).toContain('Aspect of the Alpha (Antelope)')
  const rush: ContentEntry = { ...spell, id: 'rush', name: 'Athletic Rush' }
  const alphaAndRush = renderToStaticMarkup(StatusesContent({
    c: { ...c, spells: [...c.spells!, { name: 'Athletic Rush', rank: 1, cantrip: false }] }, entries: [...entries, rush], save,
  }))
  expect(alphaAndRush).toContain('Athletic Rush')
  expect(alphaAndRush.indexOf('Aspect of the Alpha: Bristle status')).toBeLessThan(alphaAndRush.indexOf('Athletic Rush'))
  expect(renderToStaticMarkup(StatusesContent({ c: { ...c, spells: [] }, entries, save })))
    .not.toContain('Spirit of the Beast aspect on Bristle')
})

it('labels mounted toggles by companion when multiple mounts are available', () => {
  let c: Character = { id: 'multiple-mounts', name: 'Test', systems: ['pf2e'], level: 10,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Cavalier Dedication', type: 'Archetype Feat', level: 2 }],
    companions: [{ id: 'wolf', type: 'Sarkorian Direwolf', name: '' }, { id: 'antelope', type: 'Antelope', name: '' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = () => StatusesContent({ c, entries: [], save })
  const markup = renderToStaticMarkup(content())
  expect(markup).toContain('> Mounted on Sarkorian Direwolf</label>')
  expect(markup).toContain('> Mounted on Antelope</label>')
  findToggle(content(), 'Mounted on Sarkorian Direwolf')!({ target: { checked: true } })
  expect(c.mountedCompanionId).toBe('wolf')
  findToggle(content(), 'Mounted on Antelope')!({ target: { checked: true } })
  expect(c.mountedCompanionId).toBe('antelope')
  c = { ...c, companions: [{ ...c.companions![0], name: 'Scout' }, c.companions![1]] }
  expect(renderToStaticMarkup(content())).toContain('> Mounted on Scout</label>')
})

it('toggles Red Cloak of the Inheritor from Statuses without offering Entrench Melee', () => {
  const armor: ContentEntry = { id: 'inheritor', name: 'Bastion Plate of the Inheritor', kind: 'armor',
    systems: ['pf2e'], source: 'official', level: 12, traits: [], effects: [], updatedAt: 0,
    description: 'Activate (concentrate) Effect The armor cloak becomes red for 1 minute.',
    data: { named_armor: true, ac: 6, armor_category: 'Heavy' } }
  let c: Character = { id: 'red-cloak', name: 'Test', systems: ['pf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    armors: [{ id: 'inheritor', name: armor.name, worn: true, potency: 0, resilient: 0,
      runes: ['Custom Rune'], entrenchMeleeActive: true }] }
  const entries = [armor]
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = () => StatusesContent({ c, entries, save })
  const label = 'Red Cloak of the Inheritor: Bastion Plate of the Inheritor status'
  expect(renderToStaticMarkup(content())).not.toContain('Entrench Melee')
  expect(activeStatusNames({ c: c, entries: entries }).join(', ')).not.toContain('Entrench Melee')
  findToggle(content(), label)!({ target: { checked: true } })
  expect(c.armors?.[0]).toMatchObject({ inheritorCloakRed: true, entrenchMeleeActive: false, runes: ['Custom Rune'] })
  expect(activeStatusNames({ c, entries })).toContain('Red Cloak of the Inheritor')
  findToggle(content(), label)!({ target: { checked: false } })
  expect(c.armors?.[0].inheritorCloakRed).toBe(false)
  c = { ...c, armors: [{ ...c.armors![0], worn: false },
    { id: 'other', name: 'Other Armor', worn: true, potency: 0, resilient: 0, runes: [] }] }
  expect(renderToStaticMarkup(content())).toContain(`aria-label="${label}" disabled=""`)
})

it('shows Heroism in Statuses with a clickable two-action icon', () => {
  let c: Character = { id: 'heroism-status', name: 'Test', systems: ['pf2e'], level: 5,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    spells: [{ name: 'Heroism', rank: 3, cantrip: false }] }
  const heroism: ContentEntry = { id: 'heroism', name: 'Heroism', systems: ['pf2e'], kind: 'spell',
    source: 'official', level: 3, traits: [], description: '', data: {}, effects: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const content = StatusesContent({ c, entries: [heroism], save })
  const markup = renderToStaticMarkup(content)
  expect(markup).toContain('aria-label="Heroism options"')
  expect(markup).toContain('aria-label="Two Actions"')
  findToggle(content, 'Heroism status')!({ target: { checked: true } })
  expect(c.activeSpells).toContain('Heroism')
})

it.each(['Breastplate of the Mountain', 'Full Plate of the Mountain'])(
  'tracks %s poison immunity through use and removal', name => {
    let c: Character = { id: 'mountain', name: 'Test', systems: ['pf2e'], level: 20,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
      equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
      armors: [{ id: 'mountain', name, worn: true, potency: 0, resilient: 0, runes: ['Custom Rune'] }] }
    const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
    const content = () => StatusesContent({ c, entries: [], save })
    const label = `Poison immunity: ${name} status`
    findToggle(content(), label)!({ target: { checked: true } })
    expect(c.armors?.[0]).toMatchObject({ mountainPoisonImmunityActive: true, mountainPoisonImmunityUsed: true, runes: ['Custom Rune'] })
    expect(activeStatusNames({ c: c, entries: [] }).join(', ')).toContain('Poison Immunity')
    expect(renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={save} part="defense" />)).toContain('Immunity: Poison')
    c = { ...c, armors: c.armors!.map(armor => ({ ...armor, worn: false })) }
    expect(renderToStaticMarkup(content())).toContain('checked=""')
    findToggle(content(), label)!({ target: { checked: false } })
    expect(renderToStaticMarkup(content())).toContain(`aria-label="${label}" disabled=""`)
    expect(renderToStaticMarkup(<SkillsSection c={c} entries={[]} save={save} part="defense" />)).not.toContain('Immunity: Poison')
    c = { ...c, armors: c.armors!.map(armor => ({ ...armor, worn: true })) }
    expect(renderToStaticMarkup(content())).toContain(`aria-label="${label}" disabled=""`)
  })

it.each(['Incendiary Breastplate', 'Incendiary Full Plate'])(
  'tracks %s Living Flame activation and use', name => {
    let c: Character = { id: 'flame', name: 'Test', systems: ['pf2e'], level: 20,
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
      equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
      armors: [{ id: 'flame', name, worn: true, potency: 0, resilient: 0, runes: ['Custom Rune'] }] }
    const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
    const content = () => StatusesContent({ c, entries: [], save })
    const label = `Living Flame: ${name} status`
    findToggle(content(), label)!({ target: { checked: true } })
    expect(c.armors?.[0]).toMatchObject({ livingFlameActive: true, livingFlameUsed: true, runes: ['Custom Rune'] })
    expect(activeStatusNames({ c: c, entries: [] }).join(', ')).toContain('Living Flame')
    const html = renderToStaticMarkup(content())
    expect(html).toContain('aria-label="Living Flame options"')
    expect(html).toContain('>Living Flame</button>')
    expect(html).not.toContain(`>Living Flame: ${name}</button>`)
    expect(html).toContain('aria-label="Roll Living Flame: Damage"')
    expect(html).not.toContain(`aria-label="Restore ${name} Living Flame use 1"`)
    expect(html).not.toContain(`aria-label="Reset ${name} Living Flame"`)
  })

it('toggles Devise a Stratagem from the class summary and Statuses', () => {
  let c: Character = { id: 'investigator', name: 'Test', systems: ['pf2e'], level: 1, className: 'Investigator',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  function findToggle(node: ReactNode): ((event: { target: { checked: boolean } }) => void) | undefined {
    let result: ((event: { target: { checked: boolean } }) => void) | undefined
    Children.forEach(node, child => {
      if (!isValidElement<Record<string, unknown>>(child)) return
      if (child.type === 'input' && child.props['aria-label'] === 'Devise a Stratagem active')
        result = child.props.onChange as typeof result
      else result ??= findToggle(child.props.children as ReactNode)
    })

    return result
  }
  const summaryToggle = DeviseAStratagemToggle({ c, save, summary: true })
  expect(summaryToggle).not.toBeNull()
  const summaryChange = findToggle(summaryToggle)
  if (!summaryChange) throw Error('Missing class toggle')
  summaryChange({ target: { checked: true } })
  expect(c.deviseAStratagemActive).toBe(true)
  expect(activeStatusNames({ c: c, entries: [] }).join(', ')).toContain('Devise a Stratagem')
  expect(renderToStaticMarkup(<StatusesContent c={c} entries={[]} save={save} />)).toContain('Devise a Stratagem')
  const statusChange = findToggle(DeviseAStratagemToggle({ c, save }))
  if (!statusChange) throw Error('Missing status toggle')
  statusChange({ target: { checked: false } })
  expect(c.deviseAStratagemActive).toBe(false)
  expect(DeviseAStratagemToggle({ c: { ...c, className: 'Ranger' }, save })).toBeNull()
})

it.each([
  { className: 'Rogue', subclass: 'Thief' },
  { className: 'Rogue', subclass: 'Avenger' },
])('shows Poison Weapon toggle without doses in Statuses for $subclass', ({ className, subclass }) => {
  const c: Character = { id: 'poison-status', name: 'Test', systems: ['pf2e'], level: 8, className, subclass,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [
      { name: 'Poison Weapon', type: 'Class Feat', level: 4 },
    ], simplePoisonsSpent: 3, equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const content = renderToStaticMarkup(<StatusesContent c={c} entries={[]} save={() => {}} />)
  expect(content).toContain('Poison Weapon')
  expect(content).toContain('aria-label="Poison Weapon active"')
  expect(content).not.toContain('Poison Weapon uses remaining')
  expect(content).not.toContain('Spend poison use')
  expect(content).not.toContain('poison damage')
  const summary = activeStatusNames({ c: c, entries: [] }).join(', ')
  expect(summary).not.toContain('Simple poisons')
  expect(summary).not.toContain('Poison Weapon')
  expect(activeStatusNames({ c: { ...c, poisonWeaponActive: true }, entries: [] })).toContain('Poison Weapon')
})

it('renders each available status in its own alphabetical row', () => {
  const c: Character = { id: 'statuses', name: 'Test', systems: ['pf2e'], level: 20, className: 'Barbarian',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
    activeSpells: ['Tailwind', 'Protect Companion', 'Enduring Might'], zealousConvictionRank: 9,
    companions: [{ id: 'bear', name: 'Bear', type: 'Bear' }] }
  const markup = renderToStaticMarkup(<StatusesContent c={c} entries={[]} save={() => {}} />)
  expect(markup.match(/class="status-row"/g)).toHaveLength(11)
  const labels = ['Active stance', 'Doomed status', 'Drained status', 'Enduring Might status', 'Enfeebled status', 'Frightened status',
    'Protect Companion active', 'Rage active (defense)', 'Sickened status', 'Tailwind status', 'Zealous Conviction active on self']
  const positions = labels.map(label => markup.indexOf(label))
  expect(positions.every(position => position >= 0)).toBe(true)
  expect(positions).toEqual([...positions].sort((a, b) => a - b))
  const summary = activeStatusNames({ c: { ...c, raging: true, conditions: { frightened: 2, enfeebled: 1 } }, entries: [] }).join(', ')
  expect(summary.split(', ').sort()).toEqual(['Enduring Might', 'Enfeebled 1', 'Frightened 2', 'Protect Companion', 'Rage', 'Tailwind', 'Zealous Conviction'])
})

it('lists raised shield, Shield cantrip, Bone Shield and Parry in Statuses', () => {
  const spell = (name: string, traits: string[] = []): ContentEntry => ({ id: name, systems: ['pf2e'], kind: 'spell', source: 'official',
    name, level: 1, traits, description: '', data: {}, effects: [], updatedAt: 0 })
  const c: Character = { id: 'def', name: 'Test', systems: ['pf2e'], level: 1, className: 'Necromancer',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], equipment: [], lores: [], languages: [],
    entryIds: [], extraSlots: [], updatedAt: 0, spells: [{ name: 'Shield', rank: 1, cantrip: true }] }
  const entries = [spell('Shield', ['Cantrip'])]
  let saved: Partial<Character> = {}
  const save = (change: Partial<Character>) => { saved = { ...saved, ...change } }
  const content = StatusesContent({ c, entries, save })
  const cantripToggle = findToggle(content, 'Raise Shield Cantrip status')
  expect(cantripToggle).toBeTypeOf('function')
  expect(findToggle(content, 'Shield status')).toBeUndefined()
  cantripToggle!({ target: { checked: true } })
  expect(saved.activeSpells).toEqual(['Shield'])
  const active = { ...c, activeSpells: ['Shield'] }
  const summary = activeStatusNames({ ...{ c: active, entries, save } }).join(', ')
  expect(summary).toContain('Raise Shield Cantrip (+1 AC)')
  const bone = { ...c, activeSpells: ['Bone Shield'], boneShieldRaised: true }
  expect(findToggle(StatusesContent({ c: bone, entries, save }), 'Raise Bone Shield status')).toBeTypeOf('function')
  expect(activeStatusNames({ ...{ c: bone, entries, save } }).join(', ')).toContain('Raise Bone Shield')
})

it('toggles Raise a Tome in Statuses', () => {
  let c: Character = { id: 'tome', name: 'Test', systems: ['pf2e'], level: 1, className: 'Magus',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: 'Raise a Tome', type: 'Class Feat', level: 1, slot: 'class:1:0' }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (change: Partial<Character>) => { c = { ...c, ...change } }
  const content = StatusesContent({ c, entries: [], save })
  expect(renderToStaticMarkup(content)).toContain('Raise a Tome')
  findToggle(content, 'Raise a Tome status')!({ target: { checked: true } })
  expect(activeStatusNames({ c, entries: [] })).toContain('Raise a Tome')
  findToggle(StatusesContent({ c, entries: [], save }), 'Raise a Tome status')!({ target: { checked: false } })
  expect(activeStatusNames({ c, entries: [] })).not.toContain('Raise a Tome')
})

it('activates armor Jetpack and treats Paragon Force Field as always active', () => {
  const jacket: ContentEntry = { id: 'drifters-jacket', name: "Drifter's Jacket", kind: 'armor', systems: ['sf2e'],
    source: 'official', level: 10, traits: [], description: '', data: { armor_category: 'Light', upgrade_slots: 1 },
    effects: [], updatedAt: 0 }
  const module = (name: string, level: number): ContentEntry => ({ id: name, name, kind: 'item', systems: ['sf2e'],
    source: 'official', level, traits: [], description: '', data: { item_subcategory: 'Armor Upgrades' }, effects: [], updatedAt: 0 })
  const entries = [jacket, module('Jetpack (Tactical)', 19), module('Force Field (Paragon)', 19)]
  let c: Character = { id: 'armor-devices', name: 'Test', systems: ['sf2e'], level: 20,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [],
    armors: [{ id: jacket.id, name: jacket.name, potency: 0, resilient: 0, runes: [], worn: true }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const activateJetpack = findButton(StatusesContent({ c, entries, save }), 'Activate Jetpack (Tactical)')
  expect(activateJetpack).toBeTypeOf('function')
  activateJetpack!()
  expect(c.armors?.[0].activeJetpack).toBe('automatic:jetpack')
  expect(movementSpeeds(c, entries).find(speed => speed.name === 'Fly')).toMatchObject({
    feet: 40, source: 'Jetpack (Tactical)',
  })
  expect(renderToStaticMarkup(StatusesContent({ c, entries, save }))).toContain('aria-label="Dismiss Jetpack (Tactical)"')
  expect(renderToStaticMarkup(StatusesContent({ c, entries, save }))).toContain('aria-label="Jetpack (Tactical) options"')

  expect(findButton(StatusesContent({ c, entries, save }), 'Activate Force Field (Paragon)')).toBeUndefined()
  expect(temporaryHpGrant(c, entries)?.value).toBe(42)
  expect(activeStatusNames({ ...{ c, entries, save } }).join(', ')).toContain('Force Field (+42 HP)')
  const activeStatuses = renderToStaticMarkup(StatusesContent({ c, entries, save }))
  expect(activeStatuses).toContain('aria-label="Force Field (Paragon) always active"')
  expect(activeStatuses).toContain('<span aria-hidden="true">✓</span>')
  expect(activeStatuses).toContain('aria-label="Force Field (Paragon) options"')

  const lowerGradeEntries = [jacket, module('Force Field (Superior)', 10)]
  expect(findButton(StatusesContent({ c, entries: lowerGradeEntries, save }), 'Activate Force Field (Superior)')).toBeTypeOf('function')
  expect(renderToStaticMarkup(StatusesContent({ c, entries: lowerGradeEntries, save }))).toContain('aria-label="Force Field (Superior) options"')
  expect(temporaryHpGrant(c, lowerGradeEntries)).toBeUndefined()
})

it('grants temporary HP from an active ablative armor plating', () => {
  const c = { id: 'p', name: 'T', systems: ['pf2e'], level: 5, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, feats: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0, equipment: [{ name: 'Ablative Armor Plating (Greater)', qty: 1 }], activeFeatEffects: ['Ablative Armor Plating'] } as unknown as Character
  expect(temporaryHpGrant(c, [])?.value).toBe(20)
  expect(renderToStaticMarkup(StatusesContent({ c, entries: [], save: () => {} }))).toContain('Ablative Armor Plating active (statuses)')
})

const platingCharacter: Character = {
  id: 'plating', name: 'Plating', systems: ['pf2e'], level: 20,
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
  shield: { id: 'steel', name: 'Steel Shield', equipped: true, hardness: 5, hp: 20, damage: 0, raised: false },
}

it.each([['Lesser', 5], ['Moderate', 10], ['Greater', 20], ['Major', 30], ['True', 40]] as const)(
  'grants %s plating to self or shield without combining their temporary HP',
  (grade, value) => {
    let c: Character = { ...platingCharacter, equipment: [
      { name: `Ablative Armor Plating (${grade})`, qty: 1 }, { name: `Ablative Shield Plating (${grade})`, qty: 1 },
    ] }
    const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
    save(ablativePlatingChange(c, 'Ablative Armor Plating', true))
    expect(temporaryHpGrant(c, [])?.value).toBe(value)
    save(ablativePlatingChange(c, 'Ablative Shield Plating', true))
    expect(c.ablativeShieldPlating).toEqual({ shieldId: 'steel', remaining: value })
    expect(shieldTemporaryHp(c, c.shield!)?.value).toBe(value)
    expect(temporaryHpGrant(c, [])?.value).toBe(value)
    expect(shieldStats(c.shield!, c)).toMatchObject({ hp: 20, hardness: 5 })
    expect(shieldTemporaryHp(c, { ...c.shield!, id: 'other' })).toBeUndefined()
    save(ablativePlatingChange(c, 'Ablative Armor Plating', false))
    expect(temporaryHpGrant(c, [])).toBeUndefined()
    expect(shieldTemporaryHp(c, c.shield!)?.value).toBe(value)
  },
)

it('absorbs shield damage with plating first and never restores temporary HP through shield repair', () => {
  let c: Character = { ...platingCharacter, equipment: [{ name: 'Ablative Shield Plating (Moderate)', qty: 1 }] }
  c = { ...c, ...ablativePlatingChange(c, 'Ablative Shield Plating', true) }
  c = { ...c, ...shieldDamageChange(c, c.shield!, 3) }
  expect(c.shield?.damage).toBe(0)
  expect(shieldTemporaryHp(c, c.shield!)?.value).toBe(7)
  c = { ...c, ...shieldDamageChange(c, c.shield!, 9) }
  expect(c.shield?.damage).toBe(2)
  expect(shieldTemporaryHp(c, c.shield!)?.value).toBe(0)
  c = { ...c, shield: { ...c.shield!, damage: 0 } }
  expect(shieldTemporaryHp(c, c.shield!)?.value).toBe(0)
  c = { ...c, ...ablativePlatingChange(c, 'Ablative Shield Plating', false) }
  expect(c.ablativeShieldPlating).toBeUndefined()
  expect(shieldTemporaryHp(c, c.shield!)).toBeUndefined()
})

it('blocks shield plating without an equipped compatible shield or with an attached weapon', () => {
  const c: Character = { ...platingCharacter, equipment: [{ name: 'Ablative Shield Plating (Lesser)', qty: 1 }] }
  const variants: Character[] = [
    { ...c, shield: undefined },
    { ...c, shield: { ...c.shield!, equipped: false } },
    { ...c, shield: { ...c.shield!, name: 'Phase Shield' } },
    { ...c, shield: { ...c.shield!, attachedWeapon: { id: 'boss', name: 'Shield Boss', potency: 0, striking: 0, runes: [] } } },
  ]
  for (const invalid of variants) {
    expect(() => ablativePlatingChange(invalid, 'Ablative Shield Plating', true)).toThrow('equipped shield')
    expect(renderToStaticMarkup(StatusesContent({ c: invalid, entries: [], save: () => {} })))
      .toContain('aria-label="Ablative Shield Plating active (statuses)" disabled=""')
  }
})
