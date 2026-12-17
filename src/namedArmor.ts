import type { Character, ContentEntry, OwnedArmor } from './types'
import { automaticArmigerRunes, automaticArmorFundamentals } from './grantedArmor'
import { isAdditionalArmor, isOmittedAdditionalArmorGrade, prepareAdditionalArmor } from './additionalArmor'

const ANCESTRAL_LEATHER = 'Ancestral Embrace Leather Armor'
export const HEAVY_HIDE_ARMOR: ContentEntry = {
  id: 'homebrew:heavy-hide-armor', name: 'Heavy Hide Armor', kind: 'armor', systems: ['pf2e'], source: 'homebrew',
  level: 1, traits: [], description: 'Homebrew heavy armor made from layered hides.', effects: [], updatedAt: 0,
  data: { armor_category: 'Heavy', armor_group: 'Leather', ac: 5, dex_cap: 1, strength: 3,
    check_penalty: -3, speed_penalty: -10, bulk: 3, price: 1300 },
}
export const isAncestralEmbrace = (name?: string) =>
  name === 'Ancestral Embrace' || name === ANCESTRAL_LEATHER
const SCALING_HIDE_ARMORS: Record<string, string> = {
  'Aurochs Hide Armor': 'Aurochs Hide Armor',
  'Frost Furs': 'Frost Furs Hide Armor',
  'Ghoul Hide': 'Ghoul Hide Armor',
  'Onslaught Hide': 'Onslaught Hide Armor',
  'Troll Hide': 'Troll Hide Armor',
  'Trollhound Vest': 'Trollhound Hide Armor',
  'Wolfjaw Armor': 'Wolfjaw Hide Armor',
  'Zeto Geki Hide Armor': 'Zeto Geki Hide Armor',
}
const SCALING_HIDE_BUILT_IN_RUNES: Record<string, string[]> = {
  'Frost Furs Hide Armor': ['Cold Resistant'],
  'Zeto Geki Hide Armor': ['Fire Resistant'],
}
const scalingHideArmorNames = new Set([...Object.keys(SCALING_HIDE_ARMORS), ...Object.values(SCALING_HIDE_ARMORS)])
export const isScalingHideArmor = (name?: string) => !!name && scalingHideArmorNames.has(name)
export const scalingHideArmorName = (name: string) => SCALING_HIDE_ARMORS[name] ?? name
const SCALING_GRISANTIAN_ARMORS = new Set([
  ANCESTRAL_LEATHER, 'Ankhrav Carapace', 'Arachnid Harness', "Assassin's Skin", 'Buoyant Buckle',
  'Crafting Leathers', 'Crushing Coils', 'Deep Pockets', "Dragonaut's Wingsuit", 'Eagle Wing',
  'Electric Eelskin', 'Lifting Leather', "Lion's Pelt", "Lion's Pelt (Chain Shirt)", 'Ooze Skin',
  'Scarab Cuirass', 'Shadow Shroud',
])
const SCALING_GRISANTIAN_BASE_VARIANTS: Record<string, string[]> = {
  "Lion's Pelt": ['Leather Armor', 'Chain Shirt'],
}
const SCALING_GRISANTIAN_BUILT_IN_RUNES: Record<string, string[]> = {
  'Electric Eelskin': ['Slick (Greater)'],
  "Lion's Pelt": ['Raiment'],
  "Lion's Pelt (Chain Shirt)": ['Raiment'],
  'Scarab Cuirass': ['Deathless'],
  'Shadow Shroud': ['Shadow'],
}
export const isScalingGrisantianArmor = (name?: string) => !!name && SCALING_GRISANTIAN_ARMORS.has(name)
const SCALING_PLATE_VARIANTS: Record<string, string[]> = {
  'Rebounding Breastplate': ['Rebounding Breastplate', 'Rebounding Full Plate', 'Rebounding Bastion Plate'],
  'Breastplate of the Mountain': ['Breastplate of the Mountain', 'Full Plate of the Mountain'],
  'Incendiary Plate': ['Incendiary Breastplate', 'Incendiary Full Plate'],
}
export const isSpecialBreastplate = (name?: string) =>
  name === 'Numerian Steel Breastplate' || name === 'Pristmastic Breastplate'
const PLATE_VARIANTS: Record<string, string[]> = {
  ...SCALING_PLATE_VARIANTS,
  'Highhelm Stronghold Plate': ['Highhelm Stronghold Breastplate', 'Highhelm Stronghold Full Plate', 'Highhelm Stronghold Bastion Plate'],
  'Bastion of the Inheritor': ['Breastplate of the Inheritor', 'Full Plate of the Inheritor', 'Bastion Plate of the Inheritor'],
  'Immortal Bastion': ['Immortal Breastplate', 'Immortal Full Plate', 'Immortal Bastion Plate'],
}
export const REMOVED_FULL_PLATE_NAMES = new Set([
  'Full Plate of the Inheritor', 'Highhelm Stronghold Full Plate', 'Immortal Full Plate',
])
const plateVariantNames = Object.values(PLATE_VARIANTS).flat()
const scalingPlateVariantNames = Object.values(SCALING_PLATE_VARIANTS).flat()
const isScalingPlateVariant = (name?: string) => !!name && plateVariantNames.includes(name)
const isScalingPlateFamilyVariant = (name?: string) => !!name && scalingPlateVariantNames.includes(name)
export const isMountainArmor = (name?: string) => !!name && PLATE_VARIANTS['Breastplate of the Mountain'].includes(name)
export const isIncendiaryArmor = (name?: string) => !!name && PLATE_VARIANTS['Incendiary Plate'].includes(name)
export const mountainPoisonImmunities = (c: Character) =>
  (c.armors ?? []).filter(armor => isMountainArmor(armor.name) && armor.mountainPoisonImmunityActive)
const SCALING_CLOTHING: Record<string, string> = { 'Cloister Robe': "Cloister Explorer's Clothing", 'Accoutrements of Bone': 'Accoutrements of Bone' }
const ARMORS = new Set(['Ancestral Embrace', ...scalingHideArmorNames, ...SCALING_GRISANTIAN_ARMORS, "Slithermaw's Bane (Artifact)",
  'Highhelm Stronghold Plate', 'Bastion of the Inheritor', 'Immortal Bastion', 'Library Robes', ...Object.keys(SCALING_CLOTHING), 'Numerian Steel Breastplate', 'Prismatic Plate', ...Object.keys(PLATE_VARIANTS)])
const BASTION_NAMES: Record<string, string> = {
  'Highhelm Stronghold Plate': 'Highhelm Stronghold Bastion Plate',
  'Bastion of the Inheritor': 'Bastion Plate of the Inheritor',
  'Immortal Bastion': 'Immortal Bastion Plate',
}
export const isBastionNamedArmor = (name?: string) =>
  !!name && (Object.hasOwn(BASTION_NAMES, name) || Object.values(BASTION_NAMES).includes(name)
    || ['Highhelm Stronghold Breastplate', 'Highhelm Stronghold Full Plate',
      'Breastplate of the Inheritor', 'Full Plate of the Inheritor',
      'Immortal Breastplate', 'Immortal Full Plate'].includes(name)
    || name === 'Rebounding Bastion Plate')
export const INHERITOR_RUNE_FAMILIES = ['Advancing', 'Fortification', 'Moonweave', 'Sunweave'] as const
export const isInheritorPlate = (name?: string) =>
  !!name && ['Bastion Plate of the Inheritor', 'Full Plate of the Inheritor',
    'Breastplate of the Inheritor', 'Bastion of the Inheritor'].includes(name)
export const RED_CLOAK_OF_THE_INHERITOR = 'Red Cloak of the Inheritor'
export const hasArmorEntrenchMelee = (name?: string) =>
  isBastionNamedArmor(name) && name !== 'Bastion Plate of the Inheritor' && name !== 'Bastion of the Inheritor'
export const isHighhelmPlate = (name?: string) =>
  !!name && ['Highhelm Stronghold Bastion Plate', 'Highhelm Stronghold Full Plate',
    'Highhelm Stronghold Breastplate', 'Highhelm Stronghold Plate'].includes(name)
export const isScalingClothing = (name?: string) => !!name && Object.values(SCALING_CLOTHING).includes(name)
export const isBoneAccoutrements = (name?: string) => name === 'Accoutrements of Bone'
export const boneAccoutrementsRunes = (level: number) => [
  ...automaticArmigerRunes(level).filter(rune => /^(Moonweave|Sunweave)/.test(rune)),
  ...(level >= 6 ? [level >= 18 ? 'Dread (Greater)' : level >= 12 ? 'Dread (Moderate)' : 'Dread (Lesser)'] : []),
]
export const isLibraryRobes = (name?: string) => name === 'Library Robes' || name === 'Library Scroll Robes'
export const libraryRobesRank = (level: number) => level >= 19 ? 9 : level >= 15 ? 8 : level >= 12 ? 6 : 5
export const isSlithermawBane = (name?: string) =>
  name === "Slithermaw's Bane" || name === "Slithermaw's Bane (Artifact)"
export const isImmortalBastion = (name?: string) =>
  !!name && ['Immortal Bastion Plate', 'Immortal Full Plate', 'Immortal Breastplate', 'Immortal Bastion'].includes(name)
export const isDragonhideFullPlate = (name?: string) =>
  !!name && /^(?:Dragonplate(?: Full Plate)?|Dragonhide Full Plate)(?: \((?:Arcane|Divine|Occult|Primal)\))?$/i.test(name)
export const scalingBastionRuneFamilies = (name?: string): readonly string[] =>
  isDragonhideFullPlate(name) ? ['Fortification', 'Moonweave', 'Sunweave']
    : name && isScalingHideArmor(name) ? ['Fortification', 'Moonweave', 'Sunweave',
    ...(SCALING_HIDE_BUILT_IN_RUNES[scalingHideArmorName(name)] ?? []).flatMap(rune =>
      [rune, `Energy-Resistant: ${rune.replace(/ Resistant$/, '')}`])]
    : name && isScalingGrisantianArmor(name) ? ['Moonweave', 'Sunweave', 'Invisibility',
      ...(SCALING_GRISANTIAN_BUILT_IN_RUNES[name] ?? []).map(rune => rune.replace(/ \((?:Lesser|Greater|Major|True)\)$/, ''))]
    : isIncendiaryArmor(name) ? ['Fortification', 'Moonweave', 'Sunweave', 'Energy-Resistant: Fire']
    : isInheritorPlate(name) || isScalingPlateVariant(name) || isSpecialBreastplate(name) ? INHERITOR_RUNE_FAMILIES : isImmortalBastion(name) ? INHERITOR_RUNE_FAMILIES : isHighhelmPlate(name) ? ['Fortification', 'Moonweave', 'Sunweave']
    : isLibraryRobes(name) || isSlithermawBane(name) ? ['Moonweave', 'Sunweave'] : isBoneAccoutrements(name) ? ['Moonweave', 'Sunweave', 'Dread'] : []
const BODY = /\n\n-{3,}\s*\n\n/
export const SCALE_OF_IGROON_FORTRESS = 'Scale of Igroon Fortress Shield'
export const SCALE_OF_IGROON_KLAR = 'Scale of Igroon Klar'
export const scaleOfIgroonName = (name?: string) =>
  name === 'Scale of Igroon (Fortress Shield)' ? SCALE_OF_IGROON_FORTRESS
    : name === 'Scale of Igroon (Klar)' ? SCALE_OF_IGROON_KLAR : name
export const isScaleOfIgroonShield = (name?: string) =>
  ['Scale of Igroon', SCALE_OF_IGROON_FORTRESS, SCALE_OF_IGROON_KLAR].includes(scaleOfIgroonName(name) ?? '')
export const isSanguineKlar = (name?: string) => name === 'Sanguine Klar' || name === 'Sanguine Klar (Greater)'
export const UNIFIED_LEGION_SHIELD = 'Steel Shield of the Unified Legion'
export const EPHEMERAL_SHIELD_BASH = 'Ephemeral Shield Bash'
export const isUnifiedLegionShield = (name?: string) =>
  name === UNIFIED_LEGION_SHIELD || name === 'Shield of the Unified Legion'
export const unifiedLegionMaterial = () => 'Orichalcum'

export function isNamedArmor(name: string) {
  return ARMORS.has(name) || isAdditionalArmor(name) || isSpecialBreastplate(name) || isBastionNamedArmor(name) || isScalingPlateVariant(name)
}

const WEAVE_ARMORS = new Set(["Slithermaw's Bane"])

function ancestralEmbraceVariants(item: ContentEntry): (ContentEntry & { baseOverride?: string })[] {
  return [{ ...item, id: `${item.id}:leather`, name: ANCESTRAL_LEATHER, baseOverride: 'Leather Armor' }]
}

function scalingHideArmorVariant(item: ContentEntry): ContentEntry & { baseOverride: string } {
  return { ...item, id: `${item.id}:hide`, name: SCALING_HIDE_ARMORS[item.name], baseOverride: 'Hide Armor' }
}

function scalingGrisantianArmorVariants(item: ContentEntry): (ContentEntry & { baseOverride: string })[] {
  return SCALING_GRISANTIAN_BASE_VARIANTS[item.name].map((baseOverride, index) => ({
    ...item, ...(index ? { id: `${item.id}:${baseOverride.toLowerCase().replaceAll(' ', '-')}`,
      name: `${item.name} (${baseOverride})` } : {}), baseOverride,
  }))
}

function plateVariants(item: ContentEntry): (ContentEntry & { baseOverride?: string })[] {
  return PLATE_VARIANTS[item.name].map((name, index) => {
    const baseOverride = ['Breastplate', 'Full Plate', 'Bastion Plate'][index]
    const id = baseOverride === 'Bastion Plate' && Object.hasOwn(BASTION_NAMES, item.name)
      ? item.id : `${item.id}:${baseOverride.toLowerCase().replaceAll(' ', '-')}`
    return { ...item, id, name, baseOverride,
      description: item.description.replace(/bastion plate|breastplate|full plate/gi, match =>
        match[0] === 'B' ? baseOverride : baseOverride.toLowerCase()) }
  })
}

export function makeNamedArmorEntries(entries: ContentEntry[], runes: { name: string }[]) {
  const seen = new Set<string>()
  const prepared = entries.filter(item => item.kind === 'item' && !item.deleted && item.systems.includes('pf2e')
      && !isOmittedAdditionalArmorGrade(item.name)
      && (ARMORS.has(item.name) || isAdditionalArmor(item.name)))
    .map(item => prepareAdditionalArmor(item, entries))
    .flatMap(item => item.data.named_armor_source === 'Dragonplate' ? [
      { ...item, data: { ...item.data, named_armor_resolver_only: true } },
      ...['Arcane', 'Divine', 'Occult', 'Primal'].map(tradition => ({
        ...item, id: `${item.id}:${tradition.toLowerCase()}`, name: `${item.name} (${tradition})`,
        data: { ...item.data, named_armor_dragon_tradition: tradition },
      })),
    ] : [item])
  const priced = new Set(prepared.filter(item => item.data.named_armor_source && item.data.price).map(item => item.name))
  const graded = new Set(prepared.filter(item => item.data.named_armor_source && /equipment-\d+-\d+$/.test(item.id)).map(item => item.name))
  return prepared
    .filter(item => {
      if (!item.data.named_armor_source) return true
      if (graded.has(item.name) && !/equipment-\d+-\d+$/.test(item.id)) return false
      if (!item.data.price && priced.has(item.name)) return false
      if (seen.has(item.name)) return false
      seen.add(item.name)
      return true
    })
    .flatMap(item => item.name === 'Ancestral Embrace' ? ancestralEmbraceVariants(item)
      : SCALING_HIDE_ARMORS[item.name] ? [scalingHideArmorVariant(item)]
      : SCALING_GRISANTIAN_BASE_VARIANTS[item.name] ? scalingGrisantianArmorVariants(item)
      : PLATE_VARIANTS[item.name] ? plateVariants(item) : [item])
    .flatMap((item: ContentEntry & { baseOverride?: string }) => {
      const elven = /\belven chain\b/i.test(item.description)
        ? entries.find(entry => entry.kind === 'item' && !entry.deleted && entry.name === 'Elven Chain'
          && entry.systems.includes('pf2e')) : undefined
      const baseName = item.baseOverride ?? /\bBase Armor\s+([^\n.]+)/i.exec(item.description)?.[1].trim()
        ?? (elven ? /\bis a ([^.]+?) made of/i.exec(elven.description)?.[1] : undefined)
      const base = baseName && (entries.find(entry => entry.kind === 'armor' && !entry.deleted
        && entry.systems.includes('pf2e') && entry.name.toLowerCase() === baseName.toLowerCase())
        ?? (baseName === HEAVY_HIDE_ARMOR.name && entries.some(entry => entry.kind === 'armor'
          && !entry.deleted && entry.systems.includes('pf2e') && entry.name === 'Hide Armor') ? HEAVY_HIDE_ARMOR : undefined))
      const enchantments = [...item.description.matchAll(/\+([1-4])\s+([^.!?\n]{0,100}?)\b(?:studded leather(?: armor)?|padded armor|leather lamellar(?: armor)?|buckle armor|sankeit|leather armor|heavy hide armor|hide armor|elven chain|bastion plate|fortress plate|half plate|splint mail|full plate|breastplate|leaf weave|mantis shell|scroll robes|ceramic plate|coral armor|scale mail|lattice armor|chain mail|chain shirt|explorer.{1,4}s clothing)\b/gi)]
      const enchantment = item.data.named_armor_source ? enchantments.at(-1) : enchantments[0]
      if (!base || /\belven chain\b/i.test(item.description) && !elven
        || !enchantment && !isScalingHideArmor(item.name) && !isScalingGrisantianArmor(item.name) && !item.data.named_armor_source) return []
      let properties = ` ${enchantment?.[2].toLowerCase() ?? ''} `
      const scalingHideName = SCALING_HIDE_ARMORS[item.name] ?? (isScalingHideArmor(item.name) ? item.name : undefined)
      const fixed: string[] = [
        ...(WEAVE_ARMORS.has(item.name) ? ['Moonweave (Major)', 'Sunweave (Major)'] : []),
        ...(SCALING_HIDE_BUILT_IN_RUNES[scalingHideName] ?? []),
        ...(item.data.named_armor_source === 'Thunder Mail' ? ['Energy-Resistant (Greater): Electricity'] : []),
        ...(item.data.named_armor_source === 'Ouroboros Buckles' ? ['Energy-Resistant (Greater): Acid'] : []),
      ]
      const candidates = [...runes]
      for (const name of ['Fortification', 'Fortification (Greater)']) {
        if (!candidates.some(rune => rune.name === name)) candidates.push({ name })
      }
      for (const rune of candidates.sort((a, b) => b.name.length - a.name.length)) {
        const phrase = rune.name.replace(/^(.+) \((Lesser|Greater|Major|True)\)$/, '$2 $1').toLowerCase()
        if (!properties.includes(` ${phrase} `)) continue
        fixed.push(rune.name)
        properties = properties.replace(` ${phrase} `, ' ')
      }
      for (const rune of SCALING_GRISANTIAN_BUILT_IN_RUNES[item.name] ?? []) {
        if (!fixed.includes(rune)) fixed.push(rune)
      }
      const quiet = !!elven && /\bno check penalty\b/i.test(elven.description)
      const notNoisy = !!elven && /doesn[’']t have the noisy trait/i.test(elven.description)
      const fortification = fixed.some(rune => /^Fortification(?: \(Greater\))?$/.test(rune))
        ? entries.find(entry => entry.kind === 'item' && !entry.deleted && entry.name === 'Fortification'
          && entry.systems.includes('pf2e')) : undefined
      const thickening = fortification && /increasing its Bulk by (\d+) and the Strength (?:modifier )?[^.]+?by (\d+)/i.exec(fortification.description)
      const hasFortification = !isScalingPlateFamilyVariant(item.name)
        && fixed.some(rune => /^Fortification(?: \(Greater\))?$/.test(rune))
      const traits = [...new Set([...base.traits.filter(trait => !(notNoisy || item.data.named_armor_source === 'Invisible Chain Shirt') || trait.toLowerCase() !== 'noisy'), ...item.traits,
        ...(['Ouroboros Buckles', 'Invisible Chain Shirt'].includes(String(item.data.named_armor_source)) ? ['Comfort'] : []),
        ...(item.data.named_armor_source === 'Dragon Turtle Plate' ? ['Aquadynamic'] : [])])]
        .filter(trait => !isInheritorPlate(item.name) || hasArmorEntrenchMelee(item.name) || !/^entrench\b/i.test(trait))
      return [{
        ...item, name: item.name === 'Library Robes' ? 'Library Scroll Robes' : item.name === 'Prismatic Plate' ? 'Pristmastic Breastplate' : SCALING_CLOTHING[item.name] ?? BASTION_NAMES[item.name] ?? item.name, kind: 'armor' as const, traits,
        data: {
          ...base.data, ...item.data, price: item.data.price ?? '', item_subcategory: 'Specific Magic Armor',
          ...(item.baseOverride ? {
            ac: base.data.ac ?? item.data.ac, dex_cap: base.data.dex_cap ?? item.data.dex_cap,
            strength: base.data.strength ?? item.data.strength, armor_category: base.data.armor_category ?? item.data.armor_category,
            armor_group: base.data.armor_group ?? item.data.armor_group, bulk: base.data.bulk ?? item.data.bulk,
            check_penalty: base.data.check_penalty ?? item.data.check_penalty,
            speed_penalty: base.data.speed_penalty ?? item.data.speed_penalty,
          } : {}),
          named_armor: true, named_armor_base: base.name,
          named_armor_potency: Number(enchantment?.[1] ?? 0),
          named_armor_resilient: /\bmajor resilient\b/i.test(enchantment?.[2] ?? '') ? 3
            : /\bgreater resilient\b/i.test(enchantment?.[2] ?? '') ? 2 : /\bresilient\b/i.test(enchantment?.[2] ?? '') ? 1 : 0,
          named_armor_runes: fixed.join(';'),
          ...(isAncestralEmbrace(item.name) || isSlithermawBane(item.name) ? { named_armor_rune_limit: 3 } : {}),
          ...(scalingHideName || isScalingGrisantianArmor(item.name)
            ? { named_armor_material: 'Grisantian Hide', automatic_fundamentals: true } : {}),
          ...(quiet ? { check_penalty: 0 } : {}),
          ...(hasFortification ? { bulk: Number(item.baseOverride || ['Impenetrable Scale', 'Shared-Pain Sankeit'].includes(String(item.data.named_armor_source))
            ? base.data.bulk : item.data.bulk ?? base.data.bulk)
            + Number(thickening?.[1] ?? 1),
            strength: Number(base.data.strength) + Number(thickening?.[2] ?? 1) } : {}),
          ...(elven ? { named_armor_elven: true, named_armor_material: /\bhigh-grade elven chain\b/i.test(item.description) ? 'High-grade dawnsilver elven chain' : 'Dawnsilver elven chain' } : {}),
          ...(WEAVE_ARMORS.has(item.name) || isImmortalBastion(item.name) || isInheritorPlate(item.name) || isScalingPlateVariant(item.name) ? { named_armor_material: 'Orichalcum' } : {}),
          ...(isHighhelmPlate(item.name) ? { named_armor_material: 'Keep Stone' } : {}),
          ...(isImmortalBastion(item.name) || isInheritorPlate(item.name) || isHighhelmPlate(item.name) || isLibraryRobes(item.name) || isScalingClothing(SCALING_CLOTHING[item.name]) || isScalingPlateVariant(item.name) || ['Numerian Steel Breastplate', 'Prismatic Plate'].includes(item.name) ? { automatic_fundamentals: true } : {}),
          ...(item.name === 'Numerian Steel Breastplate' ? { resistances: 'fire=5' } : {}),
          ...(item.name === 'Prismatic Plate' ? { named_armor_material: 'Dawnsilver', named_armor_runes: [...new Set([...fixed, 'Glamered'])].join(';') } : {}),
          ...(item.name.startsWith('Rebounding ') ? { resistances: 'bludgeoning=5,piercing=5,slashing=5,force=10' } : {}),
          ...(isIncendiaryArmor(item.name) ? { resistances: 'fire=10' } : {}),
        },
        description: `${item.description}${elven ? `\n\nElven chain construction: ${elven.description.split(BODY)[1]?.trim() ?? elven.description}` : ''}`,
      }]
    })
}

export function namedArmorEnhancements(entry?: ContentEntry) {
  if (!entry?.data.named_armor) return undefined
  return {
    potency: Number(entry.data.named_armor_potency),
    resilient: Number(entry.data.named_armor_resilient),
    runes: String(entry.data.named_armor_runes ?? '').split(';').filter(Boolean),
  }
}

export function scaledNamedArmorDescription(entry: ContentEntry, armor: OwnedArmor) {
  if (!entry.data.named_armor || entry.data.automatic_fundamentals !== true) return entry.description
  const resilient = ['', 'resilient', 'greater resilient', 'major resilient'][armor.resilient]
  if (entry.data.library_spell_rank) return `Stores one spell of up to rank ${entry.data.library_spell_rank}. ${entry.description}`
  const runes = armor.runes.map(rune => rune.replace(/^(.+) \((Lesser|Greater|Major|True)\)$/, '$2 $1').toLowerCase())
  const enhancements = [armor.potency ? `+${armor.potency}` : '', resilient, ...runes].filter(Boolean).join(' ')
  const scaled = entry.description.replace(/\+[1-4]\s+[^.!?\n]{0,100}?\b(bastion plate|full plate|breastplate|hide armor|leather armor|chain shirt|explorer.{1,4}s clothing)\b/gi,
    `${enhancements ? `${enhancements} ` : ''}$1`)
  return scaled !== entry.description ? scaled
    : (isScalingHideArmor(entry.name) || isScalingGrisantianArmor(entry.name)) && enhancements
      ? `This ${isScalingHideArmor(entry.name) ? 'hide armor' : 'armor'} has ${enhancements}.\n\n${entry.description}` : entry.description
}

export function scaleInheritorPlate(entry: ContentEntry | undefined, level: number) {
  if (!entry?.data.named_armor || !scalingBastionRuneFamilies(entry.name).length) return entry
  if (isSlithermawBane(entry.name)) {
    const fixedRunes = String(entry.data.named_armor_runes ?? '').split(';').filter(Boolean)
      .filter(rune => !/^(?:Moonweave|Sunweave)(?: \((?:Lesser|Greater|Major|True)\))?$/.test(rune))
    return { ...entry, data: { ...entry.data, named_armor_runes: fixedRunes.join(';'),
      automatic_property_runes: automaticArmigerRunes(level).filter(rune => /^(?:Moonweave|Sunweave)/.test(rune)).join(';') } }
  }
  const specialRunes = isSpecialBreastplate(entry.name)
    ? automaticArmigerRunes(level).slice(0, Math.max(0, automaticArmorFundamentals(level, entry).potency
      - String(entry.data.named_armor_runes ?? '').split(';').filter(Boolean).length)) : undefined
  const fortification = specialRunes ? specialRunes.some(rune => rune.startsWith('Fortification')) : level >= 12
  const highhelm = isHighhelmPlate(entry.name)
  const immortal = isImmortalBastion(entry.name)
  if (isDragonhideFullPlate(entry.name)) {
    return { ...entry, data: { ...entry.data, named_armor_runes: '',
      automatic_property_runes: automaticArmigerRunes(level).filter(rune => !rune.startsWith('Advancing')).join(';'),
      ...(fortification ? { bulk: Number(entry.data.bulk) + 1, strength: Number(entry.data.strength) + 1 } : {}) } }
  }
  if (isBoneAccoutrements(entry.name)) {
    return { ...entry, data: { ...entry.data,     named_armor_runes: '',
      automatic_property_runes: boneAccoutrementsRunes(level).join(';') } }
  }
  if (isLibraryRobes(entry.name)) {
    return { ...entry, data: { ...entry.data, named_armor_runes: '', library_spell_rank: libraryRobesRank(level),
      automatic_property_runes: automaticArmigerRunes(level).filter(rune => /^(Moonweave|Sunweave)/.test(rune)).join(';') } }
  }
  if (immortal) {
    return { ...entry, data: { ...entry.data, named_armor_runes: '',
      automatic_property_runes: [...automaticArmigerRunes(level).filter(rune => /^(Moonweave|Sunweave|Advancing)/.test(rune)),
        'Fortification (Greater)'].join(';') } }
  }
  if (isScalingHideArmor(entry.name)) {
    const builtInRunes = String(entry.data.named_armor_runes ?? '').split(';').filter(Boolean)
    const automaticRunes = automaticArmigerRunes(level).filter(rune => /^(?:Moonweave|Sunweave)/.test(rune))
    if (!builtInRunes.length && level >= 12) automaticRunes.push(level >= 18 ? 'Fortification (Greater)' : 'Fortification')
    return { ...entry, data: { ...entry.data, named_armor_material: 'Grisantian Hide',
      named_armor_runes: builtInRunes.map(rune => level >= 12 && /^(Cold|Fire) Resistant$/.test(rune)
        ? `Energy-Resistant (Greater): ${rune.replace(/ Resistant$/, '')}` : rune).join(';'),
      automatic_fundamentals: true, automatic_property_runes: automaticRunes.join(';') } }
  }
  if (isScalingGrisantianArmor(entry.name)) {
    const builtInRunes = String(entry.data.named_armor_runes ?? '').split(';').filter(Boolean)
    const hasBuiltInRune = builtInRunes.some(rune => !/^(?:Moonweave|Sunweave)(?: \((?:Lesser|Greater|Major|True)\))?$/.test(rune))
    const automaticRunes = automaticArmigerRunes(level).filter(rune => /^(?:Moonweave|Sunweave)/.test(rune))
    if (!hasBuiltInRune && level >= 8) automaticRunes.push('Invisibility')
    return { ...entry, data: { ...entry.data, named_armor_material: 'Grisantian Hide',
      automatic_fundamentals: true, automatic_property_runes: automaticRunes.join(';') } }
  }
  return { ...entry, data: { ...entry.data,
    ...(isScalingPlateVariant(entry.name) ? { named_armor_runes: '' } : {}),
    ...(highhelm ? { named_armor_runes: '', strength: Number(entry.data.strength) - (fortification ? 0 : 1) } : {}),
    automatic_property_runes: [...(specialRunes ?? automaticArmigerRunes(level)).filter(rune => !(highhelm || isIncendiaryArmor(entry.name)) || !rune.startsWith('Advancing')),
      ...(isIncendiaryArmor(entry.name) && level >= 8 ? [`Energy-Resistant${level >= 12 ? ' (Greater)' : ''}: Fire`] : [])].join(';'),
    ...(!highhelm && fortification ? { bulk: Number(entry.data.bulk) + 1, strength: Number(entry.data.strength) + 1 } : {}),
  } }
}

export function namedArmorRuneLimit(entry?: ContentEntry) {
  const limit = Number(entry?.data.named_armor_rune_limit)
  return Number.isInteger(limit) && limit >= 0 ? limit : undefined
}

const shieldCache = new WeakMap<ContentEntry[], Map<string, ContentEntry | null>>()

export function makeNamedShieldEntry(entries: ContentEntry[], name: string): ContentEntry | undefined {
  if (!isScaleOfIgroonShield(name) && !isSanguineKlar(name) && !isUnifiedLegionShield(name)) return undefined
  name = isUnifiedLegionShield(name) ? UNIFIED_LEGION_SHIELD : scaleOfIgroonName(name)!
  let cache = shieldCache.get(entries)
  if (!cache) shieldCache.set(entries, cache = new Map())
  if (cache.has(name)) return cache.get(name) ?? undefined
  if (isUnifiedLegionShield(name)) {
    const item = entries.find(entry => entry.kind === 'item' && !entry.deleted
      && entry.name === 'Shield of the Unified Legion' && entry.systems.includes('pf2e'))
    const base = entries.find(entry => entry.kind === 'shield' && !entry.deleted
      && entry.name === 'Steel Shield' && entry.systems.includes('pf2e'))
    const shield = item && base ? { ...item, name, kind: 'shield' as const,
      traits: [...new Set([...base.traits, ...item.traits])],
      data: { ...base.data, ...item.data, named_shield: true, named_shield_base: 'Steel Shield',
        ac: 2, hardness: 16, hp: 64, bt: 32, speed_penalty: base.data.speed_penalty } } : undefined
    cache.set(name, shield ?? null)
    return shield
  }
  if (isSanguineKlar(name)) {
    const candidates = entries.filter(entry => entry.kind === 'item' && !entry.deleted && entry.name === name && entry.systems.includes('pf2e'))
    const item = candidates.find(entry => typeof entry.data.price === 'number') ?? candidates[0]
    const base = entries.find(entry => entry.kind === 'shield' && !entry.deleted && entry.name === 'Klar' && entry.systems.includes('pf2e'))
    const activation = item?.description.split('\n\n').find(paragraph => /^Activate\b/.test(paragraph))
    const greater = name.endsWith('(Greater)')
    const flavor = item?.description.split('\n\n').find(paragraph => /is built with spikes made of beasts/i.test(paragraph))
    const summary = greater ? flavor?.replace(/\+1 striking wounding klar\s*\(Hardness 8, HP 64, BT 32\)/i,
      '+2 greater striking wounding klar (Hardness 13, HP 100, BT 50)') : flavor
    const shield = item && base && activation ? { ...item, kind: 'shield' as const,
      traits: [...new Set([...base.traits, ...item.traits])],
      description: `Base Shield Klar.\n\n---\n\n${summary ?? `${item.name}.`}\n\n${greater
        ? activation.replace(/within 5 feet/i, 'within 30 feet') : activation}`,
      data: { ...base.data, ...item.data, named_shield: true, named_shield_base: 'Klar',
        ac: base.data.ac, bulk: base.data.bulk, speed_penalty: base.data.speed_penalty,
        hardness: greater ? 13 : 8, hp: greater ? 100 : 64, bt: greater ? 50 : 32 } } : undefined
    cache.set(name, shield ?? null)
    return shield
  }
  const item = entries.find(entry => entry.kind === 'item' && !entry.deleted && entry.name === name && entry.systems.includes('pf2e'))
    ?? entries.find(entry => entry.kind === 'item' && !entry.deleted && entry.name === 'Scale of Igroon' && entry.systems.includes('pf2e'))
  const stats = item && /\bHardness (\d+), HP (\d+), BT (\d+)\b/.exec(item.description)
  const baseName = name === SCALE_OF_IGROON_FORTRESS ? 'Fortress Shield' : name === SCALE_OF_IGROON_KLAR ? 'Klar' : undefined
  const base = baseName
    ? entries.find(entry => entry.kind === 'shield' && !entry.deleted && entry.name === baseName && entry.systems.includes('pf2e'))
    : undefined
  const profile = baseName === 'Fortress Shield' ? 'Fortress Shield profile: AC Bonus 3 (4 while raised and taking cover); Speed Penalty -10 feet; Bulk 5.'
    : baseName === 'Klar' ? 'Klar profile: Bone; AC Bonus 1; Bulk 1; integrated weapon 1d6 slashing (versatile piercing).' : undefined
  const description = item
    ? profile ? (baseName === 'Klar' ? item.description.replace(/\bHardness \d+, HP \d+, BT \d+\b/, 'Hardness 10, HP 118, BT 59') : item.description)
      .replace(/\n\n(?:\*\*)?Activate(?:\*\*)?/, `\n\n${profile}\n\nActivate`) : item.description
    : ''
  const shield = item && stats && (!baseName || base) ? {
    ...item, id: baseName ? `${item.id}:${baseName === 'Klar' ? 'klar' : 'fortress-shield'}` : item.id,
    name, kind: 'shield' as const, description,
    traits: [...new Set([...(base?.traits ?? []), ...item.traits])],
    data: {
      ...base?.data, ...item.data, named_shield: true,
      ...(base ? { named_shield_base: base.name, ...(baseName === 'Fortress Shield' ? { named_shield_fortress: true } : {}),
        ac: base.data.ac, bulk: base.data.bulk, speed_penalty: base.data.speed_penalty,
        hands: base.data.hands } : {}),
      hardness: baseName === 'Klar' ? 10 : Number(stats[1]),
      hp: baseName === 'Klar' ? 118 : Number(stats[2]),
      bt: baseName === 'Klar' ? 59 : Number(stats[3]),
    },
  } : undefined
  cache.set(name, shield ?? null)
  return shield
}

const ACTIONS: Record<string, string[]> = {
  [UNIFIED_LEGION_SHIELD]: ['Two Actions'],
  'Shield of the Unified Legion': ['Two Actions'],
  'Ancestral Embrace': ['Free Action', 'Free Action', 'Two Actions'],
  [ANCESTRAL_LEATHER]: ['Free Action', 'Free Action', 'Two Actions'],
  'Aurochs Hide Armor': ['Single Action'],
  'Frost Furs Hide Armor': ['Three Actions', 'Three Actions'],
  'Troll Hide Armor': ['Single Action'],
  'Trollhound Hide Armor': ['Reaction'],
  'Wolfjaw Hide Armor': ['Two Actions', 'Single Action'],
  'Zeto Geki Hide Armor': ['Single Action'],
  "Slithermaw's Bane": ['Reaction', ''],
  "Slithermaw's Bane (Artifact)": ['Reaction', 'Two Actions', 'Two Actions'],
  'Scale of Igroon': ['Single Action', 'Single Action', 'Free Action'],
  [SCALE_OF_IGROON_FORTRESS]: ['Single Action', 'Single Action', 'Free Action'],
  [SCALE_OF_IGROON_KLAR]: ['Single Action', 'Single Action', 'Free Action'],
  'Sanguine Klar': ['Free Action'],
  'Sanguine Klar (Greater)': ['Free Action'],
  'Shadowed Scale, the Jungle Secret': ['Single Action', 'Single Action'],
  'Highhelm Stronghold Plate': ['Three Actions'],
  'Highhelm Stronghold Breastplate': ['Three Actions'],
  'Highhelm Stronghold Full Plate': ['Three Actions'],
  'Highhelm Stronghold Bastion Plate': ['Three Actions'],
  'Bastion of the Inheritor': ['Single Action'],
  'Bastion Plate of the Inheritor': ['Single Action'],
  'Breastplate of the Inheritor': ['Single Action'],
  'Full Plate of the Inheritor': ['Single Action'],
  'Immortal Bastion': ['Reaction', 'Reaction'],
  'Immortal Bastion Plate': ['Reaction', 'Reaction'],
  'Immortal Breastplate': ['Reaction', 'Reaction'],
  'Immortal Full Plate': ['Reaction', 'Reaction'],
  'Rebounding Breastplate': ['Single Action'],
  'Rebounding Full Plate': ['Single Action'],
  'Rebounding Bastion Plate': ['Single Action'],
  'Breastplate of the Mountain': ['Two Actions', 'Single Action', 'Reaction'],
  'Full Plate of the Mountain': ['Two Actions', 'Single Action', 'Reaction'],
  'Incendiary Breastplate': ['Two Actions'],
  'Incendiary Full Plate': ['Two Actions'],
  'Numerian Steel Breastplate': ['Two Actions'],
  'Pristmastic Breastplate': ['Two Actions'],
}

export function namedArmorAbilities(entry?: ContentEntry) {
  if (!entry || !entry.data.named_armor && !entry.data.named_shield && entry.name !== 'Shadowed Scale, the Jungle Secret') return []
  const sections = entry.description.split('\n\nElven chain construction:')[0].split(BODY)
  const body = sections.at(-1)!.replace(/\n\nNethys Note:[\s\S]*$/, '')
  const statBlock = sections.length > 2 && /^Perception\b/.test(sections.at(-2)!.trim()) ? sections.at(-2)! : ''
  const starts = [...body.matchAll(/(?:^|\n\n)(Activate|Destruction)\b/g)]
  const paragraphs = (text: string) => text.split(/\n\s*\n/).map(paragraph => paragraph.trim()).filter(Boolean)
  const abilities = [
    { name: 'Senses', paragraphs: paragraphs(statBlock), actions: undefined as string | undefined },
    { name: 'Summary', paragraphs: paragraphs(body.slice(0, starts[0]?.index)), actions: undefined as string | undefined },
    ...starts.map((match, index) => {
      const section = body.slice(match.index + match[0].length, starts[index + 1]?.index).trim()
      const named = /^[—–-]\s*(.+?)(?=\s+\(|\s+(?:Frequency|Requirements|Trigger|Effect)\b|\s+\d+\s+(?:minutes?|hours?|rounds?)\b)/.exec(section)
      return {
        name: match[1] === 'Destruction' ? 'Destruction'
          : isAncestralEmbrace(entry.name) && index < 3 ? ['Ancestry Feat', 'Collective Memories', 'Avatar'][index]
          : isScaleOfIgroonShield(entry.name) && index < 3 ? ['Refract Light', 'Reflect Light', 'Reflect Energy'][index]
          : isSanguineKlar(entry.name) ? 'Blood Recovery'
          : entry.name === 'Zeto Geki Hide Armor' && index === 0 ? 'Adjust Scales'
          : isInheritorPlate(entry.name) && index === 0 ? RED_CLOAK_OF_THE_INHERITOR
          : isUnifiedLegionShield(entry.name) && index === 0 ? EPHEMERAL_SHIELD_BASH
          : named?.[1].trim() ?? `Activation ${index + 1}`,
        actions: match[1] === 'Destruction' ? undefined
          : ACTIONS[entry.name]?.[index] ?? (String(entry.data.item_activation_actions ?? '').split(';')[index] || undefined),
        paragraphs: paragraphs(named ? section.slice(named[0].length) : section),
      }
    }),
  ].filter(ability => ability.paragraphs.length)
  if (isScaleOfIgroonShield(entry.name) || isSlithermawBane(entry.name))
    return abilities.sort((a, b) => a.name.localeCompare(b.name))
  const rank = (name: string) => name === 'Senses' ? 0 : name === 'Summary' ? 1 : name === 'Destruction' ? 3 : 2
  return abilities.sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name))
}
