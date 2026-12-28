import type { Character, ContentEntry } from './types'
import { getSettings } from './settings'
import { memoForCharacter } from './characterMemo'

const WARDEN_TIERS: Record<string, string> = {
  'Initiate Warden': 'Initiate',
  'Advanced Warden': 'Advanced',
  'Masterful Warden': 'Master',
  'Peerless Warden': 'Peerless',
}
export const DRAGON_SPIT_ENERGY_BY_CANTRIP = {
  'Caustic Blast': 'acid',
  'Electric Arc': 'electricity',
  Ignition: 'fire',
  Frostbite: 'cold',
} as const
type NamedFeat = Pick<Character['feats'][number], 'name'> & Partial<Character['feats'][number]>
export const featTakenLevel = (feat: Character['feats'][number]) => {
  if (feat.takenLevel !== undefined && feat.takenLevel !== null) return feat.takenLevel
  const slot = feat.slot
  if (!slot) return feat.level
  const start = slot.indexOf(':')
  if (start < 0) return feat.level
  const end = slot.indexOf(':', start + 1)
  return Number(slot.slice(start + 1, end < 0 ? undefined : end)) || feat.level
}

export const hasCyborgHeritage = (c: Character) => c.level >= 1 && c.systems.includes('sf2e')
  && (c.heritage === 'Cyborg' || getSettings().cyborgTestSubject && c.ancestry === 'Ysoki'
    && c.heritage === 'Test-Subject Ysoki' && c.testSubjectAdaptation === 'Cybernetic Augmentation')

export const isStanceFeat = (entry: ContentEntry) =>
  entry.kind === 'feat' && (entry.traits.some(trait => trait.toLowerCase() === 'stance')
    || entry.name === 'All-Grabber Stance' && entry.systems.includes('sf2e'))

export function featDisplayName(entry: ContentEntry | undefined, name = entry?.name ?? '') {
  const augmentedBody = /^Augmented Body \((Tactical|Advanced|Superior|Elite|Ultimate|Paragon)\)(?=$| \()/.exec(name)
  if (augmentedBody) return `${augmentedBody[1]} Augmented Body${name.slice(augmentedBody[0].length)}`
  if (getSettings().staffAcrobatSpear) {
    if (/^Staff Acrobat\b/.test(name)) return name.replace(/^Staff Acrobat\b/, 'Spear Acrobat')
    if (name === 'Bullying Staff') return 'Bullying Spear'
    if (name === 'Staff Sweep') return 'Spear Sweep'
  }
  if (name === 'Versatile Gunslinger') return 'Versatile Way'
  if (name === 'Versatile Operative') return 'Versatile Specialization'
  if (name === 'Anchoring Arrow') return 'Anchoring Strike'
  if (name === 'Felling Shot') return 'Felling Strike'
  if (name === 'Startling Appearance (Fleshwarp)') return 'Startling Appearance'
  if (name === 'Quick Stow (Swordmaster)') return 'Quick Stow'
  if (name === 'Litany Against Wrath') return 'Litany against Wrath'
  if (name === 'Nimble Hooves' || name.startsWith('Nimble Hooves (')) return `Nimble Feet${name.slice('Nimble Hooves'.length)}`
  if (!entry || !isStanceFeat(entry)) return name
  const qualifier = / \(([^)]+)\)$/.exec(entry.name)
  const base = qualifier && entry.traits.some(trait => trait.toLowerCase() === qualifier[1].toLowerCase())
    ? entry.name.slice(0, qualifier.index) : entry.name
  const title = /\bStance$/i.test(base) ? base : `${base} Stance`
  return name === entry.name || name.startsWith(`${entry.name} (`) ? title + name.slice(entry.name.length) : name
}

export const INITIATE_TRAINING = {
  'Greenwatch Initiate': { skill: 'Survival', feats: ['Experienced Tracker', 'Survey Wildlife'] },
  'Greywatch Initiate': { skill: 'Deception', feats: ['Face in the Crowd', 'Lengthy Diversion'] },
  'Blackwatch Initiate': { skill: 'Occultism', feats: ['Oddity Identification', 'Reveal True Name'] },
  'Palewatch Initiate': { skill: 'Religion', feats: ["Pilgrim's Token", 'Student of the Canon'] },
  'Magewatch Initiate': { skill: 'Arcana', feats: ['Arcane Sense', 'Quick Identification'] },
} as const

const ANCESTRAL_UNARMED_FEATS: Record<string, string[]> = {
  orc: ['Tusks', 'Tusks (Orc)', 'Iron Fists', 'Iron Fist'],
  barathu: ['Tentacle Whip'],
  pahtra: ['Predatory'],
  vesk: ['Brutal Anatomy'],
  goblin: ['Fang Sharpener'],
}

export function ancestralUnarmedFeatNames(ancestries: string[]) {
  return [...new Set(ancestries.flatMap(ancestry => {
    const name = ancestry.trim().toLowerCase()
    return ANCESTRAL_UNARMED_FEATS[['dromaar', 'half-orc'].includes(name) ? 'orc' : name] ?? []
  }))]
}

export function alloyedAttackChoice(c: Character) {
  const choice = c.feats.find(feat => feat.name === 'Alloyed Attacks' && featTakenLevel(feat) <= c.level)?.choice
  return choice === 'Cold Iron' || choice === 'Silver' || choice === 'Adamantine' && c.level >= 13 ? choice : undefined
}

function adoptedAncestry(c: Character, pattern: RegExp) {
  return ![c.ancestry, c.heritage].some(name => pattern.test(name?.trim() ?? ''))
    && ancestryFeatTraits(c).some(name => pattern.test(name))
}

export function adoptedAncestryText(c: Character, text: string) {
  if (/\bDwarven (Doughtiness|Reinforcement|Honor|Gravity Hammer|Zero-G Familiarity)\b/.test(text)
    && adoptedAncestry(c, /^dwarf$/i)) text = text.replace(/\bDwarven (Doughtiness|Reinforcement|Honor|Gravity Hammer|Zero-G Familiarity)\b/g, '$1')
  if (!/\bOrc (Ferocity|Superstition|Warmask)\b/.test(text) && !/\btusks?\b/i.test(text)) return text
  if (!adoptedAncestry(c, /^orc$/i) || [c.ancestry, c.heritage].some(name => /^(orc|dromaar|half-orc)$/i.test(name?.trim() ?? ''))) return text
  return text.replace(/\bOrc (Ferocity|Superstition|Warmask)\b/g, '$1').replace(/\btusks?\b/gi, word => {
    const replacement = word.toLowerCase() === 'tusk' ? 'tooth' : 'teeth'
    return word === word.toUpperCase() ? replacement.toUpperCase()
      : word[0] === word[0].toUpperCase() ? replacement[0].toUpperCase() + replacement.slice(1) : replacement
  })
}

const NO_ENTRIES: ContentEntry[] = []
export function ancestryFeatTraits(c: Character) {
  return [...memoForCharacter(c, NO_ENTRIES, 'ancestryFeatTraits', 'traits', () => computeAncestryFeatTraits(c))]
}

function computeAncestryFeatTraits(c: Character) {
  const active = c.feats.filter(feat => featTakenLevel(feat) <= c.level)
  const cyborg = c.heritage !== 'Cyborg' && hasCyborgHeritage(c)
  return [c.ancestry, c.heritage, ...(c.heritage?.trim().toLowerCase() === 'dromaar' ? ['Orc'] : []),
    ...(c.systems.includes('pf2e') && ['aiuvarin', 'half-elf'].includes(c.heritage?.trim().toLowerCase() ?? '') ? ['Elf'] : []),
    ...(cyborg ? ['Cyborg'] : []), ...active.filter(feat => feat.name === 'Adopted Ancestry').map(feat => feat.choice),
    ...(c.systems.includes('pf2e') && active.some(feat => feat.name === 'Orc Kinship') ? ['Orc'] : []),
    ...(c.systems.includes('sf2e') && active.some(feat => feat.name === 'Adopted Overlords') ? ['Vesk'] : [])]
    .filter((name): name is string => !!name).map(name => name.trim().toLowerCase())
}

const selectedFeatCache = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
export function selectedFeatEntry(c: Character, entries: ContentEntry[], name: string, sourceId?: string) {
  let names = selectedFeatCache.get(entries)
  if (!names) {
    names = new Map()
    for (const entry of entries) if (entry.kind === 'feat' && !entry.deleted) {
      const variants = names.get(entry.name) ?? []
      variants.push(entry)
      names.set(entry.name, variants)
    }
    selectedFeatCache.set(entries, names)
  }
  const lookup = name === 'Warrior of Legend Dedication' && !names.has(name) ? 'Warrior Of Legend Dedication' : name
  const sources = (names.get(lookup) ?? []).filter(entry => entry.systems.some(system => c.systems.includes(system)))
  if (!sources.length) return undefined
  const id = sourceId ?? c.feats.find(feat => feat.name === name && featTakenLevel(feat) <= c.level)?.sourceId
  if (id) return sources.find(entry => entry.id === id)
  if (sources.length === 1) return sources[0]
  // Older saves retain content IDs without a per-feat source ID.
  const saved = sources.filter(entry => c.entryIds.includes(entry.id))
  if (saved.length === 1) return saved[0]
  for (const ancestry of ancestryFeatTraits(c)) {
    const source = sources.find(entry => entry.traits.some(trait => trait.toLowerCase() === ancestry))
    if (source) return source
  }
  return c.systems.map(system => sources.find(entry => entry.systems.includes(system))).find(Boolean)
}

export const isHorseCompanion = (type: string) => ['horse', 'nidalese pony'].includes(type.trim().toLowerCase())
export const isCompanionAdvancement = (name: string) => /^Incredible (?:(?:Animal |Beastmaster )?Companion|Mount)(?: \(|$)/.test(name) || ['Imposing Destrier', 'Battle-Hardened Companion', 'Splendid Companion'].includes(name)
export const isCompanionSpecialization = (name: string) => /^Specialized (?:(?:Animal |Beastmaster )?Companion|Mount)(?: \(|$)/.test(name) || ['Auspicious Mount', 'Peerless Mascot Companion'].includes(name)
export const isRepeatableCompanionSpecialization = (name: string) =>
  isCompanionSpecialization(name) && !['Auspicious Mount', 'Peerless Mascot Companion'].includes(name)
export const companionProgressionStage = (name: string) =>
  /^(?:Mature (?:Animal|Beastmaster) Companion|Impressive Mount)(?: \(|$)/.test(name)
    || ['Loyal Warhorse', 'Battle-Tested Companion', 'Mature Trained Companion'].includes(name) ? 'mature'
    : isCompanionAdvancement(name) ? 'advanced' : isCompanionSpecialization(name) ? 'specialized' : undefined

export function compareFeatSelections(a: Pick<Character['feats'][number], 'name' | 'choice'>, b: Pick<Character['feats'][number], 'name' | 'choice'>) {
  return a.name.localeCompare(b.name)
    || Number(!a.choice) - Number(!b.choice)
    || (a.choice ?? '').localeCompare(b.choice ?? '')
}

export function spellWardenLabel(tier: unknown) {
  return typeof tier === 'string' && ['Initiate', 'Advanced', 'Master', 'Peerless'].includes(tier)
    ? `${tier} Warden`
    : undefined
}

export function wardenSpellOptions(feat: NamedFeat, entries: ContentEntry[], beastmaster = false) {
  const tier = WARDEN_TIERS[feat.name]
  if (!tier) return []
  const spells = wardenSpellsAtTier(tier, entries)
  return beastmaster && getSettings().disableBeastmasterWardenSpells
    ? spells.filter(spell => spell.name === 'Heal Companion' || spell.name === 'Magic Hide') : spells
}

// House addition: Snare Hopping is offered alongside the Initiate Warden spells
const EXTRA_WARDEN_SPELLS: Record<string, string[]> = { Initiate: ['Snare Hopping'] }

export const wardenTierOf = (entry: ContentEntry) =>
  entry.data.warden_spell_tier ?? Object.entries(EXTRA_WARDEN_SPELLS).find(([, names]) => names.includes(entry.name))?.[0]

const wardenSpellCache = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
function wardenSpellsAtTier(tier: string, entries: ContentEntry[]) {
  let tiers = wardenSpellCache.get(entries)
  if (!tiers) {
    tiers = new Map()
    wardenSpellCache.set(entries, tiers)
  }
  let spells = tiers.get(tier)
  if (!spells) {
    spells = entries.filter((entry) => entry.kind === 'spell' && entry.systems.includes('pf2e') && wardenTierOf(entry) === tier)
      .sort((a, b) => a.name.localeCompare(b.name))
    tiers.set(tier, spells)
  }
  return spells
}

export function hasWardenChoice(feat: NamedFeat) {
  return Object.hasOwn(WARDEN_TIERS, feat.name)
}

export function canSelectWardenFeat(name: string, c: Character, entries: ContentEntry[], slotKey?: string, beastmaster = false) {
  const tier = WARDEN_TIERS[name]
  if (!tier || !c.systems.includes('pf2e')) return true
  const restricted = beastmaster && getSettings().disableBeastmasterWardenSpells
  const options = new Set(wardenSpellOptions({ name }, entries, beastmaster).map((spell) => spell.name))
  const choices = new Set<string>()
  let unassigned = 0
  for (const feat of c.feats) {
    if (feat.name !== name || feat.slot === slotKey) continue
    if (feat.choice) choices.add(feat.choice)
    else if (!restricted || feat.slot?.startsWith('archetype:') || /^(?:Archetype|Dedication) Feat$/i.test(feat.type)) unassigned++
  }
  return [...options].filter((option) => !choices.has(option)).length > unassigned
}

export function grantedWardenSpells(c: Character, entries: ContentEntry[]) {
  const found = new Map<string, ContentEntry>()
  for (const feat of c.feats) {
    if (!feat.choice || !hasWardenChoice(feat) || featTakenLevel(feat) > c.level) continue
    const spell = wardenSpellOptions(feat, entries).find((entry) => entry.name === feat.choice)
    if (spell) found.set(spell.name, spell)
  }
  return [...found.values()]
}
