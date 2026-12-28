import { beforeEach, expect, it, vi } from 'vitest'
import type { Character, ContentEntry } from './types'

const mocks = vi.hoisted(() => {
  const content = {
    get: vi.fn(),
    add: vi.fn(),
    put: vi.fn(),
    where: vi.fn(() => ({
      anyOf: vi.fn(() => ({ toArray: vi.fn().mockResolvedValue([]) })),
      equals: vi.fn(() => ({ filter: vi.fn((_predicate?: (entry: ContentEntry) => boolean) => ({ toArray: vi.fn().mockResolvedValue([]) })) })),
    })),
  }
  const characters = { toArray: vi.fn().mockResolvedValue([]), put: vi.fn() }
  return { content, characters }
})

vi.mock('dexie', () => ({
  default: class {
    content = mocks.content
    characters = mocks.characters
    version() { return { stores: () => undefined } }
    async transaction(...args: unknown[]) {
      return (args[args.length - 1] as () => Promise<void>)()
    }
  },
}))

import { ensureSupplementalContent } from './db'
import { ADVANCED_PILOTING_INSTRUMENTS, FIST, GREATER_GENETIC_BACKUP, GREATER_POISON_RUNE, homebrewCharacterOptions, homebrewWeapons, PATHFINDER_TAILBLADE, PILOTING_INTERFACES, PLASMA_ARRAY, POISON_RUNE, SUPERIOR_DATAJACK } from './supplemental'
import { featDisplayName } from './featChoices'

const staleVersatileEnvoy = {
  id: 'homebrew:versatile-envoy',
  name: 'Versatile Envoy',
  kind: 'feat',
  source: 'homebrew',
  systems: ['sf2e'],
  level: 10,
  traits: ['Envoy'],
  description: '',
  data: { class: 'Envoy' },
  effects: [],
  updatedAt: 1,
}

const staleVersatileOperative = {
  id: 'homebrew:versatile-operative',
  name: 'Versatile Operative',
  kind: 'feat',
  source: 'homebrew',
  systems: ['sf2e'],
  level: 10,
  traits: ['Operative'],
  description: '',
  data: { class: 'Operative' },
  effects: [],
  updatedAt: 1,
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.content.get.mockImplementation(async (id: string) => {
    if (id === staleVersatileEnvoy.id) return { ...staleVersatileEnvoy }
    if (id === staleVersatileOperative.id) return { ...staleVersatileOperative }
    return undefined
  })
})

it('adds Pathfinder Tailblade independently of the Starfinder catalog', async () => {
  await ensureSupplementalContent()
  expect(mocks.content.add).toHaveBeenCalledWith(PATHFINDER_TAILBLADE)
})

it.each([undefined, 1, 123])('seeds Nidalese Pony from Horse and preserves edited versions (%s)', async updatedAt => {
  const horse: ContentEntry = { id: 'horse', name: 'Horse', kind: 'companion', source: 'official', systems: ['pf2e'],
    level: 1, traits: ['Animal'], description: '', data: { size: 'Medium, Large', mount: true },
    effects: [], updatedAt: 1 }
  mocks.content.where.mockReturnValueOnce({
    anyOf: vi.fn(() => ({ toArray: vi.fn().mockResolvedValue([horse]) })),
    equals: vi.fn(() => ({ filter: vi.fn(() => ({ toArray: vi.fn().mockResolvedValue([]) })) })),
  })
  mocks.content.get.mockImplementation(async (id: string) => id === 'homebrew:nidalese-pony' && updatedAt !== undefined
    ? { id, updatedAt } : undefined)
  await ensureSupplementalContent()
  const pony = expect.objectContaining({ id: 'homebrew:nidalese-pony', name: 'Nidalese Pony' })
  if (updatedAt === undefined) expect(mocks.content.add).toHaveBeenCalledWith(pony)
  else if (updatedAt === 1) expect(mocks.content.put).toHaveBeenCalledWith(pony)
  else expect(mocks.content.put).not.toHaveBeenCalledWith(pony)
})

it.each(['Grafted Harmony', 'Graft Surgeon', 'Reduce Reuse Recycle (Grafted)', 'Graft Surge',
  'Tattooed Dedication', 'Tattooed Body', 'Greater Tattooed Body', 'Major Tattooed Body', 'True Tattooed Body'])('registers %s and preserves edited versions', async name => {
  const harmony = homebrewCharacterOptions([]).find(entry => entry.name === name)!
  await ensureSupplementalContent()
  expect(mocks.content.add).toHaveBeenCalledWith(harmony)
  mocks.content.put.mockClear()
  mocks.content.get.mockImplementation(async (id: string) => id === harmony.id ? { ...harmony, updatedAt: 123 } : undefined)
  await ensureSupplementalContent()
  expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: harmony.id }))
})

it('refreshes bundled Recall Ammunition as a Spellshot archetype feat without overwriting edits', async () => {
  const recall = homebrewCharacterOptions([]).find(entry => entry.id === 'homebrew:gunslinger-recall-ammunition')!
  for (const updatedAt of [1, 123]) {
    mocks.content.put.mockClear()
    mocks.content.get.mockImplementation(async (id: string) => id === recall.id
      ? { ...recall, traits: ['Gunslinger'], data: { class: 'Gunslinger' }, updatedAt } : undefined)
    await ensureSupplementalContent()
    if (updatedAt === 1) expect(mocks.content.put).toHaveBeenCalledWith(recall)
    else expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: recall.id }))
  }
})

it.each([1, 123])('refreshes bundled Tattooed Body archetype options without overwriting edits (updatedAt %s)', async updatedAt => {
  const body = homebrewCharacterOptions([]).find(entry => entry.id === 'homebrew:tattooed-body')!
  mocks.content.get.mockImplementation(async (id: string) => id === body.id
    ? { ...body, data: {}, updatedAt } : undefined)
  await ensureSupplementalContent()
  if (updatedAt === 1) expect(mocks.content.put).toHaveBeenCalledWith(body)
  else expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: body.id }))
})

it.each([1, 123])('refreshes bundled Grafter prerequisites without overwriting edits (updatedAt %s)', async updatedAt => {
  const feats = homebrewCharacterOptions([]).filter(entry => ['homebrew:grafter', 'homebrew:greater-grafter', 'homebrew:major-grafter'].includes(entry.id))
  mocks.content.get.mockImplementation(async (id: string) => {
    const feat = feats.find(entry => entry.id === id)
    return feat && { ...feat, level: feat.id === 'homebrew:major-grafter' ? 19 : feat.level,
      data: { ...feat.data, prerequisite: 'Mutagenist research field' }, updatedAt }
  })
  await ensureSupplementalContent()
  for (const feat of feats) {
    if (updatedAt === 1) expect(mocks.content.put).toHaveBeenCalledWith(feat)
    else expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: feat.id }))
  }
})

it.each([1, 123])('refreshes bundled Poison rune usage without overwriting edits (updatedAt %s)', async updatedAt => {
  const runes = [POISON_RUNE, GREATER_POISON_RUNE]
  mocks.content.get.mockImplementation(async (id: string) => {
    const rune = runes.find(entry => entry.id === id)
    return rune && { ...rune, data: { ...rune.data, usage: 'etched onto a melee weapon' }, updatedAt }
  })
  await ensureSupplementalContent()
  for (const rune of runes) {
    if (updatedAt === 1) expect(mocks.content.put).toHaveBeenCalledWith(rune)
    else expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: rune.id }))
  }
})

it('renames named armor copies without losing enhancements and leaves already-migrated characters unchanged', async () => {
  const armor = { id: 'armor', name: "Autumn's Embrace", potency: 3, resilient: 2, runes: ['Shadow'], worn: true }
  const character: Character = { id: 'armor-names', systems: ['pf2e'], name: 'Test', level: 12,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], armors: [armor], equipment: [{ name: 'Vernai Shell', qty: 1 }, { name: 'Tideplate', qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 1 }
  mocks.characters.toArray.mockResolvedValueOnce([character])
  await ensureSupplementalContent()
  expect(mocks.characters.put).toHaveBeenCalledWith(expect.objectContaining({
    armors: [{ ...armor, name: "Autumn's Embrace Leaf Weave Armor" }],
    equipment: [{ name: 'Vernai Mantis Shell', qty: 1 }, { name: 'Tideplate Full Plate', qty: 1 }],
  }))
  const migrated = mocks.characters.put.mock.calls[0][0]
  mocks.characters.put.mockClear()
  mocks.characters.toArray.mockResolvedValueOnce([migrated])
  await ensureSupplementalContent()
  expect(mocks.characters.put).not.toHaveBeenCalled()
})

it('retires only the bundled Primal Nimbleness entry without changing saved characters', async () => {
  const entry: ContentEntry = {
    id: 'homebrew:primal-nimbleness', name: 'Primal Nimbleness', kind: 'feat', source: 'homebrew',
    systems: ['pf2e'], level: 1, traits: ['Druid', 'Ranger'], description: '', data: {}, effects: [], updatedAt: 1,
  }
  mocks.content.get.mockImplementation(async (id: string) => id === entry.id ? entry : undefined)
  await ensureSupplementalContent()
  expect(mocks.content.put).toHaveBeenCalledWith(expect.objectContaining({ id: entry.id, deleted: true }))
  expect(mocks.characters.put).not.toHaveBeenCalled()
})

it.each([1, 123])('retires only the unedited bundled Switch Prey (updatedAt %s)', async updatedAt => {
  const entry: ContentEntry = {
    id: 'homebrew:switch-prey', name: 'Switch Prey', kind: 'feat', source: 'homebrew',
    systems: ['pf2e'], level: 4, traits: ['Ranger'], description: '', data: {}, effects: [], updatedAt,
  }
  mocks.content.get.mockImplementation(async (id: string) => id === entry.id ? entry : undefined)
  await ensureSupplementalContent()
  if (updatedAt === 1) expect(mocks.content.put).toHaveBeenCalledWith(expect.objectContaining({ id: entry.id, deleted: true }))
  else expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: entry.id }))
  expect(mocks.characters.put).not.toHaveBeenCalled()
})

it('refreshes bundled Ranger action icons without overwriting edited entries', async () => {
  const entries = homebrewCharacterOptions([])
  const dread = entries.find(entry => entry.name === 'Dread Mark')!
  const shard = entries.find(entry => entry.name === 'Shardburst')!
  mocks.content.get.mockImplementation(async (id: string) => {
    if (id === dread.id) return { ...dread, data: { class: 'Ranger' } }
    if (id === shard.id) return { ...shard, data: {}, updatedAt: 123 }
    return undefined
  })
  await ensureSupplementalContent()
  expect(mocks.content.put).toHaveBeenCalledWith(expect.objectContaining({
    id: dread.id, data: expect.objectContaining({ actions: 'Two Actions' }),
  }))
  expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: shard.id }))
})

it.each([1, 123])('renames bundled Relentless Quarry selections without changing custom content (updatedAt %s)', async updatedAt => {
  const entry = homebrewCharacterOptions([]).find(candidate => candidate.id === 'homebrew:relentless-quarry')!
  const old = { ...entry, name: 'Relentless Quarry', updatedAt }
  mocks.content.get.mockImplementation(async (id: string) => id === old.id ? old : undefined)
  const character: Character = { id: 'ranger', name: 'Ranger', systems: ['pf2e'], level: 10, className: 'Ranger',
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [
      { name: old.name, type: 'Class Feat', level: 6, slot: 'class:6:0', sourceId: old.id },
      { name: old.name, type: 'Class Feat', level: 6, slot: 'class:6:1' },
      { name: old.name, type: 'Class Feat', level: 6, slot: 'class:6:2', sourceId: 'custom:quarry' },
    ], equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  mocks.characters.toArray.mockResolvedValueOnce([character])
  await ensureSupplementalContent()
  if (updatedAt === 1) {
    expect(mocks.content.put).toHaveBeenCalledWith(entry)
    expect(mocks.characters.put).toHaveBeenCalledWith(expect.objectContaining({ feats: [
      { ...character.feats[0], name: 'Relentless Hunter' },
      { ...character.feats[1], name: 'Relentless Hunter' },
      character.feats[2],
    ] }))
  } else {
    expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: entry.id }))
    expect(mocks.characters.put).not.toHaveBeenCalled()
  }
})

it('refreshes bundled Versatile Envoy metadata in existing installs', async () => {
  await ensureSupplementalContent()

  expect(mocks.content.put).toHaveBeenCalledWith(expect.objectContaining({
    id: staleVersatileEnvoy.id,
    data: expect.objectContaining({ repeatable: true }),
  }))
})

it('migrates only legacy Finesse Scimitars while preserving owned weapon fields', async () => {
  const legacy = { id: 'legacy', name: 'Finesse Scimitar', potency: 2, striking: 1,
    runes: ['Flaming'], material: 'Silver', handsHeld: 1 as const }
  const other = { ...legacy, id: 'other', name: 'Scimitar' }
  const character: Character = { id: 'scimitar', name: 'Test', systems: ['pf2e'], level: 1,
    className: 'Cleric', abilities: { str: 10, dex: 14, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], weapons: [legacy, other], equipment: [{ name: 'Finesse Scimitar', qty: 2 }, { name: 'Scimitar', qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  mocks.characters.toArray.mockResolvedValueOnce([character])
  await ensureSupplementalContent()
  expect(mocks.characters.put).toHaveBeenCalledWith(expect.objectContaining({
    weapons: [{ ...legacy, name: 'Scimitar' }, other],
    equipment: [{ name: 'Scimitar', qty: 2 }, { name: 'Scimitar', qty: 1 }],
  }))
})

it('removes saved Shadowpiercer Dancer’s Spears from weapons and equipment', async () => {
  const kept = { id: 'spear', name: 'Shadowpiercer (Spear)', potency: 4, striking: 3, runes: [] }
  const character: Character = { id: 'shadowpiercer', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], weapons: [kept, { ...kept, id: 'dancer', name: "Shadowpiercer (Dancer's Spear)" }],
    equipment: [{ name: 'Shadow Piercer Dancer’s Spear', qty: 1 }, { name: "Dancer's Spear", qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 1 }
  mocks.characters.toArray.mockResolvedValueOnce([character])
  await ensureSupplementalContent()
  expect(mocks.characters.put).toHaveBeenCalledWith(expect.objectContaining({
    weapons: [kept], equipment: [{ name: "Dancer's Spear", qty: 1 }], updatedAt: expect.any(Number),
  }))
  const migrated = mocks.characters.put.mock.calls[0][0] as Character
  expect(migrated.updatedAt).toBeGreaterThan(character.updatedAt)
  mocks.characters.put.mockClear()
  mocks.characters.toArray.mockResolvedValueOnce([migrated])
  await ensureSupplementalContent()
  expect(mocks.characters.put).not.toHaveBeenCalled()
})

it('removes retired Ancestral Embrace hide armor from saved gear but keeps the item', async () => {
  const leather = { id: 'leather', name: 'Ancestral Embrace Leather Armor', potency: 0, resilient: 0, runes: [], worn: true }
  const hide = { ...leather, id: 'hide', name: 'Ancestral Embrace Hide Armor' }
  const heavyHide = { ...leather, id: 'heavy-hide', name: 'Ancestral Embrace Heavy Hide Armor' }
  const alias = { ...leather, id: 'alias', name: 'Ancestral Embrace' }
  const character: Character = { id: 'ancestral-armor', name: 'Test', systems: ['pf2e'], level: 1,
    className: 'Cleric', abilities: { str: 10, dex: 14, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], armors: [leather, hide, heavyHide, alias],
    equipment: [{ name: 'Ancestral Embrace', qty: 1 }, { name: hide.name, qty: 1 }, { name: heavyHide.name, qty: 1 }],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  mocks.characters.toArray.mockResolvedValueOnce([character])

  await ensureSupplementalContent()

  expect(mocks.characters.put).toHaveBeenCalledWith(expect.objectContaining({
    armors: [leather],
    equipment: [{ name: 'Ancestral Embrace', qty: 1 }],
  }))
})

it('removes retired full plate copies from worn armor and inventory without removing other armor', async () => {
  const removed = ['Full Plate of the Inheritor', 'Highhelm Stronghold Full Plate', 'Immortal Full Plate']
  const kept = { id: 'kept', name: 'Bastion Plate of the Inheritor', potency: 2, resilient: 1, runes: [], worn: false }
  const inventory = [{ name: 'Full Plate', qty: 1 }, { name: kept.name, qty: 1 }]
  const character: Character = { id: 'retired-plate', name: 'Test', systems: ['pf2e'], level: 1,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [], armors: [...removed.map((name, index) => ({ ...kept, name, id: `removed-${index}`, worn: true })), kept],
    equipment: [...removed.map(name => ({ name, qty: 2 })), ...inventory],
    lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  mocks.characters.toArray.mockResolvedValueOnce([character])
  await ensureSupplementalContent()
  expect(mocks.characters.put).toHaveBeenCalledWith(expect.objectContaining({
    armors: [kept], equipment: inventory, updatedAt: expect.any(Number),
  }))
  const migrated = mocks.characters.put.mock.calls[0][0] as Character
  expect(migrated.updatedAt).toBeGreaterThan(character.updatedAt)
  mocks.characters.put.mockClear()
  mocks.characters.toArray.mockResolvedValueOnce([migrated])
  await ensureSupplementalContent()
  expect(mocks.characters.put).not.toHaveBeenCalled()
})

it.each(['homebrew:dervish-dance', 'homebrew:guardbreak'].flatMap(id =>
  [{ updatedAt: 1, deleted: false, refresh: true }, { updatedAt: 2, deleted: false, refresh: false },
    { updatedAt: 1, deleted: true, refresh: false }].map(state => ({ ...state, id }))))('refreshes only unedited bundled feats: %o', async state => {
  const feat = homebrewCharacterOptions([]).find(entry => entry.id === state.id)!
  mocks.content.get.mockImplementation(async (id: string) => id === feat.id
    ? { ...feat, description: 'old', updatedAt: state.updatedAt, deleted: state.deleted } : undefined)
  await ensureSupplementalContent()
  if (state.refresh) expect(mocks.content.put).toHaveBeenCalledWith(feat)
  else expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: feat.id }))
})

it('preserves user-edited Versatile Envoy content', async () => {
  mocks.content.get.mockResolvedValueOnce(undefined)
  mocks.content.get.mockImplementation(async (id: string) =>
    id === staleVersatileEnvoy.id ? { ...staleVersatileEnvoy, updatedAt: 2 } : undefined)

  await ensureSupplementalContent()

  expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({
    id: staleVersatileEnvoy.id,
  }))
})

it('refreshes bundled Versatile Operative metadata in existing installs', async () => {
  await ensureSupplementalContent()

  expect(mocks.content.put).toHaveBeenCalledWith(expect.objectContaining({
    id: staleVersatileOperative.id,
    data: expect.objectContaining({ repeatable: true }),
  }))
})

it('refreshes an existing Thunder and Fang feat so its stance is visible', async () => {
  const feat = homebrewCharacterOptions([]).find(entry => entry.id === 'homebrew:thunder-and-fang')!
  const stale = { ...feat, traits: feat.traits.filter(trait => trait !== 'Stance') }
  mocks.content.get.mockImplementation(async (id: string) => id === feat.id ? stale : undefined)

  await ensureSupplementalContent()

  expect(mocks.content.put).toHaveBeenCalledWith(feat)
  expect(featDisplayName(feat)).toBe('Thunder and Fang Stance')
})

it('renames bundled Bloodrager feats and saved selections without overwriting edited content', async () => {
  const feats = homebrewCharacterOptions([]).filter(entry => entry.id.startsWith('homebrew:bloodragers-insight-'))
  const [arcane, divine] = feats
  const stale = { ...arcane, name: "Bloodrager's Insight (Arcane)", data: { archetype: 'Bloodrager', prerequisite: 'Bloodrager' } }
  const edited = { ...divine, name: "Bloodrager's Insight (Divine)", updatedAt: 42 }
  const character: Character = { id: 'bloodrager', name: 'Test', systems: ['pf2e'], level: 2,
    className: 'Barbarian', subclass: 'Bloodrager', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
    feats: [{ name: stale.name, sourceId: stale.id, type: 'Archetype Feat', level: 2 },
      { name: edited.name, sourceId: edited.id, type: 'Archetype Feat', level: 2 },
      { name: stale.name, sourceId: 'custom:other', type: 'Archetype Feat', level: 2 }],
    equipment: [], lores: [], languages: [], entryIds: [], extraSlots: [], updatedAt: 0 }
  mocks.content.get.mockImplementation(async (id: string) => id === stale.id ? stale : id === edited.id ? edited : undefined)
  mocks.characters.toArray.mockResolvedValueOnce([character])
  await ensureSupplementalContent()
  expect(mocks.content.put).toHaveBeenCalledWith(arcane)
  expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: edited.id }))
  expect(mocks.characters.put).toHaveBeenCalledWith(expect.objectContaining({ feats: [
    { ...character.feats[0], name: 'Charismatic Bloodrager (Arcane)' }, character.feats[1], character.feats[2],
  ] }))
})

it.each([{ updatedAt: 2, deleted: false }, { updatedAt: 1, deleted: true }])(
  'preserves edited or deleted Thunder and Fang content: %o', async state => {
    const feat = homebrewCharacterOptions([]).find(entry => entry.id === 'homebrew:thunder-and-fang')!
    mocks.content.get.mockImplementation(async (id: string) => id === feat.id ? { ...feat, ...state } : undefined)

    await ensureSupplementalContent()

    expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: feat.id }))
  },
)

it('installs the bundled Plasma Array in existing databases', async () => {
  await ensureSupplementalContent()

  expect(mocks.content.add).toHaveBeenCalledWith(PLASMA_ARRAY)
})

it.each([1, 123])('refreshes bundled Avenger Dervish Dance without overwriting edits (updatedAt %s)', async updatedAt => {
  const feat = homebrewCharacterOptions([]).find(entry => entry.id === 'homebrew:dervish-dance-avenger')!
  const stale = { ...feat, level: 2, data: { ...feat.data, class: 'Rogue' }, updatedAt }
  mocks.content.get.mockImplementation(async (id: string) => id === feat.id ? stale : undefined)
  await ensureSupplementalContent()
  if (updatedAt === 1) expect(mocks.content.put).toHaveBeenCalledWith(feat)
  else expect(mocks.content.put).not.toHaveBeenCalledWith(expect.objectContaining({ id: feat.id }))
})

it('installs Divine copies from the official spell catalog', async () => {
  const spells: ContentEntry[] = ['Draw Blood', 'Ignition', 'Shadow Strike', 'Spiked Carapace', 'Tailwind'].map(name => ({
    id: `official:${name}`, name, systems: ['pf2e'], kind: 'spell', source: 'official',
    level: 4, traits: [], description: `${name} rules.`,
    data: { tradition: 'Arcane, Occult' }, effects: [], updatedAt: 1,
  }))
  mocks.content.where
    .mockImplementationOnce(() => ({
      anyOf: vi.fn(() => ({ toArray: vi.fn().mockResolvedValue([]) })),
      equals: vi.fn(() => ({ filter: vi.fn((_predicate?: (entry: ContentEntry) => boolean) => ({ toArray: vi.fn().mockResolvedValue([]) })) })),
    }))
    .mockImplementationOnce(() => ({
      anyOf: vi.fn(() => ({ toArray: vi.fn().mockResolvedValue([]) })),
      equals: vi.fn(() => ({ filter: vi.fn((predicate?: (entry: ContentEntry) => boolean) => ({
        toArray: vi.fn().mockResolvedValue(spells.filter(entry => predicate?.(entry))),
      })) })),
    }))

  await ensureSupplementalContent()

  for (const spell of spells) expect(mocks.content.add).toHaveBeenCalledWith(expect.objectContaining({
    id: `homebrew:${spell.name.toLowerCase().replaceAll(' ', '-')}-divine`, name: spell.name, source: 'homebrew',
    data: expect.objectContaining({ tradition: 'Divine' }),
  }))
})

it('installs the bundled Superior Datajack in existing databases', async () => {
  await ensureSupplementalContent()
  expect(mocks.content.add).toHaveBeenCalledWith(SUPERIOR_DATAJACK)
})

it('installs Greater Genetic Backup in existing databases', async () => {
  await ensureSupplementalContent()
  expect(mocks.content.add).toHaveBeenCalledWith(GREATER_GENETIC_BACKUP)
})

it('installs Piloting Interface grades and advanced instruments in existing databases', async () => {
  await ensureSupplementalContent()
  for (const entry of PILOTING_INTERFACES) expect(mocks.content.add).toHaveBeenCalledWith(entry)
  expect(mocks.content.add).toHaveBeenCalledWith(ADVANCED_PILOTING_INSTRUMENTS)
})

it('refreshes unedited Piloting Interfaces without overwriting user edits', async () => {
  const [commercial, tactical] = PILOTING_INTERFACES
  mocks.content.get.mockImplementation(async (id: string) => {
    if (id === commercial.id) return { ...commercial, data: { ...commercial.data, item_daily_uses: undefined } }
    if (id === tactical.id) return { ...tactical, updatedAt: 2 }
    return undefined
  })
  await ensureSupplementalContent()
  expect(mocks.content.put).toHaveBeenCalledWith(commercial)
  expect(mocks.content.put).not.toHaveBeenCalledWith(tactical)
})

it('refreshes generated Focus Rifle traits in existing installs', async () => {
  const laser: ContentEntry = { ...FIST, id: 'laser-rifle', name: 'Laser Rifle', systems: ['sf2e'],
    source: 'official', kind: 'weapon', level: 0, traits: ['Tech'], data: {
      weapon_category: 'Simple', weapon_group: 'Laser', weapon_type: 'Ranged', damage: '1d8 F',
      hands: 2, range: 100, reload: 1, upgrade_slots: 1, weapon_ammunition: '10 charges',
    } }
  const focus = homebrewWeapons([laser]).find(entry => entry.name === 'Focus Rifle')!
  mocks.content.where.mockImplementationOnce(() => ({
    anyOf: vi.fn(() => ({ toArray: vi.fn().mockResolvedValue([laser]) })),
    equals: vi.fn(() => ({ filter: vi.fn(() => ({ toArray: vi.fn().mockResolvedValue([]) })) })),
  }))
  mocks.content.get.mockImplementation(async (id: string) =>
    id === focus.id ? { ...focus, traits: ['Tech'] } : undefined)

  await ensureSupplementalContent()

  expect(mocks.content.put).toHaveBeenCalledWith(expect.objectContaining({
    id: focus.id, traits: expect.arrayContaining(['Unwieldy', 'Volley 30 ft.']),
  }))
})
