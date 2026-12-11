import { renderToStaticMarkup } from 'react-dom/server'
import { Children, isValidElement, type ComponentProps, type ReactNode } from 'react'
import { afterEach, beforeEach, expect, it, onTestFinished, vi } from 'vitest'
import { mapAonHit, mapAonHits } from './aon'
import snapshot from '../public/data/aon-pf2e.json?raw'
import sfSnapshot from '../public/data/aon-sf2e.json?raw'
import { faithTattooOptions, faithTattooSources, itemSpells, itemSpellUses } from './itemSpells'
import { ItemSpellUses, SpellItem, SpellsSection } from './SpellsSection'
import { ArmorList } from './GearSection'
import { NamedArmorAbilities } from './NamedArmorAbilities'
import { specificMagicItemName } from './equipmentGroups'
import type { Character, ContentEntry } from './types'
import { getSettings, updateSettings } from './settings'
import { dailySpellRank, isSpellActive, weaponAttack } from './builder'
import { activeStatusNames, StatusesContent } from './StatusesSection'
import { FIST } from './supplemental'
import { withUpgradedGradedGear } from './gradedItems'

let previousAutoHeighten: boolean
beforeEach(() => {
  previousAutoHeighten = getSettings().innateAutoHeighten
  updateSettings({ innateAutoHeighten: false })
})
afterEach(() => updateSettings({ innateAutoHeighten: previousAutoHeighten }))

const base: Character = {
  id: 'item-caster', systems: ['pf2e'], name: 'Test', level: 20, className: 'Fighter',
  abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
  feats: [], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0,
}
const make = (name: string, kind: ContentEntry['kind'], description = ''): ContentEntry => ({
  id: name, name, kind, description, systems: ['pf2e'], source: 'official', level: 1,
  traits: [], data: {}, effects: [], updatedAt: 0,
})
const hits: Parameters<typeof mapAonHit>[0][] = JSON.parse(snapshot)
const sfHits: Parameters<typeof mapAonHit>[0][] = JSON.parse(sfSnapshot)
const official = (name: string) => {
  const hit = hits.find(hit => hit._source?.name === name)
  expect(hit, name).toBeDefined()
  return mapAonHit(hit!, 'pf2e')!
}
const officialSf = (name: string) => {
  const hit = sfHits.find(hit => hit._source?.name === name)
  expect(hit, name).toBeDefined()
  return mapAonHit(hit!, 'sf2e')!
}

function findUseButton(node: ReactNode, label: string): (() => void) | undefined {
  let click: (() => void) | undefined
  Children.forEach(node, child => {
    if (click || !isValidElement<Record<string, unknown>>(child)) return
    click = child.type === 'button' && child.props['aria-label'] === label
      ? child.props.onClick as () => void : findUseButton(child.props.children as ReactNode, label)
  })
  return click
}

it('derives castable equipment spells without changing learned spells or retaining removed sources', () => {
  const charm = make('Healing Charm', 'item', 'Activate Two Actions; Frequency once per day; Effect You cast a 3rd-rank heal spell.')
  const other = { ...charm, id: 'other', name: 'Other Charm' }
  const heal = make('Heal', 'spell')
  const c: Character = { ...base, equipment: [{ name: charm.name, qty: 2 }, { name: other.name, qty: 1 }],
    spells: [{ name: 'Fear', rank: 1, cantrip: false }] }
  const before = JSON.stringify(c)
  expect(itemSpells(c, [charm, other, heal])).toMatchObject([
    { source: { name: 'Healing Charm' }, name: 'Heal', rank: 3, actions: 'Two Actions', frequency: 'once per day' },
    { source: { name: 'Other Charm' }, name: 'Heal', rank: 3 },
  ])
  expect(JSON.stringify(c)).toBe(before)
  expect(itemSpells({ ...c, equipment: [] }, [charm, other, heal])).toEqual([])
  expect(itemSpells({ ...c, equipment: c.equipment.map(item => ({ ...item, qty: 0 })) }, [charm, other, heal])).toEqual([])
  expect(itemSpells(c, [{ ...charm, deleted: true }, { ...other, systems: ['sf2e'] }, heal])).toEqual([])
})

it('provides Spiral Athame item spells for owned and upgraded daggers', () => {
  const previous = getSettings().pharasmaSpiralAthame
  onTestFinished(() => updateSettings({ pharasmaSpiralAthame: previous }))
  updateSettings({ pharasmaSpiralAthame: true })
  const entries = ['Spiral Athame', 'Dagger', 'Peaceful Rest', 'Circle of Protection'].map(official)
  expect(renderToStaticMarkup(<SpellItem c={base} name="Peaceful Rest" entry={entries[2]} rank={4} />))
    .not.toContain('<small>Duration</small>Unlimited')
  expect(renderToStaticMarkup(<SpellItem c={base} name="Peaceful Rest" entry={entries[2]} rank={5} />))
    .toContain('<small>Duration</small>Unlimited')
  const dagger = { id: 'dagger', name: 'Dagger', potency: 0, striking: 0, runes: [] }
  const vindicator: Character = { ...base, className: 'Ranger', subclass: 'Vindication', deity: 'Pharasma', weapons: [dagger] }
  const direct: Character = { ...base, weapons: [{ ...dagger, name: 'Spiral Athame' }] }
  for (const c of [vindicator, direct]) {
    const spells = itemSpells(c, entries)
    expect(spells).toEqual(expect.arrayContaining([
      expect.objectContaining(
      { name: 'Peaceful Rest', rank: 5, actions: 'Two Actions', frequency: 'At will',
        note: 'Targets a corpse within 30 feet.', entry: expect.objectContaining({ name: 'Peaceful Rest' }) }),
      expect.objectContaining(
      { name: 'Circle of Protection', rank: 3, actions: 'Two Actions', frequency: 'At will',
        note: 'Wards against undead instead of an alignment; emanation is centered on the Spiral Athame.',
        entry: expect.objectContaining({ name: 'Circle of Protection' }) }),
    ]))
    expect(spells).toHaveLength(2)
    expect(new Set(spells.map(spell => spell.usageKey)).size).toBe(2)
    expect(spells.map(spell => itemSpellUses(c, spell))).toEqual([undefined, undefined])
    const markup = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
    expect(markup).toContain('Peaceful Rest')
    expect(markup).toContain('Circle of Protection')
    expect(markup).not.toContain('Wards against undead instead of an alignment')
    expect(markup).not.toContain('Targets a corpse within 30 feet')
    expect(markup).not.toContain('At will')
    expect(markup).toMatch(/Peaceful Rest[\s\S]*?<small>Duration<\/small>Unlimited/)
  }
  expect(itemSpells({ ...vindicator, level: 19 }, entries)).toEqual([])
  expect(itemSpells({ ...vindicator, deity: 'Desna' }, entries)).toEqual([])
  expect(itemSpells({ ...vindicator, weapons: [] }, entries)).toEqual([])
  updateSettings({ innateAutoHeighten: true })
  expect(itemSpells(direct, entries).map(spell => spell.rank)).toEqual([10, 10])
  updateSettings({ pharasmaSpiralAthame: false })
  expect(itemSpells(vindicator, entries)).toEqual([])
  expect(itemSpells(direct, entries)).toHaveLength(2)
})

it('grants only the chosen Unifying Emblem spell, including for the Shoanti tattoo slot', () => {
  const previous = getSettings().shoantiUnifyingEmblem
  updateSettings({ shoantiUnifyingEmblem: true })
  try {
    const variants = [
      ['Lyrune', 'Vanishing Tracks'], ['Shadde', 'Cleanse Cuisine'], ['Shriikirri', 'Liberating Command'],
      ['Shundar', 'Thoughtful Gift'], ['Sklar', 'Concordant Choir'], ['Skoan', 'Ventriloquism'], ['Tamiir', 'Tailwind'],
    ] as const
    const entries = variants.flatMap(([clan, spell]) => [official(`Unifying Emblem (${clan}-Quah)`), official(spell)])
    for (const [clan, name] of variants) {
      const emblem = `Unifying Emblem (${clan}-Quah)`
      const c: Character = { ...base, ethnicity: 'Shoanti', feats: [{ name: 'Quah Bond', type: 'Ancestry Feat', level: 1, choice: `${clan}-Quah` }] }
      const spells = itemSpells(c, entries)
      expect(spells).toMatchObject([{ name, source: { name: emblem }, frequency: 'once per day' }])
      expect(itemSpells({ ...c, equipment: [{ name: emblem, qty: 1 }] }, entries)).toHaveLength(1)
      expect(itemSpells({ ...c, ethnicity: 'Varisian' }, entries)).toEqual([])
      expect(itemSpells({ ...c, feats: [] }, entries)).toEqual([])
      expect(itemSpells({ ...c, ethnicity: 'Varisian', equipment: [{ name: emblem, qty: 1 }] }, entries))
        .toMatchObject([{ name, frequency: 'once per day' }])
    }
    updateSettings({ shoantiUnifyingEmblem: false })
    expect(itemSpells({ ...base, ethnicity: 'Shoanti', feats: [{ name: 'Quah Bond', type: 'Ancestry Feat', level: 1, choice: 'Sklar-Quah' }] }, entries)).toEqual([])
  } finally { updateSettings({ shoantiUnifyingEmblem: previous }) }
})

it('locks Vanishing Tracks from an equipped Unifying Emblem and removes it when unavailable', () => {
  const previous = getSettings().explorationSpellStatuses
  onTestFinished(() => updateSettings({ explorationSpellStatuses: previous }))
  updateSettings({ explorationSpellStatuses: true })
  const entries = [official('Unifying Emblem (Lyrune-Quah)'), official('Vanishing Tracks')]
  const c: Character = { ...base, equipment: [{ name: 'Unifying Emblem (Lyrune-Quah)', qty: 1 }] }
  const props = { c, entries, save: () => {} }
  expect(isSpellActive(c, entries, 'Vanishing Tracks')).toBe(true)
  expect(renderToStaticMarkup(<StatusesContent {...props} />))
    .toMatch(/aria-label="Vanishing Tracks status"[^>]*disabled=""[^>]*checked=""/)
  expect(renderToStaticMarkup(<SpellsSection {...props} />))
    .toMatch(/aria-label="Vanishing Tracks active \(spell\)"[^>]*disabled=""[^>]*checked=""/)
  expect(isSpellActive({ ...c, equipment: [] }, entries, 'Vanishing Tracks')).toBe(false)
})

it('resolves item sources by catalog order, active system, and updated catalog', () => {
  const charm = make('Healing Charm', 'item', 'Activate Two Actions; Effect You cast a 3rd-rank heal spell.')
  const starfinder: ContentEntry = { ...charm, id: 'sf', systems: ['sf2e'] }
  const deleted = { ...charm, id: 'deleted', deleted: true }
  const pathfinder = { ...charm, id: 'pf' }
  const later = { ...charm, id: 'later' }
  const heal: ContentEntry = { ...make('Heal', 'spell'), systems: ['pf2e', 'sf2e'] }
  const entries = [starfinder, deleted, pathfinder, later, heal]
  const c: Character = { ...base, equipment: [{ name: charm.name, qty: 1 }] }
  expect(itemSpells(c, entries)[0].source.id).toBe('pf')
  expect(itemSpells({ ...c, systems: ['sf2e'] }, entries)[0].source.id).toBe('sf')
  expect(itemSpells({ ...c, systems: ['pf2e', 'sf2e'] }, entries)[0].source.id).toBe('sf')
  expect(itemSpells(c, [later, pathfinder, heal])[0].source.id).toBe('later')
  expect(itemSpells({ ...c, equipment: [{ name: charm.name, qty: 0 }] }, entries)).toEqual([])
})

it('reuses spell-name matches without retaining ranks or matches from another catalog', () => {
  const charm = make('Charm', 'item', 'Activate Two Actions; Effect You cast heal.')
  const heal = { ...make('Heal', 'spell'), level: 1, traits: ['Cantrip'] }
  const c: Character = { ...base, level: 4, equipment: [{ name: charm.name, qty: 1 }] }
  const entries = [charm, heal]
  expect(itemSpells(c, entries)).toMatchObject([{ name: 'Heal', rank: 2 }])
  expect(itemSpells({ ...c, level: 10 }, entries)).toMatchObject([{ name: 'Heal', rank: 5 }])
  expect(itemSpells(c, [charm, make('Fear', 'spell')])).toEqual([])
  const updated = { ...charm, description: 'Activate Two Actions; Effect You cast fear.' }
  expect(itemSpells(c, [updated, make('Fear', 'spell')])).toMatchObject([{ name: 'Fear' }])
})

it('reuses unchanged item rules across source objects without retaining ranks or stale descriptions', () => {
  const charm = make('Cached Rules Charm', 'item', 'Activate Two Actions; Effect You cast heal.')
  const heal = { ...make('Heal', 'spell'), traits: ['Cantrip'] }
  const fear = make('Fear', 'spell')
  const c: Character = { ...base, level: 4, equipment: [{ name: charm.name, qty: 1 }] }
  const scan = vi.spyOn(String.prototype, 'matchAll')
  onTestFinished(() => scan.mockRestore())
  const scans = () => scan.mock.calls.filter(([pattern]) =>
    pattern instanceof RegExp && pattern.source.includes(charm.name)).length
  expect(itemSpells(c, [charm, heal, fear])).toMatchObject([{ name: 'Heal', rank: 2 }])
  const clone = { ...charm, id: 'cloned-charm', data: { state: 'changed' } }
  expect(itemSpells({ ...c, level: 10 }, [clone, heal, fear]))
    .toMatchObject([{ name: 'Heal', rank: 5, source: { id: clone.id } }])
  expect(scans()).toBe(1)
  const changed = { ...clone, description: 'Activate Two Actions; Effect You cast a 3rd-rank fear spell.' }
  expect(itemSpells(c, [changed, heal, fear])).toMatchObject([{ name: 'Fear', rank: 3 }])
  expect(scans()).toBe(2)
  expect(itemSpells(c, [charm, heal, fear])).toMatchObject([{ name: 'Heal', rank: 2 }])
})

it('keeps cached rule sections specific to item grade and staff inheritance', () => {
  const description = 'An enchanted item.\n\nCached Test Staff\n\nActivate Two Actions; Effect You cast heal.'
    + '\n\nCached Test Staff (Greater)\n\nActivate Two Actions; Effect You cast fear.'
    + '\n\nCached Test Staff (Major)\n\nActivate Two Actions; Effect You cast fly.'
  const source = make('Cached Test Staff (Greater)', 'item', description)
  const spells = ['Heal', 'Fear', 'Fly'].map(name => make(name, 'spell'))
  const names = (name: string, staff: boolean) => itemSpells(
    { ...base, equipment: [{ name, qty: 1 }] }, [{ ...source, name, traits: staff ? ['Staff'] : [] }, ...spells])
    .map(spell => spell.name)
  expect(names(source.name, false)).toEqual(['Fear'])
  expect(names(source.name, true)).toEqual(['Fear', 'Heal'])
  expect(names(source.name, false)).toEqual(['Fear'])
  expect(names('Cached Test Staff (Major)', false)).toEqual(['Fly'])
  expect(names('Cached Test Staff', true)).toEqual(['Heal'])
})

it.each(['letters', 'digits', 'unicode'])('preserves longest spell names, boundaries and aliases (initials=%s)', initials => {
  const extra = initials === 'letters' ? [] : ['3-D Vision', ...(initials === 'unicode' ? ['Élan'] : [])]
  const suffix = initials === 'letters' ? '' : `, 3-D Vision${initials === 'unicode' ? ', xÉLAN' : ''}`
  const names = ['Alarm', 'Alarm Light', 'Light', 'Heal', 'Translocate', ...extra]
  const staff = { ...make('Test Staff', 'item',
    `1st ALARM LIGHT, Heal, Dimension Door, preheal${suffix}.`), traits: ['Staff'] }
  const entries = [staff, ...names.map(name => make(name, 'spell'))]
  const c: Character = { ...base, equipment: [{ name: staff.name, qty: 1 }] }
  const expected = ['Alarm Light', 'Heal', 'Translocate', ...extra]
    .sort((a, b) => a.localeCompare(b))
  for (let pass = 0; pass < 2; pass++) {
    const spells = itemSpells(c, entries)
    expect(spells.map(spell => spell.name)).toEqual(expected)
    expect(spells.every(spell => spell.rank === 1 && spell.frequency === 'Staff charges')).toBe(true)
  }
})

it('gives the automatic voyager pack both seventh-rank travel options', () => {
  const entries = [official('Fighter'), official("Voyager's Pack"), official('Teleport'), official('Interplanar Teleport')]
  const spells = itemSpells({ ...base, level: 17 }, entries).filter(spell => spell.source.name === "Voyager's Pack")
  expect(spells).toMatchObject([
    { name: 'Interplanar Teleport', rank: 7, actions: '10 minutes' },
    { name: 'Teleport', rank: 7, actions: '10 minutes' },
  ])
  expect(spells[0].usageKey).toBe(spells[1].usageKey)
  expect(spells.every(spell => !spell.frequency)).toBe(true)
})

it('uses the automatically upgraded Wildwood Ink as the item spell source', () => {
  const entries = [official('Ranger'), official('Wildwood Ink'), official('Wildwood Ink (Greater)'),
    official('Wildwood Ink (Major)'), official('One with Plants')]
  const c: Character = { ...base, className: 'Ranger', level: 10, skillPicks: ['Stealth'],
    equipment: [{ name: 'Wildwood Ink', qty: 1 }] }
  const spells = itemSpells(c, entries).filter(spell => spell.name === 'One with Plants')
  expect(spells).toHaveLength(1)
  expect(spells[0]).toMatchObject({ source: { name: 'Wildwood Ink (Greater)' }, frequency: 'once per day', actions: 'Reaction' })
})

it('uses the automatically upgraded Tradecraft Tattoo as the item spell source', () => {
  const entries = [official('Ranger'), official('Tradecraft Tattoo'), official('Tradecraft Tattoo (Greater)'), official('Creation')]
  const c: Character = { ...base, className: 'Ranger', level: 17, skillPicks: ['Crafting'],
    equipment: [{ name: 'Tradecraft Tattoo', qty: 1 }] }
  const spells = itemSpells(c, entries).filter(spell => spell.name === 'Creation')
  expect(spells).toHaveLength(1)
  expect(spells[0]).toMatchObject({ source: { name: 'Tradecraft Tattoo (Greater)' }, frequency: 'once per day', actions: '1 minute' })
})

it('grants Messenger’s Ring spells with their separate frequencies', () => {
  const entries = [official('Fighter'), official("Messenger's Ring"), official("Messenger's Ring (Greater)"),
    official('Message'), official('Animal Messenger'), official('Sending')]
  const c: Character = { ...base, level: 9, skillPicks: ['Diplomacy'] }
  const spells = (character: Character) => itemSpells(character, entries).filter(spell => spell.source.name.startsWith("Messenger's Ring"))
  expect(spells(c)).toMatchObject([
    { name: 'Animal Messenger', rank: 2, actions: '1 minute', frequency: 'once per day' },
    { name: 'Message', rank: 5, actions: 'Single Action', frequency: 'At will' },
  ])
  expect(spells({ ...c, level: 17, equipment: [{ name: "Messenger's Ring", qty: 1 }] })).toMatchObject([
    { name: 'Animal Messenger', rank: 2, frequency: 'once per day' },
    { name: 'Message', rank: 9, frequency: 'At will' },
    { name: 'Sending', rank: 5, actions: 'Three Actions', frequency: 'once per hour' },
  ])
  expect(spells({ ...c, skillPicks: [] })).toEqual([])
  for (const character of [c, { ...c, level: 17 }]) {
    const html = renderToStaticMarkup(<SpellsSection c={character} entries={entries} save={() => {}} />)
      .replace(/<dialog\b[\s\S]*?<\/dialog>/g, '')
    const rows = html.match(/<li class="innate-spell-row">[\s\S]*?<\/li>/g) ?? []
    const animal = rows.find(row => row.includes('>Animal Messenger</button>'))
    const message = rows.find(row => row.includes('>Message</button>'))
    expect(animal).toBeDefined()
    expect(animal).not.toContain('1 minute')
    expect(animal).not.toContain('The messenger is a magical creature created by the ring.')
    expect(animal).toContain('1 of 1 uses remaining')
    expect(message).toBeDefined()
    expect(message).not.toContain('Arcane innate spell.')
    expect(message).not.toContain('At will')
    expect(message).toContain('aria-label="Single Action"')
  }
  updateSettings({ innateAutoHeighten: true })
  expect(spells({ ...c, level: 17 })).toMatchObject([
    { name: 'Animal Messenger', rank: 9, frequency: 'once per day' },
    { name: 'Message', rank: 9, frequency: 'At will' },
    { name: 'Sending', rank: 9, frequency: 'once per hour' },
  ])
})

it('adds the selected greater maniacal ring trap spell with shared daily uses', () => {
  const ring = official('Ring of Maniacal Devices (Greater)')
  const entries = [ring, official('Fireball'), official('Howling Blizzard')]
  const c: Character = { ...base, equipment: [{ name: ring.name, qty: 1 }] }
  expect(itemSpells(c, entries)).toEqual([])
  expect(renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />))
    .toContain('aria-label="Ring of Maniacal Devices spell"')
  const fire = { ...c, itemSpellChoices: { [ring.id]: 'Fireball' } }
  const frost = { ...c, itemSpellChoices: { [ring.id]: 'Howling Blizzard' } }
  const fireSpell = itemSpells(fire, entries)[0]
  const frostSpell = itemSpells(frost, entries)[0]
  expect(renderToStaticMarkup(<SpellsSection c={fire} entries={entries} save={() => {}} />))
    .not.toContain('Creates a rune trap containing this spell')
  expect(fireSpell).toMatchObject({ name: 'Fireball', rank: 7, actions: '10 minutes', frequency: 'once per day', usesSpellcasting: false })
  expect(frostSpell).toMatchObject({ name: 'Howling Blizzard', rank: 7, usageKey: fireSpell.usageKey })
  expect(itemSpellUses({ ...frost, itemSpellUses: { [fireSpell.usageKey]: [0] } }, frostSpell)?.remaining).toBe(0)
  expect(itemSpells({ ...fire, equipment: [] }, entries)).toEqual([])
  expect(itemSpells({ ...fire, systems: ['sf2e'] }, entries)).toEqual([])
  expect(itemSpells({ ...c, itemSpellChoices: { [ring.id]: 'Invalid' } }, entries)).toEqual([])
  updateSettings({ innateAutoHeighten: true })
  expect(itemSpells(fire, entries)[0]).toMatchObject({ rank: 10, usageKey: fireSpell.usageKey })
  expect(itemSpells({ ...fire, level: 4 }, entries)[0].rank).toBe(7)
  updateSettings({ innateAutoHeighten: false })
  expect(itemSpells(fire, entries)[0].rank).toBe(7)
})

it('offers the greater maniacal ring trap for automatically granted equipment', () => {
  const previous = getSettings()
  updateSettings({ automaticGear: true })
  try {
    const ring = official('Ring of Maniacal Devices (Greater)')
    const baseRing = official('Ring of Maniacal Devices')
    const entries = [baseRing, ring, official('Fireball'), official('Howling Blizzard')]
    const c: Character = { ...base, level: 18, skillPicks: ['Thievery'], equipment: [],
      itemSpellChoices: { [ring.id]: 'Fireball' } }
    expect(renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />))
      .toContain('aria-label="Clear Fireball spell slot"')
    expect(itemSpells(c, entries)).toMatchObject([{ name: 'Fireball', rank: 7, frequency: 'once per day' }])
    expect(itemSpells({ ...c, level: 17, itemSpellChoices: { [baseRing.id]: 'Fireball' } }, entries)).toMatchObject([{
      name: 'Fireball', rank: 3, actions: '10 minutes', frequency: 'once per day',
      source: { name: 'Ring of Maniacal Devices' },
    }])
    expect(itemSpells({ ...c, skillPicks: [] }, entries)).toEqual([])
    updateSettings({ automaticGear: false })
    expect(itemSpells(c, entries)).toEqual([])
  } finally {
    updateSettings(previous)
  }
})

it.each([
  ['Faith Tattoo', 1, 18], ['Faith Tattoo (Greater)', 3, 24],
  ['Faith Tattoo (Major)', 5, 30], ['Faith Tattoo (True)', 7, 35],
] as const)('uses deity choices and fixed rank and DC for %s', (name, rank, dc) => {
  const tattoo = official(name)
  const patron = { ...make('Patron', 'deity'), data: { divine_font: 'Heal', cleric_spells: '1st: Breathe Fire; 3rd: Fireball' } }
  const entries = [tattoo, patron, make('Heal', 'spell'), make('Harm', 'spell'), make('Breathe Fire', 'spell')]
  const c: Character = { ...base, deity: patron.name, equipment: [{ name, qty: 1 }] }
  expect(faithTattooOptions(c, entries)).toEqual(['Heal', 'Breathe Fire'])
  expect(itemSpells(c, entries)).toEqual([])
  const selected = { ...c, itemSpellChoices: { [tattoo.id]: 'Breathe Fire' } }
  expect(itemSpells(selected, entries)).toMatchObject([{ name: 'Breathe Fire', rank, dc, frequency: 'once per day', usesSpellcasting: false }])
  expect(itemSpells({ ...c, itemSpellChoices: { [tattoo.id]: 'Harm' } }, entries)).toEqual([])
  expect(itemSpells({ ...selected, deity: undefined }, entries)).toEqual([])
  updateSettings({ innateAutoHeighten: true })
  expect(itemSpells(selected, entries)[0].rank).toBe(10)
})

it('updates faith tattoo sources when equipment or catalog changes', () => {
  const normal = official('Faith Tattoo')
  const greater = official('Faith Tattoo (Greater)')
  const entries = [normal, { ...normal, id: 'duplicate' }, greater]
  const c: Character = { ...base, equipment: [{ name: normal.name, qty: 1 }] }
  expect(faithTattooSources(c, entries).map(entry => entry.id)).toEqual([normal.id])
  expect(faithTattooSources({ ...c, equipment: [{ name: greater.name, qty: 1 }] }, entries).map(entry => entry.id)).toEqual([greater.id])
  expect(faithTattooSources(c, [greater])).toEqual([])
  expect(faithTattooSources({ ...c, equipment: [{ name: normal.name, qty: 0 }] }, entries)).toEqual([])
})

it('grants Shadowed Scale summoning from an active mask feat and avoids duplicate item grants', () => {
  const mask = official('Shadowed Scale, the Jungle Secret')
  const summon = official('Summon Plant or Fungus')
  const entries = [mask, summon]
  const c: Character = { ...base, feats: [{ name: "Grand Medic's Mask", type: 'Archetype Feat', level: 20 }] }
  const spells = itemSpells(c, entries)
  expect(spells).toMatchObject([{ source: { id: mask.id }, name: summon.name, actions: 'Single Action',
    frequency: 'once per hour', rank: 1 }])
  expect(renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />))
    .toContain('aria-label="Summon Plant or Fungus options"')
  expect(itemSpells({ ...c, equipment: [{ name: mask.name, qty: 1 }] }, entries)).toHaveLength(1)
  expect(itemSpells({ ...c, level: 19 }, entries)).toEqual([])
  expect(itemSpells({ ...c, systems: ['sf2e'] }, entries)).toEqual([])
  updateSettings({ innateAutoHeighten: true })
  expect(itemSpells(c, entries)).toMatchObject([{ rank: 10, usageKey: spells[0].usageKey }])
})

it('upgrades Charmed Smile and grants the appropriate Charm effect', () => {
  const entries = mapAonHits(sfHits.filter(hit => /^(?:Charmed Smile(?: \((?:Commercial|Tactical|Advanced)\))?|Charm)$/
    .test(String(hit._source?.name))), 'sf2e')
  const smile = entries.find(entry => entry.kind === 'item' && entry.name === 'Charmed Smile')!
  const c: Character = { ...base, systems: ['sf2e'], level: 4,
    augmentations: [{ id: 'smile', entryId: smile.id, name: smile.name, slot: 'standard' }] }
  const at = (level: number) => withUpgradedGradedGear({ ...c, level }, entries)
  expect(itemSpells(at(8), entries)).toEqual([])
  const tactical = itemSpells(at(9), entries)[0]
  expect(tactical).toMatchObject({ name: 'Charm', rank: 1, dc: 25, frequency: 'once per day',
    condition: 'When you Turn On the Charm', entry: { name: 'Charm', kind: 'spell' } })
  const advanced = itemSpells(at(15), entries)[0]
  expect(advanced).toMatchObject({ name: 'Charm', rank: 1, dc: 34, frequency: 'twice per day', usageKey: tactical.usageKey })
  expect(itemSpellUses(at(15), advanced)).toMatchObject({ limit: 2, remaining: 2 })
  expect(renderToStaticMarkup(<SpellsSection c={at(15)} entries={entries} save={() => {}} />)).toContain('Charm')
  const tuned: Character = { ...at(15), feats: [{ name: 'Finely Tuned', type: 'Archetype Feat', level: 6, choice: smile.name }] }
  expect(itemSpellUses(tuned, itemSpells(tuned, entries)[0])).toMatchObject({ limit: 3, remaining: 3 })
  expect(itemSpells({ ...at(15), augmentations: [] }, entries)).toEqual([])
})

it('grants Presence Intensifier Suggestion with its daily house rule and Finely Tuned', () => {
  const previous = getSettings().presenceIntensifierDaily
  try {
    updateSettings({ presenceIntensifierDaily: true })
    const presence = officialSf('Presence Intensifier')
    const suggestion = officialSf('Suggestion')
    const entries = [presence, suggestion]
    const c: Character = { ...base, systems: ['sf2e'], level: 17,
      augmentations: [{ id: 'presence', entryId: presence.id, name: presence.name, slot: 'apex' }] }
    const grant = itemSpells(c, entries)[0]
    expect(grant).toMatchObject({ name: 'Suggestion', rank: 9, actions: 'Two Actions', dc: 38,
      frequency: 'once per day', entry: { name: 'Suggestion' } })
    expect(itemSpellUses(c, grant)).toMatchObject({ limit: 1, remaining: 1 })
    const tuned: Character = { ...c, feats: [{ name: 'Finely Tuned', type: 'Archetype Feat', level: 6,
      slot: 'archetype:6:0', choice: presence.name }] }
    const enhanced = itemSpells(tuned, entries)[0]
    expect(enhanced).toMatchObject({ frequency: 'twice per day', usageKey: grant.usageKey })
    expect(itemSpellUses(tuned, enhanced)).toMatchObject({ limit: 2, remaining: 2 })
    expect(itemSpells({ ...tuned, level: 20 }, entries)[0].rank).toBe(10)
    expect(itemSpells({ ...tuned, level: 5 }, entries)[0]).toMatchObject({ rank: 4, frequency: 'once per day' })
    expect(itemSpells({ ...c, augmentations: [] }, entries)).toEqual([])
    expect(itemSpells({ ...c, systems: ['pf2e'] }, entries)).toEqual([])
    updateSettings({ presenceIntensifierDaily: false })
    expect(itemSpells(tuned, entries)[0]).toMatchObject({ rank: 4, frequency: 'once per hour' })
  } finally {
    updateSettings({ presenceIntensifierDaily: previous })
  }
})

it('grants Genetic Regeneration from an installed Regenerative Rune Splice', () => {
  const splice = officialSf('Regenerative Rune Splice')
  const regeneration = officialSf('Genetic Regeneration')
  const entries = [splice, regeneration]
  let c: Character = { ...base, systems: ['sf2e'], augmentations: [
    { id: 'splice', entryId: splice.id, name: splice.name, slot: 'standard' },
  ], augmentationDailyUses: { splice: true }, augmentationExtraDailyUses: { splice: true } }
  const getSpell = () => itemSpells(c, entries)[0]
  expect(getSpell()).toMatchObject({ name: 'Genetic Regeneration', entry: { id: regeneration.id }, rank: 4,
    actions: 'Two Actions', frequency: 'once per day', condition: 'Self only' })
  expect(itemSpellUses(c, getSpell())).toMatchObject({ limit: 1, remaining: 0 })
  expect(renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />))
    .toContain('Genetic Regeneration')
  c = { ...c, feats: [{ name: 'Finely Tuned', type: 'Archetype Feat', level: 6, choice: splice.name }] }
  expect(itemSpellUses(c, getSpell())).toMatchObject({ limit: 2, remaining: 0 })
  expect(itemSpells({ ...c, augmentations: [] }, entries)).toEqual([])
  expect(itemSpells({ ...c, systems: ['pf2e'] }, entries)).toEqual([])
})

it.each([
  ['Commercial', 2, 1], ['Tactical', 2, 3], ['Advanced', 4, 3],
] as const)('adds %s Cloaking Skin Invisibility with grade-based shared uses', (grade, rank, limit) => {
  const entries = mapAonHits(sfHits.filter(hit => /^(?:Cloaking Skin(?: \([^)]*\))?|Invisibility)$/.test(String(hit._source?.name))), 'sf2e')
  const skin = entries.find(entry => entry.name === `Cloaking Skin (${grade})`)!
  expect(skin).toBeDefined()
  let c: Character = { ...base, systems: ['sf2e'], augmentations: [
    { id: 'skin', entryId: skin.id, name: skin.name, slot: 'standard' },
  ], augmentationDailyUses: { skin: true }, augmentationExtraDailyUses: { skin: true } }
  const feat = { name: 'Finely Tuned', type: 'Archetype Feat', level: 6, choice: skin.name }
  const getSpell = () => itemSpells(c, entries).find(spell => spell.source.id === skin.id)!
  let spell = getSpell()
  expect(spell).toMatchObject({ name: 'Invisibility', rank, actions: 'Single Action' })
  expect(renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />))
    .not.toContain('Invisible for up to 1 minute.')
  expect(itemSpellUses(c, spell)).toMatchObject({ limit, remaining: limit - 1, spent: [0] })
  c = { ...c, feats: [feat] }
  spell = getSpell()
  expect(itemSpellUses(c, spell)).toMatchObject({ limit: limit + 1, remaining: limit - 1, spent: [0, limit] })
  const tracker = ItemSpellUses({ c, spell, save: patch => { c = { ...c, ...patch } } })
  findUseButton(tracker, `Restore Invisibility (${skin.name}) use 1`)!()
  expect(itemSpellUses(c, getSpell())?.remaining).toBe(limit)
  c = { ...c, feats: [] }
  expect(itemSpellUses(c, getSpell())?.spent).not.toContain(limit)
  c = { ...c, feats: [feat] }
  expect(itemSpellUses(c, getSpell())?.spent).toContain(limit)
  expect(itemSpells({ ...c, augmentations: [] }, entries)).toEqual([])
})

it('opens False Vitality controls at the item spell rank', () => {
  const charm = make('Vitality Charm', 'item', 'Activate Two Actions; Frequency once per day; Effect You cast a 4th-rank false vitality spell.')
  const vitality = { ...make('False Vitality', 'spell'), level: 2, data: { actions: 'Two Actions' } }
  const c = { ...base, equipment: [{ name: charm.name, qty: 1 }] }
  expect(itemSpells(c, [charm, vitality])[0]).toMatchObject({ name: 'False Vitality', rank: 4 })
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={[charm, vitality]} save={() => {}} />)
  expect(html).toContain('False Vitality (Rank 4)</h4>')
  expect(html).toContain('aria-label="False Vitality active"')
})

it('adds scaling Invisibility from Clandestine Suit and scales Cloaking Device uses by upgrade grade', () => {
  const suit: ContentEntry = { ...make('Clandestine Suit', 'armor'), systems: ['sf2e'], level: 9,
    data: { url: 'clandestine', armor_grade: 'Advanced', upgrade_slots: 0 } }
  const module = (name: string, level: number): ContentEntry => ({ ...make(name, 'item'), systems: ['sf2e'], level,
    data: { item_subcategory: 'Armor Upgrades' } })
  const commercial = module('Cloaking Device (Commercial)', 8)
  const tactical = module('Cloaking Device (Tactical)', 10)
  const invisibility: ContentEntry = { ...make('Invisibility', 'spell'), systems: ['sf2e'], level: 2 }
  const armor = { id: 'clandestine-id', name: suit.name, potency: 0, resilient: 0, runes: [], worn: true }
  const c: Character = { ...base, systems: ['sf2e'], level: 9, armors: [armor] }
  const entries = [suit, commercial, tactical, invisibility]
  const first = itemSpells(c, entries)[0]
  expect(first).toMatchObject({
    name: 'Invisibility', rank: 5, actions: 'Single Action', frequency: 'once per day',
    usageKey: JSON.stringify([armor.id, 'cloaking-device', 'invisibility']),
    source: { name: commercial.name },
  })
  const upgraded = itemSpells({ ...c, level: 10 }, entries)[0]
  expect(upgraded).toMatchObject({ rank: 5, frequency: 'three times per day', source: { name: tactical.name } })
  expect(upgraded.usageKey).toBe(first.usageKey)
  const highest = itemSpells({ ...c, level: 20 }, entries)[0]
  expect(highest).toMatchObject({ rank: 10, frequency: 'three times per day' })
  const html = renderToStaticMarkup(<SpellsSection c={{ ...c, level: 10 }} entries={entries} save={() => {}} />)
  expect(html).not.toContain('Invisible for 1 minute.')
  expect(html).toContain('aria-label="3 of 3 uses remaining"')
})

it("grants grade-scaled Lock from Tactical and Advanced Programmer's Plushies", () => {
  const commercial = officialSf("Programmer's Plushie (Commercial)")
  const tactical = officialSf("Programmer's Plushie (Tactical)")
  const advanced = officialSf("Programmer's Plushie (Advanced)")
  const lock = officialSf('Lock')
  const entries = [commercial, tactical, advanced, lock]
  const spells = (name: string) => itemSpells({
    ...base, systems: ['sf2e'], equipment: [{ name, qty: 1 }],
  }, entries)
  expect(spells(commercial.name)).toEqual([])
  expect(spells(tactical.name)).toContainEqual(expect.objectContaining({
    name: 'Lock', rank: 3, dc: 25, source: tactical,
  }))
  expect(spells(advanced.name)).toContainEqual(expect.objectContaining({
    name: 'Lock', rank: 7, dc: 35, source: advanced,
  }))
  const html = renderToStaticMarkup(<SpellsSection c={{
    ...base, systems: ['sf2e'], equipment: [{ name: tactical.name, qty: 1 }],
  }} entries={entries} save={() => {}} />)
  expect(html).toContain('>Lock</button>')
})

it('keeps item-spell triggers in source rules rather than inline helper text', () => {
  const source = make("Hunter's Dawn", 'item')
  const condition = "You hit a creature with a ranged Strike with Hunter's Dawn"
  source.spellGrants = [{ kind: 'innate', spells: ['Command'], rank: 1, condition, frequency: 'once per day' }]
  const spell = make('Command', 'spell')
  const entries = [source, spell]
  const c = { ...base, equipment: [{ name: source.name, qty: 1 }] }
  expect(itemSpells(c, entries)[0]).toMatchObject({ condition })
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(html).toContain('>Command</button>')
  expect(html).not.toContain(condition)
})

it('does not turn triggers, casting bonuses, crafting requirements, or spell-effect references into item spells', () => {
  const references = make('Reference Charm', 'item',
    'Whenever you cast heal, increase healing.\n\nActivate Reaction; Trigger You are hit by force barrage; Effect Gain resistance as if you cast heal.\n\nCraft Requirements Supply one casting of heal.')
  const c = { ...base, equipment: [{ name: references.name, qty: 1 }] }
  expect(itemSpells(c, [references, make('Heal', 'spell'), make('Force Barrage', 'spell')])).toEqual([])
})

it('lists the Highhelm wall effect without a separate spell use', () => {
  const entries = [official('Highhelm Stronghold Plate'), official('Bastion Plate'), official('Wall of Stone')]
  const armor = { id: 'stronghold', name: 'Highhelm Stronghold Bastion Plate', worn: true, potency: 0, resilient: 0, runes: [] }
  const c: Character = { ...base, armors: [armor] }
  const spell = itemSpells(c, entries)[0]
  expect(spell).toMatchObject({ name: 'Wall of Stone', actions: 'Three Actions', source: { name: armor.name } })
  expect(itemSpellUses(c, spell)).toBeUndefined()
  expect(itemSpells({ ...c, armors: [{ ...armor, worn: false }] }, entries)).toEqual([])
  expect(itemSpells({ ...c, armors: [{ ...armor, worn: false, strongholdWallActive: true }] }, entries))
    .toMatchObject([{ name: 'Wall of Stone' }])
})

it.each(['Frost Furs', 'Frost Furs Hide Armor'])('provides both Frost Furs spells for %s', name => {
  const entries = [official('Frost Furs'), official('Hide Armor'), official('Environmental Endurance'), official('Wall of Ice')]
  const armor = { id: 'frost', name, worn: true, potency: 0, resilient: 0, runes: [] }
  const c: Character = { ...base, armors: [armor] }
  const spells = itemSpells(c, entries)
  expect(spells).toMatchObject([
    { name: 'Environmental Endurance', rank: 5, actions: 'Three Actions', frequency: 'once per day' },
    { name: 'Wall of Ice', rank: 5, actions: 'Three Actions', frequency: 'once per day' },
  ])
  expect(spells[0].usageKey).not.toBe(spells[1].usageKey)
  expect(spells.map(spell => itemSpellUses(c, spell)?.remaining)).toEqual([1, 1])
  const markup = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(markup).toContain('aria-label="Roll Wall of Ice: Terrain damage"')
  expect(markup).toContain('>2d6 Cold</button>')
  const used = { ...c, itemSpellUses: { [spells[0].usageKey]: [0] } }
  expect(spells.map(spell => itemSpellUses(used, spell)?.remaining)).toEqual([0, 1])
  expect(itemSpells({ ...c, armors: [{ ...armor, worn: false }] }, entries)).toEqual([])
})

it('keeps Frost Furs environmental protection active only while worn and heightens it', () => {
  const previous = getSettings().dailySpellStatuses
  onTestFinished(() => updateSettings({ dailySpellStatuses: previous }))
  updateSettings({ dailySpellStatuses: true })
  const entries = [official('Frost Furs'), official('Hide Armor'), official('Environmental Endurance'), official('Wall of Ice')]
  const armor = { id: 'frost', name: 'Frost Furs Hide Armor', worn: true, potency: 0, resilient: 0, runes: [] }
  const c: Character = { ...base, armors: [armor] }
  const props = { c, entries, save: () => {} }
  expect(dailySpellRank(c, entries, 'Environmental Endurance')).toBe(5)
  expect(renderToStaticMarkup(<StatusesContent {...props} />)).toContain('rank 5: severe and extreme cold and heat')
  expect(renderToStaticMarkup(<StatusesContent {...props} />)).toMatch(/aria-label="Environmental Endurance status"[^>]*disabled=""[^>]*checked=""/)
  expect(activeStatusNames({ ...props }).join(', ')).toContain('Environmental Endurance')
  expect(renderToStaticMarkup(<SpellsSection {...props} />)).toMatch(/aria-label="Environmental Endurance active \(spell\)"[^>]*disabled=""[^>]*checked=""/)
  updateSettings({ innateAutoHeighten: true })
  expect(dailySpellRank(c, entries, 'Environmental Endurance')).toBe(10)
  expect(isSpellActive({ ...c, armors: [{ ...armor, worn: false }] }, entries, 'Environmental Endurance')).toBe(false)
  updateSettings({ dailySpellStatuses: false })
  expect(isSpellActive(c, entries, 'Environmental Endurance')).toBe(false)
  expect(isSpellActive({ ...c, activeSpells: ['Environmental Endurance'] }, entries, 'Environmental Endurance')).toBe(true)
})

it.each(['Breastplate of the Mountain', 'Full Plate of the Mountain'])(
  'lists the %s Regenerate activation and scales its rank', name => {
    const entries = [official('Breastplate of the Mountain'), official('Breastplate'), official('Full Plate'),
      official('Bastion Plate'), official('Regenerate')]
    const armor = { id: 'mountain', name, worn: true, potency: 0, resilient: 0, runes: [] }
    const c: Character = { ...base, level: 20, armors: [armor] }
    const original = itemSpells(c, entries)
    expect(original).toMatchObject([{ name: 'Regenerate', rank: 7, actions: 'Two Actions',
      frequency: 'once per day', source: { name } }])
    expect(itemSpellUses(c, original[0])).toMatchObject({ remaining: 1 })
    updateSettings({ innateAutoHeighten: true })
    const scaled = itemSpells(c, entries)
    expect(scaled).toMatchObject([{ name: 'Regenerate', rank: 10, actions: 'Two Actions', frequency: 'once per day' }])
    expect(itemSpells({ ...c, level: 10 }, entries)[0].rank).toBe(7)
    expect(scaled[0].usageKey).toBe(original[0].usageKey)
    expect(itemSpellUses({ ...c, itemSpellUses: { [scaled[0].usageKey]: [0] } }, scaled[0])?.remaining).toBe(0)
    expect(itemSpells({ ...c, armors: [{ ...armor, worn: false }] }, entries)).toEqual([])
  })

it('auto-heightens item spells without lowering higher ranks, changing uses, or granting additional spells', () => {
  const charm = make('Spell Charm', 'item', 'Activate Reaction; Frequency twice per day; Effect You cast a 2nd-rank fear spell (DC 25).')
  const higher: ContentEntry = { ...make('Healing Charm', 'item'),
    spellGrants: [{ kind: 'innate', spells: ['Heal'], rank: 6, frequency: 'once per day' }] }
  const entries = [charm, higher, make('Fear', 'spell'), make('Heal', 'spell')]
  let c: Character = { ...base, level: 9, equipment: [{ name: charm.name, qty: 1 }, { name: higher.name, qty: 1 }] }
  const original = itemSpells(c, entries)
  c = { ...c, itemSpellUses: { [original[0].usageKey]: [0] } }
  const before = JSON.stringify(c)
  updateSettings({ innateAutoHeighten: true })
  const heightened = itemSpells(c, entries)
  expect(heightened.map(spell => spell.rank)).toEqual([5, 6])
  expect(heightened.map(spell => [spell.name, spell.usageKey, spell.frequency, spell.actions, spell.dc]))
    .toEqual(original.map(spell => [spell.name, spell.usageKey, spell.frequency, spell.actions, spell.dc]))
  expect(itemSpellUses(c, heightened[0])).toMatchObject({ remaining: 1, spent: [0] })
  expect(renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)).not.toContain('spell-rank-label')
  expect(JSON.stringify(c)).toBe(before)
  updateSettings({ innateAutoHeighten: false })
  expect(itemSpells(c, entries).map(spell => spell.rank)).toEqual([2, 6])
})

it('heightens actual staff spells and deduplicates resulting ranks without unlocking higher-grade spells', () => {
  const entries = [official('Staff of Healing (Greater)'), ...['Stabilize', 'Heal', 'Clear Mind', 'Regenerate'].map(official)]
  updateSettings({ innateAutoHeighten: true })
  const spells = itemSpells({ ...base, equipment: [{ name: 'Staff of Healing (Greater)', qty: 1 }] }, entries)
  expect(spells.filter(spell => spell.name === 'Heal')).toHaveLength(1)
  expect(spells.every(spell => spell.rank === 10 && spell.frequency === 'Staff charges')).toBe(true)
  expect(spells.some(spell => spell.name === 'Regenerate')).toBe(false)
})

it('preserves independent activations when auto-heightening makes their spell ranks equal', () => {
  const charm = make('Dual Charm', 'item',
    'Activate Two Actions; Frequency once per day; Effect You cast a 2nd-rank fear spell.\n\nActivate Two Actions; Frequency once per day; Effect You cast a 4th-rank fear spell.')
  const c: Character = { ...base, equipment: [{ name: charm.name, qty: 1 }] }
  updateSettings({ innateAutoHeighten: true })
  const spells = itemSpells(c, [charm, make('Fear', 'spell')])
  expect(spells.map(spell => spell.rank)).toEqual([10, 10])
  expect(spells[0].usageKey).not.toBe(spells[1].usageKey)
  const spent = { ...c, itemSpellUses: { [spells[0].usageKey]: [0] } }
  expect(itemSpellUses(spent, spells[0])?.remaining).toBe(0)
  expect(itemSpellUses(spent, spells[1])?.remaining).toBe(1)
})

it.each([['Masquerade Scarf', 1, 'once per day'], ['Masquerade Scarf (Greater)', 2, 'At will']] as const)(
  'uses only %s selected grade and its activation overrides', (name, rank, frequency) => {
    const source = official(name)
    const result = itemSpells({ ...base, equipment: [{ name, qty: 1 }] }, [source, official('Illusory Disguise')])
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({ name: 'Illusory Disguise', rank, frequency,
      actions: rank === 2 ? 'Two Actions' : '1 minute' })
  })

it.each([['Staff of Healing', 1], ['Staff of Healing (Greater)', 3]] as const)(
  'inherits lower staff spell lists without exposing higher grades for %s', (name, maximum) => {
    const names = ['Stabilize', 'Heal', 'Clear Mind', 'Sound Body', 'Cleanse Affliction', 'Breath of Life', 'Field of Life', 'Regenerate']
    const result = itemSpells({ ...base, equipment: [{ name, qty: 1 }] }, [official(name), ...names.map(official)])
    expect(result).toContainEqual(expect.objectContaining({ name: 'Stabilize', rank: 10 }))
    expect(result.filter(spell => spell.name === 'Heal').map(spell => spell.rank)).toEqual(maximum === 1 ? [1] : [1, 2, 3])
    expect(result.filter(spell => spell.name !== 'Stabilize').every(spell => spell.rank <= maximum)).toBe(true)
    expect(result.every(spell => spell.frequency === 'Staff charges' && spell.usesSpellcasting)).toBe(true)
  })

it('tracks Briar Oaken Resilience uses at its current sharpness', () => {
  const previous = getSettings().briarMaxSharpness
  updateSettings({ briarMaxSharpness: false })
  onTestFinished(() => updateSettings({ briarMaxSharpness: previous }))
  const entries = [official('Briar'), official('Bastard Sword'), official('Oaken Resilience'), official('Breath of Life')]
  let c: Character = { ...base, equipment: [{ name: 'Briar', qty: 1 }],
    weapons: [{ id: 'briar', name: 'Briar', potency: 0, striking: 0, runes: [], briarSharpness: 4 }] }
  const result = itemSpells(c, entries)
  expect(result).toHaveLength(1)
  expect(result[0]).toMatchObject({ name: 'Oaken Resilience', rank: 2, frequency: 'three times per day' })
  expect(itemSpellUses(c, result[0])).toMatchObject({ limit: 3, remaining: 3 })
  const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
  const markup = () => renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={save} />)
  expect(markup()).toContain('aria-label="3 of 3 uses remaining"')
  expect(markup()).not.toContain('three times per day')
  findUseButton(ItemSpellUses({ c, save, spell: result[0] }), 'Spend Oaken Resilience (Briar Bastard Sword) use 2')!()
  expect(itemSpellUses(c, result[0])).toMatchObject({ remaining: 2, spent: [1] })
  expect(markup()).toContain('aria-label="2 of 3 uses remaining"')
  findUseButton(ItemSpellUses({ c, save, spell: result[0] }), 'Restore Oaken Resilience (Briar Bastard Sword) use 2')!()
  expect(itemSpellUses(c, result[0])).toMatchObject({ remaining: 3, spent: [] })
  expect(itemSpells({ ...c, weapons: [{ ...c.weapons![0], briarSharpness: 0 }] }, entries)).toEqual([])
})

it('renders innate-style item rows with actions and usage dots, without rank labels or source text', () => {
  const source = make('Spark Charm', 'item', 'Activate Reaction; Frequency once per day; Effect You cast a 2nd-rank fear spell (DC 25).')
  const spell = { ...make('Fear', 'spell'), data: { saving_throw: 'Will', actions: 'Two Actions' } }
  const c = { ...base, equipment: [{ name: source.name, qty: 1 }] }
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={[source, spell]} save={() => {}} />)
  expect(html).toContain('Item Spells')
  expect(html).not.toContain('>Spark Charm</button>')
  expect(html).not.toContain('once per day')
  expect(html).toContain('aria-label="Spend Fear (Spark Charm) use 1"')
  expect(html).toContain('class="action-cost" aria-label="Reaction"')
  expect(html).not.toContain('class="action-cost" aria-label="Two Actions"')
  expect(html).not.toContain('spell-rank-label')
  expect(html).toContain('Will DC 25')
  expect(html).not.toContain('Focus Points')
  expect(html).not.toContain('Remove Fear')
  expect(html).not.toContain('Fear active')
})

it('hides the one-minute activation beside item Creation without changing other activations', () => {
  const source = make('Creation Charm', 'item',
    'Activate 1 minute; Frequency once per day; Effect You cast a 5th-rank creation spell.')
  const other = make('Other Charm', 'item',
    'Activate 1 minute; Frequency once per day; Effect You cast a 2nd-rank fear spell.')
  const creation = make('Creation', 'spell')
  const fear = make('Fear', 'spell')
  const entries = [source, other, creation, fear]
  const c = { ...base, equipment: [{ name: source.name, qty: 1 }, { name: other.name, qty: 1 }] }
  expect(itemSpells(c, entries).find(spell => spell.name === 'Creation')?.actions).toBe('1 minute')
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  const rows = html.match(/<li class="innate-spell-row">[\s\S]*?<\/li>/g) ?? []
  expect(rows.find(row => row.includes('>Creation</button>'))).not.toContain('1 minute')
  expect(rows.find(row => row.includes('>Fear</button>'))).toContain('1 minute')
  const faster = { ...source, description: source.description.replace('1 minute', 'Two Actions') }
  const fasterHtml = renderToStaticMarkup(<SpellsSection c={c} entries={[faster, creation]} save={() => {}} />)
  expect(fasterHtml).toContain('aria-label="Two Actions"')
})

it('saves and restores item uses separately from innate uses, sharing alternatives but not other activations or items', () => {
  const source = make('Choice Charm', 'item',
    'Activate Two Actions; Frequency once per day; Effect You cast fear or heal.\n\nActivate Single Action; Frequency twice per day; Effect You cast light.')
  const other = { ...source, id: 'Other Charm', name: 'Other Charm' }
  const entries = [source, other, ...['Fear', 'Heal', 'Light'].map(name => make(name, 'spell'))]
  let c: Character = { ...base, equipment: [{ name: source.name, qty: 1 }, { name: other.name, qty: 1 }],
    innateSpellUses: { existing: [0] }, activeSpells: ['Oaken Resilience'] }
  const spells = itemSpells(c, entries)
  const fear = spells.find(spell => spell.source.id === source.id && spell.name === 'Fear')!
  const heal = spells.find(spell => spell.source.id === source.id && spell.name === 'Heal')!
  const light = spells.find(spell => spell.source.id === source.id && spell.name === 'Light')!
  const independent = spells.find(spell => spell.source.id === other.id && spell.name === 'Fear')!
  expect(fear.usageKey).toBe(heal.usageKey)
  expect(fear.usageKey).not.toBe(light.usageKey)
  expect(fear.usageKey).not.toBe(independent.usageKey)
  const save = (patch: Partial<Character>) => { c = JSON.parse(JSON.stringify({ ...c, ...patch })) }
  const click = (spell: typeof fear, action: 'Spend' | 'Restore', index = 1) => {
    const handler = findUseButton(ItemSpellUses({ c, save, spell }), `${action} ${spell.name} (${spell.source.name}) use ${index}`)
    if (!handler) throw new Error('Missing item use dot')
    handler()
  }
  click(fear, 'Spend')
  expect(itemSpellUses(c, heal)).toMatchObject({ remaining: 0, spent: [0] })
  expect(itemSpellUses(c, independent)).toMatchObject({ remaining: 1 })
  expect(itemSpellUses(c, light)).toMatchObject({ remaining: 2 })
  click(light, 'Spend', 2)
  expect(itemSpellUses(c, light)).toMatchObject({ remaining: 1, spent: [1] })
  click(heal, 'Restore')
  expect(itemSpellUses(c, fear)).toMatchObject({ remaining: 1, spent: [] })
  expect(itemSpellUses(c, light)).toMatchObject({ remaining: 1, spent: [1] })
  expect(c.innateSpellUses).toEqual({ existing: [0] })
  expect(c.activeSpells).toEqual(['Oaken Resilience'])
  const reloaded = itemSpells(c, [...entries].reverse()).find(spell => spell.source.id === source.id && spell.name === 'Light')!
  expect(itemSpellUses(c, reloaded)).toMatchObject({ remaining: 1, spent: [1] })
})

it.each(['At will', 'Staff charges', 'once per hour'])('renders %s spells and falls back to spell action icons', frequency => {
  const source: ContentEntry = { ...make('Spell Charm', 'item'),
    spellGrants: [{ kind: 'innate', spells: ['Fear'], frequency }] }
  const spell = { ...make('Fear', 'spell'), data: { actions: 'Two Actions' } }
  const c = { ...base, equipment: [{ name: source.name, qty: 1 }] }
  const grant = itemSpells(c, [source, spell])[0]
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={[source, spell]} save={() => {}} />)
  if (frequency === 'once per hour') expect(html).not.toContain(frequency)
  else expect(html).toContain(frequency)
  expect(html).toContain('class="action-cost" aria-label="Two Actions"')
  expect(html).not.toContain('>Spell Charm</button>')
  expect(!!itemSpellUses(c, grant)).toBe(frequency === 'once per hour')
  if (frequency !== 'once per hour') expect(html).not.toContain('class="focus-point"')
})

it('shows a separate Warning Stripes damage roll for item spells with an activation action', () => {
  const source = make('Poison Charm', 'item', 'Activate Two Actions; Frequency once per day; Effect You cast a 3rd-rank warning stripes spell.')
  const spell = { ...make('Warning Stripes', 'spell'), level: 3, data: { actions: 'Single Action' } }
  const c: Character = { ...base, equipment: [{ name: source.name, qty: 1 }] }
  const markup = renderToStaticMarkup(<SpellsSection c={c} entries={[source, spell]} save={() => {}} />)
  expect(markup).toContain('aria-label="Two Actions"')
  expect(markup).toContain('aria-label="Roll Warning Stripes: Damage"')
  expect(markup).toContain('>2d8 Poison</button>')
})

it('uses highest mental ability and class proficiency for Germinator Tangle Vine', () => {
  const previous = getSettings()
  onTestFinished(() => updateSettings(previous))
  updateSettings({ tangleVineMentalAttack: true })
  const germinator = { ...make('Tangle Vine Germinator', 'item'), systems: ['sf2e' as const],
    data: { item_category: 'Augmentations' } }
  const vine = officialSf('Tangle Vine')
  const klass = { ...make('Operative', 'class'), systems: ['sf2e' as const] }
  const expert = { ...make('Operative Expertise', 'classFeature'), systems: ['sf2e' as const], level: 9,
    description: 'Your proficiency rank for your operative class DC increases to expert.', data: { class: 'Operative' } }
  const master = { ...expert, id: 'master', name: 'Operative Mastery', level: 17,
    description: 'Your proficiency rank for your operative class DC increases to master.' }
  const entries = [germinator, vine, klass, expert, master]
  const c: Character = { ...base, systems: ['sf2e'], className: 'Operative', level: 5,
    abilities: { str: 10, dex: 20, con: 10, int: 18, wis: 12, cha: 14 }, augmentations: [
    { id: 'implant', entryId: germinator.id, name: germinator.name, slot: 'standard' },
  ] }
  expect(itemSpells(c, entries)[0]).toMatchObject({ name: 'Tangle Vine', frequency: 'At will' })
  for (const [character, bonus] of [
    [c, 11],
    [{ ...c, level: 10, abilities: { ...c.abilities, wis: 20 } }, 19],
    [{ ...c, level: 10, conditions: { frightened: 2 } }, 16],
    [{ ...c, level: 20, abilities: { ...c.abilities, cha: 22 } }, 32],
  ] as const) {
    const markup = renderToStaticMarkup(<SpellsSection c={character} entries={entries} save={() => {}} />)
    expect(markup).not.toContain('At will')
    expect(markup).toContain('aria-label="Roll Tangle Vine spell attack"')
    expect(markup).toContain(`AC, +${bonus}`)
  }
  const missingClass = renderToStaticMarkup(<SpellsSection c={c} entries={[germinator, vine]} save={() => {}} />)
  expect(missingClass).not.toContain('Roll Tangle Vine spell attack')
  const missingSpell = renderToStaticMarkup(<SpellsSection c={c} entries={[germinator, klass]} save={() => {}} />)
  expect(missingSpell).toContain('AC, +11')
  updateSettings({ tangleVineMentalAttack: false })
  const fist = { id: FIST.id, name: FIST.name, potency: 0, striking: 0, runes: [] }
  const fallback = renderToStaticMarkup(<SpellsSection c={c} entries={entries} save={() => {}} />)
  expect(fallback).toContain('aria-label="Roll Tangle Vine Fist Strike"')
  expect(fallback).toContain(`AC, +${weaponAttack(c, entries, fist).attack}`)
})

it('provides actionable healing and Ancestral Embrace Avatar in item spells', () => {
  const embrace = official('Ancestral Embrace')
  const avatar = official('Avatar')
  const heal = official('Heal')
  const hide = official('Hide Armor')
  const charm = make('Healing Charm', 'item', 'Activate Two Actions; Frequency once per day; Effect You cast a 3rd-rank heal spell.')
  const c: Character = { ...base, equipment: [{ name: charm.name, qty: 1 }],
    armors: [{ id: 'armor', name: embrace.name, worn: true, potency: 0, resilient: 0, runes: [] }] }
  const avatarEntries = [embrace, hide, official('Leather Armor'), avatar, charm, heal]
  const avatarGrant = itemSpells(c, avatarEntries).find(spell => spell.name === 'Avatar')!
  expect(avatarGrant.usageKey).toEqual(JSON.stringify([avatarGrant.source.id, 'activation', 3]))
  const html = renderToStaticMarkup(<SpellsSection c={c} entries={avatarEntries} save={() => {}} />)
  expect(html).toContain('aria-label="Avatar options"')
  expect(html).toContain('aria-label="Avatar active"')
  expect(html).toContain('aria-label="Roll Heal: 2-action healing"')
})

it.each(['Ancestral Embrace', 'Ancestral Embrace Leather Armor'])(
  'tracks Ancestral Embrace activations and synchronizes Avatar uses for %s', name => {
    const entries = [official('Ancestral Embrace'), official('Hide Armor'), official('Leather Armor'), official('Avatar')]
    let c: Character = { ...base, armors: [{ id: 'armor', name, worn: true, potency: 0, resilient: 0, runes: [] }] }
    const save = (patch: Partial<Character>) => { c = { ...c, ...patch } }
    const abilities = () => {
      let props: ComponentProps<typeof NamedArmorAbilities> | undefined
      const visit = (node: ReactNode) => Children.forEach(node, child => {
        if (!isValidElement<{ children?: ReactNode }>(child)) return
        if (child.type === NamedArmorAbilities) props = child.props as ComponentProps<typeof NamedArmorAbilities>
        else visit(child.props.children)
      })
      visit(ArmorList({ c, entries, save, part: 'armor' }))
      if (!props) throw new Error('Missing armor abilities')
      return NamedArmorAbilities(props)
    }
    const grant = () => itemSpells(c, entries).find(spell => spell.name === 'Avatar')!
    expect(itemSpellUses(c, grant())?.remaining).toBe(1)
    findUseButton(abilities(), 'Spend Ancestry Feat use')!()
    expect(c.armors?.[0].ancestralFeatUsed).toBe(true)
    findUseButton(abilities(), 'Spend Ancestral Embrace Avatar use')!()
    expect(itemSpellUses(c, grant())?.remaining).toBe(0)
    expect(findUseButton(ItemSpellUses({ c, save, spell: grant() }),
      `Restore Avatar (${specificMagicItemName(grant().source)}) use 1`)).toBeTypeOf('function')
    findUseButton(ItemSpellUses({ c, save, spell: grant() }),
      `Restore Avatar (${specificMagicItemName(grant().source)}) use 1`)!()
    expect(findUseButton(abilities(), 'Spend Ancestral Embrace Avatar use')).toBeTypeOf('function')
    findUseButton(ItemSpellUses({ c, save, spell: grant() }),
      `Spend Avatar (${specificMagicItemName(grant().source)}) use 1`)!()
    expect(findUseButton(abilities(), 'Restore Ancestral Embrace Avatar use')).toBeTypeOf('function')
    c = { ...c, armors: c.armors!.map(armor => ({ ...armor, worn: false })) }
    expect(findUseButton(abilities(), 'Restore Ancestry Feat use')).toBeTypeOf('function')
    expect(findUseButton(abilities(), 'Restore Ancestral Embrace Avatar use')).toBeTypeOf('function')
    c = { ...c, armors: c.armors!.map(armor => ({ ...armor, worn: true })) }
    expect(itemSpellUses(c, grant())?.remaining).toBe(0)
    findUseButton(abilities(), 'Restore Ancestral Embrace Avatar use')!()
    expect(itemSpellUses(c, grant())?.remaining).toBe(1)
    findUseButton(abilities(), 'Restore Ancestry Feat use')!()
    expect(c.armors?.[0].ancestralFeatUsed).toBe(false)
  },
)

it('includes spells from worn armor runes and removes them when armor is taken off', () => {
  const rune = make('Spell Rune', 'item', 'Activate Two Actions; Effect You cast a 2nd-rank fear spell.')
  const entries = [official('Chain Mail'), rune, official('Fear')]
  const c: Character = { ...base, armors: [{ id: 'armor', name: 'Chain Mail', worn: true, potency: 0, resilient: 0, runes: [rune.name] }] }
  expect(itemSpells(c, entries)).toContainEqual(expect.objectContaining({ name: 'Fear', rank: 2, source: expect.objectContaining({ name: rune.name }) }))
  expect(itemSpells({ ...c, armors: [{ ...c.armors![0], worn: false }] }, entries)).toEqual([])
})

it('keeps referenced spell effects separate from actual spells and surfaces unavailable explicit grants', () => {
  const winged = official('Winged')
  expect(itemSpells({ ...base, equipment: [{ name: winged.name, qty: 1 }] }, [winged, official('Fly')])).toEqual([])
  const source: ContentEntry = { ...make('Custom Spell Charm', 'item'),
    spellGrants: [{ kind: 'innate', spells: ['Missing Spell'], rank: 4, frequency: 'once per day' }] }
  const c = { ...base, equipment: [{ name: source.name, qty: 1 }] }
  expect(itemSpells(c, [source])).toMatchObject([{ name: 'Missing Spell', rank: 4, frequency: 'once per day' }])
  expect(renderToStaticMarkup(<SpellsSection c={c} entries={[source]} save={() => {}} />)).toContain('Spell data unavailable')
})
