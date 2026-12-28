import type { Character, ContentEntry } from './types'

const GRADED_NAME = /^(.+) \((Lesser|Moderate|Greater|Major|True|Minor|Supreme|Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon)\)$/
const NECROLUNG_NAME = /^Necrolung(?: \((?:commercial|commerical|tactical|advanced|superior)\))?$/i
const NECROLUNG_BASE_ID = 'aon:sf2e:treasure--347-necrolung'
const PREFIX_GRADED_ITEM = /^(Lesser|Moderate|Greater|Major|True|Minor|Supreme) (.+)$/
const TALISMAN_GRADE = /^(.+) \((?:Low-Grade|Standard-Grade|High-Grade|Standard|Amateur|Professional|Renowned)\)$/
const GRADED_CATEGORIES = new Set(['worn items', 'held items', 'augmentations', 'upgrades', 'magic items', 'adventuring gear',
  'staves', 'spellhearts', 'tattoos'])
const ALWAYS_GRADED_TRAITS = ['staff', 'spellheart', 'tattoo']

const familyCache = new WeakMap<ContentEntry[], { byId: Map<string, ContentEntry[]>; byName: Map<string, ContentEntry[]> }>()
// Grenades are graded and level-following exactly like bombs.
const isBomb = (entry: Pick<ContentEntry, 'traits'>) => entry.traits.some(trait => ['bomb', 'grenade'].includes(trait.toLowerCase()))
const isMutagen = (entry: ContentEntry) => entry.systems.includes('pf2e')
  && entry.traits.some(trait => trait.toLowerCase() === 'mutagen')
// Daily crafted consumables follow character level.
const isGadgetItem = (entry: Pick<ContentEntry, 'traits'>) => entry.traits.some(trait => trait.toLowerCase() === 'gadget')
const isPotionItem = (entry: Pick<ContentEntry, 'traits'>) => entry.traits.some(trait => trait.toLowerCase() === 'potion')
const isElixirItem = (entry: Pick<ContentEntry, 'traits'>) => entry.traits.some(trait => trait.toLowerCase() === 'elixir')
const isTattooItem = (entry: Pick<ContentEntry, 'traits'>) => entry.traits.some(trait => trait.toLowerCase() === 'tattoo')
const isTalismanItem = (entry: Pick<ContentEntry, 'traits'>) => entry.traits.some(trait => trait.toLowerCase() === 'talisman')
const SCALING_GRAFTS = new Set(['Spry Sinews', 'Bristling Spines', 'Camouflaging Chromatophores', 'Gliding Membranes'])
const GRAFT_UPGRADES: Record<string, string> = {
  'Whip Tail': 'Whip Tail', 'Constricting Whip Tail': 'Whip Tail',
  'Sharpened Canines': 'Sharpened Canines', 'Bleeding Canines': 'Sharpened Canines',
  'Slashing Claws': 'Slashing Claws', 'Deadly Slashing Claws': 'Slashing Claws',
}
const scalingGraftBase = (name: string) => GRAFT_UPGRADES[name] ?? GRADED_NAME.exec(name)?.[1] ?? name
const isScalingGraft = (entry: ContentEntry) => entry.systems.includes('pf2e')
  && String(entry.data.item_category ?? '').toLowerCase() === 'grafts'
  && (SCALING_GRAFTS.has(scalingGraftBase(entry.name)) || Object.hasOwn(GRAFT_UPGRADES, entry.name))
export const sameScalingGraft = (entry: ContentEntry, name: string) =>
  isScalingGraft(entry) && scalingGraftBase(entry.name) === scalingGraftBase(name)
const isBatchItem = (entry: ContentEntry) => isBomb(entry) || isMutagen(entry) || isGadgetItem(entry)
const levelGraded = (entry: ContentEntry) => isBatchItem(entry) || isPotionItem(entry) || isElixirItem(entry) || isTalismanItem(entry)
  || isScalingGraft(entry)
const hasGrade = (entry: ContentEntry) => GRADED_NAME.test(entry.name) || NECROLUNG_NAME.test(entry.name) && entry.name !== 'Necrolung'
  || isScalingGraft(entry) && scalingGraftBase(entry.name) !== entry.name
  || isTalismanItem(entry) && TALISMAN_GRADE.test(entry.name)
  || (isBomb(entry) || isGadgetItem(entry) || isPotionItem(entry) || isElixirItem(entry) || isTalismanItem(entry) || isTattooItem(entry)) && PREFIX_GRADED_ITEM.test(entry.name)

// Non-consumable items sold in grades (Everair Mask (Lesser), Speed Suspension (Tactical)...) form one family that follows character level.
function families(entries: ContentEntry[]) {
  let index = familyCache.get(entries)
  if (index) return index
  const groups = new Map<string, ContentEntry[]>()
  for (const entry of entries) {
    if (entry.kind !== 'item' || entry.deleted || entry.source !== 'official'
      && !(entry.id === 'homebrew:superior-datajack' && entry.name === 'Datajack (Superior)')
      && !entry.id.startsWith('homebrew:cybernetic-')
      || !GRADED_CATEGORIES.has(String(entry.data.item_category ?? '').toLowerCase()) && !levelGraded(entry)
      || entry.traits.some(trait => trait.toLowerCase() === 'consumable')
        && !levelGraded(entry) && !entry.traits.some(trait => ALWAYS_GRADED_TRAITS.includes(trait.toLowerCase()))) continue
    const base = isScalingGraft(entry) ? scalingGraftBase(entry.name) : gradedItemBase(entry)
    const key = `${[...entry.systems].sort().join(',')}|${String(entry.data.item_category)}|${base}`
    groups.set(key, [...(groups.get(key) ?? []), entry])
  }
  index = { byId: new Map(), byName: new Map() }
  for (const group of groups.values()) {
    if (group.length < 2 || !group.some(hasGrade)) continue
    group.sort((a, b) => a.level - b.level || (a.id === NECROLUNG_BASE_ID ? -1 : b.id === NECROLUNG_BASE_ID ? 1
      : isScalingGraft(a) ? Number(hasGrade(a)) - Number(hasGrade(b)) : 0))
    for (const entry of group) {
      index.byId.set(entry.id, group)
      if (!index.byName.has(entry.name)) index.byName.set(entry.name, group)
    }
  }
  familyCache.set(entries, index)
  return index
}

export const gradedItemBase = (entry: Pick<ContentEntry, 'name' | 'traits'>) => (NECROLUNG_NAME.test(entry.name) ? 'Necrolung' : undefined)
  ?? GRADED_NAME.exec(entry.name)?.[1]
  ?? (isTalismanItem(entry) ? TALISMAN_GRADE.exec(entry.name)?.[1] : undefined)
  ?? (isBomb(entry) || isGadgetItem(entry) || isPotionItem(entry) || isElixirItem(entry) || isTalismanItem(entry) || isTattooItem(entry)
    ? PREFIX_GRADED_ITEM.exec(entry.name)?.[2] : undefined) ?? entry.name

export function addBombEquipment(c: Character, entries: ContentEntry[], bomb: ContentEntry) {
  const have = c.equipment.find(item => entries.some(entry => entry.kind === 'item' && entry.name === item.name
    && isBomb(entry) && gradedItemBase(entry) === gradedItemBase(bomb)))
  return have ? c.equipment.map(item => item === have ? { ...item, qty: item.qty + 1 } : item)
    : [...c.equipment, { name: bomb.name, qty: 1 }]
}

const batchNames = new WeakMap<ContentEntry[], Map<string, Set<string>>>()
function batchItemNames(entries: ContentEntry[], base: string) {
  let index = batchNames.get(entries)
  if (!index) {
    index = new Map()
    for (const entry of entries) {
      if (entry.kind !== 'item' || !isBatchItem(entry) && !isElixirItem(entry)) continue
      const entryBase = gradedItemBase(entry)
      const names = index.get(entryBase)
      if (names) names.add(entry.name)
      else index.set(entryBase, new Set([entry.name]))
    }
    batchNames.set(entries, index)
  }
  return index.get(base) ?? new Set<string>()
}

// Daily crafted batches live in equipment.
export function setBombEquipmentQty(c: Character, entries: ContentEntry[], bomb: ContentEntry, qty: number) {
  const names = batchItemNames(entries, gradedItemBase(bomb))
  const have = c.equipment.find(item => names.has(item.name))
  if (!have) return qty > 0 ? [...c.equipment, { name: bomb.name, qty }] : c.equipment
  return qty > 0 ? c.equipment.map(item => item === have ? { ...item, name: bomb.name, qty } : item) : c.equipment.filter(item => item !== have)
}

const alchemicalCache = new WeakMap<ContentEntry[], Map<string, string>>()
// Bombs and mutagens exist only as prepared daily batches; anything else is stray.
export function withoutStrayBatchEquipment(c: Character, entries: ContentEntry[]) {
  let alchemical = alchemicalCache.get(entries)
  if (!alchemical) {
    alchemical = new Map()
    for (const entry of entries) {
      if (entry.kind === 'item' && !entry.deleted && isBatchItem(entry)) alchemical.set(entry.name, gradedItemBase(entry))
    }
    alchemicalCache.set(entries, alchemical)
  }
  const batches = c.dailyCrafting ?? {}
  const kept = c.equipment.filter(item => {
    const base = alchemical.get(item.name)
    return !base || (batches[base.trim().toLowerCase()] ?? 0) > 0
  })
  return kept.length === c.equipment.length ? undefined : kept
}

// Lowest grade stands for the whole family in pickers.
export function isLowestGrade(entries: ContentEntry[], entry: ContentEntry) {
  const family = families(entries).byId.get(entry.id)
  return !family || family[0] === entry
}

function upgraded(group: ContentEntry[] | undefined, entry: ContentEntry | undefined, level: number) {
  if (!group || !entry) return entry
  if (NECROLUNG_NAME.test(entry.name)) {
    const canonical = group.filter(candidate => candidate.id === NECROLUNG_BASE_ID
      || candidate.id.startsWith(`${NECROLUNG_BASE_ID}-`) && /^Necrolung \((?:Tactical|Advanced)\)$/.test(candidate.name))
    const best = canonical.filter(candidate => candidate.level <= Math.max(level, entry.level)).at(-1)
    if (best) return best
  }
  const best = group.filter(candidate => candidate.level <= level).at(-1)
  return best && (best.level > entry.level || best.level === entry.level && levelGraded(entry)
    && !hasGrade(entry) && hasGrade(best)) ? best : entry
}

export function upgradeGradedEntry(entries: ContentEntry[], entry: ContentEntry, level: number) {
  return upgraded(families(entries).byId.get(entry.id), entry, level) ?? entry
}

export function withUpgradedGradedGear(c: Character, entries: ContentEntry[]): Character {
  const { byId, byName } = families(entries)
  if (!byId.size) return c
  let changed = false
  const equipment = c.equipment.map(item => {
    const group = byName.get(item.name)
    const best = upgraded(group, group?.find(entry => entry.name === item.name), c.level)
    if (!best || best.name === item.name) return item
    changed = true
    return { ...item, name: best.name }
  })
  const augmentations = c.augmentations?.map(item => {
    const group = byId.get(item.entryId)
    const best = upgraded(group, group?.find(entry => entry.id === item.entryId), c.level)
    if (!best || best.id === item.entryId) return item
    changed = true
    const glandType = /^Dragon Gland(?: \((?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate)\))? \((Acid|Cold|Electricity|Fire|Sonic)\)$/i.exec(item.name)?.[1]
    return { ...item, entryId: best.id, name: glandType ? `${best.name} (${glandType})` : best.name,
      ...(NECROLUNG_NAME.test(item.name) ? { slot: best.level >= 3 ? 'standard' : 'exempt' } : {}) }
  })
  const upgradeIds = (ids: string[] | undefined) => ids?.map(id => {
    const group = byId.get(id)
    const best = upgraded(group, group?.find(entry => entry.id === id), c.level)
    if (!best || best.id === id) return id
    changed = true
    return best.id
  })
  const weapons = c.weapons?.map(weapon => weapon.upgrades ? { ...weapon, upgrades: upgradeIds(weapon.upgrades) } : weapon)
  const armors = c.armors?.map(armor => armor.upgrades ? { ...armor, upgrades: upgradeIds(armor.upgrades) } : armor)
  const dailyItemPreparations = c.dailyItemPreparations && Object.fromEntries(Object.entries(c.dailyItemPreparations)
    .map(([source, items]) => [source, items.map(item => {
      if (!item) return item
      const group = byId.get(item.entryId) ?? byName.get(item.name)
      const current = group?.find(entry => entry.id === item.entryId || entry.name === item.name)
      if (!current || !isPotionItem(current)) return item
      const best = upgraded(group, current, c.level)
      if (!best || best.id === item.entryId && best.name === item.name) return item
      changed = true
      return { ...item, entryId: best.id, name: best.name }
    })]))
  return changed ? { ...c, equipment, augmentations, weapons, armors, dailyItemPreparations } : c
}
