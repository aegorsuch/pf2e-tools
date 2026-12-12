import { featTakenLevel, hasCyborgHeritage } from './featChoices'
import type { Character, ContentEntry } from './types'

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// PF2e's index omits parent ancestry. Exceptional names are verified against AoN ancestry heritage listings.
const HERITAGE_PARENTS = new Map(Object.entries({
  Human: ['Half-Elf', 'Half-Orc'],
  Conrasu: ['Rite of Light', 'Rite of Passage', 'Rite of Reinforcement', 'Rite of Invocation', 'Rite of Knowing'],
  Ghoran: ['Ancient Ash', 'Enchanting Lily', 'Strong Oak', 'Thorned Rose'],
  Kashrishi: ['Athamasi', 'Lethoci', 'Nascent', 'Trogloshi', 'Xyloshi'],
  'Awakened Animal': ['Climbing Animal', 'Flying Animal', 'Running Animal', 'Swimming Animal'],
  Ratfolk: ['Deep Rat', 'Desert Rat', 'Longsnout Rat', 'Sewer Rat', 'Shadow Rat', 'Snow Rat', 'Tunnel Rat'],
  Wayang: ['Shadow of the Courtier', 'Shadow of the Hermit', 'Shadow of the Sailor', 'Shadow of the Smith', 'Shadow of the Wanderer'],
  Yaksha: ['Deny the Firstborn Pursuit', "Deny Lady Nanbyo's Charity", "Deny the Traitor's Rebirth",
    'Respite of Cloudless Paths', 'Respite of Loam and Leaf', 'Respite of a Thousand Roofs'],
  Yaoguai: ['Born of Animal', 'Born of Celestial', 'Born of Elements', 'Born of Item', 'Born of Vegetation'],
  Dragonet: ['Homing Drake', 'House Drake'],
  Sprite: ['Dijiang'],
}).flatMap(([ancestry, names]) => names.map(name => [slug(name), slug(ancestry)] as const)))

const VERSATILE_HERITAGES = new Set([
  'Aasimar', 'Aphorite', 'Ganzi', 'Tiefling', 'Ifrit', 'Oread', 'Suli', 'Sylph', 'Undine', 'Ardande', 'Talos',
  'Changeling', 'Nephilim', 'Aiuvarin', 'Dromaar', 'Dhampir', 'Dragonblood', 'Duskwalker', 'Hungerseed',
  'Reflection', 'Fadrim', 'Beastkin', 'Cyborg', 'Borai', 'Corpsefolk', 'Gap-touched', 'Prismeni', 'Xenometric Android',
].map(slug))

const BAKUWA_PLATES_PICKER_NOTE = 'Bony Plates automatically match your highest armor proficiency among Unarmored, Light, Medium, and Heavy; ties use the heavier category. Unarmored and light plates gain Shadow, while medium and heavy plates gain Fortification.'

export const isVersatileHeritage = (entry: ContentEntry) => VERSATILE_HERITAGES.has(slug(entry.name))
  || entry.data.versatile === true || entry.traits.some(trait => slug(trait) === 'versatile')

const heritageCache = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
// Cached per catalog array; callers treat the result as read-only
export function heritagesFor(entries: ContentEntry[], ancestry?: string) {
  let byAncestry = heritageCache.get(entries)
  if (!byAncestry) heritageCache.set(entries, byAncestry = new Map())
  const key = ancestry ?? ''
  let result = byAncestry.get(key)
  if (!result) byAncestry.set(key, result = computeHeritagesFor(entries, ancestry))
  return result
}

function computeHeritagesFor(entries: ContentEntry[], ancestry?: string) {
  const all = entries.filter((e) => e.kind === 'heritage' && !e.deleted)
  const withPickerText = (heritage: ContentEntry) => heritage.name === 'Bakuwa Lizardfolk'
    ? { ...heritage, description: [heritage.description.trim(), BAKUWA_PLATES_PICKER_NOTE].filter(Boolean).join('\n\n') }
    : heritage
  if (!ancestry) return all.map(withPickerText)
  const target = slug(ancestry)
  const names = new Set([target, ...entries.filter((e) => e.kind === 'ancestry' && !e.deleted).map((e) => slug(e.name))])
  return all.filter((e) => {
    if (isVersatileHeritage(e)) return true
    const linked = e.data.ancestry ? slug(String(e.data.ancestry)) : ''
    if (linked) return linked === target
    const name = slug(e.name)
    const tagged = e.traits.map(slug).filter((t) => names.has(t))
    if (tagged.length) return tagged.includes(target)
    const parent = HERITAGE_PARENTS.get(name)
    if (parent) return parent === target
    const named = [...names].filter(ancestry => name.endsWith(`-${ancestry}`))
    if (named.length) return named.includes(target)
    return e.source === 'homebrew'
  }).map(withPickerText)
}

export function elfAtavismOptions(c: Character, entries: ContentEntry[]) {
  return heritagesFor(entries, 'Elf')
    .filter(entry => !isVersatileHeritage(entry) && entry.systems.some(system => c.systems.includes(system)))
}

export function chosenOfLamashtuHeritages(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e')) return []
  return heritagesFor(entries, 'Goblin').filter(entry => !isVersatileHeritage(entry)
    && entry.systems.includes('pf2e') && entry.name !== c.heritage)
}

const WANDERING_HEART_HERITAGES = new Set(['Aquatic Elf', 'Arctic Elf', 'Cavern Elf', 'Desert Elf', 'Woodland Elf'])

export function wanderingHeartHeritages(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e') || c.ancestry !== 'Elf') return []
  return elfAtavismOptions(c, entries)
    .filter(entry => entry.systems.includes('pf2e') && WANDERING_HEART_HERITAGES.has(entry.name))
}

const namedEntryCache = new WeakMap<ContentEntry[], { heritage: Map<string, ContentEntry[]>; ancestry: Map<string, ContentEntry[]> }>()
function namedEntries(entries: ContentEntry[]) {
  let index = namedEntryCache.get(entries)
  if (!index) {
    index = { heritage: new Map(), ancestry: new Map() }
    for (const entry of entries) {
      if (entry.deleted || (entry.kind !== 'heritage' && entry.kind !== 'ancestry')) continue
      const map = index[entry.kind]
      const list = map.get(entry.name)
      if (list) list.push(entry)
      else map.set(entry.name, [entry])
    }
    namedEntryCache.set(entries, index)
  }
  return index
}

export function characterHeritages(c: Character, entries: ContentEntry[]) {
  const savedPrimary = c.heritage === undefined ? undefined : namedEntries(entries).heritage.get(c.heritage)
    ?.find(entry => entry.systems.some(system => c.systems.includes(system)))
  const wanderingHeart = c.ancestry === 'Elf'
    ? c.feats.find(feat => feat.name === 'Wandering Heart' && featTakenLevel(feat) <= c.level) : undefined
  const changedHeritage = wanderingHeart?.choice
    ? wanderingHeartHeritages(c, entries).find(entry => entry.name === wanderingHeart.choice) : undefined
  const primary = changedHeritage ?? savedPrimary
  const atavism = c.feats.some(feat => ['Elf Atavism', 'Elven Atavism'].includes(feat.name))
  const choices = new Set(atavism ? c.feats.filter(feat => ['Elf Atavism', 'Elven Atavism'].includes(feat.name)
    && featTakenLevel(feat) <= c.level).map(feat => feat.choice) : [])
  const cyborg = primary?.name !== 'Cyborg' && hasCyborgHeritage(c)
    ? namedEntries(entries).heritage.get('Cyborg')?.find(entry => entry.systems.includes('sf2e')) : undefined
  const chosen = c.feats.find(feat => feat.name === 'Chosen of Lamashtu' && featTakenLevel(feat) <= c.level)?.choice
  return [...(primary ? [primary] : []),
    ...(cyborg ? [cyborg] : []),
    ...(chosen ? chosenOfLamashtuHeritages(c, entries).filter(entry => entry.name === chosen) : []),
    ...(choices.size ? elfAtavismOptions(c, entries).filter(entry => choices.has(entry.name) && entry.name !== primary?.name) : [])]
}

export const hulkingCorpsefolkActive = (c: Character) => c.systems.includes('sf2e')
  && c.feats.some(feat => feat.name === 'Hulking Corpsefolk' && featTakenLevel(feat) <= c.level)

export function characterSize(c: Character, entries: ContentEntry[]) {
  if (c.systems.includes('pf2e')
    && c.feats.some(feat => feat.name === "Jotun's Heart" && featTakenLevel(feat) <= c.level)) return 'Huge'
  if (hulkingCorpsefolkActive(c)) return 'Large'
  const heritageSize = characterHeritages(c, entries).find(entry => typeof entry.data.size === 'string')?.data.size
  const ancestrySize = c.ancestry === undefined ? undefined : namedEntries(entries).ancestry.get(c.ancestry)
    ?.find(entry => entry.systems.some(system => c.systems.includes(system)))?.data.size
  const scionTransformation = c.systems.includes('pf2e')
    && c.feats.some(feat => feat.name === 'Scion Transformation' && featTakenLevel(feat) <= c.level)
  return scionTransformation ? 'Large' : String(heritageSize ?? ancestrySize ?? 'Medium')
}
