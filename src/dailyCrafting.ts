import { abilityMod, activeFeatsNamed, classSpellcasting, featTakenLevel, ranksAt } from './builder'
import { contentAccessGranted, featRarity, spellAccessGranted } from './featAccess'
import { activeFamiliarAbilities } from './familiarAbilities'
import { formulaKey, gadgetBaseName, isAlchemicalFormula, knownFormulas, preparationFormulas } from './formulas'
import { gradedItemBase } from './gradedItems'
import { untypedEnergyPotion } from './potions'
import type { Character, ContentEntry } from './types'

export type DailyCraftingSource = {
  id: string
  name: string
  kind: 'potion' | 'talisman' | 'catalyst' | 'healing' | 'medical' | 'alchemy' | 'scroll-cache' | 'scroll-esoterica'
  count: number
  quantity: number
  maxLevel: number
  ranks?: number[]
}

export const isCraftedScroll = (source: string) => source === 'scroll-cache' || source === 'scroll-esoterica'
export function dailyPreparationCount(c: Character, source: DailyCraftingSource) {
  const items = c.dailyItemPreparations?.[source.id] ?? []
  return source.ranks ? items.filter(Boolean).length : items.reduce((sum, item) => sum + (item?.remaining ?? 0), 0)
}

export function consumeCraftedItem(c: Character, source: string, index: number) {
  const items = [...(c.dailyItemPreparations?.[source] ?? [])]
  const item = items[index]
  if (!item || item.remaining <= 0) throw new Error('Prepared item is no longer available')
  const remaining = item.remaining - 1
  items[index] = isCraftedScroll(source) ? { ...item, remaining }
    : remaining > 0 ? { ...item, quantity: remaining, remaining } : null
  return { ...c.dailyItemPreparations, [source]: items }
}

const hasTrait = (entry: ContentEntry, trait: string) => entry.traits.some(value => formulaKey(value) === trait)
const featCount = (c: Character, name: string) => activeFeatsNamed(c, name).length

export function archetypeAlchemyLimit(c: Character, entries: ContentEntry[] = []) {
  if (!c.systems.includes('pf2e')) return undefined
  const amounts: number[] = []
  if (featCount(c, 'Advanced Alchemy')) amounts.push(4)
  if (featCount(c, 'Herbalist Dedication')) amounts.push(
    4 + 2 * Math.min(2, featCount(c, 'Advanced Herbalism')) - (c.herbalistWilderness ? 0 : 2))
  if (featCount(c, 'Poisoner Dedication')) amounts.push(4 + 2 * Math.min(2, featCount(c, 'Advanced Poisoncraft')))
  if (!amounts.length) return undefined
  if (featCount(c, 'Advanced Efficient Alchemy'))
    amounts.push((c.level >= 16 ? 10 : 8) + abilityMod(c.abilities.int))
  else if (featCount(c, 'Efficient Alchemy')) amounts.push(6 + abilityMod(c.abilities.int))
  return Math.max(...amounts) + Number(activeFamiliarAbilities(c, entries).includes('Extra Alchemy'))
}

const craftingOptionsCache = new WeakMap<Character, WeakMap<ContentEntry[], Map<string, ContentEntry[]>>>()

export function dailyCraftingSources(c: Character, entries: ContentEntry[]) {
  const sources: DailyCraftingSource[] = []
  const add = (id: string, name: string, kind: DailyCraftingSource['kind'], count: number,
    maxLevel = c.level, quantity = 1, ranks?: number[]) => sources.push({ id, name, kind, count, maxLevel, quantity, ranks })
  if (c.systems.includes('pf2e')) {
    if (featCount(c, 'Cauldron')) {
      const proficiency = Math.max(classSpellcasting(c, entries)?.rank ?? 0, c.spellcasting?.rank ?? 0)
      add('cauldron', 'Cauldron', 'potion', proficiency >= 4 ? 3 : proficiency >= 3 ? 2 : 1,
        c.level, featCount(c, 'Double, Double') ? 2 : 1)
    }
    if (featCount(c, 'Talisman Dabbler Dedication'))
      add('talisman-dabbler', 'Talisman Dabbler', 'talisman',
        2 + 2 * Math.min(2, featCount(c, 'Deeper Dabbler')), Math.floor(c.level / 2))
    if (featCount(c, 'Talisman Esoterica'))
      add('talisman-esoterica', 'Talisman Esoterica', 'talisman',
        2 + 2 * Math.min(2, activeFeatsNamed(c, 'Elaborate Talisman Esoterica').map(featTakenLevel)
          .filter(level => level >= 8).sort((a, b) => a - b).filter((level, index) => !index || level >= 14).length),
        Math.floor(c.level / 2))
    if (featCount(c, 'Practical Magic')) add('practical-magic', 'Practical Magic', 'catalyst', 2, Math.floor(c.level / 2))
    if (featCount(c, 'Herbal Forager')) add('herbal-forager', 'Herbal Forager', 'healing', 1)
    const alchemy = archetypeAlchemyLimit(c, entries)
    if (c.className !== 'Alchemist' && alchemy !== undefined) add('archetype-alchemy', 'Advanced Alchemy', 'alchemy', alchemy)
    for (const [id, name, expert, master] of [
      ['scroll-cache', 'Basic Scroll Cache', 'Expert Scroll Cache', 'Master Scroll Cache'],
      ['scroll-esoterica', 'Scroll Esoterica', 'Elaborate Scroll Esoterica', 'Grand Scroll Esoterica'],
    ] as const) {
      if (!featCount(c, name)) continue
      const ranks = [1, ...(c.level >= 8 ? [2] : []),
        ...(featCount(c, expert) ? [3, ...(c.level >= 14 ? [4] : []), ...(c.level >= 16 ? [5] : [])] : []),
        ...(featCount(c, master) ? [6, ...(c.level >= 20 ? [7] : [])] : [])]
      add(id, name, id, ranks.length, c.level, 1, ranks)
    }
  }
  if (c.systems.includes('sf2e') && featCount(c, 'Pharmacologist Dedication'))
    add('pharmacologist', 'Pharmacologist', 'medical', 4 + 2 * Math.min(2, featCount(c, 'Advanced Pharmacologist')))
  return sources
}

export function dailyCraftingOptions(c: Character, entries: ContentEntry[], source: DailyCraftingSource, rank?: number) {
  let catalogs = craftingOptionsCache.get(c)
  if (!catalogs) craftingOptionsCache.set(c, catalogs = new WeakMap())
  let cache = catalogs.get(entries)
  if (!cache) catalogs.set(entries, cache = new Map())
  const cacheKey = `${source.id}:${source.maxLevel}:${rank ?? ''}`
  const previous = cache.get(cacheKey)
  if (previous) return previous
  const baseKey = (name: string) => formulaKey(gradedItemBase({ name, traits: source.kind === 'talisman' ? ['Talisman'] : [] }))
  const known = new Set(preparationFormulas(knownFormulas(c, entries)).map(formula => baseKey(gadgetBaseName(formula.name))))
  const skills = source.kind === 'scroll-cache' ? ranksAt(c, entries) : {}
  const traditionSkills: Record<string, string> = { arcane: 'Arcana', divine: 'Religion', occult: 'Occultism', primal: 'Nature' }
  const dabbler = !!featCount(c, 'Talisman Dabbler Dedication')
  const esoterica = !!featCount(c, 'Talisman Esoterica')
  const catalysts = !!featCount(c, 'Practical Magic')
  const selectedScrollNames = new Set(source.ranks ? Object.entries(c.dailyItemPreparations ?? {})
    .filter(([id]) => isCraftedScroll(id))
    .flatMap(([id, items]) => items.flatMap((item, index) =>
      item && !(id === source.id && source.ranks?.[index] === rank) ? [formulaKey(item.name)] : [])) : [])
  const result = entries.filter(entry => {
    if (entry.deleted || !entry.systems.some(system => c.systems.includes(system))) return false
    if (source.ranks) {
      if (entry.kind !== 'spell' || !rank || entry.level < 1 || entry.level > rank || selectedScrollNames.has(formulaKey(entry.name))
        || entry.traits.some(trait => /^(cantrip|focus)$/i.test(trait)) || !spellAccessGranted(c, entry)) return false
      return source.kind !== 'scroll-cache' || String(entry.data.tradition ?? '').split(/,\s*/)
        .some(tradition => (skills[traditionSkills[tradition.toLowerCase()]] ?? 0) >= 1)
    }
    if (!['item', 'weapon'].includes(entry.kind) || entry.level > source.maxLevel
      || gadgetBaseName(entry.name) === 'Energy Mutagen' || untypedEnergyPotion(entry.name)
      || !contentAccessGranted(c, entry) && !c.gearAccessOverrides?.includes(entry.id)) return false
    const talisman = hasTrait(entry, 'talisman')
    const catalyst = hasTrait(entry, 'catalyst') || /spell catalysts?/i.test(String(entry.data.item_subcategory ?? ''))
    const automaticallyKnown = !featRarity(entry) && (talisman && (dabbler || esoterica
      && /GM Core/i.test(String(entry.data.sourceBook ?? ''))) || catalyst && catalysts)
    if (!known.has(baseKey(entry.name)) && !automaticallyKnown) return false
    if (source.kind === 'potion') return hasTrait(entry, 'potion') || hasTrait(entry, 'oil')
    if (source.kind === 'talisman') return talisman
    if (source.kind === 'catalyst') return catalyst
    if (source.kind === 'medical') return hasTrait(entry, 'consumable') && /medical/i.test(String(entry.data.item_category ?? ''))
    if (!isAlchemicalFormula(entry) || !hasTrait(entry, 'consumable')) return false
    if (source.kind === 'healing') return hasTrait(entry, 'healing')
    return !!featCount(c, 'Advanced Alchemy')
      || !!featCount(c, 'Herbalist Dedication') && hasTrait(entry, 'healing')
      || !!featCount(c, 'Poisoner Dedication') && hasTrait(entry, 'poison')
  })
  const graded = new Set(result.filter(entry => entry.name !== gradedItemBase(entry)).map(entry => baseKey(entry.name)))
  const distinct = new Map(result.filter(entry => entry.name !== gradedItemBase(entry) || !graded.has(baseKey(entry.name)))
    .sort((a, b) => a.level - b.level)
    .map(entry => [source.kind === 'talisman' ? baseKey(entry.name) : `${formulaKey(entry.name)}:${entry.level}`, entry]))
  const options = [...distinct.values()]
    .sort((a, b) => a.name.localeCompare(b.name) || a.level - b.level || a.id.localeCompare(b.id))
  cache.set(cacheKey, options)
  return options
}

export function withUpgradedCraftedTalismans(c: Character, entries: ContentEntry[]) {
  const sources = dailyCraftingSources(c, entries).filter(source => source.kind === 'talisman')
  if (!sources.length || !c.dailyItemPreparations) return c
  let changed = false
  const preparations = { ...c.dailyItemPreparations }
  for (const source of sources) {
    const current = preparations[source.id]
    if (!current?.some(item => !!item)) continue
    const options = dailyCraftingOptions(c, entries, source)
    preparations[source.id] = current.map(item => {
      if (!item) return item
      const base = gradedItemBase({ name: item.name, traits: ['Talisman'] })
      const best = options.find(entry => gradedItemBase(entry) === base)
      const existing = entries.find(entry => entry.id === item.entryId)
      if (!best || existing && best.level < existing.level || best.id === item.entryId) return item
      changed = true
      return { ...item, entryId: best.id, name: best.name }
    })
  }
  return changed ? { ...c, dailyItemPreparations: preparations } : c
}

export function remainingCraftedItems(c: Character, scrolls = false) {
  return Object.entries(c.dailyItemPreparations ?? {}).filter(([source]) => isCraftedScroll(source) === scrolls)
    .flatMap(([source, items]) => items.flatMap((item, index) => item && item.remaining > 0 ? [{ source, index, item }] : []))
}

export function craftedItemCount(c: Character, scrolls = false) {
  return remainingCraftedItems(c, scrolls).reduce((sum, { item }) => sum + item.remaining, 0)
}

const CRAFTED_GROUPS: Record<DailyCraftingSource['kind'], string> = {
  potion: 'Potions', talisman: 'Talismans', catalyst: 'Spell Catalysts',
  healing: 'Herbal Items', medical: 'Medical Items', alchemy: 'Alchemical Items',
  'scroll-cache': 'Scrolls', 'scroll-esoterica': 'Scrolls',
}

export function craftedItemGroup(source: DailyCraftingSource | undefined, entry?: ContentEntry) {
  if (entry?.traits.some(trait => trait.toLowerCase() === 'oil')) return 'Oils'
  if (entry?.traits.some(trait => trait.toLowerCase() === 'potion')) return 'Potions'
  if (entry?.traits.some(trait => trait.toLowerCase() === 'elixir')
    && !entry.traits.some(trait => trait.toLowerCase() === 'mutagen')) return 'Elixirs'
  return source ? CRAFTED_GROUPS[source.kind] : 'Crafted Items'
}

function craftedGroupCount(c: Character, entries: ContentEntry[], group: string) {
  const items = remainingCraftedItems(c)
  if (!items.length) return 0
  const sources = dailyCraftingSources(c, entries)
  return items.reduce((sum, { source, item }) => sum + (craftedItemGroup(sources.find(candidate => candidate.id === source),
    entries.find(entry => entry.id === item.entryId && !entry.deleted)) === group ? item.remaining : 0), 0)
}
export const craftedPotionCount = (c: Character, entries: ContentEntry[]) => craftedGroupCount(c, entries, 'Potions')
export const craftedElixirCount = (c: Character, entries: ContentEntry[]) => craftedGroupCount(c, entries, 'Elixirs')
