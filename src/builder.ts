import { attunedApparitions, primaryApparition } from './apparitions'
import { gradedItemBase } from './gradedItems'
import { ABILITIES, ABILITY_LABEL, ABILITY_NAMES, parseAbilities, type Ability } from './abilities'
export { ABILITIES, ABILITY_LABEL, type Ability } from './abilities'
import { esotericLoreRank, isThaumaturge, regaliaDamageBonus, thaumaturgeEmpowerment, thaumaturgeImplementHands, thaumaturgeImplements, thaumaturgePrerequisiteFeatures, thaumaturgeSkillSlots, thaumaturgeTomeTrainings } from './thaumaturge'
import { relatedSpellNames } from './spellVariants'
import { CORPSEFOLK_ATTACKS, CORPSEFOLK_CANTRIPS, CORPSEFOLK_KNIFE_NAME, CORPSEFOLK_LINEAGE_FEATS,
  CORPSEFOLK_DAGGER_NAME, CORPSEFOLK_DAGGER_PREFIX,
  CREATIVE_COMBAT_CHOICES, corpsefolkAttackChoice, corpsefolkAttackName, creativeCombatTraits,
  isCorpsefolkCreatedWeapon, isCorpsefolkDagger, isCorpsefolkKnife } from './corpsefolk'
import { isRetiredShadowpiercerDancerSpear } from './retiredWeapons'
import { itemSpells } from './itemSpells'
import type { Character, ContentEntry, FeatSlot, FeatSlotCategory, GameSystem, HardlightGrade, OwnedArmor, OwnedShield, OwnedWeapon } from './types'
import { ENERGY_SHIELDING_TYPES, WORN_EQUIPMENT_GROUPS } from './types'
import { ANCESTRAL_AVATAR, BATTLE_FORM_SPELLS, BATTLE_FORM_WEAPONS, ancestralAvatarForm, animalBattleForm, crocodileBattleForm, dinosaurBattleForm, dragonTransformationForm, insectBattleForm, leviathanBattleForm, naknightBattleForm, pestBattleForm } from './battleForms'
import { ANIMAL_BRUTALITY_TRAITS, ANIMAL_INSTINCTS, bestialAttackId, DRAGON_FORMS, DRAGON_INSTINCTS, ELEMENTAL_INSTINCTS } from './barbarian'
import { INITIATE_TRAINING, alloyedAttackChoice, ancestralUnarmedFeatNames, ancestryFeatTraits, canSelectWardenFeat, companionProgressionStage, featTakenLevel, grantedWardenSpells, hasCyborgHeritage, hasWardenChoice, isCompanionAdvancement, isCompanionSpecialization, isHorseCompanion, isRepeatableCompanionSpecialization, selectedFeatEntry, wardenSpellOptions, wardenTierOf } from './featChoices'
import { DOMAIN_FEATS, EXTRAPLANAR_SUPPLICATION_SPELLS, KITSUNE_SPELL_FAMILIARITY_CANTRIPS, activeCaypinAlly, activeLashuntaAlly, activeShirrenAlly, ancestralMagicAvailable, automaticFeatChoiceKey, boneMagicChoiceOptions, domainFeatSpells, featSpellOptions, fixedAncestralCantrip, grantedFeatSpells, widespreadFascinationOptions, witchLessonFamiliarSpells } from './featSpells'
import { GODCLAW_DOMAINS, HELLKNIGHT_FAVORED_WEAPONS, ORDER_TRAINING_FEATS, PYRE_ENERGY_TYPES, hellknightBenefitActive, hellknightOrder, hellknightSkillNotes, hellknightTrainingBenefit, hellknightTrainingBenefits, orderTrainingChoices } from './hellknight'
import { backgroundLoreCount, backgroundLoreOptions, catalogDeityLores, isOpenBackgroundLore, PROFESSION_LORES } from './backgrounds'
import { familiarityChoiceOptions, uncommonWeapon, weaponFamiliarity } from './weaponFamiliarity'
import { armigerArmorEntry, automaticArmorFundamentals, automaticArmorPropertyRunes, BONY_PLATE_RUNE_FAMILIES, BONY_PLATES_ID, canWearWithAttachedArmor, grantedArmorEntries, hardwoodHasShield, INVENTOR_ARMOR_ID, isGrantedArmor } from './grantedArmor'
export { INITIATE_TRAINING, ancestryFeatTraits, featTakenLevel, hasCyborgHeritage, selectedFeatEntry } from './featChoices'
import { getSettings } from './settings'
import { highestMinionSpeeds } from './minionSpeed'
import { isUnifiedLegionShield, REMOVED_FULL_PLATE_NAMES, UNIFIED_LEGION_SHIELD, unifiedLegionMaterial } from './namedArmor'
import { additionalArmorActive, additionalArmorHeroism, additionalArmorName, additionalArmorSaveNotes, isScalingAdditionalArmor, scaleAdditionalArmor, scalingAdditionalArmorName, storedWornArmor } from './additionalArmor'
import { memoForCharacter } from './characterMemo'
import { selectedShoantiEmblem } from './shoantiEmblem'
import { BEASTMASTER_FEATS, beastmasterRequirementMissing } from './beastmasterFeats'
import { companionAdvancement, companionAdvancementFor, companionEmpathyBracelets } from './companions'
import { contentAccessGranted, featRarity, spellAccessGranted } from './featAccess'
import { spellResolution } from './spellDefense'
import { expansiveArrayChoices } from './mechanicTurret'
import { DRONE_CUSTOMIZATIONS, droneCustomizations } from './drone'
import { createFeatPrerequisiteChecker, featPrerequisiteSources, isSnarecrafterFeat, type PrerequisiteFacts } from './featPrerequisites'
import { RUNESMITH_RUNES } from './runesmithRunes'
import { MUTAGENS, activePlatings, ownedPlatings, activeMutagen, activeMutagens, activeEnergyMutagen, mutantPhysique, mutagenAttackModifiers, mutagenArmorClass, mutagenDamage, mutagenItemBonus, mutagenPenalty, mutagenSpeed, mutagenTemporaryHp } from './mutagens'
import { activePotionEffects } from './potions'
import { DHAMPIR_FANGS, VENOM_SPUR, TENGU_BITE, TENGU_DOGFANG_BITE, ANIMAL_FEATURE_CLAWS, ANIMAL_FEATURE_JAWS, ANIMAL_FEATURES, ARMOR_GAUNTLETS, ATTACHED_WEAPONS, CAIRN_FIST, FIRE_TALON, SHADOW_GRASP, WIND_CRASH, VITALITY_BLAST, DEVOURING_TENTACLE, CROWN_FANGS, FOREST_VINES, CLAN_DAGGER, CLAN_DAGGER_DEXTERITY, CLAN_PISTOL, FIST, GAUNTLET, HAFT_STRIKER_WEAPON, HANDWRAPS, HARDLIGHT_GRADES, IRON_FIST, FIRST_WORLD_ARMAMENTS, FLESHWARP_LIVING_WEAPONS, AUTOMATON_CLAW, AUTOMATON_PINCER, IRUXI_CLAWS, IRUXI_FANGS, IRUXI_TAIL, ENERGY_BLAST, SKYFIRE_WING, ORC_TUSKS, ORC_KNUCKLE_DAGGER_DEXTERITY, OVERSIZED_THROW, PERSISTENT_SPELLS, SHIELD_BASH, SPARK_FIST, SUPPLEMENTAL_WEAPONS, UNTAMED_CLAWS, UNTAMED_JAWS } from './supplemental'
import { warmaskSource, WARMASK_SOURCES } from './warmask'
import { armorModifications, armorOverdriveActive, inventorArmorResistances } from './inventorArmor'
import { hasArmorEntrenchMelee, HEAVY_HIDE_ARMOR, isAncestralEmbrace, isBoneAccoutrements, isDragonhideFullPlate, isHighhelmPlate, isImmortalBastion, isInheritorPlate, isLibraryRobes, isNamedArmor, isScalingClothing, isScalingGrisantianArmor, isScalingHideArmor, isSpecialBreastplate, isSanguineKlar, isScaleOfIgroonShield, isSlithermawBane, libraryRobesRank, makeNamedArmorEntries, makeNamedShieldEntry, namedArmorEnhancements, namedArmorRuneLimit, RED_CLOAK_OF_THE_INHERITOR, scaleInheritorPlate, scaleOfIgroonName, scalingBastionRuneFamilies, scalingHideArmorName, SCALE_OF_IGROON_FORTRESS, SCALE_OF_IGROON_KLAR } from './namedArmor'
import { hasWeaponRuneCapacity, weaponWithModifications } from './inventorWeapon'
import { modularDamageModes, weaponWithMode, weaponWithModularDamage } from './weaponModes'
import { MAGIC_TRADITIONS, minorMagicSpells as baseMinorMagicSpells } from './minorMagic'
import { MYSTIC_CONNECTIONS } from './mystic'
import { STARFINDER_MYSTIC_TRADITIONS, STARFINDER_SUBCLASSES } from './starfinderSubclasses'
import { eruditeWarrior, isSoldier, soldierStyle } from './soldier'
import { isWitchwarper, witchwarperParadox, witchwarperRepertoireSlots, witchwarperSpellcasting, witchwarperSpellOptions, witchwarperSpellSlots } from './witchwarper'
import { aquaticPetFamiliar, combineFamiliarAndPet, combineWaspAndAquaticFamiliar, familiarEnhancedGrants, familiarSelection, familiarSpellBenefits, purifyAirActive } from './familiarAbilities'
import { DRONE_CHASSIS } from './droneChassis'
import { energyNeutralizerResistances } from './mechanicEnergy'
import { FORCE_FIELD_PGA_RESISTANCE_TYPES, greaterCrossPlatformLanguageOptions, TECHNOMANCER_LANGUAGE_RULES, TECHNOMANCER_PROGRAMMING_LANGUAGES, versatileFirmwareLanguageOptions, versatileTechnomancerLanguageOptions } from './technomancer'
import { boostingTheBasics } from './mechanicMods'
import { adoptedAncestryText, featDisplayName, isStanceFeat } from './featChoices'
import { equipmentDisplayName, equipmentGroupName, isKillersBelt, killersBeltGrade } from './equipmentGroups'
import { divineAttackDamage, hasDivineIntercession, TORAG_BOON_FEAT_SLOT } from './divineIntercessions'
import { BLOODRAGER_INSIGHTS, KLAR_BLADE, LAMASHTU_MUTATIONS, PILOTING_INTERFACES } from './supplemental'
import { characterHeritages, characterSize, chosenOfLamashtuHeritages, elfAtavismOptions, hulkingCorpsefolkActive, isVersatileHeritage } from './heritages'
import { hasArcaneThesis, selectedArcaneThesis, versatileThesisOptions, VERSATILE_THESIS_FEAT } from './arcaneTheses'
import { fatalMethodGrants, selectedFatalMethod } from './fatalMethods'
import { ELEMENTAL_GAUNTLET_SOURCES, UNHOLY_PLATE_HORNS, kukriEnhancementRunes, makeNamedWeaponEntries, namedWeaponBaseName, namedWeaponDamage, namedWeaponEnhancements, withNamedWeaponState } from './namedWeapons'
export { heritagesFor, isVersatileHeritage } from './heritages'

function highestMentalAbility(c: Character, normal: Ability): Ability {
  let best: Ability = ['int', 'wis', 'cha'].includes(normal) ? normal : 'cha'
  for (const ability of ['int', 'wis', 'cha'] as const) {
    if (c.abilities[ability] > c.abilities[best]) best = ability
  }
  return best
}
export function innateSpellAbility(c: Character, normal: Ability = 'cha'): Ability {
  return getSettings().innateHighestMental ? highestMentalAbility(c, normal) : normal
}
export const abilityMod = (score: number) => Math.floor((score - 10) / 2)
export const signed = (n: number) => (n >= 0 ? `+${n}` : String(n))

export function conditionValue(c: Character, name: 'frightened' | 'sickened' | 'enfeebled' | 'doomed' | 'drained') {
  const value = c.conditions?.[name]
  const armor = storedWornArmor(c.armors)
  const cursedArmor = name === 'drained' && armor
    && (c.sanctification === 'Holy' && additionalArmorName(armor.name) === 'Unholy Full Plate'
      || c.sanctification === 'Unholy' && additionalArmorName(armor.name) === 'Holy Chain Mail')
  const armorCurse = cursedArmor && wornArmor(c, [])?.id === armor.id ? 2 : 0
  return Math.max(armorCurse, typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : 0)
}

export function conditionPenalty(c: Character, ability?: Ability) {
  return Math.max(conditionValue(c, 'frightened'), conditionValue(c, 'sickened'),
    ability === 'str' ? conditionValue(c, 'enfeebled') : 0, ability === 'con' ? conditionValue(c, 'drained') : 0)
}

const num = (v: unknown) => (typeof v === 'number' ? v : Number.isFinite(parseFloat(String(v))) ? parseFloat(String(v)) : 0)

// O(1) lookups: the content list has tens of thousands of entries and these run many times per render
const nameCache = new WeakMap<ContentEntry[], Map<string, ContentEntry>>()
export const byName = (entries: ContentEntry[], kind: ContentEntry['kind'], name?: string) => {
  if (!name) return undefined
  let map = nameCache.get(entries)
  if (!map) {
    map = new Map()
    for (const e of entries) { const k = `${e.kind}\0${e.name}`; if (!map.has(k)) map.set(k, e) }
    nameCache.set(entries, map)
  }
  return map.get(`${kind}\0${name}`) ?? (kind === 'feat' && name === 'Warrior of Legend Dedication'
    ? map.get(`${kind}\0Warrior Of Legend Dedication`) : undefined)
}

const backgroundsByNameCache = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
function characterBackground(entries: ContentEntry[], c: Character) {
  if (!c.background) return undefined
  let names = backgroundsByNameCache.get(entries)
  if (!names) {
    names = new Map()
    for (const entry of entries) if (entry.kind === 'background') {
      const variants = names.get(entry.name) ?? []
      variants.push(entry)
      names.set(entry.name, variants)
    }
    backgroundsByNameCache.set(entries, names)
  }
  return names.get(c.background)?.find(entry => !entry.deleted && entry.systems.some(system => c.systems.includes(system)))
}

// Level 1 HP = ancestry HP + class HP + Con; each later level adds class HP + Con
// Heritages that replace the ancestry's Hit Points
const HERITAGE_HP: Record<string, number> = {
  'Defensive Automaton': 10, 'Dragonscaled Kobold': 10, 'Fierce Ysoki': 8, 'Great Kholo': 10, 'Mightyfall Kobold': 10, 'Mitflit Gremlin': 8,
  'Mottled Hide Ijtikri': 10, 'New Moon Sarangay': 10, 'Root Leshy': 10, 'Stoutheart Centaur': 10, 'Thickskin Tripkee': 8, 'Unbreakable Goblin': 10,
}

// Feats that increase maximum Hit Points by your level
const LEVEL_HP_FEATS = ['Fey Skin', 'Golem Grafter Dedication', 'Gremlin Hide', "Jotun's Heart", "Mountain's Stoutness", 'Scion Transformation',
  'Stonebound Dedication', 'Strength of Eight Legions', 'Thick Skin', 'Toughness']

export function ancestryHitPointBreakdown(c: Character, entries: ContentEntry[]) {
  const base = num(byName(entries, 'ancestry', c.ancestry)?.data.hp)
  const sources = [{ name: c.ancestry ?? 'Ancestry', value: base }]
  const heritage = characterHeritages(c, entries).map(entry => ({
    name: entry.name, value: entry.data.hp !== undefined ? num(entry.data.hp) : HERITAGE_HP[entry.name],
  })).find(entry => entry.value !== undefined)
  const fallback = c.heritage ? HERITAGE_HP[c.heritage] : undefined
  const override = c.ancestry === 'Orc' && c.heritage === 'Hold-Scarred Orc'
    ? { name: 'Hold-Scarred Orc', value: 12 }
    : heritage ?? (c.heritage && fallback !== undefined ? { name: c.heritage, value: fallback } : undefined)
  if (override && override.value !== undefined) {
    const chosen = c.systems.includes('pf2e') && override.name !== c.heritage
      && activeFeatsNamed(c, 'Chosen of Lamashtu').some(feat => feat.choice === override.name)
    sources.push({ name: `${override.name}${chosen ? ' (Chosen of Lamashtu)' : ''}`, value: override.value })
  }
  if (c.systems.includes('pf2e') && activeFeatsNamed(c, 'Unbreakable-er Goblin').length)
    sources.push({ name: 'Unbreakable-er Goblin', value: 20 })
  return { value: sources[sources.length - 1].value, sources }
}

export function ancestryHitPoints(c: Character, entries: ContentEntry[]) {
  return ancestryHitPointBreakdown(c, entries).value
}

export function maxHp(c: Character, entries: ContentEntry[]) {
  const ancestry = ancestryHitPoints(c, entries)
  const cls = num(byName(entries, 'class', c.className)?.data.hp)
  return ancestry + (cls + abilityMod(c.abilities.con)) * c.level
    + hitPointBonuses(c, entries).reduce((total, bonus) => total + bonus.value, 0)
}

export function temporaryHpGrant(c: Character, entries: ContentEntry[]) {
  const form = activeBattleForm(c, entries)
  const rage = c.raging && (c.className === 'Barbarian' || activeFeatsNamed(c, 'Barbarian Dedication').length > 0)
    ? Math.max(0, c.level + abilityMod(c.abilities.con)) : 0
  const grants: { source: string; value: number }[] = []
  const automaticVitalityRank = dailySpellRank(c, entries, 'False Vitality')
  const falseVitalityRank = automaticVitalityRank ?? c.falseVitalityRank
  if ((automaticVitalityRank !== undefined || c.activeSpells?.includes('False Vitality')) && falseVitalityRank !== undefined && Number.isInteger(falseVitalityRank)
    && falseVitalityRank >= 2 && falseVitalityRank <= 10)
    grants.push({ source: 'False Vitality', value: 10 + 3 * (falseVitalityRank - 2) })
  if (isFeatEffectActive(c, 'Heroic Defiance'))
    grants.push({ source: 'Heroic Defiance', value: c.level })
  const platingHp = activePlatings(c).find(plating => plating.name === 'Ablative Armor Plating')
  if (platingHp) grants.push({ source: platingHp.label, value: platingHp.value })
  const mutagenHp = mutagenTemporaryHp(c, entries)
  if (mutagenHp) grants.push(mutagenHp)
  if (activeMutagen(c, entries) && c.className === 'Alchemist' && alchemistFields(c, entries).includes('Mutagenist'))
    grants.push({ source: 'Mutagenist', value: Math.max(0, abilityMod(c.abilities.int)) + Math.floor(c.level / 2) })
  if (c.zealousConvictionRank !== undefined && Number.isInteger(c.zealousConvictionRank)
    && c.zealousConvictionRank >= 6 && c.zealousConvictionRank <= 10)
    grants.push({ source: 'Zealous Conviction', value: c.zealousConvictionRank >= 9 ? 18 : 12 })
  if (tenaciousStanceActive(c, entries))
    grants.push({ source: 'Tenacious Stance', value: Math.max(1, Math.floor(c.level / 2)) })
  if (rage || form?.source === 'Dragon Transformation') {
    grants.push({ source: form?.source === 'Dragon Transformation' ? 'Rage and Dragon Transformation' : 'Rage',
      value: rage + (form?.source === 'Dragon Transformation' ? form.temporaryHp : 0) })
  }
  if (form && form.source !== 'Dragon Transformation' && form.source !== 'Animal Rage' && form.temporaryHp > 0) {
    grants.push({ source: form.source, value: form.temporaryHp })
  }
  const armor = wornArmor(c, entries)
  const forceField = armor && armorUpgradeEntries(c, entries, armor).find(entry => forceFieldStats(entry))
  if (forceField && (armor?.activeForceField || forceFieldAlwaysActive(forceField))) {
    const hitPoints = forceFieldStats(forceField)?.hitPoints
    if (forceField && hitPoints) grants.push({ source: forceField.name, value: hitPoints })
  }
  if (c.systems.includes('sf2e') && c.activeSpells?.includes('Supercharge Armor')
    && knowsSpell(c, entries, 'Supercharge Armor')) {
    const rank = Math.ceil(c.level / 2)
    const hitPoints = rank >= 9 ? 37 : rank >= 7 ? 32 : rank >= 5 ? 26 : 0
    if (hitPoints) grants.push({ source: 'Supercharge Armor', value: hitPoints })
  }
  if (armor && isImmortalBastion(armor.name)) {
    const source = armor.name
    if (armor.immortalSurvivalActive) grants.push({ source: `${source} survival`, value: 100 })
    const armorSource = armorEntry(c, entries, armor.name, armor.id)
    if (armor.entrenchMeleeActive && armorSource && armorProficiencyRank(c, entries, armorSource) > 0)
      grants.push({ source: `${source} Entrench Melee`, value: 10 })
  }
  const value = Math.max(0, ...grants.map(grant => grant.value))
  return value ? { value, grants } : undefined
}

export function hitPointBonuses(c: Character, entries?: ContentEntry[]) {
  const automaticGrants = entries ? automaticFeatGrants(c, entries) : []
  const owned = (name: string) => c.feats.some(feat => feat.name.toLowerCase() === name.toLowerCase() && featTakenLevel(feat) <= c.level)
    || automaticGrants.some(grant => grant.name.toLowerCase() === name.toLowerCase())
  const guardianFeatCount = entries ? c.feats.filter(feat => featTakenLevel(feat) <= c.level
    && archetypesOf(selectedFeatEntry(c, entries, feat.name, feat.sourceId)).includes('Guardian')).length : 0
  const drained = Math.max(conditionValue(c, 'drained'), hasDivineIntercession(c, 'Asmodeus', 'major-curse') ? 4 : 0)
  return [
    ...(drained ? [{ source: 'Drained', value: -drained * Math.max(1, c.level) }] : []),
    ...(activeFeatsNamed(c, 'Thick Hide Mask').length ? [{ source: 'Thick Hide Mask', value: 20 }] : []),
    ...LEVEL_HP_FEATS.flatMap(name => {
      if (c.feats.some(feat => feat.name.toLowerCase() === name.toLowerCase() && featTakenLevel(feat) <= c.level)) {
        return [{ source: name, value: c.level }]
      }
      const grant = automaticGrants.find(feat => feat.name.toLowerCase() === name.toLowerCase())
      return grant ? [{ source: `${name} (${grant.source})`, value: c.level }] : []
    }),
    ...(owned('Guardian Resiliency') && guardianFeatCount
      ? [{ source: 'Guardian Resiliency', value: guardianFeatCount * 3 }] : []),
  ]
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function ancestryLabel(ancestry?: string, heritage?: string, lineage?: string) {
  if (!ancestry) return heritage ?? ''
  if (lineage && ['nephilim', 'fadrim'].includes(heritage?.trim().toLowerCase() ?? '')) heritage = lineage
  if (!heritage) return ancestry
  const includesAncestry = `-${slug(heritage)}-`.includes(`-${slug(ancestry)}-`)
  return includesAncestry ? heritage : `${heritage} ${ancestry}`
}

const FADRIM_LINEAGES = new Set(['Auf Fadrim', 'Trickster Fadrim', 'Warrior Fadrim'])

function fadrimLineage(c: Character) {
  if (!c.systems.includes('pf2e') || c.heritage?.trim().toLowerCase() !== 'fadrim') return undefined
  return c.feats.find(feat => FADRIM_LINEAGES.has(feat.name) && featTakenLevel(feat) <= c.level)?.name
}

export function nephilimLineage(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e') || c.heritage?.trim().toLowerCase() !== 'nephilim') return undefined
  const isLineage = (feat: Character['feats'][number]) => {
    const source = selectedFeatEntry(c, entries, feat.name, feat.sourceId)
    return source ? ['nephilim', 'lineage'].every(required => source.traits.some(trait => trait.toLowerCase() === required))
      : NEPHILIM_LINEAGE_NAMES.has(feat.name)
  }
  return (c.feats.find(feat => featTakenLevel(feat) === 1 && isLineage(feat))
    ?? c.feats.find(feat => NEPHILIM_LINEAGE_NAMES.has(feat.name) && isLineage(feat)))?.name
}

const NEPHILIM_LINEAGE_NAMES = new Set(['Angelkin', 'Lawbringer', 'Musetouched', 'Grimspawn', 'Hellspawn', 'Pitborn', 'Faultspawn',
  'Aeonbound', 'Battleblooded', 'Proteankin'])

export function nephilimLineageLore(c: Character, entries: ContentEntry[]) {
  const lineage = nephilimLineage(c, entries)
  return lineage === 'Musetouched' ? 'Elysium'
    : lineage === 'Pitborn' ? 'Outer Rifts' : undefined
}

export function characterAncestryLabel(c: Character, entries: ContentEntry[]) {
  return ancestryLabel(c.ancestry, c.heritage, nephilimLineage(c, entries) ?? fadrimLineage(c))
}

export const characterSummary = (c: Character, entries: ContentEntry[]) =>
  [characterAncestryLabel(c, entries), classLabel(c, entries), c.level].filter((value) => value !== '').join(' ')

// Best-effort feat category from AoN traits
export function featType(feat: ContentEntry, c: Character) {
  const t = feat.traits.map((x) => x.toLowerCase())
  if (t.includes('general')) return t.includes('skill') ? 'Skill Feat' : 'General Feat'
  if (t.includes('skill')) return 'Skill Feat'
  if (c.ancestry && t.includes(c.ancestry.toLowerCase())) return 'Ancestry Feat'
  if (c.className && t.includes(c.className.toLowerCase())) return 'Class Feat'
  if (t.includes('archetype')) return 'Archetype Feat'
  return 'Feat'
}

export interface SectionProps {
  c: Character
  entries: ContentEntry[]
  save: (patch: Partial<Character>) => void
}

// ---------- Ability boosts ----------

const tokens = (v: unknown) => (typeof v === 'string' ? v.split(',').map((t) => t.trim()).filter(Boolean) : [])
const FREE_BOOST_COUNTS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
}

function ancestryBoosts(v: unknown) {
  return tokens(v).flatMap((token) => {
    const count = /^(one|two|three|four|five|six|\d+) free ability boosts?$/i.exec(token)
    if (!count) return [token]
    const n = FREE_BOOST_COUNTS[count[1].toLowerCase()] ?? Number(count[1])
    return Array.from({ length: n }, () => 'Free')
  })
}

export interface BoostSlot {
  key: string
  label: string
  // Fixed boosts are applied automatically; otherwise the player picks from options (all six when undefined)
  fixed?: Ability
  options?: Ability[]
  group: string
}

export const BOOST_LEVELS = [5, 10, 15, 20]

export function canUseAlternateAncestryBoosts(c: Character, entries: ContentEntry[]) {
  const ancestry = byName(entries, 'ancestry', c.ancestry)
  const boosts = ancestryBoosts(ancestry?.data.attribute)
  return !!ancestry?.systems.includes('pf2e') && boosts.length > 0
    && boosts.filter(boost => /^free$/i.test(boost)).length < 2
}

export function boostSlots(c: Character, entries: ContentEntry[]): BoostSlot[] {
  const slots: BoostSlot[] = []
  const ancestry = byName(entries, 'ancestry', c.ancestry)
  const heritages = characterHeritages(c, entries)
  const boostOverride = heritages.find(heritage => typeof heritage.data.heritage_ability_boosts_override === 'string')
  const freeExclusions = [...new Set(heritages.flatMap(heritage => tokens(heritage.data.heritage_free_boost_exclusions)))]
  const options = (boost: string) => /^free$/i.test(boost) && freeExclusions.length
    ? ABILITIES.filter(ability => !freeExclusions.includes(ABILITY_LABEL[ability])) : undefined
  if (c.alternateAncestryBoosts && canUseAlternateAncestryBoosts(c, entries)) {
    for (let i = 0; i < 2; i++) slots.push({ key: `ancestryAlternate:${i}`, label: 'Ancestry (free)', group: 'ancestry' })
  } else {
    const baseBoosts = ancestryBoosts(boostOverride?.data.heritage_ability_boosts_override ?? ancestry?.data.attribute)
    baseBoosts.map(boost => starfinderHeritageBoost(c,
      swapHeritageAbility(boost, heritages, 'heritage_ability_boost_swaps'))).forEach((t, i) => {
      const fixed = ABILITY_NAMES[t.toLowerCase()]
      slots.push({ key: `ancestry:${i}`, label: fixed ? `Ancestry (${t})` : 'Ancestry (free)', fixed,
        options: fixed ? undefined : options(t), group: 'ancestry' })
    })
    if (!boostOverride) for (const [heritageIndex, heritage] of heritages.entries()) {
      for (const boost of parseAbilities(heritage.data.heritage_ability_boosts)) {
        slots.push({ key: `heritage:${heritageIndex}:boost:${slots.length}`, label: `Heritage (${heritage.name})`,
          fixed: boost, group: 'ancestry' })
      }
    }
  }
  const bg = byName(entries, 'background', c.background)
  if (bg) {
    const opts: Ability[] = (getSettings().studentOfApotheosisStrengthWisdom && bg.systems.includes('pf2e')
      && (bg.data.background_base ?? bg.name) === 'Student of Apotheosis')
      || (getSettings().iconFreeBoosts && bg.systems.includes('sf2e')
        && (bg.data.background_base ?? bg.name) === 'Icon')
      || getSettings().cultistFreeBoosts && (bg.data.background_base ?? bg.name) === 'Cultist'
      ? [] : parseAbilities(bg.data.attribute)
    slots.push({ key: 'background:0', label: 'Background', options: opts.length ? opts : undefined, group: 'background' })
    slots.push({ key: 'background:1', label: 'Background (free)', group: 'background' })
  }
  const klass = byName(entries, 'class', c.className)
  if (klass) {
    const opts = parseAbilities(klass.data.attribute)
    if (c.className === 'Rogue' && rogueRackets(c, entries).includes('Avenger') && !opts.includes('str')) opts.push('str')
    slots.push({
      key: 'class', label: 'Class key attribute', fixed: opts.length === 1 ? opts[0] : undefined,
      options: opts.length > 1 ? opts : undefined, group: 'class',
    })
  }
  for (let i = 0; i < 4; i++) slots.push({ key: `free1:${i}`, label: 'Level 1 free', group: 'free1' })
  for (const l of BOOST_LEVELS) {
    if (c.level >= l) for (let i = 0; i < 4; i++) slots.push({ key: `lvl${l}:${i}`, label: `Level ${l}`, group: `lvl${l}` })
  }
  return slots
}

const starfinderHeritageBoost = (c: Character, boost: string) => {
  if (!c.systems.includes('sf2e')) return boost
  const swaps: Record<string, Record<string, [string, string]>> = {
    Ysoki: { 'Fierce Ysoki': ['Dexterity', 'Strength'] },
    Android: { 'Hellforged Android': ['Dexterity', 'Strength'], 'Electronica Android': ['Intelligence', 'Charisma'] },
  }
  const swap = swaps[c.ancestry ?? '']?.[c.heritage ?? '']
  return swap && boost === swap[0] ? swap[1] : boost
}

const starfinderHeritageFlaw = (c: Character): Ability[] | undefined => {
  if (!c.systems.includes('sf2e')) return undefined
  if (c.ancestry === 'Ysoki' && c.heritage === 'Fierce Ysoki') return ['dex']
  if (c.ancestry === 'Android') return ({ 'Biotech Android': ['con'], 'Electronica Android': ['wis'] } as Record<string, Ability[]>)[c.heritage ?? '']
  return undefined
}

export const ancestryFlaws = (c: Character, entries: ContentEntry[]) => {
  const ancestry = byName(entries, 'ancestry', c.ancestry)
  if (c.alternateAncestryBoosts && canUseAlternateAncestryBoosts(c, entries)) return []
  const heritages = characterHeritages(c, entries)
  const flawOverride = heritages.find(heritage => typeof heritage.data.heritage_ability_flaws_override === 'string')
  const hasParsedFlaws = heritages.some(heritage => heritage.data.heritage_ability_flaw_swaps
    || heritage.data.heritage_ability_flaws || heritage.data.heritage_ability_flaws_override)
  if (!hasParsedFlaws && starfinderHeritageFlaw(c)) return starfinderHeritageFlaw(c)!
  let flaws = parseAbilities(flawOverride?.data.heritage_ability_flaws_override ?? ancestry?.data.attribute_flaw)
  for (const heritage of heritages) {
    flaws = flaws.map(flaw => ABILITY_NAMES[swapHeritageAbility(ABILITY_LABEL[flaw], [heritage],
      'heritage_ability_flaw_swaps').toLowerCase()] ?? flaw)
    flaws.push(...parseAbilities(heritage.data.heritage_ability_flaws))
  }
  return [...new Set(flaws)]
}

function swapHeritageAbility(ability: string, heritages: ContentEntry[], field: string) {
  let result = ability
  for (const heritage of heritages) {
    const swap = String(heritage.data[field] ?? '').split(';').map(pair => pair.split(':').map(value => value.trim()))
      .find(([from, to]) => from && to && from.toLowerCase() === result.toLowerCase())
    if (swap?.[1]) result = swap[1]
  }
  return result
}

// A boost is +2 below 18, otherwise +1
export function computeAbilities(c: Character, entries: ContentEntry[]): Character['abilities'] {
  const out = Object.fromEntries(ABILITIES.map((a) => [a, 10])) as Character['abilities']
  for (const f of ancestryFlaws(c, entries)) out[f] -= 2
  for (const s of boostSlots(c, entries)) {
    const a = s.fixed ?? c.boosts?.[s.key]
    if (a && (!s.options || s.options.includes(a))) out[a] += out[a] < 18 ? 2 : 1
  }
  const apex = activeApexAugmentation(c)
  if (apex) out[apex.ability] = 10 + 2 * Math.max(abilityMod(out[apex.ability]) + 1, 4)
  return out
}

export function divineApexAbilities(c: Character, entries: ContentEntry[]): Character['abilities'] {
  if (!c.systems.includes('pf2e') || !activeFeatsNamed(c, 'Divine Apex').length || activeApexAugmentation(c)) return c.abilities
  const hasApex = c.equipment.some(item => {
    const entry = byName(entries, 'item', item.name)
    const group = equipmentGroupName(entry, item.name, item.group)
    return item.qty > (item.cheekQty ?? 0) && item.equipped !== false
      && WORN_EQUIPMENT_GROUPS.some(worn => worn === group)
      && entry?.traits.some(trait => trait.trim().toLowerCase() === 'apex')
  })
  if (hasApex) return c.abilities
  return { ...c.abilities, wis: 10 + 2 * Math.max(abilityMod(c.abilities.wis) + 1, 4) }
}

export const APEX_AUGMENTATIONS: Record<string, { ability: Ability; skills?: Record<string, number> }> = {
  'Muscle Invigorator': { ability: 'str', skills: { Athletics: 3 } },
  Hypernerves: { ability: 'dex', skills: { Acrobatics: 3 } },
  'Artificial Immortalizer': { ability: 'con' },
  'Cognition Accelerator': { ability: 'int' },
  'Cosmic Connector': { ability: 'wis' },
  'Presence Intensifier': { ability: 'cha', skills: { Diplomacy: 2, Intimidation: 2 } },
}

export const installedApexAugmentations = (c: Character) => c.systems.includes('sf2e')
  ? (c.augmentations ?? []).filter(item => item.slot === 'apex' && APEX_AUGMENTATIONS[item.name]) : []

// Only one installed apex augmentation supplies its attribute increase; the player picks which during daily preparations
export function activeApexAugmentation(c: Character) {
  const installed = installedApexAugmentations(c)
  const chosen = c.apexAugmentationId === 'none' ? undefined
    : installed.find(item => item.id === c.apexAugmentationId) ?? installed[0]
  return chosen && { id: chosen.id, name: chosen.name, ability: APEX_AUGMENTATIONS[chosen.name].ability }
}

export const apexSkillBonus = (c: Character, skill: string) => Math.max(0,
  ...installedApexAugmentations(c).map(item => APEX_AUGMENTATIONS[item.name].skills?.[skill] ?? 0))

// Within a group, boosting the same ability twice is not allowed
export function duplicateBoosts(c: Character, entries: ContentEntry[]) {
  const seen = new Set<string>()
  const dupes = new Set<string>()
  for (const s of boostSlots(c, entries)) {
    const choice = c.boosts?.[s.key]
    const a = s.fixed ?? (choice && (!s.options || s.options.includes(choice)) ? choice : undefined)
    if (!a) continue
    const id = `${s.group}:${a}`
    if (seen.has(id)) dupes.add(s.key)
    seen.add(id)
  }
  return dupes
}

// ---------- Feat slots ----------

export interface PlannedSlot { key: string; category: FeatSlotCategory; displayCategory?: FeatSlotCategory; level: number; maxFeatLevel?: number; grantedBy?: string; grantedOrder?: string; grantedSkill?: string; grantedAncestry?: string; grantedFeat?: string; redundantFeat?: string }

const range = (from: number, to: number, step = 1) => {
  const out: number[] = []
  for (let n = from; n <= to; n += step) out.push(n)
  return out
}

// Standard progression; class-specific bonus feats go through extraSlots
const SLOT_RULES: { category: FeatSlotCategory; levels: number[] }[] = [
  { category: 'ancestry', levels: [1, 5, 9, 13, 17] },
  { category: 'class', levels: [1, ...range(2, 20, 2)] },
  { category: 'skill', levels: range(2, 20, 2) },
  { category: 'general', levels: [3, 7, 11, 15, 19] },
]

// Feats that hand out an extra feat; the slot appears while the granting feat is taken
export const GRANTED_SLOTS: Record<string, { category: FeatSlotCategory; level: number }> = {
  'General Training': { category: 'general', level: 1 },
  'Natural Ambition': { category: 'class', level: 1 },
  'Advanced General Training': { category: 'general', level: 7 },
  'Ancestral Paragon': { category: 'ancestry', level: 1 },
  'Multitalented': { category: 'archetype', level: 2 },
}

type CharacterFeat = Character['feats'][number]
const PATHFINDER_CLASSES = new Set(['Alchemist', 'Animist', 'Barbarian', 'Bard', 'Champion', 'Cleric', 'Commander',
  'Druid', 'Exemplar', 'Fighter', 'Guardian', 'Gunslinger', 'Inventor', 'Investigator', 'Kineticist', 'Magus',
  'Monk', 'Necromancer', 'Oracle', 'Psychic', 'Ranger', 'Rogue', 'Runesmith', 'Sorcerer', 'Summoner',
  'Swashbuckler', 'Thaumaturge', 'Witch', 'Wizard'])
const activeFeatNameCache = new WeakMap<CharacterFeat[], Map<number, Map<string, CharacterFeat[]>>>()

export function mutantestMutation(c: Character, mutation: string) {
  return c.systems.includes('sf2e')
    && activeFeatsNamed(c, 'Mutantest Goblin').some(feat => feat.choice === mutation)
}

export const activeFeatsNamed = (c: Character, name: string) => {
  let levels = activeFeatNameCache.get(c.feats)
  if (!levels) activeFeatNameCache.set(c.feats, levels = new Map())
  let byName = levels.get(c.level)
  if (!byName) {
    byName = new Map()
    for (const feat of c.feats) {
      if (featTakenLevel(feat) > c.level) continue
      for (const selected of [feat, ...(CLASS_FEAT_GRANTS[feat.name] && feat.choice
        ? [{ ...feat, name: feat.choice, sourceId: undefined }] : [])]) {
        const matches = byName.get(selected.name)
        if (matches) matches.push(selected)
        else byName.set(selected.name, [selected])
      }
    }
    if (byName.has('Cunning Trickster Mask') && !byName.has('Conceal Spell')) {
      byName.set('Conceal Spell', byName.get('Cunning Trickster Mask')!.map(feat => ({
        ...feat, name: 'Conceal Spell', sourceId: undefined,
      })))
    }
    levels.set(c.level, byName)
  }
  const active = byName.get(name)?.slice() ?? []
  if (name === 'Dragon Spit') {
    active.push(...c.feats.filter(feat => /^Dragon Spit \((?:Acid|Electricity|Fire|Cold)\)$/.test(feat.name)
      && featTakenLevel(feat) <= c.level))
  }
  if (name === 'Pathfinder Agent Dedication' && c.systems.includes('pf2e')
    && c.className && PATHFINDER_CLASSES.has(c.className) && getSettings().pathfinderAgent && c.level >= 2
    && !active.some(feat => featTakenLevel(feat) <= 2)) {
    return [{ name, type: 'Archetype Feat', level: 2 }]
  }
  const fieldAgentHouseRule = c.className === 'Envoy' && getSettings().envoyFieldAgent
    || c.className === 'Mystic' && getSettings().mysticFieldAgent
    || c.className === 'Mechanic' && getSettings().mechanicFieldAgent
    || c.className === 'Operative' && getSettings().operativeFieldAgent
    || c.className === 'Solarian' && getSettings().solarianFieldAgent
    || c.className === 'Soldier' && getSettings().soldierFieldAgent
    || c.className === 'Technomancer' && getSettings().technomancerFieldAgent
    || c.className === 'Witchwarper' && getSettings().witchwarperFieldAgent
  if (name === 'Starfinder Field Agent Dedication' && c.systems.includes('sf2e')
    && fieldAgentHouseRule && c.level >= 2
    && !active.some(feat => featTakenLevel(feat) <= 2)) {
    return [{ name, type: 'Archetype Feat', level: 2 }]
  }
  return active
}
export const testSubjectAdaptation = (c: Character) =>
  c.level >= 1 && c.systems.includes('sf2e') && c.ancestry === 'Ysoki' && c.heritage === 'Test-Subject Ysoki'
    ? c.testSubjectAdaptation : undefined
export function testSubjectDatajack(c: Character) {
  if (testSubjectAdaptation(c) !== 'Cybernetic Augmentation') return undefined
  if (!getSettings().testSubjectDatajackScaling) return { name: 'Datajack', bonus: 0 }
  return c.level >= 15 ? { name: 'Datajack (Superior)', bonus: 3 }
    : c.level >= 8 ? { name: 'Datajack (Advanced)', bonus: 2 }
    : c.level >= 4 ? { name: 'Datajack (Tactical)', bonus: 1 }
      : { name: 'Datajack (Commercial)', bonus: 0 }
}
export function datajackBonus(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('sf2e')) return undefined
  const bonuses: Record<string, number> = { 'Datajack (Tactical)': 1, 'Datajack (Advanced)': 2, 'Datajack (Superior)': 3 }
  const installed = (c.augmentations ?? []).flatMap(item => {
    const entry = entries.find(candidate => candidate.id === item.entryId && !candidate.deleted
      && candidate.kind === 'item' && candidate.systems.includes('sf2e')
      && candidate.data.item_category === 'Augmentations' && candidate.name === item.name)
    const bonus = entry && bonuses[entry.name]
    return bonus ? [{ name: entry.name, bonus }] : []
  })
  const granted = testSubjectDatajack(c)
  return [...installed, ...(granted ? [granted] : [])].sort((a, b) => b.bonus - a.bonus)[0]
}
export function effectivePilotingInterface(entry: ContentEntry, level: number) {
  if (!/^homebrew:piloting-interface-(?:commercial|tactical|advanced)$/.test(entry.id)) return entry
  const grade = PILOTING_INTERFACES[level >= 17 ? 2 : level >= 11 ? 1 : 0]
  return { ...entry, name: 'Piloting Interface', description: grade.description,
    data: { ...entry.data, piloting_item_bonus: grade.data.piloting_item_bonus } }
}
export function pilotingEquipmentBonus(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('sf2e')) return undefined
  const interfaces = (c.augmentations ?? []).flatMap(item => {
    const entry = entries.find(candidate => candidate.id === item.entryId && !candidate.deleted
      && candidate.kind === 'item' && candidate.systems.includes('sf2e')
      && candidate.data.item_category === 'Augmentations'
      && /^homebrew:piloting-interface-(?:commercial|tactical|advanced)$/.test(candidate.id))
    const value = entry ? Number(effectivePilotingInterface(entry, c.level).data.piloting_item_bonus) : 0
    return entry && Number.isFinite(value) && value > 0
      ? [{ source: item.name, value, tactical: value >= 2, daily: true }] : []
  })
  const armor = wornArmor(c, entries)
  const instruments = armor ? armorUpgradeEntries(c, entries, armor).flatMap(entry => {
    const match = /^Piloting Instruments(?: \((Commercial|Commericial|Tactical|Advanced)\))?$/i.exec(entry.name)
    if (!match) return []
    const grade = match[1]?.toLowerCase()
    const value = grade === 'advanced' ? 3 : grade === 'tactical' ? 2 : 1
    return [{ source: entry.name, value, tactical: value >= 2, daily: false }]
  }) : []
  return [...interfaces, ...instruments].sort((a, b) => b.value - a.value)[0]
}
export function officerEducationSlots(c: Character) {
  let unslotted = 0
  return activeFeatsNamed(c, "Officer's Education").slice(0, 2).map(feat => ({
    key: `officer-education:${feat.slot ?? `unslotted-${unslotted++}`}`,
    level: featTakenLevel(feat),
  }))
}
export function skillMasterySlots(c: Character) {
  if (!c.systems.includes('pf2e')) return []
  return ['Skill Mastery', 'Skill Mastery (Rogue)'].flatMap(name =>
    activeFeatsNamed(c, name).slice(0, 5).map((feat, index) => {
      const id = `${name === 'Skill Mastery' ? 'investigator' : 'rogue'}:${feat.slot ?? `unslotted-${index}`}`
      return { id, level: featTakenLevel(feat), expert: `skill-mastery:expert:${id}`, master: `skill-mastery:master:${id}` }
    }))
}

export function skillMasterySkills(c: Character, entries: ContentEntry[], slotKey: string) {
  const slot = skillMasterySlots(c).find(item => slotKey === `skill:1:skill-mastery:${item.id}`)
  if (!slot) return []
  const character = { ...c, level: Math.min(c.level, slot.level), feats: c.feats.filter(feat => feat.slot !== slotKey) }
  return Object.entries(ranksAt(character, entries, slot.level + 1))
    .filter(([, rank]) => rank >= 2).map(([skill]) => skill)
}

export function skillMasteryOtherKey(key: string) {
  if (key.startsWith('skill-mastery:expert:')) return key.replace('skill-mastery:expert:', 'skill-mastery:master:')
  if (key.startsWith('skill-mastery:master:')) return key.replace('skill-mastery:master:', 'skill-mastery:expert:')
  return undefined
}
export const SIGNIFER_SKILLS = ['Arcana', 'Nature', 'Occultism', 'Religion']
export function signiferExpertSlots(c: Character) {
  const feat = activeFeatsNamed(c, 'Hellknight Signifer Preferment')[0]
  return feat ? [{ key: `signifer-preferment:${feat.slot ?? 'unslotted'}`, level: featTakenLevel(feat), skills: SIGNIFER_SKILLS }] : []
}
export function pathfinderAgentExpertSlots(c: Character) {
  if (!c.systems.includes('pf2e')) return []
  const feat = activeFeatsNamed(c, 'Pathfinder Agent Dedication')[0]
  return feat ? [{ key: 'pathfinder-agent-expert', level: featTakenLevel(feat) }] : []
}
export function augmentationSurgeonExpertSlots(c: Character, entries: ContentEntry[]) {
  return ([['Augmentation Surgeon', 'augmentation-surgeon-expert'], ['Graft Surgeon', 'graft-surgeon-expert']] as const)
    .flatMap(([name, key]) => {
      if (name === 'Augmentation Surgeon' && !c.systems.includes('sf2e')) return []
      const feat = activeFeatsNamed(c, name)[0]
      if (!feat) return []
      const level = featTakenLevel(feat)
      const prior = { ...c, feats: c.feats.filter(candidate => candidate !== feat) }
      return (ranksAt(prior, entries, level).Medicine ?? 0) >= 2 ? [{ key, level }] : []
    })
}
export function greenwatchExpertSlots(c: Character, entries: ContentEntry[], history = c) {
  const feat = c.systems.includes('pf2e') ? activeFeatsNamed(c, 'Greenwatch Initiate')[0] : undefined
  if (!feat) return []
  const level = featTakenLevel(feat)
  const key = 'greenwatch-expert'
  const skillIncreases = { ...c.skillIncreases }
  delete skillIncreases[key]
  const prior = { ...c, level, feats: c.feats.filter(candidate => candidate.name !== 'Greenwatch Initiate'),
    skillIncreases, skillTokenUpgrades: history.skillTokenUpgrades?.filter(purchase => purchase.level <= level
      && !purchase.payment.some(payment => payment === key || payment.startsWith(`${key}~`))) }
  return (ranksAt(prior, entries, level + 1).Survival ?? 0) >= 2 ? [{ key, level }] : []
}
export function normalizePathfinderAgentSkills(c: Character, entries: ContentEntry[]): Character {
  const slot = pathfinderAgentExpertSlots(c)[0]
  if (!slot || Object.prototype.hasOwnProperty.call(c.skillIncreases ?? {}, slot.key)) return c
  const choiceKey = automaticFeatChoiceKey('Pathfinder Agent Dedication', 'Skill')
  const feat = c.feats.find(item => item.name === 'Pathfinder Agent Dedication')
  const choice = c.automaticFeatChoices?.[choiceKey] ?? feat?.choice
  if (!choice) return c
  const withoutLegacy = { ...c, skillIncreases: { ...c.skillIncreases, [slot.key]: '' } }
  if (ranksAt(withoutLegacy, entries, slot.level + 1, false)[choice] !== 1) return c
  const automaticFeatChoices = { ...c.automaticFeatChoices }
  delete automaticFeatChoices[choiceKey]
  return { ...c, automaticFeatChoices, skillIncreases: { ...c.skillIncreases, [slot.key]: choice },
    feats: c.feats.map(item => item === feat ? { ...item, choice: undefined } : item) }
}
export function augmentationLimitSources(c: Character) {
  const count = (name: string) => activeFeatsNamed(c, name).length
  const body = ['Augmented Body', 'Transgnomanist', 'Augmented Dedication']
    .flatMap(name => Array.from({ length: name === 'Augmented Dedication' ? Math.min(count(name), 1) : count(name) }, () => name))
  const mutantBody = c.systems.includes('sf2e') && count('Mutantest Goblin') > 0 && count('Mutanter Goblin') > 0
    && (!getSettings().singleAugmentedBody || body.length === 0)
  const counts = [
    { source: 'Cyborg', value: hasCyborgHeritage(c) ? 4 : 0 },
    { source: 'Augmented Shell', value: 2 * count('Augmented Shell') },
    { source: 'Reconfigurable Frame', value: count('Reconfigurable Frame') },
    { source: 'Easily Augmented', value: count('Easily Augmented') * (c.heritage?.toLowerCase() === 'synthflesh verthani' ? 2 : 1) },
    { source: 'Augmented Dedication', value: count('Augmented Dedication') ? 2 : 0 },
    { source: 'Augmented Perfection', value: 2 * count('Augmented Perfection') },
    { source: 'Augmented Body grades', value: ['Tactical', 'Advanced', 'Superior', 'Elite', 'Ultimate', 'Paragon']
      .filter(grade => count(`Augmented Body (${grade})`) > 0).length },
    ...[...new Set(body)].map(source => ({ source: source === 'Augmented Dedication' ? 'Augmented Body' : source,
      value: (getSettings().singleAugmentedBody ? body.slice(0, 1) : body).filter(name => name === source).length })),
    { source: 'Mutantest Goblin (biotech only)', value: Number(mutantBody) },
    { source: 'Adapted Augmentations', value: count('Adapted Augmentations') },
  ]
  return counts.filter(item => item.value > 0).reduce<{ source: string; value: number }[]>((result, item) => {
    const existing = result.find(source => source.source === item.source)
    if (existing) existing.value += item.value
    else result.push({ ...item })
    return result
  }, [])
}
export function augmentationLimit(c: Character) {
  return 4 + augmentationLimitSources(c).reduce((total, item) => total + item.value, 0)
}
export function augmentationLimitUsed(c: Character) {
  // Saved feat-specific slots now count as ordinary implants.
  const used = (c.augmentations ?? []).filter(item => item.slot !== 'exempt')
  const freeBlade = getSettings().freeSecondBoneBlade && used.filter(item => augmentationFamily(item.name) === 'bone blade').length > 1
  return used.length - (freeBlade ? 1 : 0)
}
export function hasDermalPlating(c: Character) {
  return c.systems.includes('sf2e') && (!!activeFeatsNamed(c, 'Thresher Ko-1 Frame').length
    || (c.augmentations ?? []).some(item => /^dermal plating(?:\s*\([^)]*\))?$/i.test(item.name.trim())))
}
export function augmentationExemption(entry: ContentEntry) {
  if (entry.traits.some(trait => trait.toLowerCase() === 'apex')) return 'apex'
  return /\b(?:this|the) augmentation (?:doesn.t|does not) count (?:against|toward|towards) (?:your|the) (?:total )?implant limit\b/i.test(entry.description)
    ? 'exempt' : undefined
}
const augmentationFamily = (name: string) => isDragonGland(name) ? 'dragon gland' : name.toLowerCase().replace(/\s*\([^)]*\)\s*$/, '')
  .replace(/\s+(?:commercial|commericial|tactical|advanced|superior|elite|major|greater|lesser)$/, '').trim()
export function canInstallAugmentation(c: Character, entry: ContentEntry, slot: string, entries: ContentEntry[] = []) {
  if (entry.kind !== 'item' || entry.deleted || !entry.systems.includes('sf2e')
    || String(entry.data.item_category).toLowerCase() !== 'augmentations') return false
  const family = augmentationFamily(entry.name)
  if (family === 'autorecognition lens'
    && (getSettings().autorecognitionLens || activeFeatsNamed(c, 'Rat Retinal HUD').length > 0)) return false
  if ((c.augmentations ?? []).filter(item => augmentationFamily(item.name) === family).length >= (family === 'bone blade' ? 2 : 1)) return false
  if (augmentationExemption(entry) === 'exempt') return true
  if ((slot !== 'standard' && slot !== 'apex') || augmentationLimitUsed(c) >= augmentationLimit(c)) return false
  const restricted = augmentationLimitSources(c).some(source => source.source === 'Mutantest Goblin (biotech only)')
  if (!restricted || augmentationLimitUsed(c) < augmentationLimit(c) - 1) return true
  const biotech = (candidate?: ContentEntry) => candidate?.traits.some(trait => trait.toLowerCase() === 'biotech')
  return !!biotech(entry) || (c.augmentations ?? []).some(item => item.slot !== 'exempt'
    && biotech(entries.find(candidate => candidate.id === item.entryId)))
}
export function solarianShield(c: Character): OwnedShield | undefined {
  if (!activeFeatsNamed(c, 'Solar Shield').length) return undefined
  return {
    id: 'granted-shield:solarian',
    name: 'Solar Shield',
    hardness: Math.ceil(c.level / 2),
    hp: 5 + 2 * c.level,
    damage: c.solarianShield?.damage ?? 0,
    raised: c.solarianAttunement !== 'Unattuned' && !!c.solarianShield?.raised,
    equipped: c.solarianAttunement !== 'Unattuned',
  }
}
export const CHITINOUS_SHIELD_GRADES: Record<HardlightGrade, { level: number; hardness: number; hp: number }> = {
  Commercial: { level: 0, hardness: 0, hp: 0 },
  Tactical: { level: 5, hardness: 3, hp: 46 },
  Advanced: { level: 8, hardness: 3, hp: 56 },
  Superior: { level: 11, hardness: 3, hp: 68 },
  Elite: { level: 14, hardness: 5, hp: 80 },
  Ultimate: { level: 18, hardness: 6, hp: 100 },
  Paragon: { level: 20, hardness: 7, hp: 120 },
}
export function chitinousShieldGrade(level: number): HardlightGrade {
  return (Object.keys(CHITINOUS_SHIELD_GRADES) as HardlightGrade[]).reduce<HardlightGrade>((best, grade) =>
    CHITINOUS_SHIELD_GRADES[grade].level <= level ? grade : best, 'Commercial')
}
export function chitinousShield(c: Character): OwnedShield | undefined {
  if (!c.systems.includes('sf2e') || !activeFeatsNamed(c, 'Chitinous Shield').length) return undefined
  const saved = c.chitinousShield
  const bonus = CHITINOUS_SHIELD_GRADES[chitinousShieldGrade(c.level)]
  return { id: 'granted-shield:chitinous', name: 'Chitinous Shield', hardness: 4 + bonus.hardness,
    hp: 12 + bonus.hp, damage: saved?.damage ?? 0, raised: !!saved?.raised, equipped: true }
}
export function hardwoodShield(c: Character): OwnedShield | undefined {
  if (!hardwoodHasShield(c)) return undefined
  const increments = Math.floor((c.level - 1) / 3)
  const high = c.level >= 16
  return { id: 'granted-shield:hardwood', name: `Duskwood Shield (${high ? 'High' : 'Standard'}-Grade)`,
    hardness: Math.max(high ? 8 : 5, 3 + increments),
    hp: Math.max(high ? 32 : 20, 12 + 4 * increments),
    damage: c.hardwoodShield?.damage ?? 0, raised: !!c.hardwoodShield?.raised, equipped: c.hardwoodShield?.equipped, reinforcingRune: c.hardwoodShield?.reinforcingRune,
    attachedWeapon: c.hardwoodShield?.attachedWeapon }
}
export const SHIELD_RUNES = {
  Minor: { level: 4, hardness: 3, hp: 44, maxHardness: 8, maxHp: 64 },
  Lesser: { level: 7, hardness: 3, hp: 52, maxHardness: 10, maxHp: 80 },
  Moderate: { level: 10, hardness: 3, hp: 64, maxHardness: 13, maxHp: 104 },
  Greater: { level: 13, hardness: 5, hp: 80, maxHardness: 15, maxHp: 120 },
  Major: { level: 16, hardness: 5, hp: 84, maxHardness: 17, maxHp: 136 },
  Supreme: { level: 19, hardness: 7, hp: 108, maxHardness: 20, maxHp: 160 },
} as const
export function sanguineKlarReinforcing(c: Character, shield: { name?: string }) {
  if (!c.systems.includes('pf2e') || !isSanguineKlar(shield.name) || !getSettings().sanguineKlarReinforcing) return undefined
  return (Object.keys(SHIELD_RUNES) as (keyof typeof SHIELD_RUNES)[]).reverse()
    .find(rank => SHIELD_RUNES[rank].level <= c.level)
}
export function unifiedLegionReinforcing(c: Character, shield: { name?: string }) {
  if (!c.systems.includes('pf2e') || !isUnifiedLegionShield(shield.name) || !getSettings().unifiedLegionEnhancements) return undefined
  return (Object.keys(SHIELD_RUNES) as (keyof typeof SHIELD_RUNES)[]).reverse()
    .find(rank => SHIELD_RUNES[rank].level <= c.level)
}
const INVENTOR_BUCKLER_CATALOG: ContentEntry[] = []
export function inventorBuckler(c: Character): OwnedShield | undefined {
  if (!getSettings().inventorArmorGauntlets || !memoForCharacter(c, INVENTOR_BUCKLER_CATALOG, 'inventorBuckler', 'wornArmor',
    () => ownedArmors(c, INVENTOR_BUCKLER_CATALOG).some(armor => armor.id === INVENTOR_ARMOR_ID && armor.worn))) return undefined
  const automatic = (Object.keys(SHIELD_RUNES) as (keyof typeof SHIELD_RUNES)[])
    .reverse().find(rank => SHIELD_RUNES[rank].level <= c.level)
  const installed = c.inventorBuckler?.reinforcingRune
  return { id: 'granted-shield:inventor', name: 'Gauntlet Buckler', hardness: 3, hp: 6,
    damage: c.inventorBuckler?.damage ?? 0, raised: !!c.inventorBuckler?.raised, equipped: c.inventorBuckler?.equipped,
    reinforcingRune: installed && (!automatic || SHIELD_RUNES[installed].level > SHIELD_RUNES[automatic].level) ? installed : automatic,
    attachedWeapon: c.inventorBuckler?.attachedWeapon }
}
export function myrmidonPhaseShield(c: Character, shield?: OwnedShield) {
  return !!shield && shield.id === c.shield?.id && c.systems.includes('sf2e')
    && /^(?:(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) )?Phase Shield$/i.test(shield.name)
    && /^(?:(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) )?Myrmidon Siegebreaker Plate$/i
      .test(wornArmor(c, [])?.name ?? '')
}
function sanguineKlarAtLevel<T extends { name?: string; hardness: number; hp: number }>(c: Character, shield: T): T {
  if (!c.systems.includes('pf2e') || !isSanguineKlar(shield.name) || !getSettings().sanguineKlarAutoGrade) return shield
  const greater = c.level >= 14
  return { ...shield, name: greater ? 'Sanguine Klar (Greater)' : 'Sanguine Klar',
    hardness: greater ? 13 : 8, hp: greater ? 100 : 64 }
}
export function ownedShields(c: Character): OwnedShield[] {
  let shield = c.shield && sanguineKlarAtLevel(c, myrmidonPhaseShield(c, c.shield) ? { ...c.shield, equipped: true } : c.shield)
  if (shield && isUnifiedLegionShield(shield.name)) shield = { ...shield, name: UNIFIED_LEGION_SHIELD }
  return [shield, hardwoodShield(c), inventorBuckler(c), solarianShield(c), chitinousShield(c)].filter((item): item is OwnedShield => !!item)
}
export function shieldChange(c: Character, shield: OwnedShield,
  patch: Partial<Pick<OwnedShield, 'equipped' | 'raised' | 'takingCover' | 'damage' | 'reinforcingRune' | 'attachedWeapon' | 'unifiedLegionUsed' | 'unifiedLegionArea'>>): Partial<Character> {
  if (shield.id === 'granted-shield:hardwood') return { hardwoodShield: { ...c.hardwoodShield, ...patch } }
  if (shield.id === 'granted-shield:inventor') return { inventorBuckler: { ...c.inventorBuckler, ...patch } }
  if (shield.id === 'granted-shield:solarian') return { solarianShield: { ...c.solarianShield, ...patch } }
  if (shield.id === 'granted-shield:chitinous') return { chitinousShield: { ...c.chitinousShield, ...patch } }
  return { shield: { ...shield, ...patch } }
}
type ShieldStatsInput = Pick<OwnedShield, 'hardness' | 'hp' | 'material' | 'reinforcingRune'> & Partial<Pick<OwnedShield, 'id' | 'name'>>

export function shieldAllowsUpgrades(shield: { name?: string }) {
  return !isScaleOfIgroonShield(shield.name) && !isUnifiedLegionShield(shield.name)
    && !/^(?:(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) )?Phase Shield$|^Solar Shield$/i.test(shield.name ?? '')
}

export function shieldAllowsAttachments(shield: { name?: string }) {
  return !/^(?:(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) )?Phase Shield$|^Solar Shield$/i.test(shield.name ?? '')
}

export const shieldAllowsPlating = (shield: OwnedShield) =>
  shieldAllowsAttachments(shield) && !shieldAttachedWeapon(shield)

export function ablativePlatingChange(c: Character, name: string, active: boolean): Partial<Character> {
  const change = featEffectChange(c, name, active)
  if (name !== 'Ablative Shield Plating') return change
  if (!active) return { ...change, ablativeShieldPlating: undefined }
  const shield = equippedShield(c)
  const plating = ownedPlatings(c).find(item => item.name === name)
  if (!shield || !shieldAllowsPlating(shield) || !plating) {
    throw new Error('Ablative Shield Plating requires owned plating and an equipped shield without another attached item.')
  }
  return { ...change, ablativeShieldPlating: { shieldId: shield.id, remaining: plating.value } }
}

export function shieldTemporaryHp(c: Character, shield: OwnedShield) {
  const plating = activePlatings(c).find(item => item.name === 'Ablative Shield Plating')
  if (!plating || !shieldAllowsPlating(shield)) return undefined
  const state = c.ablativeShieldPlating
  if ((state?.shieldId ?? equippedShield(c)?.id) !== shield.id) return undefined
  return { value: Math.max(0, Math.min(plating.value, state?.remaining ?? plating.value)), source: plating.label }
}

export function shieldDamageChange(c: Character, shield: OwnedShield, damage: number): Partial<Character> {
  if (!Number.isSafeInteger(damage) || damage < 0) throw new Error('Shield damage must be a nonnegative integer.')
  const temporary = shieldTemporaryHp(c, shield)?.value ?? 0
  const absorbed = Math.min(damage, temporary)
  return {
    ...(damage > absorbed ? shieldChange(c, shield, { damage: shield.damage + damage - absorbed }) : {}),
    ...(absorbed > 0 ? { ablativeShieldPlating: { shieldId: shield.id, remaining: temporary - absorbed } } : {}),
  }
}

export function blessedShieldBenefit(c: Character, shield: ShieldStatsInput, entries: ContentEntry[] = []) {
  if (!championBlessings(c).includes('Blessed Shield') || !shield.id || equippedShield(c)?.id !== shield.id) return undefined
  const ranks = Object.keys(SHIELD_RUNES) as (keyof typeof SHIELD_RUNES)[]
  const appropriate = [...ranks].reverse().find(rank => SHIELD_RUNES[rank].level <= c.level) ?? 'Minor'
  const sturdy = /^Sturdy Shield(?: \((Minor|Lesser|Moderate|Greater|Major|Supreme)\))?$/i.exec(shield.name ?? '')
  const sturdyRank = sturdy && ranks.find(rank => rank.toLowerCase() === (sturdy[1] ?? 'Minor').toLowerCase())
  const sturdyLevel = sturdy ? byName(entries, 'item', shield.name)?.level ?? (sturdyRank && SHIELD_RUNES[sturdyRank].level) : undefined
  // Scale of Igroon matches a Supreme sturdy shield (20/160), so it always overlaps the blessing's rune.
  const overlap = !shieldAllowsUpgrades(shield) || shield.reinforcingRune === appropriate
    || sanguineKlarReinforcing(c, shield) === appropriate || sturdyLevel === SHIELD_RUNES[appropriate].level
  return { rune: overlap ? undefined : appropriate, hardness: overlap ? 1 : 0 }
}

export function shieldStats(shield: ShieldStatsInput, c?: Character, entries: ContentEntry[] = []) {
  if (c) shield = sanguineKlarAtLevel(c, shield)
  const named = shield.name ? makeNamedShieldEntry(entries, shield.name) : undefined
  const material = shieldAllowsUpgrades(shield) && !isSanguineKlar(shield.name) ? shield.material : undefined
  const klar = scaleOfIgroonName(shield.name) === SCALE_OF_IGROON_KLAR
  const hardness = klar ? 10 : Math.max(material?.hardness ?? shield.hardness, num(named?.data.hardness))
  const hp = klar ? 118 : Math.max(material?.hp ?? shield.hp, num(named?.data.hp))
  const blessing = c && blessedShieldBenefit(c, shield, entries)
  const purchased = shieldAllowsUpgrades(shield) && shield.reinforcingRune && SHIELD_RUNES[shield.reinforcingRune]
  const automatic = c && (sanguineKlarReinforcing(c, shield) ?? unifiedLegionReinforcing(c, shield))
  const grantedRanks = [blessing?.rune, automatic].filter((rank): rank is keyof typeof SHIELD_RUNES => !!rank)
  const granted = grantedRanks.map(rank => SHIELD_RUNES[rank]).sort((a, b) => b.level - a.level)[0]
  const rune = granted && (!purchased || granted.level > purchased.level) ? granted : purchased
  return {
    hardness: (rune ? Math.max(hardness, Math.min(hardness + rune.hardness, rune.maxHardness)) : hardness) + (blessing?.hardness ?? 0),
    hp: rune ? Math.max(hp, Math.min(hp + rune.hp, rune.maxHp)) : hp,
  }
}
export function shieldMaterialOptions(entries: ContentEntry[], shield: OwnedShield, systems: Character['systems']) {
  if (!shieldAllowsUpgrades(shield) || isSanguineKlar(shield.name)) return []
  const type = /tower shield/i.test(shield.name) ? 'Tower Shield' : /buckler/i.test(shield.name) ? 'Buckler' : 'Shield'
  return entries.filter(entry => entry.kind === 'item' && !entry.deleted && entry.systems.some(system => systems.includes(system))
    && entry.data.item_subcategory === 'Precious Material Shields'
    && /^.+? (Tower Shield|Buckler|Shield) \((?:Low|Standard|High)-Grade\)$/.exec(entry.name)?.[1] === type)
    .sort((a, b) => a.name.localeCompare(b.name))
}
export function shieldMaterial(entry: ContentEntry): NonNullable<OwnedShield['material']> {
  const stats = /Hardness\s+(\d+).*?\bHP\s+(\d+)/i.exec(entry.description)
  return stats ? { name: entry.name, hardness: Number(stats[1]), hp: Number(stats[2]) } : { name: entry.name }
}
export function equippedOtherShield(c: Character) {
  const shields = ownedShields(c)
  const linked = shields.find(shield => myrmidonPhaseShield(c, shield))
  if (linked) return linked
  const generated = shields.find(shield => shield.id !== c.shield?.id && !['granted-shield:chitinous', 'granted-shield:solarian'].includes(shield.id)
    && (shield.equipped ?? !c.shield))
  return generated ? generated
    : c.shield && c.shield.equipped !== false ? shields.find(shield => shield.id === c.shield?.id)
      : shields.find(shield => shield.id === 'granted-shield:chitinous')
}
export function equippedShield(c: Character) {
  const solar = solarianShield(c)
  return solar?.equipped && solar.raised ? solar : equippedOtherShield(c) ?? (solar?.equipped ? solar : undefined)
}
export function shieldEquipChange(c: Character, shield: OwnedShield, equipped: boolean): Partial<Character> {
  if ((['granted-shield:chitinous', 'granted-shield:solarian'].includes(shield.id) || myrmidonPhaseShield(c, shield)) && !equipped) return {}
  const previous = equippedShield(c)?.id
  const change: Partial<Character> = {}
  for (const current of [shield, ...ownedShields(c).filter(item => item.id !== shield.id)]) {
    const active = current.id === shield.id ? equipped : !equipped && current.id === previous
    Object.assign(change, shieldChange(c, current, { ...(['granted-shield:chitinous', 'granted-shield:solarian'].includes(current.id) ? {} : { equipped: active }),
      ...(!active ? { raised: false, takingCover: false } : {}) }))
  }
  return change
}
export function shieldCoverAcBonus(entries: ContentEntry[], shield: OwnedShield) {
  if (/\btower shield\b/i.test(shield.name) || /\bfortress shield\b/i.test(shield.name)) return 4
  const description = shieldEntry(entries, shield.name)?.description ?? ''
  const match = /(?:take cover[^.\n]*\+(\d+)[^.\n]*(?:bonus|AC)|\+(\d+)[^.\n]*(?:bonus|AC)[^.\n]*take cover)/i.exec(description)
  return match ? Number(match[1] ?? match[2]) : 0
}
export function raisedShieldBonus(c: Character, entries: ContentEntry[]) {
  const shield = equippedShield(c)
  if (!shield) return 0
  const entry = shieldEntry(entries, shield.name)
  const bonus = num(entry?.data.ac)
  const normal = bonus > 0 ? bonus : shield.name === 'Solar Shield' || isBucklerShield(shield.name) ? 1 : 2
  const elegant = isBucklerShield(shield.name) && normal === 1 && activeFeatsNamed(c, 'Elegant Buckler').length ? 1 : 0
  return normal + elegant
}
export function shieldAcBonus(c: Character, entries: ContentEntry[]) {
  const shield = equippedShield(c)
  if (!shield) return 0
  const cover = shieldRaised(c) && (shield.takingCover || activeFeatsNamed(c, 'Great Shield Mastery').length > 0)
    ? shieldCoverAcBonus(entries, shield) : 0
  return Math.max(raisedShieldBonus(c, entries), cover)
}
export const isBucklerShield = (name: string) => /buckler/i.test(name)
export function shieldRaiseLabel(shield?: OwnedShield) {
  return shield?.id === 'granted-shield:solarian' ? 'Raise Solar Shield'
    : shield?.id === 'granted-shield:chitinous' ? 'Raise Chitinous Shield'
      : shield && isKlarShield(shield.name) ? 'Raise Klar'
        : shield && isBucklerShield(shield.name) ? 'Raise Buckler' : 'Raise Shield'
}
export function showParryControl(c: Character, shield?: OwnedShield) {
  // Keep an existing active parry accessible so it can be cleared.
  return shield?.id !== 'granted-shield:solarian' || !!c.parrying
}
export function shieldRaisedChange(c: Character, raised: boolean, entries?: ContentEntry[], target?: OwnedShield): Partial<Character> {
  const shield = target ?? equippedShield(c)
  if (!shield) return {}
  if (shield.id === 'granted-shield:solarian' ? !solarianShield(c)?.equipped
    : target && equippedOtherShield(c)?.id !== shield.id) return {}
  if (raised && entries && !canRaiseShield(c, entries, shield)) return {}
  const change = shieldChange(c, shield, { raised, ...(!raised ? { takingCover: false } : {}) })
  if (raised) for (const other of ownedShields(c)) {
    if (other.id !== shield.id && other.raised) Object.assign(change, shieldChange(c, other, { raised: false, takingCover: false }))
  }
  return change
}
export const shieldParagonActive = (c: Character) => !!equippedShield(c) && activeFeatsNamed(c, 'Shield Paragon').length > 0
export const shieldGuardStanceActive = (c: Character) => !!equippedShield(c) && c.activeStance === "Paragon's Guard"
  && activeFeatsNamed(c, "Paragon's Guard").length > 0
export const isKlarShield = (name?: string) => !!name && /\bklar\b/i.test(name)
export function canUseThunderAndFang(c: Character) {
  const shield = equippedShield(c)
  if (!c.systems.includes('pf2e') || !shield || !isKlarShield(shield.name)
    || !activeFeatsNamed(c, 'Thunder and Fang').length) return false
  const { hp } = shieldStats(shield, c)
  if (hp > 0 && shield.damage >= hp - Math.floor(hp / 2)) return false
  return c.weapons ? c.weapons.some(weapon => /^(?:earthbreaker|faultline hammer)$/i.test(weapon.name)
    && !weapon.attachedTo && !weapon.stowed && !weapon.cheekStored && weapon.handsHeld !== 2)
    : c.equipment.some(item => /^(?:earthbreaker|faultline hammer)$/i.test(item.name) && item.qty > (item.cheekQty ?? 0))
}
export const thunderAndFangActive = (c: Character) =>
  c.activeStance === 'Thunder and Fang' && canUseThunderAndFang(c)
export const shieldAlwaysRaisedSource = (c: Character) => shieldParagonActive(c) ? 'Shield Paragon'
  : shieldGuardStanceActive(c) ? "Paragon's Guard" : thunderAndFangActive(c) ? 'Thunder and Fang' : undefined
export const shieldRaised = (c: Character) => !!equippedShield(c) && (!!equippedShield(c)?.raised || !!shieldAlwaysRaisedSource(c))
export const unifiedLegionAllyAcBonus = (c: Character, entries: ContentEntry[]) =>
  isUnifiedLegionShield(equippedShield(c)?.name) && shieldRaised(c) ? raisedShieldBonus(c, entries) : 0
export function sneakAttackerFeature(c: Character): ContentEntry | undefined {
  const feat = c.systems.includes('pf2e') && c.className !== 'Rogue' ? activeFeatsNamed(c, 'Sneak Attacker')[0] : undefined
  if (!feat) return undefined
  return { id: 'sneak-attacker-feature', systems: ['pf2e'], kind: 'classFeature', source: 'official',
    name: 'Sneak Attack', level: featTakenLevel(feat), traits: [], data: {}, effects: [], updatedAt: 0,
    description: `Against an off-guard creature, an agile or finesse melee weapon or unarmed attack, or a ranged weapon or unarmed attack, deals an extra ${c.level >= 6 ? '1d6' : '1d4'} precision damage. A thrown melee weapon must also be agile or finesse.` }
}
export const sneakAttackLocked = (c: Character) => c.systems.includes('pf2e') && c.className !== 'Rogue' && c.level >= 6
  && activeFeatsNamed(c, 'Sneak Attacker').length > 0 && activeFeatsNamed(c, 'Sly Striker').length > 0
export const isFeatEffectActive = (c: Character, name: string) =>
  !!activeFeatsNamed(c, name).length && (!!c.activeFeatEffects?.includes(name)
    || name === 'Sneak Attacker' && sneakAttackLocked(c)
    || name === 'Favored Terrain' && !!activeFeatsNamed(c, 'Terrain Master').length)

export function featEffectChange(c: Character, name: string, active: boolean) {
  return { activeFeatEffects: [...(c.activeFeatEffects ?? []).filter((effect) => effect !== name), ...(active ? [name] : [])],
    ...(name === 'Verdant Metamorphosis' && active ? { activeSpells: (c.activeSpells ?? [])
      .filter(spell => !BATTLE_FORM_SPELLS.has(spell) && spell !== 'Untamed Form'), giantStature: undefined, dragonTransformation: undefined,
      animalRageForm: false, armors: withoutSnakeSwarm(c) } : {}) }
}
// House rules grant level-2 dedications in locked slots.
export const HOMEBREW_DEDICATIONS = [
  { setting: 'rangerSnarecrafter', className: 'Ranger', name: 'Snarecrafter Dedication', slot: 'archetype:2:g99', replacesFreeArchetype: true },
  { setting: 'championCavalier', className: 'Champion', name: 'Cavalier Dedication', slot: 'archetype:2:g98', replacesFreeArchetype: true },
  { setting: 'druidCavalier', className: 'Druid', name: 'Cavalier Dedication', slot: 'archetype:2:g97', replacesFreeArchetype: true },
  { setting: 'rangerCavalier', className: 'Ranger', name: 'Cavalier Dedication', slot: 'archetype:2:g96', replacesFreeArchetype: false },
  { setting: 'rangerBeastmaster', className: 'Ranger', name: 'Beastmaster Dedication', slot: 'archetype:2:g95', replacesFreeArchetype: false },
  { setting: 'championBeastmaster', className: 'Champion', name: 'Beastmaster Dedication', slot: 'archetype:2:g94', replacesFreeArchetype: true },
  { setting: 'commanderBeastmaster', className: 'Commander', name: 'Beastmaster Dedication', slot: 'archetype:2:g93', replacesFreeArchetype: true },
  { setting: 'druidBeastmaster', className: 'Druid', name: 'Beastmaster Dedication', slot: 'archetype:2:g92', replacesFreeArchetype: true },
  { setting: 'commanderCavalier', className: 'Commander', name: 'Cavalier Dedication', slot: 'archetype:2:g91', replacesFreeArchetype: true },
  { setting: 'bardAnimalTrainer', className: 'Bard', name: 'Animal Trainer Dedication', slot: 'archetype:2:g90', replacesFreeArchetype: true },
  { setting: 'bardBeastmaster', className: 'Bard', name: 'Beastmaster Dedication', slot: 'archetype:2:g89', replacesFreeArchetype: true },
  { setting: 'bardCavalier', className: 'Bard', name: 'Cavalier Dedication', slot: 'archetype:2:g88', replacesFreeArchetype: true },
  { setting: 'orcTattooedHistorian', ancestry: 'Orc', name: 'Tattooed Historian Dedication', slot: 'archetype:2:g87', replacesFreeArchetype: false },
  { setting: 'dwarfStalwartDefender', ancestry: 'Dwarf', name: 'Stalwart Defender Dedication', slot: 'archetype:2:g86', replacesFreeArchetype: false },
  { setting: 'commanderCaptain', className: 'Commander', name: 'Captain Dedication', slot: 'archetype:2:g85', replacesFreeArchetype: false },
  { setting: 'soldierGrenadier', className: 'Soldier', name: 'Grenadier Dedication', slot: 'archetype:2:g84', replacesFreeArchetype: false },
  { setting: 'soldierAugmented', className: 'Soldier', name: 'Augmented Dedication', slot: 'archetype:2:g105', replacesFreeArchetype: false },
  { setting: 'druidGrafted', className: 'Druid', name: 'Grafted Dedication', slot: 'archetype:2:g110', replacesFreeArchetype: false },
  { setting: 'rangerGrafted', className: 'Ranger', name: 'Grafted Dedication', slot: 'archetype:2:g111', replacesFreeArchetype: false },
  { setting: 'rangerTattooed', className: 'Ranger', name: 'Tattooed Dedication', slot: 'archetype:2:g113', replacesFreeArchetype: false },
  { setting: 'barbarianTattooed', className: 'Barbarian', name: 'Tattooed Dedication', slot: 'archetype:2:g114', replacesFreeArchetype: false },
  { setting: 'barbarianGrafted', className: 'Barbarian', name: 'Grafted Dedication', slot: 'archetype:2:g112', replacesFreeArchetype: false },
  { setting: 'alchemistGrafted', className: 'Alchemist', name: 'Grafted Dedication', slot: 'archetype:2:g108', replacesFreeArchetype: false },
  { setting: 'alchemistAugmented', className: 'Alchemist', name: 'Augmented Dedication', slot: 'archetype:2:g106', replacesFreeArchetype: false },
  { setting: 'witchwarperAugmented', className: 'Witchwarper', name: 'Augmented Dedication', slot: 'archetype:2:g107', replacesFreeArchetype: false },
  { setting: 'envoyAugmented', className: 'Envoy', name: 'Augmented Dedication', slot: 'archetype:2:g102', replacesFreeArchetype: false },
  { setting: 'mechanicAugmented', className: 'Mechanic', name: 'Augmented Dedication', slot: 'archetype:2:g83', replacesFreeArchetype: false },
  { setting: 'mechanicGrafted', className: 'Mechanic', system: 'sf2e', name: 'Grafted Dedication', slot: 'archetype:2:g109', replacesFreeArchetype: false },
  { setting: 'mechanicGrenadier', className: 'Mechanic', name: 'Grenadier Dedication', slot: 'archetype:2:g100', replacesFreeArchetype: false },
  { setting: 'technomancerGrenadier', className: 'Technomancer', name: 'Grenadier Dedication', slot: 'archetype:2:g101', replacesFreeArchetype: false },
  { setting: 'technomancerJunkomancer', className: 'Technomancer', name: 'Junkomancer Dedication', slot: 'archetype:2:g103', replacesFreeArchetype: false },
  { setting: 'solarianShieldAce', className: 'Solarian', name: 'Shield Ace Dedication', slot: 'archetype:2:g104', replacesFreeArchetype: false },
  { setting: 'technomancerAugmented', className: 'Technomancer', name: 'Augmented Dedication', slot: 'archetype:2:g82', replacesFreeArchetype: false },
  { setting: 'androidAugmented', ancestry: 'Android', system: 'sf2e', name: 'Augmented Dedication',
    slot: 'archetype:2:g80', replacesFreeArchetype: false },
  { setting: 'mysticXenoDruid', className: 'Mystic', tradition: 'Primal', name: 'Xeno Druid Dedication',
    slot: 'archetype:2:g81', replacesFreeArchetype: false },
] as const
export const homebrewDedication = (slot: string) => HOMEBREW_DEDICATIONS.find((d) => d.slot === slot)
export const activeHomebrewDedications = (c: Character) =>
  HOMEBREW_DEDICATIONS.filter((d) => getSettings()[d.setting] && c.level >= 2
    && (!('system' in d) || c.systems.includes(d.system))
    && (!['envoyAugmented', 'soldierAugmented', 'alchemistAugmented', 'witchwarperAugmented'].includes(d.setting) || c.systems.includes('sf2e')
      && !(c.ancestry === 'Android' && getSettings().androidAugmented))
    && (!['rangerTattooed', 'barbarianTattooed'].includes(d.setting) || !(c.ancestry === 'Orc' && getSettings().orcTattooedHistorian))
    && ('className' in d ? c.className === d.className
      : c.ancestry === d.ancestry && c.systems.includes('system' in d ? d.system : 'pf2e'))
    && (!('tradition' in d) || c.systems.includes('sf2e')
      && STARFINDER_MYSTIC_TRADITIONS[c.subclass ?? ''] === d.tradition))
export const isGrantedSlot = (key: string) => /:g\d+$/.test(key) || key.startsWith('class:1:order-explorer:')
  || key === 'class:1:fury-instinct'
  || key.startsWith('skill:1:investigator-skillful-lessons:')
  || key.startsWith('skill:1:operative-specialization:') || key.startsWith('skill:1:versatile-operative:')
  || key === 'class:1:operative-sniper' || key.startsWith('class:1:versatile-operative-sniper:')
  || key.startsWith('ancestry:1:warblood-vesk:')
  || key.startsWith('skill:1:versatile-rogue:') || key.startsWith('skill:1:versatile-investigator:')
  || key.startsWith('skill:1:exceptional-artisan:')
  || key.startsWith('skill:1:natural-performer:') || key.startsWith('skill:1:pitborn:') || key.startsWith('skill:1:captain:')
  || key.startsWith('skill:1:rogue-dedication:')
  || key.startsWith('skill:1:skill-mastery:')
  || key.startsWith('skill:1:mechanic-ingenuity:')
  || key.startsWith('archetype:1:eldritch-trickster:') || key.startsWith('general:1:officer-education:')
  || key.startsWith('general:1:social-chameleon:') || key.startsWith('ancestry:1:social-chameleon:')
  || key.startsWith('general:1:cultural-adaptability:') || key.startsWith('ancestry:1:cultural-adaptability:')
  || key.startsWith('ancestry:1:scion-of-many-planes:')
  || key === 'ancestry:1:in-another-life' || key === 'ancestry:1:elders-deeds'
  || key === 'general:1:direwolf-bonded' || key === 'skill:1:scholar' || key.startsWith('skill:1:background:')
  || key === TORAG_BOON_FEAT_SLOT || key.includes(':redundant:')

export const mechanicIngenuitySlots = (c: Character) =>
  c.className === 'Mechanic' && c.systems.includes('sf2e')
    ? [3, 7, 15].filter(level => level <= c.level).map(level => ({ key: `mechanic-ingenuity:${level}`, level }))
    : []

const OPERATIVE_SPECIALIZATION_SKILLS: Record<string, string> = {
  Ghost: 'Deception', Infiltrator: 'Computers', Skirmisher: 'Acrobatics', Sniper: 'Stealth', Striker: 'Athletics',
}
const operativeSpecializationSkill = (c: Character) => c.className === 'Operative' && c.systems.includes('sf2e')
  ? OPERATIVE_SPECIALIZATION_SKILLS[c.subclass ?? ''] : undefined

function hasOperativeSniper(c: Character, entries: ContentEntry[], minLevel = 1) {
  return operativeSpecializations(c, entries).some(({ entry, level }) => entry.name === 'Sniper' && c.level >= Math.max(minLevel, level))
}

function hasOperativeStriker(c: Character, entries: ContentEntry[]) {
  return operativeSpecializations(c, entries).some(({ entry, level }) => entry.name === 'Striker' && c.level >= level)
}

function operativeSpecializations(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('sf2e') || c.className !== 'Operative' || c.level < 1) return []
  const options = subclassOptions({ ...c, className: 'Operative' }, entries)
  const specializations = new Map<string, number>()
  const primary = selectedSubclass(c, entries)
  if (primary) specializations.set(primary, 1)
  for (const feat of activeFeatsNamed(c, 'Versatile Operative')) {
    if (feat.choice && options.some(entry => entry.name === feat.choice))
      specializations.set(feat.choice, featTakenLevel(feat))
  }
  return [...specializations].flatMap(([name, level]) => {
    const entry = options.find(option => option.name === name)
    return entry ? [{ entry, level }] : []
  })
}

const STARFINDER_HERITAGE_SKILLS: Record<string, string> = {
  'Akitonian Ysoki': 'Crafting', 'Shipborn Ysoki': 'Piloting', 'Listener Ysoki': 'Occultism',
  'Artificial Scion Android': 'Computers', 'Biotech Android': 'Nature', 'Electronica Android': 'Performance',
  'Replicant Android': 'Deception', 'Frilled Vesk': 'Intimidation',
}

function heritageSkillGrants(c: Character, entries: ContentEntry[]) {
  if (c.level < 1) return []
  const skills = characterHeritages(c, entries).flatMap(heritage =>
    typeof heritage.data.grants_skill === 'string' ? [heritage.data.grants_skill] : [])
  if (isSkilledHuman(c) && c.skilledHumanSkill) skills.push(c.skilledHumanSkill)
  if (c.systems.includes('pf2e') && activeFeatsNamed(c, 'Svetocher').length) skills.push('Diplomacy')
  if (c.systems.includes('sf2e') && c.heritage && STARFINDER_HERITAGE_SKILLS[c.heritage]) {
    skills.push(STARFINDER_HERITAGE_SKILLS[c.heritage])
  }
  return [...new Set(skills)]
}

export function plannedSlots(c: Character, entries: ContentEntry[] = []): PlannedSlot[] {
  const classArchetype = selectedClassArchetype(c, entries)
  const thesis = selectedArcaneThesis(c)
  const extraMetamagic = thesis !== 'Metamagical Experimentation' && hasArcaneThesis(c, 'Metamagical Experimentation')
  const fury = barbarianInstinct(c, entries) === 'fury'
  const base: FeatSlot[] = [
    ...SLOT_RULES.flatMap((r) => (r.category === 'skill' && c.systems.includes('pf2e') && c.className === 'Rogue'
      ? range(1, 20) : r.levels).map((level) => ({ category: r.category, level, count: 1 }))),
    ...(getSettings().freeArchetype ? [{ category: 'archetype' as const, levels: range(2, 20, 2) }].flatMap((r) => r.levels.map((level) => ({ category: r.category, level, count: level === 2 && activeHomebrewDedications(c).some(rule => rule.replacesFreeArchetype) ? 0 : 1 }))) : []),
    ...c.extraSlots,
    ...(isWarriorOfLegend(c) || selectedClassArchetype(c, entries)?.name === 'Avenger' ? [{ category: 'class' as const, level: 2, count: 1 }] : []),
    ...(thesis === 'Metamagical Experimentation' ? [{ category: 'class' as const, level: 1, count: 1 }] : []),
  ]
  const slots: PlannedSlot[] = []
  const counters = new Map<string, number>()
  const groupOrder = new Map<string, number>()
  if (c.level >= 1 && c.systems.includes('sf2e') && c.ancestry === 'Vesk' && c.heritage === 'Warblood Vesk') {
    for (let i = 0; i < 2; i++) slots.push({ key: `ancestry:1:warblood-vesk:${i}`,
      category: 'ancestry', level: 1, grantedBy: 'Warblood Vesk', grantedFeat: 'Brutal Anatomy' })
  }
  for (const s of base.filter((b) => b.level <= c.level)) {
    for (let i = 0; i < s.count; i++) {
      const id = `${s.category}:${s.level}`
      if (!groupOrder.has(id)) groupOrder.set(id, groupOrder.size)
      const n = counters.get(id) ?? 0
      counters.set(id, n + 1)
      const key = `${id}:${n}`
      const archetype = s.category === 'class' && s.level === 2 && n === 0 ? classArchetype : undefined
      const selection = s.category === 'class' && classArchetype
        ? c.feats.find(feat => feat.slot === key) : undefined
      const selectedEntry = selection
        ? selectedFeatEntry(c, entries, selection.name, selection.sourceId) : undefined
      const selectedClassArchetypeFeat = !!classArchetype && !!selectedEntry
        && archetypesOf(selectedEntry).includes(classArchetype.name)
      slots.push({ key, category: s.category, level: s.level,
        ...(archetype && ['Avenger', 'Spellshot', 'Vindicator', 'Warrior of Legend'].includes(archetype.name)
          || selectedClassArchetypeFeat && classArchetype?.name !== 'Vindicator'
          ? { displayCategory: 'archetype' as const } : {}),
        ...(archetype ? { grantedBy: archetype.name, grantedFeat: `${archetype.name} Dedication` } : {}) })
    }
    if (extraMetamagic) {
      const feat = c.feats.find(feat => feat.name === VERSATILE_THESIS_FEAT.name && feat.choice === 'Metamagical Experimentation'
        && featTakenLevel(feat) <= c.level)!
      const level = featTakenLevel(feat)
      if (!groupOrder.has(`class:${level}`)) groupOrder.set(`class:${level}`, groupOrder.size)
      slots.push({ key: 'class:1:versatile-thesis-metamagic', category: 'class', level, maxFeatLevel: 1, grantedBy: 'Versatile Thesis' })
    }
    if (fury) {
      if (!groupOrder.has('class:1')) groupOrder.set('class:1', groupOrder.size)
      slots.push({ key: 'class:1:fury-instinct', category: 'class', level: 1, maxFeatLevel: 1, grantedBy: 'Fury Instinct' })
    }
  }
  if (classArchetype?.name === 'Bloodrager' && getSettings().bloodragerClassFeat && c.level >= 2) {
    slots.push({ key: 'class:2:bloodrager', category: 'class', level: 2, grantedBy: 'Bloodrager' })
  }
  if (getSettings().cyberbornTestSubjectFeat && c.background === 'Cyberborn'
    && c.ancestry === 'Ysoki' && c.heritage === 'Test-Subject Ysoki' && hasCyborgHeritage(c)) {
    if (!groupOrder.has('general:1')) groupOrder.set('general:1', groupOrder.size)
    slots.push({ key: 'general:1:cyberborn-test-subject', category: 'general', level: 1,
      maxFeatLevel: 1, grantedBy: 'Cyberborn Test-Subject' })
  }
  if (c.systems.includes('pf2e') && c.className === 'Investigator') {
    for (const level of range(3, 19, 2).filter(level => level <= c.level)) {
      if (!groupOrder.has(`skill:${level}`)) groupOrder.set(`skill:${level}`, groupOrder.size)
      slots.push({ key: `skill:1:investigator-skillful-lessons:${level}`, category: 'skill', level,
        grantedBy: "Investigator's Skillful Lessons" })
    }
  }
  if ((c.background === 'Direwolf Bonded' || c.background === 'Griffon Bonded') && c.level >= 1) {
    if (!groupOrder.has('general:1')) groupOrder.set('general:1', groupOrder.size)
    slots.push({ key: 'general:1:direwolf-bonded', category: 'general', level: 1,
      grantedBy: c.background, grantedFeat: 'Canny Acumen' })
  }
  const background = byName(entries, 'background', c.background)
  if ((c.background === 'Scholar' || background?.data.background_base === 'Scholar') && c.level >= 1) {
    if (!groupOrder.has('skill:1')) groupOrder.set('skill:1', groupOrder.size)
    slots.push({ key: 'skill:1:scholar', category: 'skill', level: 1,
      grantedBy: c.background, grantedFeat: 'Assurance' })
  }
  if (background && c.level >= 1) {
    for (const name of tokens(background.data.feat)) {
      if (c.systems.includes('pf2e') && ['Pathfinder Hopeful', 'Returned'].includes(background.name) && name === 'Additional Lore') continue
      if (c.systems.includes('pf2e') && background.name === 'Nomad' && name === 'Assurance') continue
      if (slots.some(slot => slot.grantedBy === c.background && slot.grantedFeat === name)) continue
      const feat = entries.find(entry => entry.kind === 'feat' && !entry.deleted && entry.name === name
        && entry.systems.some(system => c.systems.includes(system)))
      if (!['Assurance', 'Terrain Expertise'].includes(name) && feat?.data.repeatable !== true && !background.data[`background_choice_${name}`]) continue
      if (!groupOrder.has('skill:1')) groupOrder.set('skill:1', groupOrder.size)
      slots.push({ key: `skill:1:background:${encodeURIComponent(background.name)}:${encodeURIComponent(name)}`,
        category: 'skill', level: 1, grantedBy: background.name, grantedFeat: name })
    }
  }
  if (c.level >= 1 && hasDivineIntercession(c, 'Torag', 'moderate-boon')) {
    if (!groupOrder.has('ancestry:1')) groupOrder.set('ancestry:1', groupOrder.size)
    slots.push({ key: TORAG_BOON_FEAT_SLOT, category: 'ancestry', level: 1, maxFeatLevel: 1,
      grantedBy: 'Torag (Moderate Boon)', grantedAncestry: 'Dwarf' })
  }
  if (c.systems.includes('pf2e') && activeFeatsNamed(c, "Inscribed with Elders' Deeds").length) {
    if (!groupOrder.has('ancestry:1')) groupOrder.set('ancestry:1', groupOrder.size)
    slots.push({ key: 'ancestry:1:elders-deeds', category: 'ancestry', level: 1, grantedBy: "Inscribed with Elders' Deeds" })
  }
  Object.entries(GRANTED_SLOTS).forEach(([name, g], i) => {
    const grantingFeat = c.feats.find((f) => f.name === name)
    if (!grantingFeat) return
    const limited = name === 'Advanced General Training' || name === 'Ancestral Paragon' || name === 'Multitalented' || name === 'Natural Ambition'
    const level = limited ? featTakenLevel(grantingFeat) : g.level
    if (level > c.level) return
    const id = `${g.category}:${name === 'Multitalented' ? level : g.level}`
    const group = `${g.category}:${level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    // Keep saved granted-feat selections attached to their original slot key.
    slots.push({ key: `${id}:g${i}`, category: g.category, level, ...(limited ? { maxFeatLevel: g.level } : {}),
      ...(name === 'Multitalented' ? { grantedBy: name } : {}) })
  })
  let unslottedExplorer = 0
  for (const feat of c.feats) {
    if (feat.name !== 'Order Explorer') continue
    const identity = feat.slot ?? `unslotted-${unslottedExplorer++}`
    const level = featTakenLevel(feat)
    const order = normalizeDruidOrder(feat.choice)
    if (c.className !== 'Druid' || level > c.level || !order || !Object.hasOwn(DRUID_ORDERS, order)) continue
    const group = `class:${level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push({ key: `class:1:order-explorer:${identity}`, category: 'class', level, maxFeatLevel: 1,
      grantedBy: 'Order Explorer', grantedOrder: order })
  }
  for (const grant of officerEducationSlots(c)) {
    const group = `general:${grant.level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push({ key: `general:1:${grant.key}`, category: 'general', level: grant.level, grantedBy: "Officer's Education" })
  }
  for (const grant of mechanicIngenuitySlots(c)) {
    const group = `skill:${grant.level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push({ key: `skill:1:${grant.key}`, category: 'skill', level: grant.level, grantedBy: "Mechanic's Ingenuity" })
  }
  if (c.className === 'Operative' && c.systems.includes('sf2e')) {
    const skill = operativeSpecializationSkill(c)
    if (skill) for (const level of [1, 3, 7, 15].filter(level => level <= c.level)) {
      const group = `skill:${level}`
      if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
      slots.push({ key: `skill:1:operative-specialization:${level}`, category: 'skill', level,
        grantedBy: "Operative's Specialization", grantedSkill: skill })
    }
    if (c.subclass === 'Sniper') {
      slots.push({ key: 'class:1:operative-sniper', category: 'class', level: 1, maxFeatLevel: 1, grantedBy: 'Sniper' })
    }
    const usedSpecializations = new Set([selectedSubclass(c, entries)])
    for (const feat of activeFeatsNamed(c, 'Versatile Operative')) {
      const identity = feat.slot ?? `unslotted-${c.feats.indexOf(feat)}`
      const level = featTakenLevel(feat)
      const specialization = feat.choice && subclassOptions({ ...c, className: 'Operative' }, entries)
        .find(entry => entry.name === feat.choice)
      if (!specialization || usedSpecializations.has(specialization.name)) continue
      usedSpecializations.add(specialization.name)
      const grantedSkill = tokens(specialization.data.skill)[0]
      if (grantedSkill) {
        const group = `skill:${level}`
        if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
        slots.push({ key: `skill:1:versatile-operative:${identity}`, category: 'skill', level,
          grantedBy: 'Versatile Operative', grantedSkill })
      }
      if (specialization.name === 'Sniper') {
        const group = `class:${level}`
        if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
        slots.push({ key: `class:1:versatile-operative-sniper:${identity}`, category: 'class', level,
          maxFeatLevel: 1, grantedBy: 'Sniper' })
      }
    }
  }
  for (const [name, slug] of [['Social Chameleon', 'social-chameleon'], ['Cultural Adaptability', 'cultural-adaptability']] as const) {
    let unslotted = 0
    for (const feat of activeFeatsNamed(c, name)) {
      const identity = feat.slot ?? `unslotted-${unslotted++}`
      const level = featTakenLevel(feat)
      const generalKey = `general:1:${slug}:${identity}`
      const adopted = c.feats.find(feat => feat.slot === generalKey && feat.name === 'Adopted Ancestry')
      const existingChoices = [...new Set(activeFeatsNamed(c, 'Adopted Ancestry').flatMap(feat => feat.choice ? [feat.choice] : []))]
      const adoptedChoice = adopted?.choice ?? (existingChoices.length === 1 ? existingChoices[0] : undefined)
      for (const category of ['general', 'ancestry'] as const) {
        const group = `${category}:${level}`
        if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
        slots.push({ key: `${category}:1:${slug}:${identity}`, category, level, maxFeatLevel: 1,
          grantedBy: name, ...(category === 'ancestry' ? { grantedAncestry: adoptedChoice } : {}) })
      }
    }
  }
  if (c.systems.includes('sf2e')) for (const feat of activeFeatsNamed(c, 'Adopted Overlords')) {
    const level = featTakenLevel(feat)
    const group = `ancestry:${level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push({ key: 'ancestry:1:adopted-overlords', category: 'ancestry', level, maxFeatLevel: 1,
      grantedBy: 'Adopted Overlords', grantedAncestry: 'Vesk' })
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'In Another Life').length) {
    const group = `ancestry:${c.level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push({ key: 'ancestry:1:in-another-life', category: 'ancestry', level: c.level, grantedBy: 'In Another Life' })
  }
  for (const feat of c.feats) {
    if (feat.name !== 'Exceptional Artisan' || !feat.choice || featTakenLevel(feat) > c.level) continue
    const level = featTakenLevel(feat)
    const group = `skill:${level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push({ key: `skill:1:exceptional-artisan:${feat.slot ?? 'unslotted'}`, category: 'skill', level,
      grantedBy: 'Exceptional Artisan', grantedSkill: feat.choice })
  }
  for (const feat of activeFeatsNamed(c, 'Natural Performer')) {
    if (!c.systems.includes('pf2e')) continue
    const level = featTakenLevel(feat)
    const group = `skill:${level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push({ key: `skill:1:natural-performer:${feat.slot ?? 'unslotted'}`, category: 'skill', level,
      maxFeatLevel: 1, grantedBy: 'Natural Performer', grantedSkill: 'Performance' })
  }
  for (const feat of activeFeatsNamed(c, 'Captain Dedication')) {
    if (!c.systems.includes('pf2e')) continue
    const level = featTakenLevel(feat)
    const group = `skill:${level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push({ key: `skill:1:captain:${feat.slot ?? 'unslotted'}`, category: 'skill', level,
      maxFeatLevel: 1, grantedBy: 'Captain Dedication' })
  }
  for (const feat of activeFeatsNamed(c, 'Rogue Dedication')) {
    if (!c.systems.includes('pf2e')) continue
    const level = featTakenLevel(feat)
    const group = `skill:${level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push({ key: `skill:1:rogue-dedication:${feat.slot ?? 'unslotted'}`, category: 'skill', level,
      grantedBy: 'Rogue Dedication' })
  }
  for (const mastery of skillMasterySlots(c)) {
    const group = `skill:${mastery.level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push({ key: `skill:1:skill-mastery:${mastery.id}`, category: 'skill', level: mastery.level,
      grantedBy: 'Skill Mastery' })
  }
  for (const feat of activeFeatsNamed(c, 'Pitborn')) {
    if (!c.systems.includes('pf2e')) continue
    const level = featTakenLevel(feat)
    const group = `skill:${level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push({ key: `skill:1:pitborn:${feat.slot ?? 'unslotted'}`, category: 'skill', level,
      maxFeatLevel: 1, grantedBy: 'Pitborn', grantedSkill: 'Athletics' })
  }
  if (c.systems.includes('pf2e') && c.heritage?.trim().toLowerCase() === 'ancient elf') {
    if (!groupOrder.has('archetype:1')) groupOrder.set('archetype:1', groupOrder.size)
    slots.push({ key: 'archetype:1:ancient-elf:primary', category: 'archetype', level: 1,
      maxFeatLevel: 2, grantedBy: 'Ancient Elf' })
  }
  for (const feat of activeFeatsNamed(c, 'Elf Atavism').concat(activeFeatsNamed(c, 'Elven Atavism'))) {
    if (!c.systems.includes('pf2e') || feat.choice !== 'Ancient Elf' || c.heritage?.trim().toLowerCase() === 'ancient elf') continue
    const level = featTakenLevel(feat)
    if (!groupOrder.has(`archetype:${level}`)) groupOrder.set(`archetype:${level}`, groupOrder.size)
    slots.push({ key: `archetype:1:ancient-elf:${feat.slot ?? 'unslotted'}`, category: 'archetype', level,
      maxFeatLevel: 2, grantedBy: 'Ancient Elf' })
  }
  for (const [name, system] of [['Scion of Many Planes', 'pf2e'], ['Corpsefolk Scion', 'sf2e']] as const) {
    for (const feat of activeFeatsNamed(c, name)) {
      if (!c.systems.includes(system)) continue
      const level = featTakenLevel(feat)
      const group = `ancestry:${level}`
      if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
      slots.push({ key: `ancestry:1:${name.toLowerCase().replaceAll(' ', '-')}:${feat.slot ?? 'unslotted'}`,
        category: 'ancestry', level, grantedBy: name })
    }
  }
  const takenRackets = new Set([selectedSubclass(c)])
  for (const feat of c.feats.filter(feat => feat.name === 'Versatile Racket').sort((a, b) => featTakenLevel(a) - featTakenLevel(b))) {
    const identity = feat.slot ?? `unslotted-${c.feats.indexOf(feat)}`
    const level = featTakenLevel(feat)
    if (c.className !== 'Rogue' || level > c.level || !feat.choice || takenRackets.has(feat.choice)
      || !ROGUE_RACKETS.some(racket => racket === feat.choice)) continue
    takenRackets.add(feat.choice)
    if (feat.choice === 'Eldritch Trickster') {
      if (!groupOrder.has(`archetype:${level}`)) groupOrder.set(`archetype:${level}`, groupOrder.size)
      slots.push({ key: `archetype:1:eldritch-trickster:${identity}`, category: 'archetype', level,
        maxFeatLevel: 2, grantedBy: 'Eldritch Trickster' })
    }
  }
  let unslottedInvestigator = 0
  const takenMethodologies = new Set([selectedSubclass(c)])
  for (const feat of c.feats.filter(feat => feat.name === 'Versatile Investigator').sort((a, b) => featTakenLevel(a) - featTakenLevel(b))) {
    const identity = feat.slot ?? `unslotted-${unslottedInvestigator++}`
    const level = featTakenLevel(feat)
    if (c.className !== 'Investigator' || level > c.level || !feat.choice || takenMethodologies.has(feat.choice)
      || !subclassOptions({ ...c, className: 'Investigator' }, entries).some(method => method.name === feat.choice)) continue
    takenMethodologies.add(feat.choice)
    if (!INVESTIGATOR_METHODS_WITH_SKILL_FEATS.has(feat.choice)) {
      const group = `skill:${level}`
      if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
      slots.push({ key: `skill:1:versatile-investigator:${identity}`, category: 'skill', level, grantedBy: 'Versatile Investigator' })
    }
  }
  if (c.className === 'Rogue' && c.level >= 1 && selectedSubclass(c) === 'Eldritch Trickster') {
    if (!groupOrder.has('archetype:1')) groupOrder.set('archetype:1', groupOrder.size)
    slots.push({ key: 'archetype:1:eldritch-trickster:primary', category: 'archetype', level: 1,
      maxFeatLevel: 2, grantedBy: 'Eldritch Trickster' })
  }
  for (const d of activeHomebrewDedications(c)) {
    if (!groupOrder.has('archetype:2')) groupOrder.set('archetype:2', groupOrder.size)
    slots.push({ key: d.slot, category: 'archetype', level: 2 })
  }
  for (const slot of redundantFeatSlots(c, entries, slots)) {
    const group = `${slot.category}:${slot.level}`
    if (!groupOrder.has(group)) groupOrder.set(group, groupOrder.size)
    slots.push(slot)
  }
  const visible = slots.filter((slot) => !c.dismissedFeatSlots?.includes(slot.key) || slot.key === 'skill:4:0' || homebrewDedication(slot.key) || !!slot.grantedFeat || !!slot.redundantFeat
    || slot.grantedBy === 'Eldritch Trickster' || slot.grantedBy === 'Ancient Elf' || slot.grantedBy === 'Order Explorer'
    || slot.grantedBy === "Officer's Education" || slot.grantedBy === "Mechanic's Ingenuity" || ['Social Chameleon', 'Cultural Adaptability'].includes(slot.grantedBy ?? '')
    || slot.grantedBy === 'Natural Performer' || slot.grantedBy === 'Pitborn' || slot.grantedBy === 'Scion of Many Planes' || slot.grantedBy === 'Corpsefolk Scion' || slot.grantedBy === 'In Another Life' || slot.grantedBy === "Operative's Specialization"
    || slot.grantedBy === 'Versatile Operative' || slot.grantedBy === 'Versatile Thesis' || slot.grantedBy === 'Sniper' || slot.grantedBy === 'Cyberborn Test-Subject' || !!slot.grantedAncestry)
  const visibleGroups = new Set(visible.map(slot => `${slot.category}:${slot.level}`))
  for (const slot of slots) {
    const group = `${slot.category}:${slot.level}`
    if (!visibleGroups.has(group)) {
      visible.push(slot)
      visibleGroups.add(group)
    }
  }
  const augmentedBodySlots = new Set(c.feats.filter(feat => feat.name === 'Augmented Body').map(feat => feat.slot))
  return visible.map(slot => slot.category === 'skill' && augmentedBodySlots.has(slot.key)
    ? { ...slot, displayCategory: 'general' as const } : slot).sort((a, b) => a.level - b.level
    || (groupOrder.get(`${a.category}:${a.level}`) ?? 0) - (groupOrder.get(`${b.category}:${b.level}`) ?? 0))
}

export function hasRemainingFeatSelections(c: Character, entries: ContentEntry[] = []): boolean {
  const selected = new Set(c.feats.map(feat => feat.slot))
  const skipped = new Set(c.skippedFeatSlots ?? [])
  return plannedSlots(c, entries).some(slot => !selected.has(slot.key) && !skipped.has(slot.key))
}

function redundantFeatSlots(c: Character, entries: ContentEntry[], slots: PlannedSlot[]): PlannedSlot[] {
  if (!entries.length) return []
  // Replacement selections grant their normal benefits, but cannot create more replacement slots.
  const feats = c.feats.filter(feat => !feat.slot?.includes(':redundant:'))
  const character = feats.length === c.feats.length ? c : { ...c, feats }
  const background = characterBackground(entries, c)
  const fixedSlots = new Set(slots.filter(slot => slot.grantedFeat).map(slot => slot.key))
  const counts = new Map<string, number>()
  const grants = automaticFeatGrants(character, entries).map(grant => {
    const identity = `${grant.source}:${grant.level}:${grant.name}:${grant.choice ?? ''}`
    const index = counts.get(identity) ?? 0
    counts.set(identity, index + 1)
    return { ...grant, identity: `grant:${identity}:${index}`, granted: true }
  })
  const featsByName = featByName(entries)
  const occurrences: {
    name: string; source: string; level: number; identity: string; granted: boolean
    category: 'skill' | 'general'; featName: string
  }[] = []
  for (const occurrence of [
    ...character.feats.filter(feat => !feat.slot || !fixedSlots.has(feat.slot)).map((feat, index) => ({
      name: feat.name, source: feat.name, level: featTakenLevel(feat),
      identity: `selection:${feat.slot ?? index}`, granted: false,
    })),
    ...[...new Set(tokens(background?.data.feat))].map(name => ({
      name, source: background!.name, level: 1, identity: `background:${background!.id}:${name}`, granted: true,
    })),
    ...grants,
  ]) {
    if (!(occurrence.level <= c.level)) continue
    const feat = featsByName.get(occurrence.name)
    if (!feat || feat.deleted || !feat.systems.some(system => c.systems.includes(system)) || feat.data.repeatable === true) continue
    const type = featType(feat, c)
    const category = type === 'Skill Feat' ? 'skill' as const : type === 'General Feat' ? 'general' as const : undefined
    if (category) occurrences.push({ ...occurrence, category, featName: feat.name })
  }
  occurrences.sort((a, b) => a.level - b.level || Number(a.granted) - Number(b.granted) || a.identity.localeCompare(b.identity))
  const seen = new Set<string>()
  const replacements: PlannedSlot[] = []
  for (const occurrence of occurrences) {
    if (seen.has(occurrence.featName) && occurrence.granted) replacements.push({
      key: `${occurrence.category}:${occurrence.level}:redundant:${encodeURIComponent(occurrence.identity)}`,
      category: occurrence.category, level: occurrence.level, grantedBy: occurrence.source, redundantFeat: occurrence.featName,
      ...(occurrence.source === 'Palewatch Initiate' ? { grantedSkill: 'Religion' }
        : occurrence.source === 'Broken Hand Technique' && occurrence.name === 'Titan Wrestler' ? { grantedSkill: 'Athletics' }
        : occurrence.source === 'Rugged Survivalist' && occurrence.name === 'Forager' ? { grantedSkill: 'Survival' } : {}),
    })
    seen.add(occurrence.featName)
  }
  return replacements
}

const archetypeCache = new WeakMap<ContentEntry, { source: unknown; names: string[] }>()
const NO_ARCHETYPES: string[] = []
// Memoized per entry; callers treat the result as read-only
export const archetypesOf = (e?: ContentEntry): string[] => {
  const a = e?.data.archetype
  if (a === undefined || a === '') return NO_ARCHETYPES
  const cached = archetypeCache.get(e!)
  if (cached && cached.source === a) return cached.names
  const names = (Array.isArray(a) ? a : typeof a === 'string' ? a.split(',') : [])
    .flatMap((name) => typeof name === 'string' && name.trim()
      ? [name.trim().toLowerCase() === 'warrior of legend' ? 'Warrior of Legend' : name.trim()] : [])
  archetypeCache.set(e!, { source: a, names })
  return names
}
const dedicationTraitCache = new WeakMap<string[], boolean>()
const isDedication = (e?: ContentEntry) => {
  if (!e) return false
  let result = dedicationTraitCache.get(e.traits)
  if (result === undefined) {
    result = e.traits.some((t) => t.toLowerCase() === 'dedication')
    dedicationTraitCache.set(e.traits, result)
  }
  return result
}
const dedicationArchetypes = (e: ContentEntry) => e.name === 'Spellshot Dedication'
  ? [...new Set([...archetypesOf(e), 'Wizard'])]
  : archetypesOf(e)

const dedicationOptionsCache = new WeakMap<ContentEntry[], {
  available: ContentEntry[]; missing: Map<string, string[]>
}>()
function missingDedicationOptions(entries: ContentEntry[], archetypes: string[]) {
  let cache = dedicationOptionsCache.get(entries)
  if (!cache) {
    cache = { available: entries.filter(entry => entry.kind === 'feat' && !entry.deleted && isDedication(entry)),
      missing: new Map() }
    dedicationOptionsCache.set(entries, cache)
  }
  const key = archetypes.join('|')
  let missing = cache.missing.get(key)
  if (!missing) {
    const names = [...new Set(cache.available.filter(dedication =>
      dedicationArchetypes(dedication).some(name => archetypes.includes(name))).map(dedication => dedication.name))]
    missing = [names.length ? names.join(' or ') : `${archetypes.join(' or ')} Dedication`]
    cache.missing.set(key, missing)
  }
  return [...missing]
}

// Archetype rules: other archetype feats need that archetype's Dedication, and a new Dedication needs
// two other feats from every Dedication already taken
function archetypePrerequisites(c: Character, entries: ContentEntry[], slotKey: string, asArchetype: boolean, ignoreDedicationLock = false) {
  const selected = c.feats.filter((f) => f.slot !== slotKey).flatMap((f) => {
    const entry = byName(entries, 'feat', f.name)
    if (!entry) return []
    const directTrait = isDirectDedicationClassFeat(c, entry, f.slot)
      ? entry.traits.find(trait => directClassTraits.has(trait.toLowerCase())
        && c.feats.some(feat => feat.name.toLowerCase() === `${trait.toLowerCase()} dedication`
          || trait.toLowerCase() === 'wizard' && feat.name === 'Spellshot Dedication'))
      : undefined
    const names = [...archetypesOf(entry), ...(directTrait ? [directTrait] : [])]
    return names.length ? [{ entry: directTrait ? { ...entry, data: { ...entry.data, archetype: names.join(', ') } } : entry, feat: f }] : []
  })
  const granted = ['Starfinder Field Agent Dedication', 'Pathfinder Agent Dedication'].flatMap(name => activeFeatsNamed(c, name))
    .filter(feat => !c.feats.includes(feat)).flatMap(feat => {
      const entry = byName(entries, 'feat', feat.name)
      return entry && isDedication(entry) && archetypesOf(entry).length ? [{ entry, feat }] : []
    })
  const taken = [...selected, ...granted]
  const dedications = taken.filter(({ entry }) => isDedication(entry))
  const dedicationNames = new Set(dedications.flatMap(({ entry }) => dedicationArchetypes(entry)))
  const exemptSlots = new Set<string>(activeHomebrewDedications(c).map(rule => rule.slot))
  const hasDedication = (e: ContentEntry) => {
    const archetypes = archetypesOf(e)
    return !archetypes.length || isDedication(e) || archetypes.some(name => dedicationNames.has(name))
  }
  const missing = (e: ContentEntry) => {
    const archetypes = archetypesOf(e)
    if (!archetypes.length || !asArchetype && !e.traits.some((t) => t.toLowerCase() === 'archetype')) return []
    const shares = (entry: ContentEntry, names = archetypes) =>
      (isDedication(entry) ? dedicationArchetypes(entry) : archetypesOf(entry)).some((name) => names.includes(name))
    if (!isDedication(e)) {
      if (archetypes.some(name => dedicationNames.has(name))) return []
      return missingDedicationOptions(entries, archetypes)
    }
    if (ignoreDedicationLock || getSettings().ignoreArchetypeFeatMinimums) return []
    return dedications.flatMap(({ entry: dedication, feat }) => {
      if (shares(dedication)) return []
      if (feat.slot && exemptSlots.has(feat.slot) && homebrewDedication(feat.slot)?.name === feat.name) return []
      const needed = 2 - taken.filter(({ entry }) => !isDedication(entry) && shares(entry, archetypesOf(dedication))).length
      return needed > 0 ? [`${needed} more ${archetypesOf(dedication).join(' or ')} archetype feat${needed === 1 ? '' : 's'} before another dedication`] : []
    })
  }
  return { hasDedication, missing }
}

// Feats sitting in a slot that no longer exists at the current level (e.g. a Free Archetype slot taken over by a
// house rule). Slots above the character's level are kept so lowering the level is reversible.
export const isReplacedNomadAssurance = (c: Character, feat: Character['feats'][number]) =>
  c.systems.includes('pf2e') && c.background === 'Nomad' && feat.slot === 'skill:1:background:Nomad:Assurance'
  && feat.name === 'Assurance' && (!feat.choice || feat.choice === 'Survival')

export function unslottedFeats(c: Character, entries: ContentEntry[] = [], slots = plannedSlots(c, entries)) {
  const keys = new Set(slots.map((s) => s.key))
  return c.feats.filter((f) => f.slot && !keys.has(f.slot) && featTakenLevel(f) <= c.level
    && !isReplacedNomadAssurance(c, f))
}

// Archetype feats whose archetype's Dedication isn't taken (e.g. the Dedication was removed or never picked)
export function orphanedArchetypeFeats(c: Character, entries: ContentEntry[]) {
  const ancestryTraits = ancestryFeatTraits(c)
  const info = c.feats.map(f => ({ f, sources: featPrerequisiteSources(entries, {
    ...c, name: f.name, category: f.slot?.split(':')[0] ?? f.type.toLowerCase().split(' ')[0],
    ancestryTraits,
  }) }))
  const provided = ['Starfinder Field Agent Dedication', 'Pathfinder Agent Dedication'].flatMap(name => activeFeatsNamed(c, name))
    .filter(feat => !c.feats.includes(feat)).flatMap(feat => {
      const entry = byName(entries, 'feat', feat.name)
      return entry && isDedication(entry) ? dedicationArchetypes(entry) : []
    })
  const dedications = new Set([
    ...info.flatMap(({ sources }) => sources.flatMap(e => isDedication(e) ? dedicationArchetypes(e) : [])),
    ...provided,
  ])
  return info.filter(({ f, sources }) => sources.length > 0 && sources.every(e => !isGuardianSharedClassFeat(c, e, f.slot)
    && !isDirectDedicationClassFeat(c, e, f.slot)
    && !isDedication(e) && archetypesOf(e).length
    && (e.traits.some(t => t.toLowerCase() === 'archetype') || f.slot?.startsWith('archetype:'))
    && !archetypesOf(e).some(name => dedications.has(name))))
    .map(({ f }) => f)
}

function isGuardianSharedClassFeat(c: Character, entry: ContentEntry, slotKey?: string) {
  return c.systems.includes('pf2e') && c.className === 'Guardian' && !!slotKey?.startsWith('class:')
    && entry.systems.includes('pf2e') && entry.traits.some(trait => trait.toLowerCase() === 'guardian')
    && ['Mighty Bulwark', 'Shield Salvation'].includes(entry.name)
}

function isDirectDedicationClassFeat(c: Character, entry: ContentEntry, slotKey?: string) {
  return !!slotKey?.startsWith('archetype:') && !entry.traits.some(trait => /^(archetype|dedication)$/i.test(trait))
    && entry.traits.some(trait => directClassTraits.has(trait.toLowerCase()) && c.feats.some(feat => feat.slot !== slotKey
      && (feat.name.toLowerCase() === `${trait.toLowerCase()} dedication`
        || trait.toLowerCase() === 'wizard' && feat.name === 'Spellshot Dedication')))
}

// Feats only, with lowercased traits, cached per entries array so each picker render skips the full scan
const featNameCache = new WeakMap<ContentEntry[], Map<string, ContentEntry>>()
export function featByName(entries: ContentEntry[]) {
  let map = featNameCache.get(entries)
  if (!map) {
    map = new Map()
    for (const e of entries) if (e.kind === 'feat' && !map.has(e.name)) map.set(e.name, e)
    const jousting = map.get('Living Weapon Jousting')
    if (jousting && !map.has('Living Weapon Joust')) map.set('Living Weapon Joust', jousting)
    const warrior = map.get('Warrior Of Legend Dedication')
    if (warrior && !map.has('Warrior of Legend Dedication')) map.set('Warrior of Legend Dedication', warrior)
    featNameCache.set(entries, map)
  }
  return map
}
// Verified shared rules; these core-book copies differ in prose, examples, or cross-references.
const SHARED_SKILL_FEATS: Readonly<Record<string, string>> = Object.fromEntries([
  [5119, '761-arcane-sense'], [5123, '766-bargain-hunter'], [6472, '2679-dirty-trick'],
  [5193, '859-quick-coercion'], [5195, '861-quick-identification'], [3495, '1043-stitch-flesh'],
  [5221, '891-survey-wildlife'], [5228, '900-train-animal'], [5229, '901-trick-magic-item'],
  [5235, '907-virtuosic-performer'], [5122, '765-automatic-knowledge'], [5135, '780-communal-crafting'],
  [5136, '781-confabulator'], [5178, '839-magical-crafting'], [5179, '2688-magical-shorthand'],
  [5207, '875-robust-recovery'], [6459, '2669-aerobatics-mastery'], [5151, '808-foil-senses'],
  [5211, '880-shameless-request'], [5167, '827-legendary-codebreaker'], [5171, '831-legendary-performer'],
  [5172, '832-legendary-professional'], [5173, '833-legendary-sneak'], [5231, '902-unified-theory'],
].flatMap(([pf, sf]) => [[`aon:pf2e:feat-${pf}`, `shared:${sf}`], [`aon:sf2e:feats--${sf}`, `shared:${sf}`]]))

function featEquivalence(entry: ContentEntry, ancestries: Set<string>) {
  const sharedSkill = entry.source === 'official' && entry.traits.some(trait => trait.toLowerCase() === 'skill')
  const sharedRules = sharedSkill ? SHARED_SKILL_FEATS[entry.id] : undefined
  const normalize = (text: string) => text.toLowerCase().replace(/[\u2019\u2018]/g, "'").replace(/\s+/g, ' ').trim()
  const lowered = (sharedSkill ? entry.comparisonRules ?? entry.description : entry.description).split(/\n\s*---\s*\n/).at(-1)!.toLowerCase()
    .replace(/[\u2019\u2018]/g, "'").replace(/\b(you|they|we)'ve\b/g, '$1 have').replace(/\b(you|they|we)'re\b/g, '$1 are')
    .replace(/\bthat's\b/g, 'that is').replace(/\(such as [^)]*\)/g, '')
  // Linear-time cut of the trailing "X leads to..." sentence; the equivalent regex is quadratic on long text
  const leads = lowered.indexOf(' leads to...')
  const rules = (leads < 0 ? lowered : lowered.slice(0, Math.max(lowered.lastIndexOf('.', leads - 1), lowered.lastIndexOf('\n', leads - 1)) + 1))
    .replace(/[^a-z0-9]+/g, ' ').trim()
  const data = Object.entries(entry.data).filter(([key]) => !['url', 'sourceBook'].includes(key))
    .map(([key, value]) => {
      if (!sharedSkill || typeof value !== 'string') return [key, value] as const
      let normalized = normalize(value)
      if (key === 'skill') normalized = [...new Set(value.split(',').map(normalize))].sort().join(', ')
      if (key === 'prerequisite') {
        normalized = normalized.replace(/;/g, ',')
        const rank = /^(trained|expert|master|legendary) in /.exec(normalized)?.[0]
        if (rank) normalized = normalized.replace(new RegExp(`(, |\\bor )${rank}`, 'g'), '$1')
      }
      return [key, normalized] as const
    }).sort(([a], [b]) => a.localeCompare(b))
  const traits = [...new Set(entry.traits.map(trait => trait.toLowerCase())
    .filter(trait => trait !== 'ancestry' && !ancestries.has(trait)
      && !(sharedRules && entry.name === 'Train Animal' && ['downtime', 'manipulate'].includes(trait))))].sort()
  return JSON.stringify([entry.source, entry.name.toLowerCase(), entry.level, traits, data, sharedRules ?? rules, entry.effects, entry.spellGrants ?? []])
}

const featIndexCache = new WeakMap<ContentEntry[], { entry: ContentEntry; traits: Set<string>; equivalence: string }[]>()
const featTraitIndexCache = new WeakMap<ContentEntry[], Map<string, ReturnType<typeof featIndex>>>()
const archetypeFeatIndexCache = new WeakMap<ContentEntry[], ReturnType<typeof featIndex>>()
function featIndex(entries: ContentEntry[]) {
  let index = featIndexCache.get(entries)
  if (!index) {
    const ancestries = new Set(entries.filter(entry => ['ancestry', 'heritage'].includes(entry.kind)).map(entry => entry.name.toLowerCase()))
    index = entries.filter((e) => e.kind === 'feat' && !e.deleted)
      .map(entry => ({ entry, name: featDisplayName(entry) }))
      .sort((a, b) => a.entry.level - b.entry.level || a.name.localeCompare(b.name)).map(({ entry }) => {
      let equivalence: string | undefined
      return { entry, traits: new Set(entry.traits.map((t) => t.toLowerCase())),
        get equivalence() { return equivalence ??= featEquivalence(entry, ancestries) } }
    })
    featIndexCache.set(entries, index)
  }
  return index
}

function featsWithTrait(entries: ContentEntry[], trait: string) {
  let traits = featTraitIndexCache.get(entries)
  if (!traits) {
    traits = new Map()
    featTraitIndexCache.set(entries, traits)
  }
  let matches = traits.get(trait)
  if (!matches) {
    matches = featIndex(entries).filter(feat => feat.traits.has(trait))
    if (traits.size >= 64) traits.delete(traits.keys().next().value!)
    traits.set(trait, matches)
  }
  return matches
}

function archetypeFeats(entries: ContentEntry[]) {
  let matches = archetypeFeatIndexCache.get(entries)
  if (!matches) {
    matches = featIndex(entries).filter(({ entry, traits }) => traits.has('archetype') || archetypesOf(entry).length > 0)
    archetypeFeatIndexCache.set(entries, matches)
  }
  return matches
}

const dedicationCache = new WeakMap<Character, WeakMap<ContentEntry[], Map<string, Set<string>>>>()
function slotDedications(c: Character, entries: ContentEntry[], slot?: { key: string; level: number }) {
  const byEntries = dedicationCache.get(c) ?? new WeakMap<ContentEntry[], Map<string, Set<string>>>()
  dedicationCache.set(c, byEntries)
  const bySlot = byEntries.get(entries) ?? new Map<string, Set<string>>()
  byEntries.set(entries, bySlot)
  const key = `${slot ? `${slot.key}|${slot.level}` : ''}|${getSettings().pathfinderAgent}`
  const cached = bySlot.get(key)
  if (cached) return cached
  const dedications = new Set(c.feats.flatMap((feat) => {
    if (slot && (feat.slot === slot.key || featTakenLevel(feat) > slot.level)) return []
    const content = featByName(entries).get(feat.name)
    return isDedication(content) ? archetypesOf(content) : []
  }))
  for (const feat of ['Starfinder Field Agent Dedication', 'Pathfinder Agent Dedication']
    .flatMap(name => activeFeatsNamed({ ...c, level: Math.min(c.level, slot?.level ?? c.level) }, name))) {
    if (slot && feat.slot === slot.key) continue
    const content = featByName(entries).get(feat.name)
    if (isDedication(content)) for (const archetype of archetypesOf(content)) dedications.add(archetype)
  }
  bySlot.set(key, dedications)
  return dedications
}

export function migrateAdoptedAncestryChoices(c: Character): Partial<Character> | undefined {
  const feats = [...c.feats]
  const migrated = new Set(c.migratedAutomaticFeatChoices ?? [])
  let changed = false
  for (const [name, slug] of [['Social Chameleon', 'social-chameleon'], ['Cultural Adaptability', 'cultural-adaptability']] as const) {
    const key = automaticFeatChoiceKey(name, 'Adopted Ancestry')
    const choice = c.automaticFeatChoices?.[key]
    if (!choice || migrated.has(key)) continue
    const source = activeFeatsNamed(c, name)[0]
    if (!source) continue
    const identity = source.slot ?? 'unslotted-0'
    const slot = `general:1:${slug}:${identity}`
    const existing = feats.findIndex(feat => feat.slot === slot)
    if (existing < 0) {
      feats.push({ name: 'Adopted Ancestry', type: 'General Feat', level: 1,
        takenLevel: featTakenLevel(source), slot, choice })
    } else if (feats[existing].name === 'Adopted Ancestry' && !feats[existing].choice) {
      feats[existing] = { ...feats[existing], choice }
    }
    migrated.add(key)
    changed = true
  }
  return changed ? { feats, migratedAutomaticFeatChoices: [...migrated] } : undefined
}

export function featSelectionLevel(entry: ContentEntry, c: Character, entries: ContentEntry[], category: FeatSlotCategory,
  slot?: { key: string; level: number }) {
  if (entry.name === 'Major Lesson' && entry.systems.includes('pf2e') && slot) {
    const prior = c.feats.filter(feat => feat.name === entry.name && feat.slot !== slot.key && featTakenLevel(feat) <= slot.level).length
    entry = { ...entry, level: Math.max(entry.level, 10 + 4 * prior) }
  }
  if (entry.name === 'Ancestral Magic' && category === 'ancestry' && slot) {
    return slot.level >= 17 ? 17 : slot.level >= 13 ? 13 : slot.level >= 9 ? 9 : entry.level
  }
  if (entry.name === 'Ubiquitous Gadgets' && category === 'class' && slot && slot.level >= 14
    && c.feats.filter(feat => feat.name === entry.name && feat.slot !== slot.key && featTakenLevel(feat) <= slot.level).length === 1) return 14
  if (entry.name === 'Elaborate Talisman Esoterica' && entry.systems.includes('pf2e') && slot
    && c.feats.some(feat => feat.name === entry.name && feat.slot !== slot.key && featTakenLevel(feat) <= slot.level)) return 14
  if (entry.name === 'Exocortex Experimenter' && entry.systems.includes('sf2e') && category === 'class' && slot
    && c.feats.some(feat => feat.name === entry.name && feat.slot !== slot.key && featTakenLevel(feat) <= slot.level)) return 12
  if (entry.name === 'Plentiful Grenades' && entry.systems.includes('sf2e') && category === 'class' && slot
    && c.feats.some(feat => feat.name === entry.name && feat.slot !== slot.key && featTakenLevel(feat) <= slot.level)) return 14
  if (entry.name === 'Rupture Stomp' && entry.systems.includes('pf2e') && slot && slot.level >= 16
    && c.feats.filter(feat => feat.name === entry.name && feat.slot !== slot.key && featTakenLevel(feat) <= slot.level).length === 1) return 16
  const directClassTrait = category === 'archetype' && entry.systems.includes('pf2e')
    && !entry.traits.some(trait => /^(archetype|dedication)$/i.test(trait))
    ? entry.traits.map(trait => trait.toLowerCase()).find(trait => directClassTraits.has(trait)
      && c.feats.some(feat => feat.name.toLowerCase() === `${trait} dedication`
        || trait === 'wizard' && feat.name === 'Spellshot Dedication')) : undefined
  if (directClassTrait) {
    const owned = slot ? earlierDirectClassFeats(c, entries, slot, directClassTrait) : 0
    return owned === 0 && entry.level <= 2 ? 4 : Math.max(entry.level * 2, 6)
  }
  const classArchetype = category === 'class' && !entry.traits.some(trait => trait.toLowerCase() === c.className?.toLowerCase())
    ? selectedClassArchetype(c, entries)?.name : undefined
  const archetypeSkill = (category === 'skill' || category === 'general')
    && entry.traits.some(trait => trait.toLowerCase() === 'archetype')
  if (category !== 'archetype' && !classArchetype && !archetypeSkill || typeof entry.data.archetype_levels !== 'string') return entry.level
  const dedications = slotDedications(c, entries, slot)
  const levels = new Map(entry.data.archetype_levels.split(', ').map((pair) => {
    const colon = pair.lastIndexOf(':')
    const name = pair.slice(0, colon)
    return [name.toLowerCase() === 'warrior of legend' ? 'Warrior of Legend' : name, Number(pair.slice(colon + 1))] as const
  }))
  const available = archetypesOf(entry).filter((name) => dedications.has(name) && (!classArchetype || name === classArchetype))
    .map((name) => levels.get(name) ?? entry.level)
  return available.length ? Math.min(...available) : entry.level
}

const PREREQUISITE_EXCLUSIVE_FEAT_GROUPS = [['Chiardmar Steed', 'Nidarrmar Steed'],
  ['Dragon Spit', 'Dragon Spit (Acid)', 'Dragon Spit (Electricity)', 'Dragon Spit (Fire)', 'Dragon Spit (Cold)'],
  ['Hellknight Preferment', 'Hellknight Signifer Preferment', 'Hellknight-Errant']]
const MUTUALLY_EXCLUSIVE_FEAT_GROUPS = [...PREREQUISITE_EXCLUSIVE_FEAT_GROUPS,
  ['Twin Parry', 'Twin Parry (Avenger)'],
  ['Dervish Dance', 'Dervish Dance (Avenger)'],
  ['The Hallowed Dead', 'Hallowed Dead', 'The Unholy Dead', 'Unholy Dead'],
  ['Vow of Mortal Defiance', 'Sanctified Soul', 'The Hallowed Dead', 'Hallowed Dead', 'The Unholy Dead', 'Unholy Dead']]
const CYBORG_HEART_FEATS = ['Machine Heart', 'Mortal Heart']
const MECHANIC_EXOCORTEXES = ['Drone', 'Mine', 'Turret']

export function mechanicExocortexes(c: Character) {
  if (c.className !== 'Mechanic') return []
  const primary = MECHANIC_EXOCORTEXES.find(name => name.toLowerCase() === c.subclass?.toLowerCase())
  const choices = primary ? [primary] : []
  const experimenter = activeFeatsNamed(c, 'Exocortex Experimenter')
    .filter(feat => featTakenLevel(feat) >= 6).sort((a, b) => featTakenLevel(a) - featTakenLevel(b))
  for (const feat of experimenter) {
    if (choices.length >= 3 || choices.length >= 2 && featTakenLevel(feat) < 12) continue
    const choice = MECHANIC_EXOCORTEXES.find(name => name.toLowerCase() === feat.choice?.toLowerCase())
    if (primary && choice && !choices.includes(choice)) choices.push(choice)
  }
  return choices
}

export function featPrerequisiteChecker(c: Character, entries: ContentEntry[], level = c.level, excludedIndex = -1,
  options: { ignoreAttributePrerequisites?: boolean; planSkillPrerequisites?: boolean; planFeatPrerequisites?: boolean; captainIntelligence?: boolean; substituteMentalAbility?: Ability } = {}) {
  const facts = new Map<number, PrerequisiteFacts>()
  let buildSkillRanks: PrerequisiteFacts['ranks'] | undefined
  const check = createFeatPrerequisiteChecker(entries, {
    level, entryIds: c.entryIds, knownOrders: Object.keys(DRUID_ORDERS),
    warriorLegendClearTheWay: getSettings().warriorLegendClearTheWay, ...options,
    facts: (atLevel) => {
      const cached = facts.get(atLevel)
      if (cached) return cached
      const character = { ...c, level: Math.min(level, atLevel),
        feats: c.feats.filter((feat, index) => index !== excludedIndex && featTakenLevel(feat) <= Math.min(level, atLevel)) }
      if (character.boosts) character.abilities = computeAbilities(character, entries)
      let ranks: PrerequisiteFacts['ranks'] | undefined
      let armor: PrerequisiteFacts['armor'] | undefined
      let weapons: PrerequisiteFacts['weapons'] | undefined
      let senseValues: PrerequisiteFacts['senses'] | undefined
      let featureNames: PrerequisiteFacts['features'] | undefined
      let wardenSpells: string[] | undefined
      let focus: ReturnType<typeof focusSpells> | undefined
      let innateGrants: ReturnType<typeof grantedFeatSpells> | undefined
      let casting: boolean | undefined
      let hasFocusPool: boolean | undefined
      let hasLimitedTelepathy: boolean | undefined
      const getFocus = () => focus ??= focusSpells(character, entries)
      const getInnateGrants = () => innateGrants ??= grantedFeatSpells(character, entries).filter(grant => grant.rule.kind === 'innate')
      const subclass = selectedSubclass(character, entries)
      const additionalSubclasses = character.feats.flatMap((feat) => feat.choice && (
        character.className === 'Bard' && feat.name === 'Multifarious Muse'
        || character.className === 'Inventor' && ['Second Innovation', 'Third Innovation'].includes(feat.name)
        || character.className === 'Rogue' && feat.name === 'Versatile Racket' && feat.choice !== 'Avenger'
          && ROGUE_RACKETS.some(racket => racket === feat.choice)
        || character.className === 'Investigator' && feat.name === 'Versatile Investigator'
          && (feat.choice === 'Alchemical Sciences'
            || entries.some(entry => !entry.deleted && entry.kind === 'subclass' && entry.name === feat.choice
              && entry.data.class === 'Investigator' && entry.data.subclass_type !== 'fatal-method'))
        || character.className === 'Gunslinger' && feat.name === 'Versatile Gunslinger'
          && entries.some(entry => !entry.deleted && entry.kind === 'subclass' && entry.name === feat.choice
            && entry.data.class === 'Gunslinger')
        || character.className === 'Alchemist' && feat.name === 'Versatile Researcher'
          && (['Bomber', 'Chirurgeon', 'Mutagenist', 'Toxicologist'].includes(feat.choice)
            || entries.some(entry => !entry.deleted && entry.kind === 'subclass' && entry.name === feat.choice && entry.data.class === 'Alchemist'))
        || character.className === 'Envoy' && feat.name === 'Versatile Envoy'
          && subclassOptions({ ...character, className: 'Envoy' }, entries).some(entry => entry.name === feat.choice)
        || character.className === 'Operative' && feat.name === 'Versatile Operative'
          && subclassOptions({ ...character, className: 'Operative' }, entries).some(entry => entry.name === feat.choice)
      ) ? [feat.choice] : [])
      const museFeats = character.className === 'Bard' ? [subclass, ...additionalSubclasses].flatMap((name) => {
        const muse = entries.find((entry) => entry.kind === 'subclass' && entry.data.class === 'Bard' && entry.name === name)
        const feat = /\bMuse Feat\s+(.+?)(?:\s+Muse Spell|$)/i.exec(muse?.description ?? '')?.[1].trim()
        return feat ? [feat] : []
      }) : []
      const features = classFeatures(entries, character)
      const value: PrerequisiteFacts = {
        className: character.className, ancestry: character.ancestry, heritage: character.heritage, ethnicity: character.ethnicity,
        hasSneakAttack: !character.systems.includes('pf2e') || !character.className ? undefined
          : character.level >= 1 && (character.className === 'Rogue'
            || !!activeFeatsNamed(character, 'Sneak Attacker').length || !!activeFeatsNamed(character, 'Shadow Sneak Attack').length),
        sneakAttackD6Dice: !character.systems.includes('pf2e') || !character.className ? undefined
          : character.className === 'Rogue' ? character.level >= 17 ? 4 : character.level >= 11 ? 3 : character.level >= 5 ? 2 : character.level >= 1 ? 1 : 0
            : activeFeatsNamed(character, 'Shadow Sneak Attack').length
              || character.level >= 6 && activeFeatsNamed(character, 'Sneak Attacker').length ? 1 : 0,
        augmentationLimitUsed: augmentationLimitUsed(character),
        get size() {
          const knownSize = characterHeritages(character, entries).some(heritage => typeof heritage.data.size === 'string')
            || entries.some(entry => entry.kind === 'ancestry' && entry.name === character.ancestry && !entry.deleted
              && entry.systems.some(system => character.systems.includes(system)) && typeof entry.data.size === 'string')
            || activeFeatsNamed(character, 'Scion Transformation').length > 0 && character.systems.includes('pf2e')
          return knownSize ? characterSize(character, entries) : undefined
        },
        heritages: characterHeritages(character, entries).map(heritage => heritage.name),
        ancestryTraits: ancestryFeatTraits(character),
        subclass: character.className === 'Witchwarper' ? witchwarperParadox(character)?.name : subclass,
        witchPatronTradition: character.className === 'Witch' ? classSpellcasting(character, entries)?.traditions[0] : undefined,
        classArchetype: selectedClassArchetype(character, entries)?.name,
        bloodragerTradition: character.feats.find(feat => feat.name === 'Bloodrager Dedication')?.choice,
        additionalSubclasses, fatalMethod: selectedFatalMethod(character), exocortexes: mechanicExocortexes(character),
        witchArmaments: activeFeatsNamed(character, "Witch's Armaments").flatMap(feat => feat.choice ? [feat.choice] : []),
        orders: character.className === 'Druid' ? [
          character.order ?? subclass ?? '',
          ...character.feats.flatMap((feat) => feat.name === 'Order Explorer' && feat.choice ? [feat.choice] : []),
        ] : [],
        feats: [...character.feats.map((feat) => ({
          name: feat.name, level: featTakenLevel(feat),
          category: feat.slot?.split(':')[0] ?? feat.type.replace(/ Feat$/, '').toLowerCase(),
          sourceId: feat.sourceId,
          waivedPrerequisites: feat.name === 'Captain Dedication' && feat.slot === 'archetype:2:g85'
            && activeHomebrewDedications(character).some(rule => rule.slot === feat.slot),
        })), ...character.feats.flatMap(feat => feat.name === 'Twin Parry' || feat.name === 'Twin Parry (Avenger)'
          ? [{ name: feat.name === 'Twin Parry' ? 'Twin Parry (Avenger)' : 'Twin Parry',
            level: featTakenLevel(feat), category: feat.slot?.split(':')[0] ?? feat.type.replace(/ Feat$/, '').toLowerCase() }] : []),
        ...character.feats.filter(feat => CLASS_FEAT_GRANTS[feat.name]
          && feat.choice && featTakenLevel(feat) <= Math.min(level, atLevel)).map(feat => ({
            name: feat.choice!, level: featTakenLevel(feat), category: 'class' as const,
          })),
        ...character.feats.flatMap(feat => {
          const entry = byName(entries, 'feat', feat.name)
          if (!feat.slot || !entry || !isDirectDedicationClassFeat(character, entry, feat.slot)) return []
          const trait = entry.traits.map(value => value.toLowerCase()).find(value => directClassTraits.has(value)
            && character.feats.some(dedication => dedication.name.toLowerCase() === `${value} dedication`
              || value === 'wizard' && dedication.name === 'Spellshot Dedication'))
          if (!trait) return []
          const prior = earlierDirectClassFeats(character, entries, { key: feat.slot, level: featTakenLevel(feat) }, trait)
          const name = Object.entries(CLASS_FEAT_GRANTS).find(([grant, className]) => className.toLowerCase() === trait
            && (prior ? !isBasicClassFeatGrant(grant) : isBasicClassFeatGrant(grant)))?.[0]
          return name ? [{ name, level: featTakenLevel(feat), category: 'archetype' }] : []
        })],
        get stalwartDefenderGranted() { return activeHomebrewDedications(character).some(rule => rule.name === 'Stalwart Defender Dedication') },
        get cavalierGranted() { return activeHomebrewDedications(character).some(rule => rule.name === 'Cavalier Dedication') },
        get features() { return featureNames ??= [...features.map((feature) => feature.name), ...museFeats,
          ...thaumaturgePrerequisiteFeatures(character),
          ...fatalMethodGrants(character).features,
          ...automaticFeatGrants(character, entries).map((feat) => feat.name),
          ...tokens(byName(entries, 'background', character.background)?.data.feat),
          ...(character.className === 'Druid' && (character.order ?? subclass) === 'Animal' ? ['Animal Companion'] : []),
          ...(character.className === 'Alchemist' && character.systems.includes('pf2e') ? ['Advanced Alchemy'] : []),
          ...(character.companions?.length ? ['an animal companion'] : []),
        ] },
        get swimSpeed() { return movementSpeeds(withoutBattleForm(character), entries).some(speed => speed.name === 'Swim' && speed.feet > 0) },
        get ranks() {
          if (!ranks) {
            ranks = { ...Object.fromEntries(statDefs(character).map((stat) => [stat.name, 0])), ...ranksAt(character, entries) }
            if (alchemistFields(character, entries).includes('Chirurgeon')) ranks.Medicine = Math.max(ranks.Medicine ?? 0, ranks.Crafting ?? 0)
          }
          return ranks
        },
        get buildSkillRanks() {
          if (!options.planSkillPrerequisites) return undefined
          if (!buildSkillRanks) {
            const build = { ...c, feats: c.feats.filter((_feat, index) => index !== excludedIndex) }
            if (build.boosts) build.abilities = computeAbilities(build, entries)
            buildSkillRanks = { ...Object.fromEntries(statDefs(build).map(stat => [stat.name, 0])), ...ranksAt(build, entries) }
            if (alchemistFields(build, entries).includes('Chirurgeon'))
              buildSkillRanks.Medicine = Math.max(buildSkillRanks.Medicine ?? 0, buildSkillRanks.Crafting ?? 0)
          }
          return buildSkillRanks
        },
        get armor() { return armor ??= armorRanks(character, entries) },
        get weapons() { return weapons ??= weaponRanks(character, entries) },
        get fangsUnarmedAttack() {
          return ownedWeapons(withoutBattleForm(character), entries).some(weapon => /^fangs(?:\s*\(|$)/i.test(weapon.name)
            && weaponCategory(weaponEntry(entries, weapon.name, weapon.id)) === 'Unarmed')
        },
        hellknightWeapons: HELLKNIGHT_FAVORED_WEAPONS[hellknightOrder(character) ?? ''],
        deityFavoredWeapons: deityFavoredWeapons(character, entries),
        hasDivineFont: character.className === 'Cleric' && character.level >= 1,
        deityFontOptions: tokens(byName(entries, 'deity', character.deity)?.data.divine_font).map(value => value.toLowerCase()),
        healingFont: (() => {
          if (character.className !== 'Cleric' || character.level < 1) return false
          const font = tokens(byName(entries, 'deity', character.deity)?.data.divine_font).map(value => value.toLowerCase())
          if (!font.length) return undefined
          if (font.includes('heal') && font.includes('harm'))
            return character.divineFont ? character.divineFont === 'Heal' : undefined
          return font.includes('heal')
        })(),
        get canCreateOrControlUndead() {
          return character.className === 'Necromancer' && character.level >= 1
            || character.feats.some(feat => feat.name === 'Undead Creator')
            || character.rituals?.some(name => name.toLowerCase() === 'create undead')
            || ['Summon Undead', 'Animate Dead', 'Create Thrall'].some(name => knowsSpell(character, entries, name))
        },
        weaponRank: name => {
          const weapon = weaponEntry(entries, name) ?? [...entries, ...SUPPLEMENTAL_WEAPONS].find(entry => entry.kind === 'weapon'
            && !entry.deleted && entry.name.toLowerCase() === name.toLowerCase())
          return weapon ? weaponAttack(character, entries,
            { id: 'prerequisite', name: weapon.name, potency: 0, striking: 0, runes: [] }).rank : undefined
        },
        abilities: options.substituteMentalAbility
          ? { ...character.abilities, [options.substituteMentalAbility]: character.abilities[highestMentalAbility(character, options.substituteMentalAbility)] }
          : options.captainIntelligence && character.className === 'Commander'
          && character.feats.some(feat => feat.name === 'Captain Dedication')
          ? { ...character.abilities, cha: Math.max(character.abilities.cha, character.abilities.int) }
          : character.abilities,
        // Prerequisites describe available capabilities, not the current combat toggle.
        get senses() { return senseValues ??= senses({ ...character, raging: true }, entries).map((sense) => sense.value) },
        get spellcastingClassFeature() {
          return casting ??= !!classSpellcasting(character, entries)?.traditions.length
            || features.some(feature => /^(?!(?:expert|master|legendary) )[\w &'’-]+ spellcasting$/i.test(feature.name))
        },
        get classFocusSpells() {
          const focus = getFocus()
          return character.className === 'Champion' && focus.points > 0
            || features.some(feature => /\byou (?:start with|gain) a focus pool\b/i.test(feature.description))
            || character.feats.some(feat => (feat.slot?.startsWith('class:') || !feat.slot && feat.type === 'Class Feat')
              && (focus.spells.some(spell => spell.source === feat.name)
                || hasWardenChoice(feat) && grantedWardenSpells({ ...character, feats: [feat] }, entries).length > 0))
        },
        get maxSpellRank() {
          return Math.max(value.spellcastingClassFeature ? Math.ceil(character.level / 2) : 0,
            ...getInnateGrants().filter(grant => !grant.entry.traits.some(trait => trait.toLowerCase() === 'cantrip'))
              .map(grant => grant.rank), 0)
        },
        get focusPool() {
          return hasFocusPool ??= getFocus().points > 0
            || features.some(feature => /\byou (?:start with|gain) a focus pool\b/i.test(feature.description))
        },
        get hasFocusSpells() { return getFocus().spells.length > 0 },
        get programmingLanguages() {
          if (!character.systems.includes('sf2e')) return []
          return [character.technomancerProgrammingLanguage,
            ...character.feats.filter(feat => ['Technomancer Dedication', 'Versatile Technomancer', 'Versatile Firmware',
              'Greater Cross-platform Application'].includes(feat.name)).map(feat => feat.choice)]
            .filter((language): language is string => !!language)
        },
        get bloodlineTraditions() {
          if (character.className !== 'Sorcerer') return undefined
          const traditions = classSpellcasting(character, entries)?.traditions ?? []
          return traditions.length ? traditions : character.spellcasting?.tradition ? [character.spellcasting.tradition] : []
        },
        get divineSpells() {
          return character.className === 'Cleric' || activeFeatsNamed(character, 'Cleric Dedication').length > 0
            || (classSpellcasting(character, entries)?.traditions ?? []).some(tradition => /^divine$/i.test(tradition))
            || getInnateGrants().some(grant => /^divine$/i.test(grant.rule.tradition ?? ''))
            || getFocus().spells.some(spell => /\bdivine\b/i.test(String(byName(entries, 'spell', spell.name)?.data.tradition ?? '')))
        },
        get spellTraditions() {
          return ['Arcane', 'Divine', 'Occult', 'Primal'].filter(tradition => {
            const lower = tradition.toLowerCase()
            return (classSpellcasting(character, entries)?.traditions ?? []).some(value => value.toLowerCase() === lower)
              || getInnateGrants().some(grant => (grant.rule.tradition ?? '').toLowerCase() === lower)
              || getFocus().spells.some(spell => String(byName(entries, 'spell', spell.name)?.data.tradition ?? '').toLowerCase().includes(lower))
              || (character.spellcasting?.tradition ?? '').toLowerCase() === lower
          })
        },
        knowsSpell: (name: string) => knowsSpell(character, entries, name),
        get canCastSpells() { return !!(value.spellcastingClassFeature || value.focusPool || character.spells?.length) },
        get untamedForm() { return knowsSpell(character, entries, 'Untamed Form') },
        championBlessings: championBlessings(character), deity: character.deity,
        sanctification: (character.systems.includes('pf2e') ? activeFeatsNamed(character, 'Sanctified Soul')
          .map(feat => feat.choice === 'Holy' ? 'Holy' as const : feat.choice === 'Unholy' ? 'Unholy' as const : undefined)
          .find(choice => choice !== undefined) : undefined)
          ?? (character.className === 'Champion' || character.className === 'Cleric'
            || activeFeatsNamed(character, 'Cleric Dedication').length > 0
          ? byName(entries, 'deity', character.deity)?.data.sanctification
            ? deitySanctification(character, entries).selected ?? 'None' : undefined
          : character.sanctification ?? 'None'),
        deityAlignment: character.deity
          ? String(byName(entries, 'deity', character.deity)?.data.alignment ?? '') || undefined : 'None',
        legacyTenetsOfGood: character.className === 'Champion' && !!character.legacyTenetsOfGood,
        get devotionSpells() { return getFocus().spells.map(spell => spell.name) },
        championReaction: character.className === 'Champion' && ['Justice', 'Grandeur', 'Liberation', 'Redemption'].includes(subclass ?? '')
          ? 'protective' : character.className === 'Champion' && ['Desecration', 'Iniquity', 'Obedience'].includes(subclass ?? '')
            ? 'offensive' : undefined,
        familiar: familiarSelection(character).familiar || familiarSelection(character).wasp
          || activeFeatsNamed(character, 'Pet').length > 0 || aquaticPetFamiliar(character),
        get primalInnateSpell() { return getInnateGrants().some(grant => grant.rule.tradition?.toLowerCase() === 'primal') },
        get gnomePrimalInnateSpell() {
          const heritage = characterHeritages(character, entries).some(entry =>
            (entry.name.toLowerCase().endsWith(' gnome') || String(entry.data.ancestry ?? '').toLowerCase() === 'gnome')
            && /\bprimal innate (?:spell|cantrip)/i.test(entry.description))
          return heritage || getInnateGrants().some(grant => grant.rule.tradition?.toLowerCase() === 'primal'
            && character.feats.some(feat => feat.name === grant.source
              && selectedFeatEntry(character, entries, feat.name, feat.sourceId)?.traits.some(trait => trait.toLowerCase() === 'gnome')))
        },
        get gnomeArcaneOrOccultInnateSpell() {
          return getInnateGrants().some(grant => ['arcane', 'occult'].includes(grant.rule.tradition?.toLowerCase() ?? '')
            && (grant.source === 'Wellspring Gnome' || character.feats.some(feat => feat.name === grant.source
              && selectedFeatEntry(character, entries, feat.name, feat.sourceId)?.traits.some(trait => trait.toLowerCase() === 'gnome'))))
        },
        get gnomeInnateMatchesFocus() {
          const innate = getInnateGrants().filter(grant =>
            character.ancestry?.toLowerCase() === 'gnome' && grant.source === character.heritage
            || character.feats.some(feat => feat.name === grant.source
              && selectedFeatEntry(character, entries, feat.name, feat.sourceId)?.traits.some(trait => trait.toLowerCase() === 'gnome')))
          const traditions = new Set(innate.flatMap(grant => grant.rule.tradition ? [grant.rule.tradition.toLowerCase()] : []))
          if (!traditions.size) return false
          const grants = grantedFeatSpells(character, entries).filter(grant => grant.rule.kind === 'focus')
          let unknown = false
          for (const spell of getFocus().spells) {
            const grant = grants.find(candidate => candidate.entry.name === spell.name && candidate.rule.tradition)
            const entry = byName(entries, 'spell', spell.name)
            const traits = entry?.traits.map(trait => trait.toLowerCase()) ?? []
            const tradition = grant?.rule.tradition?.toLowerCase()
              ?? (traits.includes('druid') || spell.source.endsWith(' Order') || spell.source === 'Untamed Form' ? 'primal'
                : traits.includes('ranger') ? 'primal'
                  : traits.includes('champion') || spell.source === 'Devotion Spells' ? 'divine' : undefined)
            if (tradition && traditions.has(tradition)) return true
            if (!tradition) unknown = true
          }
          return unknown ? undefined : false
        },
        get limitedTelepathy() {
          return hasLimitedTelepathy ??= character.heritage !== 'Static Mind Lashunta' && (!!limitedTelepathy(character, entries)
            || features.some(feature => /\blimited telepathy\b/i.test(`${feature.name} ${feature.description}`))
            || character.feats.some(feat => featTakenLevel(feat) <= character.level
              && /\byou (?:gain|have) limited telepathy\b/i.test(byName(entries, 'feat', feat.name)?.description ?? '')))
        },
        constructCompanion: character.className === 'Inventor' && /^construct(?: innovation)?$/i.test(subclass ?? '')
          || character.feats.some(feat => ['Inventor Dedication', 'Second Innovation', 'Third Innovation'].includes(feat.name)
            && /^construct(?: innovation)?$/i.test(feat.choice ?? '')),
        companionTypes: character.companions?.map(companion => companion.type) ?? [],
        get wardenSpells() { return wardenSpells ??= [...new Set([...grantedWardenSpells(character, entries).map(spell => spell.name),
          ...getFocus().spells.filter(spell => {
            const entry = byName(entries, 'spell', spell.name)
            return entry && wardenTierOf(entry)
          }).map(spell => spell.name)])] },
      }
      facts.set(atLevel, value)
      return value
    },
  })
  let captainCheck: ReturnType<typeof createFeatPrerequisiteChecker> | undefined
  return (entry: ContentEntry) => {
    if (entry.source === 'official' && entry.name === 'Automatic Knowledge'
      && /\bRecall Knowledge\b/i.test(String(entry.data.prerequisite ?? ''))) {
      return automaticKnowledgeOptions(c, entries, level, excludedIndex).length
        ? { missing: [], manual: [] }
        : { missing: ['expert in a Recall Knowledge skill with Assurance in that skill'], manual: [] }
    }
    if (!options.captainIntelligence && c.className === 'Commander' && archetypesOf(entry).includes('Captain')) {
      captainCheck ??= featPrerequisiteChecker(c, entries, level, excludedIndex, { ...options, captainIntelligence: true })
      return captainCheck(entry)
    }
    const result = check(entry)
    if (entry.name === "Westyr's Wayfinder Repository" && entry.systems.includes('pf2e')) {
      const character = { ...c, level, feats: c.feats.filter((feat, index) =>
        index !== excludedIndex && featTakenLevel(feat) <= level) }
      if (westyrBaseSlotRank(character) === undefined)
        return { ...result, missing: [...result.missing, 'class spell slots or class cantrip slots'] }
    }
    return result
  }
}

export function featSelectionPrerequisiteChecker(c: Character, entries: ContentEntry[], slot: PlannedSlot) {
  const excludedIndex = c.feats.findIndex((feat) => feat.slot === slot.key)
  const level = slot.level
  const character = { ...c, level, feats: c.feats.filter((feat, index) => index !== excludedIndex && featTakenLevel(feat) <= level) }
  const multitalented = slot.grantedBy === 'Multitalented'
  const buildLevel = Math.max(c.level, level, ...c.feats.filter((_feat, index) => index !== excludedIndex).map(featTakenLevel))
  const options = {
    ignoreAttributePrerequisites: multitalented && c.heritage?.trim().toLowerCase() === 'aiuvarin',
    planSkillPrerequisites: getSettings().planSkillPrerequisites,
  }
  const check = featPrerequisiteChecker(c, entries, level, excludedIndex, options)
  const plannedCheck = featPrerequisiteChecker(c, entries, buildLevel, excludedIndex, { ...options, planFeatPrerequisites: true })
  const unplannedCheck = featPrerequisiteChecker({ ...c, feats: character.feats }, entries, buildLevel, -1, options)
  let currentCheck: ReturnType<typeof featPrerequisiteChecker> | undefined
  let archetype: ReturnType<typeof archetypePrerequisites> | undefined
  let plannedArchetype: ReturnType<typeof archetypePrerequisites> | undefined
  const missingArchetypePrerequisites = (entry: ContentEntry) => {
    if (!archetypesOf(entry).length) return []
    return isDedication(entry)
      ? (archetype ??= archetypePrerequisites(character, entries, slot.key, slot.category === 'archetype', multitalented)).missing(entry)
      : (plannedArchetype ??= archetypePrerequisites(c, entries, slot.key, slot.category === 'archetype', multitalented)).missing(entry)
  }
  const requirements: Record<string, string[]> = {
    'Third Blessing': ['Second Blessing'], 'Third Innovation': ['Second Innovation'],
    'Pristine Living Weapon': ['Living Weapon', 'Wild Hunter Dedication'],
  }
  return (entry: ContentEntry) => {
    if (activeHomebrewDedications(c).some(rule => rule.slot === slot.key && rule.name === entry.name)
      || slot.key === 'class:2:0' && slot.grantedFeat?.toLowerCase() === entry.name.toLowerCase()) {
      return { missing: [], manual: [] }
    }
    const dedicationClass = entry.name.replace(/ Dedication$/, '')
    const dedicationAbility = CASTING_ABILITY[dedicationClass]
    const useBestMental = getSettings().avengerEldritchHighestMental && avengerEldritchSlot(character, entries, slot.key)
      && entry.name.endsWith(' Dedication') && entry.traits.some(trait => trait.toLowerCase() === 'multiclass')
      && dedicationAbility && ['int', 'wis', 'cha'].includes(dedicationAbility)
    const result = useBestMental
      ? featPrerequisiteChecker(c, entries, level, excludedIndex, { ...options, substituteMentalAbility: dedicationAbility })(entry)
      : check(entry)
    const planned = result.missing.length ? useBestMental
      ? featPrerequisiteChecker(c, entries, buildLevel, excludedIndex, { ...options, planFeatPrerequisites: true, substituteMentalAbility: dedicationAbility })(entry)
      : plannedCheck(entry) : undefined
    const unplanned = planned && !planned.manual.length ? useBestMental
      ? featPrerequisiteChecker({ ...c, feats: character.feats }, entries, buildLevel, -1,
        { ...options, substituteMentalAbility: dedicationAbility })(entry) : unplannedCheck?.(entry) : undefined
    const laterSawtoothTraining = c.level > level && result.missing.some(requirement => /^trained in sawtooth sabers$/i.test(requirement))
      ? (currentCheck ??= featPrerequisiteChecker(c, entries, c.level, excludedIndex, options))(entry) : undefined
    // Future feats can satisfy requirements; unrelated level progression cannot.
    const directClassDedication = slot.category === 'archetype' && isDirectDedicationClassFeat(c, entry, slot.key)
      || isGuardianSharedClassFeat(c, entry, slot.key)
    const missing = [...result.missing.filter(requirement => !(laterSawtoothTraining && /^trained in sawtooth sabers$/i.test(requirement)
      && !laterSawtoothTraining.missing.includes(requirement) && !laterSawtoothTraining.manual.includes(requirement))
      && (!planned || !unplanned || planned.missing.includes(requirement) || !unplanned.missing.includes(requirement))), ...(directClassDedication ? [] : missingArchetypePrerequisites(entry)),
      ...(requirements[entry.name] ?? []).filter((name) => !character.feats.some((feat) => feat.name === name))]
    if (entry.name === 'Major Lesson' && entry.systems.includes('pf2e')) {
      const requiredLevel = featSelectionLevel(entry, c, entries, slot.category, slot)
      const others = c.feats.filter(feat => feat.name === entry.name && feat.slot !== slot.key)
      const selected = c.feats.find(feat => feat.name === entry.name && feat.slot === slot.key)
      if (slot.level < requiredLevel) missing.push(`Level ${requiredLevel}`)
      if (others.length >= 3) missing.push('Major Lesson can only be selected three times')
      if (selected?.choice && others.some(feat => feat.choice === selected.choice)) missing.push('a different lesson')
    }
    if (entry.id === 'homebrew:guardbreak' && !c.feats.some(feat => feat.slot !== slot.key && feat.name === 'Shield Block')
      && !automaticFeatGrants(character, entries).some(feat => feat.name === 'Shield Block')
      && !tokens(byName(entries, 'background', character.background)?.data.feat).includes('Shield Block')
      && !missing.includes('Shield Block')) missing.push('Shield Block')
    for (const group of PREREQUISITE_EXCLUSIVE_FEAT_GROUPS) {
      if (!group.includes(entry.name)) continue
      const other = character.feats.find(feat => feat.name !== entry.name && group.includes(feat.name))
      if (other) missing.push(`${entry.name} cannot be combined with ${other.name}`)
    }
    if (ORDER_TRAINING_FEATS.includes(entry.name)) {
      const selected = c.feats.find(feat => feat.slot === slot.key && feat.name === entry.name)
      const choices = orderTrainingChoices(character, entry.name)
      if (entry.name !== 'Order Cross-Training' && !hellknightTrainingBenefit(character, entry.name)) {
        missing.push('a Hellknight order with a published order benefit')
      } else if (entry.name === 'Order Cross-Training' && selected?.choice && !choices?.includes(selected.choice)) {
        missing.push('a different unused Hellknight order')
      }
    }
    if (/^Side by Side(?: \(|$)/.test(entry.name) && archetypesOf(entry).includes('Beastmaster')
      && character.feats.some(feat => feat.name === 'Beastmaster Dedication')) {
      for (let i = missing.length - 1; i >= 0; i--) if (missing[i] === 'Animal Companion') missing.splice(i, 1)
    }
    if (['Swift Guardian', "Beastmaster's Call", ...(!getSettings().packFeatsAdditionalCompanion ? ['Lead the Pack', 'Pack Takedown'] : [])].includes(entry.name) && (character.companions?.length ?? 0) < 2
      && !character.feats.some(feat => feat.name === 'Additional Companion' && feat.slot !== slot.key)) missing.push('two animal companions')
    if (!getSettings().packFeatsAdditionalCompanion && ['Lead the Pack', 'Pack Takedown'].includes(entry.name) && companionAdvancement(character).mature) {
      for (let i = missing.length - 1; i >= 0; i--) {
        if (entry.name === 'Lead the Pack' && /^Mature (?:Beastmaster|Animal|Trained) Companion$/.test(missing[i])
          || entry.name === 'Pack Takedown' && missing[i] === 'Lead the Pack') missing.splice(i, 1)
      }
    }
    const companionRequirement = beastmasterRequirementMissing(character, entries, entry.name)
    if (companionRequirement) missing.push(companionRequirement)
    if (getSettings().singleAnimalCompanion
      && ['Incredible Beastmaster Companion', 'Incredible Mount', 'Splendid Companion', 'Specialized Beastmaster Companion', 'Specialized Mount', 'Specialized Companion'].includes(entry.name)) {
      const advancement = companionAdvancement(character)
      const required = entry.name === 'Incredible Beastmaster Companion' ? 'Mature Beastmaster Companion'
        : entry.name === 'Incredible Mount' ? 'Impressive Mount'
          : entry.name === 'Splendid Companion' ? 'Mature Trained Companion'
            : entry.name === 'Specialized Beastmaster Companion' ? 'Incredible Beastmaster Companion'
              : entry.name === 'Specialized Companion' ? 'Splendid Companion' : 'Incredible Mount'
      if (['Incredible', 'Splendid'].some(prefix => entry.name.startsWith(prefix)) ? advancement.mature : advancement.advanced) {
        for (let i = missing.length - 1; i >= 0; i--) if (missing[i] === required) missing.splice(i, 1)
      }
    }
    if (getSettings().singleAdditionalArms && entry.name === 'Additional Arms'
      && character.feats.some(feat => feat.name === entry.name)) {
      missing.push('Additional Arms can only be selected once (house rule)')
    }
    if (entry.name === 'Grafted Body' && (character.feats.some(feat => feat.name === entry.name)
      || automaticFeatGrants(character, entries).some(grant => grant.name === entry.name))) {
      missing.push('Grafted Body can only be selected once')
    }
    if (getSettings().singleAugmentedBody && entry.name === 'Augmented Body'
      && (character.feats.some(feat => feat.name === entry.name)
        || automaticFeatGrants(character, entries).some(grant => grant.name === entry.name)
        || tokens(byName(entries, 'background', character.background)?.data.feat).includes(entry.name))) {
      missing.push('Augmented Body can only be selected once (house rule)')
    }
    if (getSettings().singleDistantTelepath && entry.name === 'Distant Telepath'
      && character.feats.some(feat => feat.name === entry.name)) {
      missing.push('Distant Telepath can only be selected once (house rule)')
    }
    if (getSettings().exclusiveCyborgHearts && CYBORG_HEART_FEATS.includes(entry.name)) {
      const other = CYBORG_HEART_FEATS.find(name => name !== entry.name && character.feats.some(feat => feat.name === name))
      if (other) missing.push(`${entry.name} cannot be combined with ${other} (house rule)`)
    }
    if (entry.name === 'Enhanced Senses' || entry.name === 'Internal Compartment') {
      const heritage = /\bOption\(s\):\s*([\w '-]+?) heritage only\b/i.exec(entry.description)?.[1]
      if (heritage && ![heritage.toLowerCase(), `${heritage} ${character.ancestry}`.toLowerCase()]
        .includes(character.heritage?.toLowerCase() ?? '')) missing.push(`${heritage} heritage`)
    }
    if (multitalented && entry.name === `${character.className} Dedication`) missing.push("a multiclass dedication outside your current class")
    let manual = result.manual.filter((requirement) => !(requirements[entry.name] ?? [])
      .some((name) => name.toLowerCase() === requirement.toLowerCase()))
    if (entry.id === 'homebrew:guardbreak') manual = manual.filter(requirement => requirement.toLowerCase() !== 'shield block')
    if (BEASTMASTER_FEATS[entry.name]) manual = manual.filter(requirement => !/^animal companion\b/i.test(requirement))
    if (['Chiardmar Steed', 'Nidarrmar Steed'].includes(entry.name)) {
      if (!character.companions?.some((companion) => isHorseCompanion(companion.type))) missing.push('horse animal companion')
      manual = manual.filter((requirement) => !/^horse animal companion$/i.test(requirement))
    }
    if (entry.name === 'Deadly Simplicity') {
      if (![...entries, ...SUPPLEMENTAL_WEAPONS].some((weapon) => weapon.kind === 'weapon' && !weapon.deleted
        && isDeadlySimplicityWeapon(character, entries, weapon))) missing.push('a deity with a qualifying simple or unarmed favored weapon')
      manual = manual.filter((requirement) => !/^(?:deity with a simple or unarmed attack favored weapon|trained with your deity's favored weapon)$/i.test(requirement))
    }
    return { missing: [...new Set(missing)], manual }
  }
}

// Companion archetypes offer abilities the character may already have from another source.
function duplicatesOwnedAbility(c: Character, entries: ContentEntry[], entry: ContentEntry, slot: PlannedSlot) {
  if (c.feats.some(feat => feat.slot === slot.key && feat.name === entry.name)) return false
  const base = (name: string) => name.replace(/\s*\([^)]*\)$/, '')
  const level = Math.min(c.level, slot.level)
  const owned = [...c.feats.filter(feat => feat.slot !== slot.key && featTakenLevel(feat) <= level),
    ...automaticFeatGrants({ ...c, level, feats: c.feats.filter(feat => feat.slot !== slot.key) }, entries)]
  if (owned.some(feat => base(feat.name) === base(entry.name))) return true
  const stage = companionProgressionStage(entry.name)
  const beastmasterStage = (name: string) => /^(?:Mature|Incredible|Specialized) Beastmaster Companion\b/.test(name)
  if (stage && !beastmasterStage(entry.name)
    && !owned.some(feat => companionProgressionStage(feat.name) && !beastmasterStage(feat.name))
    && owned.some(feat => beastmasterStage(feat.name)
      && companionProgressionStage(feat.name) === stage)) return true
  if (getSettings().singleAnimalCompanion) {
    const advancement = companionAdvancement({ ...c, level, feats: c.feats.filter(feat => feat.slot !== slot.key) })
    if (isCompanionAdvancement(entry.name) && advancement.advanced) return true
    if (/^(?:Mature (?:Animal|Beastmaster|Trained) Companion|Impressive Mount)\b/.test(entry.name) && advancement.mature) return true
  }
  if (base(entry.name) !== 'Heal Animal') return false
  return focusSpells({ ...c, level, feats: c.feats.filter(feat => feat.slot !== slot.key) }, entries)
    .spells.some(spell => spell.name === 'Heal Animal')
}

export function matchesSkill(entry: ContentEntry, skill: string, feats: ReadonlyMap<string, ContentEntry>, seen = new Set<string>()): boolean {
  if (!skill) return true
  if (seen.has(entry.id)) return false
  seen.add(entry.id)
  const declared = String(entry.data.skill ?? '').split(',').map(value => value.trim().toLowerCase()).filter(Boolean)
  if (declared.length) return declared.includes(skill.toLowerCase())
  if (entry.name === 'Additional Lore') return skill === 'Lore'
  if (entry.name === 'Assurance') return true
  if (entry.name === 'Skill Training') return skill !== 'Lore'
  const prerequisite = String(entry.data.prerequisite ?? '')
  if (/\bRecall Knowledge\b/i.test(prerequisite)
    && ['Arcana', 'Computers', 'Crafting', 'Lore', 'Medicine', 'Nature', 'Occultism', 'Religion', 'Society'].includes(skill)) return true
  if (new RegExp(`\\b${skill}\\b`, 'i').test(prerequisite)) return true
  return prerequisite.split(/[;,]|\s+(?:and|or)\s+/i).some(name => {
    const required = feats.get(name.trim())
    return !!required?.traits.some(trait => trait.toLowerCase() === 'skill') && matchesSkill(required, skill, feats, seen)
  })
}

const rulesTextCache = new WeakMap<ContentEntry, { source: string; rules: string }>()
function normalizedRules(entry: ContentEntry) {
  const cached = rulesTextCache.get(entry)
  if (cached && cached.source === entry.description) return cached.rules
  const rules = entry.description.split(/\n\s*---\s*\n/).at(-1)!.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  rulesTextCache.set(entry, { source: entry.description, rules })
  return rules
}

const BEASTMASTER_MAGIC_FEATS = new Set(["Beastmaster's Trance", 'Spirit of the Beast',
  'Persistent Spirit of the Beast', 'Spirit of the Alpha', 'Persistent Magic Hide'])
const BEASTMASTER_MAGIC_SPELLS = new Set(['Beastmaster Trance', 'Spirit of the Beast', 'Heal Companion', 'Magic Hide'])

function hasIndependentBeastmasterMagic(c: Character, entries: ContentEntry[], level: number) {
  const character = { ...c, level, feats: c.feats.filter(feat => featTakenLevel(feat) <= level
    && !(BEASTMASTER_MAGIC_FEATS.has(feat.name) && (feat.name !== 'Persistent Magic Hide' || feat.slot?.startsWith('archetype:')))
    && !(hasWardenChoice(feat) && (feat.slot?.startsWith('archetype:') || /archetype|dedication/i.test(feat.type)))),
    spells: c.spells?.filter(spell => !BEASTMASTER_MAGIC_SPELLS.has(spell.name)) }
  return !!classSpellcasting(character, entries)?.traditions.length
    || focusSpells(character, entries).points > 0
}

export function eligibleFeats(entries: ContentEntry[], c: Character, slot: PlannedSlot,
  options: { includeUnmetPrerequisites?: boolean; name?: string; skillRankPrerequisitesOnly?: boolean; system?: GameSystem } = {}): ContentEntry[] {
  const wanted: Partial<Record<FeatSlotCategory, string | undefined>> = {
    class: c.className, ancestry: c.ancestry, skill: 'skill', general: 'general', archetype: 'archetype',
  }
  const trait = (slot.category === 'ancestry' ? slot.grantedAncestry ?? wanted.ancestry : wanted[slot.category])?.toLowerCase()
  const ancestryTraits = slot.category === 'ancestry' || slot.category === 'bonus'
    ? slot.grantedAncestry ? [slot.grantedAncestry.toLowerCase()] : [...new Set([
      ...ancestryFeatTraits({ ...c, level: Math.min(c.level, slot.level),
        ...(slot.grantedBy === 'In Another Life' ? { feats: c.feats.filter(feat => !['Adopted Ancestry', 'Orc Kinship', 'Adopted Overlords'].includes(feat.name)) } : {}) }),
      ...(slot.grantedBy === 'In Another Life' ? [] : activeFeatsNamed(c, 'Adopted Ancestry')
        .flatMap(feat => feat.choice ? [feat.choice.trim().toLowerCase()] : [])),
      ...(slot.grantedBy !== 'In Another Life' && c.systems.includes('pf2e') && activeFeatsNamed(c, 'Orc Kinship').length ? ['orc'] : []),
    ])] : []
  if (slot.category !== 'bonus' && !trait && !ancestryTraits.length) return []
  const taken = new Set([
    ...c.feats.filter((f) => f.slot !== slot.key).map((f) => f.name === 'Living Weapon Joust' ? 'Living Weapon Jousting' : f.name),
    ...c.feats.filter(feat => feat.slot !== slot.key
      && CLASS_FEAT_GRANTS[feat.name] && feat.choice).map(feat => feat.choice!),
    ...(c.feats.some(feat => feat.name === 'Greywatch Initiate') ? INITIATE_TRAINING['Greywatch Initiate'].feats.slice(0, 1) : []),
    ...tokens(characterBackground(entries, c)?.data.feat).filter(name => name !== slot.grantedFeat),
    ...automaticFeatGrants({ ...c, level: Math.min(c.level, slot.level),
      feats: c.feats.filter((feat) => feat.slot !== slot.key) }, entries).map((feat) => feat.name),
  ])
  if (taken.has('Improved Familiar')) taken.add('Improved Familiar (Witch)')
  if (taken.has('Improved Familiar (Witch)')) taken.add('Improved Familiar')
  const captainPrior = slot.grantedBy === 'Captain Dedication'
    ? new Set([
      ...c.feats.filter(feat => feat.slot !== slot.key && featTakenLevel(feat) <= slot.level).map(feat => feat.name),
      ...tokens(byName(entries, 'background', c.background)?.data.feat),
      ...automaticFeatGrants({ ...c, level: slot.level, feats: c.feats.filter(feat => feat.slot !== slot.key) }, entries).map(feat => feat.name),
    ]) : undefined
  const specializations = c.feats.filter((feat) => feat.slot !== slot.key && isCompanionSpecialization(feat.name)).length
  const generalOnly = slot.category === 'general' && getSettings().generalFeatsOnly
  const classTrait = c.className?.toLowerCase()
  const familiarFeatName = (name: string) => name === 'Improved Familiar (Witch)' ? 'Improved Familiar' : name
  const familiarFeatCopy = (entry: ContentEntry) => entry.source === 'homebrew' && entry.updatedAt === 1
    && /^homebrew:(?:enhanced|improved|incredible)-familiar-/.test(entry.id)
  const preferredFamiliarFeats = new Map(['Enhanced Familiar', 'Improved Familiar', 'Incredible Familiar'].map(name => {
    const candidates = slot.category === 'class' && classTrait ? featsWithTrait(entries, classTrait)
      .filter(({ entry }) => familiarFeatName(entry.name) === name
        && entry.systems.some(system => c.systems.includes(system))) : []
    const native = candidates.find(({ entry }) => entry.source === 'official')?.entry
    const saved = c.feats.find(feat => feat.slot === slot.key && familiarFeatName(feat.name) === name)
    const copy = saved && candidates.find(({ entry }) => familiarFeatCopy(entry)
      && (!saved.sourceId || entry.id === saved.sourceId))?.entry
    return [name, copy?.id ?? native?.id ?? candidates.find(({ entry }) => familiarFeatCopy(entry))?.entry.id]
  }))
  const classArchetype = slot.category === 'class' ? selectedClassArchetype(c, entries)?.name : undefined
  const classArchetypeDedication = classArchetype && c.feats.some(feat => feat.name === `${classArchetype} Dedication`
    && feat.slot !== slot.key && featTakenLevel(feat) <= Math.min(c.level, slot.level))
  const operativeSkillFeat = slot.grantedBy === "Operative's Specialization" || slot.grantedBy === 'Versatile Operative'
  const skillFeats = operativeSkillFeat || ['Palewatch Initiate', 'Rugged Survivalist', 'Broken Hand Technique', 'Skill Mastery'].includes(slot.grantedBy ?? '')
    ? featByName(entries) : undefined
  const masterySkills = slot.grantedBy === 'Skill Mastery' ? skillMasterySkills(c, entries, slot.key) : undefined
  const classCompanionStages = new Set<string>()
  if (getSettings().singleAnimalCompanion && classTrait) {
    for (const { entry, traits } of featsWithTrait(entries, classTrait)) {
      if (traits.has('archetype') || !entry.systems.some(system => c.systems.includes(system))) continue
      const stage = companionProgressionStage(entry.name)
      if (stage && (stage !== 'specialized' || entry.data.repeatable === true
        || isRepeatableCompanionSpecialization(entry.name))) classCompanionStages.add(stage)
    }
  }
  const orderExplorerOk = availableOrders(c).length > 0
  const artisanSkillEligible = slot.grantedBy !== 'Exceptional Artisan' || !!slot.grantedSkill
    && (ranksAt({ ...c, level: slot.level }, entries)[slot.grantedSkill] ?? 0) >= 3
  const investigatorLessonSkills = slot.grantedBy === "Investigator's Skillful Lessons"
    ? investigatorSkillfulLessonSkills(c, entries, slot.level) : undefined
  const spellcastingDedications = slot.grantedBy === 'Eldritch Trickster' ? eldritchTricksterDedications(entries) : undefined
  const prerequisites = featSelectionPrerequisiteChecker(c, entries, slot)
  let independentMagic: boolean | undefined
  const hasIndependentMagic = () => independentMagic ??= hasIndependentBeastmasterMagic(c, entries, slot.level)
  let splendidAvailable: boolean | undefined
  const hasSplendidCompanion = () => splendidAvailable ??= (
    c.feats.some(feat => feat.name === 'Splendid Companion' && feat.slot !== slot.key
      && featTakenLevel(feat) <= Math.min(c.level, slot.level))
    || eligibleFeats(entries, c, slot, { name: 'Splendid Companion' })
      .some(feat => contentAccessGranted(c, feat) && !prerequisites(feat).manual.length)
  )
  const redundantUnarmedTraits = new Set(options.name && options.name !== 'Ancestral Unarmed Attack' ? [] : ancestryTraits.filter(ancestry => {
    const names = new Set(ancestralUnarmedFeatNames([ancestry]))
    return names.size > 0 && (c.feats.some(feat => names.has(feat.name) && feat.slot !== slot.key
      && featTakenLevel(feat) <= Math.min(c.level, slot.level))
      || featIndex(entries).some(({ entry, traits }) => names.has(entry.name) && traits.has(ancestry)
        && entry.systems.some(system => c.systems.includes(system))
        && entry.level <= Math.min(c.level, slot.level) && !prerequisites(entry).missing.length))
  }))
  const ownedArchetype = slot.category === 'archetype' ? archetypePrerequisites(c, entries, slot.key, true) : undefined
  const classSystems = byName(entries, 'class', c.className)?.systems.filter(system => c.systems.includes(system))
  const classSystem = classSystems?.length === 1 ? classSystems[0] : c.systems.length === 1 ? c.systems[0] : undefined
  const candidateTraits = [...new Set([trait, ...ancestryTraits].filter((value): value is string => !!value))]
  const genericDistantTelepath = slot.category === 'ancestry' && c.systems[0]
    ? featsWithTrait(entries, 'ancestry').filter(({ entry }) => entry.name === 'Distant Telepath'
      && entry.systems.includes(c.systems[0]))
    : []
  const genericExtraLimbFeats = slot.category === 'ancestry'
    && mutantestMutation({ ...c, level: Math.min(c.level, slot.level) }, 'Extra Limbs')
    ? featsWithTrait(entries, 'ancestry').filter(({ entry }) => ['All Hands on Deck', 'Double Draw'].includes(entry.name)
      && entry.systems.includes('sf2e'))
    : []
  const searchable = slot.category === 'archetype' ? archetypeFeats(entries)
    : slot.category === 'ancestry' && candidateTraits.length === 1
      ? [...new Map([...featsWithTrait(entries, candidateTraits[0])
        .filter(({ entry }) => entry.name !== 'Distant Telepath' || !genericDistantTelepath.length),
        ...genericDistantTelepath, ...genericExtraLimbFeats]
        .map(item => [item.entry.id, item])).values()]
    : slot.category !== 'bonus' && !classArchetype && candidateTraits.length === 1
      ? featsWithTrait(entries, candidateTraits[0]) : featIndex(entries)
  const candidates = searchable
    .filter(({ entry: e, traits }) => (!options.name || e.name === options.name)
      && (!options.system || e.systems.includes(options.system))
      && (!(e.id === 'homebrew:grafted-reduce-reuse-recycle' || e.name === 'Reduce Reuse Recycle' && archetypesOf(e).includes('Augmented'))
        || c.feats.some(feat => feat.slot === slot.key && feat.name === e.name)
        || (!taken.has('Reduce Reuse Recycle') && !taken.has('Reduce Reuse Recycle (Grafted)')
          && (!classSystem || classSystem === (e.id === 'homebrew:grafted-reduce-reuse-recycle' ? 'pf2e' : 'sf2e'))))
      && !(preferredFamiliarFeats.get(familiarFeatName(e.name)) && (e.source === 'official' || familiarFeatCopy(e))
        && e.id !== preferredFamiliarFeats.get(familiarFeatName(e.name)))
      && (e.name !== 'Clan Pistol' || c.ancestry?.trim().toLowerCase() === 'dwarf')
      && (!options.skillRankPrerequisitesOnly
        || /\b(?:trained|expert|master|legendary)\s+(?:in|with)\s+/i.test(String(e.data.prerequisite ?? '')))
      && (slot.category === 'bonus' || !!trait && traits.has(trait)
        || slot.category === 'ancestry' && e.name === 'Distant Telepath' && traits.has('ancestry')
        || slot.category === 'ancestry' && ['All Hands on Deck', 'Double Draw'].includes(e.name)
          && traits.has('ancestry') && mutantestMutation({ ...c, level: Math.min(c.level, slot.level) }, 'Extra Limbs')
        || ancestryTraits.some((ancestry) => traits.has(ancestry))
        || slot.category === 'archetype' && archetypesOf(e).length > 0
        || !!classArchetypeDedication && !!classArchetype && archetypesOf(e).includes(classArchetype)
          && !(classArchetype === 'Spellshot' && archetypesOf(e).includes('Wizard') && traits.has('archetype'))
        || classArchetype === 'Spellshot' && archetypesOf(e).includes('Wizard') && !traits.has('archetype') && traits.has('wizard'))
      && (!ownedArchetype || ownedArchetype.hasDedication(e))
      && (e.name === 'Magical Trickster' && slot.category === 'class'
      && rogueRackets({ ...c, level: Math.min(c.level, slot.level) }, entries).includes('Eldritch Trickster') ? 2
      : slot.category === 'ancestry' && slot.grantedAncestry && slot.maxFeatLevel === 1 ? e.level
        : featSelectionLevel(e, c, entries, slot.category, slot)) <= (slot.grantedBy === 'Eldritch Trickster' || slot.grantedBy === 'Ancient Elf'
      ? slot.maxFeatLevel ?? 2 : Math.min(slot.level, slot.maxFeatLevel ?? slot.level))
      && !(generalOnly && traits.has('skill'))
      && !(slot.category === 'class' && e.id.startsWith('homebrew:bloodragers-insight-'))
      && !(e.id === 'homebrew:gunslinger-magnificent-stranger'
        && !c.feats.some(feat => feat.slot === slot.key && feat.name === e.name))
      && !(['homebrew:gunslinger-paired-shots', 'homebrew:gunslinger-pavise-shot',
        'homebrew:gunslinger-defiant-dive', 'homebrew:gunslinger-shootist-s-interception'].includes(e.id)
        && !slot.grantedFeat && !c.feats.some(feat => feat.slot === slot.key && feat.name === e.name))
      && !(slot.category === 'class' && ['homebrew:gunslinger-recall-ammunition', 'homebrew:gunslinger-phase-bullet'].includes(e.id)
        && !c.feats.some(feat => feat.slot === slot.key && feat.name === e.name))
      && !(slot.category === 'archetype' && e.name === 'Practiced Reloads' && archetypesOf(e).includes('Gunslinger')
        && !c.feats.some(feat => feat.slot === slot.key && feat.name === e.name))
      && !(e.id === 'homebrew:solarian-paragons-guard' && !getSettings().solarianParagonsGuard)
      && !(e.id === 'homebrew:stabbing-shot-stance' && !getSettings().stabbingShotStance)
      && !(slot.category === 'archetype' && e.source === 'official' && e.name === 'Heal Animal'
        && archetypesOf(e).includes('Beastmaster'))
      && !(getSettings().beastmasterMagicRequiresSpellcasting && slot.category === 'archetype'
        && archetypesOf(e).includes('Beastmaster') && BEASTMASTER_MAGIC_FEATS.has(e.name)
        && !hasIndependentMagic() && !c.feats.some(feat => feat.slot === slot.key && feat.name === e.name))
      && !(getSettings().beastmasterMagicRequiresSpellcasting && slot.category === 'archetype'
        && archetypesOf(e).includes('Beastmaster') && hasWardenChoice(e)
        && !hasIndependentMagic()
        && !c.feats.some(feat => feat.slot === slot.key && feat.name === e.name))
      && !(e.name === 'Spirit of the Alpha'
        && !c.feats.some(feat => feat.name === 'Spirit of the Beast' && feat.slot !== slot.key)
        && !c.feats.some(feat => feat.slot === slot.key && feat.name === e.name))
      && !(getSettings().disableBeastmasterWardenSpells && slot.category === 'archetype'
        && archetypesOf(e).includes('Beastmaster') && hasWardenChoice(e)
        && !wardenSpellOptions(e, entries, true).length)
      && !(slot.category === 'archetype' && !['homebrew:gunslinger-recall-ammunition', 'homebrew:gunslinger-phase-bullet'].includes(e.id) && !!classTrait && traits.has(classTrait)
        && featSelectionLevel(e, c, entries, 'class', slot) <= Math.min(slot.level, slot.maxFeatLevel ?? slot.level)
        && !c.feats.some(feat => feat.slot === slot.key && feat.name === e.name && (!feat.sourceId || feat.sourceId === e.id)))
      && !(classCompanionStages.has(companionProgressionStage(e.name) ?? '') && !traits.has(classTrait ?? '')
        && (traits.has('archetype') || archetypesOf(e).length > 0)
        && !c.feats.some(feat => feat.slot === slot.key && feat.name === e.name && (!feat.sourceId || feat.sourceId === e.id)))
      && (!slot.grantedFeat || e.name.toLowerCase() === slot.grantedFeat.toLowerCase())
      && (slot.grantedBy !== 'Multitalented' && slot.grantedBy !== 'Ancient Elf' || e.level === 2 && traits.has('multiclass') && traits.has('dedication'))
      && (!spellcastingDedications || spellcastingDedications.has(e.name))
      && artisanSkillEligible
      && (slot.grantedBy !== 'Exceptional Artisan' || !!slot.grantedSkill
        && tokens(e.data.skill).some(skill => skill.toLowerCase() === slot.grantedSkill?.toLowerCase()))
      && (slot.grantedBy !== 'Natural Performer'
        || tokens(e.data.skill).some(skill => skill.toLowerCase() === 'performance')
        || e.name === 'Assurance')
      && (!captainPrior
        || ['Group Impression', 'Group Coercion'].every(name => captainPrior.has(name))
        || ['Group Impression', 'Group Coercion'].includes(e.name))
      && (slot.grantedBy !== 'Pitborn' || !featRarity(e)
        && /\btrained in athletics\b/i.test(String(e.data.prerequisite ?? '')))
      && (slot.grantedBy !== 'Scion of Many Planes'
        || e.systems.includes('pf2e') && e.level === 1 && traits.has('nephilim') && traits.has('lineage') && !taken.has(e.name))
      && (slot.grantedBy !== 'Corpsefolk Scion'
        || e.systems.includes('sf2e') && e.level === 1 && traits.has('lineage')
          && CORPSEFOLK_LINEAGE_FEATS.has(e.name) && !taken.has(e.name))
      && (slot.grantedBy !== "Mechanic's Ingenuity"
        || e.name === 'Assurance' || tokens(e.data.skill).some(skill => /^(computers|crafting)$/i.test(skill)))
      && (!operativeSkillFeat || !!slot.grantedSkill
        && e.name !== 'Skill Training' && matchesSkill(e, slot.grantedSkill, skillFeats!))
      && (!masterySkills || !['Skill Training', 'Additional Lore'].includes(e.name)
        && masterySkills.some(skill => matchesSkill(e, / lore$/i.test(skill) ? 'Lore' : skill, skillFeats!)))
      && (!['Palewatch Initiate', 'Rugged Survivalist', 'Broken Hand Technique'].includes(slot.grantedBy ?? '') || !slot.redundantFeat || !!slot.grantedSkill
        && matchesSkill(e, slot.grantedSkill, skillFeats!))
      && (!investigatorLessonSkills || investigatorLessonSkills.length > 0
        && (e.name === 'Assurance' || e.name === 'Skill Training' || e.name === 'Additional Lore'
          ? investigatorLessonSkills.some(skill => /(?:^|\s)Lore$/i.test(skill))
          : investigatorLessonSkills.some(skill => matchesSkill(e, skill, featByName(entries)))))
      && (slot.grantedBy !== 'Sniper' || ['keep them in your sights', 'scope sight'].includes(e.name.toLowerCase()))
      && (!['Social Chameleon', 'Cultural Adaptability'].includes(slot.grantedBy ?? '') || (slot.category === 'general'
        ? e.name === 'Adopted Ancestry'
        : !!slot.grantedAncestry && e.level === 1 && traits.has(slot.grantedAncestry.toLowerCase()) && !featRarity(e)))
      && (slot.grantedBy !== 'In Another Life' || !taken.has(e.name))
      && (!slot.grantedOrder || new RegExp(`\\b${slot.grantedOrder === 'Wild' ? '(?:wild|untamed)' : slot.grantedOrder} order\\b`, 'i').test(String(e.data.prerequisite ?? '')))
      && (e.name !== 'Ancestral Magic' || ancestralMagicAvailable(c, entries,
        { name: e.name, type: 'Ancestry Feat', level: e.level, slot: slot.key, takenLevel: slot.level, sourceId: e.id }))
      && !(e.id === 'homebrew:bony-plates' && c.ancestry === 'Lizardfolk' && c.heritage === 'Bakuwa Lizardfolk')
      && !(e.name === 'Ancestral Darkvision' && c.systems.includes('sf2e') && ancestryFeatTraits(c).includes('pahtra'))
      && !(e.name === 'Ancestral Unarmed Attack' && (traits.has('ancestry') && redundantUnarmedTraits.size
        || [...redundantUnarmedTraits].some(ancestry => traits.has(ancestry)))
        && !c.feats.some(feat => feat.slot === slot.key && feat.name === e.name && (!feat.sourceId || feat.sourceId === e.id)))
      && !(getSettings().singleTrainingFeats && ['General Training', 'Advanced General Training'].includes(e.name) && taken.has(e.name))
      && !(getSettings().singleAdditionalArms && e.name === 'Additional Arms' && taken.has(e.name))
      && !(getSettings().singleAugmentedBody && e.name === 'Augmented Body' && taken.has(e.name))
      && !(getSettings().singleDistantTelepath && e.name === 'Distant Telepath' && taken.has(e.name))
      && (e.name !== "Officer's Education" || c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 2)
      && (e.name !== 'Adaptive Visual Receptors' || c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 2)
      && (e.name !== 'Additional Follower' || c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 3)
      && (e.name !== 'Major Lesson' || !e.systems.includes('pf2e')
        || c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 3
          && [...c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).map(featTakenLevel), slot.level]
            .sort((a, b) => a - b).every((level, index) => level >= 10 + 4 * index))
      && (e.name !== 'Ubiquitous Gadgets' || c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 2
        && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key)
          .every(feat => featTakenLevel(feat) <= slot.level ? slot.level >= 14 : featTakenLevel(feat) >= 14))
      && (e.name !== 'Talisman Esoterica' || !taken.has(e.name))
      && (e.name !== 'Elaborate Talisman Esoterica'
        || c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 2
          && [...c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).map(featTakenLevel), slot.level]
            .sort((a, b) => a - b).every((level, index) => level >= (index ? 14 : 8)))
      && (!['Commercial Customization', 'Tactical Customization', 'Advanced Customization', 'Superior Customization', 'Superior Drone'].includes(e.name)
        || c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 3)
      && (e.name !== 'Plentiful Grenades' || !taken.has(e.name) || slot.level >= 14
        && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 2)
      && (e.name !== 'Exocortex Experimenter' || !taken.has(e.name) || slot.level >= 12
        && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 2)
      && (e.name !== 'Expansive Array' || c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 2)
      && (e.name !== 'Rupture Stomp' || !taken.has(e.name) || slot.level >= 16
        && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length === 1
        && c.feats.some(feat => feat.name === e.name && feat.slot !== slot.key && featTakenLevel(feat) <= slot.level))
      && (!['Exocortex Experimenter', 'Convertible Chassis', 'Order Cross-Training'].includes(e.name)
        || c.feats.some(feat => feat.name === e.name && feat.slot === slot.key)
        || !!featChoiceOptions(e.name, c, entries, slot.key)?.length)
      && (options.includeUnmetPrerequisites || !prerequisites(e).missing.length)
      && (!['Incredible Beastmaster Companion', 'Incredible Mount'].includes(e.name)
        || c.feats.some(feat => feat.slot === slot.key && feat.name === e.name) || !hasSplendidCompanion())
      && !(/^(?:Animal Companion|Animal Empathy|Heal Animal|Incredible Companion|Incredible Mount|Incredible Beastmaster Companion|Mature Animal Companion|Mature Beastmaster Companion|Impressive Mount|Loyal Warhorse|Battle-Tested Companion|Imposing Destrier|Battle-Hardened Companion|Side by Side)\b/.test(e.name) && duplicatesOwnedAbility(c, entries, e, slot))
      && (e.name !== 'Order Explorer' || orderExplorerOk || c.feats.some((f) => f.slot === slot.key && f.name === e.name))
      && (e.name !== 'Versatile Racket' || !!featChoiceOptions(e.name, c, entries, slot.key)?.length
        || c.feats.some(feat => feat.slot === slot.key && feat.name === e.name))
      && (e.name !== 'Versatile Researcher' || !!featChoiceOptions(e.name, c, entries, slot.key)?.length
        || c.feats.some(feat => feat.slot === slot.key && feat.name === e.name))
      && (e.name !== 'Versatile Envoy' || !!featChoiceOptions(e.name, c, entries, slot.key)?.length
        || c.feats.some(feat => feat.slot === slot.key && feat.name === e.name))
      && (e.name !== 'Versatile Operative' || !!featChoiceOptions(e.name, c, entries, slot.key)?.length
        || c.feats.some(feat => feat.slot === slot.key && feat.name === e.name))
      && (e.name !== VERSATILE_THESIS_FEAT.name || getSettings().wizardVersatileThesis
        && (!!featChoiceOptions(e.name, c, entries, slot.key)?.length || c.feats.some(feat => feat.slot === slot.key && feat.name === e.name)))
      && (slot.grantedBy !== 'Versatile Thesis' || traits.has('metamagic') || traits.has('spellshape'))
      && (e.name !== 'Mercy' || c.feats.some(feat => feat.slot === slot.key && feat.name === e.name)
        || c.feats.filter(feat => feat.name === 'Mercy' && feat.slot !== slot.key).length < 3
          && !!featChoiceOptions(e.name, c, entries, slot.key)?.length)
      && (!['Skill Mastery', 'Skill Mastery (Rogue)'].includes(e.name)
        || c.feats.some(feat => feat.slot === slot.key && feat.name === e.name)
        || c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 5)
      && (!isCompanionSpecialization(e.name) || specializations < 3)
      && MUTUALLY_EXCLUSIVE_FEAT_GROUPS.every((group) => !group.includes(e.name) || !group.some((name) => name !== e.name && taken.has(name)))
      && (!getSettings().exclusiveCyborgHearts || !CYBORG_HEART_FEATS.includes(e.name)
        || !CYBORG_HEART_FEATS.some(name => name !== e.name && taken.has(name)))
      && (!/^Mortification \(/.test(e.name) || ![...taken].some(name => /^Mortification \(/.test(name)))
      && (!c.systems.includes('sf2e') || !['A Life for a Life', 'Biting Corpsefolk'].includes(e.name)
        || c.feats.some(feat => feat.slot === slot.key && feat.name === e.name)
        || c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length < 2
          && !!featChoiceOptions(e.name, c, entries, slot.key)?.length)
      && (!taken.has(e.name) || e.name === 'Major Lesson' && e.systems.includes('pf2e')
        || e.name === 'Elaborate Talisman Esoterica'
        || e.name === 'Ubiquitous Gadgets' && slot.level >= 14
        && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key && featTakenLevel(feat) <= slot.level).length === 1
        || e.name === 'Rupture Stomp' && slot.level >= 16
        && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key && featTakenLevel(feat) <= slot.level).length === 1
        || e.name === 'Plentiful Grenades' && slot.level >= 14
        && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key && featTakenLevel(feat) <= slot.level).length === 1
        || e.name === 'Exocortex Experimenter' && slot.level >= 12
        && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key && featTakenLevel(feat) <= slot.level).length === 1
        || e.name === 'Expansive Array'
        && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length === 1
        || getSettings().repeatableDeityDomain && ["Deity's Domain", "Advanced Deity's Domain"].includes(e.name)
          && !!featChoiceOptions(e.name, c, entries, slot.key)?.length
        || getSettings().repeatableAncestralCantrip && e.name === 'Ancestral Cantrip'
          && !e.traits.includes('Elf') && !fixedAncestralCantrip(c, entries, e.id)
          && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length === 1
        || e.name === 'Improved Invigorating Elixir' && c.systems.includes('pf2e')
          && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length === 1
        || getSettings().repeatableTouchOfTheSea && e.name === 'Touch of the Sea'
          && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length === 1
        || ['Iruxi Armaments', 'Brutal Anatomy', 'Predatory', 'Ancestral Resistance', "Witch's Armaments", 'Energized Spark'].includes(e.name) && !!featChoiceOptions(e.name, c, entries, slot.key)?.length
        || c.systems.includes('sf2e') && ['A Life for a Life', 'Biting Corpsefolk'].includes(e.name)
          && c.feats.filter(feat => feat.name === e.name && feat.slot !== slot.key).length === 1
          && !!featChoiceOptions(e.name, c, entries, slot.key)?.length
        || c.systems.includes('sf2e') && c.className === 'Technomancer'
          && ['Cross-platform Application', 'Advanced Cross-platform Application', 'Versatile Firmware',
            'Greater Cross-platform Application'].includes(e.name)
          && !!featChoiceOptions(e.name, c, entries, slot.key)?.length
        || (e.data.repeatable === true || isRepeatableCompanionSpecialization(e.name)) && canSelectWardenFeat(e.name, c, entries, slot.key,
            slot.category === 'archetype' && archetypesOf(e).includes('Beastmaster'))))
  const takenLineage = featsWithTrait(entries, 'lineage').some(({ entry }) =>
    entry.systems.some(system => c.systems.includes(system)) && taken.has(entry.name))
  const primaryAncestry = c.ancestry?.trim().toLowerCase()
  if (slot.category === 'ancestry' && primaryAncestry) {
    candidates.sort((a, b) => Number(!a.traits.has(primaryAncestry)) - Number(!b.traits.has(primaryAncestry)))
  }
  const seen = new Set<string>()
  const selected = c.feats.find(feat => feat.slot === slot.key)
  const selectedSource = selected && selectedFeatEntry(c, entries, selected.name, selected.sourceId)
  const skillSources = new Map<string, ContentEntry>()
  for (const { entry, equivalence, traits } of candidates) {
    if (entry.source !== 'official' || !traits.has('skill')) continue
    const previous = skillSources.get(equivalence)
    if (!previous || entry.id === selectedSource?.id || previous.id !== selectedSource?.id
      && !previous.systems.includes(c.systems[0]) && entry.systems.includes(c.systems[0])) {
      skillSources.set(equivalence, entry)
    }
  }
  const specificTail = slot.category === 'ancestry' && !!primaryAncestry && featsWithTrait(entries, primaryAncestry).some(({ entry }) =>
    entry.name === 'Prehensile Tail'
    && entry.systems.some(system => c.systems.includes(system))
    && featSelectionLevel(entry, c, entries, slot.category, slot) <= Math.min(slot.level, slot.maxFeatLevel ?? slot.level))
  const animalEmpathy = slot.category === 'archetype' ? candidates
    .filter(({ entry }) => entry.source === 'official' && /^Animal Empathy(?: \(|$)/.test(entry.name))
    .sort((a, b) => Number(b.entry.id === selectedSource?.id) - Number(a.entry.id === selectedSource?.id)
      || Number(b.traits.has(classTrait ?? '')) - Number(a.traits.has(classTrait ?? ''))
      || Number(b.traits.has('ranger')) - Number(a.traits.has('ranger')))[0]?.entry : undefined
  const overcrowd = candidates.filter(({ entry }) => entry.name === 'Overcrowd' && entry.source === 'official')
    .sort((a, b) => Number(prerequisites(a.entry).missing.length > 0) - Number(prerequisites(b.entry).missing.length > 0)
      || Number(!!a.entry.data.prerequisite) - Number(!!b.entry.data.prerequisite))[0]?.entry
  // Prefer Pathfinder versions of these shared feats without hiding homebrew.
  const sharedOfficialFeats = new Map(['Adopted Ancestry', 'Advanced General Training', 'Cooperative Nature', 'Cooperative Soul',
    'Incredible Improvisation', 'Multitalented', 'Prescient Planner', 'Unconventional Weaponry'].map(name => [name,
    candidates.filter(({ entry }) => entry.name === name && entry.source === 'official')
      .sort((a, b) => (name === 'Adopted Ancestry' ? Number(b.entry.id === selectedSource?.id) - Number(a.entry.id === selectedSource?.id) : 0)
        || Number(!a.entry.systems.includes('pf2e')) - Number(!b.entry.systems.includes('pf2e')))[0]?.entry]))
  const duplicateLore = new Set<string>()
  if (slot.category === 'ancestry') {
    const names = new Set([...candidates.map(candidate => candidate.entry.name),
      ...c.feats.filter(feat => feat.slot !== slot.key && featTakenLevel(feat) <= slot.level).map(feat => feat.name)])
    for (const { entry } of candidates.filter(candidate => candidate.entry.name === 'Ancestral Skills')) {
      const selection = { name: entry.name, type: 'Ancestry Feat', level: entry.level, sourceId: entry.id }
      const genericSkills = ancestralSkills(c, entries, [selection])
      const lore = ancestralSkillLores(c, entries, [selection])[0]
      if (genericSkills.length && lore && [...names].some(name => {
        const grant = ancestryLoreGrant(c, entries, name)
        return grant && grant.lore.toLowerCase() === lore.toLowerCase()
          && grant.skills.length === genericSkills.length && grant.skills.every(skill => genericSkills.includes(skill))
      })) duplicateLore.add(entry.id)
    }
  }
  const result = candidates.filter(({ entry, equivalence }) => {
       if (!['Scion of Many Planes', 'Corpsefolk Scion'].includes(slot.grantedBy ?? '')
         && entry.traits.some(trait => trait.toLowerCase() === 'lineage')
         && (slot.level !== 1 || takenLineage)
         && !(c.systems.includes('sf2e') && entry.name === 'Biting Corpsefolk'
           && taken.has('Biting Corpsefolk') && !['Partial Corpsefolk', 'Shambling Corpsefolk'].some(name => taken.has(name))
           && [...taken].filter(name => featsWithTrait(entries, 'lineage').some(({ entry: lineage }) => lineage.name === name))
             .every(name => name === 'Biting Corpsefolk'))
         && !c.feats.some(feat => feat.slot === slot.key && feat.name === entry.name)) return false
      if (entry.name === 'Overcrowd' && entry.source === 'official' && entry !== overcrowd) return false
      if (animalEmpathy && entry.source === 'official' && /^Animal Empathy(?: \(|$)/.test(entry.name) && entry !== animalEmpathy) return false
      if (sharedOfficialFeats.has(entry.name) && entry.source === 'official' && entry !== sharedOfficialFeats.get(entry.name)) return false
      if (entry.name === 'Prehensile Limbs' && specificTail
        && !c.feats.some(feat => feat.slot === slot.key && feat.name === entry.name)) return false
      if (entry.name === 'Ancestral Skills' && duplicateLore.has(entry.id)
        && !c.feats.some(feat => feat.slot === slot.key && feat.name === entry.name)) return false
      if (skillSources.has(equivalence) && skillSources.get(equivalence) !== entry) return false
      if (seen.has(equivalence)) return false
      seen.add(equivalence)
      if (entry.source === 'official' && entry.description.trim()) {
        const rules = normalizedRules(entry)
        const sameText = `${entry.name.toLowerCase()}|${entry.level}|${String(entry.data.prerequisite ?? '').toLowerCase()}|${rules}`
        if (seen.has(sameText) && !c.feats.some(feat => feat.slot === slot.key && feat.name === entry.name && feat.sourceId === entry.id)) return false
        seen.add(sameText)
      }
      return true
    }).map(({ entry }) => entry)
  if (slot.category !== 'archetype' || !c.systems.includes('pf2e')) return result
  const direct = directDedicationClassFeats(c, entries, slot, taken).filter(entry =>
    (!options.name || entry.name === options.name)
    && (!options.system || entry.systems.includes(options.system))
    && (!options.skillRankPrerequisitesOnly
      || /\b(?:trained|expert|master|legendary)\s+(?:in|with)\s+/i.test(String(entry.data.prerequisite ?? '')))
    && featSelectionLevel(entry, c, entries, slot.category, slot) <= Math.min(slot.level, slot.maxFeatLevel ?? slot.level)
    && (options.includeUnmetPrerequisites || !prerequisites(entry).missing.length))
  const selectedName = c.feats.find(feat => feat.slot === slot.key)?.name
  return [...result.filter(entry => !CLASS_FEAT_GRANTS[entry.name] || entry.name === selectedName),
    ...direct.filter(entry => !result.some(other => other.name === entry.name))]
}

// The first directly selected class feat replaces the basic grant; later selections replace advanced grants.
const earlierDirectCache = new WeakMap<Character, WeakMap<ContentEntry[], Map<string, number>>>()
const directClassFeatCache = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
function directClassFeats(entries: ContentEntry[], classTrait: string) {
  let byTrait = directClassFeatCache.get(entries)
  if (!byTrait) {
    byTrait = new Map()
    directClassFeatCache.set(entries, byTrait)
  }
  let feats = byTrait.get(classTrait)
  if (!feats) {
    feats = entries.filter(entry => entry.kind === 'feat' && !entry.deleted && entry.systems.includes('pf2e')
      && entry.traits.some(trait => trait.toLowerCase() === classTrait)
      && !entry.traits.some(trait => /^(archetype|dedication)$/i.test(trait)))
    byTrait.set(classTrait, feats)
  }
  return feats
}

function earlierDirectClassFeats(c: Character, entries: ContentEntry[], slot: { key: string; level: number }, classTrait: string) {
  const byEntries = earlierDirectCache.get(c) ?? new WeakMap<ContentEntry[], Map<string, number>>()
  earlierDirectCache.set(c, byEntries)
  const counts = byEntries.get(entries) ?? new Map<string, number>()
  byEntries.set(entries, counts)
  const key = `${slot.key}|${slot.level}|${classTrait}`
  const cached = counts.get(key)
  if (cached !== undefined) return cached
  const count = countEarlierDirectClassFeats(c, entries, slot, classTrait)
  counts.set(key, count)
  return count
}

function countEarlierDirectClassFeats(c: Character, entries: ContentEntry[], slot: { key: string; level: number }, classTrait: string) {
  const classFeats = directClassFeats(entries, classTrait)
  const basic = Object.entries(CLASS_FEAT_GRANTS).find(([name, trait]) =>
    isBasicClassFeatGrant(name) && trait.toLowerCase() === classTrait)?.[0]
  const selected = c.feats.find(feat => feat.slot === slot.key)
  const selectedDirect = !!selected && classFeats.some(entry => entry.name === selected.name)
  return c.feats.filter(feat => {
    if (feat.slot === slot.key || featTakenLevel(feat) > slot.level) return false
    const direct = feat.slot?.startsWith('archetype:') && classFeats.some(entry => entry.name === feat.name)
    if (!direct && (feat.name !== basic || !feat.choice)) return false
    if (featTakenLevel(feat) < slot.level || !selectedDirect || !direct) return true
    const index = (key: string) => Number(key.split(':')[2]) || 0
    return index(feat.slot!) < index(slot.key)
  }).length
}

// The first class feat is level 2 or lower; later feats are limited to half the character level.
function directDedicationClassFeats(c: Character, entries: ContentEntry[], slot: PlannedSlot, taken: Set<string>) {
  const found = new Map<string, ContentEntry>()
  for (const classTrait of new Set(Object.values(CLASS_FEAT_GRANTS))) {
    const dedications = classTrait === 'Wizard' ? ['Wizard Dedication', 'Spellshot Dedication'] : [`${classTrait} Dedication`]
    if (!c.feats.some(feat => dedications.includes(feat.name) && feat.slot !== slot.key)) continue
    const trait = classTrait.toLowerCase()
    const owned = earlierDirectClassFeats(c, entries, slot, trait)
    const hasSymbol = [...taken].some(name => /^Favored Weapon Symbol\b/.test(name))
    const cap = owned === 0 ? slot.level >= 4 ? 2 : 0 : slot.level >= 6 ? Math.floor(slot.level / 2) : 0
    for (const entry of directClassFeats(entries, trait)) {
      if (entry.level >= 1 && entry.level <= cap && (!taken.has(entry.name) || entry.data.repeatable === true)
        && (trait !== 'animist' || owned === 0 || !entry.traits.some(value => /^wandering$/i.test(value)))
        && (!taken.has(entry.name) || canSelectWardenFeat(entry.name, c, entries, slot.key))
        && !(hasSymbol && /^(Favored Weapon (Symbol|Jousting)|Tethered Favored Weapon)$/.test(entry.name))) found.set(entry.name, entry)
    }
  }
  return [...found.values()].sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
}

export function syncOrderExplorerFeats(c: Character, entries: ContentEntry[]): Partial<Character> | undefined {
  let feats = c.feats
  let entryIds = c.entryIds
  for (const slot of plannedSlots(c).filter(slot => slot.grantedBy === 'Order Explorer')) {
    const selected = feats.find(feat => feat.slot === slot.key)
    if (selected) {
      const source = entries.find(entry => entry.kind === 'feat' && !entry.deleted && entry.name === selected.name
        && entry.systems.some(system => c.systems.includes(system)))
      if (!source) continue
      const order = slot.grantedOrder === 'Wild' ? '(?:wild|untamed)' : slot.grantedOrder
      if (new RegExp(`\\b${order} order\\b`, 'i').test(String(source.data.prerequisite ?? ''))) continue
      feats = feats.filter(feat => feat !== selected)
      if (!feats.some(feat => feat.name === selected.name)) {
        const ids = new Set(entries.filter(entry => entry.kind === 'feat' && entry.name === selected.name).map(entry => entry.id))
        entryIds = entryIds.filter(id => !ids.has(id))
      }
    }
    const candidates = eligibleFeats(entries, { ...c, feats, entryIds }, slot)
    if (candidates.length !== 1) continue
    const entry = candidates[0]
    feats = [...feats, { name: entry.name, type: 'Class Feat', level: entry.level, slot: slot.key, takenLevel: slot.level }]
    entryIds = [...new Set([...entryIds, entry.id])]
  }
  return feats === c.feats ? undefined : { feats, entryIds }
}

export const MASTERMIND_SKILLS = ['Arcana', 'Nature', 'Occultism', 'Religion']
const SCRAPPER_SKILLS = MASTERMIND_SKILLS
export const ROGUE_RACKETS = ['Thief', 'Ruffian', 'Scoundrel', 'Mastermind', 'Eldritch Trickster', 'Avenger'] as const
function eldritchTricksterDedications(entries: ContentEntry[]) {
  const feats = entries.filter(entry => entry.kind === 'feat' && !entry.deleted)
  return new Set(feats.filter(feat => feat.traits.some(trait => trait.toLowerCase() === 'multiclass') && isDedication(feat)
    && archetypesOf(feat).some(archetype => ['Basic', 'Expert', 'Master'].every(tier =>
      feats.some(candidate => candidate.name === `${tier} ${archetype} Spellcasting` && archetypesOf(candidate).includes(archetype)))))
    .map(feat => feat.name))
}
export function rogueRackets(c: Character, entries: ContentEntry[]) {
  if (c.className !== 'Rogue') return []
  const primary = selectedSubclass(c, entries)
  const taken = [primary, ...activeFeatsNamed(c, 'Versatile Racket').map(feat => feat.choice).filter(choice => choice !== 'Avenger')]
  return [...new Set(taken.filter((name): name is string => !!name && ROGUE_RACKETS.some(racket => racket === name)))]
}

function avengerEldritchSlot(c: Character, entries: ContentEntry[], slot: string) {
  return c.systems.includes('pf2e') && rogueRackets(c, entries).includes('Avenger')
    && c.feats.some(feat => feat.name === 'Versatile Racket' && feat.choice === 'Eldritch Trickster'
      && featTakenLevel(feat) <= c.level
      && slot === `archetype:1:eldritch-trickster:${feat.slot ?? `unslotted-${c.feats.indexOf(feat)}`}`)
}

export function avengerEldritchDedication(c: Character, entries: ContentEntry[], name: string) {
  return c.feats.some(feat => feat.name === `${name} Dedication` && !!feat.slot
    && featTakenLevel(feat) <= c.level && avengerEldritchSlot(c, entries, feat.slot))
}

export function avengerEldritchCastingClass(c: Character, entries: ContentEntry[]) {
  const feat = c.feats.find(item => {
    const name = item.name.replace(/ Dedication$/, '')
    return item.name === `${name} Dedication` && !!CASTING_ABILITY[name] && avengerEldritchDedication(c, entries, name)
  })
  return feat?.name.replace(/ Dedication$/, '')
}

export const CLASS_FEAT_GRANTS: Record<string, string> = Object.assign(Object.create(null), {
  'Basic Arcana': 'Wizard', 'Advanced Arcana': 'Wizard', 'Basic Dogma': 'Cleric', 'Advanced Dogma': 'Cleric',
  'Basic Trickery': 'Rogue', 'Advanced Trickery': 'Rogue',
  'Basic Concoction': 'Alchemist', 'Advanced Concoction': 'Alchemist',
  'Spiritual Awakening': 'Animist', "Animist's Power": 'Animist',
  'Basic Fury': 'Barbarian', 'Advanced Fury': 'Barbarian',
  "Basic Muse's Whispers": 'Bard', "Advanced Muse's Whispers": 'Bard',
  'Basic Devotion': 'Champion', 'Advanced Devotion': 'Champion',
  'Basic Field Training': 'Commander', 'Advanced Field Training': 'Commander',
  'Basic Wilding': 'Druid', 'Advanced Wilding': 'Druid',
  'Basic Glory': 'Exemplar', 'Advanced Glory': 'Exemplar',
  'Basic Maneuver': 'Fighter', 'Advanced Maneuver': 'Fighter',
  'Basic Defender': 'Guardian', 'Advanced Defender': 'Guardian',
  'Basic Shooting': 'Gunslinger', 'Advanced Shooting': 'Gunslinger',
  'Basic Breakthrough': 'Inventor', 'Advanced Breakthrough': 'Inventor',
  'Basic Deduction': 'Investigator', 'Advanced Deduction': 'Investigator',
  'Through the Gate': 'Kineticist', 'Advanced Element Control': 'Kineticist',
  'Basic Martial Magic': 'Magus', 'Advanced Martial Magic': 'Magus',
  'Basic Kata': 'Monk', 'Advanced Kata': 'Monk',
  'Basic Death Dealing': 'Necromancer', 'Advanced Death Dealing': 'Necromancer',
  'Basic Mysteries': 'Oracle', 'Advanced Mysteries': 'Oracle',
  'Basic Thoughtform': 'Psychic', 'Advanced Thoughtform': 'Psychic',
  "Basic Hunter's Trick": 'Ranger', "Advanced Hunter's Trick": 'Ranger',
  'Basic Rune Magic': 'Runesmith', 'Advanced Rune Magic': 'Runesmith',
  'Basic Blood Potency': 'Sorcerer', 'Advanced Blood Potency': 'Sorcerer',
  'Basic Synergy': 'Summoner', 'Advanced Synergy': 'Summoner',
  'Basic Flair': 'Swashbuckler', 'Advanced Flair': 'Swashbuckler',
  'Basic Thaumaturgy': 'Thaumaturge', 'Advanced Thaumaturgy': 'Thaumaturge',
  'Basic Witchcraft': 'Witch', 'Advanced Witchcraft': 'Witch',
})
const isBasicClassFeatGrant = (name: string) => name.startsWith('Basic ') || name === 'Through the Gate' || name === 'Spiritual Awakening'
const directClassTraits = new Set(Object.values(CLASS_FEAT_GRANTS).map(name => name.toLowerCase()))

export function hasHuntPrey(c: Character, entries: ContentEntry[]) {
  return c.systems.includes('pf2e') && (c.className === 'Ranger' || rogueRackets(c, entries).includes('Avenger'))
}
const ANCESTRY_SKILL_GRANTS: Record<string, { skill: string; feat?: string }> = {
  Pitborn: { skill: 'Athletics' },
  "Caretaker's Intuition": { skill: 'Nature' },
  'Jotunborn Grappler': { skill: 'Athletics', feat: 'Titan Wrestler' },
  'Guardian Dedication': { skill: 'Athletics' },
  'Earned Glory': { skill: 'Performance', feat: 'Impressive Performance' },
  'Round Ears': { skill: 'Deception' },
  Sociable: { skill: 'Diplomacy', feat: 'Hobnobber' },
  'Cite the Deep Lore': { skill: 'Society', feat: 'Blend In' },
  "Diplomat's Facade": { skill: 'Deception', feat: 'Lie to Me' },
  'Broken Hand Technique': { skill: 'Athletics', feat: 'Titan Wrestler' },
  Spelunker: { skill: 'Acrobatics', feat: 'Quick Squeeze' },
  'Adroit Manipulation': { skill: 'Thievery' },
  Innocuous: { skill: 'Deception' },
  'Magically Melodious': { skill: 'Performance' },
  'Prairie Rider': { skill: 'Nature' },
  'Overlooked Mastermind': { skill: 'Deception' },
  'Land Feet First': { skill: 'Acrobatics', feat: 'Cat Fall' },
  'Night Eyes': { skill: 'Stealth', feat: 'Terrain Stalker' },
  'Well-Connected': { skill: 'Society', feat: 'Streetwise' },
  'Harmonic Sensitivity': { skill: 'Performance' },
  'Beastie Blood': { skill: 'Nature', feat: 'Ride' },
  Shiny: { skill: 'Performance' },
  'Startling Appearance (Fleshwarp)': { skill: 'Intimidation', feat: 'Intimidating Glare' },
  'Transposable Compliance': { skill: 'Medicine' },
}
const SKILLS_TAB_ANCESTRY_GRANTS = ['Pitborn', "Caretaker's Intuition", 'Jotunborn Grappler', 'Guardian Dedication',
  'Earned Glory', 'Round Ears', 'Sociable', 'Cite the Deep Lore', "Diplomat's Facade", 'Broken Hand Technique', 'Spelunker',
  'Adroit Manipulation', 'Innocuous', 'Magically Melodious', 'Prairie Rider', 'Overlooked Mastermind',
  'Land Feet First', 'Night Eyes', 'Well-Connected', 'Harmonic Sensitivity', 'Beastie Blood', 'Shiny',
  'Startling Appearance (Fleshwarp)', 'Transposable Compliance']

function ancestrySkillGrant(c: Character, entries: ContentEntry[], name: string) {
  const grant = ANCESTRY_SKILL_GRANTS[name]
  const system = ['Pitborn', "Caretaker's Intuition", 'Jotunborn Grappler', 'Guardian Dedication', 'Earned Glory', 'Round Ears',
    'Sociable', 'Adroit Manipulation', 'Innocuous', 'Prairie Rider', 'Overlooked Mastermind',
    'Startling Appearance (Fleshwarp)', 'Transposable Compliance'].includes(name)
    ? 'pf2e' : 'sf2e'
  if (!grant || !c.systems.includes(system)) return undefined
  const source = selectedFeatEntry(c, entries, name)
  if (source && !source.systems.includes(system)) return undefined
  if (name === 'Spelunker' && !ancestryFeatTraits(c).includes('orc')) return undefined
  return grant
}

function ancestrySkillBefore(c: Character, entries: ContentEntry[], index: number) {
  const feat = c.feats[index]
  const level = Math.min(c.level, featTakenLevel(feat))
  const feats = c.feats.filter((other, i) => i !== index
    && (featTakenLevel(other) < level || featTakenLevel(other) === level && i < index))
  return ranksAt({ ...c, level, feats }, entries)
}

function rogueDedicationSkillOptions(c: Character, entries: ContentEntry[], index: number, level: number) {
  const prior = { ...c, level: Math.min(c.level, level), feats: c.feats.filter((feat, i) => i !== index
    && (featTakenLevel(feat) < level || featTakenLevel(feat) === level && (index < 0 || i < index))) }
  const ranks = ranksAt(prior, entries)
  return ['Stealth', 'Thievery'].filter(skill => !(ranks[skill] ?? 0))
}

const QUAH_BOND_SKILLS: Record<string, string> = {
  'Lyrune-Quah': 'Religion', 'Shadde-Quah': 'Athletics', 'Shriikirri-Quah': 'Nature',
  'Shundar-Quah': 'Diplomacy', 'Sklar-Quah': 'Intimidation', 'Skoan-Quah': 'Medicine',
  'Tamiir-Quah': 'Acrobatics',
}

function quahBondSkill(c: Character, entries: ContentEntry[], index: number) {
  const feat = c.feats[index]
  if (!c.systems.includes('pf2e') || feat.name !== 'Quah Bond' || !feat.choice
    || featTakenLevel(feat) > c.level) return undefined
  const [quah, alternate] = feat.choice.split(' - ')
  const base = QUAH_BOND_SKILLS[quah]
  if (!base) return undefined
  const ranks = ancestrySkillBefore(c, entries, index)
  if (!alternate) return base
  if (!ranks[base]) return undefined
  const skills = [...statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name),
    ...c.lores.map(lore => lore.name).filter(name => /.+\s+lore$/i.test(name))]
  return alternate && skills.includes(alternate) && !ranks[alternate] ? alternate : undefined
}

export function mutantestSkillChoiceKey(feat: CharacterFeat, index: number) {
  return `Mutantest Goblin:${feat.slot ?? index}:Chromatophores`
}

export function mutantestSkillOptions(c: Character, entries: ContentEntry[], index: number) {
  const feat = c.feats[index]
  if (!feat || !c.systems.includes('sf2e') || feat.name !== 'Mutantest Goblin'
    || feat.choice !== 'Chromatophores' || featTakenLevel(feat) > c.level) return []
  const ranks = ancestrySkillBefore(c, entries, index)
  const automaticRanks = ancestrySkillBefore({ ...c, skillPicks: [] }, entries, index)
  return automaticRanks.Stealth ? statDefs(c).filter(stat => stat.kind === 'skill' && !ranks[stat.name]).map(stat => stat.name) : []
}

export function warmaskAlternateSkills(c: Character, entries: ContentEntry[], index: number) {
  const source = warmaskSource(c)
  if (!source || index < 0) return []
  const ranks = ancestrySkillBefore(c, entries, index)
  if (!ranks[source.skill]) return []
  return statDefs(c).filter(stat => stat.kind === 'skill' && !ranks[stat.name]).map(stat => stat.name).sort()
}

function scrapperRanksBefore(c: Character, entries: ContentEntry[], slotKey: string, index: number, withOverrides = true) {
  const level = Math.min(c.level, Number(slotKey.split(':')[1]) || (c.feats[index] ? featTakenLevel(c.feats[index]) : c.level))
  // Neither this feat's grants nor later training can unlock its expert alternative.
  return ranksAt({ ...c, level,
    feats: c.feats.filter(feat => feat.name !== 'Technomagical Scrapper' && featTakenLevel(feat) <= level),
  }, entries, level + 1, withOverrides)
}

function scrapperCraftingWithout(c: Character, entries: ContentEntry[], withOverrides = true) {
  const prefix = 'scrapper-expert:'
  return ranksAt({ ...c, feats: c.feats.filter(feat => feat.name !== 'Technomagical Scrapper'),
    skillIncreases: Object.fromEntries(Object.entries(c.skillIncreases ?? {}).filter(([key]) => !key.startsWith(prefix))),
    skillTokenUpgrades: c.skillTokenUpgrades?.filter(purchase => !purchase.payment.some(key => key.startsWith(prefix))),
  }, entries, c.level + 1, withOverrides).Crafting ?? 0
}

function scrapperVariants(ranks: Record<string, number>) {
  const rank = SCRAPPER_SKILLS.every(skill => (ranks[skill] ?? 0) >= 1) ? 2 : 1
  return SCRAPPER_SKILLS.filter(skill => (ranks[skill] ?? 0) < rank)
    .map(skill => ({ skill, rank, label: `${skill} to ${RANKS[rank]}` }))
}

export function scrapperExpertSlots(c: Character, entries: ContentEntry[], history = c) {
  if (!c.systems.includes('sf2e') || !getSettings().scrapperExpertTokens) return []
  const selected = proficiencyFeats(c, 'Technomagical Scrapper')[0]
  if (!selected) return []
  const level = featTakenLevel(selected.feat)
  const prefix = 'scrapper-expert:'
  const skillIncreases = Object.fromEntries(Object.entries(c.skillIncreases ?? {}).filter(([key]) => !key.startsWith(prefix)))
  const priorCharacter = { ...c, skillIncreases, skillTokenUpgrades: history.skillTokenUpgrades?.filter(purchase =>
    purchase.level <= level && !purchase.payment.some(key => key.startsWith(prefix))) }
  const prior = scrapperRanksBefore(priorCharacter, entries, selected.feat.slot ?? '', selected.index)
  const savedSkill = SCRAPPER_SKILLS.find(skill => selected.feat.choice === skill || selected.feat.choice === `${skill} to Expert`)
  const craftingHistory = { ...priorCharacter, skillTokenUpgrades: history.skillTokenUpgrades?.filter(purchase =>
    !purchase.payment.some(key => key.startsWith(prefix))) }
  const craftingAtFeat = scrapperCraftingWithout({ ...craftingHistory, level }, entries)
  const craftingLevel = craftingAtFeat !== 1 && scrapperCraftingWithout(craftingHistory, entries) >= 2
    ? Array.from({ length: c.level - level + 1 }, (_, index) => level + index)
      .find(candidate => scrapperCraftingWithout({ ...craftingHistory, level: candidate }, entries) >= 2)
    : undefined
  return [
    ...(craftingLevel === undefined ? [] : [{ key: `${prefix}crafting:0`, level: craftingLevel }]),
    ...(SCRAPPER_SKILLS.every(skill => (prior[skill] ?? 0) >= 2)
      ? [{ key: `${prefix}${(savedSkill ?? 'Arcana').toLowerCase()}:0`, level }] : []),
  ]
}

const NEPHILIM_RESISTANCE_TYPES = ['Acid', 'Cold', 'Electricity', 'Fire', 'Sonic']

function automaticKnowledgeOptions(c: Character, entries: ContentEntry[], level: number, excludedIndex: number) {
  const character = { ...c, level, feats: c.feats.filter((feat, index) =>
    index !== excludedIndex && featTakenLevel(feat) <= level) }
  const ranks = ranksAt(character, entries)
  const grants = automaticFeatGrants(character, entries)
  const assurance = [...character.feats.filter(feat => feat.name === 'Assurance').map(feat => feat.choice),
    ...grants.filter(grant => grant.name === 'Assurance').map(grant =>
      grant.choice ?? /^Exceptional Artisan \((.+)\)$/.exec(grant.source)?.[1])]
  const used = new Set([...c.feats.filter((feat, index) => index !== excludedIndex && feat.name === 'Automatic Knowledge')
    .map(feat => feat.choice?.toLowerCase()), ...grants.filter(grant => grant.name === 'Automatic Knowledge')
    .map(grant => grant.choice?.toLowerCase())])
  const recallSkills = new Set(['arcana', 'computers', 'crafting', 'medicine', 'nature', 'occultism', 'religion', 'society'])
  return Object.keys(ranks).filter(skill => (recallSkills.has(skill.toLowerCase()) || /.+\s+lore$/i.test(skill))
    && ranks[skill] >= 2 && assurance.some(choice => choice?.toLowerCase() === skill.toLowerCase())
    && !used.has(skill.toLowerCase())).sort((a, b) => a.localeCompare(b))
}

const NATIVE_ENHANCED_SENSE_CHOICES: Record<string, string> = {
  Ysoki: 'Imprecise Scent',
  Formian: 'Imprecise Scent',
  Talphi: 'Imprecise Scent',
  Maraquoi: 'Imprecise Dermal Hearing',
  Moyishuu: 'Imprecise Emotionsense',
  Fonqugon: 'Imprecise Tremorsense',
}

function enhancedSensesOptions(c: Character, entries: ContentEntry[]) {
  const withoutEnhancedSenses = { ...c, feats: c.feats.filter(feat => feat.name !== 'Enhanced Senses') }
  return [...new Set(senses(withoutEnhancedSenses, entries).flatMap(({ value }) => {
    const match = /^(.+?) \((precise|imprecise)\) (\d+) feet$/i.exec(value)
    if (!match || Number(match[3]) < 1 || /telepath/i.test(match[1])) return []
    const precision = match[2][0].toUpperCase() + match[2].slice(1).toLowerCase()
    return [`${precision} ${match[1]}`]
  }))].sort((a, b) => a.localeCompare(b))
}

export function enhancedSensesChoice(c: Character, entries: ContentEntry[], index: number) {
  const feat = c.feats[index]
  if (!feat || feat.name !== 'Enhanced Senses') return undefined
  const options = enhancedSensesOptions(c, entries)
  if (feat.choice) return options.find(option => option.toLowerCase() === feat.choice?.trim().toLowerCase()) ?? feat.choice
  const native = NATIVE_ENHANCED_SENSE_CHOICES[c.ancestry ?? '']
  return native && options.includes(native) ? native : undefined
}

// AoN snapshots include item links, but not child action-page frequency text.
const DAILY_AUGMENTATION_ACTION_IDS = new Set([
  '175-cloak', '176-gaze', '178-regenerate', '179-life-buffer', '182-engange-hypernerves',
  '183-strength-of-the-colossi', '277-adrenal-boost', '292-raise-mental-defenses', '463-bloat',
  '465-glitterburst', '467-skunk-it', '474-solid-state-memory', '475-self-correct',
  '476-rapid-emf-charge', '482-spew-acid', '483-drift-charge', '484-hellsight',
  '486-engage-overdrive', '489-draining-touch', '495-necrotize-blood',
])

export const isQuickChargeHand = (name: string) =>
  /^quick-charge hand(?:\s*\((?:commercial|tactical|advanced|superior|elite)\))?$/i.test(name.trim())
export const isQuantumMultitoolAppendage = (name: string) =>
  /^quantum multitool appendage(?:\s*\((?:commercial|tactical)\))?$/i.test(name.trim())
export const isShriekingModulator = (name: string) =>
  /^shrieking modulator(?:\s*\((?:commercial|tactical|advanced|superior)\))?$/i.test(name.trim())
export const isSwarmAcidSplice = (name: string) =>
  /^swarm acid splice(?:\s*\((?:commercial|tactical|advanced|superior|elite|ultimate)\))?$/i.test(name.trim())
export const isQuillsAugmentation = (name: string) =>
  /^quills(?:\s*\((?:commercial|tactical|advanced|superior)\))?$/i.test(name.trim())
export const DRAGON_GLAND_TYPES = ['Acid', 'Cold', 'Electricity', 'Fire', 'Sonic'] as const
export const isDragonGland = (name: string) =>
  /^dragon gland(?:\s*\((?:commercial|tactical|advanced|superior|elite|ultimate)\))?(?:\s*\((?:acid|cold|electricity|fire|sonic)\))?$/i.test(name.trim())
export const dragonGlandType = (name: string) =>
  DRAGON_GLAND_TYPES.find(type => new RegExp(`\\(${type}\\)$`, 'i').test(name.trim()))
export const timedAugmentationFamily = (name: string) => isShriekingModulator(name) ? 'Shrieking Modulator'
  : /^nihili gaze(?:\s*\((?:commercial|tactical|advanced|superior)\))?$/i.test(name.trim()) ? 'Nihili Gaze'
    : isDragonGland(name) ? 'Dragon Gland' : isSwarmAcidSplice(name) ? 'Swarm Acid Splice' : undefined

export function dragonGlandStats(name: string, level: number) {
  if (!isDragonGland(name)) return undefined
  const grades = [
    { name: 'Commercial', level: 1, dice: 1, dc: 15 }, { name: 'Tactical', level: 2, dice: 2, dc: 16 },
    { name: 'Advanced', level: 7, dice: 4, dc: 23 }, { name: 'Superior', level: 12, dice: 6, dc: 29 },
    { name: 'Elite', level: 17, dice: 10, dc: 37 }, { name: 'Ultimate', level: 20, dice: 14, dc: 43 },
  ]
  const named = grades.find(grade => name.toLowerCase().includes(`(${grade.name.toLowerCase()})`))
  return grades.filter(grade => grade.level <= Math.max(level, named?.level ?? 1)).at(-1)
}

export function swarmAcidSpliceStats(name: string, level: number) {
  if (!isSwarmAcidSplice(name)) return undefined
  const grades = [
    { name: 'Commercial', level: 1, dice: 1, dc: 15 },
    { name: 'Tactical', level: 2, dice: 2, dc: 16 },
    { name: 'Advanced', level: 5, dice: 3, dc: 19 },
    { name: 'Superior', level: 10, dice: 5, dc: 27 },
    { name: 'Elite', level: 15, dice: 8, dc: 34 },
    { name: 'Ultimate', level: 18, dice: 12, dc: 38 },
  ]
  const named = grades.find(grade => name.toLowerCase().includes(`(${grade.name.toLowerCase()})`))
  return grades.filter(grade => grade.level <= Math.max(level, named?.level ?? 1)).at(-1)
}

export function quillsStats(name: string, level: number) {
  if (!isQuillsAugmentation(name)) return undefined
  const grades = [
    { name: 'Commercial', level: 5, dice: 2, persistentBleedDice: 1 },
    { name: 'Tactical', level: 9, dice: 4, persistentBleedDice: 1 },
    { name: 'Advanced', level: 13, dice: 6, persistentBleedDice: 2 },
    { name: 'Superior', level: 17, dice: 8, persistentBleedDice: 2 },
  ]
  const named = grades.find(grade => name.toLowerCase().includes(`(${grade.name.toLowerCase()})`))
  return grades.filter(grade => grade.level <= Math.max(level, named?.level ?? 5)).at(-1)
}

export function hasDailyAugmentationActivation(entry: ContentEntry) {
  if (entry.systems.includes('sf2e') && /^Charmed Smile(?: \((?:Commercial|Tactical|Advanced)\))?$/i.test(entry.name))
    return /\((?:Tactical|Advanced)\)$/i.test(entry.name)
  if (entry.systems.includes('sf2e') && isQuantumMultitoolAppendage(entry.name))
    return !/\(tactical\)$/i.test(entry.name.trim())
  const actionIds = String(entry.data.item_activation_action_ids ?? '').split(',').map(actionId => actionId.trim())
  return entry.name === 'Presence Intensifier' && entry.systems.includes('sf2e') && getSettings().presenceIntensifierDaily
    || entry.systems.includes('sf2e') && isQuickChargeHand(entry.name)
    || entry.data.item_daily_uses === true
    || /\b(?:once|twice|(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+times?)\s+per day\b/i
      .test(String(entry.data.markdown ?? ''))
    || actionIds.some(actionId => DAILY_AUGMENTATION_ACTION_IDS.has(actionId))
}

export function neuralDampener(c: Character) {
  if (!c.systems.includes('sf2e')) return undefined
  const augmentation = (c.augmentations ?? []).find(item => /^Neural Dampener(?:\s*\((?:Commercial|Tactical|Advanced)\))?$/i.test(item.name.trim()))
  if (!augmentation) return undefined
  const grade = /\((Tactical|Advanced)\)$/i.exec(augmentation.name.trim())?.[1]?.toLowerCase()
  return { augmentation, bonus: grade === 'advanced' ? 3 : grade === 'tactical' ? 2 : 1 }
}

export function augmentationBaseDailyUses(entry: ContentEntry, level?: number) {
  const grade = /^quick-charge hand\s*\((advanced|superior|elite)\)$/i.exec(entry.name.trim())?.[1]?.toLowerCase()
  if (entry.systems.includes('sf2e') && grade) return grade === 'elite' ? 3 : 2
  const maw = despoilerMawStats(entry.name, level)
  return entry.systems.includes('sf2e') && maw ? maw.uses : 1
}

const DESPOILER_MAW_GRADES = { commercial: { dice: 2, dc: 17, uses: 1 }, tactical: { dice: 4, dc: 23, uses: 1 },
  advanced: { dice: 6, dc: 29, uses: 2 }, superior: { dice: 10, dc: 37, uses: 2 }, elite: { dice: 14, dc: 43, uses: 3 } }
export function despoilerMawStats(name: string, level = 0) {
  const match = /^Despoiler Maw(?:\s*\((Commercial|Tactical|Advanced|Superior|Elite)\))?$/i.exec(name.trim())
  if (!match) return undefined
  const scaled = level >= 20 ? 'elite' : level >= 17 ? 'superior' : level >= 12 ? 'advanced' : level >= 7 ? 'tactical' : 'commercial'
  const named = match[1]?.toLowerCase() ?? 'commercial'
  const order = Object.keys(DESPOILER_MAW_GRADES)
  const grade = order.indexOf(scaled) > order.indexOf(named) ? scaled : named
  return DESPOILER_MAW_GRADES[grade as keyof typeof DESPOILER_MAW_GRADES]
}

export function featChoiceOptions(name: string, c: Character, entries: ContentEntry[], slotKey: string, selectedIndex?: number,
  category?: FeatSlotCategory): string[] | undefined {
  const index = selectedIndex ?? c.feats.findIndex((feat) => feat.slot === slotKey)
  if (['Rogue Dedication', 'Pathfinder Agent Dedication', 'Wayfinder Resonance Tinkerer'].includes(name) && c.systems.includes('pf2e')) return undefined
  if (name === 'Quah Bond' && c.systems.includes('pf2e')) return Object.keys(QUAH_BOND_SKILLS)
  if (name === VERSATILE_THESIS_FEAT.name) return versatileThesisOptions(c, index)
  if (name === 'Adaptive Visual Receptors' && c.systems.includes('sf2e')) {
    const level = index >= 0 ? featTakenLevel(c.feats[index]) : Number(slotKey.split(':')[1]) || c.level
    const prior = { ...c, level, feats: c.feats.filter((feat, i) => i !== index
      && (featTakenLevel(feat) < level || featTakenLevel(feat) === level && (index < 0 || i < index))) }
    const vision = senses(prior, entries).map(sense => sense.value.toLowerCase())
    if (vision.some(value => value.includes('darkvision'))) {
      const used = new Set(c.feats.flatMap((feat, i) => i !== index && feat.name === name && feat.choice ? [feat.choice] : []))
      return ['Low-Light Vision', 'Darkvision'].filter(choice => !used.has(choice))
    }
    const next = vision.some(value => value.includes('low-light vision')) ? 'Darkvision' : 'Low-Light Vision'
    const used = c.feats.some((feat, i) => i !== index && feat.name === name && feat.choice === next)
    return used ? [] : [next]
  }
  if (name === 'Enhanced Senses' && c.systems.includes('sf2e')) return enhancedSensesOptions(c, entries)
  if (name === 'Versatile Technomancer' && c.systems.includes('sf2e')) return versatileTechnomancerLanguageOptions(c)
  if (name === 'Versatile Firmware' && c.systems.includes('sf2e') && c.className === 'Technomancer') {
    const level = Math.min(c.level, Number(slotKey.split(':')[1]) || c.level)
    const advancedLanguages = c.feats.flatMap((feat, featIndex) =>
      feat.name === 'Advanced Cross-platform Application' && feat.choice && featTakenLevel(feat) <= level
        && featChoiceOptions(feat.name, c, entries, feat.slot ?? slotKey, featIndex)?.includes(feat.choice)
        ? [feat.choice] : [])
    return versatileFirmwareLanguageOptions(c, advancedLanguages, index)
  }
  if (name === 'Greater Cross-platform Application' && c.systems.includes('sf2e') && c.className === 'Technomancer') {
    const level = Math.min(c.level, Number(slotKey.split(':')[1]) || c.level)
    const firmwareLanguages = c.feats.flatMap((feat, featIndex) =>
      feat.name === 'Versatile Firmware' && feat.choice && featTakenLevel(feat) <= level
        && featChoiceOptions(feat.name, c, entries, feat.slot ?? slotKey, featIndex)?.includes(feat.choice)
        ? [feat.choice] : [])
    return greaterCrossPlatformLanguageOptions(c, firmwareLanguages, index)
  }
  if (c.systems.includes('sf2e') && c.className === 'Technomancer'
    && ['Cross-platform Application', 'Advanced Cross-platform Application'].includes(name)) {
    const level = Math.min(c.level, Number(slotKey.split(':')[1]) || c.level)
    if (name === 'Cross-platform Application') {
      if (!c.technomancerProgrammingLanguage) return []
      const used = new Set([c.technomancerProgrammingLanguage, ...c.feats.flatMap((feat, featIndex) =>
        featIndex !== index && feat.name === 'Cross-platform Application' && feat.choice ? [feat.choice] : [])])
      return TECHNOMANCER_PROGRAMMING_LANGUAGES.filter(language => !used.has(language))
    }
    const crossPlatformLanguages = c.feats.flatMap((feat, featIndex) =>
      feat.name === 'Cross-platform Application' && feat.choice && featTakenLevel(feat) <= level
        && featChoiceOptions(feat.name, c, entries, feat.slot ?? '', featIndex)?.includes(feat.choice)
        ? [feat.choice] : [])
    const advancedLanguages = new Set(c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === 'Advanced Cross-platform Application' && feat.choice ? [feat.choice] : []))
    return [...new Set(crossPlatformLanguages)].filter(language => !advancedLanguages.has(language))
  }
  if (name === 'Automatic Knowledge') {
    const level = Math.min(c.level, Number(slotKey.split(':')[1]) || c.level)
    const choices = automaticKnowledgeOptions(c, entries, level, index)
    for (const feat of c.feats) {
      if (feat.name !== 'Assurance' || !feat.choice || featTakenLevel(feat) <= level) continue
      const planned = automaticKnowledgeOptions(c, entries, featTakenLevel(feat), index)
        .find(skill => skill.toLowerCase() === feat.choice?.toLowerCase())
      if (planned && !choices.includes(planned)) choices.push(planned)
    }
    return choices.sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Experienced Laborer' && c.systems.includes('sf2e')) {
    const saved = c.feats[index]?.name === name ? c.feats[index].choice?.trim().replace(/\s+/g, ' ') : undefined
    const lore = saved && !/^lore$/i.test(saved) ? /\s+lore$/i.test(saved) ? saved : `${saved} Lore` : undefined
    return commonLoreOptions([...c.lores.map(item => item.name), ...(lore ? [lore] : [])], c.deity)
      .filter(option => /ing\s+lore$/i.test(option))
  }
  if (name === 'Finely Grown' && c.systems.includes('pf2e')) {
    const alreadyChosen = new Set(c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && feat.choice ? [feat.choice] : []))
    return [...new Set(c.equipment.flatMap(item => {
      const base = item.qty > 0 ? dailyGraftBase(item.name) : undefined
      return base && !alreadyChosen.has(base) ? [base] : []
    }))].sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Finely Inked' && c.systems.includes('pf2e')) {
    const alreadyChosen = new Set(c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && feat.choice ? [feat.choice] : []))
    return [...new Set(c.equipment.flatMap(item => {
      const base = item.qty > 0 ? tattooDailyBase(entries.find(entry => entry.name === item.name && entry.kind === 'item' && !entry.deleted
        && entry.systems.includes('pf2e'))) : undefined
      return base && !alreadyChosen.has(base) ? [base] : []
    }))].sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Finely Tuned' && c.systems.includes('sf2e')) {
    const alreadyChosen = new Set(c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && feat.choice ? [feat.choice] : []))
    return [...new Set((c.augmentations ?? []).flatMap(augmentation => {
      const entry = entries.find(candidate => candidate.id === augmentation.entryId)
      return entry && entry.kind === 'item' && !entry.deleted && entry.systems.includes('sf2e')
        && String(entry.data.item_category).toLowerCase() === 'augmentations' && !featRarity(entry)
        && (hasDailyAugmentationActivation(entry) || getSettings().timedAugmentationsFinelyTuned && !!timedAugmentationFamily(entry.name))
        && ![...alreadyChosen].some(choice => choice === augmentation.name
          || !!timedAugmentationFamily(choice) && timedAugmentationFamily(choice) === timedAugmentationFamily(augmentation.name))
        ? [augmentation.name] : []
    }))].sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Leshy Familiar' && c.systems.includes('pf2e')) return ['Plant', 'Fungus']
  if (c.systems.includes('pf2e') && ['Divine Emissary', 'Leshy Familiar Secrets'].includes(name)) {
    const highest = Math.max(0, ...Object.entries(classSpellSlots(c) ?? c.spellcasting?.slots ?? {})
      .filter(([rank, count]) => Number(rank) > 0 && count > 0).map(([rank]) => Number(rank)))
    return name === 'Divine Emissary'
      ? ['Erudite', 'Luminous', ...(highest >= 3 ? ['Medic'] : []), 'Radiant']
      : ['Grasping Tendrils', 'Purify Air', ...(highest >= 2 ? ['Verdant Burst'] : [])]
  }
  if (name.toLowerCase() === 'warrior of legend dedication' && c.systems.includes('pf2e')) {
    return [...WARRIOR_LEGEND_DAMAGE_TYPES]
  }
  if (name === "Storyteller's Mask" && c.systems.includes('pf2e')) {
    const traditions = [
      ...(activeFeatsNamed(c, 'Wizard Dedication').length || activeFeatsNamed(c, 'Spellshot Dedication').length ? ['Arcane'] : []),
      ...(activeFeatsNamed(c, 'Druid Dedication').length ? ['Primal'] : []),
    ]
    return traditions
  }
  const background = slotKey === 'skill:1:scholar' || slotKey.startsWith('skill:1:background:')
    ? byName(entries, 'background', c.background) : undefined
  const fixedBackgroundChoice = background?.data[`background_choice_${name}`]
  if (name !== 'Assurance' && typeof fixedBackgroundChoice === 'string') return [fixedBackgroundChoice]
  if (name === 'Researched Spell Resistance') return researchedSpellResistanceVariants(c, entries)
  if (c.systems.includes('sf2e') && ['A Life for a Life', 'Biting Corpsefolk'].includes(name)) {
    const used = new Set(c.feats.flatMap((feat, featIndex) => featIndex !== index && (!slotKey || feat.slot !== slotKey)
      && feat.name === name && feat.choice ? [name === 'Biting Corpsefolk' ? corpsefolkAttackChoice(feat.choice) : feat.choice] : []))
    return (name === 'A Life for a Life' ? CORPSEFOLK_CANTRIPS : CORPSEFOLK_ATTACKS).filter(choice => !used.has(choice))
  }
  if (name === 'Creative Combat' && c.systems.includes('sf2e')) return CREATIVE_COMBAT_CHOICES
  if (name === 'Crossblooded Evolution' && c.systems.includes('pf2e')) {
    const own = selectedSubclass(c, entries)
    return entries.filter(entry => entry.kind === 'subclass' && !entry.deleted && entry.data.class === 'Sorcerer'
      && entry.systems.includes('pf2e') && entry.name !== own).map(entry => entry.name).sort()
  }
  if (name === 'Elemental Evolution') {
    const element = c.barbarianElement && ELEMENTAL_INSTINCTS[c.barbarianElement]
    return element && c.elementalDamage ? [...element.damage, element.evolution]
      .filter(damage => damage !== c.elementalDamage).map(cap) : []
  }
  if (name === 'Planar Resilience' && c.systems.includes('pf2e')) return ['Cold', 'Fire']
  if (name === "Shooter's Camouflage" && c.systems.includes('pf2e')) return ['Natural', 'Urban']
  if (name === 'Nephilim Resistance' && c.systems.includes('pf2e')) return NEPHILIM_RESISTANCE_TYPES
  if (name === 'Magical Resistance' && c.systems.includes('pf2e')) return ['Cold', 'Electricity', 'Sonic']
  if (name === 'Hardened Chassis' && c.systems.includes('pf2e')) return ['Bludgeoning', 'Piercing', 'Slashing']
  if (name === 'Extraplanar Supplication' && c.systems.includes('pf2e')) return EXTRAPLANAR_SUPPLICATION_SPELLS
  if (name === 'Rites of Convocation' && c.systems.includes('pf2e')) {
    const traditions = new Set((classSpellcasting(c, entries)?.traditions ?? []).map(tradition => tradition.toLowerCase()))
    return [...new Set(entries.filter(entry => entry.kind === 'spell' && entry.systems.includes('pf2e') && /^Summon\b/i.test(entry.name)
      && tokens(entry.data.tradition).some(tradition => traditions.has(tradition.toLowerCase()))).map(entry => entry.name))].sort()
  }
  if (name === 'Arcane School Spell' && c.systems.includes('pf2e')) {
    return [...new Set(entries.filter(entry => entry.kind === 'subclass' && !entry.deleted
      && entry.data.class === 'Wizard' && typeof entry.data.grants_focus_spells === 'string'
      && entry.systems.includes('pf2e')).map(entry => entry.name))].sort()
  }
  if (CLASS_FEAT_GRANTS[name] && c.systems.includes('pf2e')) {
    const choiceLevel = index >= 0 ? featTakenLevel(c.feats[index])
      : Number(/^[^:]+:(\d+)/.exec(slotKey)?.[1]) || c.level
    const level = isBasicClassFeatGrant(name) ? 2 : Math.floor(choiceLevel / 2)
    if (level < 1) return []
    const used = new Set(c.feats.filter((feat, featIndex) => featIndex !== index
      && CLASS_FEAT_GRANTS[feat.name] && feat.choice).map(feat => feat.choice!))
    const check = featPrerequisiteChecker(c, entries, level, index)
    return [...new Set(entries.filter(entry => entry.kind === 'feat' && !entry.deleted
      && entry.systems.includes('pf2e') && entry.level >= 1 && entry.level <= level
      && entry.traits.some(trait => trait.toLowerCase() === CLASS_FEAT_GRANTS[name].toLowerCase())
      && !used.has(entry.name) && !check(entry).missing.length).map(entry => entry.name))].sort()
  }
  if (name === 'Bestial Manifestation' && c.systems.includes('pf2e')) return ['Claw', 'Hoof', 'Jaws', 'Tail']
  if (name === 'Sublime Mobility' && c.systems.includes('pf2e')) return ['Climb', 'Swim']
  if (name === 'Arcane Locomotion' && c.systems.includes('pf2e')) return ['Climb', 'Swim']
  if (name === 'Backup Runic Enhancement' && c.systems.includes('pf2e')) {
    const ranks = ranksAt(c, entries)
    return [['Arcane', 'Arcana'], ['Primal', 'Nature'], ['Occult', 'Occultism'], ['Divine', 'Religion']]
      .filter(([, skill]) => (ranks[skill] ?? 0) >= 1)
      .flatMap(([tradition]) => ['Runic Body', 'Runic Weapon'].map(spell => `${tradition}: ${spell}`))
  }
  if (name === 'Runic Tattoo' && c.systems.includes('pf2e')) return RUNESMITH_RUNES.filter(rune => rune.level <= c.level && (c.className !== 'Runesmith' || !c.runicRepertoire?.length || c.runicRepertoire.includes(rune.name))).map(rune => rune.name)
  if (name === 'Nephilim Lore' && c.systems.includes('pf2e')) return ['Diplomacy', 'Intimidation']
  if (name === 'Sanctified Soul' && c.systems.includes('pf2e')) return ['Holy', 'Unholy']
  if (name === 'Cleric Dedication' && c.systems.includes('pf2e')) {
    const { options, required } = deitySanctification(c, entries)
    return required || !options.length ? undefined : options
  }
  if (name === 'Energized Spark' && c.systems.includes('pf2e')) {
    const options = ['Air (Slashing)', 'Cold', 'Earth (Bludgeoning)', 'Electricity', 'Fire',
      'Metal (Slashing)', 'Poison', 'Sonic', 'Vitality', 'Void', 'Water (Bludgeoning)', 'Wood (Piercing)']
    const damage = (choice: string) => /\(([^)]+)\)$/.exec(choice)?.[1] ?? choice
    const used = new Set(c.feats.flatMap((feat, featIndex) => featIndex !== index && feat.name === name && feat.choice
      ? [damage(feat.choice)] : []))
    return options.filter(choice => !used.has(damage(choice)))
  }
  if (name === 'Kitsune Spell Familiarity' && c.systems.includes('pf2e')) {
    return KITSUNE_SPELL_FAMILIARITY_CANTRIPS.filter(spell =>
      entries.some(entry => entry.kind === 'spell' && !entry.deleted && entry.name === spell
        && entry.systems.includes('pf2e') && entry.traits.some(trait => trait.toLowerCase() === 'cantrip')
        && String(entry.data.tradition ?? '').toLowerCase().split(/,\s*/).includes('divine')))
  }
  if (name === 'Splendid Companion') return ['Nimble', 'Savage']
  if (name === 'Mature Trained Companion') return ['Intimidation', 'Stealth', 'Survival']
  if (name === 'Gnome Obsession' && c.systems.includes('pf2e')) {
    const selected = index >= 0 ? c.feats[index]?.choice : undefined
    const lores = [...commonLoreOptions(deityGrantedLores(c), c.deity), ...c.lores.map(lore => lore.name),
      ...backgroundSkills(byName(entries, 'background', c.background), c), ...featLores(c, entries),
      ...(selected ? [selected] : [])].filter(lore => /.+\s+lore$/i.test(lore))
    return [...new Map(lores.map(lore => [lore.toLowerCase(), lore])).values()].sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Lizardfolk Lore') return ['Nature, Astrology Lore', 'Nature, Lizardfolk Lore',
    'Occultism, Astrology Lore', 'Occultism, Lizardfolk Lore']
  if (name === 'Memories of Valor' && c.systems.includes('sf2e')) {
    const ranks = ranksAt(c, entries)
    return [...new Set([...statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name),
      ...c.lores.map(lore => lore.name), ...Object.keys(ranks).filter(skill => /\bLore$/i.test(skill))])]
      .filter(skill => (ranks[skill] ?? 0) < 3)
      .sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Automaton Armament' && c.systems.includes('pf2e')) return ['Claw', 'Pincer']
  if (name === 'First World Armaments' && c.systems.includes('pf2e')) return ['Claw', 'Hoof', 'Horn', 'Jaws']
  if (name === 'Living Weapon' && c.systems.includes('pf2e')
    && (category === 'ancestry' || c.feats[index]?.type === 'Ancestry Feat' || slotKey.startsWith('ancestry:'))) {
    const used = new Set(c.feats.flatMap((feat, featIndex) => featIndex !== index && feat.name === name
      && feat.type === 'Ancestry Feat' && feat.choice ? [feat.choice] : []))
    return FLESHWARP_LIVING_WEAPONS.map(attack => attack.name)
      .filter(choice => !used.has(choice) && (choice !== 'Spider Leg' || getSettings().spiderLegLivingWeapon))
  }
  if (name === 'Iruxi Armaments') {
    const used = new Set(c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && feat.choice ? [feat.choice] : []))
    return ['Claws', 'Fangs', 'Tail'].filter(choice => !used.has(choice))
  }
  if (name === "Witch's Armaments" && c.systems.includes('pf2e')) {
    const used = new Set(c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && feat.choice ? [feat.choice] : []))
    return WITCH_ARMAMENTS.filter(choice => !used.has(choice))
  }
  if (name === 'Brutal Anatomy') {
    const used = new Set(c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && feat.choice ? [feat.choice] : []))
    return ['Claw', 'Jaws', 'Tail'].filter(choice => !used.has(choice))
  }
  if (name === 'Ancestral Resistance' && c.systems.includes('sf2e') && c.ancestry === 'Kasatha') {
    const used = new Set(c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && feat.choice ? [feat.choice] : []))
    return ['Cold', 'Fire'].filter(choice => !used.has(choice))
  }
  if (name === 'Predatory' && c.systems.includes('sf2e')) {
    const used = new Set(c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && feat.choice ? [feat.choice] : []))
    return ['Claw', 'Jaws'].filter(choice => !used.has(choice))
  }
  if (name === 'Reinforced Skeleton') return ['Cold, Slashing', 'Cold, Piercing', 'Electricity, Slashing',
    'Electricity, Piercing', 'Fire, Slashing', 'Fire, Piercing']
  if (name === 'Assurance') {
    const performer = activeFeatsNamed(c, 'Natural Performer')
      .find(feat => slotKey === `skill:1:natural-performer:${feat.slot ?? 'unslotted'}`)
    const operativeLevel = /^skill:1:operative-specialization:(\d+)$/.exec(slotKey)?.[1]
    const versatileOperative = activeFeatsNamed(c, 'Versatile Operative').find(feat =>
      slotKey === `skill:1:versatile-operative:${feat.slot ?? `unslotted-${c.feats.indexOf(feat)}`}`)
    const mechanicLevel = /^skill:1:mechanic-ingenuity:(\d+)$/.exec(slotKey)?.[1]
    const masteryLevel = skillMasterySlots(c).find(slot => slotKey === `skill:1:skill-mastery:${slot.id}`)?.level
    const level = Math.min(c.level, performer ? featTakenLevel(performer)
      : versatileOperative ? featTakenLevel(versatileOperative)
        : masteryLevel ?? (Number(operativeLevel ?? mechanicLevel ?? slotKey.split(':')[1]) || c.level))
    const ranks = ranksAt({ ...c, level }, entries)
    const skills = new Set(statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name))
    const used = new Set(c.feats.flatMap((feat, i) => i !== index && feat.name === name && feat.choice ? [feat.choice] : []))
    const versatileSkill = versatileOperative?.choice
      ? tokens(subclassOptions({ ...c, className: 'Operative' }, entries)
        .find(entry => entry.name === versatileOperative.choice)?.data.skill)[0] : undefined
    const required = performer ? 'Performance' : operativeLevel ? operativeSpecializationSkill(c)
      : versatileOperative ? versatileSkill : fixedBackgroundChoice || background?.data.background_skill
    return Object.keys(ranks).filter(skill => (skills.has(skill) || / lore$/i.test(skill))
      && ranks[skill] >= 1 && !used.has(skill) && (!required || skill === required)
      && (!mechanicLevel || ['Computers', 'Crafting'].includes(skill))).sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Elf Atavism' || name === 'Elven Atavism') return elfAtavismOptions(c, entries)
    .map(entry => entry.name).sort((a, b) => a.localeCompare(b))
  if (name === 'Chosen of Lamashtu') return chosenOfLamashtuHeritages(c, entries)
    .map(entry => entry.name).sort((a, b) => a.localeCompare(b))
  if (name === 'Elemental Modulation' && c.systems.includes('pf2e'))
    return ['Corrosive', 'Flame', 'Plasma']
  if (name === 'Intellectual Failsafe' && c.systems.includes('pf2e')) {
    const used = new Set(c.feats.flatMap((feat, i) => i !== index && feat.name === name && feat.choice ? [feat.choice] : []))
    const sources = [...classFeatures(entries, c), ...c.feats.filter(feat => featTakenLevel(feat) <= c.level)
      .map(feat => selectedFeatEntry(c, entries, feat.name, feat.sourceId))
      .filter((entry): entry is ContentEntry => !!entry && entry.traits.some(trait => trait.toLowerCase() === 'inventor'))]
    return [...new Set(sources.filter(entry => entry.traits.some(trait => trait.toLowerCase() === 'unstable')
      || entry.kind === 'classFeature' && entry.name === 'Explode' && entry.data.class === 'Inventor'
      || entry.kind === 'feat' && /\bunstable function\b/i.test(entry.description))
      .map(entry => entry.name).filter(choice => !used.has(choice)))].sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Mutantest Goblin' && c.systems.includes('sf2e'))
    return ['Bioelectricity', 'Chromatophores', 'Extra Limbs', 'Flight', 'Gills', 'Limited Telepathy', 'Mutant Magic', 'Suckers']
  if (name === 'Exocortex Experimenter' && c.systems.includes('sf2e')) {
    const used = new Set([c.subclass?.toLowerCase(),
      ...c.feats.filter((feat, i) => i !== index && feat.name === name).map(feat => feat.choice?.toLowerCase())])
    return MECHANIC_EXOCORTEXES.filter(option => !used.has(option.toLowerCase()))
  }
  if (name === 'Expansive Array' && c.systems.includes('sf2e')) return expansiveArrayChoices(c, index)
  const customization = /^(Commercial|Tactical|Advanced|Superior) Customization$/.exec(name)
  if (customization && c.systems.includes('sf2e') && c.className === 'Mechanic') {
    const grade = customization[1] as keyof typeof DRONE_CUSTOMIZATIONS
    const base = grade === 'Commercial' ? 3 : 2
    const feats = activeFeatsNamed(c, name)
    const current = index < 0 ? -1 : feats.indexOf(c.feats[index])
    const selected = (Object.keys(DRONE_CUSTOMIZATIONS) as Array<keyof typeof DRONE_CUSTOMIZATIONS>)
      .flatMap(other => droneCustomizations(c, other).filter((_, position) =>
        other !== grade || current < 0 || position !== base + current))
    const personality = selected.some(item => item.name === 'Artificial Personality' || item.name === 'Sapient')
    return DRONE_CUSTOMIZATIONS[grade].filter(option =>
      (option.repeatable || !selected.some(item => item.name === option.name))
      && (!['Linguistic Upload', 'Glow Up'].includes(option.name) || personality)).map(option => option.name)
  }
  if (name === 'Convertible Chassis' && c.systems.includes('sf2e')) {
    const base = c.mechanicDroneBaseChassis ?? c.mechanicDroneChassis
    const used = new Set(c.feats.filter((feat, i) => i !== index && feat.name === name).map(feat => feat.choice))
    return DRONE_CHASSIS.filter(option => option !== base && !used.has(option))
  }
  if (name === 'Advanced Drone' && c.systems.includes('sf2e')) return ['Burly', 'Deft']
  if (name === 'Superior Drone' && c.systems.includes('sf2e')) {
    const used = new Set(c.feats.filter((feat, i) => i !== index && feat.name === name).map(feat => feat.choice))
    return ['Ambusher', 'Bully', 'Daredevil', 'Racer', 'Tracker', 'Wrecker'].filter(option => !used.has(option))
  }
  if (name === 'Hellknight Dedication') return HELLKNIGHT_ORDERS
  if (ORDER_TRAINING_FEATS.includes(name)) return orderTrainingChoices(c, name, index)
  if (name === 'Deflective Plating') return ['Acid', 'Bludgeoning', 'Cold', 'Electricity', 'Fire', 'Piercing', 'Slashing', 'Sonic']
  const ancestryGrant = ancestrySkillGrant(c, entries, name)
  if (SKILLS_TAB_ANCESTRY_GRANTS.includes(name) && (index < 0 || !c.feats[index].choice)) return undefined
  if (ancestryGrant && index >= 0) {
    const ranks = ancestrySkillBefore(c, entries, index)
    if (!ranks[ancestryGrant.skill]) return undefined
    return statDefs(c).filter(stat => stat.kind === 'skill' && !ranks[stat.name]).map(stat => stat.name).sort()
  }
  const familiarityOptions = familiarityChoiceOptions(name, c, entries)
  if (familiarityOptions) return familiarityOptions
  if (name === 'Clan Lore') return Object.keys(CLAN_LORE_OPTIONS).sort((a, b) => clanLoreLabel(a).localeCompare(clanLoreLabel(b)))
  if (name === 'Dongun Education') return Object.keys(DONGUN_EDUCATION_LORES)
  if (name === 'Knowledge Of The Realm Before' && c.systems.includes('pf2e')) return ['Fey Lore', 'First World Lore']
  if ((name === 'Eye for Treasure' || name === 'Expressive Face') && index >= 0) {
    const ranks = ancestrySkillBefore(c, entries, index)
    if ((ranks[name === 'Expressive Face' ? 'Diplomacy' : 'Crafting'] ?? 0) < 1) return undefined
    return statDefs(c).filter(stat => stat.kind === 'skill' && !(ranks[stat.name] ?? 0))
      .map(stat => stat.name).sort((a, b) => a.localeCompare(b))
  }
  if (name === "Officer's Medical Training" && index >= 0) {
    const ranks = ancestrySkillBefore(c, entries, index)
    if (!(ranks.Medicine ?? 0)) return undefined
    const savedLore = c.feats[index].choice
    return [...new Set([...statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name),
      ...c.lores.map(lore => lore.name), ...(savedLore && /.+\s+lore$/i.test(savedLore) ? [savedLore] : [])])]
      .filter(skill => !(ranks[skill] ?? 0)).sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Unconventional Weaponry') {
    const level = Number(slotKey.split(':')[1]) || (index >= 0 ? featTakenLevel(c.feats[index]) : c.level)
    const atLevel = { ...c, level, feats: c.feats.filter((feat, i) => i !== index && featTakenLevel(feat) <= level) }
    return [...new Set(gearPickerEntries(entries, 'weapon').filter(entry =>
      entry.systems.some(system => c.systems.includes(system))
      && (uncommonWeapon(entry) || !featRarity(entry) || /^Shobhad Longrifle(?: \(Pathfinder\))?$/.test(entry.name) && featRarity(entry) === 'Rare')
      && (['Simple', 'Martial'].includes(weaponCategory(entry)) || weaponCategory(entry) === 'Advanced' && weaponRanks(atLevel, entries).Martial >= 1))
      .map(entry => unconventionalWeaponChoice(entries, entry.name)))].sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Technomagical Scrapper') {
    const variants = scrapperVariants(scrapperRanksBefore(c, entries, slotKey, index))
    return variants.length ? variants.map(variant => variant.label) : undefined
  }
  if (name === 'Adopted Ancestry') return [...new Set(entries.filter((entry) => entry.kind === 'ancestry' && !entry.deleted && !isVersatileHeritage(entry)
    && entry.name !== c.ancestry && entry.systems.some((system) => c.systems.includes(system))
    && contentAccessGranted(c, entry)).map((entry) => entry.name))]
    .sort((a, b) => a.localeCompare(b))
  if (name === 'Skill Training') {
    const ranks = ranksAt({ ...c, feats: c.feats.filter((_, i) => i !== index) }, entries)
    return statDefs(c).filter((stat) => stat.kind === 'skill' && !ranks[stat.name]).map((stat) => stat.name)
      .sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Weapon Proficiency') {
    const feat = { name, type: 'General Feat', level: 1, ...(slotKey ? { slot: slotKey } : {}) }
    const feats = index < 0 ? [...c.feats, feat] : c.feats.map((existing, i) => i === index ? { ...existing, name } : existing)
    const candidateIndex = index < 0 ? feats.length - 1 : index
    const grants = weaponProficiencyGrants({ ...c, level: Math.max(c.level, featTakenLevel(feats[candidateIndex])), feats }, entries)
    if (grants.find((grant) => grant.index === candidateIndex)?.martial) return undefined
    const used = new Set(grants.flatMap((grant) => grant.index !== candidateIndex && !grant.martial && grant.feat.choice
      ? [grant.feat.choice.toLowerCase()] : []))
    return [...new Set(entries.filter((entry) => entry.kind === 'weapon' && !entry.deleted && weaponCategory(entry) === 'Advanced'
      && entry.systems.some((system) => c.systems.includes(system)) && !used.has(entry.name.toLowerCase())).map((entry) => entry.name))]
      .sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Advanced Weapon Training' && c.systems.includes('pf2e')) {
    const used = new Set(c.feats.flatMap((feat, i) => i !== index && feat.name === name && feat.choice ? [feat.choice.toLowerCase()] : []))
    return [...new Set(entries.filter(entry => entry.kind === 'weapon' && !entry.deleted && weaponCategory(entry) === 'Advanced'
      && entry.systems.some(system => c.systems.includes(system))).map(entry => String(entry.data.weapon_group ?? '').trim())
      .filter(group => group && !used.has(group.toLowerCase())))].sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Martial Exercise' && c.systems.includes('pf2e')) {
    return [...new Set(entries.filter(entry => entry.kind === 'weapon' && !entry.deleted
      && entry.systems.includes('pf2e') && weaponCategory(entry) !== 'Unarmed')
      .map(entry => String(entry.data.weapon_group ?? '').trim()).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Order Explorer') return availableOrders(c, index)
  if (name === 'Mercy') {
    const used = new Set(c.feats.flatMap((feat, i) => i !== index && feat.name === name && feat.choice ? [feat.choice] : []))
    return ['Mercy of the Body', 'Mercy of Grace', 'Mercy of the Mind'].filter(choice => !used.has(choice))
  }
  if (name === 'Multifarious Muse') {
    const used = new Set([selectedSubclass(c, entries), ...c.feats.flatMap((feat, i) =>
      i !== index && feat.name === name && featTakenLevel(feat) <= c.level && feat.choice ? [feat.choice] : [])])
    return subclassOptions({ ...c, className: 'Bard' }, entries).map(entry => entry.name).filter(muse => !used.has(muse))
  }
  if (name === 'Order Magic') return orderMagicOptions(c, index)
  if (name === 'Canny Acumen') return [...CANNY_STATS]
  if (name === 'Beast Trainer') return ['Pet', 'Train Animal']
  if (name === 'Touch of the Sea') return ['Gale Blast', 'Spout']
  if (name === 'Improved Invigorating Elixir' && c.systems.includes('pf2e')) return ['Physical Invigoration', 'Mental Invigoration']
  if (name === 'Free Heart') return [...new Set(entries.filter(entry => entry.kind === 'background' && !entry.deleted
    && entry.systems.some(system => c.systems.includes(system)) && entry.name !== c.background
    && !featRarity(entry)).map(entry => entry.name))].sort((a, b) => a.localeCompare(b))
  if (name === 'Exceptional Artisan') {
    const level = Math.min(c.level, index >= 0 ? featTakenLevel(c.feats[index]) : Number(slotKey.split(':')[1]) || c.level)
    const ranks = ranksAt({ ...c, level }, entries)
    return [...new Set([...statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name), ...c.lores.map(lore => lore.name)])]
      .filter(skill => (ranks[skill] ?? 0) >= 3).sort()
  }
  if (name === 'Versatile Racket') {
    const used = new Set([selectedSubclass(c, entries), ...c.feats.flatMap((feat, i) =>
      i !== index && feat.name === name && featTakenLevel(feat) <= c.level && feat.choice ? [feat.choice] : [])])
    return ROGUE_RACKETS.filter(racket => racket !== 'Avenger' && !used.has(racket)
      && (racket !== 'Eldritch Trickster' || eldritchTricksterDedications(entries).size > 0)).sort((a, b) => a.localeCompare(b))
  }
  if (name === 'Versatile Investigator') {
    const used = new Set([selectedSubclass(c, entries), ...c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && featTakenLevel(feat) <= c.level && feat.choice ? [feat.choice] : [])])
    return subclassOptions({ ...c, className: 'Investigator' }, entries)
      .filter(method => method.data.subclass_type !== 'fatal-method'
        && (method.name !== 'Esoterica' || activeFeatsNamed(c, 'Palatine Detective Dedication').length > 0)
        && !used.has(method.name))
      .map(method => method.name)
  }
  if (name === 'Versatile Researcher') {
    const used = new Set([selectedSubclass(c, entries), ...c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && featTakenLevel(feat) <= c.level && feat.choice ? [feat.choice] : [])])
    return [...new Set(subclassOptions({ ...c, className: 'Alchemist' }, entries)
      .filter(field => !used.has(field.name)).map(field => field.name))]
  }
  if (name === 'Versatile Gunslinger') {
    const used = new Set([selectedSubclass(c, entries), ...c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && featTakenLevel(feat) <= c.level && feat.choice ? [feat.choice] : [])])
    return [...new Set(subclassOptions({ ...c, className: 'Gunslinger' }, entries)
      .filter(way => way.name !== 'Way of the Spellshot' && !used.has(way.name))
      .map(way => way.name))]
  }
  if (name === 'Versatile Envoy' && c.systems.includes('sf2e')) {
    const used = new Set([selectedSubclass(c, entries), ...c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && featTakenLevel(feat) <= c.level && feat.choice ? [feat.choice] : [])])
    return [...new Set(subclassOptions({ ...c, className: 'Envoy' }, entries)
      .filter(style => !used.has(style.name))
      .map(style => style.name))]
  }
  if (name === 'Versatile Operative' && c.systems.includes('sf2e')) {
    const used = new Set([selectedSubclass(c, entries), ...c.feats.flatMap((feat, featIndex) =>
      featIndex !== index && feat.name === name && featTakenLevel(feat) <= c.level && feat.choice ? [feat.choice] : [])])
    return [...new Set(subclassOptions({ ...c, className: 'Operative' }, entries)
      .filter(specialization => !used.has(specialization.name))
      .map(specialization => specialization.name))]
  }
  if (name === 'Hold Mark') return ['Burning Sun', "Death's Head", 'Defiled Corpse', 'Empty Hand']
  if (name === 'Emblazon Energy' && c.systems.includes('pf2e')) return ['Acid', 'Cold', 'Electricity', 'Fire', 'Sonic']
  if (name === 'Orc Warmask') return Object.keys(WARMASK_SOURCES)
  if (name === 'Alloyed Attacks') return ['Cold Iron', 'Silver', ...(c.level >= 13 ? ['Adamantine'] : [])]
  if (name === 'Favored Prey') return ['Animals', 'Beasts', 'Dragons', 'Fungi and Plants']
  if (name === 'Favored Terrain') return [...FAVORED_TERRAINS]
  if (name === 'Terrain Expertise') return terrainExpertiseOptions(c, index)
  if (DOMAIN_FEATS.includes(name)) {
    const domains = deityDomains(c, entries, name === 'Expanded Domain Initiate')
    if (!name.startsWith('Advanced') && name !== 'Advanced Domain') {
      const sameDomainFeat = name === 'Expanded Domain Initiate' ? ['Expanded Domain Initiate'] : ['Domain Initiate', "Deity's Domain"]
      const used = new Set(c.feats.flatMap((feat, featIndex) => featIndex !== index
        && sameDomainFeat.includes(feat.name) && feat.choice
        ? [feat.choice.trim().toLowerCase()] : []))
      return domains.filter(domain => !used.has(domain.toLowerCase()))
    }
    if (!name.startsWith('Advanced')) return domains
    const level = Math.min(c.level, c.feats[index] ? featTakenLevel(c.feats[index]) : Number(slotKey.split(':')[1]) || c.level)
    const initialNames = name === "Advanced Deity's Domain" ? ["Deity's Domain"] : ['Domain Initiate', 'Expanded Domain Initiate', "Deity's Domain"]
    const initial = new Set(c.feats.flatMap((feat, featIndex) => featIndex !== index
      && featTakenLevel(feat) <= level && initialNames.includes(feat.name) && feat.choice
      ? [feat.choice.trim().toLowerCase()] : []))
    const used = new Set(c.feats.flatMap((feat, featIndex) => featIndex !== index
      && featTakenLevel(feat) <= level && feat.name === name && feat.choice ? [feat.choice.trim().toLowerCase()] : []))
    const expanded = new Set(c.feats.flatMap((feat, featIndex) => featIndex !== index
      && featTakenLevel(feat) <= level && feat.name === 'Expanded Domain Initiate' && feat.choice ? [feat.choice.trim().toLowerCase()] : []))
    const advancedDomains = name === 'Advanced Domain'
      ? [...domains, ...deityDomains(c, entries, true).filter(domain => expanded.has(domain.toLowerCase()))] : domains
    return advancedDomains.filter(domain => initial.has(domain.toLowerCase()) && !used.has(domain.toLowerCase()))
  }
  if (name === 'Second Blessing' || name === 'Third Blessing') {
    const used = [championBlessing(c), ...c.feats.flatMap((feat) => [
      ...(DEVOTED_BLESSINGS.some((blessing) => blessing === feat.name) ? [feat.name] : []),
      ...(feat.slot !== slotKey && ['Second Blessing', 'Third Blessing'].includes(feat.name) && feat.choice ? [feat.choice] : []),
    ])]
    return DEVOTED_BLESSINGS.filter((blessing) => !used.includes(blessing))
  }
  if (name === 'Inventor Dedication') return ['Armor', 'Construct', 'Weapon']
  if (name === 'Bloodrager Dedication' && c.systems.includes('pf2e')) return ['Arcane', 'Divine', 'Primal', 'Occult']
  if (name === 'Second Innovation' || name === 'Third Innovation') {
    const used = [selectedSubclass(c, entries), ...c.feats.flatMap((feat) =>
      feat.slot !== slotKey && ['Second Innovation', 'Third Innovation'].includes(feat.name) && feat.choice ? [feat.choice] : [])]
    return subclassOptions({ ...c, className: 'Inventor' }, entries).map((entry) => entry.name).filter((innovation) => !used.includes(innovation))
  }
  if (hasWardenChoice({ name }) && c.systems.includes('pf2e')) {
    const selected = new Set(c.feats.flatMap((feat) => feat.slot !== slotKey && hasWardenChoice(feat) && feat.choice ? [feat.choice] : []))
    const source = selectedFeatEntry(c, entries, name, selectedIndex === undefined ? undefined : c.feats[selectedIndex]?.sourceId)
    const beastmaster = (category ? category === 'archetype' : slotKey.startsWith('archetype:'))
      && archetypesOf(source).includes('Beastmaster')
    const level = Number(slotKey.split(':')[1]) || c.level
    const restricted = beastmaster && getSettings().beastmasterMagicRequiresSpellcasting
      && !hasIndependentBeastmasterMagic(c, entries, level)
    return restricted ? [] : wardenSpellOptions({ name }, entries, beastmaster).map((spell) => spell.name)
      .filter((choice) => !selected.has(choice))
  }
  if (['First World Magic', 'Ancestral Magic', 'Ancestral Cantrip', 'Divine Warrior', 'Primal Warrior'].includes(name)) return undefined
  if (name === 'Bone Magic') return boneMagicChoiceOptions(c, entries, { name, type: '', level: 1 })
  if (name === 'Widespread Fascination') return [...new Set(widespreadFascinationOptions(
    { ...c, subclass: selectedSubclass(c, entries) }, entries, c.feats[index]?.name === name ? c.feats[index]
      : { name, type: '', level: 1, slot: slotKey }).map(entry => entry.name))]
  if (c.systems.includes('sf2e') && ['Lashunta', 'Shirren'].includes(c.ancestry ?? '')
    && ['Creature Shape', 'Creature Ally'].includes(name)) return undefined
  const spells = featSpellOptions(c, entries, { name, type: '', level: 1 })
  if (spells) return [...new Set(spells.map(spell => spell.name))]
}

export function deityDomains(c: Character, entries: ContentEntry[], alternate = false) {
  const deity = byName(entries, 'deity', c.deity)
  const domains = new Map<string, string>()
  for (const value of tokens(alternate ? deity?.data.domain_alternate : deity?.data.domain_primary ?? deity?.data.domain)) {
    const domain = value.replace(/\s+/g, ' ')
    const key = domain.toLowerCase()
    if (!domains.has(key)) domains.set(key, domain)
  }
  return [...domains.values()].sort((a, b) => a.localeCompare(b))
}

// ---------- Class features ----------

// Covered by the boost, slot and skill planners rather than listed as features
const PLANNER_FEATURE = /^(ancestry and background|attribute boosts|skill increases|(.+ )?feats?)$/i

// Features the class grants automatically up to the character's level
const classFeatureCache = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
export function classFeatures(entries: ContentEntry[], c: Character) {
  if (!c.className) return []
  let cache = classFeatureCache.get(entries)
  if (!cache) {
    cache = new Map()
    classFeatureCache.set(entries, cache)
  }
  const key = `${c.className}\0${c.level}\0${isWarriorOfLegend(c)}\0${isBattleHarbinger(c)}`
  const cached = cache.get(key)
  if (cached) return cached
  const seen = new Set<string>()
  const features = entries
    .filter((e) => e.kind === 'classFeature' && e.data.class === c.className && e.level <= c.level && e.name !== c.className && !PLANNER_FEATURE.test(e.name)
      && !(isWarriorOfLegend(c) && e.name === 'Shield Block')
      && !(isBattleHarbinger(c) && ['Resolute Faith', 'Miraculous Spell'].includes(e.name)))
    .filter((e) => !seen.has(`${e.level}:${e.name}`) && seen.add(`${e.level}:${e.name}`))
    .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
  cache.set(key, features)
  return features
}

export function classProficiencyRank(c: Character, entries: ContentEntry[]) {
  if (!byName(entries, 'class', c.className) || c.level < 1) return undefined
  const creedRank = isBattleHarbinger(c, entries) ? c.level >= 19 ? 4 : c.level >= 15 ? 3 : c.level >= 5 ? 2 : 1 : 1
  return classFeatures(entries, c).reduce((best, feature) => {
    for (const match of feature.description.matchAll(/proficiency(?: ranks?)? (?:for|in) ([^.]*?) increases? to (expert|master|legendary)/gi)) {
      if (/\bclass DCs?\b/i.test(match[1])) best = Math.max(best, rankFromText(match[2]))
    }
    return best
  }, creedRank)
}

export function classDifficultyClass(c: Character, entries: ContentEntry[]) {
  const rank = classProficiencyRank(c, entries)
  if (rank === undefined) return undefined
  const slot = boostSlots(c, entries).find(candidate => candidate.key === 'class')
  const ability = slot?.fixed ?? (c.boosts ? c.boosts.class : c.classKeyAbility)
  if (!ability || slot?.options && !slot.options.includes(ability)) return undefined
  return 10 + abilityMod(c.abilities[ability]) + proficiencyBonus(rank, c.level)
    - Math.max(conditionPenalty(c, ability), ability === 'dex' ? giantWeaponClumsy(c, entries) : 0)
}

export function wizardArchetypeSpellSlots(c: Character): Record<number, number> | undefined {
  const wizardDedication = c.feats.some(feat => ['Wizard Dedication', 'Spellshot Dedication'].includes(feat.name)
    && featTakenLevel(feat) <= c.level)
  if (!c.systems.includes('pf2e') || !wizardDedication) return undefined
  const slots: Record<number, number> = { 0: 2 + 2 * activeFeatsNamed(c, 'Cantrip Expansion').length }
  if (!activeFeatsNamed(c, 'Basic Wizard Spellcasting').length) return slots
  const basicRank = Math.min(3, Math.floor((c.level - 2) / 2))
  for (let rank = 1; rank <= basicRank; rank++) slots[rank] = 1
  const expert = activeFeatsNamed(c, 'Expert Wizard Spellcasting').length > 0
  const expertRank = expert ? Math.min(6, Math.floor((c.level - 4) / 2)) : 0
  for (let rank = 4; rank <= expertRank; rank++) slots[rank] = 1
  const master = expert && activeFeatsNamed(c, 'Master Wizard Spellcasting').length > 0
  const masterRank = master ? Math.min(8, Math.floor((c.level - 4) / 2)) : 0
  for (let rank = 7; rank <= masterRank; rank++) slots[rank] = 1
  if (activeFeatsNamed(c, 'Arcane Breadth').length) {
    const ranks = Object.keys(slots).map(Number).filter(rank => rank > 0)
    for (const rank of ranks.slice(0, -2)) slots[rank]++
  }
  return slots
}

export function wizardArchetypeSpellbookChoices(c: Character, extraCantrips = 0) {
  const slots = wizardArchetypeSpellSlots(c)
  const dedicationCantrips = 2
  return slots ? Object.keys(slots).map(Number).flatMap(rank => Array.from({ length: rank === 0 ? slots[rank] + dedicationCantrips + extraCantrips : 2 }, (_, index) => ({
    key: `wizard:${rank}:${index}`, rank, cantrip: rank === 0, index,
  }))) : []
}

export function avengerClericSpellSlots(c: Character, entries: ContentEntry[]) {
  const dedication = c.systems.includes('pf2e') && c.className !== 'Cleric' && c.feats.some(feat => feat.name === 'Cleric Dedication'
    && featTakenLevel(feat) <= c.level)
  if (!avengerEldritchDedication(c, entries, 'Cleric') && !dedication) return undefined
  const slots: Record<number, number> = { 0: 2 + 2 * activeFeatsNamed(c, 'Cantrip Expansion').length }
  if (!activeFeatsNamed(c, 'Basic Cleric Spellcasting').length) return slots
  const basicRank = Math.min(3, Math.floor((c.level - 2) / 2))
  for (let rank = 1; rank <= basicRank; rank++) slots[rank] = 1
  const expert = activeFeatsNamed(c, 'Expert Cleric Spellcasting').length > 0
  const expertRank = expert ? Math.min(6, Math.floor((c.level - 4) / 2)) : 0
  for (let rank = 4; rank <= expertRank; rank++) slots[rank] = 1
  const masterRank = expert && activeFeatsNamed(c, 'Master Cleric Spellcasting').length
    ? Math.min(8, Math.floor((c.level - 4) / 2)) : 0
  for (let rank = 7; rank <= masterRank; rank++) slots[rank] = 1
  if (activeFeatsNamed(c, 'Divine Breadth').length) {
    const ranks = Object.keys(slots).map(Number).filter(rank => rank > 0)
    for (const rank of ranks.slice(0, -2)) slots[rank]++
  }
  return slots
}

export function manualSpellcastingDedication(c: Character) {
  if (!c.systems.includes('pf2e')) return undefined
  return c.feats.flatMap(feat => {
    const match = /^Basic (.+) Spellcasting$/.exec(feat.name)
    return match && featTakenLevel(feat) <= c.level && CASTING_ABILITY[match[1]]
      && activeFeatsNamed(c, `${match[1]} Dedication`).length ? [match[1]] : []
  })[0]
}

function loanerSlotRank(c: Character, slots: Record<number, number> | undefined) {
  if (!c.systems.includes('pf2e') || !activeFeatsNamed(c, 'Loaner Spell').length) return undefined
  const ranks = Object.entries(slots ?? {}).filter(([rank, count]) => Number(rank) >= 1 && Number(rank) <= 3 && count > 0)
    .map(([rank]) => Number(rank))
  return ranks.length ? Math.max(...ranks) : 3
}

export const manualLoanerSlotRank = (c: Character) =>
  c.systems.includes('pf2e') && activeFeatsNamed(c, 'Loaner Spell').length && baseClassSpellSlots(c) === undefined
    ? loanerSlotRank(c, c.spellcasting?.slots) : undefined

function dedicationSpellSlots(c: Character) {
  return wizardArchetypeSpellSlots(c) ?? avengerClericSpellSlots(c, [])
}

export function minorMagicInheritedTradition(c: Character, entries: ContentEntry[]) {
  if (!activeFeatsNamed(c, 'Minor Magic').length) return undefined
  const traditions = classSpellcasting(c, entries)?.traditions
  return traditions?.length === 1 ? MAGIC_TRADITIONS.find(tradition => tradition === traditions[0]) : undefined
}

export function minorMagicSpells(c: Character, entries: ContentEntry[]) {
  const tradition = minorMagicInheritedTradition(c, entries)
  return baseMinorMagicSpells(tradition && c.minorMagic?.tradition !== tradition
    ? { ...c, minorMagic: { ...c.minorMagic, tradition } } : c, entries)
}

export function classSpellcasting(c: Character, entries: ContentEntry[]) {
  if (c.className === 'Witchwarper') return witchwarperSpellcasting(c)
  const klass = byName(entries, 'class', c.className)
  const chosenSubclass = ['Mystic', 'Sorcerer', 'Summoner', 'Witch'].includes(c.className ?? '')
    ? subclassOptions(c, entries).find(entry => entry.name === selectedSubclass(c, entries)) : undefined
  const warriorTradition = c.className === 'Champion' && activeFeatsNamed(c, 'Divine Warrior').length ? 'Divine'
    : c.className === 'Ranger' && activeFeatsNamed(c, 'Primal Warrior').length ? 'Primal' : undefined
  const draconicTradition = c.subclassSkillChoices?.['Sorcerer:Draconic']
  const traditions = isVindicator(c, entries) ? ['Divine'] : warriorTradition ? [warriorTradition] : c.className === 'Druid' ? ['Primal'] : c.className === 'Necromancer' ? ['Occult']
    : c.className === 'Mystic' && c.systems.includes('sf2e')
      ? STARFINDER_MYSTIC_TRADITIONS[c.subclass ?? ''] ? [STARFINDER_MYSTIC_TRADITIONS[c.subclass ?? '']] : []
      : c.className === 'Technomancer' && c.systems.includes('sf2e') ? ['Arcane']
        : c.className === 'Sorcerer' && selectedSubclass(c, entries) === 'Draconic'
          ? draconicTradition && Object.hasOwn(DRACONIC_SKILLS, draconicTradition) ? [draconicTradition] : []
        : chosenSubclass && tokens(chosenSubclass.data.tradition).length
          ? tokens(chosenSubclass.data.tradition)
          : c.className === 'Sorcerer' && c.subclassSkillChoices?.[`Sorcerer:${chosenSubclass?.name}`] && DRACONIC_SKILLS[c.subclassSkillChoices[`Sorcerer:${chosenSubclass?.name}`]]
            ? [c.subclassSkillChoices[`Sorcerer:${chosenSubclass?.name}`]] : tokens(klass?.data.tradition)
  const focusOnlyCaster = ['Champion', 'Monk', 'Ranger'].includes(c.className ?? '')
  const bloodrager = !traditions.length && c.systems.includes('pf2e') ? activeFeatsNamed(c, 'Bloodrager Dedication')[0]?.choice : undefined
  if (isBloodragerTradition(bloodrager)) {
    const rank = activeFeatsNamed(c, 'Exultant Blood Magic').length ? 3
      : activeFeatsNamed(c, 'Surging Blood Magic').length ? 2 : 1
    return { traditions: [bloodrager], rank, ability: 'cha' as Ability | undefined }
  }
  const wizardSlots = wizardArchetypeSpellSlots(c)
  if (!traditions.length && wizardSlots) return {
    traditions: ['Arcane'], rank: activeFeatsNamed(c, 'Master Wizard Spellcasting').length ? 3
      : activeFeatsNamed(c, 'Expert Wizard Spellcasting').length ? 2 : 1,
    ability: getSettings().avengerEldritchHighestMental && avengerEldritchDedication(c, entries, 'Wizard')
      ? highestMentalAbility(c, 'int') : 'int' as Ability,
  }
  if (!traditions.length && avengerClericSpellSlots(c, entries)) return {
    traditions: ['Divine'], rank: activeFeatsNamed(c, 'Master Cleric Spellcasting').length ? 3
      : activeFeatsNamed(c, 'Expert Cleric Spellcasting').length ? 2 : 1,
    ability: getSettings().avengerEldritchHighestMental && avengerEldritchDedication(c, entries, 'Cleric')
      ? highestMentalAbility(c, 'wis') : 'wis' as Ability,
  }
  const manualClass = !traditions.length && (avengerEldritchCastingClass(c, entries) ?? manualSpellcastingDedication(c))
  if (manualClass) {
    const normal = manualClass === 'Psychic' && (c.spellcasting?.ability === 'cha' || c.spellcasting?.ability === 'int')
      ? c.spellcasting.ability : CASTING_ABILITY[manualClass]
    const available = tokens(byName(entries, 'class', manualClass)?.data.tradition)
    const rank = activeFeatsNamed(c, `Master ${manualClass} Spellcasting`).length ? 3
      : activeFeatsNamed(c, `Expert ${manualClass} Spellcasting`).length ? 2 : 1
    return { traditions: available.length ? available : c.spellcasting?.tradition ? [c.spellcasting.tradition] : [], rank,
      ability: getSettings().avengerEldritchHighestMental ? highestMentalAbility(c, normal) : normal }
  }
  if (!traditions.length && !focusOnlyCaster) {
    if (c.systems.includes('pf2e') && activeFeatsNamed(c, 'Loaner Spell').length)
      return { traditions: ['Arcane', 'Divine', 'Occult', 'Primal'], rank: c.spellcasting?.rank ?? 1,
        ability: c.spellcasting?.ability }
    return undefined
  }

  const progression: Record<string, number> = {
    'expert spellcaster': 2,
    'expert spellcasting': 2,
    'master spellcaster': 3,
    'master spellcasting': 3,
    'legendary spellcaster': 4,
    'legendary spellcasting': 4,
  }
  const features = classFeatures(entries, c)
  const hasLevelBasedRank = ['Druid', 'Necromancer'].includes(c.className ?? '') || c.className === 'Wizard' && c.systems.includes('pf2e')
    || c.systems.includes('sf2e') && ['Mystic', 'Technomancer'].includes(c.className ?? '')
  const rank = features.reduce((best, feature) => {
    let rank = progression[feature.name.toLowerCase()] ?? 0
    for (const match of feature.description.matchAll(/proficiency(?: ranks?)? (?:for|in) ([^.]*?) increases? to (expert|master|legendary)/gi)) {
      if (/\bspell (?:attack|DC)/i.test(match[1]) || focusOnlyCaster && /\bclass DC\b/.test(match[1])) {
        rank = Math.max(rank, { expert: 2, master: 3, legendary: 4 }[match[2].toLowerCase() as 'expert' | 'master' | 'legendary'])
      }
    }
    return Math.max(best, rank)
  }, c.systems.includes('pf2e') && c.className === 'Cleric'
    ? selectedSubclass(c, entries) === 'Cloistered Cleric'
      ? c.level >= 19 ? 4 : c.level >= 15 ? 3 : c.level >= 7 ? 2 : 1
      : selectedSubclass(c, entries) === 'Warpriest' ? c.level >= 19 ? 3 : c.level >= 11 ? 2 : 1
        : selectedSubclass(c, entries) === 'Battle Creed' && c.level >= 11 ? 2 : 1
    : hasLevelBasedRank ? c.level >= 19 ? 4 : c.level >= 15 ? 3 : c.level >= 7 ? 2 : 1 : 1)
  return { traditions, rank, ability: CASTING_ABILITY[c.className ?? ''] as Ability | undefined }
}

export function embodimentOfBattleBonus(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e') || !isSpellActive(c, entries, 'Embodiment of Battle')) return 0
  const rank = Math.ceil(c.level / 2)
  return rank >= 7 ? 3 : rank >= 4 ? 2 : 1
}

export const embodimentOfBattlePenalty = (c: Character, entries: ContentEntry[]) =>
  c.systems.includes('pf2e') && isSpellActive(c, entries, 'Embodiment of Battle') ? 2 : 0

export function spellDifficultyClass(c: Character, entries: ContentEntry[]) {
  const casting = classSpellcasting(c, entries)
  const ability = casting?.ability ?? c.spellcasting?.ability
  return casting && ability ? 10 + abilityMod(c.abilities[ability]) + proficiencyBonus(casting.rank, c.level)
    - Math.max(conditionPenalty(c, ability), ability === 'dex' ? giantWeaponClumsy(c, entries) : 0)
    - embodimentOfBattlePenalty(c, entries) : undefined
}

export function spellDCText(c: Character, entries: ContentEntry[], text: string) {
  return text.replace(/\byour spell(?:casting)? DC\b/gi, () => {
    const dc = spellDifficultyClass(c, entries)
    return dc === undefined ? 'spell DC (unavailable)' : `DC ${dc}`
  })
}

function bardSpellSlots(c: Character) {
  const slots: Record<number, number> = {}
  if (c.level < 1) return slots
  slots[0] = 5 + (activeFeatsNamed(c, 'Cantrip Expansion').length ? 2 : 0)
  for (let rank = 1; rank <= Math.min(9, Math.ceil(c.level / 2)); rank++) slots[rank] = c.level === rank * 2 - 1 ? 2 : 3
  if (c.level >= 19) slots[10] = 1 + (c.level >= 20 && activeFeatsNamed(c, 'Perfect Encore').length ? 1 : 0)
  return slots
}

// Spontaneous casters know as many spells per rank as they have slots; feats and Magnum Opus add repertoire spells without adding slots.
export function bardRepertoire(c: Character) {
  const rows: Record<number, number> = { ...bardSpellSlots(c) }
  const extras: { key: string; rank: number; spell: string; source: string }[] = []
  if (c.level < 1) return { rows, extras }
  if (c.level >= 19) rows[10] = 2
  if (activeFeatsNamed(c, 'Deep Lore').length)
    for (let rank = 1; rank <= Math.min(10, Math.ceil(c.level / 2)); rank++) rows[rank]++
  if (activeFeatsNamed(c, 'Faceless Trickster').length) {
    extras.push({ key: 'faceless-trickster-pest-form', rank: 1, spell: 'Pest Form', source: 'Faceless Trickster' },
      { key: 'faceless-trickster-animal-form', rank: 2, spell: 'Animal Form', source: 'Faceless Trickster' })
    for (const extra of extras) rows[extra.rank] = (rows[extra.rank] ?? 0) + 1
  }
  return { rows, extras }
}

// Slots per rank: `newest` at the level a rank is first gained, `other` afterwards. Verified against each class's Spellcasting and Spell Repertoire text.
const SLOT_TABLES: Record<string, { system: 'pf2e' | 'sf2e'; spontaneous: boolean; newest: number; other: number; tenth: boolean; tenthFeat?: string; curriculum?: boolean; cantrips?: number }> = {
  Cleric: { system: 'pf2e', spontaneous: false, newest: 2, other: 3, tenth: true, tenthFeat: 'Maker of Miracles' },
  Wizard: { system: 'pf2e', spontaneous: false, newest: 2, other: 3, tenth: true, tenthFeat: "Archwizard's Might", curriculum: true },
  Witch: { system: 'pf2e', spontaneous: false, newest: 2, other: 3, tenth: true, tenthFeat: "Patron's Truth" },
  Magus: { system: 'pf2e', spontaneous: false, newest: 1, other: 2, tenth: false },
  Oracle: { system: 'pf2e', spontaneous: true, newest: 3, other: 4, tenth: true, tenthFeat: 'Oracular Providence' },
  Sorcerer: { system: 'pf2e', spontaneous: true, newest: 3, other: 4, tenth: true, tenthFeat: 'Bloodline Perfection' },
  Psychic: { system: 'pf2e', spontaneous: true, newest: 1, other: 2, tenth: true, tenthFeat: 'Mind over Matter', cantrips: 6 },
  Summoner: { system: 'pf2e', spontaneous: true, newest: 1, other: 2, tenth: false },
  Mystic: { system: 'sf2e', spontaneous: true, newest: 3, other: 4, tenth: true },
  Technomancer: { system: 'sf2e', spontaneous: false, newest: 2, other: 3, tenth: true },
}

const slotTable = (c: Character) => {
  const table = SLOT_TABLES[c.className ?? '']
  return table && c.systems.includes(table.system) ? table : undefined
}

export const isSpontaneousClass = (c: Character) =>
  (c.className === 'Bard' && c.systems.includes('pf2e')) || !!slotTable(c)?.spontaneous || isBloodragerCaster(c)

const isBloodragerTradition = (choice?: string): choice is 'Arcane' | 'Divine' | 'Primal' | 'Occult' =>
  choice === 'Arcane' || choice === 'Divine' || choice === 'Primal' || choice === 'Occult'

export const isBloodragerCaster = (c: Character) => c.systems.includes('pf2e') && c.className === 'Barbarian'
  && activeFeatsNamed(c, 'Bloodrager Dedication').some(feat => isBloodragerTradition(feat.choice))

function bloodragerSpellSlots(c: Character, repertoire = false) {
  const slots: Record<number, number> = { 0: 2 }
  const basic = activeFeatsNamed(c, 'Rising Blood Magic').length > 0
  const expert = basic && activeFeatsNamed(c, 'Surging Blood Magic').length > 0
  const master = expert && activeFeatsNamed(c, 'Exultant Blood Magic').length > 0
  for (let rank = 1; rank <= 8; rank++) {
    const feat = rank <= 3 ? basic : rank <= 6 ? expert : master
    const requiredLevel = rank <= 3 ? rank * 2 + 2 : rank * 2 + 4
    if (feat && c.level >= requiredLevel) slots[rank] = repertoire ? 1 : 1 + Number(master)
  }
  return slots
}

function tableSpellSlots(c: Character, table: NonNullable<ReturnType<typeof slotTable>>) {
  const slots: Record<number, number> = {}
  if (c.level < 1) return slots
  slots[0] = (table.cantrips ?? 5) + Number(!!table.curriculum) + (activeFeatsNamed(c, 'Cantrip Expansion').length ? 2 : 0)
  for (let rank = 1; rank <= Math.min(9, Math.ceil(c.level / 2)); rank++)
    slots[rank] = (c.level === rank * 2 - 1 ? table.newest : table.other) + (table.curriculum ? 1 : 0)
  if (table.tenth && c.level >= 19) slots[10] = 1 + (c.level >= 20 && table.tenthFeat && activeFeatsNamed(c, table.tenthFeat).length ? 1 : 0)
  return slots
}

export function classRepertoireRows(c: Character) {
  if (FLEXIBLE_SPELLCASTER_CLASSES.has(c.className ?? '')
    && activeFeatsNamed(c, 'Flexible Spellcaster Dedication').length) return undefined
  if (isBloodragerCaster(c)) return bloodragerSpellSlots(c, true)
  const table = slotTable(c)
  if (table?.spontaneous) {
    const rows = tableSpellSlots(c, table)
    if (c.level >= 19 && table.tenth) rows[10] = 2
    if (c.className === 'Sorcerer' && activeFeatsNamed(c, 'Greater Mental Evolution').length)
      for (let rank = 1; rank <= Math.min(9, Math.ceil(c.level / 2)); rank++) rows[rank]++
    return rows
  }
  return c.className === 'Bard' && c.systems.includes('pf2e') ? bardRepertoire(c).rows : classSpellSlots(c)
}

export function wizardCurriculum(school?: ContentEntry) {
  const text = school?.description ?? ''
  const start = text.search(/curriculum(?=\s*(?:\n|:|(?:-\s*)?(?:cantrips?|\d+(?:st|nd|rd|th))\s*:))/i)
  if (start < 0) return {} as Record<number, string[]>
  const end = text.slice(start).search(/school spells/i)
  const section = text.slice(start, end < 0 ? undefined : start + end)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_]/g, '')
  const curriculum: Record<number, string[]> = {}
  for (const [, label, list] of section.matchAll(/\b(cantrips?|\d+(?:st|nd|rd|th))\s*:\s*([\s\S]*?)(?=\s*(?:[;-]\s*)?(?:cantrips?|\d+(?:st|nd|rd|th))\s*:|$)/gi)) {
    const rank = /^cantrip/i.test(label) ? 0 : parseInt(label)
    curriculum[rank] = list.replace(/\s*[;-]\s*$/, '').split(',').map(name => name.replace(/\s+U$/, '').replace(/[\u1D3E\u1D41\u1D2C]/g, '').trim())
      .filter(Boolean)
  }
  return curriculum
}

export function wizardSchool(c: Character, entries: ContentEntry[]) {
  return c.className !== 'Wizard' || !c.systems.includes('pf2e') ? undefined
    : entries.find(entry => entry.kind === 'subclass' && !entry.deleted && entry.data.class === 'Wizard'
      && entry.systems.includes('pf2e') && entry.name === c.subclass)
}

export const SCHOOL_BOOK_PREFIX = 'school:'

export function wizardSchoolBookSpells(c: Character, entries: ContentEntry[]): NonNullable<Character['spells']> | undefined {
  const school = wizardSchool(c, entries)
  if (!school || c.level < 1) return undefined
  const maxRank = Math.min(9, Math.ceil(c.level / 2))
  const kept = (c.spells ?? []).filter(spell => !spell.bookSlot?.startsWith(SCHOOL_BOOK_PREFIX))
  const known = new Set(kept.map(spell => spell.name.toLowerCase()))
  const added: NonNullable<Character['spells']> = []
  for (const [rank, names] of Object.entries(wizardCurriculum(school)))
    if (Number(rank) <= maxRank) for (const name of names) {
      const resolved = spellName(entries, name)
      const entry = entries.find(candidate => candidate.kind === 'spell' && !candidate.deleted && candidate.name === resolved
        && candidate.systems.includes('pf2e'))
      if (!entry || known.has(entry.name.toLowerCase())) continue
      known.add(entry.name.toLowerCase())
      added.push({ name: entry.name, entryId: entry.id, rank: Number(rank), cantrip: Number(rank) === 0,
        bookSlot: `${SCHOOL_BOOK_PREFIX}${rank}:${entry.name}` })
    }
  const next = [...kept, ...added]
  const current = c.spells ?? []
  return next.length === current.length && next.every((spell, i) => spell.entryId === current[i].entryId
    && spell.bookSlot === current[i].bookSlot && spell.name === current[i].name) ? undefined : next
}

const plainBloodline = (value = '') => value.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_]/g, '')

export function bloodlineSpells(c: Character, entries: ContentEntry[]) {
  if (c.className !== 'Sorcerer' || !c.systems.includes('pf2e')) return undefined
  const bloodline = entries.find(entry => entry.kind === 'subclass' && !entry.deleted && entry.data.class === 'Sorcerer'
    && entry.systems.includes('pf2e') && entry.name === selectedSubclass(c, entries))
  if (!bloodline) return undefined
  const raw = bloodline.description ?? ''
  const text = plainBloodline(raw)
  const giftStart = text.search(/(?:Sorcerous Gifts|Granted Spells)/i)
  const spellStart = text.search(/Bloodline Spells/i)
  const gifts: Record<number, string> = {}
  const giftSection = giftStart < 0 ? '' : text.slice(giftStart, spellStart > giftStart ? spellStart : undefined)
  for (const [, label, name] of giftSection.matchAll(/(Cantrip|\d+(?:st|nd|rd|th))\s+(.+?)(?=\s+-\s+(?:Cantrip|\d+(?:st|nd|rd|th))\s|\s*$)/gi))
    if (!/variable|\bsee\b/i.test(name)) gifts[/^cantrip/i.test(label) ? 0 : parseInt(label)] = name.replace(/\s*\(.*$/, '').trim()
  const exemplar = c.subclassSkillChoices?.[`Sorcerer:${bloodline.name}`]
  const row = exemplar ? new RegExp(`\\b${exemplar}\\s+${exemplar}\\s+\\S+\\s+(2nd:[^\\n]*?8th:\\s*[^|<]*?)(?=\\s+(?:Arcane|Divine|Occult|Primal)\\s+(?:Arcane|Divine|Occult|Primal)\\b|\\s*$|\\n)`, 'i').exec(text)?.[1] : undefined
  for (const [, rank, name] of row?.matchAll(/(\d+)(?:st|nd|rd|th):\s*([^;(]+)/g) ?? []) gifts[Number(rank)] = name.trim()
  const focus: Record<string, string> = {}
  const focusSection = spellStart < 0 ? '' : text.slice(spellStart).split(/\n\s*Blood Magic/i)[0]
  for (const [, level, name] of focusSection.matchAll(/(Initial|Advanced|Greater)\s+(.+?)(?=\s+-\s+(?:Initial|Advanced|Greater)\s|\s*$)/gi))
    focus[level.toLowerCase()] = name.trim()
  return { name: bloodline.name, gifts, focus, exemplar }
}

function bloodlineExtras(c: Character, entries: ContentEntry[]): ClassSpellSlotExtra[] {
  const bloodline = c.level >= 1 ? bloodlineSpells(c, entries) : undefined
  if (!bloodline) return []
  const maxRank = Math.min(9, Math.ceil(c.level / 2))
  return Object.entries(bloodline.gifts).filter(([rank]) => Number(rank) <= maxRank).map(([rank, name]) => ({
    key: `bloodline-gift:${rank}`, rank: Number(rank), spell: spellName(entries, name), source: `${bloodline.name} bloodline` }))
}

function wizardCurriculumExtras(c: Character, entries: ContentEntry[]): ClassSpellSlotExtra[] {
  if (c.level < 1) return []
  const school = wizardSchool(c, entries)
  const curriculum = wizardCurriculum(school)
  return Object.entries(curriculum).filter(([rank, names]) => names.length
    && Number(rank) <= Math.min(9, Math.ceil(c.level / 2))).map(([rank, allowedSpells]) => ({
    key: `curriculum:${rank}`, rank: Number(rank), source: `${school!.name} curriculum`,
    allowedSpells: allowedSpells.map(name => spellName(entries, name)) }))
}


const JUNKOMANCER_FEATS = ['Junkomancer Dedication', 'Junk Ammo', 'Roughcast Armor', 'Roughcast Weapons', 'Junk Barricade', 'Improved Junk Ammo']

export function junkomancerSpellSlots(c: Character) {
  if (!c.systems.includes('sf2e') || c.className !== 'Technomancer') return []
  return c.feats.flatMap((feat, index) => JUNKOMANCER_FEATS.includes(feat.name) && featTakenLevel(feat) <= c.level
    ? [{ key: `junk:${index}`, feat: feat.name }] : [])
}

export function junkomancerSpellOptions(_c: Character, entries: ContentEntry[]) {
  return entries.filter(entry => entry.kind === 'spell' && !entry.deleted && entry.systems.includes('sf2e')
    && entry.level === 1 && entry.traits.some(trait => trait.toLowerCase() === 'junk')
    && !entry.traits.some(trait => /^(?:cantrip|uncommon|rare|unique)$/i.test(trait))
    && !/^(?:uncommon|rare|unique)$/i.test(String(entry.data.rarity ?? '')))
}

export function classExtraSlots(c: Character, entries: ContentEntry[] = []) {
  const extras: ClassSpellSlotExtra[] = c.className === 'Bard' && c.systems.includes('pf2e')
    ? bardRepertoire(c).extras : necromancerExtraSlots(c)
  extras.push(...wizardCurriculumExtras(c, entries), ...bloodlineExtras(c, entries))
  if (c.className === 'Witch' && c.systems.includes('pf2e') && c.level >= 6
    && activeFeatsNamed(c, 'Ceremonial Knife').length && carriedWeapons(c, entries).some(weapon => {
      const entry = weaponEntry(entries, weapon.name, weapon.id)
      return entry && !entry.deleted && entry.systems.includes('pf2e') && weaponCategory(entry) !== 'Unarmed'
        && String(entry.data.weapon_group ?? '').trim().toLowerCase() === 'knife'
    })) extras.push({ key: 'ceremonial-knife', rank: Math.min(8, 1 + Math.floor((c.level - 6) / 2)), source: 'Ceremonial Knife' })
  if (c.className === 'Technomancer' && c.systems.includes('sf2e') && activeFeatsNamed(c, 'Cache Caster').length) {
    const slots = classSpellSlots(c) ?? c.spellcasting?.slots ?? {}
    const rank = Math.max(0, ...Object.entries(slots)
      .filter(([slotRank, count]) => Number(slotRank) > 0 && Number(slotRank) < 10 && count > 0)
      .map(([slotRank]) => Number(slotRank)))
    if (rank > 0) extras.push({
      key: `cache-caster:${rank}`,
      rank,
      source: 'Cache Caster',
      allowedSpells: c.technomancerProgrammingLanguage
        ? TECHNOMANCER_LANGUAGE_RULES[c.technomancerProgrammingLanguage].spellCache : [],
    })
  }
  if (c.systems.includes('pf2e') && c.className === 'Champion' && activeFeatsNamed(c, 'Divine Warrior').length)
    extras.push({ key: 'divine-warrior:divine-lance', rank: 0, spell: 'Divine Lance', source: 'Divine Warrior' },
      { key: 'divine-warrior:needle-darts', rank: 0, spell: 'Needle Darts', source: 'Divine Warrior' })
  if (c.systems.includes('pf2e') && c.className === 'Ranger' && activeFeatsNamed(c, 'Primal Warrior').length) {
    const pharasmaVindicator = isVindicator(c, entries) && /^Pharasma$/i.test(c.deity ?? '')
    extras.push(pharasmaVindicator
      ? { key: 'primal-warrior:vitality-lash', rank: 0, spell: 'Vitality Lash', source: 'Primal Warrior' }
      : { key: 'primal-warrior:electric-arc', rank: 0, spell: 'Electric Arc', source: 'Primal Warrior' },
    { key: 'primal-warrior:ignition', rank: 0, spell: 'Ignition', source: 'Primal Warrior' })
  }
  const robes = c.systems.includes('pf2e') ? wornArmor(c, entries) : undefined
  if (robes && isLibraryRobes(robes.name)) {
    const castable = Object.entries(classSpellSlots(c) ?? {}).filter(([slotRank, count]) => Number(slotRank) > 0 && count > 0).map(([slotRank]) => Number(slotRank))
    const maxRank = castable.length ? Math.min(libraryRobesRank(c.level), Math.max(...castable)) : libraryRobesRank(c.level)
    const savedRank = c.libraryScroll?.rank
    const rank = savedRank && Number.isInteger(savedRank) && savedRank > 0 ? Math.min(savedRank, maxRank) : maxRank
    extras.push({ key: 'library-robes', rank, source: 'Library Scroll Robes' })
  }
  if (spellReservoirClassMaxRank(c) > 0) extras.push(...spellReservoirWeapons(c, entries).map(weapon => ({
    key: `spell-reservoir:${weapon.id}`, rank: spellReservoirRank(c, weapon), source: 'Spell Reservoir',
  })))
  if (c.className === 'Cleric' && c.systems.includes('pf2e') && c.level >= 1) {
    const rank = Math.min(9, Math.ceil(c.level / 2))
    const deityFonts = tokens(byName(entries, 'deity', c.deity)?.data.divine_font).map(font => font.toLowerCase())
    const both = deityFonts.includes('heal') && deityFonts.includes('harm')
    const fontSpells = isBattleHarbinger(c, entries) ? ['Bane', 'Bless']
      : both && activeFeatsNamed(c, 'Versatile Font').length ? ['Heal', 'Harm']
      : both ? c.divineFont ? [c.divineFont] : []
        : deityFonts.includes('heal') ? ['Heal'] : deityFonts.includes('harm') ? ['Harm'] : []
    extras.push(...Array.from({ length: clericDivineFontSlotCount(c) }, (_, index) => ({
      key: `divine-font:${rank}:${index}`, rank, source: 'Divine Font', allowedSpells: fontSpells,
      ...(fontSpells.length === 1 ? { spell: fontSpells[0] } : {}),
    })))
  }
  return extras
}

export function spellReservoirClassMaxRank(c: Character) {
  const slots = classSpellSlots(c) ?? c.spellcasting?.slots ?? {}
  return Math.min(3, Math.max(0, ...Object.entries(slots)
    .filter(([rank, count]) => Number(rank) > 0 && count > 0).map(([rank]) => Number(rank))))
}

export function spellReservoirRank(c: Character, weapon: OwnedWeapon) {
  const max = spellReservoirClassMaxRank(c) || 3
  if (weapon.name === 'Arcane Enforcer Aldori Dueling Sword') return max
  const saved = c.spellReservoirs?.[weapon.id]?.rank
  return saved !== undefined && Number.isInteger(saved) && saved >= 1 ? Math.min(max, saved) : max
}

export function spellReservoirWeapons(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e')) return []
  return carriedWeapons(c, entries).filter(weapon => {
    if (!weaponEntry(entries, weapon.name, weapon.id)) return false
    const effective = effectiveWeapon(c, entries, weapon)
    return effective.runes.some(rune => runeBaseName(rune) === 'Spell Reservoir'
      && weaponRuneActive(entries, effective, rune))
  })
}

export function spellReservoirInnateSpells(c: Character, entries: ContentEntry[]) {
  if (spellReservoirClassMaxRank(c)) return []
  return spellReservoirWeapons(c, entries).flatMap(weapon => {
    const name = c.spellReservoirs?.[weapon.id]?.spell
    const entry = name && entries.find(item => item.kind === 'spell' && !item.deleted && item.name === name
      && item.systems.some(system => c.systems.includes(system)) && item.level > 0
      && item.level <= spellReservoirRank(c, weapon)
      && !item.traits.some(trait => /^(?:cantrip|focus)$/i.test(trait)) && spellAccessGranted(c, item))
    return entry ? [entry] : []
  })
}

export function classSpellSlots(c: Character): Record<number, number> | undefined {
  const slots = baseClassSpellSlots(c)
  const rank = loanerSlotRank(c, slots ?? c.spellcasting?.slots)
  if (slots === undefined) return slots
  const result = { ...slots }
  if (rank !== undefined) result[rank] = (result[rank] ?? 0) + activeFeatsNamed(c, 'Loaner Spell').length
  const westyrRank = westyrSlotRank(c)
  if (westyrRank !== undefined) result[westyrRank] = (result[westyrRank] ?? 0) + 1
  return result
}

function westyrBaseSlotRank(c: Character): number | undefined {
  if (!c.systems.includes('pf2e') || c.level < 1) return undefined
  const className = c.className ?? ''
  const slots = baseClassSpellSlots(c) ?? (FLEXIBLE_SPELLCASTER_CLASSES.has(className)
    || manualSpellcastingDedication(c) ? c.spellcasting?.slots : undefined)
  if ((slots?.[1] ?? 0) > 0) return 1
  if (Object.entries(slots ?? {}).some(([rank, count]) => Number(rank) > 0 && count > 0)) return undefined
  return (slots?.[0] ?? 0) > 0 ? 0 : undefined
}

export function westyrSlotRank(c: Character): number | undefined {
  return activeFeatsNamed(c, "Westyr's Wayfinder Repository").length ? westyrBaseSlotRank(c) : undefined
}

function baseClassSpellSlots(c: Character): Record<number, number> | undefined {
  if (c.className === 'Witchwarper') return witchwarperSpellSlots(c)
  if (isBloodragerCaster(c)) return bloodragerSpellSlots(c)
  if (c.systems.includes('pf2e') && (c.className === 'Champion' && activeFeatsNamed(c, 'Divine Warrior').length
    || c.className === 'Ranger' && activeFeatsNamed(c, 'Primal Warrior').length)) return { 0: 2 }
  if (FLEXIBLE_SPELLCASTER_CLASSES.has(c.className ?? '')
    && activeFeatsNamed(c, 'Flexible Spellcaster Dedication').length) return undefined
  if (c.level < 1) return {}
  if (c.className === 'Animist' && c.systems.includes('pf2e')) {
    const progression = ANIMIST_SLOT_PROGRESSION[Math.min(20, c.level) - 1]
    const slots: Record<number, number> = {}
    const apparitionSlots = ANIMIST_APPARITION_SLOT_PROGRESSION[Math.min(20, c.level) - 1]
    progression.forEach((count, rank) => {
      const prepared = count - (apparitionSlots[rank] ?? 0)
      if (prepared) slots[rank] = prepared
    })
    return slots
  }
  if (c.className === 'Bard' && c.systems.includes('pf2e')) return bardSpellSlots(c)
  const table = slotTable(c)
  if (table) {
    const slots = tableSpellSlots(c, table)
    if (isBattleHarbinger(c)) {
      const top = Math.max(0, ...Object.keys(slots).map(Number).filter(rank => rank > 0 && slots[rank] > 0))
      for (const rank of Object.keys(slots).map(Number).filter(rank => rank > 0)) {
        if (rank === top) slots[rank] = c.level === 1 ? 1 : Math.min(2, slots[rank])
        else if (rank === top - 1) slots[rank] = Math.min(2, slots[rank])
        else delete slots[rank]
      }
    }
    if (c.className === 'Cleric' && c.level >= 1) {
      const rank = Math.min(9, Math.ceil(c.level / 2))
      slots[rank] = (slots[rank] ?? 0) + clericDivineFontSlotCount(c)
    }
    if (c.className === 'Technomancer' && c.systems.includes('sf2e')) {
      if (activeFeatsNamed(c, 'Cache Caster').length) {
        const rank = Math.max(0, ...Object.entries(slots)
          .filter(([slotRank, count]) => Number(slotRank) > 0 && Number(slotRank) < 10 && count > 0)
          .map(([slotRank]) => Number(slotRank)))
        if (rank > 0) slots[rank] = (slots[rank] ?? 0) + 1
      }
      if (c.level >= 20 && activeFeatsNamed(c, 'Root Access').length)
        slots[10] = (slots[10] ?? 0) + 1
    }
    return slots
  }
  const dedicationSlots = dedicationSpellSlots(c)
  if (dedicationSlots) return dedicationSlots
  if (!['Druid', 'Necromancer'].includes(c.className ?? '')) return undefined
  const necromancer = c.className === 'Necromancer'
  const slots: Record<number, number> = {}
  if (c.level < 1) return slots
  slots[0] = 5
  for (let rank = 1; rank <= Math.min(9, Math.ceil(c.level / 2)); rank++)
    slots[rank] = (c.level === rank * 2 - 1 ? 2 : 3) - (necromancer ? 1 : 0)
  if (c.level >= 19) slots[10] = 1 + (c.level >= 20
    && activeFeatsNamed(c, necromancer ? 'Mortem Ultimatum' : "Hierophant's Power").length ? 1 : 0)
  for (const extra of necromancerExtraSlots(c)) slots[extra.rank]++
  return slots
}

const FLEXIBLE_SPELLCASTER_CLASSES = new Set([
  'Animist', 'Cleric', 'Druid', 'Magus', 'Necromancer', 'Technomancer', 'Witch', 'Wizard',
])

export function animistApparitionSlots(c: Character): Record<number, number> {
  if (!c.systems.includes('pf2e') || c.className !== 'Animist' || c.level < 1) return {}
  return Object.fromEntries(ANIMIST_APPARITION_SLOT_PROGRESSION[Math.min(20, c.level) - 1]
    .map((count, rank) => [rank, count]).filter(([, count]) => count > 0))
}

// Combined totals preserve the published Animist progression; apparition slots are split below.
const ANIMIST_SLOT_PROGRESSION = [
  [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 2], [4, 3, 3, 3],
  [5, 3, 3, 3, 2], [5, 3, 3, 3, 3], [5, 3, 3, 3, 3, 2],
  [5, 4, 4, 4, 3, 3], [5, 4, 4, 4, 4, 3, 2], [5, 4, 4, 4, 4, 3, 3],
  [5, 4, 4, 4, 4, 4, 3, 2], [5, 4, 4, 4, 4, 4, 3, 3],
  [6, 4, 4, 4, 4, 4, 4, 3, 2], [6, 4, 4, 4, 4, 4, 4, 3, 3],
  [6, 4, 4, 4, 4, 4, 4, 4, 3, 2], [6, 4, 4, 4, 4, 4, 4, 4, 3, 3],
  [6, 4, 4, 4, 4, 4, 4, 4, 4, 3, 1], [6, 4, 4, 4, 4, 4, 4, 4, 4, 3, 1],
]
const ANIMIST_APPARITION_SLOT_PROGRESSION = [
  [2, 1], [2, 1], [2, 1, 1], [2, 1, 1], [2, 1, 1, 1], [2, 1, 1, 1],
  [3, 1, 1, 1, 1], [3, 1, 1, 1, 1], [3, 1, 1, 1, 1, 1],
  [3, 2, 2, 2, 1, 1], [3, 2, 2, 2, 2, 1, 1], [3, 2, 2, 2, 2, 1, 1],
  [3, 2, 2, 2, 2, 2, 1, 1], [3, 2, 2, 2, 2, 2, 1, 1],
  [4, 2, 2, 2, 2, 2, 2, 1, 1], [4, 2, 2, 2, 2, 2, 2, 1, 1],
  [4, 2, 2, 2, 2, 2, 2, 2, 1, 1], [4, 2, 2, 2, 2, 2, 2, 2, 1, 1],
  [4, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1], [4, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1],
]

export function necromancerConjurerRank(c: Character) {
  // Epitaph excludes its 10th-rank slots from abilities that grant additional slots.
  return selectedFatalMethod(c) === 'Puppeteer' && c.level >= 6 && activeFeatsNamed(c, 'Conjurer of Corpses').length
    ? Math.min(9, Math.ceil(c.level / 2)) : undefined
}

export function necromancerExtraSlots(c: Character) {
  const slots: { key: string; rank: number; spell: string; source: string }[] = []
  const conjurerRank = necromancerConjurerRank(c)
  if (conjurerRank !== undefined) slots.push({
    key: 'conjurer-of-corpses', rank: conjurerRank, spell: 'Summon Undead', source: 'Conjurer of Corpses',
  })
  if (c.className === 'Necromancer' && c.level >= 14 && activeFeatsNamed(c, 'Unholy Resurrection').length
    && c.sanctification !== 'Holy' && !activeFeatsNamed(c, 'The Hallowed Dead').length && !activeFeatsNamed(c, 'Hallowed Dead').length)
    slots.push({ key: 'unholy-resurrection', rank: Math.min(9, Math.ceil(c.level / 2)), spell: 'Raise Dead', source: 'Unholy Resurrection' })
  return slots
}

export interface ClassSpellSlotExtra {
  key: string
  rank: number
  source: string
  spell?: string
  allowedSpells?: string[]
}

function clericDivineFontSlotCount(c: Character) {
  return c.level >= 15 ? 6 : c.level >= 5 ? 5 : 4
}

export function necromancerGrantedDirgeSpells(c: Character) {
  if (c.className !== 'Necromancer' || c.level < 1) return []
  const spells = ['Harm', ...necromancerExtraSlots(c).map(slot => slot.spell)]
  if (c.level >= 10 && activeFeatsNamed(c, 'Expanded Necromancy').length) {
    for (const [rank, name] of [[5, 'Grisly Growths'], [7, 'Execute'], [8, 'Desiccate'], [9, 'Massacre']] as const)
      if (rank <= Math.ceil(c.level / 2)) spells.push(name)
  }
  return spells
}

export function necromancerDirgeLearnChecker(c: Character, entries: ContentEntry[], list = necromancerSpellList(c, entries)) {
  const allowedIds = new Set(list.map(entry => entry.id))
  const known = necromancerDirge(c, entries)
  const knownNames = new Set(known.map(entry => entry.name))
  const granted = new Set(necromancerGrantedDirgeSpells(c))
  const learned = known.filter(entry => !granted.has(entry.name))
  const cantrips = learned.filter(entry => entry.traits.some(trait => trait.toLowerCase() === 'cantrip')).length
  const rankOne = learned.filter(entry => entry.level === 1 && !entry.traits.some(trait => trait.toLowerCase() === 'cantrip')).length
  const extraLearned = learned.filter(entry => entry.level > 1).length + Math.max(0, cantrips - 8) + Math.max(0, rankOne - 4)
  return (candidate: ContentEntry) => {
    if (c.className !== 'Necromancer' || candidate.level > Math.ceil(c.level / 2)
      || !allowedIds.has(candidate.id) || knownNames.has(candidate.name)) return false
    const isCantrip = candidate.traits.some(trait => trait.toLowerCase() === 'cantrip')
    if (isCantrip && cantrips < 8 || !isCantrip && candidate.level === 1 && rankOne < 4) return true
    return extraLearned < 2 * Math.max(0, c.level - 1)
  }
}

export function necromancerDirgeCanLearn(c: Character, entries: ContentEntry[], candidate: ContentEntry) {
  return necromancerDirgeLearnChecker(c, entries)(candidate)
}

export function beckoningDirgeMaxRank(c: Character) {
  return selectedFatalMethod(c) === 'Puppeteer' && c.level >= 16 && activeFeatsNamed(c, 'Beckoning Dirge').length
    ? Math.min(9, Math.ceil(c.level / 2) - 1) : undefined
}

export function necromancerSpellList(c: Character, entries: ContentEntry[]) {
  if (c.className !== 'Necromancer' || c.level < 1) return []
  const granted = new Set(necromancerGrantedDirgeSpells(c))
  return entries.filter(entry => entry.kind === 'spell' && !entry.deleted
    && entry.systems.some(system => c.systems.includes(system))
    && !entry.traits.some(trait => trait.toLowerCase() === 'focus')
    && (granted.has(entry.name) || tokens(entry.data.tradition).some(tradition => tradition.toLowerCase() === 'occult')))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
}

export function necromancerDirge(c: Character, entries: ContentEntry[]) {
  const knownIds = new Set(c.spells?.flatMap(spell => spell.entryId ? [spell.entryId] : []) ?? [])
  const knownNames = new Set(c.spells?.filter(spell => !spell.entryId).map(spell => spell.name) ?? [])
  const granted = new Set(necromancerGrantedDirgeSpells(c))
  const candidates = necromancerSpellList(c, entries.filter(entry => granted.has(entry.name)
    || knownIds.has(entry.id) || knownNames.has(entry.name)))
  const byName = new Map<string, ContentEntry>()
  for (const entry of candidates) {
    const key = entry.name.toLowerCase()
    if (!byName.has(key) || knownIds.has(entry.id) && !knownIds.has(byName.get(key)!.id)) byName.set(key, entry)
  }
  return [...byName.values()]
}

export function witchSpellList(c: Character, entries: ContentEntry[]) {
  if (c.className !== 'Witch' || !c.systems.includes('pf2e')) return []
  const traditions = new Set((classSpellcasting(c, entries)?.traditions ?? []).map(tradition => tradition.toLowerCase()))
  const lesson = witchLessonFamiliarSpells(c, entries)
  const lessonNames = new Set([...lesson.granted, ...lesson.choices.flatMap(choice => choice.entries)]
    .map(entry => entry.name.toLowerCase()))
  return entries.filter(entry => entry.kind === 'spell' && !entry.deleted && entry.systems.includes('pf2e')
    && !entry.traits.some(trait => trait.toLowerCase() === 'focus')
    && (lessonNames.has(entry.name.toLowerCase())
      || tokens(entry.data.tradition).some(tradition => traditions.has(tradition.toLowerCase()))))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
}

export function druidSpellList(c: Character, entries: ContentEntry[]) {
  if (c.className !== 'Druid') return []
  const extra = new Set([
    ...(c.level >= 8 && activeFeatsNamed(c, 'Fey Caller').length ? ['Illusory Disguise', 'Illusory Object', 'Illusory Scene'] : []),
    ...(c.level >= 8 && activeFeatsNamed(c, 'Forgotten Presence').length ? ['Rewrite Memory'] : []),
  ])
  return entries.filter(entry => entry.kind === 'spell' && !entry.deleted
    && entry.systems.some(system => c.systems.includes(system))
    && !entry.traits.some(trait => trait.toLowerCase() === 'focus')
    && (extra.has(entry.name) || tokens(entry.data.tradition).some(tradition => tradition.toLowerCase() === 'primal')))
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
}

// Spellcasting attribute is set by the class, not chosen
const CASTING_ABILITY: Record<string, Ability> = {
  Animist: 'wis', Bard: 'cha', Cleric: 'wis', Druid: 'wis', Magus: 'int', Necromancer: 'int', Oracle: 'cha', Psychic: 'int',
  Monk: 'wis', Ranger: 'wis', Sorcerer: 'cha', Summoner: 'cha', Thaumaturge: 'cha', Witch: 'int', Wizard: 'int', Champion: 'cha', Kineticist: 'con',
  Mystic: 'wis', Technomancer: 'int',
}

const FEATURE_RANK: Record<string, number> = { expertise: 2, mastery: 3, legend: 4 }

// "Reflex Expertise", "Perception Mastery" and similar raise that statistic's rank
export function featureRanks(features: ContentEntry[]) {
  const ranks: Record<string, number> = {}
  const raise = (stat: string, rank: number) => { ranks[stat] = Math.max(ranks[stat] ?? 0, rank) }
  for (const f of features) {
    const m = /^(Perception|Fortitude|Reflex|Will) (Expertise|Mastery|Legend)$/i.exec(f.name)
    if (m) raise(m[1][0].toUpperCase() + m[1].slice(1).toLowerCase(), FEATURE_RANK[m[2].toLowerCase()])
    // Features like Juggernaut or Evasion are named freely, but state the rank increase in their text
    for (const grant of f.description.matchAll(/proficiency ranks? for ([^.]*?) increases? to (expert|master|legendary)/gi)) {
      for (const stat of grant[1].matchAll(/\b(Perception|Fortitude|Reflex|Will)\b/gi)) {
        raise(stat[1][0].toUpperCase() + stat[1].slice(1).toLowerCase(), RANKS.findIndex((r) => r.toLowerCase() === grant[2].toLowerCase()))
      }
    }
  }
  return ranks
}

// ---------- Skills & proficiencies ----------

export const PATH_SAVES = ['Fortitude', 'Reflex', 'Will']
export const MONK_PATHS = [
  { name: 'Path to Perfection', level: 7, rank: 3 },
  { name: 'Second Path to Perfection', level: 11, rank: 3 },
  { name: 'Third Path to Perfection', level: 15, rank: 4 },
] as const
const monkPathPicks = (c: Character) => MONK_PATHS.map(path => c.automaticFeatChoices?.[automaticFeatChoiceKey('Monk', path.name)])
export function monkPathOptions(c: Character, index: number) {
  const picks = monkPathPicks(c)
  if (index === 1) return PATH_SAVES.filter(save => save !== picks[0])
  if (index === 2) return PATH_SAVES.filter(save => save === picks[0] || save === picks[1])
  return PATH_SAVES
}
export function monkPathRanks(c: Character) {
  const ranks: Record<string, number> = {}
  if (c.className !== 'Monk' || !c.systems.includes('pf2e')) return ranks
  const picks = monkPathPicks(c)
  MONK_PATHS.forEach((path, index) => {
    const pick = picks[index]
    if (pick && c.level >= path.level && monkPathOptions(c, index).includes(pick)) ranks[pick] = Math.max(ranks[pick] ?? 0, path.rank)
  })
  return ranks
}

export const CANNY_STATS = ['Fortitude', 'Perception', 'Reflex', 'Will']
export function cannyAcumenOptions(c: Character, entries: ContentEntry[]) {
  const ranks = ranksAt({ ...c, feats: c.feats.filter((feat) => feat.name !== 'Canny Acumen') }, entries)
  return CANNY_STATS.filter((stat) => (ranks[stat] ?? 0) < (c.level >= 17 ? 3 : 2))
}

const hasFeat = (c: Character, name: string) => c.feats.some((f) => f.name === name)
const hasActiveFeatVariant = (c: Character, name: string) => c.feats.some(feat => featTakenLevel(feat) <= c.level
  && (feat.name === name || feat.name.startsWith(`${name} (`)))

export const FAVORED_TERRAINS = ['Aquatic', 'Arctic', 'Desert', 'Forest', 'Mountain', 'Plains', 'Sky', 'Swamp', 'Underground']

export const isPioneerHuman = (c: Character) => c.heritage?.trim().toLowerCase() === 'pioneer human'
export const isSkilledHuman = (c: Character) => c.heritage?.trim().toLowerCase() === 'skilled human'

export const terrainExpertiseTerrains = (c: Character) =>
  [...FAVORED_TERRAINS, ...(c.systems.includes('sf2e') ? ['Space'] : [])].sort((a, b) => a.localeCompare(b))

export function terrainExpertiseOptions(c: Character, source: number | 'pioneer' = -1, automaticChoices: string[] = []) {
  const used = new Set([
    ...c.feats.flatMap((feat, index) => feat.name === 'Terrain Expertise' && index !== source && feat.choice ? [feat.choice] : []),
    ...(isPioneerHuman(c) && source !== 'pioneer' && c.pioneerTerrain ? [c.pioneerTerrain] : []),
    ...automaticChoices,
  ].map(terrain => terrain.trim().toLowerCase()))
  return terrainExpertiseTerrains(c).filter(terrain => !used.has(terrain.toLowerCase()))
}

export function terrainExpertiseBenefits(c: Character, entries?: ContentEntry[]) {
  const choices = [
    ...activeFeatsNamed(c, 'Terrain Expertise').flatMap(feat => feat.choice ? [feat.choice] : []),
    ...(isPioneerHuman(c) && c.pioneerTerrain ? [c.pioneerTerrain] : []),
    ...(entries ? automaticFeatGrants(c, entries).filter(grant => grant.name === 'Terrain Expertise')
      .flatMap(grant => {
        const choice = grant.choice ?? c.automaticFeatChoices?.[automaticFeatChoiceKey(grant.source, grant.name)]
        return choice ? [choice] : []
      }) : []),
  ].map(terrain => terrain.trim().toLowerCase())
  const terrains = terrainExpertiseTerrains(c).filter(terrain => choices.includes(terrain.toLowerCase()))
  return terrains.length ? { terrains, bonus: c.activeFeatEffects?.includes('Terrain Expertise') ? 1 : 0 } : undefined
}

export function selectedFavoredTerrain(c: Character) {
  const original = activeFeatsNamed(c, 'Favored Terrain')[0]?.choice
  const temporary = activeFeatsNamed(c, 'Terrain Master').length ? c.favoredTerrain : undefined
  return temporary && FAVORED_TERRAINS.includes(temporary) ? temporary : original
}

export function favoredTerrainChange(c: Character, choice: string | undefined,
  index = c.feats.indexOf(activeFeatsNamed(c, 'Favored Terrain')[0])): Partial<Character> {
  return { feats: c.feats.map((feat, i) => i === index ? { ...feat, choice } : feat), favoredTerrain: undefined }
}

export function favoredTerrainBenefits(c: Character, entries: ContentEntry[]) {
  const terrain = selectedFavoredTerrain(c)
  if (!terrain || !FAVORED_TERRAINS.includes(terrain) || !isFeatEffectActive(c, 'Favored Terrain')) return undefined
  return { terrain, enhanced: c.className === 'Ranger' && c.level >= 11
    || classFeatures(entries, c).some(feature => feature.name === 'Unimpeded Journey') }
}

export function armorStrengthMet(c: Character, armor: ContentEntry, allowConstitution = true) {
  const threshold = num(armor.data.strength)
  const score = threshold >= 10 && !armor.systems.includes('sf2e')
  const strength = (score ? c.abilities.str : abilityMod(c.abilities.str))
    + (activeFeatsNamed(c, 'Thresher Ko-1 Frame').length ? score ? 4 : 2 : 0)
  const constitution = allowConstitution && isSoldier(c) ? score ? c.abilities.con : abilityMod(c.abilities.con) : -Infinity
  return threshold > 0 && Math.max(strength, constitution) >= threshold
}

export function armorBulk(c: Character, armor: ContentEntry, worn: boolean) {
  const rampart = c.systems.includes('sf2e') && activeFeatsNamed(c, 'Solar Rampart').length > 0
  return worn && (rampart || isSoldier(c) && armorStrengthMet(c, armor, false)) && num(armor.data.bulk) > 1
    ? Math.max(1, num(armor.data.bulk) - 1) : armor.data.bulk
}

export function starfinderArmorPenalties(c: Character, entries: ContentEntry[]) {
  const worn = wornArmor(c, entries)
  const armor = worn && armorEntry(c, entries, worn.name, worn.id)
  if (armor && !armor.systems.includes('sf2e')) {
    const base = Math.min(0, num(armor.data.speed_penalty))
    const tenacious = tenaciousStanceActive(c, entries)
    const meets = armorStrengthMet(c, armor) && !tenacious
    const mobility = activeFeatsNamed(c, 'Hellknight Mobility').length > 0 && armorCategory(armor) === 'Heavy'
    const iron = activeFeatsNamed(c, 'Unburdened Iron').length ? 5 : 0
    return { check: tenacious ? Math.min(0, num(armor.data.check_penalty)) : 0,
      speed: Math.min(0, base + iron + (meets ? mobility ? 10 : 5 : 0)) }
  }
  if (!armor) return { check: 0, speed: 0 }
  const meets = tenaciousStanceActive(c, entries)
    ? isSoldier(c) && num(armor.data.strength) > 0 && abilityMod(c.abilities.con) >= num(armor.data.strength)
    : armorStrengthMet(c, armor)
  const check = meets ? 0 : Math.min(0, num(armor.data.check_penalty))
  const penalty = Math.min(0, num(armor.data.speed_penalty))
  const heavyConstruction = worn?.id === INVENTOR_ARMOR_ID && armorModifications(c).some(mod => mod.name === 'Heavy Construction')
  const mobility = activeFeatsNamed(c, 'Hellknight Mobility').length > 0 && armorCategory(armor) === 'Heavy'
  const iron = activeFeatsNamed(c, 'Unburdened Iron').length ? 5 : 0
  const isMobilityEnhancer = (entry?: ContentEntry) =>
    entry?.name.replace(/\s*\([^)]*\)$/, '') === 'Mobility Enhancer'
  const enhancer = worn && armorUpgradeEntries(c, entries, worn).some(isMobilityEnhancer) ? 5 : 0
  return { check, speed: heavyConstruction && meets ? 0 : Math.min(0, penalty + iron + enhancer + (meets ? mobility ? 10 : 5 : 0)) }
}

type MovementSpeedOptions = { includeUncannyDash?: boolean; includeUpliftingWinds?: boolean; ignorePenalties?: boolean; includeStatus?: boolean; excludeLandOnly?: boolean }

export function ghoulStomach(c: Character) {
  if (!c.systems.includes('sf2e')) return undefined
  const augmentation = c.augmentations?.find(item => /^Ghoul Stomach(?: \((?:Commercial|Tactical|Advanced|Superior)\))?$/i.test(item.name))
  if (!augmentation) return undefined
  const grade = /\((Superior|Advanced|Tactical)\)$/i.exec(augmentation.name)?.[1].toLowerCase()
  const level = Math.max(c.level, grade === 'superior' ? 19 : grade === 'advanced' ? 15 : grade === 'tactical' ? 11 : 7)
  return { augmentation, bonus: level >= 19 ? 3 : level >= 11 ? 2 : 1,
    speed: level >= 15 ? 10 : 5 }
}

export function speedBonuses(c: Character, entries: ContentEntry[] = [], options: MovementSpeedOptions = {}) {
  const terrain = favoredTerrainBenefits(c, entries)
  const mods = wornArmor(c, entries)?.id === INVENTOR_ARMOR_ID ? armorModifications(c) : []
  const names = new Set(mods.map(mod => mod.name))
  const overdrive = armorOverdriveActive(c)
  const booster = names.has('Hyper Boosters') ? overdrive
    ? (ranksAt(c, entries).Crafting ?? 0) >= 4 ? 30 : 20 : 10
    : names.has('Speed Boosters') ? overdrive ? 10 : 5 : 0
  const terrainSpeed = terrain?.enhanced && terrain.terrain === 'Plains' ? 10 : 0
  const dashSpeed = options.includeUncannyDash && activeFeatsNamed(c, 'Uncanny Dash').length
    && activeFeatsNamed(c, 'Gg-os Frame').length ? 10 : 0
  const skeletonSpeed = activeFeatsNamed(c, 'Reinforced Skeleton').length ? 5 : 0
  const hasSpeedSuspension = c.systems.includes('sf2e')
    && (c.augmentations ?? []).some(item => /^Speed Suspension\b/i.test(item.name))
  const suspension = hasSpeedSuspension ? c.level >= 12 ? 15 : c.level >= 8 ? 10 : 5 : 0
  const stomachSpeed = ghoulStomach(c)?.speed ?? 0
  const augmentedMobility = suspension && activeFeatsNamed(c, 'Augmented Mobility').length ? 5 : 0
  const speedArmor = wornArmor(c, entries)
  const liberation = speedArmor && armorEntry(c, entries, speedArmor.name, speedArmor.id)?.data.named_armor_source === 'Jerkin of Liberation' ? 15 : 0
  const fleet = activeFeatsNamed(c, 'Fleet').length ? 'Fleet'
    : activeFeatsNamed(c, 'Gg-os Frame').length ? 'Gg-os Frame (Fleet)' : undefined
  const cheetah = activePotionEffects(c).find(effect => effect.family === "Cheetah's Elixir")
  const status = [
    { source: `${names.has('Hyper Boosters') ? 'Hyper Boosters' : 'Speed Boosters'} (status)`, feet: booster },
    { source: 'Favored Terrain (Plains; status)', feet: terrainSpeed },
    { source: 'Uncanny Dash (status)', feet: dashSpeed },
    { source: 'Reinforced Skeleton (status)', feet: skeletonSpeed },
    { source: 'Partial Corpsefolk (status)', feet: c.systems.includes('sf2e') && !options.excludeLandOnly
      && activeFeatsNamed(c, 'Partial Corpsefolk').length ? 5 : 0 },
    { source: 'Twitching Muscles (status)', feet: c.systems.includes('sf2e') && !options.excludeLandOnly
      && activeFeatsNamed(c, 'Twitching Muscles').length ? 5 : 0 },
    { source: 'Opening Sprint (status)', feet: activeFeatsNamed(c, 'Opening Sprint').length
      ? isFeatEffectActive(c, 'Opening Sprint') ? 10 : 5 : 0 },
    { source: 'Athletic Rush (status)', feet: isSpellActive(c, entries, 'Athletic Rush') ? 10 : 0 },
    { source: `${mutagenSpeed(c, entries)?.source ?? 'Mutagen'} (status)`, feet: mutagenSpeed(c, entries)?.value ?? 0 },
    { source: `${cheetah?.label ?? "Cheetah's Elixir"} (status)`, feet: cheetah ? cheetah.grade === 'Moderate' || cheetah.grade === 'Greater' ? 10 : 5 : 0 },
    { source: 'Tailwind (status)', feet: isSpellActive(c, entries, 'Tailwind') ? 10 : 0 },
    { source: 'Triple Time (status)', feet: isSpellActive(c, entries, 'Triple Time') ? 10 : 0 },
    { source: 'River Carving Mountains (status)', feet: isSpellActive(c, entries, 'River Carving Mountains') ? 10 : 0 },
    { source: 'Warming Zephyr (status)', feet: (c.weapons ?? []).some(weapon => weapon.warmingZephyrActive
      && weaponEntry(entries, weapon.name, weapon.id)?.data.named_weapon_source === "South Wind's Scorch Song") ? 10 : 0 },
    { source: 'Quantum Field (status)', feet: witchwarperParadox(c)?.name === 'Precog' && c.witchwarper?.movingInQuantumField ? 5 : 0 },
    { source: 'On the Move (status)', feet: c.systems.includes('sf2e') && c.className === 'Operative' && c.level >= 11
      ? c.level >= 16 ? 10 : 5 : 0 },
  ].sort((a, b) => b.feet - a.feet)[0]
  const form = activeBattleForm(c, entries)
  const armorPenalty = form ? 0 : starfinderArmorPenalties(c, entries).speed
  const fortressShieldPenalty = scaleOfIgroonName(equippedOtherShield(c)?.name) === SCALE_OF_IGROON_FORTRESS ? -10 : 0
  const circumstance = [
    { source: 'Solar Wind (circumstance)', feet: c.systems.includes('sf2e')
      && activeFeatsNamed(c, 'Solar Wind').length && c.solarianAttunement === 'Photon' ? 10 : 0 },
    { source: 'Trailblazing Stride (circumstance)', feet: hellknightBenefitActive(c, 'Trailblazing Stride') ? 10 : 0 },
  ].sort((a, b) => b.feet - a.feet)[0]
  return [...(fleet ? [{ source: fleet, feet: 5 }] : []),
    ...(circumstance.feet ? [circumstance] : []),
    ...(c.systems.includes('sf2e') && c.ancestry === 'Vesk' && c.heritage === 'Briskwander Vesk'
      ? [{ source: 'Briskwander Vesk', feet: 5 }] : []),
    ...['Nimble Elf'].filter((name) => activeFeatsNamed(c, name).length).map((source) => ({ source, feet: 5 })),
    ...(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Nimble Hooves').length
      && !activeFeatsNamed(c, 'Nimble Elf').length
      ? [{ source: 'Nimble Feet', feet: 5 }] : []),
    ...(status.feet > 0 ? [status] : []),
    ...(armorPenalty ? [{ source: 'Armor penalty', feet: armorPenalty }] : []),
    ...(fortressShieldPenalty ? [{ source: 'Fortress Shield', feet: fortressShieldPenalty }] : []),
    ...(activeFeatsNamed(c, 'Hellknight Mobility').length && activeFeatsNamed(c, 'Unburdened Iron').length
      && armorCategory(armorEntry(c, entries, wornArmor(c, entries)?.name ?? '', wornArmor(c, entries)?.id)) === 'Heavy' && wornArmor(c, entries)
      ? [{ source: 'Hellknight Mobility', feet: 5 }] : []),
    ...(Math.max(suspension, liberation, stomachSpeed)
      ? [{ source: stomachSpeed > 0 && stomachSpeed >= Math.max(suspension, liberation) ? 'Ghoul Stomach (item)'
        : suspension >= liberation ? 'Speed Suspension (item)' : 'Studded Leather Armor of Liberation (item)',
        feet: Math.max(suspension, liberation, stomachSpeed) }] : []),
    ...(augmentedMobility ? [{ source: 'Augmented Mobility', feet: augmentedMobility }] : [])]
    .filter(bonus => (!options.ignorePenalties || bonus.feet >= 0) && (!form || /\((?:status|circumstance)\)$/.test(bonus.source)))
}

// Land Speed: ancestry speed (25 if unknown) plus feat bonuses
export const speed = (c: Character, entries: ContentEntry[], options: MovementSpeedOptions = {}): number =>
  isFeatEffectActive(c, 'Verdant Metamorphosis') ? 0
    : activeBattleForm(c, entries)?.source === 'Animal Rage' ? speed(withoutBattleForm(c), entries, options)
    : activeBattleForm(c, entries)?.speed === 0 ? 0
    : Math.max(5, (activeBattleForm(c, entries)?.speed ?? heritageLandSpeed(c, entries))
    + speedBonuses(c, entries, options).reduce((sum, bonus) => sum + bonus.feet, 0))

function heritageLandSpeed(c: Character, entries: ContentEntry[]) {
  const heritages = characterHeritages(c, entries)
  const fixed = heritages.map(heritage => num(heritage.data.speed_land)).find(value => value > 0)
  if (fixed) return fixed
  const ancestrySpeed = num(byName(entries, 'ancestry', c.ancestry)?.data.speed) || 25
  const adjustment = heritages.reduce((sum, heritage) => sum + num(heritage.data.speed_land_adjustment), 0)
  return Math.max(5, ancestrySpeed + adjustment)
}

export function ragingAthleteBenefits(c: Character, entries: ContentEntry[]) {
  if (!c.raging || !activeFeatsNamed(c, 'Raging Athlete').length) return undefined
  const land = speed(c, entries)
  return { jumpDCAdjustment: -10, longJumpExtra: 10, verticalLeap: 5,
    horizontalLeap: land >= 30 ? 20 : land >= 15 ? 15 : undefined }
}

export function magneticLevitatorsActive(c: Character, entries: ContentEntry[]) {
  const armor = wornArmor(c, entries)
  return c.className === 'Mechanic' && c.systems.includes('sf2e')
    && !!armor && !!c.mechanicArmorMods?.[armor.id]?.magneticLevitators
}

export function armorUpgradeSlots(entry?: ContentEntry) {
  if (!entry) return 0
  const family = armorUpgradeFamily(entry.name)
  if (entry.systems.includes('sf2e') && ['Stormbreaker Armor', 'Myrmidon Siegebreaker Plate', 'Clandestine Suit', 'Carvesong', 'Mageplate'].includes(family)
    && (entry.data.armor_grade === 'Paragon' || /^Paragon /i.test(entry.name))) return 4
  const additionalSlots = entry.systems.includes('sf2e') && (family === "Drifter's Jacket" || family === 'Retrieval Harness') ? 1 : 0
  const slots = Number(entry.data.upgrade_slots)
  if (Number.isFinite(slots) && entry.data.upgrade_slots !== undefined) return slots + additionalSlots
  return Number(/\bUpgrades\W{0,6}(\d+)/i.exec(entry.description ?? '')?.[1] ?? 0) + additionalSlots
}

export function automaticArmorUpgradeSlotsUsed(armor: ContentEntry | undefined, c: Character, entries: ContentEntry[]) {
  return automaticSpecificArmorUpgrades(c, entries, armor)
    .filter(upgrade => automaticArmorUpgradeUsesSlot(armor?.name, upgrade)).length
}

export function automaticArmorUpgradeUsesSlot(armorName: string | undefined, upgrade: ContentEntry) {
  const family = armorName && armorUpgradeFamily(armorName)
  const base = upgrade.name.replace(/\s*\([^)]*\)$/, '')
  if (SPELL_ARMOR_FAMILIES.has(family ?? '')) return true
  if (family === 'Aquavarius Armor') return ['Force Field', 'Energy Shielding'].includes(base)
  if (['Aeon Guard Battle Dress', 'Clandestine Suit', "Drifter's Jacket",
    'Myrmidon Siegebreaker Plate', 'Retrieval Harness', 'Stormbreaker Armor'].includes(family ?? ''))
    return ['Jetpack', 'Force Field'].includes(base) || family === "Drifter's Jacket" && base === 'Active Camouflage'
      || family === 'Clandestine Suit' && ['Drift Drive Relay', 'Maneuvering Unit'].includes(base)
      || family === 'Myrmidon Siegebreaker Plate' && ['Mobility Enhancer', 'Flechette Launcher'].includes(base)
      || family === 'Stormbreaker Armor' && ['Mobility Enhancer', 'Kinetic Generator'].includes(base)
      || family === 'Stormbreaker Armor' && base === 'Energy Shielding'
        && ['cold', 'fire'].includes(String(upgrade.data.automatic_energy_type))
      || family === 'Retrieval Harness' && base === 'Adrenal Autoinjectors'
  return family === 'Rocketeer Armor' && ['Force Field', 'Maneuvering Unit'].includes(base)
}

const AUTOMATIC_UPGRADE_ARMORS = new Set([
  'Aeon Guard Battle Dress', 'Aquavarius Armor', 'Myrmidon Siegebreaker Plate', 'Rocketeer Armor', 'Carvesong', 'Clandestine Suit',
  "Drifter's Jacket", 'Stormbreaker Armor', 'Retrieval Harness',
])
const SPELL_ARMOR_FAMILIES = new Set(['Carveweave', 'Carvesong', 'Mageplate'])
const AUTOMATIC_ARMOR_UPGRADES = ['Jetpack', 'Force Field']
const CLOAKING_ARMOR_UPGRADES = ['Active Camouflage', 'Cloaking Device']
const CLANDESTINE_ARMOR_UPGRADES = ['Drift Drive Relay', 'Maneuvering Unit']
const DRIFTER_JACKET_ARMOR_UPGRADES = ['Active Camouflage', 'Drift Drive Relay', 'Maneuvering Unit']
const MYRMIDON_ARMOR_UPGRADES = ['Mobility Enhancer', 'Flechette Launcher']
const ROCKETEER_ARMOR_UPGRADES = ['Maneuvering Unit']
const RETRIEVAL_HARNESS_ARMOR_UPGRADES = ['Easypatcher', 'Adrenal Autoinjectors']
const STORMBREAKER_ARMOR_UPGRADES = ['Energized Spikes', 'Energy Shielding', 'Mobility Enhancer', 'Kinetic Generator']
const AQUAVARIUS_ARMOR_UPGRADES = ['Aqua Jets', 'Energy Shielding']
const SPELL_ARMOR_UPGRADES = ['Spell Gauntlet', 'Spell Refactoring Matrix', 'Jetpack', 'Force Field']
const SF_UPGRADE_GRADES = 'Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon'
export const AUTOMATIC_JETPACK_ID = 'automatic:jetpack'

function armorUpgradeFamily(name: string) {
  return name.replace(/^(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) /i, '')
    .replace(/^(Stormbreaker Armor) \((?:Cold|Fire)\)$/i, '$1')
}

export function automaticSpecificArmorUpgrades(c: Character, entries: ContentEntry[], armor?: ContentEntry) {
  if (!c.systems.includes('sf2e') || armor?.kind !== 'armor' || !armor.systems.includes('sf2e')) return []
  const family = armorUpgradeFamily(armor.name)
  const standardArmor = AUTOMATIC_UPGRADE_ARMORS.has(family)
  const spellArmor = SPELL_ARMOR_FAMILIES.has(family)
  if (!standardArmor && !spellArmor) return []
  const upgrades = [...(standardArmor
    ? family === 'Aquavarius Armor' ? ['Force Field'] : AUTOMATIC_ARMOR_UPGRADES
    : []),
    ...(family === 'Clandestine Suit' ? CLOAKING_ARMOR_UPGRADES : []),
  ...(family === 'Clandestine Suit' ? CLANDESTINE_ARMOR_UPGRADES : []),
    ...(family === "Drifter's Jacket" ? DRIFTER_JACKET_ARMOR_UPGRADES : []),
  ...(family === 'Myrmidon Siegebreaker Plate' ? MYRMIDON_ARMOR_UPGRADES : []),
    ...(family === 'Rocketeer Armor' ? ROCKETEER_ARMOR_UPGRADES : []),
    ...(family === 'Retrieval Harness' ? RETRIEVAL_HARNESS_ARMOR_UPGRADES : []),
    ...(family === 'Stormbreaker Armor' ? STORMBREAKER_ARMOR_UPGRADES : []),
    ...(family === 'Aquavarius Armor' ? AQUAVARIUS_ARMOR_UPGRADES : []),
    ...(spellArmor ? SPELL_ARMOR_UPGRADES : [])]
  const distinctUpgrades = [...new Set(upgrades)]
  const candidates = distinctUpgrades.flatMap((base, order) => {
    const pattern = new RegExp(`^${base}(?: \\((?:${SF_UPGRADE_GRADES})\\))?$`, 'i')
    const matches = entries.filter(candidate => candidate.kind === 'item' && !candidate.deleted
      && candidate.systems.includes('sf2e') && candidate.data.item_subcategory === 'Armor Upgrades'
      && pattern.test(candidate.name) && candidate.level <= c.level)
      .sort((a, b) => b.level - a.level || Number(b.name.includes('(')) - Number(a.name.includes('(')))
    const selected = matches[0]
    if (!selected) return []
    const priority = family === 'Clandestine Suit' && base === 'Drift Drive Relay' ? -1 : Math.min(...matches.map(entry => entry.level))
    if (base === 'Energy Shielding' && family === 'Stormbreaker Armor') {
      return [{ order, priority, entry: { ...selected,
        data: { ...selected.data, automatic_energy_type: 'electricity' } } }]
    }
    const automaticEnergyType = family === 'Aquavarius Armor' ? 'cold' : undefined
    return [{ order, priority, entry: base === 'Energy Shielding' && automaticEnergyType
      ? { ...selected, data: { ...selected.data, automatic_energy_type: automaticEnergyType } }
      : selected }]
  })
  const capacity = Math.max(0, armorUpgradeSlots(armor))
  let used = 0
  return candidates.sort((a, b) => a.priority - b.priority || a.order - b.order).flatMap(({ entry }) => {
    if (!automaticArmorUpgradeUsesSlot(armor.name, entry)) return [entry]
    if (used >= capacity) return []
    used++
    return [entry]
  })
}

export function jetpackSpeed(entry?: ContentEntry) {
  if (!entry || entry.deleted || entry.kind !== 'item' || !entry.systems.includes('sf2e')
    || entry.data.item_subcategory !== 'Armor Upgrades') return 0
  return /^Jetpack(?: \(Commercial\))?$/i.test(entry.name) ? 20
    : /^Jetpack \(Tactical\)$/i.test(entry.name) ? 40 : 0
}

export const hasPersonalUpgradeSlot = (c: Character) => c.systems.includes('sf2e') && c.heritage === 'Mod Fanatic Android'

export function armorUpgradeEntries(c: Character, entries: ContentEntry[], armor: OwnedArmor) {
  const armorItem = armorEntry(c, entries, armor.name, armor.id)
  const automatic = automaticSpecificArmorUpgrades(c, entries, armorItem)
  const limit = !armorItem || armorItem.data.upgrades_allowed === false ? 0
    : Math.max(0, armorUpgradeSlots(armorItem) - automaticArmorUpgradeSlotsUsed(armorItem, c, entries))
  const installed = (armor.upgrades ?? []).slice(0, limit).flatMap(id => armorUpgradeEntry(entries, id) ?? [])
  const personal = armorItem && armorItem.data.upgrades_allowed !== false && hasPersonalUpgradeSlot(c)
    && armor.worn
    ? (c.personalUpgrades ?? []).slice(0, 1).flatMap(id => armorUpgradeEntry(entries, id) ?? []) : []
  const base = (entry: ContentEntry) => entry.name.replace(/\s*\([^)]*\)$/, '')
  const taken = new Set([...automatic, ...installed].filter(entry => !isEnergyShieldingUpgrade(entry)).map(base))
  return [...automatic, ...installed, ...personal.filter(entry => isEnergyShieldingUpgrade(entry) || !taken.has(base(entry)))]
}

export function energyShieldingVariantId(id: string, type: typeof ENERGY_SHIELDING_TYPES[number]) {
  return `energy-shielding:${type}:${id}`
}

export function armorUpgradeEntry(entries: ContentEntry[], id: string) {
  const variant = /^energy-shielding:(acid|cold|electricity|fire):(.+)$/.exec(id)
  const entry = entries.find(candidate => candidate.id === (variant?.[2] ?? id) && !candidate.deleted
    && candidate.kind === 'item' && candidate.systems.includes('sf2e') && candidate.data.item_subcategory === 'Armor Upgrades')
  if (!entry || variant && !isEnergyShieldingUpgrade(entry)) return undefined
  return variant ? { ...entry, data: { ...entry.data, automatic_energy_type: variant[1] } } : entry
}

const FORCE_FIELD_GRADES = ['Commercial', 'Tactical', 'Advanced', 'Superior', 'Elite', 'Ultimate', 'Paragon']
const FORCE_FIELD_STATS = [
  { hitPoints: 6, regeneration: 2 },
  { hitPoints: 14, regeneration: 3 },
  { hitPoints: 20, regeneration: 4 },
  { hitPoints: 26, regeneration: 5 },
  { hitPoints: 32, regeneration: 6 },
  { hitPoints: 37, regeneration: 7 },
  { hitPoints: 42, regeneration: 8 },
]

export function forceFieldStats(entry?: ContentEntry) {
  if (!entry || entry.kind !== 'item' || !entry.systems.includes('sf2e')
    || entry.data.item_subcategory !== 'Armor Upgrades') return undefined
  const match = /^Force Field(?: \((Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon)\))?$/i.exec(entry.name)
  if (!match) return undefined
  const grade = match[1] ?? 'Commercial'
  const index = FORCE_FIELD_GRADES.findIndex(value => value.toLowerCase() === grade.toLowerCase())
  return index < 0 ? undefined : FORCE_FIELD_STATS[index]
}

export function forceFieldAlwaysActive(entry?: ContentEntry) {
  return !!forceFieldStats(entry) && /^Force Field \(Paragon\)$/i.test(entry!.name)
}

export function isEnergyShieldingUpgrade(entry?: ContentEntry) {
  return !!entry && entry.kind === 'item' && entry.systems.includes('sf2e')
    && entry.data.item_subcategory === 'Armor Upgrades'
    && /^Energy Shielding(?: \((?:Commercial|Tactical|Advanced)\))?$/i.test(entry.name)
}

// Unconditional movement Speeds granted by ancestry and class feats
const ANCESTRY_MOVEMENT_FEATS: Record<string, Record<string, number>> = {
  'Aqueous Dragonblood': { Swim: 15 }, 'Burrowing Tripkee': { Burrow: 15 }, 'Cave Climber': { Climb: 10 }, 'Climbing Claws': { Climb: 10 },
  'Climbing Gremlin': { Climb: 20 }, 'Cunning Climber': { Climb: 10 }, 'Delver': { Burrow: 15 }, 'Digger': { Burrow: 15 },
  'Finned Ridges': { Swim: 15 }, 'Full Flight': { Fly: 25 }, 'Fully Flighted': { Fly: 25 }, 'Generation Digger': { Burrow: 15 },
  'Gremlin Aviator': { Fly: 25 }, 'Gripping Limbs': { Climb: 15 }, 'Heart of Earth': { Burrow: 15 }, "Hero's Wings": { Fly: 25 },
  'Into the Sky': { Fly: 25 }, 'One with Earth': { Burrow: 15 }, 'Powerful Tail': { Climb: 10 }, 'Practiced Paddler': { Swim: 15 },
  'Prodigious Climber': { Climb: 10 }, 'Scaling Poppet': { Climb: 15 }, 'Scuttle Up': { Climb: 10 }, 'Sea Legs': { Swim: 10 },
  'Skilled Climber': { Climb: 10 }, 'Skillful Climber': { Climb: 10 }, 'Soaring Form': { Fly: 20 }, 'Soaring Poppet': { Fly: 15 },
  'Sodbuster': { Burrow: 10 }, 'Summiting Dragonblood': { Climb: 20 }, 'Swift Swimmer': { Swim: 15 }, 'Swimming Poppet': { Swim: 15 },
  'Tree Climber (Goblin)': { Climb: 10 }, "True Dragon's Flight": { Fly: 20 }, 'Warren Digger': { Burrow: 15 },
}

export const RESIST_ENERGY_TYPES = ['acid', 'cold', 'electricity', 'fire', 'sonic']
export const MOBILITY_ENHANCER_SPEEDS = ['Burrow', 'Climb', 'Fly', 'Swim']
export const mobilityEnhancers = (c: Character) => (c.augmentations ?? []).filter(item => /^Mobility Enhancer\b/.test(item.name))
  .map(item => ({ ...item, bonus: /\(Advanced\)$/.test(item.name) ? 15 : /\(Tactical\)$/.test(item.name) ? 10 : 5 }))

const ALLY_MOUNTS = {
  Shotalashu: { size: 'Large', speed: '40 feet' },
  Squox: { size: 'Tiny', speed: '25 feet, climb 20 feet' },
  Caypin: { size: 'Large', speed: '40 feet, swim 30 feet' },
  Emganat: { size: 'Medium', speed: '20 feet, burrow 30 feet' },
} as const

export function summonedMounts(c: Character, entries: ContentEntry[]) {
  const ally = activeLashuntaAlly(c) ?? (activeCaypinAlly(c) ? 'Caypin' : activeShirrenAlly(c) ? 'Emganat' : undefined)
  const creatures = [
    ...(ally ? [{ key: `ally:${ally}`, name: ally === 'Emganat' ? 'Kucharn' : ally,
      size: ALLY_MOUNTS[ally].size, speed: ALLY_MOUNTS[ally].speed }] : []),
    ...(c.activeSpells?.includes('Marvelous Mount') ? [{ key: 'spell:Marvelous Mount', name: 'Marvelous Mount', size: 'Large', speed: '40 feet' }] : []),
    ...([['fiend', c.summonedFiend], ['plant', c.summonedPlant], ['undead', c.summonedUndead]] as const)
      .flatMap(([kind, creature]) => creature ? [{ key: `${kind}:${creature.id}`, name: creature.name,
        size: creature.traits.find(trait => /^(tiny|small|medium|large|huge|gargantuan)$/i.test(trait)) ?? '',
        speed: creature.speed }] : []),
  ]
  const sizes = ['tiny', 'small', 'medium', 'large', 'huge', 'gargantuan']
  const riderSize = String(giantStatureSize(c, entries) ?? enlargedChassisSize(c, entries)
    ?? activeBattleForm(c, entries)?.size ?? characterSize(c, entries)).toLowerCase()
  const riderIndex = sizes.indexOf(riderSize)
  return creatures.filter(creature => riderIndex >= 0 && sizes.indexOf(creature.size.toLowerCase()) > riderIndex)
}

export function mountedSummonSpeeds(c: Character, entries: ContentEntry[]) {
  const mount = summonedMounts(c, entries).find(creature => creature.key === c.mountedSummon)
  if (!mount) return undefined
  const speed = getSettings().minionHighestSpeeds ? highestMinionSpeeds(mount.speed) : mount.speed
  const movements = [...speed.matchAll(/(?:^|[,;]\s*)(?:(land|burrow|climb|fly|swim)\s+)?(\d+)\s*(?:feet|foot|ft\.?)/gi)]
    .map(match => ({ name: match[1] ? `${match[1][0].toUpperCase()}${match[1].slice(1).toLowerCase()}` : 'Land',
      feet: Number(match[2]), source: `Mounted: ${mount.name}` }))
  if (!movements.length && /can['’]t move/i.test(mount.speed))
    return [{ name: 'Land', feet: 0, source: `Mounted: ${mount.name}` }]
  return movements.length ? movements : undefined
}

export function canRideSkyrider(c: Character, entries: ContentEntry[]) {
  const size = activeBattleForm(c, entries)?.size ?? giantStatureSize(c, entries)
    ?? enlargedChassisSize(c, entries) ?? characterSize(c, entries)
  return ['tiny', 'small', 'medium'].includes(String(size).toLowerCase())
}

export function movementSpeeds(c: Character, entries: ContentEntry[], options: MovementSpeedOptions = {}) {
  const mounted = mountedSummonSpeeds(c, entries)
  if (mounted) return mounted
  if (isFeatEffectActive(c, 'Verdant Metamorphosis')) return [{ name: 'Land', feet: 0, source: 'Verdant Rest', status: 0 }]
  const skyriderFlying = canRideSkyrider(c, entries) && (c.weapons ?? []).some(weapon => weapon.skyriderFlightActive && weaponHeld(c, entries, weapon)
    && /^Skyrider Sword(?: \(Greater\))?$/.test(String(weaponEntry(entries, weapon.name, weapon.id)?.data.named_weapon_source)))
  const form = activeBattleForm(c, entries)
  if (form?.source === 'Animal Rage') return movementSpeeds(withoutBattleForm(c), entries, options)
  const potions = activePotionEffects(c)
  const flyingPotion = potions.find(potion => potion.family === 'Potion of Flying')
  const swimmingPotion = potions.find(potion => potion.family === 'Potion of Swimming')
  if (form) {
    const bonuses = speedBonuses(c, entries, { ...options, excludeLandOnly: true })
    const status = bonuses.find(bonus => bonus.source.endsWith('(status)'))?.feet ?? 0
    const formFlyStatus = 'flyStatus' in form && typeof form.flyStatus === 'number' ? form.flyStatus : 0
    const other = bonuses.reduce((total, bonus) => total + bonus.feet, 0) - status
    const formFly = 'flySpeed' in form && typeof form.flySpeed === 'number' ? form.flySpeed : 0
    const spellFly = Math.max(isSpellActive(c, entries, 'Fly') ? Math.max(20, speed(c, entries, options)) : 0,
      skyriderFlying ? Math.min(25, speed(c, entries, options)) : 0,
      flyingPotion ? Math.max(5, 40 + other + status) : 0)
    const useFormFly = formFly >= spellFly
    const flyFeet = useFormFly ? formFly + other + Math.max(status, formFlyStatus) : spellFly
    const flySource = [formFly ? form.source : '', isSpellActive(c, entries, 'Fly') ? 'Fly' : '',
      skyriderFlying ? 'Skyrider Sword' : '', flyingPotion?.label].filter(Boolean).join(', ')
    const swimFeet = Math.max(form.swimSpeed ? Math.max(5, form.swimSpeed + other + status) : 0,
      swimmingPotion ? speed(c, entries, options) : 0)
    return [{ name: 'Land', feet: speed(c, entries, options), source: form.source,
      status: speedBonuses(c, entries, options).find(bonus => bonus.source.endsWith('(status)'))?.feet ?? 0 },
      ...(swimFeet ? [{ name: 'Swim', feet: swimFeet,
        source: [form.swimSpeed ? form.source : '', swimmingPotion?.label].filter(Boolean).join(', '), status }] : []),
      ...(form.climbSpeed ? [{ name: 'Climb', feet: Math.max(5, form.climbSpeed + bonuses.reduce((total, bonus) => total + bonus.feet, 0)),
        source: form.source, status }] : []),
      ...(Math.max(formFly, spellFly) ? [{ name: 'Fly', feet: Math.max(5, flyFeet), source: flySource,
        status: Math.max(status, formFlyStatus) }] : []),
      ...('burrowSpeed' in form && typeof form.burrowSpeed === 'number' && form.burrowSpeed ? [{ name: 'Burrow', feet: Math.max(5, form.burrowSpeed + other + status),
        source: form.source, status }] : [])]
  }
  const trailblazing = hellknightBenefitActive(c, 'Trailblazing Stride') ? 10 : 0
  const land = speed(trailblazing ? { ...c, activeFeatEffects: c.activeFeatEffects?.filter(name => name !== 'Trailblazing Stride') } : c, entries, options)
  const dash = !!options.includeUncannyDash && activeFeatsNamed(c, 'Uncanny Dash').length > 0
    && activeFeatsNamed(c, 'Gg-os Frame').length > 0
  const armorPenalty = starfinderArmorPenalties(c, entries).speed
  const landStatus = speedBonuses(c, entries, options).find(bonus => bonus.source.endsWith('(status)'))?.feet ?? 0
  const stomachSpeed = ghoulStomach(c)?.speed ?? 0
  const stomachMovement = stomachSpeed
  const fieldSpeed = witchwarperParadox(c)?.name === 'Precog' && c.witchwarper?.movingInQuantumField ? 5 : 0
  const skeletonStatus = activeFeatsNamed(c, 'Reinforced Skeleton').length ? 5 : 0
  const operativeStatus = c.systems.includes('sf2e') && c.className === 'Operative' && c.level >= 11
    ? c.level >= 16 ? 10 : 5 : 0
  const tripleTime = isSpellActive(c, entries, 'Triple Time') ? 10 : 0
  const riverStatus = isSpellActive(c, entries, 'River Carving Mountains') ? 10 : 0
  const zephyrStatus = (c.weapons ?? []).some(weapon => weapon.warmingZephyrActive
    && weaponEntry(entries, weapon.name, weapon.id)?.data.named_weapon_source === "South Wind's Scorch Song") ? 10 : 0
  const fixedStatus = Math.max(dash ? 10 : 0, fieldSpeed, skeletonStatus, operativeStatus, tripleTime, riverStatus, zephyrStatus)
  const fixed = (name: string, feet: number, source: string) => ({
    name, feet: Math.max(5, feet + fixedStatus + armorPenalty + stomachMovement), status: fixedStatus,
    source: `${source}${fixedStatus && operativeStatus === fixedStatus ? `, On the Move (+${fixedStatus} status)`
      : fixedStatus && dash && fixedStatus === 10 ? ', Uncanny Dash (+10 status)'
      : fieldSpeed && fixedStatus === fieldSpeed ? ', Quantum Field (+5 status)'
      : skeletonStatus && fixedStatus === skeletonStatus ? ', Reinforced Skeleton (+5 status)'
      : tripleTime && fixedStatus === tripleTime ? ', Triple Time (+10 status)'
      : riverStatus && fixedStatus === riverStatus ? ', River Carving Mountains (+10 status)'
      : zephyrStatus && fixedStatus === zephyrStatus ? ', Warming Zephyr (+10 status)' : ''}${armorPenalty ? `, armor (${armorPenalty})` : ''}${stomachMovement ? `, Ghoul Stomach (${signed(stomachMovement)} item)` : ''}`,
  })
  const atLandSpeed = (name: string, source: string) => ({ name, feet: land, source, status: landStatus })
  const features = activeAnimalFeatures(c, entries)
  const divingArmor = wornArmor(c, entries)
  const divingEntry = divingArmor && armorEntry(c, entries, divingArmor.name, divingArmor.id)
  const deepDive = divingArmor && divingEntry?.data.named_armor_source === 'Deep Sea Plate'
    && additionalArmorActive(divingArmor, 'Deep Dive')
  const movement: { name: string; feet: number; source: string; status: number }[] = [
    ...(deepDive ? [{ ...atLandSpeed('Swim', `${divingArmor.name}: Deep Dive (depth at most 500 feet)`), feet: Math.floor(land / 2) }] : []),
    ...(divingEntry?.data.named_armor_source === 'Reef Heart'
      ? [{ ...atLandSpeed('Swim', divingEntry.name), feet: divingEntry.level >= 15 ? land : Math.floor(land / 2) }] : []),
    ...(divingEntry?.data.named_armor_source === 'Holy Chain' && additionalArmorActive(divingArmor, 'Celestial Flight')
      ? [fixed('Fly', 30, `${divingEntry.name}: Celestial Flight`)] : []),
    ...(swimmingPotion ? [atLandSpeed('Swim', swimmingPotion.label)] : []),
    ...(flyingPotion ? [fixed('Fly', 40, flyingPotion.label)] : []),
    ...(c.systems.includes('pf2e') && hasDivineIntercession(c, 'Desna', 'major-boon')
      ? [fixed('Fly', 40, 'Desna (Major Boon)')] : []),
    ...(features.includes('Fish Tail') ? [atLandSpeed('Swim', 'Animal Feature')] : []),
    ...(features.includes('Wings') ? [atLandSpeed('Fly', 'Animal Feature')] : []),
    ...(isSpellActive(c, entries, 'Stormwind Flight') ? [atLandSpeed('Fly', 'Stormwind Flight')] : []),
    ...(isSpellActive(c, entries, 'Fly') ? [{ ...atLandSpeed('Fly', 'Fly'), feet: Math.max(20, land) }] : []),
    ...(skyriderFlying ? [{ ...atLandSpeed('Fly', 'Skyrider Sword'), feet: Math.min(25, land) }] : []),
    ...(isSpellActive(c, entries, 'Qi Form') ? [atLandSpeed('Fly', 'Qi Form')] : []),
    ...(isSpellActive(c, entries, 'Wind Jump') ? [atLandSpeed('Fly', 'Wind Jump')] : []),
    ...(isSpellActive(c, entries, 'Skyfire Wings') ? [{ ...atLandSpeed('Fly', 'Skyfire Wings'), feet: Math.max(20, land) }] : []),
    ...(activeUntamedShiftEffects(c, entries).includes('Wings') ? [fixed('Fly', 30, 'Untamed Shift')] : [])]
  if (mutantestMutation(c, 'Flight')) movement.push(fixed('Fly', 20, 'Mutantest Goblin'))
  if (mutantestMutation(c, 'Gills')) movement.push(fixed('Swim', 25, 'Mutantest Goblin'))
  if (mutantestMutation(c, 'Suckers')) movement.push(fixed('Climb', 20, 'Mutantest Goblin'))
  if (c.systems.includes('sf2e') && c.ancestry === 'Ijtikri') {
    movement.push(fixed('Swim', 10, 'Ijtikri'))
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Swimming Specialist').some(feat => {
    const source = selectedFeatEntry(c, entries, feat.name, feat.sourceId)
    return source?.traits.some(trait => trait.toLowerCase() === 'ijtikri')
  })) movement.push(fixed('Swim', 25, 'Swimming Specialist'))
  if (c.systems.includes('pf2e') && ranksAt(c, entries).Athletics >= 4) {
    for (const [feat, mode] of [['Quick Climb', 'Climb'], ['Quick Swim', 'Swim']] as const) {
      if (activeFeatsNamed(c, feat).length) movement.push(atLandSpeed(mode, feat))
    }
  }
  if (activeFeatsNamed(c, 'Sky Master Mask').length) {
    const fly = atLandSpeed('Fly', 'Sky Master Mask')
    movement.push({ ...fly, feet: isFeatEffectActive(c, 'Sky Master Mask') ? fly.feet * 2 : fly.feet })
  }
  for (const item of (c.systems.includes('sf2e') ? c.augmentations ?? [] : []).filter(item => augmentationFamily(item.name) === 'hook claws')) {
    const grade = /\((Commercial|Tactical|Advanced|Superior)\)$/i.exec(item.name)?.[1]?.toLowerCase()
    movement.push(grade === 'advanced' || grade === 'superior' ? atLandSpeed('Climb', item.name)
      : grade === 'tactical' ? fixed('Climb', Math.max(20, land), item.name) : fixed('Climb', 15, item.name))
  }
  for (const item of c.systems.includes('sf2e') ? c.augmentations ?? [] : []) {
    const entry = entries.find(candidate => candidate.id === item.entryId)
    const fins = /^Fins(?: \((Commercial|Tactical|Advanced|Superior)\))?$/i.exec(item.name)
    if (entry && !entry.deleted && entry.kind === 'item' && entry.systems.includes('sf2e')
      && entry.name === item.name && fins) {
      const grade = fins[1]?.toLowerCase()
      const feet = grade === 'superior' ? 60 : grade === 'advanced' ? 40 : grade === 'tactical' ? 30 : 20
      const mobility = activeFeatsNamed(c, 'Augmented Mobility').length ? 5 : 0
      const swim = fixed('Swim', feet + mobility, `${item.name}: when deployed, unencumbered, and wearing no more than light armor${mobility ? ', Augmented Mobility (+5 feet)' : ''}`)
      movement.push(grade === 'superior' && getSettings().superiorFinsLandSpeed && land > swim.feet
        ? { ...swim, feet: land, status: landStatus } : swim)
      continue
    }
    if (!entry || /\bdeployed\b/i.test(entry.description) && !item.deployed) continue
    const armor = wornArmor(c, entries)
    const armorItem = armor && armorEntry(c, entries, armor.name, armor.id)
    if (/^Ultralight Wings\b/i.test(item.name) && armorItem
      && !['Light', 'Unarmored'].includes(armorCategory(armorItem) ?? '')) continue
    const mobility = activeFeatsNamed(c, 'Augmented Mobility').length ? 5 : 0
    for (const match of entry.description.matchAll(/\b(land|burrow|climb|fly|swim)\s+Speed of\s+(\d+)\s*(?:feet|foot|ft\.?)/gi)) {
      const name = `${match[1][0].toUpperCase()}${match[1].slice(1).toLowerCase()}`
      const feet = Number(match[2]) + mobility
      movement.push(fixed(name, feet, `${item.name}${mobility ? `, Augmented Mobility (+${mobility} feet)` : ''}`))
    }
  }
  for (const heritage of characterHeritages(c, entries)) {
    for (const [mode, name] of [['climb', 'Climb'], ['swim', 'Swim'], ['fly', 'Fly'], ['burrow', 'Burrow']] as const) {
      const value = heritage.data[`speed_${mode}`]
      if (value === 'land') movement.push(atLandSpeed(name, heritage.name))
      else if (num(value) > 0) movement.push(fixed(name, num(value), heritage.name))
    }
  }
  if (characterHeritages(c, entries).some(heritage => heritage.name === 'Wetlander Lizardfolk')) {
    movement.push(fixed('Swim', 15, 'Wetlander Lizardfolk'))
  }
  if (characterHeritages(c, entries).some(heritage => heritage.name === 'Aquatic Elf')) {
    movement.push(fixed('Swim', 30, 'Aquatic Elf'))
  }
  if (c.systems.includes('sf2e') && c.ancestry === 'Vesk' && c.heritage === 'Wavecrested Vesk') {
    movement.push(fixed('Swim', 20, 'Wavecrested Vesk'))
  }
  if (c.systems.includes('sf2e') && c.ancestry === 'Vesk' && c.heritage === 'Horizon Seeker Vesk') {
    movement.push(atLandSpeed('Climb', 'Horizon Seeker Vesk'))
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Basic Insectile Flight').length) {
    movement.push(fixed('Fly', c.heritage === 'Winged Shirren' ? 25 : 20, 'Basic Insectile Flight'))
  }
  if (magneticLevitatorsActive(c, entries)) movement.push(fixed('Fly', boostingTheBasics(c) ? 20 : 10, 'Magnetic Levitators'))
  const jetpackArmor = c.systems.includes('sf2e') ? wornArmor(c, entries) : undefined
  const jetpackArmorEntry = jetpackArmor && armorEntry(c, entries, jetpackArmor.name, jetpackArmor.id)
  const automaticJetpack = automaticSpecificArmorUpgrades(c, entries, jetpackArmorEntry)
    .find(entry => jetpackSpeed(entry) > 0)
  const automaticJetpackActive = jetpackArmor?.activeJetpack === AUTOMATIC_JETPACK_ID
  const savedJetpack = jetpackArmor?.activeJetpack ? entries.find(entry => entry.id === jetpackArmor.activeJetpack) : undefined
  const jetpackEntry = automaticJetpackActive || automaticJetpack && jetpackSpeed(savedJetpack) > 0
    ? automaticJetpack : savedJetpack
  const jetpackLimit = Math.max(0, armorUpgradeSlots(jetpackArmorEntry)
    - automaticArmorUpgradeSlotsUsed(jetpackArmorEntry, c, entries))
  const jetpackIndex = jetpackArmor?.upgrades?.findIndex(id => id === jetpackArmor.activeJetpack) ?? -1
  const jetpack = jetpackSpeed(jetpackEntry)
  if (jetpack && jetpackArmorEntry?.systems.includes('sf2e') && jetpackArmorEntry.data.upgrades_allowed !== false
    && (automaticJetpackActive || jetpackIndex >= 0 && jetpackIndex < jetpackLimit)) {
    movement.push(fixed('Fly', jetpack, jetpackEntry!.name))
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Defy Gravity').length
    && (c.solarianAttunement ?? 'Graviton') === 'Graviton') {
    movement.push(atLandSpeed('Fly', 'Defy Gravity'))
  }
  if (activeFeatsNamed(c, 'Soaring Armor').length && wornArmor(c, entries)?.id === INVENTOR_ARMOR_ID) {
    movement.push(atLandSpeed('Fly', 'Soaring Armor'))
  }
  if (c.systems.includes('pf2e') && activeFeatsNamed(c, 'Eternal Wings').length) {
    movement.push(atLandSpeed('Fly', 'Eternal Wings'))
  }
  if (!getSettings().championFormNoFlight) {
    for (const name of ['Celestial Form', 'Fiendish Form']) {
      if (activeFeatsNamed(c, name).length) movement.push(atLandSpeed('Fly', name))
    }
  }
  if (activeFeatsNamed(c, 'Natural Swimmer').length) movement.push(fixed('Swim', 15, 'Natural Swimmer'))
  if (c.systems.includes('pf2e')) {
    for (const feat of activeFeatsNamed(c, 'Arcane Locomotion')) {
      if (feat.choice === 'Climb' || feat.choice === 'Swim') movement.push(fixed(feat.choice, 20, feat.name))
    }
    for (const feat of activeFeatsNamed(c, 'Sublime Mobility')) {
      if (feat.choice === 'Climb' || feat.choice === 'Swim') movement.push(fixed(feat.choice, 10, feat.name))
    }
  }
  if (activeFeatsNamed(c, "Gecko's Grip").length
    && characterHeritages(c, entries).some(heritage => heritage.name === 'Cliffscale Lizardfolk')) {
    movement.push(fixed('Climb', 15, "Gecko's Grip"))
  }
  if (activeFeatsNamed(c, 'Climbing Specialist').length) {
    const source = selectedFeatEntry(c, entries, 'Climbing Specialist')
    const feet = Number(/Option\(s\)\*{0,2}:\s*(\d+)\s*(?:feet|ft)/i.exec(source?.description ?? '')?.[1])
    if (feet > 0) movement.push(fixed('Climb', feet, 'Climbing Specialist'))
  }
  if (activeFeatsNamed(c, 'Burrowing Specialist').length) {
    const source = selectedFeatEntry(c, entries, 'Burrowing Specialist')
    const feet = Number(/Option\(s\):\s*(\d+)\s*(?:feet|ft)/i.exec(source?.description ?? '')?.[1])
    if (feet > 0) movement.push(fixed('Burrow', feet, 'Burrowing Specialist'))
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Rapid Excavations').length) {
    const qualifying = (entry?: ContentEntry) => !!entry && (/\b(?:pick|drill|laser)\b/i.test(entry.name)
      || entry.traits.some(trait => /^razing$/i.test(trait)))
    const consumes = (entry: ContentEntry) => !!entry.data.weapon_ammunition
      || entry.traits.some(trait => /^powered$/i.test(trait))
      || /\b(?:ammunition|charges?)\b/i.test(String(entry.data.usage ?? ''))
    const tools = [
      ...ownedWeapons(c, entries).filter(weapon => weaponEquipped(c, entries, weapon))
        .map(weapon => weaponEntry(entries, weapon.name, weapon.id)).filter(qualifying),
      ...c.equipment.filter(item => item.equipped && item.qty > (item.cheekQty ?? 0))
        .map(item => byName(entries, 'item', item.name)).filter(qualifying),
    ].filter((entry): entry is ContentEntry => !!entry)
    if (tools.length) movement.push(fixed('Burrow', tools.some(consumes) ? 20 : 15, 'Rapid Excavations'))
  }
  if (activeFeatsNamed(c, 'Tree Climber').length && ancestryFeatTraits(c).includes('elf')) {
    movement.push(getSettings().treeClimberLandSpeed ? atLandSpeed('Climb', 'Tree Climber') : fixed('Climb', 10, 'Tree Climber'))
  }
  const pahtraClimb = c.systems.includes('sf2e') && ancestryFeatTraits(c).includes('pahtra')
    && activeFeatsNamed(c, 'Climbing Claws').length > 0
  if (pahtraClimb) movement.push(atLandSpeed('Climb', 'Climbing Claws'))
  for (const [feat, speeds] of Object.entries(ANCESTRY_MOVEMENT_FEATS)) {
    if (!activeFeatsNamed(c, feat).length || feat === 'Climbing Claws' && pahtraClimb) continue
    for (const [name, feet] of Object.entries(speeds)) {
      const swiftSwimmerSpeed = feat === 'Swift Swimmer' && characterHeritages(c, entries)
        .some(heritage => heritage.name === 'Wetlander Lizardfolk') ? 25 : feet
      movement.push(fixed(name, swiftSwimmerSpeed, feat))
    }
  }
  if (c.raging && isFeatEffectActive(c, "Dragon's Rage Wings")) movement.push(atLandSpeed('Fly', "Dragon's Rage Wings"))
  if (isFeatEffectActive(c, "Implement's Flight") && activeFeatsNamed(c, "Implement's Flight").length) {
    movement.push(atLandSpeed('Fly', "Implement's Flight"))
  }
  if (activeFeatsNamed(c, 'Flamboyant Athlete').length) {
    for (const name of ['Climb', 'Swim']) movement.push({ name, feet: Math.floor(land / 2 / 5) * 5, source: 'Flamboyant Athlete', status: 0 })
  }
  if (ragingAthleteBenefits(c, entries)) {
    for (const name of ['Climb', 'Swim']) movement.push(atLandSpeed(name, 'Raging Athlete'))
  }
  if (canopyCrawlerAffects(c, entries)) {
    const fastest = [atLandSpeed('Land', ''), ...movement].reduce((best, candidate) => candidate.feet > best.feet
      || candidate.feet === best.feet && candidate.status < best.status ? candidate : best)
    movement.push({ ...fastest, name: 'Climb', source: 'Canopy Crawler' })
  }
  const merged = new Map<string, typeof movement[number]>()
  for (const candidate of movement) {
    const previous = merged.get(candidate.name)
    if (!previous || candidate.feet > previous.feet) merged.set(candidate.name, { ...candidate })
    else if (candidate.feet === previous.feet) {
      previous.source += `, ${candidate.source}`
      previous.status = Math.min(previous.status, candidate.status)
    }
  }
  const terrain = favoredTerrainBenefits(c, entries)
  if (terrain?.enhanced) {
    const name = terrain.terrain === 'Aquatic' ? 'Swim'
      : ['Forest', 'Mountain', 'Underground'].includes(terrain.terrain) ? 'Climb' : terrain.terrain === 'Sky' ? 'Fly' : undefined
    if (name) {
      const previous = merged.get(name)
      const source = `Favored Terrain (${terrain.terrain})`
      if (previous) {
        const extra = Math.max(0, 10 - previous.status)
        if (extra) merged.set(name, { name, feet: previous.feet + extra, status: 10, source: `${previous.source}, ${source} (+10 status)` })
      } else if (name !== 'Fly') merged.set(name, { ...atLandSpeed(name, source) })
    }
    if (canopyCrawlerAffects(c, entries)) {
      const climb = merged.get('Climb')
      const fastest = [atLandSpeed('Land', ''), ...merged.values()].reduce((best, candidate) => candidate.feet > best.feet ? candidate : best)
      if (climb && climb.feet < fastest.feet) merged.set('Climb', { ...fastest, name: 'Climb', source: 'Canopy Crawler' })
    }
  }
  if (options.includeUpliftingWinds && activeFeatsNamed(c, 'Uplifting Winds').length) {
    const fly = merged.get('Fly')
    if (fly) {
      const extra = Math.max(0, 10 - fly.status)
      if (extra) merged.set('Fly', { ...fly, feet: fly.feet + extra, status: 10,
        source: `${fly.source}, Uplifting Winds (+10 status)` })
    }
  }
  if (c.systems.includes('sf2e')) {
    for (const item of mobilityEnhancers(c)) {
      const name = item.speed && merged.has(item.speed) ? item.speed : MOBILITY_ENHANCER_SPEEDS.find(mode => merged.has(mode))
      const previous = name && merged.get(name)
      if (name && previous) merged.set(name, { ...previous, feet: previous.feet + Math.max(0, item.bonus - Math.max(0, stomachMovement)),
        source: `${previous.source}, ${item.name} (+${item.bonus} item)` })
    }
  }
  if (c.systems.includes('pf2e') && activeFeatsNamed(c, 'Cave Skitter').length
    && activeFeatsNamed(c, 'Cave Climber').length) {
    const fastest = [atLandSpeed('Land', ''), ...merged.values()].reduce((best, candidate) =>
      candidate.feet > best.feet || candidate.feet === best.feet && candidate.status < best.status ? candidate : best)
    const climb = merged.get('Climb')
    merged.set('Climb', climb?.feet === fastest.feet
      ? { ...climb, source: `${climb.source}, Cave Skitter` }
      : { ...fastest, name: 'Climb', source: 'Cave Skitter' })
  }
  return [{ name: 'Land', feet: land, source: undefined, ...(options.includeStatus ? { status: landStatus } : {}) }, ...[...merged.values()]
    .sort((a, b) => a.name.localeCompare(b.name)).map(({ name, feet, source, status }) =>
      ({ name, feet, source, ...(options.includeStatus ? { status } : {}) }))]
    .map(movement => trailblazing ? { ...movement, feet: movement.feet + trailblazing,
      source: [movement.source, 'Trailblazing Stride (+10 circumstance)'].filter(Boolean).join(', ') } : movement)
}

function parryBonusFromText(text: string) {
  if (!/\bparry\b/i.test(text)) return 0
  let bonus = 0
  for (const pattern of [
    /\+(\d+)\s*circumstance bonus to AC/gi,
    /circumstance bonus to AC[^.]{0,120}parry[^.]{0,120}\+(\d+)/gi,
    /parry[^.]{0,120}increases?[^.]{0,80}\+(\d+)/gi,
  ]) {
    for (const match of text.matchAll(pattern)) bonus = Math.max(bonus, Number(match[1]))
  }
  return bonus
}

function hasParryTrait(entry?: ContentEntry) {
  return !!entry && [...entry.traits, ...tokens(entry.data.trait)].some(trait => trait.toLowerCase() === 'parry')
}

function operativeGun(entry?: ContentEntry) {
  return !!entry && isRanged(entry) && (entry.traits.some(trait => /^(analog|tech)$/i.test(trait))
    || /^(firearm|gun)s?$/i.test(String(entry.data.weapon_group ?? '').trim()))
}

function defensiveGunnerParry(c: Character, entry?: ContentEntry) {
  return c.systems.includes('sf2e') && activeFeatsNamed(c, 'Defensive Gunner').length > 0 && operativeGun(entry)
}

function defensiveArmamentsParry(c: Character, weapon: OwnedWeapon, entry = weaponEntry([], weapon.name)) {
  const group = String(entry?.data.weapon_group ?? '').toLowerCase()
  return activeFeatsNamed(c, 'Defensive Armaments').length > 0 && weaponHands(entry ? [entry] : [], weapon, c) === 2
    && (group === 'crossbow' || group === 'firearm')
}

function weaponHasParry(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  const enhanced = effectiveWeapon(c, entries, weapon)
  const entry = weaponEntry(entries, enhanced.name, enhanced.id)
  return hasParryTrait(entry) || isFistWeapon(entry, weapon) && inheritedGauntletTraits(c, entries).some(trait => /^parry$/i.test(trait))
    || creativeCombatWeaponTraits(c, entries, enhanced).includes('Parry')
    || enhanced.id === 'sf2e:solarian:solar-weapon' && solarWeaponTraits(c).includes('Parry')
    || enhanced.id === 'sf2e:solarian:twin-weapon' && solarWeaponTraits(c, true).includes('Parry')
    || isTailblade(entry) && tailbladeInheritance(c, entries, weapon).traits.some(trait => /^parry$/i.test(trait))
    || isHandCoverWeapon(entry) && inheritedHandWeaponTraits(c, entries, weapon).some(trait => /^parry$/i.test(trait))
    || warriorLegendParry(c, entries, entry) || defensiveGunnerParry(c, entry) || (activeFeatsNamed(c, 'Raise Haft').length > 0
    && weaponHands(entries, enhanced, c) === 2) || defensiveArmamentsParry(c, enhanced, entry)
    || enhanced.runes.some(rune => runeName(rune) === 'Parrying'
      && weaponRuneApplies(entries, enhanced, rune)) && weaponAttack(c, entries, weapon).rank > 0
    || installedWeaponUpgrades(c, entries, weapon).some(upgrade => /^Protection Grid(?:\s*\(|$)/i.test(upgrade.name))
}

export function availableStances(c: Character, entries: ContentEntry[]) {
  const stances = new Map<string, ContentEntry>()
  if (hasTenaciousStance(c)) {
    stances.set('Tenacious Stance', {
      id: 'granted:tenacious-stance', name: 'Tenacious Stance', level: 2, kind: 'feat',
      systems: ['pf2e'], source: 'official', traits: ['Stance'], effects: [], updatedAt: 0,
      data: { actions: 'Single Action' },
      description: 'Requires armor. Gain temporary HP equal to half your level (minimum 1) and a +2 circumstance bonus to DCs against Shove and Trip. Strength no longer reduces armor check or Speed penalties. On leaving, lose the temporary HP and become immune to gaining them from this stance for 1 minute.',
    })
  }
  for (const feat of [...c.feats.filter(feat => featTakenLevel(feat) <= c.level), ...automaticFeatGrants(c, entries)]) {
    const entry = selectedFeatEntry(c, entries, feat.name, 'sourceId' in feat ? feat.sourceId : undefined)
    if (entry?.id === 'homebrew:stabbing-shot-stance' && !getSettings().stabbingShotStance) continue
    if (entry && entry.level <= c.level && isStanceFeat(entry)) {
      const title = featDisplayName(entry)
      if (!stances.has(title) || entry.name === c.activeStance) stances.set(title, entry)
    }
  }
  return [...stances.values()].sort((a, b) =>
    adoptedAncestryText(c, featDisplayName(a)).localeCompare(adoptedAncestryText(c, featDisplayName(b))))
}

export const activeStance = (c: Character, entries: ContentEntry[]) =>
  c.activeStance ? availableStances(c, entries).find(entry => entry.name === c.activeStance) : undefined

function hasTenaciousStance(c: Character) {
  return c.systems.includes('pf2e') && (activeFeatsNamed(c, 'Stalwart Defender Dedication').length > 0
    || activeHomebrewDedications(c).some(rule => rule.name === 'Stalwart Defender Dedication'))
}

export function tenaciousStanceActive(c: Character, entries: ContentEntry[]) {
  return c.activeStance === 'Tenacious Stance' && hasTenaciousStance(c) && tenaciousStanceHasArmor(c, entries)
}

export function tenaciousStanceHasArmor(c: Character, entries: ContentEntry[]) {
  const worn = wornArmor(c, entries)
  const armor = worn && armorEntry(c, entries, worn.name, worn.id)
  return !!armor && armorCategory(armor) !== 'Unarmored'
}

export const ELEMENTAL_MEDICINES = ['Earth', 'Fire', 'Metal', 'Water', 'Wood'] as const
export function intensifiedElementDamage(c: Character, entries: ContentEntry[]) {
  const medicine = c.intensifiedElement
  if (activeStance(c, entries)?.name !== 'Intensified Element Stance' || !medicine?.used
    || !ELEMENTAL_MEDICINES.includes(medicine.element)) return undefined
  const effects = {
    Earth: ['acid', 'water creatures'],
    Fire: ['fire', 'metal creatures and primarily metallic constructs'],
    Metal: ['electricity', 'wood or plant creatures and constructs primarily made of wood or plant matter'],
    Water: ['sonic', 'fire creatures'],
    Wood: ['cold', 'earth creatures and constructs primarily made of rock or earth'],
  } as const
  const [type, targets] = effects[medicine.element]
  return { dice: medicine.legendary ? 2 : 1, type, targets }
}

function twinParryValue(c: Character, entries: ContentEntry[], weapons?: OwnedWeapon[]) {
  if (!activeFeatsNamed(c, 'Twin Parry').length && !activeFeatsNamed(c, 'Twin Parry (Avenger)').length) return 0
  const meleeWeapons = (weapons ?? ownedWeapons(c, entries)).filter(weapon => {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    const melee = /melee/i.test(String(entry?.data.weapon_type ?? '')) || !isRanged(entry)
    return weaponEquipped(c, entries, weapon) && !!entry && weaponCategory(entry) !== 'Unarmed' && melee
  })
  const oneHanded = meleeWeapons.filter(weapon => weaponHands(entries, weapon, c) === 1)
  const freeHandWeapons = meleeWeapons.filter(weapon => {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    return [...(entry?.traits ?? []), ...tokens(entry?.data.trait)].some(trait => /^free[- ]hand$/i.test(trait))
  })
  const freeHands = Math.max(0, totalHandCapacity(c) - equippedHands(c, entries))
  // The house rule lets a worn free-hand weapon pair with an unarmed attack even with occupied hands.
  const unarmed = getSettings().unarmedCountsAsWeapons
  const freeHandCount = unarmed
    ? Math.max(freeHands, freeHandWeapons.length > 0 ? 2 : 0)
    : Math.min(freeHands, freeHandWeapons.length)
  if (oneHanded.length + freeHandCount < 2) return 0
  return oneHanded.some(weapon => weaponHasParry(c, entries, weapon))
    || (unarmed || freeHands > 0) && freeHandWeapons.some(weapon => weaponHasParry(c, entries, weapon)) ? 2 : 1
}

export function hasParryWeapon(c: Character, entries: ContentEntry[]) {
  const weapons = ownedWeapons(c, entries)
  return weapons.some(weapon => weaponEquipped(c, entries, weapon) && weaponHasParry(c, entries, weapon))
    || twinParryValue(c, entries, weapons) > 0
}

function parryFeatEntries(c: Character, entries: ContentEntry[]) {
  return c.feats.filter(feat => featTakenLevel(feat) <= c.level).map(feat => selectedFeatEntry(c, entries, feat.name, feat.sourceId)).filter((entry): entry is ContentEntry => !!entry)
}

export function parryValue(c: Character, entries: ContentEntry[]) {
  const weapons = ownedWeapons(c, entries)
  const twinParry = twinParryValue(c, entries, weapons)
  const hasWeapon = weapons.some(weapon => weaponEquipped(c, entries, weapon) && weaponHasParry(c, entries, weapon))
    || twinParry > 0
  if (!hasWeapon) return 0
  const featEntries = parryFeatEntries(c, entries).filter(entry =>
    !['Twin Parry', 'Twin Parry (Avenger)', 'Defensive Gunner'].includes(entry.name))
  const featBonus = featEntries.filter(entry => entry.name !== 'Whirlwind Stance')
    .reduce((best, entry) => Math.max(best, parryBonusFromText(entry.description)), 0)
  const raisedHaftBonus = activeFeatsNamed(c, 'Raise Haft').length > 0
    && weapons.some(weapon => weaponEquipped(c, entries, weapon)
      && weaponHands(entries, weapon, c) === 2 && hasParryTrait(weaponEntry(entries, weapon.name, weapon.id))) ? 2 : 0
  const tacticalGrid = weapons.some(weapon => weaponEquipped(c, entries, weapon)
    && [...installedWeaponUpgrades(c, entries, weapon),
      ...(isFistWeapon(weaponEntry(entries, weapon.name, weapon.id), weapon)
        ? installedWeaponUpgrades(c, entries, { id: FIST.id, name: FIST.name, potency: 0, striking: 0, runes: [] }) : []),
    ].some(upgrade => /^Protection Grid \(Tactical\)$/i.test(upgrade.name)))
  const defensiveGunnerBonus = weapons.some(weapon => {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    if (!weaponEquipped(c, entries, weapon) || !defensiveGunnerParry(c, entry)) return false
    const enhanced = effectiveWeapon(c, entries, weapon)
    return hasParryTrait(entry) || enhanced.runes.some(rune => runeName(rune) === 'Parrying' && weaponRuneApplies(entries, enhanced, rune))
      || installedWeaponUpgrades(c, entries, weapon).some(upgrade => /^Protection Grid(?:\s*\(|$)/i.test(upgrade.name))
  }) ? 2 : 0
  const legendBonus = weapons.some(weapon => {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    return weaponEquipped(c, entries, weapon) && warriorLegendParry(c, entries, entry)
      && (hasParryTrait(entry) || effectiveWeapon(c, entries, weapon).runes.some(rune =>
        runeName(rune) === 'Parrying' && weaponRuneApplies(entries, weapon, rune)))
  }) ? 2 : 0
  return Math.max(1, featBonus, raisedHaftBonus, twinParry, tacticalGrid ? 2 : 0, defensiveGunnerBonus, legendBonus)
}

export const twinnedDefenseActive = (c: Character, entries: ContentEntry[]) =>
  featDisplayName(activeStance(c, entries)) === 'Twinned Defense Stance' && twinParryValue(c, entries) > 0

export const whirlwindStanceActive = (c: Character, entries: ContentEntry[]) =>
  featDisplayName(activeStance(c, entries)) === 'Whirlwind Stance'
  && ownedWeapons(c, entries).some(weapon => {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    const isStaff = /\bstaff\b/i.test(entry?.name ?? weapon.name)
    const isSpear = String(entry?.data.weapon_group ?? '').toLowerCase() === 'spear'
    return weaponEquipped(c, entries, weapon) && (isStaff || getSettings().staffAcrobatSpear && isSpear)
      && weaponHasParry(c, entries, weapon)
  })

export const parryBonus = (c: Character, entries: ContentEntry[]) =>
  Math.max(c.parrying ? parryValue(c, entries) : 0, twinnedDefenseActive(c, entries) ? twinParryValue(c, entries) : 0,
    whirlwindStanceActive(c, entries) ? 2 : 0)

const TRADITION_SKILLS = [['Arcane', 'Arcana'], ['Divine', 'Religion'], ['Occult', 'Occultism'], ['Primal', 'Nature']] as const
const HOLD_MARK_SKILLS: Record<string, string> = {
  'Burning Sun': 'Diplomacy', "Death's Head": 'Survival', 'Defiled Corpse': 'Religion', 'Empty Hand': 'Intimidation',
}

export function featSkillChoiceLabel(name: string, choice: string) {
  const skill = name === 'Hold Mark' ? HOLD_MARK_SKILLS[choice]
    : name === 'Orc Warmask' ? Object.entries(WARMASK_SOURCES).find(([key]) => key === choice)?.[1].skill : undefined
  return skill ? `${choice}, ${skill}` : choice
}

function researchedTraditionOptions(ranks: Record<string, number>, traditions: string[]) {
  const capacity = 1 + TRADITION_SKILLS.filter(([tradition, skill]) =>
    traditions.includes(tradition) && (ranks[skill] ?? 0) >= 2).length
  return traditions.length < capacity ? TRADITION_SKILLS.filter(([tradition, skill]) =>
    !traditions.includes(tradition) && (ranks[skill] ?? 0) >= (traditions.length ? 1 : 2))
    .map(([tradition]) => tradition) : []
}

function researchedSpellResistanceVariants(c: Character, entries: ContentEntry[]) {
  const ranks = ranksAt(c, entries)
  const variants = new Set<string>()
  let maxTraditions = 0
  const visit = (traditions: string[]) => {
    for (const tradition of researchedTraditionOptions(ranks, traditions)) {
      const next = [...traditions, tradition]
      const key = [...next].sort().join(', ')
      if (next.length > maxTraditions) {
        maxTraditions = next.length
        variants.clear()
      }
      if (next.length === maxTraditions) variants.add(key)
      visit(next)
    }
  }
  visit([])
  return [...variants].sort((a, b) => a.localeCompare(b))
}

export function researchedSpellResistanceChoices(c: Character, entries: ContentEntry[], feat: Character['feats'][number]) {
  const ranks = ranksAt(c, entries)
  const saved = feat.choice?.split(',').map(value => value.trim()).filter(Boolean) ?? []
  const canSelectAll = (selected: string[]): boolean =>
    selected.length === saved.length || researchedTraditionOptions(ranks, selected)
      .some(option => saved.includes(option) && !selected.includes(option) && canSelectAll([...selected, option]))
  if (new Set(saved).size === saved.length && canSelectAll([])) {
    return { rows: [], traditions: saved }
  }
  const traditions: string[] = []
  const rows: { value: string; options: string[] }[] = []
  for (let index = 0; index < 4; index++) {
    const value = saved[index] ?? ''
    const options: string[] = traditions.length === index
      ? researchedTraditionOptions(ranks, traditions)
      : []
    if (!value && index > 0 && !options.length) break
    rows.push({ value, options })
    if (!value) break
    if (options.includes(value)) {
      traditions.push(value)
    }
  }
  return { rows, traditions }
}

export function researchedSpellResistance(c: Character, entries: ContentEntry[]) {
  const feat = activeFeatsNamed(c, 'Researched Spell Resistance')[0]
  if (!feat) return undefined
  const { traditions } = researchedSpellResistanceChoices(c, entries, feat)
  return traditions.length ? { traditions, bonus: 1 } : undefined
}

export function perceptionCircumstance(c: Character) {
  if (activeFeatsNamed(c, 'Superior Sight').length) return { value: 2, source: 'Superior Sight' }
}

export const perceptionCircumstanceBonus = (c: Character) => perceptionCircumstance(c)?.value ?? 0

export const initiativeBonus = (c: Character, entries: ContentEntry[]) => {
  const armor = wornArmor(c, entries)
  const armorSource = armor && armorEntry(c, entries, armor.name, armor.id)
  const ponderousPenalty = armorSource?.traits.some(trait => trait.toLowerCase() === 'ponderous')
    ? armorStrengthMet(c, armorSource) ? -1 : Math.min(-1, num(armorSource.data.check_penalty)) : 0
  const incredibleInitiative = activeFeatsNamed(c, 'Incredible Initiative').length > 0
    || automaticFeatGrants(c, entries).some(grant => grant.name === 'Incredible Initiative')
  return defenseSummary(c, entries).perception - perceptionCircumstanceBonus(c)
    + Math.max(activeFeatsNamed(c, 'Superior Sight').length || incredibleInitiative ? 2 : 0,
      c.systems.includes('sf2e') && c.className === 'Operative' && c.level >= 7
        ? incredibleInitiative ? 3 : 2 : 0,
      armor?.material === 'Orichalcum' ? 1 : 0)
    + ponderousPenalty
}

export const RANKS = ['Untrained', 'Trained', 'Expert', 'Master', 'Legendary']

export interface StatDef { name: string; ability: Ability; kind: 'skill' | 'save' | 'perception' }

export function statDefs(c: Character): StatDef[] {
  const nimble = c.level >= 4 && activeFeatsNamed(c, 'Nimble Athlete').length > 0
  const bloodragerTradition = activeFeatsNamed(c, 'Bloodrager Dedication')[0]?.choice
  const insights = selectedClassArchetype(c)?.name === 'Bloodrager'
    ? new Set(BLOODRAGER_INSIGHTS.filter(({ tradition }) => bloodragerTradition === tradition
      && activeFeatsNamed(c, `Charismatic Bloodrager (${tradition})`).length)
      .map(({ skill }) => skill)) : new Set<string>()
  const skills: [string, Ability][] = [
    ['Acrobatics', 'dex'], ['Arcana', 'int'], ['Athletics', nimble && c.abilities.dex > c.abilities.str ? 'dex' : 'str'], ['Crafting', 'int'], ['Deception', 'cha'],
    ['Diplomacy', 'cha'], ['Intimidation', 'cha'], ['Medicine', 'wis'], ['Nature', 'wis'], ['Occultism', 'int'],
    ['Performance', 'cha'], ['Religion', 'wis'], ['Society', 'int'], ['Stealth', 'dex'], ['Survival', 'wis'],
    ['Thievery', 'dex'],
  ]
  for (const skill of skills) if (insights.has(skill[0])) skill[1] = 'cha'
  if (c.systems.includes('sf2e')) skills.push(['Computers', 'int'], ['Piloting', 'dex'])
  skills.sort((a, b) => a[0].localeCompare(b[0]))
  return [
    { name: 'Perception', ability: 'wis', kind: 'perception' },
    { name: 'Fortitude', ability: 'con', kind: 'save' },
    { name: 'Reflex', ability: 'dex', kind: 'save' },
    { name: 'Will', ability: 'wis', kind: 'save' },
    ...skills.map(([name, ability]): StatDef => ({ name, ability, kind: 'skill' })),
  ]
}

const rankFromText = (v: unknown) => {
  const i = RANKS.findIndex((r) => typeof v === 'string' && v.toLowerCase().includes(r.toLowerCase()))
  return i < 0 ? 0 : i
}

// Class text looks like "Trained in Intimidation" / "Trained in a number of additional skills equal to 3 plus your Intelligence modifier"
export function classSkills(klass?: ContentEntry) {
  const lines = tokensLoose(klass?.data.skill_proficiency)
  const fixed = lines.flatMap((l) => {
    const m = /^trained in (?!a number|(?:one|two|three) (?:or more|of|skills? determined|skills? based)|your choice)(.+)$/i.exec(l)
    return m ? m[1].replace(/\s+and\s+either\s+.+$/i, '').split(/,| and /).map((s) => s.trim()).filter(Boolean) : []
  })
  const eitherChoices = lines.flatMap(l => {
    const m = /\band\s+either\s+(.+)$/i.exec(l)
    return m ? [m[1].split(/,| or /).map(x => x.trim()).filter(Boolean)] : []
  })[0]
  const choices = eitherChoices ?? lines.flatMap((l) => {
    const m = /^trained in (?:your choice of\s+|one of\s+(?:the following skills of your choice:\s*)?)(.+)$/i.exec(l)
    return m ? [m[1].split(/,| or /).map((x) => x.trim()).filter(Boolean)] : []
  })[0] ?? []
  const extra = lines.map((l) => /additional skills? equal to (\d+)/i.exec(l)).find(Boolean)
  if (klass?.name === 'Fighter' && getSettings().fighterPhysicalSkills) {
    return { fixed: [...new Set([...fixed, 'Acrobatics', 'Athletics'])], choices: [], additional: extra ? +extra[1] : 0 }
  }
  return { fixed, choices, additional: extra ? +extra[1] : 0 }
}

export function characterClassSkills(c: Character, entries: ContentEntry[]) {
  if (barbarianInstinct(c, entries) === 'bloodrager')
    return { fixed: ['Athletics', 'Medicine'], choices: [], additional: 2 }
  const skills = classSkills(byName(entries, 'class', c.className))
  if (isWarriorOfLegend(c)) return { ...skills, fixed: [...new Set([...skills.fixed, 'Acrobatics', 'Athletics'])], choices: [] }
  if (isVindicator(c, entries)) return { ...skills, fixed: skills.fixed.map(skill => skill === 'Nature' ? 'Religion' : skill) }
  return skills
}

// Some Starfinder class records concatenate proficiency sentences without commas.
const tokensLoose = (v: unknown) => (typeof v === 'string' ? v.split(/(?:,\s*|\s+)(?=Trained in\b)/i).map((t) => t.trim()) : [])

// The skill each druidic order grants
export const DRUID_ORDERS: Record<string, string> = {
  Animal: 'Athletics', Flame: 'Acrobatics', Leaf: 'Diplomacy', Stone: 'Crafting', Storm: 'Acrobatics', Wave: 'Medicine', Wild: 'Intimidation',
}

function normalizeDruidOrder(order?: string) {
  return order === 'Untamed' ? 'Wild' : order
}

const INVESTIGATOR_SKILLS: Record<string, string> = {
  'Alchemical Sciences': 'Crafting', 'Forensic Medicine': 'Medicine', Interrogation: 'Diplomacy',
}
const INVESTIGATOR_METHOD_FEATS: Record<string, string[]> = {
  'Alchemical Sciences': ['Alchemical Crafting'],
  Empiricism: ["That's Odd"],
  Esoterica: ['Quick Identification'],
  'Forensic Medicine': ['Forensic Acumen', 'Battle Medicine'],
  Interrogation: ['No Cause for Alarm'],
}
const INVESTIGATOR_METHODS_WITH_SKILL_FEATS = new Set(['Alchemical Sciences', 'Esoterica', 'Forensic Medicine', 'Interrogation'])
const SWASHBUCKLER_SKILLS: Record<string, string> = {
  Battledancer: 'Performance', Braggart: 'Intimidation', Fencer: 'Deception',
  Gymnast: 'Athletics', Rascal: 'Thievery', Wit: 'Diplomacy',
}
const DRACONIC_SKILLS: Record<string, string> = {
  Arcane: 'Arcana', Divine: 'Religion', Occult: 'Occultism', Primal: 'Nature',
}

export function subclassSkillChoice(c: Character, entries: ContentEntry[]) {
  const subclass = selectedSubclass(c, entries)
  const key = `${c.className}:${subclass}`
  if (c.className === 'Gunslinger' && subclass === 'Way of the Pistolero') {
    return { key, label: 'Way skill', options: ['Deception', 'Intimidation'] }
  }
  if (c.className === 'Investigator' && subclass === 'Empiricism') {
    return { key, label: 'Methodology skill', options: [...statDefs(c).filter(stat => stat.kind === 'skill' && stat.ability === 'int').map(stat => stat.name), 'Lore'].sort() }
  }
  if (c.className === 'Investigator' && subclass === 'Esoterica') {
    return { key, label: 'Methodology skill', options: ['Occultism', 'Religion'] }
  }
  if (c.className === 'Sorcerer' && subclass === 'Draconic') {
    return { key, label: 'Draconic exemplar', options: Object.keys(DRACONIC_SKILLS).sort() }
  }
  if (c.className === 'Oracle' && subclass === 'Lore') {
    return { key, label: 'Mystery Lore', options: [] }
  }
}

function investigatorMethodologySkills(c: Character, methodology: string): string[] {
  const selected = c.subclassSkillChoices?.[`Investigator:${methodology}`]
  const fixed = INVESTIGATOR_SKILLS[methodology]
  if (fixed) return [fixed]
  if (methodology === 'Esoterica' && selected && ['Occultism', 'Religion'].includes(selected)) return [selected]
  if (methodology === 'Empiricism' && selected) {
    if (selected === 'Lore') {
      const lore = c.subclassSkillChoices?.[`Investigator:${methodology}:lore`]?.trim()
      return lore && / lore$/i.test(lore) ? [lore] : []
    }
    if (statDefs(c).some(stat => stat.kind === 'skill' && stat.ability === 'int' && stat.name === selected)) return [selected]
  }
  return []
}

export function alchemistFields(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e') || c.className !== 'Alchemist' || c.level < 1) return []
  return [...new Set([selectedSubclass(c, entries), ...activeFeatsNamed(c, 'Versatile Researcher').map(feat => feat.choice)]
    .filter((field): field is string => !!field && ['Bomber', 'Chirurgeon', 'Mutagenist', 'Toxicologist'].includes(field)))]
}

export function investigatorMethodologies(c: Character, entries: ContentEntry[]) {
  if (c.systems.includes('pf2e') === false || c.className !== 'Investigator' || c.level < 1) return []
  return [...new Set([
    selectedSubclass(c, entries),
    ...activeFeatsNamed(c, 'Versatile Investigator').map(feat => feat.choice),
  ].filter((method): method is string => !!method))]
}

function envoyLeadershipStyles(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('sf2e') || c.className !== 'Envoy' || c.level < 1) return []
  const options = subclassOptions({ ...c, className: 'Envoy' }, entries)
  const styles = new Map<string, number>()
  const primary = selectedSubclass(c, entries)
  if (primary) styles.set(primary, 1)
  for (const feat of activeFeatsNamed(c, 'Versatile Envoy')) {
    if (feat.choice && options.some(entry => entry.name === feat.choice))
      styles.set(feat.choice, featTakenLevel(feat))
  }
  return [...styles].flatMap(([name, level]) => {
    const entry = options.find(option => option.name === name)
    return entry ? [{ entry, level }] : []
  })
}

export function subclassSkillGrants(c: Character, entries: ContentEntry[]): string[] {
  if (c.level < 1 || !c.className) return []
  const erudite = eruditeWarrior(c)
  if (erudite) return [erudite.skill, ...(erudite.lore ? [erudite.lore] : [])]
  const subclass = selectedSubclass(c, entries)
  if (c.className === 'Gunslinger') {
    const ways = [...new Set([subclass, ...activeFeatsNamed(c, 'Versatile Gunslinger').map(feat => feat.choice)]
      .filter((way): way is string => !!way))]
    return [...new Set(ways.flatMap(way => {
      const option = subclassOptions(c, entries).find(entry => entry.name === way)
      if (!option) return []
      const skills = tokens(option.data.skill)
      if (way === 'Way of the Pistolero') {
        const selected = c.subclassSkillChoices?.[`Gunslinger:${way}`]
        return selected && skills.includes(selected) ? [selected] : []
      }
      return skills
    }))]
  }
  if (c.className === 'Envoy') {
    return [...new Set(envoyLeadershipStyles(c, entries).flatMap(({ entry }) => tokens(entry.data.skill)))]
  }
  if (c.className === 'Operative') {
    return [...new Set(operativeSpecializations(c, entries).flatMap(({ entry }) => tokens(entry.data.skill)))]
  }
  if (!subclass) return []
  if (c.className === 'Druid') return DRUID_ORDERS[subclass] ? [DRUID_ORDERS[subclass]] : []
  const option = subclassOptions(c, entries).find(entry => entry.name === subclass)
  const selected = c.subclassSkillChoices?.[`${c.className}:${subclass}`]
  if (c.className === 'Gunslinger' && subclass === 'Way of the Pistolero') {
    return selected && ['Deception', 'Intimidation'].includes(selected) ? [selected] : []
  }
  if (c.className === 'Investigator') {
    const methods = [subclass, ...activeFeatsNamed(c, 'Versatile Investigator').flatMap(feat =>
      feat.choice && subclassOptions({ ...c, className: 'Investigator' }, entries).some(method => method.name === feat.choice) ? [feat.choice] : [])]
    return [...new Set(methods.flatMap(method => investigatorMethodologySkills(c, method)))]
  }
  if (c.className === 'Swashbuckler') return SWASHBUCKLER_SKILLS[subclass] ? [SWASHBUCKLER_SKILLS[subclass]] : []
  if (['Gunslinger', 'Witch', 'Oracle', 'Sorcerer', 'Envoy', 'Mystic', 'Operative', 'Witchwarper'].includes(c.className)) {
    const skills = tokens(option?.data.skill)
    if (c.className === 'Sorcerer' && subclass === 'Draconic' && selected && DRACONIC_SKILLS[selected]) skills.push(DRACONIC_SKILLS[selected])
    if (c.className === 'Oracle' && subclass === 'Lore') {
      const lore = selected?.trim()
      if (lore && / lore$/i.test(lore)) skills.push(lore)
    }
    return skills
  }
  return []
}

export function investigatorSkillfulLessonSkills(c: Character, entries: ContentEntry[], level = c.level) {
  const atLevel = { ...c, level: Math.min(c.level, level) }
  const ranks = ranksAt(atLevel, entries, level + 1)
  const methodologySkills = subclassSkillGrants(atLevel, entries)
  return Object.keys(ranks).filter(skill => ranks[skill] > 0
    && (methodologySkills.includes(skill) || /(?:^|\s)Lore$/i.test(skill)
      || statDefs(atLevel).some(stat => stat.kind === 'skill' && stat.name === skill
        && ['int', 'wis', 'cha'].includes(stat.ability))))
}

// The initial order spell (a focus spell) each druidic order grants
export const ORDER_SPELLS: Record<string, string> = {
  Animal: 'Heal Animal', Flame: 'Wildfire', Leaf: 'Cornucopia', Stone: 'Crushing Ground', Storm: 'Tempest Surge', Wave: 'Rising Surf', Wild: 'Untamed Shift',
}

// Orders picked with Order Explorer that an Order Magic feat can still take the spell of
export const orderMagicOptions = (c: Character, exceptIndex = -1) => {
  const used = new Set(c.feats.flatMap((f, i) => f.name === 'Order Magic' && i !== exceptIndex && f.choice ? [normalizeDruidOrder(f.choice)] : []))
  return c.feats.flatMap((f) => {
    const order = normalizeDruidOrder(f.choice)
    return f.name === 'Order Explorer' && order && !used.has(order) ? [order] : []
  })
}

const spellNameCache = new WeakMap<ContentEntry[], Map<string, string>>()
export const spellName = (entries: ContentEntry[], name: string) => {
  if (name.toLowerCase() === 'goodberry') name = 'Cornucopia'
  const renamed = { 'empty body': 'Embrace Nothingness', 'ki form': 'Qi Form' }[name.toLowerCase()]
  if (renamed) name = renamed
  const key = (value: string) => value.toLowerCase().replace(/[‘’]/g, "'")
  let map = spellNameCache.get(entries)
  if (!map) {
    map = new Map()
    for (const e of entries) if (e.kind === 'spell') map.set(key(e.name), e.name)
    spellNameCache.set(entries, map)
  }
  return map.get(key(name)) ?? name.replace(/\b\w/g, (m) => m.toUpperCase()).replace(/(['’])S\b/g, '$1s')
}

// Focus spells from the druid's order, Order Magic and feats that grant one; plus the resulting Focus Points
export function focusSpells(c: Character, entries: ContentEntry[]) {
  const out = new Map<string, { name: string; source: string }>()
  const add = (name: string, source: string) => {
    name = spellName(entries, name)
    if (!out.has(name.toLowerCase())) out.set(name.toLowerCase(), { name, source })
  }
  const active = c.feats.filter(feat => featTakenLevel(feat) <= c.level)
  const school = c.level >= 1 ? wizardSchool(c, entries) : undefined
  if (typeof school?.data.grants_focus_spells === 'string') add(school.data.grants_focus_spells, `${school.name} school`)
  for (const feat of active) if (feat.name === 'Arcane School Spell' && feat.choice) {
    const school = entries.find(entry => entry.kind === 'subclass' && !entry.deleted
      && entry.data.class === 'Wizard' && entry.name === feat.choice && entry.systems.includes('pf2e'))
    if (typeof school?.data.grants_focus_spells === 'string')
      add(school.data.grants_focus_spells, `${school.name} school`)
  }
  if (isVindicator(c, entries)) {
    add("Vindicator's Mark", 'Vindication')
    if (active.some(feat => feat.name === "Vindicator's Judgement"))
      add("Vindicator's Judgement", "Vindicator's Judgement")
  }
  if (c.level >= 1 && c.systems.includes('pf2e') && ['Bard', 'Oracle', 'Sorcerer', 'Witch'].includes(c.className ?? '')) {
    const subclass = selectedSubclass(c, entries)
    const subclasses = [subclass, ...(c.className === 'Bard' ? active
      .filter(feat => feat.name === 'Multifarious Muse' && feat.choice)
      .map(feat => feat.choice) : [])]
    for (const name of new Set(subclasses.filter((value): value is string => !!value))) {
      const source = entries.find(entry => entry.kind === 'subclass' && !entry.deleted
        && entry.data.class === c.className && entry.name === name
        && entry.systems.includes('pf2e'))
      if (typeof source?.data.grants_focus_spells === 'string') {
        add(source.data.grants_focus_spells, `${name} ${c.className === 'Bard' ? 'muse' : c.className === 'Witch' ? 'patron' : c.className === 'Sorcerer' ? 'bloodline' : 'mystery'}`)
      }
      if (c.className === 'Sorcerer' && active.some(feat => feat.name === 'Advanced Bloodline')
        && typeof source?.data.bloodline_advanced_spell === 'string') add(source.data.bloodline_advanced_spell, 'Advanced Bloodline')
      if (c.className === 'Sorcerer' && active.some(feat => feat.name === 'Greater Bloodline')
        && typeof source?.data.bloodline_greater_spell === 'string') add(source.data.bloodline_greater_spell, 'Greater Bloodline')
    }
  }
  const bloodline = c.level >= 1 ? bloodlineSpells(c, entries) : undefined
  if (bloodline) {
    if (bloodline.focus.initial) add(bloodline.focus.initial, `${bloodline.name} bloodline`)
    if (bloodline.focus.advanced && active.some(feat => feat.name === 'Advanced Bloodline')) add(bloodline.focus.advanced, 'Advanced Bloodline')
    if (bloodline.focus.greater && active.some(feat => feat.name === 'Greater Bloodline')) add(bloodline.focus.greater, 'Greater Bloodline')
  }
  const vessel = primaryApparition(c)
  if (vessel?.vessel) {
    add(vessel.vessel, `${vessel.name} (primary apparition)`)
  }
  if (c.systems.includes('sf2e') && c.className === 'Technomancer' && c.level >= 1
    && c.technomancerProgrammingLanguage) {
    const language = TECHNOMANCER_LANGUAGE_RULES[c.technomancerProgrammingLanguage]
    add(language.initialHack, `${c.technomancerProgrammingLanguage} programming language`)
    if (active.some(feat => feat.name === 'Advanced Magic Hack'))
      add(language.advancedHack, 'Advanced Magic Hack')
    if (active.some(feat => feat.name === 'Greater Magic Hack'))
      add(language.greaterHack, 'Greater Magic Hack')
  }
  if (c.systems.includes('sf2e') && c.className === 'Technomancer') {
    for (const [index, feat] of c.feats.entries()) {
      if (feat.name !== 'Cross-platform Application' && feat.name !== 'Advanced Cross-platform Application'
        && feat.name !== 'Greater Cross-platform Application') continue
      if (featTakenLevel(feat) > c.level
        || !feat.choice || !featChoiceOptions(feat.name, c, entries, feat.slot ?? '', index)?.includes(feat.choice)) continue
      const language = TECHNOMANCER_PROGRAMMING_LANGUAGES.find(option => option === feat.choice)
      if (!language) continue
      const rules = TECHNOMANCER_LANGUAGE_RULES[language]
      if (feat.name === 'Cross-platform Application')
        add(rules.initialHack, `${language} Cross-platform Application`)
      else if (feat.name === 'Advanced Cross-platform Application')
        add(rules.advancedHack, `${language} Advanced Cross-platform Application`)
      else add(rules.greaterHack, `${language} Greater Cross-platform Application`)
    }
  }
  if (c.className === 'Necromancer' && c.systems.includes('pf2e') && c.level >= 1) {
    add('Necrotic Bomb', 'Grave Spells')
    const fascination = subclassOptions(c, entries).find(entry => entry.name === selectedSubclass(c, entries))
    if (typeof fascination?.data.grants_focus_spells === 'string') {
      for (const spell of fascination.data.grants_focus_spells.split(', ')) add(spell, `${fascination.name} grim fascination`)
    }
  }
  const connection = c.systems.includes('sf2e') && c.className === 'Mystic' && c.level >= 1 ? MYSTIC_CONNECTIONS[selectedSubclass(c, entries) ?? ''] : undefined
  if (connection) {
    add(connection.initial, `${selectedSubclass(c, entries)} connection`)
    if (active.some(feat => feat.name === 'Advanced Epiphany')) add(connection.advanced, 'Advanced Epiphany')
    if (active.some(feat => feat.name === 'Greater Epiphany')) add(connection.greater, 'Greater Epiphany')
  }
  const paradox = witchwarperParadox(c)
  if (c.systems.includes('sf2e') && active.some(feat => feat.name === 'Quantum Negation')) add('Quantum Negation', 'Quantum Negation')
  if (paradox) {
    add(paradox.initialWarpSpell, `${paradox.name} paradox`)
    if (active.some(feat => feat.name === 'Advanced Warp')) add(paradox.advancedWarpSpell, 'Advanced Warp')
    if (active.some(feat => feat.name === 'Greater Warp')) add(paradox.greaterWarpSpell, 'Greater Warp')
  }
  const champion = c.className === 'Champion' && c.level >= 1
  const devotionAvailable = c.devotionSpell && (championDevotionOptions(c, entries).includes(c.devotionSpell)
    || !!c.deity && !byName(entries, 'deity', c.deity))
  if (champion && c.devotionSpell && devotionAvailable) {
    add(c.devotionSpell, 'Devotion Spells')
  }
  const orders = c.className === 'Druid' ? [selectedSubclass(c, entries), ...active.flatMap((f) => f.name === 'Order Explorer' ? [normalizeDruidOrder(f.choice)] : [])] : []
  const addOrder = (raw?: string) => {
    const order = normalizeDruidOrder(raw)
    if (order && ORDER_SPELLS[order]) add(ORDER_SPELLS[order], `${order} Order`)
  }
  if (c.className === 'Druid') {
    addOrder(selectedSubclass(c, entries))
    for (const f of active) if (f.name === 'Order Magic') addOrder(f.choice)
  }
  let points = vessel?.vessel ? (c.level >= 7 ? 1 : 0) + (c.level >= 15 ? 1 : 0) : 0
  let bonusPoints = 0
  for (const f of active) {
    const data = selectedFeatEntry(c, entries, f.name, f.sourceId)?.data
    if (!data) continue
    if (typeof data.grants_focus_spells === 'string') for (const n of data.grants_focus_spells.split(', ')) add(n, f.name)
    if (typeof data.grants_order_spells === 'string') {
      for (const pair of data.grants_order_spells.split(', ')) {
        const [order, spell] = pair.split(':')
        if (orders.some((o) => o?.toLowerCase() === order)) add(spell, f.name)
      }
    }
    if (data.grants_focus_point) {
      points++
      if (!data.grants_focus_spells && !data.grants_order_spells
        && !selectedFeatEntry(c, entries, f.name, f.sourceId)?.spellGrants?.some(grant => grant.kind === 'focus')) bonusPoints++
    }
  }
  for (const grant of grantedFeatSpells(c, entries)) if (grant.rule.kind === 'focus') add(grant.entry.name, grant.source)
  if (activeFeatsNamed(c, 'Untamed Form').length) add('Untamed Form', 'Untamed Form')
  const spells = [...out.values()].sort((a, b) => a.name.localeCompare(b.name))
  const pool = new Set([...spells.map(spell => spell.name), ...grantedWardenSpells(c, entries).map(spell => spell.name)])
  const nonCantrips = [...pool].filter(name => !byName(entries, 'spell', name)?.traits.some(trait => trait.toLowerCase() === 'cantrip')).length
  return { spells, points: pool.size || champion
    ? Math.min(3, Math.max(nonCantrips + bonusPoints + (champion && !devotionAvailable ? 1 : 0), 1 + points)) : 0 }
}

export function championDevotionOptions(c: Character, entries: ContentEntry[]): NonNullable<Character['devotionSpell']>[] {
  const font = tokens(byName(entries, 'deity', c.deity)?.data.divine_font).map(value => value.toLowerCase())
  return ['Shields of the Spirit', ...(font.includes('heal') ? ['Lay on Hands' as const] : []),
    ...(font.includes('harm') ? ['Touch of the Void' as const] : [])]
}

// Orders not yet used by the main order or another Order Explorer feat
export function availableOrders(c: Character, exceptIndex = -1) {
  const used = new Set([selectedSubclass(c), ...c.feats.flatMap((f, i) => f.name === 'Order Explorer' && i !== exceptIndex ? [normalizeDruidOrder(f.choice)] : [])])
  return Object.keys(DRUID_ORDERS).filter((o) => !used.has(o))
}

function deitySkillGrants(c: Character, entries: ContentEntry[]) {
  return c.className === 'Champion' || rogueRackets(c, entries).includes('Avenger')
    ? tokens(byName(entries, 'deity', c.deity)?.data.skill) : []
}

// Skills the class grants: fixed, chosen, or tied to an order or Champion deity. They are always trained; the house rule
// (autoClassSkills) also ranks them up at every skill increase the level cap allows, without using the character's own increases.
export function autoClassSkills(c: Character, entries: ContentEntry[]) {
  const { fixed, choices } = characterClassSkills(c, entries)
  const explored = c.className === 'Druid' && getSettings().orderExplorerSkills
    ? activeFeatsNamed(c, 'Order Explorer').flatMap(feat => {
      const order = normalizeDruidOrder(feat.choice)
      return order && DRUID_ORDERS[order] ? [DRUID_ORDERS[order]] : []
    })
    : []
  const picked = c.classSkill && choices.includes(c.classSkill) ? c.classSkill : undefined
  const rackets = rogueRackets(c, entries)
  const divine = deitySkillGrants(c, entries)
  const extra = c.rogueRacketSkills?.Mastermind
  const racketSkills = [
    ...(rackets.includes('Thief') ? ['Thievery'] : []),
    ...(rackets.includes('Ruffian') ? ['Intimidation'] : []),
    ...(rackets.includes('Scoundrel') ? ['Deception', 'Diplomacy'] : []),
    ...(rackets.includes('Mastermind') ? ['Society', ...(extra && SCRAPPER_SKILLS.includes(extra) ? [extra] : [])] : []),
    ...(rackets.includes('Avenger') ? ['Intimidation', 'Religion', 'Stealth'] : []),
  ]
  const apparitionSkills = attunedApparitions(c).flatMap(apparition => apparition.skills)
  return [...new Set([...fixed, ...(picked ? [picked] : []), ...subclassSkillGrants(c, entries), ...explored, ...divine, ...racketSkills, ...apparitionSkills,
    ...(isThaumaturge(c) ? ['Esoteric Lore'] : [])])]
}

export function selectedSubclass(c: Character, entries: ContentEntry[] = []) {
  const saved = c.className === 'Druid' ? c.order : c.subclass
  if (saved !== undefined) return c.className === 'Druid' ? normalizeDruidOrder(saved) : saved
  const raw = c.imported?.raw
  const build = raw && typeof raw === 'object' && 'build' in raw ? raw.build : raw
  const specials = build && typeof build === 'object' && 'class' in build && build.class === c.className
    && 'specials' in build && Array.isArray(build.specials) ? build.specials : []
  const names = new Set([...c.feats.flatMap((feat) => [feat.name,
    ...(['Second Innovation', 'Third Innovation', 'Versatile Racket', 'Versatile Investigator', 'Versatile Gunslinger', 'Versatile Envoy', 'Versatile Operative', 'Versatile Researcher',
      'Multifarious Muse', 'Widespread Fascination'].includes(feat.name) ? [] : [feat.choice])]), ...specials]
    .filter((name): name is string => typeof name === 'string').map((name) => name.replace(/ (?:Instinct|Order)$/, '')))
  if (c.className === 'Druid') {
    const explored = new Set(c.feats.flatMap((feat) => feat.name === 'Order Explorer' && feat.choice ? [normalizeDruidOrder(feat.choice)] : []))
    return [...names].map(order => normalizeDruidOrder(order)!)
      .find((order) => Object.hasOwn(DRUID_ORDERS, order) && !explored.has(order))
  }
  return subclassOptions(c, entries).find((entry) => names.has(entry.name))?.name
}

function isVindicator(c: Character, entries: ContentEntry[] = []) {
  return c.systems.includes('pf2e') && c.className === 'Ranger' && c.level >= 1
    && selectedSubclass(c, entries) === 'Vindication'
}

export function precisionEdgeDamageDice(c: Character, entries: ContentEntry[] = []) {
  if (!c.systems.includes('pf2e') || c.className !== 'Ranger' || selectedSubclass(c, entries) !== 'Precision') return 0
  const savedHits = c.rangerPrecisionHitsThisRound
  const hits = typeof savedHits === 'number' && Number.isInteger(savedHits) ? Math.max(0, savedHits) : 0
  if (c.level >= 19) return Math.max(0, 3 - hits)
  return hits === 0 ? c.level >= 11 ? 2 : 1 : 0
}

export const CLASS_ARCHETYPES = [
  { className: 'Barbarian', name: 'Bloodrager', subclass: 'Bloodrager' },
  { className: 'Fighter', name: 'Warrior of Legend', subclass: 'Warrior of Legend' },
  { className: 'Ranger', name: 'Vindicator', subclass: 'Vindication' },
  { className: 'Rogue', name: 'Avenger', subclass: 'Avenger' },
  { className: 'Gunslinger', name: 'Spellshot', subclass: 'Way of the Spellshot' },
  { className: 'Wizard', name: 'Runelord', subclass: 'School of Thassilonian Rune Magic' },
  { className: 'Cleric', name: 'Battle Harbinger', subclass: 'Battle Creed' },
] as const

export function selectedClassArchetype(c: Character, entries: ContentEntry[] = []) {
  if (!c.systems.includes('pf2e')) return undefined
  const subclass = selectedSubclass(c, entries)
  return CLASS_ARCHETYPES.find(archetype => archetype.className === c.className && archetype.subclass === subclass)
}

export function isBattleHarbinger(c: Character, entries: ContentEntry[] = []) {
  return c.systems.includes('pf2e') && c.className === 'Cleric' && selectedSubclass(c, entries) === 'Battle Creed'
}

function isWarriorOfLegend(c: Character) {
  return c.systems.includes('pf2e') && selectedClassArchetype(c)?.name === 'Warrior of Legend'
}

export const WARRIOR_LEGEND_DAMAGE_TYPES = ['Bludgeoning', 'Piercing', 'Slashing'] as const

export function warriorLegendWeakness(c: Character, entries: ContentEntry[]) {
  if (!isWarriorOfLegend(c)) return undefined
  const damage = c.feats.filter(feat => feat.name.toLowerCase() === 'warrior of legend dedication')
    .map(feat => feat.choice?.toLowerCase())
    .find(choice => choice && WARRIOR_LEGEND_DAMAGE_TYPES.some(type => type.toLowerCase() === choice))
    ?? c.warriorLegendDamageType?.toLowerCase()
  if (!damage) return undefined
  return { damage, value: activeStance(c, entries)?.name === 'Spear of Doom' ? c.level : Math.max(1, Math.floor(c.level / 2)) }
}

function isWarriorLegendWeapon(entry?: ContentEntry) {
  return /^(?:spears?|polearms?)$/i.test(String(entry?.data.weapon_group ?? '').trim())
}

function warriorLegendParry(c: Character, entries: ContentEntry[], entry?: ContentEntry) {
  const armor = wornArmor(c, entries)
  const armorCategory = armor ? armorEntry(c, entries, armor.name, armor.id)?.data.armor_category : undefined
  return isWarriorOfLegend(c) && isWarriorLegendWeapon(entry) && !equippedShield(c)
    && String(armorCategory ?? '').toLowerCase() !== 'heavy'
}

const classArchetypeDedicationEntries = new WeakMap<ContentEntry[], Map<string, ContentEntry | undefined>>()
function classArchetypeDedicationEntry(entries: ContentEntry[], name: string) {
  let names = classArchetypeDedicationEntries.get(entries)
  if (!names) classArchetypeDedicationEntries.set(entries, names = new Map())
  const key = name.toLowerCase()
  if (!names.has(key)) {
    if (names.size >= 64) names.delete(names.keys().next().value!)
    names.set(key, entries.find(candidate => candidate.kind === 'feat' && !candidate.deleted
      && candidate.systems.includes('pf2e') && candidate.name.toLowerCase() === key))
  }
  return names.get(key)
}

export function syncClassArchetypeDedication(c: Character, entries: ContentEntry[]): Partial<Character> | undefined {
  const slot = 'class:2:0'
  const archetype = selectedClassArchetype(c, entries)
  const bonusSlot = 'class:2:bloodrager'
  const bonusEnabled = archetype?.name === 'Bloodrager' && getSettings().bloodragerClassFeat
  const wanted = archetype ? `${archetype.name} Dedication` : undefined
  let managed = c.classArchetypeDedication
  let feats = [...c.feats]
  let saved = [...c.classArchetypeDisplacedFeats ?? []]
  let entryIds = [...c.entryIds]
  let warriorLegendDamageType = c.warriorLegendDamageType
  if (!bonusEnabled) {
    const bonus = feats.find(feat => feat.slot === bonusSlot)
    if (bonus) {
      saved.push({ className: 'Barbarian', feat: bonus })
      feats = feats.filter(feat => feat !== bonus)
    }
  }
  if (managed && managed.name !== wanted) {
    const current = feats.find(feat => feat.slot === slot && feat.name === managed!.name)
    if (current) feats = feats.filter(feat => feat !== current)
    if (managed.previous) saved.push({ className: managed.className,
      feat: { ...managed.previous, ...(current?.choice ? { choice: current.choice } : {}) } })
    if (managed.addedEntryId && !feats.some(feat => feat.name === managed!.name)
      && !saved.some(item => item.feat.name === managed!.name)) entryIds = entryIds.filter(id => id !== managed!.addedEntryId)
    managed = undefined
  }
  const reserved = !!wanted && (c.level >= 2 || !!managed)
  saved = saved.filter(item => {
    if (item.className !== c.className || item.feat.slot === bonusSlot && !bonusEnabled
      || reserved && item.feat.slot === slot
      || item.feat.slot && feats.some(feat => feat.slot === item.feat.slot)) return true
    feats.push(item.feat)
    return false
  })
  if (wanted && archetype && c.level >= 2) {
    const inSlot = feats.find(feat => feat.slot === slot)
    const existing = inSlot?.name === wanted ? inSlot : feats.find(feat => feat.name === wanted)
    if (!managed) managed = { name: wanted, className: archetype.className, ...(existing ? { previous: existing } : {}) }
    if (inSlot && inSlot !== existing) saved.push({ className: archetype.className, feat: inSlot })
    const entry = classArchetypeDedicationEntry(entries, wanted)
    const required = { ...existing, name: wanted, type: 'Class Feat', level: 2, slot,
      ...(wanted === 'Warrior of Legend Dedication' && !existing?.choice && c.warriorLegendDamageType
        ? { choice: c.warriorLegendDamageType } : {}),
      ...(existing?.takenLevel !== undefined ? { takenLevel: 2 } : {}),
      ...(existing?.sourceId || !entry ? {} : { sourceId: entry.id }) }
    if (wanted === 'Warrior of Legend Dedication') {
      warriorLegendDamageType = WARRIOR_LEGEND_DAMAGE_TYPES.find(type => type.toLowerCase() === required.choice?.toLowerCase())
    }
    feats = [...feats.filter(feat => feat !== inSlot && feat !== existing), required]
    if (entry && !entryIds.includes(entry.id)) {
      entryIds.push(entry.id)
      managed = { ...managed, addedEntryId: entry.id }
    }
  }
  if (JSON.stringify([feats, managed, saved, entryIds, warriorLegendDamageType]) === JSON.stringify([
    c.feats, c.classArchetypeDedication, c.classArchetypeDisplacedFeats ?? [], c.entryIds, c.warriorLegendDamageType,
  ])) return undefined
  return { feats, classArchetypeDedication: managed, classArchetypeDisplacedFeats: saved.length ? saved : undefined, entryIds,
    warriorLegendDamageType }
}

export function classLabel(c: Character, entries: ContentEntry[] = []) {
  const label = baseClassLabel(c, entries)
  const deity = c.deity?.trim()
  if (!label || !deity) return label
  const archetype = selectedClassArchetype(c, entries)?.name
  const subclass = selectedSubclass(c, entries)
  if (archetype === 'Avenger' || !archetype && c.className === 'Rogue' && subclass === 'Avenger') return `Avenger of ${deity}`
  if (archetype === 'Vindicator' || !archetype && c.className === 'Ranger' && subclass === 'Vindication') return `Vindicator of ${deity}`
  if (!archetype && c.className === 'Cleric') return `${label} of ${deity}`
  return label
}

function baseClassLabel(c: Character, entries: ContentEntry[] = []) {
  if (!c.className) return ''
  const archetype = selectedClassArchetype(c, entries)
  const bloodragerTradition = c.className === 'Barbarian'
    && (archetype?.name === 'Bloodrager' || selectedSubclass(c, entries) === 'Bloodrager')
    ? activeFeatsNamed(c, 'Bloodrager Dedication').find(feat => isBloodragerTradition(feat.choice))?.choice
    : undefined
  if (bloodragerTradition) return `${bloodragerTradition} Bloodrager`
  if (archetype?.name === 'Warrior of Legend') {
    const damage = warriorLegendWeakness(c, entries)?.damage
    const type = WARRIOR_LEGEND_DAMAGE_TYPES.find(option => option.toLowerCase() === damage)
    if (type) return `${archetype.name} (${type})`
  }
  if (archetype) return archetype.name
  const subclass = selectedSubclass(c, entries)
  if (!subclass) return c.className
  if (c.className === 'Champion') return `Champion of ${subclass}`
  if (c.className === 'Druid') return `Druid of the ${subclass === 'Wild' ? 'Untamed' : subclass} Order`
  if (c.className === 'Barbarian') {
    const instinct = subclass.replace(/ Instinct$/, '')
    const animal = instinct === 'Animal' && c.barbarianAnimal && ANIMAL_INSTINCTS[c.barbarianAnimal]
      ? c.barbarianAnimal : instinct
    return `${animal} Instinct Barbarian`
  }
  if (c.className === 'Ranger') return `${subclass.replace(/ Edge$/, '')} Edge Ranger`
  if (c.className === 'Rogue') return `${subclass.replace(/ Racket$/, '')} Racket Rogue`
  if (c.className === 'Bard') return `${subclass.replace(/ Muse$/, '')} Muse Bard`
  if (c.className === 'Witch') return `Witch of ${subclass.replace(/^The /, 'the ')}`
  if (c.className === 'Oracle') {
    const mystery = subclass.replace(/^The\s+/i, '')
    return `Oracle of ${/^life$/i.test(mystery) ? '' : 'the '}${mystery}`
  }
  if (c.className === 'Investigator') return `Investigator of the ${subclass.replace(/^The\s+/i, '').replace(/\s+Methodology$/i, '')} Methodology`
  if (c.className === 'Sorcerer') return `Sorcerer of the ${subclass.replace(/^The\s+/i, '').replace(/\s+Bloodline$/i, '')} Bloodline`
  if (subclass.toLowerCase().split(/\s+/).includes(c.className.toLowerCase())) return subclass
  return `${subclass} ${c.className}`
}

const subclassOptionsCache = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
const LEGACY_WIZARD_SCHOOLS = new Set(['Abjuration', 'Conjuration', 'Divination', 'Enchantment', 'Evocation', 'Illusion', 'Necromancy', 'Transmutation', 'Universalist'])

export function subclassOptions(c: Character, entries: ContentEntry[]) {
  let cache = subclassOptionsCache.get(entries)
  if (!cache) {
    cache = new Map()
    subclassOptionsCache.set(entries, cache)
  }
  const key = `${c.className ?? ''}\0${[...c.systems].sort().join(',')}`
  const cached = cache.get(key)
  if (cached) return cached
  const options = entries.filter((entry) => entry.kind === 'subclass' && !entry.deleted && entry.data.class === c.className
    && entry.data.subclass_type !== 'fatal-method'
    && !(c.className === 'Wizard' && entry.systems.includes('pf2e') && LEGACY_WIZARD_SCHOOLS.has(entry.name))
    && entry.systems.some(system => c.systems.includes(system)))
  const remasteredMagus = c.className === 'Magus' ? new Set(options.filter(entry => entry.source === 'official'
    && String(entry.data.sourceBook ?? '').includes('Impossible Magic')).map(entry => entry.name)) : new Set<string>()
  const result = [...options.filter(entry => !(entry.source === 'official' && remasteredMagus.has(entry.name)
    && !String(entry.data.sourceBook ?? '').includes('Impossible Magic'))), ...(c.systems.includes('sf2e') ? STARFINDER_SUBCLASSES.filter(entry =>
    entry.data.class === c.className && !options.some(existing => existing.name === entry.name && existing.systems.includes('sf2e'))) : [])]
    .sort((a, b) => a.name.localeCompare(b.name))
  cache.set(key, result)
  return result
}

export const backgroundHasTerrainLore = (bg?: ContentEntry) =>
  typeof bg?.data.skill === 'string' && bg.data.skill.split(/,\s*(?![^()]*\))/).some(skill =>
    /\blore\b/i.test(skill) && /\bterrain\b/i.test(skill) && !/^[\w' -]+ Lore$/i.test(skill.trim()))

export type BackgroundVariant = { value: string; background: ContentEntry; terrain?: string; lore?: string; custom?: boolean }

export function backgroundVariants(options: ContentEntry[], deityLores: string[] = [], deities: ContentEntry[] = []) {
  return options.filter(background => !background.data.background_choice_required)
    .flatMap<BackgroundVariant>(background => {
      if (background.name === 'Nomad' && backgroundHasTerrainLore(background) && backgroundLoreCount(background) === 1)
        return FAVORED_TERRAINS.map(terrain => ({ value: `Nomad (${terrain})`, background, lore: `${terrain} Lore` }))
      const deityRelated = /\b(?:deity|deities|god|religion|cult|philosophy)\b/i.test(String(background.data.skill ?? ''))
      const available = [...new Map([
        ...backgroundLoreOptions(background),
        ...(background.name === 'Grifter' ? PROFESSION_LORES : []),
        ...(deityRelated ? deityLores.filter(lore => /^.+ Lore$/i.test(lore)) : []),
        ...(background.name === 'Cultist' ? catalogDeityLores(deities, background.systems) : []),
      ].map(lore => [lore.toLowerCase(), lore])).values()]
      return backgroundLoreCount(background) === 1 && available.length
        ? available.map(lore => ({ value: `${background.name} (${lore})`, background, lore }))
        : [{ value: background.name, background }]
    })
}

function backgroundLoreChoices(bg: ContentEntry, c?: Character) {
  const seen = new Set<string>()
  return Array.from({ length: backgroundLoreCount(bg) }, (_, index) => {
    const name = (c?.backgroundLores?.[bg.name]?.[index] ?? '').trim().replace(/\s+/g, ' ')
    if (!/^.+\s+lore$/i.test(name) || seen.has(name.toLowerCase())) return ''
    seen.add(name.toLowerCase())
    return name
  })
}

export function backgroundSkills(bg?: ContentEntry, c?: Character) {
  const skills = typeof bg?.data.skill === 'string' ? bg.data.skill.split(/,\s*(?![^()]*\))/).map(skill => skill.trim()).filter(Boolean) : []
  const terrain = bg && c?.backgroundTerrainLore?.[bg.name]
  const selected = bg ? backgroundLoreChoices(bg, c).filter(Boolean) : []
  const skillChoice = bg && c?.backgroundSkillChoices?.[bg.name]
  return [...skills.flatMap(skill => isOpenBackgroundLore(skill)
    ? /\bterrain\b/i.test(skill) && !selected.length && terrain && FAVORED_TERRAINS.includes(terrain) ? [`${terrain} Lore`] : [] : [skill]),
  ...selected, ...(skillChoice && tokens(bg?.data.background_skill_options).includes(skillChoice) ? [skillChoice] : [])]
}

export function backgroundSkillSlots(c: Character, entries: ContentEntry[]) {
  if (c.level < 1) return []
  return [byName(entries, 'background', c.background), freeHeartBackground(c, entries)].flatMap(background => {
    const options = tokens(background?.data.background_skill_options)
    if (!background || !options.length) return []
    const saved = c.backgroundSkillChoices?.[background.name]
    return [{ background, options, value: saved && options.includes(saved) ? saved : '' }]
  })
}

export function backgroundLoreSlots(c: Character, entries: ContentEntry[]) {
  if (c.level < 1) return []
  return [byName(entries, 'background', c.background), freeHeartBackground(c, entries)].flatMap(background => {
    if (!background) return []
    const legacy = c.backgroundTerrainLore?.[background.name]
    return backgroundLoreChoices(background, c).map((value, index) => ({
      background, index, value: value || (index === 0 && legacy && FAVORED_TERRAINS.includes(legacy) ? `${legacy} Lore` : ''),
    }))
  })
}
export function backgroundLoreIncreaseSlots(c: Character, entries: ContentEntry[]) {
  return [byName(entries, 'background', c.background), freeHeartBackground(c, entries)].flatMap(background =>
    background && /At 3rd level, 7th level, and 15th level,[^.]*skill increases[^.]*only to these Lore skills/i.test(background.description)
      ? [3, 7, 15].filter(level => level <= c.level).map(level => ({
        key: `background-lore:${encodeURIComponent(background.name)}:${level}`, level,
        skills: backgroundLoreChoices(background, c).filter(Boolean),
      })) : [])
}
export function freeHeartBackground(c: Character, entries: ContentEntry[]) {
  const choice = activeFeatsNamed(c, 'Free Heart')[0]?.choice
  return choice && choice !== c.background ? entries.find(entry => entry.kind === 'background' && !entry.deleted
    && entry.name === choice && entry.systems.some(system => c.systems.includes(system)) && !featRarity(entry)) : undefined
}

export const skillIncreaseLevels = (c: Character) => range(3, 19, 2).filter((l) => l <= c.level)
const rankCap = (level: number) => (level >= 15 ? 4 : level >= 7 ? 3 : 2)
export const canIncreaseTo = (level: number, currentRank: number) => currentRank < rankCap(level)

export function bloodragerSkill(c: Character) {
  if (!c.systems.includes('pf2e')) return undefined
  const choice = activeFeatsNamed(c, 'Bloodrager Dedication')[0]?.choice
  return choice === 'Arcane' ? 'Arcana' : choice === 'Divine' ? 'Religion' : choice === 'Primal' ? 'Nature'
    : choice === 'Occult' ? 'Occultism' : undefined
}

export const LONGEVITY_EXPERT_SLOT = 'expert-longevity'
export function longevityExpertLevel(c: Character) {
  const feat = activeFeatsNamed(c, 'Expert Longevity')[0]
  return feat ? featTakenLevel(feat) : undefined
}

export function normalizeLongevitySkills(c: Character): Character {
  const training = activeFeatsNamed(c, 'Ancestral Longevity')[0]
  const expert = longevityExpertLevel(c) === undefined ? undefined : activeFeatsNamed(c, 'Expert Longevity')[0]
  const valid = new Set([...statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name), ...c.lores.map(lore => lore.name)])
  const trainingChoice = training?.choice && valid.has(training.choice) ? training.choice : undefined
  const expertChoice = expert?.choice && valid.has(expert.choice) ? expert.choice : undefined
  const legacyTraining = c.systems.includes('pf2e') ? c.feats.filter(feat => featTakenLevel(feat) <= c.level
    && (feat.name === 'Tattooed Historian Dedication' && ['Diplomacy', 'Performance'].includes(feat.choice ?? '')
      || feat.name === 'Captain Dedication' && ['Diplomacy', 'Intimidation'].includes(feat.choice ?? ''))) : []
  if (!trainingChoice && !expertChoice && !legacyTraining.length) return c
  return {
    ...c,
    skillPicks: trainingChoice || legacyTraining.length
      ? [...new Set([...(c.skillPicks ?? []), ...(trainingChoice ? [trainingChoice] : []),
        ...legacyTraining.flatMap(feat => feat.choice ? [feat.choice] : [])])] : c.skillPicks,
    skillIncreases: expertChoice ? { [LONGEVITY_EXPERT_SLOT]: expertChoice, ...c.skillIncreases } : c.skillIncreases,
    feats: c.feats.map(feat => feat === training && trainingChoice || feat === expert && expertChoice || legacyTraining.includes(feat)
      ? { ...feat, choice: undefined } : feat),
  }
}

const featDataNames = new WeakMap<ContentEntry[], Map<string, Set<string>>>()
const featData = (c: Character, entries: ContentEntry[], field: string) => {
  let fields = featDataNames.get(entries)
  if (!fields) {
    fields = new Map()
    featDataNames.set(entries, fields)
  }
  let names = fields.get(field)
  if (!names) {
    names = new Set(entries.filter(entry => entry.kind === 'feat' && !entry.deleted
      && typeof entry.data[field] === 'string' && !!entry.data[field]).map(entry => entry.name))
    fields.set(field, names)
  }
  return c.feats.flatMap((f) => {
    if (!names.has(f.name)) return []
    const v = selectedFeatEntry(c, entries, f.name, f.sourceId)?.data[field]
    return typeof v === 'string' && v ? [{ value: v, source: f.name }] : []
  })
}

const DONGUN_EDUCATION_LORES: Record<string, string[]> = {
  'Engineering Lore, Explosive Lore': ['Engineering Lore', 'Explosive Lore'],
  'Engineering Lore, Firearm Lore': ['Engineering Lore', 'Firearm Lore'],
  'Explosive Lore, Firearm Lore': ['Explosive Lore', 'Firearm Lore'],
}

function dongunEducationLores(c: Character) {
  return activeFeatsNamed(c, 'Dongun Education').flatMap(feat => DONGUN_EDUCATION_LORES[feat.choice ?? ''] ?? [])
}

function damayaSelfPerfectionLoreGrants(c: Character) {
  if (!c.systems.includes('sf2e')) return []
  return activeFeatsNamed(c, 'Damaya Self-Perfection').flatMap((feat, featIndex) =>
    [1, 2].map(index => ({
      name: 'Additional Lore', source: feat.name, level: featTakenLevel(feat), choiceIndex: index,
      choiceKey: automaticFeatChoiceKey(feat.name, 'Additional Lore', `${feat.slot ?? `unslotted-${featIndex}`}:${index}`),
    })))
}

function fieldAgentAdditionalLoreGrants(c: Character, entries?: ContentEntry[]) {
  if (!entries || !c.systems.includes('sf2e')) return []
  return activeFeatsNamed(c, 'Starfinder Field Agent Dedication').flatMap(feat => {
    const choice = c.automaticFeatChoices?.[automaticFeatChoiceKey(feat.name, 'Lore Skill')]?.trim()
    const prior = { ...c, feats: c.feats.filter(candidate => candidate.name !== feat.name) }
    if (!choice || (ranksAt(prior, entries, featTakenLevel(feat))['Starfinder Lore'] ?? 0) < 1) return []
    const lore = /\s+lore$/i.test(choice) ? choice.replace(/\s+lore$/i, ' Lore') : `${choice} Lore`
    return [{ name: c.lores.find(existing => existing.name.toLowerCase() === lore.toLowerCase())?.name ?? lore,
      source: feat.name }]
  })
}

// Automatically advancing Lore skills, including ancestry-specific grants.
export const featLores = (c: Character, entries: ContentEntry[]) => [...new Set([
  ...dongunEducationLores(c),
  ...(c.systems.includes('pf2e') && c.background === 'Pathfinder Hopeful' ? ['Pathfinder Society Lore'] : []),
  ...(c.systems.includes('pf2e') && c.background === 'Returned' && c.level >= 1 ? ['Boneyard Lore'] : []),
  ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Mission Briefing').length ? ['Mission Lore'] : []),
  ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Xenogourmand').length ? ['Cooking Lore'] : []),
  ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Starfinder Field Agent Dedication').length
    ? ['Starfinder Lore'] : []),
  ...fieldAgentAdditionalLoreGrants(c, entries).map(grant => grant.name),
  ...damayaSelfPerfectionLoreGrants(c).flatMap(grant => {
    const choice = c.automaticFeatChoices?.[grant.choiceKey]?.trim()
    return choice ? [/\s+lore$/i.test(choice) ? choice.replace(/\s+lore$/i, ' Lore') : `${choice} Lore`] : []
  }),
  ...(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Nephilim Lore').length
    ? [nephilimLineageLore(c, entries) ?? c.automaticFeatChoices?.[automaticFeatChoiceKey('Nephilim Lore', 'Additional Lore')]]
      .flatMap(choice => choice?.trim() ? [/\s+lore$/i.test(choice.trim()) ? choice.trim().replace(/\s+lore$/i, ' Lore') : `${choice.trim()} Lore`] : [])
    : []),
  ...featData({ ...c, feats: c.feats.filter((feat) => featTakenLevel(feat) <= c.level) }, entries, 'grants_lore')
    .filter(grant => grant.source !== 'Dwarven Lore').map((g) => g.value),
  ...ancestralSkillLores(c, entries),
  ...(c.feats.some(feat => feat.name === 'Dwarven Lore' && featTakenLevel(feat) <= c.level) ? ['Dwarven Lore'] : []),
  ...Object.entries(ANCESTRY_LORE_GRANTS).flatMap(([name, grant]) =>
    activeFeatsNamed(c, name).length ? [grant.lore] : []),
  ...c.feats.flatMap(feat => feat.name !== 'Dwarven Lore' && featTakenLevel(feat) <= c.level
    ? [ancestryLoreGrant(c, entries, feat.name)?.lore].filter((lore): lore is string => !!lore) : []),
  ...c.feats.flatMap(feat => {
    const lore = feat.name === 'Clan Lore' && feat.choice && featTakenLevel(feat) <= c.level
      ? CLAN_LORE_OPTIONS[feat.choice]?.lore : undefined
    return lore ? [`${lore} Lore`] : []
  }),
  ...c.feats.flatMap(feat => feat.name === 'Knowledge Of The Realm Before' && feat.choice && featTakenLevel(feat) <= c.level
    ? [feat.choice] : []),
  ...c.feats.flatMap(feat => feat.name === 'Lizardfolk Lore' && featTakenLevel(feat) <= c.level
    ? [lizardfolkLoreSelection(feat).lore].filter((lore): lore is string => !!lore) : []),
  ...[...activeFeatsNamed(c, 'Additional Lore'),
    ...(c.systems.includes('pf2e') ? activeFeatsNamed(c, 'Gnome Obsession') : []),
    ...(c.systems.includes('sf2e') ? activeFeatsNamed(c, 'Historian') : [])].flatMap((feat) => {
    const choice = feat.choice?.trim()
    return choice ? [/\s+lore$/i.test(choice) ? choice.replace(/\s+lore$/i, ' Lore') : `${choice} Lore`] : []
  }),
  ...characterHeritages(c, entries).flatMap(heritage => {
    if (!String(heritage.data.grants_heritage_feats ?? '').split(';').includes('Additional Lore')) return []
    const choice = c.automaticFeatChoices?.[automaticFeatChoiceKey(heritage.name, 'Additional Lore')]?.trim()
    return choice ? [/\s+lore$/i.test(choice) ? choice.replace(/\s+lore$/i, ' Lore') : `${choice} Lore`] : []
  }),
])]

const CLAN_LORE_OPTIONS: Record<string, { hilt: 'Goldhilt' | 'Steelhilt' | 'Ironhilt'; skills: [string, string]; lore: string }> = {
  Aringeld: { hilt: 'Steelhilt', skills: ['Diplomacy', 'Society'], lore: 'Mercantile' },
  Breakiron: { hilt: 'Steelhilt', skills: ['Crafting', 'Survival'], lore: 'Alchemy' },
  Ertubur: { hilt: 'Steelhilt', skills: ['Medicine', 'Religion'], lore: 'Mortuary' },
  Felltree: { hilt: 'Ironhilt', skills: ['Athletics', 'Survival'], lore: 'Lumber' },
  Firecask: { hilt: 'Goldhilt', skills: ['Crafting', 'Nature'], lore: 'Alcohol' },
  Gelderon: { hilt: 'Ironhilt', skills: ['Athletics', 'Nature'], lore: 'Farming' },
  Grimmark: { hilt: 'Steelhilt', skills: ['Crafting', 'Society'], lore: 'Architecture' },
  Ironfist: { hilt: 'Steelhilt', skills: ['Crafting', 'Medicine'], lore: 'Smelting' },
  Lasthall: { hilt: 'Ironhilt', skills: ['Society', 'Survival'], lore: 'Highhelm' },
  Molgrade: { hilt: 'Goldhilt', skills: ['Crafting', 'Thievery'], lore: 'Smithing' },
  Oriddus: { hilt: 'Goldhilt', skills: ['Religion', 'Society'], lore: 'Dwarven Pantheon' },
  Pearlcask: { hilt: 'Steelhilt', skills: ['Crafting', 'Nature'], lore: 'Aquaculture' },
  Runebinder: { hilt: 'Goldhilt', skills: ['Arcana', 'Occultism'], lore: 'Academia' },
  Stonefist: { hilt: 'Steelhilt', skills: ['Athletics', 'Intimidation'], lore: 'Warfare' },
  Tolorr: { hilt: 'Goldhilt', skills: ['Diplomacy', 'Society'], lore: 'Library' },
  Vanderholl: { hilt: 'Ironhilt', skills: ['Athletics', 'Crafting'], lore: 'Labor' },
}

export const CLAN_LORES = [...new Set(Object.values(CLAN_LORE_OPTIONS).map(grant => `${grant.lore} Lore`))]

export const COMMON_LORES = [...new Set([
  'Abadar', 'Erastil', 'Iomedae', 'Demon', 'Giant', 'Vampire', 'Astral Plane', 'Heaven', 'Outer Rifts',
  'Hellknights', 'Pathfinder Society', 'Absalom', 'Magnimar', 'Qadira', 'Mountain', 'River',
  ...FAVORED_TERRAINS, 'Highhelm', 'Necrovite', 'Apostae', 'Heaven',
].map(topic => `${topic} Lore`).concat(PROFESSION_LORES, CLAN_LORES))].sort((a, b) => a.localeCompare(b))

export function commonLoreOptions(deityLores: string[] = [], deity?: string) {
  return [...new Map([...COMMON_LORES, ...deityLores, ...(deity?.trim() ? [`${deity.trim()} Lore`] : [])]
    .map(lore => [lore.toLowerCase(), lore])).values()].sort((a, b) => a.localeCompare(b))
}

export function backgroundLoreChoiceOptions(background: ContentEntry, deityLores: string[] = [], deity?: string, entries: ContentEntry[] = []) {
  const field = String(background.data.skill ?? '')
  const named = backgroundLoreOptions(background)
  let options: string[]
  if (/\bterrain\b|wilderness/i.test(field)) {
    if (background.name === 'Nomad') return FAVORED_TERRAINS.map(name => `${name} Lore`)
    options = [...FAVORED_TERRAINS, 'Cave', 'Cavern', 'Hills', 'Jungle', 'River'].map(name => `${name} Lore`)
    if (/settlement/i.test(field)) options.push('Absalom Lore', 'Katapesh Lore', 'Kenabres Lore', 'Kyonin Lore', 'Magnimar Lore')
  } else if (/\b(?:city|cities|settlement)\b/i.test(field)) {
    options = ['Absalom Lore', 'Katapesh Lore', 'Kenabres Lore', 'Kyonin Lore', 'Magnimar Lore']
  } else if (/\b(?:deity|deities|god|religion|cult|philosophy)\b/i.test(field)) {
    options = [...deityLores, ...(deity?.trim() ? [`${deity.trim()} Lore`] : []),
      ...(background.name === 'Cultist' ? catalogDeityLores(entries, background.systems) : [])]
  } else if (/\bplane\b/i.test(field)) {
    options = ['Astral Plane Lore', 'Heaven Lore', 'Outer Rifts Lore']
  } else if (/\banimal\b/i.test(field)) {
    options = ['Avian Lore', 'Canine Lore', 'Equine Lore', 'Feline Lore', 'Pachyderm Lore']
  } else if (/\b(?:profession|labor|workplace|duties|act|food|drink)\b/i.test(field)) {
    options = /\b(?:food|drink)\b/i.test(field)
      ? PROFESSION_LORES.filter(lore => /^(?:Alcohol|Baking|Brewing|Butchering|Cooking|Distilling|Tea) Lore$/.test(lore))
      : PROFESSION_LORES
  } else if (/\bplanet\b/i.test(field)) {
    options = ['Aballon Lore', 'Apostae Lore', 'Bretheda Lore', 'Liavara Lore']
  } else if (/(?:^|,)\s*Lore\s*(?:,|$)/i.test(field)
    || /\b(?:your choice|your choosing|former life|own way|field of research|subject of study)\b/i.test(field)) {
    options = commonLoreOptions()
  } else {
    options = []
  }
  return [...new Map([...named, ...options].map(lore => [lore.toLowerCase(), lore])).values()]
    .sort((a, b) => a.localeCompare(b))
}

export function clanLoreLabel(clan: string) {
  const grant = CLAN_LORE_OPTIONS[clan]
  return grant ? `${grant.hilt}, ${clan}: ${[...grant.skills, `${grant.lore} Lore`].join(', ')}` : clan
}

function lizardfolkLoreSelection(feat: Character['feats'][number]) {
  const [skill, variantLore] = (feat.choice ?? '').split(', ')
  const lore = variantLore ?? feat.replacements?.[0]?.trim().replace(/\s+lore$/i, ' Lore')
  return {
    skill: ['Nature', 'Occultism'].includes(skill) ? skill : undefined,
    lore: ['Astrology Lore', 'Lizardfolk Lore'].includes(lore ?? '') ? lore : undefined,
  }
}

export function normalizeConditionalSkillChoices(c: Character, entries: ContentEntry[]): Character {
  const picks = [...(c.skillPicks ?? [])]
  const lores = [...c.lores]
  let automaticFeatChoices = c.automaticFeatChoices
  let changed = false
  const add = (skill: string) => {
    if (!picks.includes(skill)) picks.push(skill)
    if (/\s+lore$/i.test(skill) && !lores.some(lore => lore.name === skill)) lores.push({ name: skill, rank: 0 })
    changed = true
  }
  if (isSkilledHuman(c) && c.skilledHumanSkill) add(c.skilledHumanSkill)
  const feats = c.feats.map((feat, index) => {
    if (featTakenLevel(feat) > c.level) return feat
    if (feat.name === 'Quah Bond' && feat.choice?.includes(' - ')) {
      const alternate = quahBondSkill(c, entries, index)
      const quah = feat.choice.split(' - ')[0]
      if (alternate) {
        add(alternate)
        return { ...feat, choice: quah }
      }
    }
    const keep = feat.name === 'Lizardfolk Lore' ? 1 : 0
    if ((feat.replacements?.length ?? 0) > keep) {
      const skills = statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name)
      feat.replacements?.slice(keep).forEach(skill => { if (skills.includes(skill)) add(skill) })
      changed = true
      feat = { ...feat, replacements: keep && feat.replacements?.[0] ? [feat.replacements[0]] : undefined }
    }
    if (![...SKILLS_TAB_ANCESTRY_GRANTS, 'Eye for Treasure', 'Expressive Face', "Officer's Medical Training"].includes(feat.name)
      || !feat.choice || !featChoiceOptions(feat.name, c, entries, feat.slot ?? '', index)?.includes(feat.choice)) return feat
    add(feat.choice)
    return { ...feat, choice: undefined }
  })
  const warmaskIndex = c.feats.findIndex(feat => feat.name === 'Orc Warmask' && featTakenLevel(feat) <= c.level)
  let warmask = c.warmask
  const alternate = warmask?.alternateSkill
  if (alternate && warmaskAlternateSkills(c, entries, warmaskIndex).includes(alternate)) {
    add(alternate)
    warmask = { ...warmask, alternateSkill: undefined }
  }
  return changed ? { ...c, feats, warmask, skillPicks: picks, lores, automaticFeatChoices,
    ...(isSkilledHuman(c) ? { skilledHumanSkill: undefined } : {}) } : c
}

export function ancestralSkills(c: Character, entries: ContentEntry[], selections = activeFeatsNamed(c, 'Ancestral Skills')) {
  const skills = new Set(selections.flatMap(selection => {
    const source = selectedFeatEntry(c, entries, selection.name, selection.sourceId)
    if (!source?.traits.some(trait => ancestryFeatTraits(c).includes(trait.toLowerCase()))) return []
    const options = /Option\(s\):\s*([^\n]+)/i.exec(source?.description ?? '')?.[1] ?? ''
    return tokens(options || source?.data.skill)
  }))
  return statDefs(c).filter(stat => stat.kind === 'skill' && skills.has(stat.name)).map(stat => stat.name)
}

function ancestralSkillLores(c: Character, entries: ContentEntry[], selections = activeFeatsNamed(c, 'Ancestral Skills')) {
  return selections.flatMap(selection => {
    const source = selectedFeatEntry(c, entries, selection.name, selection.sourceId)
    const ancestry = source?.traits.find(trait => ancestryFeatTraits(c).includes(trait.toLowerCase()))
      ?? (!source && !selection.sourceId ? c.ancestry : undefined)
    if (!ancestry) return []
    const choice = c.automaticFeatChoices?.[automaticFeatChoiceKey('Ancestral Skills', 'Additional Lore')]
    if (getSettings().ysokiAncestralLorePlaces && c.systems.includes('sf2e')
      && ancestry.toLowerCase() === 'ysoki' && choice && ['Ysoki', 'Akiton', 'Golarion', 'Absalom Station'].includes(choice)) {
      return [`${choice} Lore`]
    }
    return [`${titleCase(ancestry)} Lore`]
  })
}

export function deityGrantedLores(c: Character) {
  const deity = c.deity?.trim()
  return getSettings().deityLore && deity ? [`${deity} Lore`] : []
}

export function deityLabel(deity: ContentEntry) {
  const epithet = deity.name === 'Lao Shu Po' && deity.source === 'official' ? 'Grandmother Rat'
    : deity.name === 'Norgorber' && deity.source === 'official' ? 'Father Skinsaw' : deity.data.epithet
  return typeof epithet === 'string' && epithet.trim()
    ? `${deity.name}, ${epithet.trim().replace(/^The /, 'the ')}`
    : deity.name
}

export function trainedFeatLores(c: Character, entries?: ContentEntry[]) {
  return [
    ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Corpsefolk Lore').length
      ? [{ name: 'Undead Lore', source: 'Corpsefolk Lore' }] : []),
    ...(c.systems.includes('pf2e') ? activeFeatsNamed(c, 'Pathfinder Agent Dedication').map(feat =>
      ({ name: 'Pathfinder Lore', source: feat.name })) : []),
    ...(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Embodied Legionary Subjectivity').length
      ? [{ name: 'Warfare Lore', source: 'Embodied Legionary Subjectivity' }] : []),
    ...(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Underworld Investigator').length
      ? [{ name: 'Underworld Lore', source: 'Underworld Investigator' }] : []),
    ...(c.systems.includes('sf2e') ? activeFeatsNamed(c, 'Experienced Laborer').flatMap(feat => {
      const choice = feat.choice?.trim().replace(/\s+/g, ' ')
      if (!choice || /^lore$/i.test(choice)) return []
      const lore = /\s+lore$/i.test(choice) ? choice.replace(/\s+lore$/i, ' Lore') : `${choice} Lore`
      return [{ name: c.lores.find(existing => existing.name.toLowerCase() === lore.toLowerCase())?.name ?? lore, source: feat.name }]
    }) : []),
    ...fieldAgentAdditionalLoreGrants(c, entries),
  ]
}

export function chosenLoreFeats(c: Character) {
  return c.feats.flatMap((feat, index) => {
    if (featTakenLevel(feat) > c.level) return []
    if (feat.name === 'Additional Lore'
      || c.systems.includes('sf2e') && ['Experienced Laborer', 'Historian'].includes(feat.name)
      || c.systems.includes('pf2e') && feat.name === 'Gnome Obsession') return [{ feat, index }]
    return []
  })
}

export const SIMPLE_LORE_REPLACEMENT_FEATS = ['Halfling Lore', 'Pahtra Lore', 'Kasatha Lore']
const ANCESTRY_LORE_GRANTS: Record<string, { skills: string[]; lore: string }> = {
  "Grandmother's Lore": { skills: ['Deception', 'Thievery'], lore: 'Lao Shu Po Lore' },
  'Ysoki Lore': { skills: ['Acrobatics', 'Stealth'], lore: 'Ysoki Lore' },
  'Orc Lore': { skills: ['Athletics', 'Survival'], lore: 'Orc Lore' },
}
const ANCESTRY_SKILL_ONLY_GRANTS: Record<string, string[]> = {
  'Tinkering Fingers': ['Crafting'],
  'Natural Performer': ['Performance'],
  'Extended Family': ['Diplomacy'],
  'X-hat Firewalker Frame': ['Computers'],
  'Subtle Cyborg': ['Deception'],
  'Pick On Someone My Size': ['Intimidation'],
  'Knowledge Of The Realm Before': ['Nature', 'Stealth'],
  'Vent Crawler': ['Acrobatics'],
  'Vandal': ['Thievery'],
  'Bouncy Goblin': ['Acrobatics'],
  'Extra Squishy': ['Acrobatics'],
  'Embodied Legionary Subjectivity': ['Arcana', 'Athletics'],
}
function ancestryLoreGrant(c: Character, entries: ContentEntry[], name: string) {
  if (ANCESTRY_LORE_GRANTS[name]) return ANCESTRY_LORE_GRANTS[name]
  if (name === 'Dwarven Lore') return { skills: ['Crafting', 'Religion'], lore: 'Dwarven Lore' }
  if (!name.endsWith(' Lore') || name === 'Clan Lore' || name === 'Additional Lore' || name === 'Lizardfolk Lore' || name === 'Nephilim Lore') return undefined
  const source = selectedFeatEntry(c, entries, name)
  const text = source?.description ?? ''
  const skillsText = /(?:trained proficiency rank in|become trained in|you're trained in)\s+([^.]+)/i.exec(text)?.[1]
  const lore = /additional lore (?:general )?feat for\s+([a-z][\w' -]*? lore)\b/i.exec(text)?.[1]
  if (!skillsText || !lore) return undefined
  const skills = statDefs(c).filter(stat => stat.kind === 'skill'
    && new RegExp(`\\b${stat.name}\\b`, 'i').test(skillsText)).map(stat => stat.name)
  return skills.length ? { skills, lore } : undefined
}
const rankDependentFeats = new Set(['Quah Bond', 'Dwarven Lore', 'Clan Lore', 'Lizardfolk Lore', 'Nephilim Lore', 'Munitions Crafter', 'Eye for Treasure', 'Expressive Face', "Stonemason's Eye", "Officer's Medical Training", 'Rat Retinal HUD', ...Object.keys(ANCESTRY_LORE_GRANTS), ...Object.keys(ANCESTRY_SKILL_ONLY_GRANTS)])

function skillTrainingSkills(c: Character, entries: ContentEntry[]) {
  const skills = new Set(statDefs(c).filter((stat) => stat.kind === 'skill').map((stat) => stat.name))
  const trained = activeFeatsNamed(c, 'Skill Training').flatMap((feat) => feat.choice && skills.has(feat.choice) ? [feat.choice] : [])
  c.feats.forEach((feat, index) => {
    if (feat.name !== 'Rogue Dedication' || !c.systems.includes('pf2e') || featTakenLevel(feat) > c.level) return
    trained.push(...rogueDedicationSkillOptions(c, entries, index, featTakenLevel(feat)))
  })
  c.feats.forEach((feat, index) => {
    if (feat.name !== 'Quah Bond') return
    const skill = quahBondSkill(c, entries, index)
    if (skill) trained.push(skill)
  })
  c.feats.forEach((feat, index) => {
    if (!c.systems.includes('sf2e') || feat.name !== 'Mutantest Goblin'
      || feat.choice !== 'Chromatophores' || featTakenLevel(feat) > c.level) return
    const ranks = ancestrySkillBefore(c, entries, index)
    const automaticRanks = ancestrySkillBefore({ ...c, skillPicks: [] }, entries, index)
    if (!automaticRanks.Stealth) trained.push('Stealth')
    else {
      const choice = c.automaticFeatChoices?.[mutantestSkillChoiceKey(feat, index)]
      if (choice && skills.has(choice) && !ranks[choice]) trained.push(choice)
    }
  })
  c.feats.forEach((feat, index) => {
    const grant = ancestrySkillGrant(c, entries, feat.name)
    if (!grant || featTakenLevel(feat) > c.level) return
    if (SKILLS_TAB_ANCESTRY_GRANTS.includes(feat.name) && !feat.choice) {
      trained.push(grant.skill)
      return
    }
    const ranks = ancestrySkillBefore(c, entries, index)
    if (!ranks[grant.skill]) trained.push(grant.skill)
    else if (feat.choice && skills.has(feat.choice) && !ranks[feat.choice]) trained.push(feat.choice)
  })
  c.feats.forEach((feat, index) => {
    if (featTakenLevel(feat) > c.level || !rankDependentFeats.has(feat.name) && !ancestryLoreGrant(c, entries, feat.name)) return
    const simpleSkills = feat.name === 'Dwarven Lore' || feat.name === 'Lizardfolk Lore' || feat.name === 'Nephilim Lore' || SIMPLE_LORE_REPLACEMENT_FEATS.includes(feat.name) ? undefined
      : ancestryLoreGrant(c, entries, feat.name)?.skills ?? ANCESTRY_SKILL_ONLY_GRANTS[feat.name]
    if (simpleSkills && feat.name !== 'Pick On Someone My Size') {
      trained.push(...simpleSkills)
      return
    }
    const ranks = ancestrySkillBefore(c, entries, index)
    if (simpleSkills) {
      if (feat.name !== 'Pick On Someone My Size' || !ranks.Intimidation) trained.push(...simpleSkills)
    } else if (feat.name === 'Dwarven Lore' || feat.name === 'Clan Lore' || SIMPLE_LORE_REPLACEMENT_FEATS.includes(feat.name)) {
      const baseSkills = feat.name === 'Dwarven Lore' ? ['Crafting', 'Religion']
        : SIMPLE_LORE_REPLACEMENT_FEATS.includes(feat.name) ? ancestryLoreGrant(c, entries, feat.name)?.skills ?? []
          : CLAN_LORE_OPTIONS[feat.choice ?? '']?.skills ?? []
      for (const skill of baseSkills) if (!(ranks[skill] ?? 0)) trained.push(skill)
    } else if (feat.name === 'Lizardfolk Lore') {
      for (const skill of ['Survival', lizardfolkLoreSelection(feat).skill ?? '']) {
        if (['Survival', 'Nature', 'Occultism'].includes(skill) && !(ranks[skill] ?? 0)) trained.push(skill)
      }
    } else if (feat.name === 'Nephilim Lore' && c.systems.includes('pf2e')) {
      for (const skill of ['Religion', feat.choice ?? '']) {
        if (['Religion', 'Diplomacy', 'Intimidation'].includes(skill) && !(ranks[skill] ?? 0)) trained.push(skill)
      }
    } else if (feat.name === 'Munitions Crafter' && !(ranks.Crafting ?? 0)) {
      trained.push('Crafting')
    } else if (feat.name === 'Expressive Face') {
      const skill = (ranks.Diplomacy ?? 0) > 0 && feat.choice ? feat.choice : 'Diplomacy'
      if (skill && skills.has(skill) && !(ranks[skill] ?? 0)) trained.push(skill)
    } else if (feat.name === 'Eye for Treasure') {
      const skill = (ranks.Crafting ?? 0) > 0 && feat.choice ? feat.choice : 'Crafting'
      if (skill && skills.has(skill) && !(ranks[skill] ?? 0)) trained.push(skill)
    } else if (feat.name === "Officer's Medical Training") {
      if (!(ranks.Medicine ?? 0) || !feat.choice) trained.push('Medicine')
      else if (featChoiceOptions(feat.name, c, entries, feat.slot ?? '', index)?.includes(feat.choice)) trained.push(feat.choice)
    } else if (feat.name === 'Rat Retinal HUD' && !(ranks.Computers ?? 0)) {
      trained.push('Computers')
    } else if (feat.name === "Stonemason's Eye" && !(ranks.Crafting ?? 0)) trained.push('Crafting')
  })
  if (activeFeatsNamed(c, 'Beast Trainer').length) trained.push('Nature')
  const bloodrager = bloodragerSkill(c)
  if (bloodrager) trained.push(bloodrager)
  const warmask = warmaskSource(c)
  if (warmask) {
    const index = c.feats.findIndex(feat => feat.name === 'Orc Warmask' && featTakenLevel(feat) <= c.level)
    const alternate = c.warmask?.alternateSkill
    if (alternate && warmaskAlternateSkills(c, entries, index).includes(alternate)) trained.push(alternate)
    else trained.push(warmask.skill)
  }
  for (const feat of activeFeatsNamed(c, 'Hold Mark')) {
    const skill = HOLD_MARK_SKILLS[feat.choice ?? '']
    if (skill) trained.push(skill)
  }
  return trained
}

function limitedTelepathy(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('sf2e') || c.level < 1 || c.heritage === 'Static Mind Lashunta') return undefined
  const heritages = new Set([c.heritage, ...characterHeritages(c, entries).map(heritage => heritage.name)])
  let telepathy: { feet: number; source: string } | undefined
  if (mutantestMutation(c, 'Limited Telepathy')) telepathy = { feet: 15, source: 'Mutantest Goblin' }
  if (testSubjectAdaptation(c) === 'Psychic Augmentation') telepathy = { feet: 30, source: 'Test-Subject Ysoki' }
  if ((!telepathy || telepathy.feet < 30) && c.augmentations?.some(augmentation => /^Telepathy Node$/i.test(augmentation.name.trim()))) {
    telepathy = { feet: 30, source: 'Telepathy Node' }
  }
  for (const heritage of ['Asanan Elf', 'Damai Human', 'Psychic Binnaquid']) {
    if (heritages.has(heritage)) telepathy = { feet: 30, source: heritage }
  }
  if (['Lashunta', 'Shirren', 'Formian', 'Orocoran', 'Urog', 'Worlanisi', 'Mecenaic'].includes(c.ancestry ?? '')
    && !(c.ancestry === 'Worlanisi' && heritages.has('Luckless Worlanisi'))) {
    telepathy = heritages.has('Ascendant Psychic Lashunta')
      ? { feet: 120, source: 'Ascendant Psychic Lashunta' } : { feet: 30, source: c.ancestry! }
  }
  for (const feat of ['Super Soul!', "Yaraesa's Antennae"]) {
    if ((!telepathy || telepathy.feet < 30) && activeFeatsNamed(c, feat).length) telepathy = { feet: 30, source: feat }
  }
  if (activeFeatsNamed(c, 'Eyeswide Detective Dedication').length) {
    telepathy = telepathy ? { feet: telepathy.feet + 30, source: `${telepathy.source}, Eyeswide Detective Dedication` }
      : { feet: 30, source: 'Eyeswide Detective Dedication' }
  }
  return telepathy
}

export function melodicAdaptationRank(level: number) {
  const rank = level >= 17 ? 4 : level >= 13 ? 3 : 1
  return getSettings().innateAutoHeighten ? Math.max(rank, Math.min(10, Math.ceil(level / 2))) : rank
}

// Senses from the ancestry and from feats
export function senses(c: Character, entries: ContentEntry[]) {
  const ancestry = byName(entries, 'ancestry', c.ancestry)?.data.vision
  const out = typeof ancestry === 'string' && ancestry ? [{ value: ancestry, source: c.ancestry }] : []
  const addVision = (value: string, source: string) => {
    if (!out.some((sense) => sense.value.toLowerCase() === value.toLowerCase())) out.push({ value, source })
  }
  const senseArmor = wornArmor(c, entries)
  if (senseArmor && armorEntry(c, entries, senseArmor.name, senseArmor.id)?.data.named_armor_source === 'Moonlit Chain')
    addVision('Low-light vision (moonlight only)', 'Moonlit Chain')
  const form = activeBattleForm(c, entries)
  if (form) {
    if (form.source !== 'Invoke the Leviathan') addVision('Low-light vision', form.source)
    for (const sense of form.senses) addVision(sense, form.source)
  }
  for (const heritage of characterHeritages(c, entries)) {
    const vision = heritage.data.grants_vision ?? heritage.data.vision
    if (typeof vision === 'string' && vision) addVision(vision, heritage.name)
    else if (heritage.name === 'Cavern Elf') addVision('Darkvision', heritage.name)
    for (const sense of tokens(heritage.data.grants_senses)) addVision(sense, heritage.name)
  }
  if (activeFeatsNamed(c, 'Arcane Eye').length) addVision('Darkvision', 'Arcane Eye')
  if (c.systems.includes('pf2e') && activeFeatsNamed(c, 'Deepvision').length) addVision('Darkvision', 'Deepvision')
  if (activeFeatsNamed(c, 'Nightvision Adaptation').length) addVision('Darkvision', 'Nightvision Adaptation')
  if (activeFeatsNamed(c, 'Stalking Feline Mask').length) {
    const darkvision = out.findIndex(sense => sense.value.toLowerCase() === 'darkvision')
    if (darkvision >= 0) out.splice(darkvision, 1)
    addVision('Greater Darkvision', 'Stalking Feline Mask')
  }
  if (c.systems.includes('pf2e') && c.equipment.some(item => item.qty > 0 && item.name === 'Echo Receptors'))
    addVision('Echolocation (precise) 40 feet', 'Echo Receptors')
  if (['Sense Ki', 'Sense Qi'].some(name => activeFeatsNamed(c, name).length)) addVision('Lifesense (imprecise) 30 feet', 'Sense Ki')
  if (activeFeatsNamed(c, 'Necromantic Lifesense').length) addVision('Lifesense (imprecise) 30 feet', 'Necromantic Lifesense')
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Undead Senses').length) {
    const improved = activeFeatsNamed(c, 'Improved Undead Senses').length > 0
    addVision(`Lifesense (${improved ? 'precise) 60' : 'imprecise) 10'} feet`,
      improved ? 'Improved Undead Senses' : 'Undead Senses')
  }
  if (/^Pharasma$/i.test(c.deity ?? '') && hasSpiralAthame(c, entries, true))
    addVision('Lifesense (imprecise) 60 feet', 'Spiral Athame')
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Electromagnetic Whiskers').length) {
    addVision('Electromagnetic sense (imprecise) 15 feet', 'Electromagnetic Whiskers')
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Vibration Whiskers').length) {
    addVision('Motion Sense (imprecise) 30 feet', 'Vibration Whiskers')
  }
  if (c.systems.includes('pf2e') && activeFeatsNamed(c, 'Uncanny Awareness').some(feat =>
    feat.sourceId ? feat.sourceId === 'feat-2524' || selectedFeatEntry(c, entries, feat.name, feat.sourceId)?.systems.includes('pf2e')
      : ancestryFeatTraits(c).includes('fleshwarp'))) {
    addVision('Motion Sense (imprecise) 30 feet', 'Uncanny Awareness')
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Sensitive Antennae').length) {
    addVision(`Thoughtsense (${c.level >= 9 ? 'imprecise' : 'vague'}) 30 feet`, 'Sensitive Antennae')
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Melodic Adaptation').length) {
    const rank = melodicAdaptationRank(c.level)
    addVision(`Detect magic (30-foot emanation, rank ${rank})`, 'Melodic Adaptation')
  }
  if (activeFeatsNamed(c, 'Soulsight').length) addVision('Spiritsense (imprecise) 60 feet', 'Soulsight')
  if (activeFeatsNamed(c, 'Apparition Sense').length) addVision('Apparition sight (imprecise) 30 feet', 'Apparition Sense')
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Blood Sense').length) {
    addVision('Blood sense (imprecise) 30 feet', 'Blood Sense')
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Seismic Sensitivity').length) {
    const improved = activeFeatsNamed(c, 'Improved Seismic Sensitivity').length > 0
    addVision(`Tremorsense (imprecise) ${improved ? 120 : 30} feet`,
      improved ? 'Seismic Sensitivity, Improved Seismic Sensitivity' : 'Seismic Sensitivity')
  }
  if (c.systems.includes('sf2e')) {
    for (const augmentation of c.augmentations ?? []) {
      const match = /^Tremor Soles(?:\s*\((Commercial|Tactical)\))?$/i.exec(augmentation.name.trim())
      if (match) addVision(`Tremorsense (${match[1]?.toLowerCase() === 'tactical' ? 'precise' : 'imprecise'}) 30 feet`, augmentation.name)
    }
  }
  if (isFeatEffectActive(c, 'Briny Beverage')) addVision('Wavesense (imprecise) 20 feet', 'Briny Beverage')
  if (hasDivineIntercession(c, 'Asmodeus', 'moderate-boon')) addVision('Darkvision', 'Asmodeus (Moderate Boon)')
  if (activeFeatsNamed(c, "Jotun's Eyes").length) addVision('Darkvision', "Jotun's Eyes")
  if (ancestryFeatTraits(c).includes('dwarf') && carriedWeapons(c, entries).some(weapon => weaponHeld(c, entries, weapon)
    && weaponEntry(entries, weapon.name, weapon.id)?.data.named_weapon_source === 'Axe of the Dwarven Lords')) {
    addVision('Greater Darkvision', 'Axe of the Dwarven Lords')
  }
  if (c.systems.includes('sf2e')) {
    const native: Record<string, string> = {
      Maraquoi: 'Dermal Hearing (imprecise) 30 feet',
      Moyishuu: 'Emotionsense (imprecise) 20 feet',
      Talphi: 'Scent (imprecise) 30 feet',
      Pahtra: 'Darkvision',
    }
    if (c.ancestry && native[c.ancestry]) addVision(native[c.ancestry], c.ancestry)
    if (c.ancestry === 'Ysoki' && c.heritage === 'Longsnout Ysoki') addVision('Scent (imprecise) 30 feet', c.heritage)
    if (c.ancestry === 'Ysoki' && c.heritage === 'Deep Ysoki'
      || c.ancestry === 'Vesk' && c.heritage === 'Nightstalker Vesk') addVision('Darkvision', c.heritage!)
    if (c.ancestry === 'Fonqugon' && c.heritage && /^Acid Quake(?: Fonqugon)?$/i.test(c.heritage)) {
      addVision('Tremorsense (imprecise) 15 feet', c.heritage)
    }
  }
  const hasVision = (value: string) => out.some((sense) => sense.value.toLowerCase().includes(value))
  const explicitVision = ['Acute Vision', 'Nocturnal Senses', 'Superior Sight', 'Adaptive Visual Receptors', 'Sensitive Antennae',
    'Seismic Sensitivity', 'Improved Seismic Sensitivity']
  const passive = { ...c, feats: c.feats.filter((feat) => featTakenLevel(feat) <= c.level && !explicitVision.includes(feat.name)) }
  for (const grant of featData(passive, entries, 'grants_vision')) addVision(grant.value, grant.source)
  const telepathy = limitedTelepathy(c, entries)
  if (telepathy) {
    const distantCount = activeFeatsNamed(c, 'Distant Telepath').length
    const distant = getSettings().singleDistantTelepath ? Math.min(1, distantCount) : distantCount
    addVision(`Limited Telepathy ${telepathy.feet + 15 * distant} feet`,
      `${telepathy.source}${distant ? ', Distant Telepath' : ''}`)
  }
  if (activeFeatsNamed(c, 'Defy the Darkness').length) {
    const darkvision = out.findIndex((sense) => sense.value.toLowerCase() === 'darkvision')
    if (darkvision >= 0) out.splice(darkvision, 1)
    addVision('Greater Darkvision', 'Defy the Darkness')
  }
  for (const name of ['Celestial Form', 'Fiendish Form']) {
    if (activeFeatsNamed(c, name).length && !hasVision('darkvision')) addVision('Darkvision', name)
  }
  const features = activeAnimalFeatures(c, entries)
  for (const vision of [
    ...(features.includes('Cat Eyes') ? ['Low-Light Vision'] : []),
    ...(features.includes('Owl Eyes') ? ['Darkvision'] : []),
  ]) {
    addVision(vision, 'Animal Feature')
  }
  if (activeFeatsNamed(c, 'Superior Sight').length && !hasVision('darkvision')) {
    addVision(hasVision('low-light vision') ? 'Darkvision' : 'Low-Light Vision', 'Superior Sight')
  }
  for (const _feat of activeFeatsNamed(c, 'Adaptive Visual Receptors').slice(0, 2)) {
    if (!hasVision('darkvision')) addVision(hasVision('low-light vision') ? 'Darkvision' : 'Low-Light Vision', 'Adaptive Visual Receptors')
  }
  const addScent = (feet: number, source: string) => {
    if (out.some(sense => /^Scent \(precise\) \d+ feet$/i.test(sense.value))) return
    const existing = out.find((sense) => /^Scent \(imprecise\) \d+ feet$/i.test(sense.value))
    if (existing && Number(/\d+/.exec(existing.value)?.[0]) >= feet) return
    const grant = { value: `Scent (imprecise) ${feet} feet`, source }
    if (existing) Object.assign(existing, grant)
    else out.push(grant)
  }
  if (activeFeatsNamed(c, 'Vigilant Mask').length) {
    const preciseScent = out.find(sense => /^Scent \(precise\) \d+ feet$/i.test(sense.value))
    if (preciseScent) {
      const feet = Number(/\d+/.exec(preciseScent.value)?.[0] ?? 0)
      Object.assign(preciseScent, { value: `Scent (precise) ${feet + 60} feet`,
        source: `${preciseScent.source}, Vigilant Mask` })
    } else addVision('Scent (precise) 60 feet', 'Vigilant Mask')
  }
  if (isSpellActive(c, entries, 'Keen Smell')) addScent(c.level >= 5 ? 60 : 30, 'Keen Smell')
  if (activeFeatsNamed(c, 'Enhanced Olfactory System').length) addScent(30, 'Enhanced Olfactory System')
  for (const [index, feat] of c.feats.entries()) {
    if (feat.name !== 'Enhanced Senses' || featTakenLevel(feat) > c.level) continue
    const choice = enhancedSensesChoice(c, entries, index)
    const match = /^(precise|imprecise) (.+)$/i.exec(choice ?? '')
    if (!match) continue
    const precision = match[1].toLowerCase()
    const name = match[2]
    const sense = out.filter(sense => sense.value.toLowerCase().startsWith(`${name.toLowerCase()} (${precision}) `)
      && /\d+ feet$/i.test(sense.value))
      .sort((a, b) => Number(/\d+/.exec(b.value)?.[0]) - Number(/\d+/.exec(a.value)?.[0]))[0]
    if (sense) {
      const feet = Number(/\d+/.exec(sense.value)?.[0])
      Object.assign(sense, { value: `${name} (${precision}) ${feet + (precision === 'precise' ? 10 : 30)} feet`,
        source: `${sense.source}, Enhanced Senses` })
    }
  }
  if (c.raging) {
    if (activeFeatsNamed(c, 'Acute Vision').length) addVision('Darkvision', 'Acute Vision')
    if (activeFeatsNamed(c, 'Acute Scent').length) addScent(30, 'Acute Scent')
    if (activeFeatsNamed(c, 'Nocturnal Senses').length) {
      if (hasVision('low-light vision')) addVision('Darkvision', 'Nocturnal Senses')
      if (hasVision('scent (imprecise)')) addScent(60, 'Nocturnal Senses')
    }
  }
  return out.sort((a, b) => a.value.localeCompare(b.value))
}

const shieldFeaturesCache = new WeakMap<ContentEntry[], ContentEntry[]>()
const automaticGrantCache = new WeakMap<ContentEntry[], {
  settings: ReturnType<typeof getSettings>
  characters: WeakMap<Character, ReturnType<typeof computeAutomaticFeatGrants>>
}>()
export function automaticFeatGrants(c: Character, entries: ContentEntry[]) {
  const settings = getSettings()
  let cache = automaticGrantCache.get(entries)
  if (!cache || cache.settings !== settings) {
    cache = { settings, characters: new WeakMap() }
    automaticGrantCache.set(entries, cache)
  }
  let grants = cache.characters.get(c)
  if (!grants) cache.characters.set(c, grants = computeAutomaticFeatGrants(c, entries))
  return grants
}

function computeAutomaticFeatGrants(c: Character, entries: ContentEntry[]) {
  const grants: { name: string; source: string; level: number; choice?: string; choiceKey?: string; choiceIndex?: number }[] = []
  if (c.level >= 1 && c.systems.includes('pf2e') && c.className === 'Gunslinger') {
    const ways = [
      { name: selectedSubclass(c, entries), level: 1 },
      ...activeFeatsNamed(c, 'Versatile Gunslinger').map(feat => ({ name: feat.choice, level: featTakenLevel(feat) })),
    ]
    for (const way of ways) {
      if (way.name !== 'Way of the Ace' && way.name !== 'Way of the Balestriere') continue
      const ace = way.name === 'Way of the Ace'
      grants.push({ name: ace ? 'Paired Shots' : 'Pavise Shot', source: way.name, level: way.level })
      if (c.level >= Math.max(6, way.level))
        grants.push({ name: ace ? 'Defiant Dive' : "Shootist's Interception", source: way.name, level: Math.max(6, way.level) })
      if (!ace) grants.push({ name: 'Shield Block', source: way.name, level: way.level })
    }
  }
  for (const feat of activeFeatsNamed(c, 'Guns At Dawn')) {
    if (feat.sourceId === 'homebrew:gunslinger-guns-at-dawn')
      grants.push({ name: 'Incredible Initiative', source: feat.name, level: featTakenLevel(feat) })
  }
  if (isThaumaturge(c)) {
    grants.push({ name: 'Dubious Knowledge', source: 'Esoteric Lore', level: 1 })
    if (thaumaturgeImplements(c).includes('Shield')) grants.push({
      name: 'Shield Block', source: 'Shield Implement', level: c.thaumaturge?.implements?.indexOf('Shield') === 2 ? 15
        : c.thaumaturge?.implements?.indexOf('Shield') === 1 ? 5 : 1,
    })
  }
  for (const feat of activeFeatsNamed(c, "Thaumaturge's Investiture")) {
    if (!tokens(selectedFeatEntry(c, entries, feat.name, feat.sourceId)?.data.grants_feats).includes('Incredible Investiture'))
      grants.push({ name: 'Incredible Investiture', source: feat.name, level: featTakenLevel(feat) })
  }
  for (const feat of activeFeatsNamed(c, 'Pathfinder Agent Dedication').filter(feat => !c.feats.includes(feat))) {
    grants.push({ name: feat.name, source: c.className!, level: 2 })
  }
  for (const feat of c.systems.includes('sf2e') ? activeFeatsNamed(c, 'Mutantest Goblin') : []) {
    if (feat.choice === 'Chromatophores') grants.push({ name: 'Terrain Stalker', choice: 'Areas of bright artificial light', source: 'Mutantest Goblin', level: featTakenLevel(feat) })
    if (activeFeatsNamed(c, 'Mutanter Goblin').length)
      grants.push({ name: 'Augmented Body', source: 'Mutantest Goblin', level: Math.max(featTakenLevel(feat),
        Math.min(...activeFeatsNamed(c, 'Mutanter Goblin').map(featTakenLevel))) })
  }
  if (c.systems.includes('pf2e') && getSettings().torchGoblinScaldingSpit && isFeatEffectActive(c, 'Torch Goblin')) {
    grants.push({ name: 'Scalding Spit', source: 'Torch Goblin', level: c.level })
  }
  if (c.systems.includes('pf2e') && c.background === 'Pathfinder Hopeful') {
    grants.push({ name: 'Additional Lore', choice: 'Pathfinder Society', source: c.background, level: 1 })
  }
  if (c.systems.includes('pf2e') && c.background === 'Returned' && c.level >= 1) {
    grants.push({ name: 'Additional Lore', choice: 'Boneyard Lore', source: c.background, level: 1 })
  }
  const fieldAgentHouseRule = c.className === 'Envoy' && getSettings().envoyFieldAgent
    || c.className === 'Mystic' && getSettings().mysticFieldAgent
    || c.className === 'Mechanic' && getSettings().mechanicFieldAgent
    || c.className === 'Operative' && getSettings().operativeFieldAgent
    || c.className === 'Solarian' && getSettings().solarianFieldAgent
    || c.className === 'Soldier' && getSettings().soldierFieldAgent
    || c.className === 'Technomancer' && getSettings().technomancerFieldAgent
    || c.className === 'Witchwarper' && getSettings().witchwarperFieldAgent
  if (c.systems.includes('sf2e') && fieldAgentHouseRule && c.level >= 2
    && !c.feats.some(feat => feat.name === 'Starfinder Field Agent Dedication' && featTakenLevel(feat) <= 2)) {
    grants.push({ name: 'Starfinder Field Agent Dedication', source: c.className ?? 'Envoy', level: 2 })
  }
  if (c.systems.includes('sf2e')) for (const feat of activeFeatsNamed(c, 'Starfinder Field Agent Dedication')) {
    grants.push({ name: 'Additional Lore', choice: 'Starfinder', source: feat.name, level: featTakenLevel(feat) })
  }
  if (c.systems.includes('sf2e') && c.className === 'Envoy') {
    for (const { entry, level } of envoyLeadershipStyles(c, entries)) {
      const name = entry.data.leadership_perk_feat
      if (typeof name !== 'string' || !name) continue
      const choice = entry.data.leadership_perk_choice
      grants.push({ name, source: `${entry.name} Leadership Perk`, level,
        ...(typeof choice === 'string' && choice ? { choice } : {}) })
    }
    for (const feat of activeFeatsNamed(c, 'Effortless Influencer')) {
      for (const choice of ['Deception', 'Diplomacy', 'Intimidation']) {
        grants.push({ name: 'Assurance', choice,
          source: `Effortless Influencer (${choice})`, level: featTakenLevel(feat) })
      }
    }
  }
  if (c.className === 'Monk' && c.systems.includes('pf2e')) for (const path of MONK_PATHS) if (c.level >= path.level) {
    const key = automaticFeatChoiceKey('Monk', path.name)
    grants.push({ name: path.name, source: 'Monk', level: path.level, choiceKey: key, choice: c.automaticFeatChoices?.[key] })
  }
  if (vindicatorDeadlySimplicity(c, entries)) grants.push({ name: 'Deadly Simplicity', source: isBattleHarbinger(c, entries) ? 'Battle Harbinger' : 'Vindicator', level: 1 })
  grants.push(...damayaSelfPerfectionLoreGrants(c))
  if (c.systems.includes('pf2e')) for (const feat of activeFeatsNamed(c, 'Nephilim Lore')) {
    grants.push({ name: 'Additional Lore', source: feat.name, level: featTakenLevel(feat) })
  }
  if (c.systems.includes('sf2e')) for (const feat of activeFeatsNamed(c, 'Damaya Self-Perfection')) {
    grants.push({ name: 'Legendary Professional', source: feat.name, level: featTakenLevel(feat) })
  }
  if (c.systems.includes('pf2e') && c.className === 'Bard' && c.level >= 1) {
    const primaryMuse = selectedSubclass(c, entries)
    const muses = [
      ...(primaryMuse ? [{ name: primaryMuse, level: 1 }] : []),
      ...activeFeatsNamed(c, 'Multifarious Muse').flatMap(feat => feat.choice
        ? [{ name: feat.choice, level: featTakenLevel(feat) }] : []),
    ]
    for (const muse of new Map(muses.map(muse => [muse.name, muse])).values()) {
      const feat = entries.find(entry => entry.kind === 'subclass' && !entry.deleted
        && entry.data.class === 'Bard' && entry.name === muse.name
        && entry.systems.includes('pf2e'))?.data.grants_muse_feat
      if (typeof feat === 'string' && feat) grants.push({ name: feat, source: `${muse.name} Muse`, level: muse.level })
    }
  }
  if (c.systems.includes('pf2e') && c.className === 'Investigator' && c.level >= 1) {
    const methodologies = new Map<string, { level: number; source: string }>()
    const primary = selectedSubclass(c, entries)
    if (primary) methodologies.set(primary, { level: 1, source: `${primary} Methodology` })
    for (const feat of activeFeatsNamed(c, 'Versatile Investigator')) {
      if (feat.choice && !methodologies.has(feat.choice)) {
        methodologies.set(feat.choice, { level: featTakenLevel(feat), source: `Versatile Investigator (${feat.choice})` })
      }
    }
    for (const [methodology, grant] of methodologies) {
      for (const name of INVESTIGATOR_METHOD_FEATS[methodology] ?? []) {
        grants.push({ name, source: grant.source, level: grant.level })
      }
    }
  }
  for (const benefit of hellknightTrainingBenefits(c)) {
    if (benefit.name === 'Dedication to the Five' && benefit.choice && GODCLAW_DOMAINS.includes(benefit.choice)) {
      grants.push({ name: 'Domain Initiate', source: benefit.feat.name, level: featTakenLevel(benefit.feat), choice: benefit.choice })
    }
  }
  let shieldFeatures = shieldFeaturesCache.get(entries)
  if (!shieldFeatures) {
    shieldFeatures = entries.filter(feature => feature.kind === 'classFeature' && feature.name === 'Shield Block' && !feature.deleted)
    shieldFeaturesCache.set(entries, shieldFeatures)
  }
  const shieldBlockFeature = shieldFeatures.find(feature => feature.data.class === c.className && feature.level <= c.level
    && feature.systems.some(system => c.systems.includes(system)))
  if (isWarriorOfLegend(c)) grants.push({ name: 'Diehard', source: 'Warrior of Legend', level: 1 })
  if (isBattleHarbinger(c, entries) && c.level >= 9) grants.push({ name: 'Reactive Strike', source: 'Battle Harbinger', level: 9 })
  if (shieldBlockFeature && c.className && !isWarriorOfLegend(c)) {
    grants.push({ name: 'Shield Block', source: c.className, level: shieldBlockFeature.level })
  } else if (c.level >= 1 && c.systems.includes('pf2e') && c.className === 'Cleric'
    && selectedSubclass(c, entries) === 'Warpriest') {
    grants.push({ name: 'Shield Block', source: 'Warpriest', level: 1 })
  }
  if (isPioneerHuman(c)) grants.push({ name: 'Terrain Expertise', source: 'Pioneer Human', level: 1,
    ...(c.pioneerTerrain ? { choice: c.pioneerTerrain } : {}) })
  if (c.level >= 1 && c.systems.includes('pf2e') && c.background === 'Nomad'
    && tokens(characterBackground(entries, c)?.data.feat).includes('Assurance'))
    grants.push({ name: 'Assurance', choice: 'Survival', source: 'Nomad', level: 1 })
  if (testSubjectAdaptation(c) === 'Cybernetic Augmentation') {
    grants.push({ name: 'Assurance', choice: 'Computers', source: 'Test-Subject Ysoki', level: 1 })
  }
  const androidFeat = c.systems.includes('sf2e') && c.ancestry === 'Android' ? ({
    'Artificial Scion Android': 'Phreaker', 'Biotech Android': 'Train Animal',
    'Replicant Android': 'Favored Disguise', 'Renewed Android': 'Dubious Knowledge' } as Record<string, string>)[c.heritage ?? ''] : undefined
  if (androidFeat) grants.push({ name: androidFeat, source: c.heritage!, level: 1 })
  if (c.systems.includes('sf2e') && c.ancestry === 'Ysoki' && c.heritage === 'Tunnel Ysoki') {
    grants.push({ name: 'Quick Squeeze', source: 'Tunnel Ysoki', level: 1 })
  }
  if (c.systems.includes('sf2e') && c.ancestry === 'Ysoki' && c.heritage === 'Akitonian Ysoki'
    && [...autoClassSkills(c, entries), ...backgroundSkills(byName(entries, 'background', c.background))].includes('Crafting')) {
    grants.push({ name: 'Quick Repair', source: 'Akitonian Ysoki', level: 1 })
  }
  if (soldierStyle(c)?.name === 'Close Quarters') {
    grants.push({ name: 'Whirling Swipe', source: 'Close Quarters', level: 1 })
  }
  const memorySkill = isWitchwarper(c) && c.witchwarper?.anchor === 'Core Memories' ? c.witchwarper.coreMemorySkill : undefined
  if (memorySkill) {
    const rank = ranksAt({ ...c, witchwarper: { ...c.witchwarper, coreMemorySkill: undefined } }, entries)[memorySkill] ?? 0
    if (rank > 0) grants.push({ name: 'Assurance', choice: memorySkill, source: 'Core Memories', level: 1 })
    if (rank >= 2 && (/ lore$/i.test(memorySkill)
      || ['Arcana', 'Computers', 'Crafting', 'Medicine', 'Nature', 'Occultism', 'Religion', 'Society'].includes(memorySkill))) {
      grants.push({ name: 'Automatic Knowledge', choice: memorySkill, source: 'Core Memories', level: 1 })
    }
  }
  if (c.systems.includes('pf2e') && activeFeatsNamed(c, 'Orc Kinship').length) {
    grants.push({ name: 'Adopted Ancestry', choice: 'Orc', source: 'Orc Kinship',
      level: Math.min(...activeFeatsNamed(c, 'Orc Kinship').map(featTakenLevel)) })
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Adopted Overlords').length) {
    grants.push({ name: 'Adopted Ancestry', choice: 'Vesk', source: 'Adopted Overlords',
      level: Math.min(...activeFeatsNamed(c, 'Adopted Overlords').map(featTakenLevel)) })
  }
  if (c.systems.includes('pf2e')) for (const feat of activeFeatsNamed(c, 'Bardic Lore')) {
    grants.push({ name: 'Additional Lore', choice: 'Bardic', source: feat.name, level: featTakenLevel(feat) })
  }
  if (c.ancestry === 'Orc' && c.heritage === 'Hold-Scarred Orc') {
    grants.push({ name: 'Diehard', source: 'Hold-Scarred Orc', level: 1 })
  }
  if (c.level >= 1 && c.heritage) {
    const normalizeAncestry = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '')
    const heritage = entries.find(entry => entry.kind === 'heritage' && !entry.deleted
      && entry.name === c.heritage && entry.systems.some(system => c.systems.includes(system))
      && (typeof entry.data.ancestry !== 'string'
        || normalizeAncestry(entry.data.ancestry) === normalizeAncestry(c.ancestry ?? '')))
    const featNames = typeof heritage?.data.grants_heritage_feats === 'string'
      ? heritage.data.grants_heritage_feats.split(';').filter(Boolean) : []
    for (const name of featNames) {
      if (!grants.some(grant => grant.name === name && grant.source === c.heritage)) {
        grants.push({ name, source: c.heritage, level: 1 })
      }
    }
  }
  const lamashtuFeat = c.systems.includes('pf2e') ? activeFeatsNamed(c, 'Chosen of Lamashtu')[0] : undefined
  for (const heritage of characterHeritages(c, entries).filter(entry => entry.name === lamashtuFeat?.choice && entry.name !== c.heritage)) {
    const featNames = typeof heritage.data.grants_heritage_feats === 'string'
      ? heritage.data.grants_heritage_feats.split(';').filter(Boolean) : []
    for (const name of featNames) {
      if (!grants.some(grant => grant.name === name && grant.source === heritage.name)) {
        grants.push({ name, source: heritage.name, level: featTakenLevel(lamashtuFeat!) })
      }
    }
  }
  for (const feat of c.feats) {
    let grantedFeats: string[] = []
    if (entries.length && featTakenLevel(feat) <= c.level) {
      const source = selectedFeatEntry(c, entries, feat.name, feat.sourceId)
      grantedFeats = tokens(source?.data.grants_feats)
      for (const name of grantedFeats) {
        if (name === 'Assurance' && feat.name === 'Quah Bond' && c.systems.includes('pf2e')) continue
        if (name === 'Adopted Ancestry' && ['Social Chameleon', 'Cultural Adaptability'].includes(feat.name)) continue
        if (name === 'Additional Lore' && (feat.name === 'Ancestral Skills' && ancestralSkillLores(c, entries, [feat]).length
          || feat.name === 'Damaya Self-Perfection' && c.systems.includes('sf2e')
          || feat.name === 'Xenogourmand' && c.systems.includes('sf2e')
          || feat.name === 'Knowledge Of The Realm Before' && c.systems.includes('pf2e')
          || ancestryLoreGrant(c, entries, feat.name))) continue
        if (name === 'Legendary Professional' && feat.name === 'Damaya Self-Perfection' && c.systems.includes('sf2e')) continue
        const fixedLore = name === 'Additional Lore' && typeof source?.data.grants_lore === 'string'
          ? /^(.+)\s+Lore$/i.exec(source.data.grants_lore.trim())?.[1] : undefined
        grants.push({ name, source: feat.name, level: featTakenLevel(feat), ...(fixedLore ? { choice: fixedLore } : {}) })
      }
    }
    const grant = ancestrySkillGrant(c, entries, feat.name)
    if (grant?.feat && featTakenLevel(feat) <= c.level && !grantedFeats.includes(grant.feat))
      grants.push({ name: grant.feat, source: feat.name, level: featTakenLevel(feat) })
    if (c.systems.includes('pf2e') && feat.name === 'Embodied Dreadnought Subjectivity'
      && featTakenLevel(feat) <= c.level && !grantedFeats.includes('Hefty Hauler'))
      grants.push({ name: 'Hefty Hauler', source: feat.name, level: featTakenLevel(feat) })
    const lore = ancestryLoreGrant(c, entries, feat.name)?.lore
      ?? (feat.name === 'Ancestral Skills' ? ancestralSkillLores(c, entries, [feat])[0] : undefined)
    if (lore && featTakenLevel(feat) <= c.level) grants.push({
      name: 'Additional Lore', choice: lore.replace(/ Lore$/, ''), source: feat.name, level: featTakenLevel(feat),
    })
  }
  if (c.systems.includes('pf2e')) for (const feat of activeFeatsNamed(c, 'Cunning Trickster Mask')) {
    if (!c.feats.some(other => other.name === 'Conceal Spell' && featTakenLevel(other) <= featTakenLevel(feat))
      && !grants.some(grant => grant.name === 'Conceal Spell' && grant.source === feat.name))
      grants.push({ name: 'Conceal Spell', source: feat.name, level: featTakenLevel(feat) })
  }
  for (const [index, feat] of c.feats.entries()) {
    const skill = quahBondSkill(c, entries, index)
    if (!skill) continue
    grants.push({ name: 'Assurance', choice: QUAH_BOND_SKILLS[(feat.choice ?? '').split(' - ')[0]],
      source: feat.name, level: featTakenLevel(feat) })
  }
  if (c.systems.includes('sf2e')) for (const feat of activeFeatsNamed(c, 'Xenogourmand')) {
    grants.push({ name: 'Additional Lore', choice: 'Cooking', source: feat.name, level: featTakenLevel(feat) })
  }
  if (c.systems.includes('pf2e')) for (const feat of activeFeatsNamed(c, 'Rough Rider')) {
    if (!grants.some(grant => grant.name === 'Ride' && grant.source === feat.name))
      grants.push({ name: 'Ride', source: feat.name, level: featTakenLevel(feat) })
  }
  if (c.systems.includes('pf2e')) for (const feat of activeFeatsNamed(c, 'Spellbook Prodigy')) {
    grants.push({ name: 'Magical Shorthand', source: 'Spellbook Prodigy', level: featTakenLevel(feat) })
  }
  for (const feat of activeFeatsNamed(c, 'Knowledge Of The Realm Before')) {
    if (feat.choice) grants.push({ name: 'Additional Lore', choice: feat.choice.replace(/ Lore$/, ''), source: feat.name, level: featTakenLevel(feat) })
  }
  if (c.systems.includes('pf2e')) for (const feat of activeFeatsNamed(c, 'Gnome Obsession')) {
    const choice = feat.choice?.trim()
    if (!choice || !/.+\s+lore$/i.test(choice)) continue
    grants.push({ name: 'Additional Lore', choice: choice.replace(/\s+lore$/i, ''), source: feat.name, level: featTakenLevel(feat) })
    grants.push({ name: 'Assurance', choice, source: feat.name, level: featTakenLevel(feat) })
  }
  for (const [source, name] of [["Gecko's Grip", 'Combat Climber'], ['Rider', 'Ride'], ['Reptile Rider', 'Ride'], ['Gg-os Frame', 'Fleet'], ['X-hat Firewalker Frame', 'Phreaker'],
    ['Data Retrieval', 'Open-Source Research'], ['Hydraulic Pistons', 'Quick Jump'], ['Uncanny Agility', 'Steady Balance'],
    ...(c.systems.includes('sf2e') ? [['Pulonis Softstep', 'Feather Step'], ['Absolute Unit', 'Intimidating Glare']] : [])]) {
    for (const feat of activeFeatsNamed(c, source)) {
      const level = featTakenLevel(feat)
      if (!grants.some(grant => grant.name === name && grant.source === source && grant.level === level))
        grants.push({ name, source, level })
    }
  }
  if (c.systems.includes('sf2e')) for (const feat of activeFeatsNamed(c, 'Harmonic Sensitivity')) {
    if (ancestrySkillBefore(c, entries, c.feats.indexOf(feat)).Performance)
      grants.push({ name: 'Assurance', choice: 'Performance', source: feat.name, level: featTakenLevel(feat) })
  }
  for (const feat of activeFeatsNamed(c, 'Pick On Someone My Size')) {
    if (ancestrySkillBefore(c, entries, c.feats.indexOf(feat)).Intimidation)
      grants.push({ name: 'Intimidating Glare', source: feat.name, level: featTakenLevel(feat) })
  }
  const ruggedSource = selectedFeatEntry(c, entries, 'Rugged Survivalist')
  if (c.systems.includes('sf2e') && ancestryFeatTraits(c).includes('orc') && activeFeatsNamed(c, 'Rugged Survivalist').length
    && (!ruggedSource || ruggedSource.systems.includes('sf2e') && ruggedSource.traits.some(trait => trait.toLowerCase() === 'orc'))
    && !grants.some(grant => grant.name === 'Forager' && grant.source === 'Rugged Survivalist')) {
    grants.push({ name: 'Forager', source: 'Rugged Survivalist', level: Math.min(...activeFeatsNamed(c, 'Rugged Survivalist').map(featTakenLevel)) })
  }
  const sourceLevel = (name: string) => Math.min(...activeFeatsNamed(c, name).map(featTakenLevel))
  for (const feat of familiarEnhancedGrants(c)) {
    if (!grants.some(grant => grant.name === 'Enhanced Familiar' && grant.source === feat.name))
      grants.push({ name: 'Enhanced Familiar', source: feat.name, level: featTakenLevel(feat) })
  }
  if (activeFeatsNamed(c, "Officer's Medical Training").length) {
    grants.push({ name: 'Battle Medicine', source: "Officer's Medical Training", level: sourceLevel("Officer's Medical Training") })
  }
  if (activeFeatsNamed(c, 'Patch and Set').length) {
    grants.push({ name: 'Battle Medicine', source: 'Patch and Set', level: sourceLevel('Patch and Set') })
  }
  if (activeFeatsNamed(c, 'Expressive Face').length) {
    grants.push({ name: 'Glad-Hand', source: 'Expressive Face', level: sourceLevel('Expressive Face') })
  }
  const eyeForTreasure = activeFeatsNamed(c, 'Eye for Treasure')
  if (eyeForTreasure.length && !grants.some(grant => grant.name === "Crafter's Appraisal" && grant.source === 'Eye for Treasure')) {
    grants.push({ name: "Crafter's Appraisal", source: 'Eye for Treasure', level: sourceLevel('Eye for Treasure') })
  }
  for (const feat of activeFeatsNamed(c, "Stonemason's Eye")) {
    const index = c.feats.indexOf(feat)
    if ((ancestrySkillBefore(c, entries, index).Crafting ?? 0) > 0) {
      grants.push({ name: 'Specialty Crafting', choice: 'Stonemasonry', source: "Stonemason's Eye", level: featTakenLevel(feat) })
    }
  }
  if (activeFeatsNamed(c, 'Clever Improviser').length
    && !grants.some(grant => grant.name === 'Untrained Improvisation' && grant.source === 'Clever Improviser')) {
    grants.push({ name: 'Untrained Improvisation', source: 'Clever Improviser', level: sourceLevel('Clever Improviser') })
  }
  for (const [source, training] of Object.entries(INITIATE_TRAINING)) {
    if (!activeFeatsNamed(c, source).length) continue
    for (const name of training.feats) {
      grants.push({ name, source, level: sourceLevel(source) })
    }
  }
  if (activeFeatsNamed(c, 'Snarecrafter Dedication').length
    && !grants.some(grant => grant.name === 'Snare Crafting' && grant.source === 'Snarecrafter Dedication')) {
    grants.push({ name: 'Snare Crafting', source: 'Snarecrafter Dedication', level: sourceLevel('Snarecrafter Dedication') })
  }
  if (activeFeatsNamed(c, 'Friend of the Sea').length
    && !grants.some(grant => grant.name === 'Pet' && grant.source === 'Friend of the Sea')) {
    grants.push({ name: 'Pet', source: 'Friend of the Sea', level: sourceLevel('Friend of the Sea') })
  }
  for (const source of ['Predictive Purchase', ...(c.systems.includes('pf2e') ? ['Predictive Purchase (Rogue)'] : []),
    ...(c.systems.includes('sf2e') ? ['Veskarium Logistics Specialist'] : [])]) {
    if (activeFeatsNamed(c, source).length) for (const name of ['Prescient Planner', 'Prescient Consumable']) {
      grants.push({ name, source, level: sourceLevel(source) })
    }
  }
  if (c.systems.includes('pf2e') && activeFeatsNamed(c, 'Orc Warmask').length
    && !grants.some(grant => grant.name === 'Dubious Knowledge' && grant.source === 'Orc Warmask')) {
    grants.push({ name: 'Dubious Knowledge', source: 'Orc Warmask', level: sourceLevel('Orc Warmask') })
  }
  for (const feat of activeFeatsNamed(c, 'Exceptional Artisan')) {
    if (feat.choice && featChoiceOptions(feat.name, c, entries, feat.slot ?? '', c.feats.indexOf(feat))?.includes(feat.choice)) {
      grants.push({ name: 'Assurance', source: `Exceptional Artisan (${feat.choice})`, level: featTakenLevel(feat) })
    }
  }
  const freeHeart = activeFeatsNamed(c, 'Free Heart')[0]
  const extraBackground = freeHeartBackground(c, entries)
  if (freeHeart && extraBackground) {
    for (const name of tokens(extraBackground.data.feat)) grants.push({ name, source: `Free Heart (${extraBackground.name})`, level: featTakenLevel(freeHeart) })
  }
  for (const feat of activeFeatsNamed(c, 'Beast Trainer')) {
    if (feat.choice === 'Pet' || feat.choice === 'Train Animal') {
      grants.push({ name: feat.choice, source: 'Beast Trainer', level: featTakenLevel(feat) })
    }
  }
  if (activeFeatsNamed(c, 'Grafted Dedication').length)
    grants.push({ name: 'Grafted Body', source: 'Grafted Dedication', level: sourceLevel('Grafted Dedication') })
  if (c.systems.includes('pf2e') && activeFeatsNamed(c, 'Tattooed Dedication').length)
    grants.push({ name: 'Tattooed Body', source: 'Tattooed Dedication', level: sourceLevel('Tattooed Dedication') })
  for (const name of ['Transgnomanist', 'Augmented Dedication']) {
    if (activeFeatsNamed(c, name).length) grants.push({ name: 'Augmented Body', source: name, level: sourceLevel(name) })
  }
  if (activeFeatsNamed(c, 'Raging Intimidation').length) {
    for (const [name, minimum, rank] of [['Intimidating Glare', 1, 1], ['Scare to Death', 15, 4]] as const) {
      for (let level = Math.max(sourceLevel('Raging Intimidation'), minimum); level <= c.level; level++) {
        if ((ranksAt({ ...c, level }, entries).Intimidation ?? 0) < rank) continue
        grants.push({ name, source: 'Raging Intimidation', level })
        break
      }
    }
  }
  if (c.systems.includes('pf2e') && activeFeatsNamed(c, 'Student of Water').length) {
    for (const [name, rank] of [['Underwater Marauder', 1], ['Water Sprint', 3]] as const) {
      for (let level = sourceLevel('Student of Water'); level <= c.level; level++) {
        if ((ranksAt({ ...c, level }, entries).Athletics ?? 0) < rank) continue
        grants.push({ name, source: 'Student of Water', level })
        break
      }
    }
  }
  const talon = activeFeatsNamed(c, 'Talon Transporter')[0]
  if (talon && !activeFeatsNamed(c, 'Hefty Hauler').some(feat => featTakenLevel(feat) <= featTakenLevel(talon))) {
    grants.push({ name: 'Hefty Hauler', source: 'Talon Transporter', level: sourceLevel('Talon Transporter') })
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Solar Shield').length
    && !grants.some(grant => grant.name === 'Shield Block' && grant.source === 'Solar Shield')) {
    grants.push({ name: 'Shield Block', source: 'Solar Shield', level: sourceLevel('Solar Shield') })
  }
  return grants
}

function baseRanks(c: Character, entries: ContentEntry[], beforeLevel: number, autoSkills: string[], featLoreNames: string[]) {
  const klass = byName(entries, 'class', c.className)
  const ranks: Record<string, number> = {}
  const bump = (n: string) => { ranks[n] = Math.max(ranks[n] ?? 0, 1) }
  if (testSubjectAdaptation(c) === 'Cybernetic Augmentation' && beforeLevel > 1) bump('Computers')
  if (beforeLevel > 1) heritageSkillGrants(c, entries).forEach(bump)
  autoSkills.forEach(bump)
  const erudite = eruditeWarrior({ ...c, level: Math.min(c.level, beforeLevel - 1) })
  if (erudite) for (const skill of [erudite.skill, ...(erudite.lore ? [erudite.lore] : [])]) {
    ranks[skill] = Math.max(ranks[skill] ?? 0, erudite.rank)
  }
  backgroundSkills(byName(entries, 'background', c.background), c).forEach(bump)
  backgroundSkills(freeHeartBackground({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries), c).forEach(bump)
  if (isPioneerHuman(c)) bump('Survival')
  c.skillPicks?.forEach(bump)
  featLoreNames.forEach(bump)
  const educationLevel = Math.min(c.level, beforeLevel - 1)
  for (const name of dongunEducationLores({ ...c, level: educationLevel })) {
    ranks[name] = Math.max(ranks[name] ?? 0, educationLevel >= 15 ? 4 : educationLevel >= 7 ? 3 : educationLevel >= 2 ? 2 : 1)
  }
  trainedFeatLores({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries).forEach(grant => bump(grant.name))
  if (c.systems.includes('sf2e') && educationLevel >= 5
    && activeFeatsNamed({ ...c, level: educationLevel }, 'Corpsefolk Lore').length)
    ranks['Undead Lore'] = Math.max(ranks['Undead Lore'] ?? 0, 2)
  deityGrantedLores(c).forEach(bump)
  if (hasSpiralAthame({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries)) bump('Midwifery Lore')
  skillTrainingSkills({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries).forEach(bump)
  c.lores.forEach((l) => { ranks[l.name] = Math.max(ranks[l.name] ?? 0, l.rank, getSettings().autoLores ? 1 : 0) })
  ranks.Perception = rankFromText(klass?.data.perception_proficiency)
  ranks.Fortitude = rankFromText(klass?.data.fortitude_proficiency)
  ranks.Reflex = rankFromText(klass?.data.reflex_proficiency)
  ranks.Will = rankFromText(klass?.data.will_proficiency)
  for (const [stat, rank] of Object.entries(featureRanks(classFeatures(entries, c)))) ranks[stat] = Math.max(ranks[stat] ?? 0, rank)
  for (const [stat, rank] of Object.entries(monkPathRanks(c))) ranks[stat] = Math.max(ranks[stat] ?? 0, rank)
  if (isBattleHarbinger(c, entries)) {
    ranks.Fortitude = Math.max(ranks.Fortitude ?? 0, c.level >= 13 ? 3 : 2)
    if (c.level >= 15) ranks.Will = Math.max(ranks.Will ?? 0, 3)
  }
  const canny = c.feats.find((f) => f.name === 'Canny Acumen')?.choice
  if (canny && CANNY_STATS.includes(canny)) ranks[canny] = Math.max(ranks[canny] ?? 0, c.level >= 17 ? 3 : 2)
  return ranks
}

interface RankCache {
  settings: ReturnType<typeof getSettings>
  values: Map<string, Record<string, number>>
  keyChars: number
  fields: Map<string, number>
  fieldChars: number
  nextFieldId: number
}
const rankCaches = new WeakMap<ContentEntry[], RankCache>()
// Derived rank calculations reuse immutable character fields within one synchronous calculation.
let rankKeyParts: WeakMap<object, string> | undefined

function rankFieldKey(value: string, cache: RankCache) {
  if (value.length > 32 * 1024 * 1024) return value
  let id = cache.fields.get(value)
  if (id !== undefined) cache.fields.delete(value)
  else {
    while (cache.fields.size && (cache.fields.size >= 4096 || cache.fieldChars + value.length > 32 * 1024 * 1024)) {
      const oldest = cache.fields.keys().next().value!
      cache.fields.delete(oldest)
      cache.fieldChars -= oldest.length
    }
    id = cache.nextFieldId++
    cache.fieldChars += value.length
  }
  cache.fields.set(value, id)
  // IDs are never reused, so evicting a field can only cause a cache miss, not a collision.
  return `@${id}`
}

function rankCharacterKey(c: Character, parts: WeakMap<object, string>, cache: RankCache) {
  const fields: string[] = []
  for (const [name, value] of Object.entries(c)) {
    if (name === 'picture' || name === 'extraSlots' || name === 'dismissedFeatSlots' || name === 'updatedAt') continue
    let serialized: string | undefined
    if (value && typeof value === 'object') {
      serialized = parts.get(value)
      if (serialized === undefined) {
        serialized = name === 'feats' && Array.isArray(value)
          ? `[${Array.from(value, feat => {
            if (!feat || typeof feat !== 'object') return JSON.stringify(feat) ?? 'null'
            let part = parts.get(feat)
            if (part === undefined) {
              part = JSON.stringify(feat)
              parts.set(feat, part)
            }
            return part
          }).join(',')}]`
          : JSON.stringify(value)
        parts.set(value, serialized)
      }
    } else serialized = JSON.stringify(value)
    if (serialized !== undefined) fields.push(`${JSON.stringify(name)}:${rankFieldKey(serialized, cache)}`)
  }
  return `{${fields.join(',')}}`
}

// Ranks from class/background/picks plus skill increases below `beforeLevel`; legacy overrides apply only to skills.
export const EXPERT_GRANT_FEATS: Record<string, { skill: string }> = {
  ...INITIATE_TRAINING,
  'Hellknight Preferment': { skill: 'Intimidation' },
  'Hellknight Signifer Preferment': { skill: 'Intimidation' },
}

export function physicalTrainingBonusSlots(c: Character, entries: ContentEntry[], history = c) {
  const feat = c.systems.includes('pf2e') ? activeFeatsNamed(c, 'Physical Training')
    .sort((a, b) => featTakenLevel(a) - featTakenLevel(b))[0] : undefined
  if (!feat) return []
  const level = featTakenLevel(feat)
  const prior = ranksAt({ ...c, level, feats: c.feats.filter(candidate => candidate.name !== 'Physical Training'),
    skillTokenUpgrades: history.skillTokenUpgrades?.filter(purchase => purchase.level <= level
      && !purchase.payment.some(key => key.startsWith('physical-training:'))) }, entries, level + 1)
  return ['Acrobatics', 'Athletics'].filter(skill => (prior[skill] ?? 0) >= 3)
    .map(skill => ({ key: `physical-training:${level}:${skill}`, level, rank: 3 }))
}

export function ranksAt(c: Character, entries: ContentEntry[], beforeLevel = 99, withOverrides = true) {
  const outermost = !rankKeyParts
  const parts = rankKeyParts ??= new WeakMap()
  try {
    return cachedRanksAt(c, entries, beforeLevel, withOverrides, parts)
  } finally {
    if (outermost) rankKeyParts = undefined
  }
}

function cachedRanksAt(c: Character, entries: ContentEntry[], beforeLevel: number, withOverrides: boolean, parts: WeakMap<object, string>) {
  const settings = getSettings()
  let cache = rankCaches.get(entries)
  if (!cache || cache.settings !== settings) {
    cache = { settings, values: new Map(), keyChars: 0, fields: new Map(), fieldChars: 0, nextFieldId: 0 }
    rankCaches.set(entries, cache)
  }
  // Recursive training grants repeatedly visit the same earlier character state.
  const key = `[${rankCharacterKey(c, parts, cache)},${JSON.stringify(beforeLevel)},${JSON.stringify(withOverrides)}]`
  const cached = cache.values.get(key)
  if (cached) {
    cache.values.delete(key)
    cache.values.set(key, cached)
    return { ...cached }
  }
  const ranks = calculateRanks(c, entries, beforeLevel, withOverrides)
  while (cache.values.size && (cache.values.size >= 1024 || cache.keyChars + key.length > 32 * 1024 * 1024)) {
    const oldest = cache.values.keys().next().value
    if (oldest === undefined) break
    cache.values.delete(oldest)
    cache.keyChars -= oldest.length
  }
  if (key.length <= 32 * 1024 * 1024) {
    cache.values.set(key, { ...ranks })
    cache.keyChars += key.length
  }
  return ranks
}

function skillRankForName(ranks: Record<string, number>, skill: string) {
  const normalized = skill.trim().toLowerCase()
  return Object.entries(ranks).find(([name]) => name.trim().toLowerCase() === normalized)?.[1] ?? 0
}

function calculateRanks(c: Character, entries: ContentEntry[], beforeLevel: number, withOverrides: boolean) {
  c = { ...normalizePathfinderAgentSkills(normalizeLongevitySkills({ ...c, level: Math.min(c.level, beforeLevel - 1) }), entries), level: c.level }
  const effectiveCharacter = { ...c, level: Math.min(c.level, beforeLevel - 1) }
  const autoSkills = autoClassSkills(effectiveCharacter, entries)
  const additionalLores = featLores(effectiveCharacter, entries)
  const ranks = baseRanks(c, entries, beforeLevel, autoSkills, additionalLores)
  const rankUp = getSettings().autoClassSkills
  const loreUp = getSettings().autoLores
  const lores = loreUp ? [...backgroundSkills(byName(entries, 'background', c.background), c).filter((n) => /lore$/i.test(n)),
    ...c.lores.map((l) => l.name), ...(effectiveCharacter.level === c.level ? additionalLores : featLores(c, entries)),
    ...autoSkills.filter(name => / lore$/i.test(name))] : []
  if (loreUp) lores.push(...trainedFeatLores({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries).map(grant => grant.name),
    ...deityGrantedLores(c))
  if (loreUp && hasSpiralAthame(effectiveCharacter, entries)) lores.push('Midwifery Lore')
  if (loreUp) lores.push(...activeFeatsNamed({ ...c, level: Math.min(c.level, beforeLevel - 1) }, "Officer's Medical Training")
    .flatMap(feat => feat.choice && /.+\s+lore$/i.test(feat.choice) ? [feat.choice] : []))
  if (loreUp) lores.push(...backgroundSkills(freeHeartBackground({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries), c)
    .filter(name => /lore$/i.test(name)))
  const scrapper = proficiencyFeats(c, 'Technomagical Scrapper').find(({ feat }) => featTakenLevel(feat) < beforeLevel)
  const scrapperLevel = scrapper ? featTakenLevel(scrapper.feat) : undefined
  const prior = scrapper && scrapperRanksBefore(c, entries, scrapper.feat.slot ?? '', scrapper.index, withOverrides)
  const effectiveLevel = Math.min(c.level, beforeLevel - 1)
  const scrapperCrafting = scrapper ? Math.min(2, scrapperCraftingWithout({ ...c, level: effectiveLevel }, entries, withOverrides) + 1) : 0
  const scrapperGrants: Record<string, number> = prior ? { Crafting: Math.min(2, (prior.Crafting ?? 0) + 1) } : {}
  const variant = prior && scrapperVariants(prior).find(option => option.label === scrapper?.feat.choice || option.skill === scrapper?.feat.choice)
  if (variant) scrapperGrants[variant.skill] = variant.rank
  const initiateGrants = Object.entries(EXPERT_GRANT_FEATS).flatMap(([name, training]) => {
    const level = Math.min(...activeFeatsNamed(c, name).map(featTakenLevel).filter(level => level < beforeLevel))
    return Number.isFinite(level) ? [{ skill: training.skill, level }] : []
  })
  const physicalLevel = c.systems.includes('pf2e')
    ? Math.min(...activeFeatsNamed(c, 'Physical Training').map(featTakenLevel).filter(level => level < beforeLevel))
    : Infinity
  const physicalSlots = physicalTrainingBonusSlots({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries)
  const fieldAgentGrants = c.systems.includes('sf2e')
    ? activeFeatsNamed(c, 'Starfinder Field Agent Dedication').flatMap(feat => {
      const level = featTakenLevel(feat)
      if (level >= beforeLevel) return []
      const prior = { ...c, feats: c.feats.filter(candidate => candidate.name !== feat.name) }
      const priorSociety = ranksAt(prior, entries, level).Society ?? 0
      return priorSociety > 0 ? [{ skill: 'Society', level, rank: 2 }] : []
    }) : []
  const pathfinderAgentGrants = c.systems.includes('pf2e')
    ? activeFeatsNamed(c, 'Pathfinder Agent Dedication').flatMap(feat => {
      const level = featTakenLevel(feat)
      if (level >= beforeLevel) return []
      const prior = { ...c, level: Math.min(c.level, level - 1),
        feats: c.feats.filter(candidate => candidate.name !== feat.name) }
      const previous = ranksAt(prior, entries, level)
      return ['Pathfinder Lore'].map(name => ({
        skill: name, level, rank: Math.min(2, (previous[name] ?? 0) + 1),
      }))
    }) : []
  const augmentationSurgeonGrants = (['Augmentation Surgeon', 'Graft Surgeon'] as const).flatMap(name =>
    name === 'Augmentation Surgeon' && !c.systems.includes('sf2e') ? [] : activeFeatsNamed(c, name).flatMap(feat => {
      const level = featTakenLevel(feat)
      if (level >= beforeLevel) return []
      const prior = { ...c, feats: c.feats.filter(candidate => candidate !== feat) }
      return [{ skill: 'Medicine', level, rank: (ranksAt(prior, entries, level).Medicine ?? 0) > 0 ? 2 : 1 }]
    }))
  const pirate = c.systems.includes('sf2e') ? activeFeatsNamed(c, 'Space Pirate Dedication')
    .find(feat => featTakenLevel(feat) < beforeLevel) : undefined
  const pirateLevel = pirate && featTakenLevel(pirate)
  const piratePrior = pirate ? ancestrySkillBefore(c, entries, c.feats.indexOf(pirate)) : {}
  const pirateRank = pirate ? Math.min(2, (piratePrior.Piloting ?? 0) + 1) : 0
  const ancestral = activeFeatsNamed(c, 'Ancestral Skills').find(feat => featTakenLevel(feat) < beforeLevel)
  const ancestralLevel = ancestral && featTakenLevel(ancestral)
  const ancestrySkills = ancestral ? ancestralSkills(c, entries) : []
  const longevityLevel = longevityExpertLevel({ ...c, level: Math.min(c.level, beforeLevel - 1) })
  const educationSlots = officerEducationSlots({ ...c, level: Math.min(c.level, beforeLevel - 1) })
  const masterySlots = skillMasterySlots({ ...c, level: Math.min(c.level, beforeLevel - 1) })
  const ingenuitySlots = mechanicIngenuitySlots({ ...c, level: Math.min(c.level, beforeLevel - 1) })
  const signiferSlots = signiferExpertSlots({ ...c, level: Math.min(c.level, beforeLevel - 1) })
  const pathfinderSlots = pathfinderAgentExpertSlots({ ...c, level: Math.min(c.level, beforeLevel - 1) })
  const surgeonSlots = augmentationSurgeonExpertSlots({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries)
  const greenwatchSlots = greenwatchExpertSlots({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries)
  const scrapperSlots = scrapperExpertSlots({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries)
  const backgroundSlots = [...backgroundLoreIncreaseSlots({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries),
    ...thaumaturgeSkillSlots({ ...c, level: Math.min(c.level, beforeLevel - 1) })]
  const skilledHumanLevel = isSkilledHuman(c) && c.level >= 5 && beforeLevel > 5 ? 5 : undefined
  const increases = new Set(skillIncreaseLevels(c).filter(level => level < beforeLevel))
  // Feat-granted ranks must precede skill increases spent at later levels.
  const levels = [...new Set([...increases, ...(scrapperLevel === undefined ? [] : [scrapperLevel]),
    ...initiateGrants.map(grant => grant.level), ...fieldAgentGrants.map(grant => grant.level),
    ...(Number.isFinite(physicalLevel) ? [physicalLevel] : []), ...physicalSlots.map(slot => slot.level),
    ...pathfinderAgentGrants.map(grant => grant.level),
    ...augmentationSurgeonGrants.map(grant => grant.level),
    ...(pirateLevel === undefined ? [] : [pirateLevel]), ...(ancestralLevel === undefined ? [] : [ancestralLevel]),
    ...(longevityLevel === undefined ? [] : [longevityLevel]), ...educationSlots.map(slot => slot.level),
    ...ingenuitySlots.map(slot => slot.level), ...masterySlots.map(slot => slot.level), ...signiferSlots.map(slot => slot.level), ...pathfinderSlots.map(slot => slot.level), ...surgeonSlots.map(slot => slot.level), ...greenwatchSlots.map(slot => slot.level), ...scrapperSlots.map(slot => slot.level),
    ...backgroundSlots.map(slot => slot.level), ...(skilledHumanLevel === undefined ? [] : [skilledHumanLevel]),
    ...(physicalSlots.length ? [Math.min(c.level, beforeLevel - 1)] : [])])].sort((a, b) => a - b)
  const spentPhysicalSlots = new Set<string>()
  let validSkills: Set<string> | undefined
  const isSkillOrLore = (skill: string) => {
    if (/.+\s+lore$/i.test(skill)) return true
    if (!validSkills) validSkills = new Set(statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name))
    return validSkills.has(skill)
  }
  for (const l of levels) {
    if (l === skilledHumanLevel) {
      const skill = c.skillIncreases?.['skilled-human:5']
      if (skill && ranks[skill] === 1 && isSkillOrLore(skill)) ranks[skill] = 2
    }
    if (l === longevityLevel) {
      const skill = c.skillIncreases?.[LONGEVITY_EXPERT_SLOT]
      if (skill && ranks[skill] === 1) ranks[skill] = 2
    }
    for (const slot of educationSlots.filter(slot => slot.level === l)) {
      const skill = c.skillIncreases?.[slot.key]
      if (skill && ranks[skill] === 1 && isSkillOrLore(skill)) ranks[skill] = 2
    }
    for (const slot of [...pathfinderSlots, ...surgeonSlots, ...greenwatchSlots].filter(slot => slot.level === l)) {
      const skill = c.skillIncreases?.[slot.key]
      if (skill && ranks[skill] === 1 && isSkillOrLore(skill)) ranks[skill] = 2
    }
    for (const slot of signiferSlots.filter(slot => slot.level === l)) {
      const skill = c.skillIncreases?.[slot.key]
      if (skill && slot.skills.includes(skill) && ranks[skill] === 1) ranks[skill] = 2
    }
    for (const slot of backgroundSlots.filter(slot => slot.level === l)) {
      const skill = c.skillIncreases?.[slot.key]
      if (skill && slot.skills.includes(skill) && (ranks[skill] ?? 0) > 0 && canIncreaseTo(l, ranks[skill])) ranks[skill]++
    }
    if (increases.has(l)) {
      const skill = c.skillIncreases?.[l]
      if (skill) ranks[skill] = Math.min(4, (ranks[skill] ?? 0) + 1)
      if (rankUp) for (const name of autoSkills) ranks[name] = Math.max(ranks[name] ?? 0, rankCap(l))
      for (const name of lores) if ((ranks[name] ?? 0) > 0) ranks[name] = Math.max(ranks[name], rankCap(l))
      if (l === 3 || l === 7 || l === 15) {
        for (const name of additionalLores) ranks[name] = Math.max(ranks[name] ?? 0, rankCap(l))
      }
      for (const slot of ingenuitySlots.filter(slot => slot.level === l)) {
        const skill = c.skillIncreases?.[slot.key]
        if ((skill === 'Computers' || skill === 'Crafting') && (ranks[skill] ?? 0) > 0
          && canIncreaseTo(l, ranks[skill])) ranks[skill]++
      }
    }
    for (const slot of masterySlots.filter(slot => slot.level === l)) {
      const master = c.skillIncreases?.[slot.master]
      const expert = c.skillIncreases?.[slot.expert]
      if (master && master !== expert && ranks[master] === 2 && isSkillOrLore(master)) ranks[master] = 3
      if (expert && master !== expert && ranks[expert] === 1 && isSkillOrLore(expert)) ranks[expert] = 2
    }
    for (const slot of physicalSlots.filter(slot => slot.level <= l && !spentPhysicalSlots.has(slot.key))) {
      const skill = c.skillIncreases?.[slot.key]
      if (skill && ranks[skill] === 2) {
        ranks[skill] = 3
        spentPhysicalSlots.add(slot.key)
      }
    }
    if (l === physicalLevel) for (const skill of ['Acrobatics', 'Athletics'])
      ranks[skill] = Math.max(ranks[skill] ?? 0, 3)
    if (l === scrapperLevel) for (const [name, rank] of Object.entries(scrapperGrants)) ranks[name] = Math.max(ranks[name] ?? 0, rank)
    for (const slot of scrapperSlots.filter(slot => slot.level === l)) {
      const skill = c.skillIncreases?.[slot.key]
      if (skill && ranks[skill] === 1 && isSkillOrLore(skill)) ranks[skill] = 2
    }
    if (l === pirateLevel) {
      ranks.Piloting = Math.max(ranks.Piloting ?? 0, pirateRank)
      if (piratePrior.Intimidation === 1) ranks.Intimidation = Math.max(ranks.Intimidation ?? 0, 2)
    }
    for (const grant of initiateGrants.filter(grant => grant.level === l)) ranks[grant.skill] = Math.max(ranks[grant.skill] ?? 0, 2)
    for (const grant of fieldAgentGrants.filter(grant => grant.level === l))
      ranks[grant.skill] = Math.max(ranks[grant.skill] ?? 0, grant.rank)
    for (const grant of pathfinderAgentGrants.filter(grant => grant.level === l))
      ranks[grant.skill] = Math.max(ranks[grant.skill] ?? 0, grant.rank)
    for (const grant of augmentationSurgeonGrants.filter(grant => grant.level === l))
      ranks[grant.skill] = Math.max(ranks[grant.skill] ?? 0, grant.rank)
    if (l === ancestralLevel) for (const name of ancestrySkills) ranks[name] = Math.max(ranks[name] ?? 0, 1)
  }
  if (withOverrides) {
    if (!validSkills) validSkills = new Set(statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name))
    for (const [name, rank] of Object.entries(c.rankOverrides ?? {})) {
      if (validSkills.has(name)) {
        const autoFloor = rankUp && autoSkills.includes(name)
          ? Math.max(1, ...[...increases].map(rankCap)) : 0
        ranks[name] = Math.max(rank, scrapperGrants[name] ?? rank, autoFloor)
      }
    }
  }
  for (const grant of initiateGrants) ranks[grant.skill] = Math.max(ranks[grant.skill] ?? 0, 2)
  if (Number.isFinite(physicalLevel)) for (const skill of ['Acrobatics', 'Athletics'])
    ranks[skill] = Math.max(ranks[skill] ?? 0, 3)
  for (const grant of fieldAgentGrants) ranks[grant.skill] = Math.max(ranks[grant.skill] ?? 0, grant.rank)
  for (const grant of pathfinderAgentGrants) ranks[grant.skill] = Math.max(ranks[grant.skill] ?? 0, grant.rank)
  for (const grant of augmentationSurgeonGrants) ranks[grant.skill] = Math.max(ranks[grant.skill] ?? 0, grant.rank)
  if (scrapper) ranks.Crafting = Math.max(ranks.Crafting ?? 0, scrapperCrafting)
  if (pirate) ranks.Piloting = Math.max(ranks.Piloting ?? 0, pirateRank)
  for (const name of ancestrySkills) ranks[name] = Math.max(ranks[name] ?? 0, 1)
  for (const name of [
    ...autoSkills,
    ...backgroundSkills(byName(entries, 'background', c.background), c),
    ...backgroundSkills(freeHeartBackground({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries), c),
    ...(isPioneerHuman(c) ? ['Survival'] : []),
    ...(isSkilledHuman(c) && c.skilledHumanSkill ? [c.skilledHumanSkill] : []),
    ...skillTrainingSkills({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries),
  ]) ranks[name] = Math.max(1, ranks[name] ?? 0)
  if (isThaumaturge({ ...c, level: effectiveLevel }))
    ranks['Esoteric Lore'] = Math.max(ranks['Esoteric Lore'] ?? 0, esotericLoreRank(effectiveLevel))
  const bloodrager = bloodragerSkill({ ...c, level: effectiveLevel })
  if (bloodrager) ranks[bloodrager] = Math.max(ranks[bloodrager] ?? 0,
    effectiveLevel >= 15 ? 4 : effectiveLevel >= 7 ? 3 : effectiveLevel >= 3 ? 2 : 1)
  if (getSettings().skillTokenConversion && c.skillTokenUpgrades?.some(purchase =>
    Number.isInteger(purchase.level) && purchase.level >= 1 && purchase.level <= effectiveLevel
      && [1, 2, 3, 4].includes(purchase.rank)
      && purchase.level >= (purchase.rank === 4 ? 15 : purchase.rank === 3 ? 7 : purchase.rank === 2 ? 3 : 1))) {
    const state = skillTokenState({ ...c, level: Math.min(c.level, beforeLevel - 1) }, entries)
    for (const { purchase } of state.active) ranks[purchase.skill] = Math.max(ranks[purchase.skill] ?? 0, purchase.rank)
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Mission Briefing').length) {
    ranks['Mission Lore'] = (ranks.Society ?? 0) >= 4 ? 2 : 1
  }
  return ranks
}

export const proficiencyBonus = (rank: number, level: number) => (rank > 0 ? level + rank * 2 : 0)

export function dailyLongevityRanks(c: Character, entries: ContentEntry[]) {
  return ranksAt(c, entries)
}

export function temporarySkillTrainings(c: Character, entries: ContentEntry[]) {
  const feats = [...activeFeatsNamed(c, 'Skill Download'), ...activeFeatsNamed(c, 'Consult the Stars'),
    ...(isFeatEffectActive(c, 'Eclectic Obsession') ? activeFeatsNamed(c, 'Eclectic Obsession') : [])]
  return [...feats.map(feat => {
    const skill = feat.choice
    const stat = skill ? statDefs(c).find(candidate => candidate.kind === 'skill' && candidate.name === skill) : undefined
    const valid = !!skill && (!!stat || c.lores.some(lore => lore.name === skill)
      || featLores(c, entries).includes(skill) || trainedFeatLores(c, entries).some(grant => grant.name === skill)
      || deityGrantedLores(c).includes(skill)
      || backgroundSkills(byName(entries, 'background', c.background), c).includes(skill)
      || backgroundSkills(freeHeartBackground(c, entries), c).includes(skill)
      || autoClassSkills(c, entries).includes(skill))
    const keyAbility = stat?.ability ?? (/ lore$/i.test(skill ?? '') ? 'int' : undefined)
    const allowed = feat.name === 'Eclectic Obsession' ? /.+\s+lore$/i.test(skill ?? '')
      : feat.name !== 'Consult the Stars' || ['cha', 'int', 'wis'].includes(keyAbility ?? '')
    return {
      feat, rank: feat.name === 'Consult the Stars' || feat.name === 'Eclectic Obsession' ? 1 : c.level >= 17 ? 3 : c.level >= 9 ? 2 : 1,
      ...(skill && valid && allowed ? { skill } : {}),
    }
  }), ...thaumaturgeTomeTrainings(c)]
}

export function skillDownload(c: Character, entries: ContentEntry[]) {
  const training = temporarySkillTrainings(c, entries).find(candidate => candidate.skill)
  return training?.skill ? { skill: training.skill, rank: training.rank } : undefined
}

export function untrainedSkillProficiency(c: Character) {
  const eclectic = c.systems.includes('pf2e') && !!activeFeatsNamed(c, 'Eclectic Skill').length
  const clever = !!activeFeatsNamed(c, 'Clever Improviser').length
  const pathfinder = c.systems.includes('pf2e') && !!activeFeatsNamed(c, 'Pathfinder Agent Dedication').length
  if (pathfinder && !eclectic) return { bonus: c.level, source: 'Pathfinder Agent Dedication', trainedActions: clever }
  if (!eclectic && !clever && !activeFeatsNamed(c, 'Untrained Improvisation').length) return undefined
  if (eclectic) return { bonus: c.level, source: 'Eclectic Skill', trainedActions: true }
  return {
    bonus: Math.max(0, c.level - (c.level >= 7 ? 0 : c.level >= 5 ? 1 : 2)),
    source: clever ? 'Clever Improviser' : 'Untrained Improvisation',
    trainedActions: clever,
  }
}

export function bulkLimits(c: Character, entries: ContentEntry[]) {
  const strength = abilityMod(c.abilities.str)
  const size = activeBattleForm(c, entries)?.size ?? giantStatureSize(c, entries) ?? enlargedChassisSize(c, entries)
    ?? characterSize(c, entries)
  const sizeMultipliers: Record<string, number> = { tiny: 0.5, large: 2, huge: 4, gargantuan: 8 }
  const sizeMultiplier = sizeMultipliers[size.trim().toLowerCase()] ?? 1
  const bonuses: { source: string; encumbered: number; maximum: number }[] = []
  const names = new Set([...c.feats.filter(feat => featTakenLevel(feat) <= c.level).map(feat => feat.name),
    ...automaticFeatGrants(c, entries).map(feat => feat.name)])
  const talon = activeFeatsNamed(c, 'Talon Transporter')[0]
  const priorHefty = talon && activeFeatsNamed(c, 'Hefty Hauler').some(feat => featTakenLevel(feat) <= featTakenLevel(talon))
  for (const name of names) {
    const feat = selectedFeatEntry(c, entries, name)
    const increase = /(?:^|[.!?]\s+|\n\s*)Increase your (?:maximum and encumbered|encumbered and maximum) Bulk limits by (\d+)\b/i
      .exec(feat?.description ?? '')
    const value = increase ? Number(increase[1])
      : name === 'Hefty Hauler' || name === 'Talon Transporter' && priorHefty || name === 'Adrenaline Rush' && c.raging ? 2 : 0
    if (value) bonuses.push({ source: name, encumbered: value, maximum: value })
  }
  if (c.systems.includes('pf2e') && names.has('Embodied Dreadnought Subjectivity'))
    bonuses.push({ source: 'Embodied Dreadnought Subjectivity', encumbered: 0, maximum: 3 })
  for (const item of c.augmentations ?? []) {
    const struts = /^Spinal Struts(?:\s*\((Commercial|Tactical)\))?$/i.exec(item.name.trim())
    if (struts) bonuses.push({ source: item.name, encumbered: /tactical/i.test(struts[1] ?? '') ? 3 : 1, maximum: 0 })
  }
  if (classFeatures(entries, c).some(feature => feature.name === 'Walking Armory')) {
    const constitution = abilityMod(c.abilities.con)
    bonuses.push({ source: 'Walking Armory', encumbered: Math.ceil(constitution / 2), maximum: constitution })
  }
  let encumbered = Math.floor((5 + strength + bonuses.reduce((total, bonus) => total + bonus.encumbered, 0)) * sizeMultiplier)
  let maximum = Math.floor((10 + strength + bonuses.reduce((total, bonus) => total + bonus.maximum, 0)) * sizeMultiplier)
  if (c.systems.includes('pf2e') && c.activeSpells?.includes('Ant Haul')) {
    bonuses.push({ source: 'Ant Haul', encumbered: 3, maximum: 6 })
    encumbered += 3
    maximum += 6
  }
  return {
    encumbered,
    maximum,
    strength, size, sizeMultiplier, bonuses,
  }
}

export const WEAPON_GROUPS = ['Simple', 'Martial', 'Advanced', 'Unarmed'] as const
export const ARMOR_GROUPS = ['Light', 'Medium', 'Heavy', 'Unarmored'] as const

// Class text such as "Trained in simple weapons" plus feature text such as
// "Your proficiency ranks for light armor and unarmored defense increase to expert"
function groupRanks<G extends string>(c: Character, entries: ContentEntry[], groups: readonly G[], field: 'attack_proficiency' | 'defense_proficiency') {
  const parsed = memoForCharacter(c, entries, `groupRanks:${field}`, groups, () => {
    const ranks = Object.fromEntries(groups.map((g) => [g, 0])) as Record<G, number>
    const applies = field === 'attack_proficiency' ? /weapons?|unarmed attacks?/i : /armor|unarmored defense/i
    const mentioned = (text: string) => groups.filter((g) =>
      (new RegExp(`\\b${g}\\b`, 'i').test(text)
        && !(field === 'attack_proficiency' && g === 'Advanced'
          && /\badvanced\s+(?:firearms?|crossbows?)\b/i.test(text) && !/\badvanced\s+weapons?\b/i.test(text)))
      || field === 'defense_proficiency' && /\ball armor\b/i.test(text) && g !== 'Unarmored')
    const klass = byName(entries, 'class', c.className)
    const base = klass?.data[field]
    if (typeof base === 'string') {
      for (const m of base.matchAll(/(untrained|trained|expert|master|legendary) in ([^,]+)/gi)) {
        if (!applies.test(m[2])) continue
        const rank = rankFromText(m[1])
        for (const g of mentioned(m[2])) ranks[g] = Math.max(ranks[g], rank)
      }
    }
    for (const f of classFeatures(entries, c)) {
      for (const m of f.description.matchAll(/proficiency ranks? (?:for|in) ([^.]*?) increases? to (expert|master|legendary)/gi)) {
        if (!applies.test(m[1])) continue
        const rank = rankFromText(m[2])
        for (const g of mentioned(m[1])) ranks[g] = Math.max(ranks[g], rank)
      }
      for (const m of f.description.matchAll(/(?:gain (expert|master|legendary) proficiency in|proficiency ranks? increases? to (expert|master|legendary) for) ([^.]+)/gi)) {
        if (!applies.test(m[3])) continue
        const rank = rankFromText(m[1] || m[2])
        for (const g of mentioned(m[3])) ranks[g] = Math.max(ranks[g], rank)
      }
    }
    return ranks
  })
  return { ...parsed }
}

const baseWeaponRanks = (c: Character, entries: ContentEntry[]) => {
  const ranks = groupRanks(c, entries, WEAPON_GROUPS, 'attack_proficiency')
  if (c.systems.includes('pf2e') && c.className === 'Cleric') {
    const doctrine = selectedSubclass(c, entries)
    if (doctrine === 'Battle Creed') {
      ranks.Martial = Math.max(ranks.Martial, c.level >= 5 ? 2 : 1)
      if (c.level >= 5) {
        ranks.Simple = Math.max(ranks.Simple, 2)
        ranks.Unarmed = Math.max(ranks.Unarmed, 2)
      }
    }
    if (doctrine === 'Warpriest' && c.level >= 3) ranks.Martial = Math.max(ranks.Martial, c.level >= 7 ? 2 : 1)
    if (doctrine === 'Warpriest' && c.level >= 7 || doctrine === 'Cloistered Cleric' && c.level >= 11) {
      ranks.Simple = Math.max(ranks.Simple, 2)
      ranks.Unarmed = Math.max(ranks.Unarmed, 2)
    }
  }
  if (isWitchwarper(c)) {
    for (const category of ['Simple', 'Unarmed'] as const) {
      ranks[category] = Math.max(ranks[category], c.level >= 11 ? 2 : 1)
    }
  }
  if (c.systems.includes('sf2e') && c.className === 'Operative') {
    for (const category of ['Simple', 'Martial', 'Unarmed'] as const) {
      ranks[category] = Math.max(ranks[category], c.level >= 13 ? 2 : 1)
    }
  }
  ranks.Martial = Math.max(ranks.Martial, fatalMethodGrants(c).martialWeapons)
  return ranks
}
const proficiencyFeats = (c: Character, name: string) => c.feats.map((feat, index) => ({ feat, index }))
  .filter(({ feat }) => feat.name === name && featTakenLevel(feat) <= c.level)
  .sort((a, b) => featTakenLevel(a.feat) - featTakenLevel(b.feat) || a.index - b.index)

function weaponProficiencyGrants(c: Character, entries: ContentEntry[]) {
  return proficiencyFeats(c, 'Weapon Proficiency').map((selected, order) => ({
    ...selected,
    martial: order === 0 && baseWeaponRanks({ ...c, level: featTakenLevel(selected.feat) }, entries).Martial === 0,
  }))
}

export function technomancerFirmwareLanguages(c: Character, entries: ContentEntry[]) {
  const languages = new Set<string>()
  if (!c.systems.includes('sf2e') || c.className !== 'Technomancer') return languages
  if (c.technomancerProgrammingLanguage) languages.add(c.technomancerProgrammingLanguage)
  c.feats.forEach((feat, index) => {
    if (!feat.choice || featTakenLevel(feat) > c.level
      || !['Versatile Firmware', 'Versatile Technomancer'].includes(feat.name)
      || !featChoiceOptions(feat.name, c, entries, feat.slot ?? '', index)?.includes(feat.choice)) return
    languages.add(feat.choice)
  })
  return languages
}

export function weaponHasAncestryTrait(weapon: ContentEntry, entries: ContentEntry[]) {
  return entries.some(entry => ['ancestry', 'heritage'].includes(entry.kind) && !entry.deleted
    && weapon.traits.some(trait => trait.toLowerCase() === entry.name.toLowerCase()))
}

export function unconventionalWeaponChoice(entries: ContentEntry[], name: string) {
  const entry = weaponEntry(entries, name)
  if (entry?.data.named_weapon_source === 'Coldstar Pistols') return String(entry.data.named_weapon_base ?? 'Dueling Pistol')
  if (typeof entry?.data.proficiency_base === 'string') return entry.data.proficiency_base
  if (typeof entry?.data.named_weapon_base === 'string') return entry.data.named_weapon_base
  return entry?.data.weapon_grade_family === 'homebrew:slarp-rapid-laser-pistol'
    ? 'Rapid Laser Pistol' : combinationName(entries, name)
}

function unconventionalWeapon(c: Character, entries: ContentEntry[], weapon: ContentEntry) {
  const name = combinationName(entries, weapon.name)
  const proficiencyWeapon = weaponEntry(entries, unconventionalWeaponChoice(entries, name)) ?? weapon
  const identity = (value: string) => {
    const resolved = weaponEntry(entries, unconventionalWeaponChoice(entries, value))
    if (/^Shobhad Longrifle(?: \((?:Pathfinder|Starfinder)\))?$/.test(value) && resolved)
      return `Shobhad Longrifle:${resolved.systems.includes('sf2e') ? 'sf2e' : 'pf2e'}`
    const family = weaponGradeFamily(resolved)
    if (resolved?.systems.includes('sf2e') && usesWeaponUpgrades(resolved) && family)
      return `sf2e:${family}`
    return combinationName(entries, unconventionalWeaponChoice(entries, value))
  }
  return activeFeatsNamed(c, 'Unconventional Weaponry').find(feat => !!feat.choice && identity(feat.choice) === identity(name)
    && (uncommonWeapon(proficiencyWeapon) || !featRarity(proficiencyWeapon)
      || /^Shobhad Longrifle(?: \(Pathfinder\))?$/.test(weapon.name) && featRarity(weapon) === 'Rare' && feat.rareWeaponOverride)
    && featChoiceOptions(feat.name, c, entries, feat.slot ?? '', c.feats.indexOf(feat))?.some(option => identity(option) === identity(name)))
}

export function weaponAccessSources(c: Character, entries: ContentEntry[], weapon: ContentEntry) {
  const barbarianWarJavelinAccess = getSettings().barbarianWarJavelinAccess
    && c.className === 'Barbarian' && c.systems.includes('pf2e')
    && weapon.systems.includes('pf2e') && weapon.name === 'War Javelin' && featRarity(weapon) === 'Uncommon'
  const inventorFirearmAccess = getSettings().inventorFirearmAccess
    && c.className === 'Inventor' && c.systems.includes('pf2e')
    && weapon.systems.includes('pf2e') && featRarity(weapon) === 'Uncommon'
    && (String(weapon.data.weapon_group ?? '').toLowerCase() === 'firearm'
      || String(weapon.data.weapon_category ?? '').toLowerCase() === 'ammunition' && /firearm ammunition/i.test(weapon.name)
      || weapon.name === 'Bladed Gauntlet')
  return [...weaponFamiliarity(c, weapon, weaponCategory(weapon), entries).access,
    ...(unconventionalWeapon(c, entries, weapon) ? ['Unconventional Weaponry'] : []),
    ...(barbarianWarJavelinAccess ? ['Barbarian War Javelin Access'] : []),
    ...(inventorFirearmAccess ? ['Inventor Firearm Access'] : [])]
}

export function weaponRanks(c: Character, entries: ContentEntry[]) {
  const ranks = baseWeaponRanks(c, entries)
  if (weaponProficiencyGrants(c, entries).some((grant) => grant.martial)) ranks.Martial = Math.max(ranks.Martial, c.level >= 11 ? 2 : 1)
  if (c.level >= 11 && activeFeatsNamed(c, 'Martial Experience').length) {
    for (const category of ['Simple', 'Martial', 'Advanced'] as const) ranks[category] = Math.max(ranks[category], 1)
  }
  return ranks
}

function weaponTraining(c: Character, entries: ContentEntry[], weapon: OwnedWeapon, entry = weaponEntry(entries, weapon.name, weapon.id),
  highestRank = false, firmwareLanguages = technomancerFirmwareLanguages(c, entries), excludeMartialExercise = false) {
  const category = weaponCategory(entry)
  const advancedTraining = category === 'Advanced' && weaponProficiencyGrants(c, entries)
    .some((grant) => !grant.martial && [entry?.name, entry?.data.named_weapon_base].some(name => typeof name === 'string'
      && grant.feat.choice?.trim().toLowerCase() === name.toLowerCase()))
  const groupTraining = category === 'Advanced' && c.systems.includes('pf2e') && activeFeatsNamed(c, 'Advanced Weapon Training')
    .some(feat => feat.choice?.trim().toLowerCase() === String(entry?.data.weapon_group ?? '').trim().toLowerCase())
  const familiarity = entry ? weaponFamiliarity(c, entry, category, entries) : undefined
  const unconventional = entry && unconventionalWeapon(c, entries, entry)
  const ranks = weaponRanks(c, entries)
  const techFirmwareRank = category === 'Martial' && entry?.traits.some(trait => /^tech$/i.test(trait))
    && firmwareLanguages.has('DPS++') ? Math.max(1, ranks.Simple) : 0
  const familiarCategory = familiarity?.proficiency
  const unconventionalCategory = unconventional ? category === 'Advanced' ? 'Martial' : 'Simple' : undefined
  const innovationCategory = weapon.inventorInnovation && category === 'Advanced' && canBeWeaponInnovation(c, entries, weapon) ? 'Martial' : undefined
  const professionalSkills = c.systems.includes('sf2e') ? String(entry?.data.professional_skills ?? '').split(';').filter(Boolean) : []
  const skillRanks = professionalSkills.length ? ranksAt(c, entries) : {}
  const professionalRank = professionalSkills.length && (category === 'Martial' || category === 'Advanced')
    ? Math.min(ranks[category === 'Martial' ? 'Simple' : 'Martial'],
      Math.max(0, ...professionalSkills.map(skill => skillRankForName(skillRanks, skill)))) : 0
  const operative = c.systems.includes('sf2e') && c.className === 'Operative'
  const gun = operativeGun(entry)
  const strikerWeapon = operative && hasOperativeStriker(c, entries) && !!entry && !isRanged(entry)
    && (category === 'Unarmed' || (weaponHands(entries, weapon, c) ?? 2) <= 1)
    && entry.traits.some(trait => /^(agile|finesse)$/i.test(trait))
  const operativeRank = operative ? Math.max(
    gun && category === 'Advanced' ? c.level >= 19 ? 4 : c.level >= 13 ? 3 : c.level >= 5 ? 2 : 1 : 0,
    gun && (category === 'Simple' || category === 'Martial' && c.subclass !== 'Striker') || strikerWeapon
      ? c.level >= 13 ? 4 : c.level >= 5 ? 3 : 2 : 0,
  ) : 0
  const gunslingerFirearmRank = c.systems.includes('pf2e') && c.className === 'Gunslinger'
    && /^(?:firearms?|crossbows?)$/i.test(String(entry?.data.weapon_group ?? ''))
    ? category === 'Advanced' ? c.level >= 13 ? 3 : c.level >= 5 ? 2 : c.level >= 1 ? 1 : 0
      : c.level >= 13 ? 4 : c.level >= 5 ? 3 : c.level >= 1 ? 2 : 0
    : 0
  const alchemicalBomb = c.systems.includes('pf2e') && entry?.data.alchemical_bomb
    && (entry.traits.some(trait => /^alchemical$/i.test(trait))
      || /^alchemical bombs$/i.test(String(entry.data.item_subcategory ?? '')))
  const alchemistBombRank = alchemicalBomb && c.className === 'Alchemist'
    ? c.level >= 15 ? 3 : c.level >= 7 ? 2 : 1 : 0
  const dedicationBombRank = alchemicalBomb && activeFeatsNamed(c, 'Alchemist Dedication').length ? 1 : 0
  const favoredWeaponRank = c.level >= 19 ? 4 : c.level >= 13 ? 3 : c.level >= 5 ? 2 : 1
  const avengerRank = rogueRackets(c, entries).includes('Avenger') && isFavoredWeapon(c, entries, weapon.name)
    ? Math.max(1, baseWeaponRanks(c, entries).Simple, baseWeaponRanks(c, entries).Martial) : 0
  const clericFavored = c.className === 'Cleric' && c.systems.includes('pf2e') && c.level >= 1
    && isFavoredWeapon(c, entries, weapon.name)
  const clericDoctrine = clericFavored ? selectedSubclass(c, entries) : undefined
  const clericRank = clericFavored
    ? clericDoctrine === 'Warpriest' && c.level >= 19 ? 3
      : clericDoctrine === 'Battle Creed' ? c.level >= 13 ? 3 : c.level >= 5 ? 2 : 1
      : clericDoctrine === 'Warpriest' && c.level >= 7 || clericDoctrine === 'Cloistered Cleric' && c.level >= 11 ? 2 : 1
    : 0
  const vindicatorRank = isVindicator(c, entries) && isFavoredWeapon(c, entries, weapon.name)
    ? Math.max(favoredWeaponRank, category === 'Advanced' ? ranks.Martial : 0) : 0
  const martialExperience = activeFeatsNamed(c, 'Martial Experience').length > 0
  const expertise = familiarity?.expertise || unconventional && activeFeatsNamed(c, 'Unconventional Expertise').length > 0
  const warriorLegendRank = isWarriorOfLegend(c) && isWarriorLegendWeapon(entry) && c.level >= 5
    ? category === 'Advanced' ? c.level >= 13 ? 3 : 2 : c.level >= 13 ? 4 : 3 : 0
  const swordsGoblinRank = c.systems.includes('pf2e') && activeFeatsNamed(c, 'Swordsgoblin').length
    && /^Explosive Dogslicer(?: \((?:Melee|Ranged)\))?$/i.test(entry?.name ?? weapon.name)
    ? Math.max(...Object.values(ranks), ['Fighter', 'Gunslinger'].includes(c.className ?? '')
      ? c.level >= 13 ? 4 : c.level >= 5 ? 3 : 2 : 0) : 0
  const martialExercise = !excludeMartialExercise && c.systems.includes('pf2e') && ['Simple', 'Martial'].includes(category)
    && activeFeatsNamed(c, 'Martial Exercise').some(feat => feat.choice?.trim()
      && feat.choice.trim().toLowerCase() === String(entry?.data.weapon_group ?? '').trim().toLowerCase())
  const martialExerciseRank = martialExercise ? memoForCharacter(c, entries, 'martialExerciseWeaponRank', 'rank', () => {
    let best = Math.max(ranks.Simple, ranks.Martial, ranks.Advanced)
    for (const candidate of entries) {
      if (best >= 4) break
      if (candidate.kind !== 'weapon' || candidate.deleted || !candidate.systems.includes('pf2e')
        || weaponCategory(candidate) === 'Unarmed') continue
      const sample: OwnedWeapon = { id: candidate.id, name: candidate.name, potency: 0, striking: 0, runes: [] }
      best = Math.max(best, weaponTraining(c, entries, sample, candidate, false, firmwareLanguages, true).rank)
    }
    return best >= 2 ? best : 0
  }) : 0
  const rank = Math.max(category === 'Unarmed' ? 1 : 0, ranks[category], familiarCategory ? ranks[familiarCategory] : 0,
    unconventionalCategory ? ranks[unconventionalCategory] : 0, innovationCategory ? ranks[innovationCategory] : 0,
    familiarity?.trained ? 1 : 0, expertise ? Math.max(...Object.values(baseWeaponRanks(c, entries))) : 0,
    advancedTraining ? c.level >= 11 ? 2 : 1 : 0, groupTraining ? ranks.Martial : 0, avengerRank, clericRank, vindicatorRank, operativeRank, gunslingerFirearmRank, professionalRank,
    warriorLegendRank, techFirmwareRank, swordsGoblinRank, alchemistBombRank, dedicationBombRank, martialExerciseRank,
    highestRank ? Math.max(...Object.values(ranks)) : 0)
  const proficiencySources = [
    { name: category, rank: Math.max(category === 'Unarmed' ? 1 : 0, ranks[category]) },
    ...(familiarCategory ? [{ name: `${familiarCategory} via weapon familiarity`, rank: ranks[familiarCategory] }] : []),
    ...(unconventionalCategory ? [{ name: `${unconventionalCategory} via Unconventional Weaponry`, rank: ranks[unconventionalCategory] }] : []),
    ...(innovationCategory ? [{ name: 'Martial via Weapon Innovation', rank: ranks.Martial }] : []),
    ...(familiarity?.trained ? [{ name: 'Weapon familiarity training', rank: 1 }] : []),
    ...(expertise ? [{ name: 'Weapon expertise', rank: Math.max(...Object.values(baseWeaponRanks(c, entries))) }] : []),
    ...(advancedTraining ? [{ name: 'Weapon Proficiency feat', rank: c.level >= 11 ? 2 : 1 }] : []),
    ...(groupTraining ? [{ name: 'Advanced Weapon Training', rank: ranks.Martial }] : []),
    ...(martialExerciseRank ? [{ name: 'Martial Exercise', rank: martialExerciseRank }] : []),
    ...(avengerRank ? [{ name: 'Avenger favored weapon', rank: avengerRank }] : []),
    ...(clericRank ? [{ name: 'Cleric favored weapon', rank: clericRank }] : []),
    ...(vindicatorRank ? [{ name: 'Vindicator favored weapon', rank: vindicatorRank }] : []),
    ...(operativeRank ? [{ name: strikerWeapon ? 'Striker' : 'Operative', rank: operativeRank }] : []),
    ...(gunslingerFirearmRank ? [{ name: 'Gunslinger firearm and crossbow proficiency', rank: gunslingerFirearmRank }] : []),
    ...(alchemistBombRank ? [{ name: 'Alchemist alchemical bomb proficiency', rank: alchemistBombRank }] : []),
    ...(dedicationBombRank ? [{ name: 'Alchemist Dedication', rank: dedicationBombRank }] : []),
    ...(professionalRank ? [{ name: 'Professional', rank: professionalRank }] : []),
    ...(warriorLegendRank ? [{ name: 'Warrior of Legend', rank: warriorLegendRank }] : []),
    ...(swordsGoblinRank ? [{ name: 'Swordsgoblin', rank: swordsGoblinRank }] : []),
    ...(techFirmwareRank ? [{ name: 'DPS++ Firmware Enhancement', rank: techFirmwareRank }] : []),
    ...(highestRank ? [{ name: 'Cairn Form: highest weapon proficiency', rank: Math.max(...Object.values(ranks)) }] : []),
    ...(martialExperience ? [{ name: 'Martial Experience', rank: c.level >= 11 ? 1 : 0 }] : []),
  ].filter(source => source.rank === rank).map(source => source.name)
  return { category, rank, familiarity, martialExperience, proficiencySources }
}

function baseArmorRanks(c: Character, entries: ContentEntry[]) {
  const ranks = groupRanks(c, entries, ARMOR_GROUPS, 'defense_proficiency')
  if (c.systems.includes('pf2e') && c.className === 'Cleric' && selectedSubclass(c, entries) === 'Warpriest') {
    ranks.Light = Math.max(ranks.Light, c.level >= 13 ? 2 : 1)
    ranks.Medium = Math.max(ranks.Medium, c.level >= 13 ? 2 : 1)
  }
  if (isBattleHarbinger(c, entries)) {
    const rank = c.level >= 19 ? 3 : c.level >= 13 ? 2 : 1
    ranks.Light = Math.max(ranks.Light, rank)
    ranks.Medium = Math.max(ranks.Medium, rank)
    if (c.level >= 19) ranks.Unarmored = Math.max(ranks.Unarmored, 3)
  }
  if (isWitchwarper(c)) {
    for (const category of ['Light', 'Unarmored'] as const) {
      ranks[category] = Math.max(ranks[category], c.level >= 13 ? 2 : 1)
    }
  }
  ranks.Medium = Math.max(ranks.Medium, fatalMethodGrants(c).mediumArmor)
  const klass = byName(entries, 'class', c.className)
  for (const group of ARMOR_GROUPS) {
    const key = group === 'Unarmored' ? 'unarmored' : `${group.toLowerCase()}_armor`
    ranks[group] = Math.max(ranks[group], rankFromText(klass?.data[`${key}_proficiency`]))
  }
  if (isWarriorOfLegend(c)) ranks.Heavy = 0
  return ranks
}

export function armorRanks(c: Character, entries: ContentEntry[]) {
  const ranks = baseArmorRanks(c, entries)
  if (c.systems.includes('pf2e') && c.className === 'Gunslinger'
    && (selectedSubclass(c, entries) === 'Way of the Balestriere'
      || activeFeatsNamed(c, 'Versatile Gunslinger').some(feat => feat.choice === 'Way of the Balestriere'))) {
    const medium = groupRanks(c, entries, ARMOR_GROUPS, 'defense_proficiency').Medium
    ranks.Heavy = Math.max(ranks.Heavy, 1, medium >= 2 ? Math.min(medium, 3) : 0)
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Solar Rampart').length)
    ranks.Heavy = Math.max(ranks.Heavy, 1, ranks.Medium >= 2 ? ranks.Medium : 0)
  if (rogueRackets(c, entries).some(racket => racket === 'Ruffian' || racket === 'Avenger')) ranks.Medium = Math.max(ranks.Medium, ranks.Light, 1)
  if (envoyLeadershipStyles(c, entries).some(({ entry }) => entry.name === 'From the Front'))
    ranks.Medium = Math.max(ranks.Medium, ranks.Light)
  if (activeFeatsNamed(c, 'Animal Skin').length) ranks.Unarmored = Math.max(ranks.Unarmored, 2)
  if (activeFeatsNamed(c, 'Invulnerable Rager').length) {
    const barbarianMedium = c.className === 'Barbarian'
      ? groupRanks(c, entries, ARMOR_GROUPS, 'defense_proficiency').Medium : 0
    ranks.Heavy = Math.max(ranks.Heavy, 1, barbarianMedium >= 2 ? barbarianMedium : 0)
  }
  const mountainSkin = activeFeatsNamed(c, 'Mountain Skin')[0]
  if (mountainSkin && c.systems.includes('pf2e')) {
    const level = featTakenLevel(mountainSkin)
    const prior = armorRanks({ ...c, level,
      feats: c.feats.filter(feat => feat.name !== 'Mountain Skin' && featTakenLevel(feat) <= level) }, entries)
    const classRanks = baseArmorRanks(c, entries)
    const classArmorRank = Math.max(classRanks.Light, classRanks.Medium, classRanks.Heavy)
    for (const group of ['Medium', 'Heavy'] as const) {
      if (!prior[group]) ranks[group] = Math.max(ranks[group], 1, classArmorRank >= 2 ? classArmorRank : 0)
    }
  }
  const guardianDedications = proficiencyFeats(c, 'Guardian Dedication')
  const guardianArmorGroups = new Set<typeof ARMOR_GROUPS[number]>()
  for (const { feat } of guardianDedications) {
    const level = featTakenLevel(feat)
    const prior = armorRanks({ ...c, level,
      feats: c.feats.filter(other => other.name !== 'Guardian Dedication' && featTakenLevel(other) <= level) }, entries)
    const granted = prior.Light && prior.Medium ? ['Heavy'] as const : ['Light', 'Medium'] as const
    for (const group of granted) {
      guardianArmorGroups.add(group)
      ranks[group] = Math.max(ranks[group], 1)
    }
  }
  if (guardianArmorGroups.size) {
    const classRanks = baseArmorRanks(c, entries)
    const armorExpertise = Math.max(...ARMOR_GROUPS.filter(group => group !== 'Unarmored').map(group => classRanks[group]))
    const unarmoredExpertise = c.level >= 13 ? classRanks.Unarmored : 0
    const grantedRank = Math.max(armorExpertise, unarmoredExpertise)
    if (grantedRank >= 2) for (const group of guardianArmorGroups) ranks[group] = Math.max(ranks[group], grantedRank)
  }
  const granted = new Set<typeof ARMOR_GROUPS[number]>()
  const armorProficiencyGrants = [
    ...proficiencyFeats(c, 'Armor Proficiency'),
    ...automaticFeatGrants(c, entries).filter(grant => grant.name === 'Armor Proficiency')
      .map(grant => ({ feat: { name: grant.name, type: 'General Feat', level: grant.level }, index: -1 })),
  ].sort((a, b) => featTakenLevel(a.feat) - featTakenLevel(b.feat) || a.index - b.index)
  for (const { feat } of armorProficiencyGrants) {
    const prior = baseArmorRanks({ ...c, level: featTakenLevel(feat) }, entries)
    const group = ARMOR_GROUPS.find((group) => group !== 'Unarmored' && !prior[group] && !granted.has(group))
    if (!group) continue
    granted.add(group)
    ranks[group] = Math.max(ranks[group], c.level >= 13 ? 2 : 1)
  }
  const bulwark = activeFeatsNamed(c, 'Infernal Bulwark')[0]
  if (bulwark) {
    const level = featTakenLevel(bulwark)
    const prior = armorRanks({ ...c, level,
      feats: c.feats.filter(feat => feat.name !== bulwark.name && featTakenLevel(feat) <= level) }, entries).Heavy
    ranks.Heavy = Math.max(ranks.Heavy, prior ? 2 : 1)
  }
  if (technomancerFirmwareLanguages(c, entries).has('FORTRUN'))
    ranks.Medium = Math.max(ranks.Medium, ranks.Light, 1)
  return ranks
}

// Mystic Armor replaces worn armor while active: item bonus to AC, Dex cap +5, unarmored proficiency
export function mysticArmor(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e') || !isSpellActive(c, entries, 'Mystic Armor')) return undefined
  const rank = Math.max(1, Math.min(10, dailySpellAvailableRank(c, entries, 'Mystic Armor') ?? Math.ceil(c.level / 2)))
  return { rank, ac: rank >= 10 ? 3 : rank >= 6 ? 2 : 1, save: c.level >= 4 && rank >= 4 ? rank >= 10 ? 3 : rank >= 8 ? 2 : 1 : 0 }
}

export function armorSaveBonus(c: Character, entries: ContentEntry[]) {
  const mystic = mysticArmor(c, entries)
  if (mystic) return mystic.save
  const worn = wornArmor(c, entries)
  const entry = worn && armorEntry(c, entries, worn.name, worn.id)
  const resilient = worn?.resilient ?? 0
  const holyWarrior = entry?.data.named_armor_source === 'Armor of the Holy Warrior' && resilient >= 2 ? resilient + 1 : resilient
  return Math.max(holyWarrior, num(entry?.data.grade_save_bonus))
}

export type TotalPart = { label: string; value: number; note?: string }
export type TotalBreakdown = { total: number; parts: TotalPart[]; notes?: string[] }

export function savingThrowBreakdown(c: Character, entries: ContentEntry[], name: 'Fortitude' | 'Reflex' | 'Will',
  ranks = ranksAt(c, entries)): TotalBreakdown {
  const ability = { Fortitude: 'con', Reflex: 'dex', Will: 'wis' } as const
  const rank = ranks[name] ?? 0
  const armor = wornArmor(c, entries)
  const mutagenItem = mutagenItemBonus(c, name, 'save', entries)
  const mutagenDrawback = mutagenPenalty(c, name, 'save', entries)
  const item = Math.max(armorSaveBonus(c, entries), mutagenItem?.value ?? 0)
  const researched = researchedSpellResistance(c, entries)
  const mindward = name === 'Will' && c.systems.includes('sf2e') && activeFeatsNamed(c, 'Mindward Shield').length
    && equippedShield(c)?.id === 'granted-shield:solarian' && shieldRaised(c) ? raisedShieldBonus(c, entries) : 0
  const balestriere = name === 'Reflex' && c.systems.includes('pf2e') && c.className === 'Gunslinger'
    && shieldRaised(c) && (selectedSubclass(c, entries) === 'Way of the Balestriere'
      || activeFeatsNamed(c, 'Versatile Gunslinger').some(feat => feat.choice === 'Way of the Balestriere'))
    ? raisedShieldBonus(c, entries) : 0
  const parts: TotalPart[] = [
    { label: ABILITY_LABEL[ability[name]], value: abilityMod(c.abilities[ability[name]]) },
    { label: 'Proficiency', value: proficiencyBonus(rank, c.level), note: RANKS[rank] },
    { label: mysticArmor(c, entries) ? 'Mystic Armor (item)' : armor
      ? `${armorDisplayName({ name: armor.name }, armorEntry(c, entries, armor.name, armor.id))} (resilient or grade)` : 'Item', value: item },
  ]
  if (mutagenDrawback) parts.push({ label: mutagenDrawback.source, value: -mutagenDrawback.value })
  const heroicDefiance = isFeatEffectActive(c, 'Heroic Defiance')
  const rallyingAnthem = isSpellActive(c, entries, 'Rallying Anthem')
  const armorHeroism = additionalArmorHeroism(c, armor ?? null)
  const statusBonus = Math.max(heroicDefiance || rallyingAnthem ? 1 : 0, armorHeroism?.value ?? 0)
  if (statusBonus)
    parts.push({ label: `${[statusBonus === 1 && heroicDefiance && 'Heroic Defiance',
      statusBonus === 1 && rallyingAnthem && 'Rallying Anthem',
      armorHeroism?.value === statusBonus && armorHeroism.source].filter(Boolean).join(' / ')} (status)`, value: statusBonus })
  if (mindward) parts.push({ label: 'Mindward Shield (circumstance)', value: mindward })
  if (c.raging && isFeatEffectActive(c, 'Desperate Wrath'))
    parts.push({ label: 'Desperate Wrath', value: -1 })
  const clumsy = name === 'Reflex' ? giantWeaponClumsy(c, entries) : 0
  const drained = name === 'Fortitude' && hasDivineIntercession(c, 'Asmodeus', 'major-curse') ? 4 : 0
  const condition = conditionPenalty(c, ability[name])
  const penalty = Math.max(condition, clumsy, drained)
  if (penalty) parts.push({ label: drained === penalty ? 'Asmodeus Major Curse: drained 4 (condition) (status)'
    : clumsy === penalty ? `${giantClumsySource(c, entries)}: clumsy (status)`
      : 'Conditions (status)', value: -penalty })
  if (name === 'Reflex' && c.systems.includes('pf2e') && c.mountedCompanionId
    && c.companions?.some(companion => companion.id === c.mountedCompanionId)) {
    const saddle = activeFeatsNamed(c, 'Born In The Saddle').length > 0
    parts.push({ label: saddle ? 'Mounted: Born In The Saddle (circumstance)' : 'Mounted (circumstance)', value: saddle ? -1 : -2 })
  }
  const total = parts.reduce((sum, part) => sum + part.value, 0)
  const mightyBulwark = name === 'Reflex' && activeFeatsNamed(c, 'Mighty Bulwark').length > 0
  const armorAce = name === 'Reflex' && !!armor && activeFeatsNamed(c, 'Armor Ace').length > 0
  const naturalBulwark = !!armor && !!armorEntry(c, entries, armor.name, armor.id)?.traits.some(trait => trait.toLowerCase() === 'bulwark')
  const bulwark = name === 'Reflex' && (mightyBulwark ? 'Mighty Bulwark' : armor && (activeFeatsNamed(c, 'Infernal Bulwark').length ? 'Infernal Bulwark'
    : armorEntry(c, entries, armor.name, armor.id)?.traits.some(trait => trait.toLowerCase() === 'bulwark')
      ? armorDisplayName({ name: armor.name }, armorEntry(c, entries, armor.name, armor.id)) : undefined))
  const guardianArmorBonus = name === 'Reflex' && armor && c.className === 'Guardian'
    && classFeatures(entries, c).some(feature => feature.name === 'Guardian Mastery')
    ? num(armorEntry(c, entries, armor.name, armor.id)?.data.ac) + (armor.potency ?? 0)
      + (armorEntry(c, entries, armor.name, armor.id)?.traits.some(trait => trait.toLowerCase() === 'bulwark') ? 1 : 0)
    : undefined
  const notes = [
    ...additionalArmorSaveNotes(armor && armorEntry(c, entries, armor.name, armor.id), armor, name),
    ...(balestriere ? [`Way of the Balestriere: ${signed(total + balestriere)} against effects passing through your shield (+${balestriere} circumstance; circumstance bonuses do not stack).`] : []),
    ...(name === 'Fortitude' && ghoulStomach(c)
      ? [`Ghoul Stomach: ${signed(total + ghoulStomach(c)!.bonus)} against ingested poisons and to Retch while sickened (+${ghoulStomach(c)!.bonus} circumstance; circumstance bonuses do not stack).`] : []),
    ...(name === 'Will' && neuralDampener(c)?.augmentation.mentalDefenseActive
      ? [`Neural Dampener: ${signed(total + Math.max(0, neuralDampener(c)!.bonus - mindward))} to Will saves and +${neuralDampener(c)!.bonus} circumstance to Will DC against mental effects; circumstance bonuses do not stack.`] : []),
    ...(name === 'Will' && c.zealousConvictionRank !== undefined && Number.isInteger(c.zealousConvictionRank)
      && c.zealousConvictionRank >= 6 && c.zealousConvictionRank <= 10
      ? [`Zealous Conviction: +${c.zealousConvictionRank >= 9 ? 3 : 2} status against mental effects; status bonuses do not stack.`] : []),
    ...hellknightSkillNotes(c, name).map(benefit => `${benefit.name}: ${benefit.description}`),
    ...(activeFeatsNamed(c, 'Inured to Alchemy').length
      ? ['Inured to Alchemy: against alchemical poisons, drugs, or addiction, a successful save reduces the stage by 2 and a critical success by 3; reduce each improvement by 1 for virulent afflictions.'] : []),
    ...(name === 'Will' && c.raging && activeFeatsNamed(c, 'Perfect Clarity').length
      ? [`Perfect Clarity: reroll a failed or critically failed Will save at ${signed(total + Math.max(0, 2 - mindward))} (+2 circumstance), use the better result, then end Rage.`] : []),
    ...(c.raging && activeFeatsNamed(c, 'Draconic Arrogance').length
      ? [`Draconic Arrogance: ${signed(total + 2)} against emotion effects (+2 status; status bonuses do not stack).`] : []),
    ...(c.raging && barbarianInstinct(c, entries) === 'superstition'
      ? [`Superstitious Resilience: ${signed(total + 2)} against magic (+2 status; status bonuses do not stack).`] : []),
    ...(name === 'Reflex' && isFeatEffectActive(c, 'Verdant Metamorphosis')
      ? ['Verdant Rest: Reflex successes and critical successes become failures.'] : []),
    ...(c.systems.includes('pf2e') && isSpellActive(c, entries, 'Qi Form')
      ? [`Qi Form: ${signed(total - 2)} against emotion effects (-2 status penalty); ${signed(total + 2)} against other mental effects (+2 status; status bonuses do not stack).`] : []),
    ...(activeFeatsNamed(c, 'Timeless Nature').length
      ? ['Timeless Nature: +2 status against diseases and primal magic; status bonuses do not stack.'] : []),
    ...(activeFeatsNamed(c, 'Breath Control').length || isFeatEffectActive(c, 'Fisheye')
      ? [`${isFeatEffectActive(c, 'Fisheye') ? 'Fisheye' : 'Breath Control'}: +1 circumstance against inhaled${isFeatEffectActive(c, 'Fisheye') ? ' or olfactory' : ''} effects; a success becomes a critical success. Circumstance bonuses do not stack.`] : []),
    ...(purifyAirActive(c)
      ? ['Purify Air: +2 circumstance against inhaled poison, olfactory, and other breathing-dependent effects within 15 feet of the familiar, at the GM’s discretion. Circumstance bonuses do not stack.'] : []),
    ...(activeFeatsNamed(c, 'Current Spell').length && c.currentSpell
      ? [`Current Spell: +1 circumstance against ${c.currentSpell === 'air and water' ? 'air or water' : c.currentSpell} effects; circumstance bonuses do not stack.`] : []),
    ...(c.systems.includes('pf2e') && activeFeatsNamed(c, 'Fire Resistance').length
      ? ['Fire Resistance: +1 circumstance against fire effects; circumstance bonuses do not stack.'] : []),
    ...(bulwark
      ? [`${bulwark}: ${signed(total + Math.max(0, (mightyBulwark ? 4 : 3) - abilityMod(c.abilities.dex)))} on damaging Reflex saves using a +${mightyBulwark ? 4 : 3} circumstance bonus instead of Dexterity, if higher${mightyBulwark ? '' : " (requires armor with the bulwark trait)"}.`] : []),
    ...(armorAce ? [`Armor Ace: when donning armor, grant it bulwark; on damaging Reflex saves use +${naturalBulwark ? 4 : 3} instead of Dexterity (${signed(total - abilityMod(c.abilities.dex) + (naturalBulwark ? 4 : 3))}).`] : []),
    ...(guardianArmorBonus !== undefined
      ? [`Guardian Mastery: ${signed(total + Math.max(0, guardianArmorBonus - abilityMod(c.abilities.dex)))} on damaging Reflex saves using your armor's item bonus to AC (${signed(guardianArmorBonus)}) instead of Dexterity, if higher; a success becomes a critical success.`] : []),
    ...(researched ? [`Researched Spell Resistance: +1 circumstance against ${researched.traditions.join(', ')} spells and effects; circumstance bonuses do not stack.`] : []),
    ...(activeFeatsNamed(c, 'Hazard Finder').length
      ? ['Hazard Finder +1 circumstance against hazard effects; circumstance bonuses do not stack.'] : []),
    ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Danger Awareness').length
      ? ['Danger Awareness +1 circumstance against traps; circumstance bonuses do not stack.'] : []),
    ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Fearless').length
      ? ['Fearless: a successful save against a fear effect becomes a critical success.'] : []),
    ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Harmonic Shielding').length
      ? ['Harmonic Shielding: a successful save against a sonic effect becomes a critical success.'] : []),
    ...(activeFeatsNamed(c, "Death's Drums").length && name === 'Fortitude'
      ? ["Death's Drums +2 circumstance to Fortitude saves while taking persistent damage or wounded 1 or higher."] : []),
    ...(activeFeatsNamed(c, 'Spell Survivor').length
      ? [`Spell Survivor: after a critical success against a spell with Orc Superstition or Pervasive Superstition, gain resistance ${c.level >= 9 ? Math.floor((c.level - 5) / 4) + 1 : 1} to all damage from that caster until the end of their next turn.`] : []),
    ...(activeFeatsNamed(c, "Know Oneself").length
      ? ["Know Oneself: a critical failure against an emotion effect becomes a failure."] : []),
    ...(activeFeatsNamed(c, "Bounce Back").length
      ? ["Bounce Back: losing the dying condition does not increase your wounded value."] : []),
    ...(activeFeatsNamed(c, 'First World Resistance').length
      ? ['First World Resistance +1 circumstance against primal effects; circumstance bonuses do not stack.'] : []),
    ...(activeFeatsNamed(c, 'Parthenogenic Hatchling').length
      ? ['Parthenogenic Hatchling +1 circumstance against diseases; a success becomes a critical success. If another ability would improve the save this way, a critical failure becomes a failure instead.'] : []),
  ]
  return { total, parts, notes: notes.length ? notes : undefined }
}

export function defenseSummary(c: Character, entries: ContentEntry[]) {
  const ranks = ranksAt(c, entries)
  return {
    perception: abilityMod(c.abilities.wis) + proficiencyBonus(ranks.Perception ?? 0, c.level)
      + perceptionItemBonus(c, entries) + perceptionCircumstanceBonus(c) + (additionalArmorHeroism(c, wornArmor(c, entries) ?? null)?.value ?? 0) - conditionPenalty(c, 'wis'),
    ac: armorClass(c, entries),
    hp: maxHp(c, entries),
    fortitude: savingThrowBreakdown(c, entries, 'Fortitude', ranks).total,
    reflex: savingThrowBreakdown(c, entries, 'Reflex', ranks).total,
    will: savingThrowBreakdown(c, entries, 'Will', ranks).total,
  }
}

const cap = (v: string) => v[0].toUpperCase() + v.slice(1)

export const INFERNAL_BULWARK_ORDERS: Record<string, string> = {
  'Order of the Chain': 'electricity', 'Order of the Crucible': 'cold', 'Order of the Eclipse': 'void', 'Order of the Pyre': 'fire',
}

const HELLKNIGHT_ORDERS = [...new Set([...Object.keys(INFERNAL_BULWARK_ORDERS),
  'Order of the Gate', 'Order of the Godclaw', 'Order of the Nail', 'Order of the Pike', 'Order of the Rack', 'Order of the Scourge', 'Order of the Torrent'])].sort()

const ARMOR_SPECIALIZATIONS: Record<string, {
  kind: 'damage' | 'resistance' | 'reduction'; damage?: string; label: string; medium: number; heavy: number
}> = {
  wood: { kind: 'damage', damage: 'Piercing', label: 'Piercing Damage', medium: 3, heavy: 5 },
  skeletal: { kind: 'resistance', damage: 'Precision', label: 'Precision Resistance', medium: 3, heavy: 5 },
  composite: { kind: 'resistance', damage: 'Piercing', label: 'Piercing Resistance', medium: 1, heavy: 2 },
  leather: { kind: 'resistance', damage: 'Bludgeoning', label: 'Bludgeoning Resistance', medium: 1, heavy: 2 },
  plate: { kind: 'resistance', damage: 'Slashing', label: 'Slashing Resistance', medium: 1, heavy: 2 },
  chain: { kind: 'reduction', label: 'Critical Hit Damage Reduction', medium: 4, heavy: 6 },
}

// Armor specialization comes from class features and feats that mention it; its effect depends on the worn armor's group
export const isHellknightArmor = (armor?: ContentEntry) => /^Hellknight (?:Breastplate|Half Plate|Plate)\b/i.test(armor?.name ?? '')

export function hellknightArmorWorn(c: Character, entries: ContentEntry[]) {
  const worn = wornArmor(c, entries)
  return !!worn && isHellknightArmor(armorEntry(c, entries, worn.name, worn.id))
}

export function armorSpecialization(c: Character, entries: ContentEntry[]) {
  const worn = wornArmor(c, entries)
  if (!worn) return undefined
  const armor = armorEntry(c, entries, worn.name, worn.id)
  const groups = tokens(armor?.data.armor_group).map((g) => g.toLowerCase())
  const category = String(armor?.data.armor_category ?? '').toLowerCase()
  // Class features apply to every group; feats may limit it to named groups and armor categories
  const fromClass = !category || ['medium', 'heavy'].includes(category)
    ? classFeatures(entries, c).find((f) => /armor specialization/i.test(`${f.name} ${f.description}`)) : undefined
  const fromFeat = c.feats.find((f) => {
    if (featTakenLevel(f) > c.level) return false
    const e = selectedFeatEntry(c, entries, f.name, f.sourceId)
    if (f.name === 'Hellknight Preferment') return false
    if (!e?.data.grants_armor_specialization && !/armor specialization/i.test(f.name)) return false
    const allowed = tokens(e?.data.grants_armor_groups).map((g) => g.toLowerCase())
    const categories = tokens(e?.data.grants_armor_categories).map((g) => g.toLowerCase())
    if (f.name === 'Unshaken in Iron' && e?.systems.includes('pf2e')) {
      return category === 'light' || ['medium', 'heavy'].includes(category) && armorProficiencyRank(c, entries, armor) >= 1
    }
    return (!allowed.length || groups.some((g) => allowed.includes(g))) && (!categories.length || categories.includes(category))
  })
  const preferment = isHellknightArmor(armor) ? activeFeatsNamed(c, 'Hellknight Preferment')[0] : undefined
  if (!fromClass && !fromFeat && !preferment) return undefined
  const group = groups.map((g) => entries.find((e) => e.kind === 'armorGroup' && !e.deleted && e.name.toLowerCase() === g)).find(Boolean)
  if (!group) return undefined
  const rule = ARMOR_SPECIALIZATIONS[group.name.toLowerCase()]
  const base = category === 'medium' ? rule?.medium : category === 'heavy' ? rule?.heavy : undefined
  const improvement = armor?.data.armor_grade ? num(armor.data.grade_save_bonus) : worn.potency
  const unshaken = activeFeatsNamed(c, 'Unshaken in Iron').some(feat =>
    selectedFeatEntry(c, entries, feat.name, feat.sourceId)?.systems.includes('pf2e'))
    && tenaciousStanceActive(c, entries) ? -starfinderArmorPenalties(c, entries).check : 0
  const benefit = rule && base !== undefined ? { kind: rule.kind, damage: rule.damage,
    value: base + improvement + (preferment && rule.kind === 'resistance' ? 1 : 0) + unshaken } : undefined
  const summary = benefit ? `${benefit.value} ${rule.label}`
    : rule ? `Value not specified for ${category || 'unknown-category'} armor` : undefined
  return {
    group: group.name, armor: armorDisplayName({ name: worn.name }, armor), feat: fromClass ? undefined : fromFeat?.name ?? preferment?.name, feature: fromClass?.name,
    effect: group.description.replace(/^Source .*?pg\. \d+\s*/i, ''), benefit, summary,
  }
}

function hellknightFeatCount(c: Character, entries: ContentEntry[]) {
  return c.feats.filter(feat => featTakenLevel(feat) <= c.level
    && /\bHellknight\b/.test(String(selectedFeatEntry(c, entries, feat.name, feat.sourceId)?.data.archetype ?? ''))).length
}

// Resistances from heritage, ancestry, background, class features, feats, carried items and worn armor (structured effects or synced "damage=value" data)
const FEAT_RESISTANCES: Record<string, Record<string, number | 'half'>> = {
  'Blast Resistance': { fire: 3, sonic: 3 }, 'Favor of Heaven': { good: 5, evil: 5 }, 'Inured to the Heat': { fire: 4 },
  'Nothing but Fluff': { precision: 'half' },
  'Skeletal Resistance': { cold: 2, electricity: 2, fire: 2, piercing: 2, slashing: 2 },
}

export function fastHealing(c: Character) {
  if (!c.systems.includes('pf2e')) return []
  return [
    ...(activeFeatsNamed(c, "Grand Medic's Mask").length ? [{ value: 5, source: "Grand Medic's Mask" }] : []),
    ...(activeFeatsNamed(c, 'Golden Body').length ? [{ value: 20, source: 'Golden Body',
      note: 'Applies while you have at least 1 HP.' }] : []),
    ...(activeFeatsNamed(c, 'Sanguine Mastery').length ? [{ value: Math.floor(c.level / 2), source: 'Sanguine Mastery',
      note: 'Applies while an enemy within 30 feet is bleeding; inactive while dying.' }] : []),
  ]
}

export function resistances(c: Character, entries: ContentEntry[]) {
  const sources = [
    ...characterHeritages(c, entries),
    c.ancestry ? byName(entries, 'ancestry', c.ancestry) : undefined,
    c.background ? byName(entries, 'background', c.background) : undefined,
    ...classFeatures(entries, c),
    ...c.feats.filter((feat) => featTakenLevel(feat) <= c.level
      && !['Coagulation', "Death's Indifference", 'Primal Aegis', 'Harden Flesh', 'Heart of the Kaiju', 'Wasteland Warrior', 'Radiation Resistant', 'Radioactive Resistance', 'Deflective Plating', 'Infernal Bulwark', 'Energy Neutralizer', 'Enhanced Energy Neutralizer', 'Unstoppable Juggernaut', 'Nephilim Resistance', 'Hardened Chassis', 'Magical Resistance', 'Only My Doom May Claim Me'].includes(feat.name))
      .map((feat) => selectedFeatEntry(c, entries, feat.name, feat.sourceId)),
    ...c.equipment.filter(g => !isNamedArmor(g.name) && !/^Neural Dampener(?:\s*\([^)]*\))?$/i.test(g.name)).map((g) => byName(entries, 'item', g.name)),
    wornArmor(c, entries) ? armorEntry(c, entries, wornArmor(c, entries)!.name, wornArmor(c, entries)!.id) : undefined,
  ].filter((e): e is ContentEntry => !!e)
  const half = Math.max(1, Math.floor(c.level / 2))
  const out: { damage: string; value: number; source: string }[] = []
  if (c.systems.includes('sf2e')) {
    if (activeFeatsNamed(c, 'Coagulation').length)
      for (const damage of ['bleed', 'precision']) out.push({ damage, value: c.level, source: 'Coagulation' })
    if (activeFeatsNamed(c, "Death's Indifference").length)
      for (const [lineage, damage] of [['Biting Corpsefolk', 'slashing'], ['Partial Corpsefolk', 'piercing'],
        ['Shambling Corpsefolk', 'bludgeoning']]) {
        if (activeFeatsNamed(c, lineage).length) out.push({ damage, value: half, source: "Death's Indifference" })
      }
  }
  const energyMutagen = activeEnergyMutagen(c, entries)
  if (energyMutagen && !energyMutagen.benefitsEnded)
    out.push({ damage: energyMutagen.type.toLowerCase(), value: energyMutagen.resistance, source: energyMutagen.label })
  const dampener = neuralDampener(c)
  if (dampener) out.push({ damage: 'mental', value: dampener.bonus * 5, source: dampener.augmentation.name })
  if (c.level >= 5 && alchemistFields(c, entries).includes('Toxicologist'))
    out.push({ damage: 'poison', value: Math.floor(c.level / 2), source: 'Toxicologist Field Discovery' })
  if (carriedWeapons(c, entries).some(weapon => weaponHeld(c, entries, weapon)
    && weaponEntry(entries, weapon.name, weapon.id)?.data.named_weapon_source === 'Frost Brand'))
    out.push({ damage: 'fire', value: 5, source: 'Frost Brand' })
  if (activeMutagens(c, entries).some(mutagen => mutagen.name === 'Juggernaut Mutagen') && mutantPhysique(c))
    out.push({ damage: 'physical', value: half, source: 'Mutant Physique' })
  if (isSpellActive(c, entries, 'Rallying Anthem'))
    out.push({ damage: 'physical', value: Math.floor(Math.max(2, Math.ceil(c.level / 2)) / 2), source: 'Rallying Anthem' })
  if (isSpellActive(c, entries, 'Verdant Bulwark')) {
    const rank = Math.ceil(c.level / 2)
    if (rank >= 3) out.push({ damage: 'physical', value: rank >= 7 ? 15 : rank >= 5 ? 10 : 5, source: 'Verdant Bulwark' })
  }
  const form = activeBattleForm(c, entries)
  if (form?.source === 'Ouroboros Buckles') out.push({ damage: 'physical', value: 5, source: form.source })
  if (form?.source === 'Naknight Form' && form.name === 'Water') out.push({ damage: 'fire', value: 5, source: form.source })
  if (c.systems.includes('sf2e') && c.ancestry === 'Ijtikri') {
    const adopted = activeFeatsNamed(c, 'Adopted Overlords').length > 0
    out.push({ damage: 'precision', value: half + (adopted ? 2 : 0),
      source: adopted ? 'Mantle, Adopted Overlords' : 'Mantle' })
  }
  if (c.systems.includes('pf2e')) {
    const weakness = warriorLegendWeakness(c, entries)
    if (weakness && activeFeatsNamed(c, 'Only My Doom May Claim Me').length)
      out.push({ damage: `weapon and unarmed attacks except ${weakness.damage}`, value: half, source: 'Only My Doom May Claim Me' })
  }
  if (c.systems.includes('pf2e') && c.activeSpells?.includes('Eat Fire')
    && knowsSpell(c, entries, 'Eat Fire')) out.push({ damage: 'fire', value: 5, source: 'Eat Fire' })
  const forceFieldPgaResistance = FORCE_FIELD_PGA_RESISTANCE_TYPES.find(type => type === c.forceFieldPgaResistance)
  if (c.systems.includes('sf2e') && c.activeSpells?.includes('Force-FieldPGA')
    && knowsSpell(c, entries, 'Force-FieldPGA') && forceFieldPgaResistance) {
    out.push({ damage: forceFieldPgaResistance, value: 2 * Math.ceil(c.level / 2), source: 'Force-FieldPGA' })
  }
  const resistEnergyType = RESIST_ENERGY_TYPES.find(type => type === c.resistEnergyType)
  if (resistEnergyType && isSpellActive(c, entries, 'Resist Energy')) {
    const rank = Math.ceil(c.level / 2)
    out.push({ damage: resistEnergyType, value: rank >= 7 ? 15 : rank >= 4 ? 10 : 5, source: 'Resist Energy' })
  }
  const juggernaut = activeFeatsNamed(c, 'Unstoppable Juggernaut').length > 0
  const ragingResistance = Math.max(0, (juggernaut ? 8 : 3) + abilityMod(c.abilities.con))
  if (juggernaut) out.push({ damage: 'all damage', value: Math.max(0, 3 + abilityMod(c.abilities.con)), source: 'Unstoppable Juggernaut' })
  if (c.systems.includes('pf2e')) for (const feat of activeFeatsNamed(c, 'Nephilim Resistance')) {
    if (feat.choice && NEPHILIM_RESISTANCE_TYPES.includes(feat.choice)) {
      out.push({ damage: feat.choice, value: 5, source: feat.name })
    }
  }
  if (c.systems.includes('pf2e')) for (const feat of activeFeatsNamed(c, 'Magical Resistance')) {
    if (feat.choice && ['Cold', 'Electricity', 'Sonic'].includes(feat.choice)) {
      out.push({ damage: feat.choice, value: 5, source: feat.name })
    }
  }
  if (c.systems.includes('pf2e')) for (const feat of activeFeatsNamed(c, 'Hardened Chassis')) {
    if (feat.choice && ['Bludgeoning', 'Piercing', 'Slashing'].includes(feat.choice)) {
      out.push({ damage: `${feat.choice.toLowerCase()} (except adamantine)`, value: 3, source: feat.name })
    }
  }
  for (const feat of activeFeatsNamed(c, 'Planar Resilience')) {
    if (feat.choice && ['Cold', 'Fire'].includes(feat.choice)) {
      out.push({ damage: feat.choice.toLowerCase(), value: half, source: 'Planar Resilience' })
    }
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Perfectly Balanced').length) {
    for (const damage of ['cold', 'fire']) out.push({ damage, value: 5, source: 'Perfectly Balanced' })
  }
  if (c.systems.includes('sf2e') && c.ancestry === 'Kasatha') {
    for (const feat of activeFeatsNamed(c, 'Ancestral Resistance')) {
      if (feat.choice && ['Cold', 'Fire'].includes(feat.choice)) {
        out.push({ damage: feat.choice.toLowerCase(), value: half, source: 'Ancestral Resistance' })
      }
    }
  }
  for (const feat of activeFeatsNamed(c, 'Reinforced Skeleton')) {
    const [energy, physical] = feat.choice?.split(',').map(value => value.trim()) ?? []
    if (['Cold', 'Electricity', 'Fire'].includes(energy ?? '')
      && ['Piercing', 'Slashing'].includes(physical ?? '')) {
      out.push({ damage: energy.toLowerCase(), value: half, source: 'Reinforced Skeleton' })
      out.push({ damage: physical.toLowerCase(), value: half, source: 'Reinforced Skeleton' })
    }
  }
  if (activeFeatsNamed(c, 'Sanguine Mastery').length) {
    out.push({ damage: 'bleed', value: half, source: 'Sanguine Mastery' })
  }
  if (activeFeatsNamed(c, 'Become as Spirit').length) {
    out.push({ damage: 'all damage except force, ghost touch, spirit, and vitality (for 1 round after destroying a thrall)',
      value: half, source: 'Become as Spirit' })
  }
  if (isFeatEffectActive(c, 'Thick Hide Mask')) {
    out.push({ damage: 'physical', value: 10, source: 'Thick Hide Mask' })
  }
  if (soldierStyle(c)?.name === 'Armor Storm') {
    out.push({ damage: 'all damage from attacks by suppressed creatures', value: half, source: 'Armor Storm' })
  }
  if ((c.weapons ?? []).some(weapon => weaponEntry(entries, weapon.name)?.data.named_weapon_source === "Spear of the Destroyer's Flame")) {
    out.push({ damage: 'fire', value: 20, source: "Spear of the Destroyer's Flame" })
  }
  if (hasDivineIntercession(c, 'Asmodeus', 'moderate-boon')) {
    out.push({ damage: 'Fire', value: 5, source: 'Asmodeus (Moderate Boon)' })
  }
  if (c.raging && c.level >= 9 && isGiantInstinct(c, entries)) {
    const value = ragingResistance
    for (const damage of ['bludgeoning', ...(c.giantRagingResistance ? [c.giantRagingResistance] : [])]) {
      out.push({ damage, value, source: 'Raging Resistance' })
    }
  }
  if (c.raging && c.level >= 9 && barbarianInstinct(c, entries) === 'animal') {
    const value = ragingResistance
    for (const damage of ['piercing', 'slashing'])
      out.push({ damage, value, source: 'Raging Resistance' })
  }
  if (c.raging && c.level >= 9 && barbarianInstinct(c, entries) === 'bloodrager') {
    for (const damage of ['slashing', 'persistent bleed', 'damage dealt by the creature whose blood you last drank with Harvest Blood'])
      out.push({ damage, value: ragingResistance, source: 'Raging Resistance' })
  }
  if (c.raging && c.level >= 9 && barbarianInstinct(c, entries) === 'fury')
    out.push({ damage: 'physical damage from weapons', value: ragingResistance, source: 'Raging Resistance' })
  if (c.raging && c.level >= 9 && barbarianInstinct(c, entries) === 'spirit') {
    const value = ragingResistance
    out.push({ damage: 'void', value, source: 'Raging Resistance' })
    out.push({ damage: 'damage from undead attacks and abilities', value, source: 'Raging Resistance' })
  }
  if (c.raging && c.level >= 9 && barbarianInstinct(c, entries) === 'superstition'
    && ['Arcane and Occult', 'Arcane and Primal', 'Divine and Occult', 'Divine and Primal'].includes(c.superstitionTraditions ?? ''))
    out.push({ damage: `damage from ${c.superstitionTraditions} spells`,
      value: ragingResistance, source: 'Raging Resistance' })
  if (c.raging && c.level >= 9 && barbarianInstinct(c, entries) === 'dragon' && c.barbarianDragon
    && DRAGON_INSTINCTS[c.barbarianDragon]) {
    const value = ragingResistance
    for (const damage of new Set(['piercing', DRAGON_INSTINCTS[c.barbarianDragon].damage]))
      out.push({ damage, value, source: 'Raging Resistance' })
  }
  if (c.raging && c.level >= 9 && barbarianInstinct(c, entries) === 'elemental' && c.barbarianElement
    && ELEMENTAL_INSTINCTS[c.barbarianElement]) {
    out.push({ damage: `damage from ${c.barbarianElement} elemental creatures, creatures made of ${c.barbarianElement}, or effects with the ${c.barbarianElement} trait`,
      value: ragingResistance, source: 'Raging Resistance' })
  }
  const dragonForm = activeBattleForm(c, entries)
  if (dragonForm?.source === 'Dragon Transformation' && c.dragonTransformation && DRAGON_FORMS[c.dragonTransformation]) {
    const dragon = DRAGON_FORMS[c.dragonTransformation]
    out.push({ damage: dragon.damage, value: 10, source: 'Dragon Transformation' })
  }
  const armor = wornArmor(c, entries)
  if (armor) {
    const source = armorEntry(c, entries, armor.name, armor.id)
    if (source?.data.named_armor_source === 'Black Hole Armor')
      out.push({ damage: 'physical damage from ranged attacks', value: 10, source: source.name })
    if (source?.data.named_armor_source === 'Bone Dreadnought Plate'
      && additionalArmorActive(armor, 'Activation 1') && armor.namedArmorFuelBonus)
      for (const damage of ['cold', 'electricity', 'fire', 'piercing', 'slashing'])
        out.push({ damage, value: armor.namedArmorFuelBonus, source: source.name })
    if (source?.data.named_armor_source === 'Impenetrable Scale' && armor.namedArmorVioletScales)
      out.push({ damage: 'physical', value: Math.min(8, Math.max(0, armor.namedArmorVioletScales)), source: source.name })
    if (source?.data.named_armor_source === 'Chained Mist' && additionalArmorActive(armor, 'Misty Mesh'))
      out.push({ damage: 'spirit', value: 10, source: source.name })
    if (source?.data.named_armor_source === 'Blast Suit' && additionalArmorActive(armor, 'Activation 1'))
      out.push({ damage: 'all damage from area effects and scatter splash damage', value: 5, source: source.name })
    if (source?.data.named_armor_source === 'Victory Plate'
      && additionalArmorActive(armor, 'Activation 2') && armor.namedArmorResistance) {
      const base = Number(source.data.named_armor_tier_level ?? source.level) >= 15 ? 10 : 5
      out.push({ damage: armor.namedArmorResistance, value: armor.namedArmorResistance === 'precision' ? base * 2 : base, source: source!.name })
    }
    out.push(...energyNeutralizerResistances(c, armor.id))
    for (const upgrade of armorUpgradeEntries(c, entries, armor).filter(isEnergyShieldingUpgrade)) {
      const rawType = upgrade.data.automatic_energy_type ?? armor.energyShieldingTypes?.[upgrade.id]
      const type = ENERGY_SHIELDING_TYPES.find(candidate => candidate === rawType)
      if (!type) continue
      const value = /Advanced/i.test(upgrade.name) ? 15 : /Tactical/i.test(upgrade.name) ? 10 : 5
      out.push({ damage: type, value, source: `${upgrade.name} (${type[0].toUpperCase()}${type.slice(1)})` })
    }
  }
  if (wornArmor(c, entries)?.id === INVENTOR_ARMOR_ID) out.push(...inventorArmorResistances(c))
  const oaken = oakenResilience(c, entries)
  if (oaken) for (const damage of ['bludgeoning', 'piercing']) out.push({ damage, value: oaken.resistance, source: oaken.source ?? 'Oaken Resilience' })
  const pyre = c.pyreResistEnergy
  if (pyre && PYRE_ENERGY_TYPES.some(type => type === pyre.damage)
    && typeof pyre.value === 'number' && Number.isSafeInteger(pyre.value) && pyre.value > 0
    && (pyre.damage !== 'fire' || pyre.value >= c.level)
    && hellknightTrainingBenefits(c).some(benefit => benefit.name === 'Righteous Resistance')) {
    out.push({ damage: pyre.damage, value: pyre.value, source: 'Resist Energy' })
  }
  const cairn = cairnForm(c, entries)
  if (cairn) out.push({ damage: 'physical (except adamantine)', value: cairn.resistance, source: 'Cairn Form' })
  if (isSpellActive(c, entries, 'Enduring Might')) {
    const saved = c.spells?.find(spell => spell.name === 'Enduring Might')
    const focus = focusSpells(c, entries).spells.some(spell => spell.name === 'Enduring Might')
      || !!saved && !!byName(entries, 'spell', 'Enduring Might')?.traits.some(trait => trait.toLowerCase() === 'focus')
    const rank = focus ? Math.ceil(c.level / 2)
      : grantedFeatSpells(c, entries).find(grant => grant.entry.name === 'Enduring Might')?.rank ?? saved?.rank
    if (rank !== undefined && rank >= 4) out.push({ damage: 'all damage from triggering attack or effect',
      value: Math.max(0, 8 + abilityMod(c.abilities.str) + 2 * (rank - 4)), source: 'Enduring Might' })
  }
  if (isSpellActive(c, entries, 'Mountain Resilience')) {
    const rank = grantedFeatSpells(c, entries).find(grant => grant.entry.name === 'Mountain Resilience')?.rank
      ?? Math.ceil(c.level / 2)
    if (rank >= 4) out.push({
      damage: 'physical (except adamantine)', value: Math.min(20, 5 * Math.floor((rank - 2) / 2)), source: 'Mountain Resilience',
    })
  }
  if (activeUntamedShiftEffects(c, entries).includes('Elemental')) {
    for (const damage of ['critical hits', 'precision']) out.push({ damage, value: 5, source: 'Untamed Shift' })
  }
  if (isSpellActive(c, entries, 'Untamed Form') && activeFeatsNamed(c, 'Elemental Shape').length) {
    out.push({ damage: 'fire', value: 5, source: 'Elemental Shape (polymorphed)' })
  }
  if (isSpellActive(c, entries, 'Untamed Form')) {
    if (activeFeatsNamed(c, 'Plant Shape').length) {
      out.push({ damage: 'poison', value: 5, source: 'Plant Shape (polymorphed)' })
    }
    if (activeFeatsNamed(c, 'Dragon Shape').length
      && (c.dragonShapeResistance === 'bludgeoning' || c.dragonShapeResistance === 'poison')) {
      out.push({ damage: c.dragonShapeResistance, value: 5, source: 'Dragon Shape (polymorphed)' })
    }
  }
  if (activeFeatsNamed(c, 'Wasteland Warrior').length) {
    for (const damage of ['cold', 'fire']) out.push({ damage, value: half, source: 'Wasteland Warrior' })
  }
  if (activeFeatsNamed(c, 'Radiation Resistant').length) {
    out.push({ damage: 'poison (radiation only)', value: c.level, source: 'Radiation Resistant' })
  }
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Radioactive Resistance').length) {
    for (const damage of ['fire', 'poison']) out.push({ damage: `${damage} (radiation only)`, value: half, source: 'Radioactive Resistance' })
  }
  const bulwark = activeFeatsNamed(c, 'Infernal Bulwark').length ? activeFeatsNamed(c, 'Hellknight Dedication')[0]?.choice : undefined
  if (armor && bulwark && INFERNAL_BULWARK_ORDERS[bulwark]) {
    out.push({ damage: INFERNAL_BULWARK_ORDERS[bulwark], value: half, source: `Infernal Bulwark (${bulwark})` })
  }
  const dedication = activeFeatsNamed(c, 'Hellknight Dedication')
    .find(feat => /resistance to mental damage/i.test(selectedFeatEntry(c, entries, feat.name, feat.sourceId)?.description ?? ''))
  if (dedication) {
    out.push({ damage: 'mental', value: 1 + Math.max(0, hellknightFeatCount(c, entries) - 1), source: 'Hellknight Dedication' })
  }
  const plating = activeFeatsNamed(c, 'Deflective Plating')[0]?.choice
  if (plating && featChoiceOptions('Deflective Plating', c, entries, '')?.includes(plating)) {
    out.push({ damage: plating, value: Math.floor(c.level / 2), source: 'Deflective Plating' })
  }
  for (const e of sources) {
    for (const f of e.effects) if (f.type === 'resistance') out.push({ damage: f.damage, value: f.value, source: e.name })
    for (const part of String(e.data.resistances ?? '').split(',').filter(Boolean)) {
      const [damage, v] = part.split('=')
      out.push({ damage, value: v === 'half' ? half : v === 'hellknight' ? hellknightFeatCount(c, entries) : +v, source: e.name })
    }
  }
  for (const [feat, grants] of Object.entries(FEAT_RESISTANCES)) {
    if (activeFeatsNamed(c, feat).length) for (const [damage, value] of Object.entries(grants)) out.push({ damage, value: value === 'half' ? half : value, source: feat })
  }
  if (activeFeatsNamed(c, 'Pain Tolerance').length
    && !out.some(resistance => resistance.source === 'Pain Tolerance' && resistance.damage.toLowerCase() === 'mental')) {
    out.push({ damage: 'mental', value: Math.floor(c.level / 2), source: 'Pain Tolerance' })
  }
  const specialization = armorSpecialization(c, entries)
  if (specialization?.benefit?.kind === 'resistance' && specialization.benefit.damage) out.push({
    damage: specialization.benefit.damage, value: specialization.benefit.value,
    source: `${specialization.group} Armor Specialization`,
  })
  if (armor?.name === 'Highhelm Stronghold Bastion Plate' && specialization?.benefit?.kind === 'resistance'
    && specialization.benefit.damage === 'Slashing') {
    out.push({ damage: 'piercing', value: specialization.benefit.value, source: 'Highhelm Stronghold Bastion Plate' })
  }
  const aegis = abilityMod(c.abilities.wis)
  if (activeFeatsNamed(c, 'Primal Aegis').length && aegis > 0) {
    for (const damage of ['acid', 'cold', 'electricity', 'fire', 'vitality', 'void']) {
      out.push({ damage, value: aegis, source: 'Primal Aegis' })
    }
  }
  if (isFeatEffectActive(c, 'Heart of the Kaiju')) out.push({ damage: 'physical', value: 5, source: 'Heart of the Kaiju' })
  if (c.hardenFleshActive && activeFeatsNamed(c, 'Harden Flesh').length) out.push({ damage: 'physical (except adamantine)',
    value: Math.min(6, 3 + Math.max(0, Math.floor((c.level - 8) / 4))), source: 'Harden Flesh' })
  for (const rune of wornArmor(c, entries)?.runes ?? []) {
    const m = /^Energy-Resistant( \(Greater\))?: (\w+)$/.exec(rune.replace(/^Greater Energy-Resistant/, 'Energy-Resistant (Greater)')) ?? /^()(\w+) Resistant$/.exec(rune)
    if (m) out.push({ damage: m[2], value: m[1] ? 10 : 5, source: `${rune} rune` })
  }
  return out.map((r) => ({ ...r, damage: cap(r.damage) }))
}

export function cairnForm(c: Character, entries: ContentEntry[]) {
  if (!isSpellActive(c, entries, 'Cairn Form')) return undefined
  const rank = grantedFeatSpells(c, entries).find(grant => grant.entry.name === 'Cairn Form')?.rank
    ?? Math.ceil(c.level / 2)
  if (rank < 4) return undefined
  return { rank, resistance: rank >= 10 ? 20 : rank >= 6 ? 10 : 5, dice: rank >= 10 ? 4 : rank >= 6 ? 3 : 2 }
}

export function oakenResilience(c: Character, entries: ContentEntry[], target: 'character' | 'familiar' = 'character') {
  const preparedRanks = selectedClassSpellSlots(c, entries).flatMap(({ rank, value }) =>
    value === 'Oaken Resilience' || entries.some(entry => entry.kind === 'spell' && !entry.deleted
      && entry.id === value && entry.name === 'Oaken Resilience' && entry.systems.some(system => c.systems.includes(system)))
      ? [rank] : [])
  const spellRank = isSpellActive(c, entries, 'Oaken Resilience')
    ? grantedFeatSpells(c, entries).find(grant => grant.source === 'Grown of Oak' && grant.entry.name === 'Oaken Resilience')?.rank
      ?? c.oakenResilienceRank
      ?? c.spells?.find(spell => spell.name === 'Oaken Resilience')?.rank
      ?? Math.max(0, ...preparedRanks) : undefined
  const itemRanks = target === 'character' ? carriedWeapons(c, entries)
    .filter(weapon => weapon.briarOakenResilienceActive)
    .map(weapon => withNamedWeaponState(weaponEntry(entries, weapon.name), weapon, c.level)?.data.named_weapon_oaken_rank) : []
  const armor = target === 'character' ? wornArmor(c, entries) : undefined
  const armorSource = armor && additionalArmorActive(armor, 'Statue Disguise')
    ? armorEntry(c, entries, armor.name, armor.id) : undefined
  const armorName = String(armorSource?.data.named_armor_source ?? '')
  const armorRank = armorName.startsWith('Tales in Timber')
    ? armorName.endsWith('(Major)') ? 6 : armorName.endsWith('(Greater)') ? 4 : 2 : 0
  if (armorRank) itemRanks.push(armorRank)
  const potion = target === 'character' && activePotionEffects(c).find(effect => effect.family === 'Oak Potion')
  const rank = Math.max(potion ? 2 : 0, ...[spellRank, ...itemRanks]
    .filter((rank): rank is number => typeof rank === 'number' && Number.isInteger(rank) && rank >= 2 && rank <= 10))
  if (!rank) return undefined
  const steps = 1 + Math.floor((rank - 2) / 2)
  return { rank, resistance: 2 * steps, fireWeakness: 3 * steps,
    ...(armorRank === rank ? { source: `${armorSource!.name}: Statue Disguise` } : {}),
    ...(potion && ![spellRank, ...itemRanks].some(value => typeof value === 'number' && value >= 2)
      ? { source: potion.label } : {}) }
}

export const wornArmor = (c: Character, entries: ContentEntry[] = []): OwnedArmor | undefined =>
  ownedArmors(c, entries).find(armor => armor.worn && !(armor.name === 'Highhelm Stronghold Bastion Plate' && armor.strongholdWallActive))
export const perceptionItemBonus = (c: Character, entries: ContentEntry[] = []) => Math.max(0, ...(wornArmor(c, entries)?.runes ?? []).map((rune) => {
  const name = runeName(rune)
  return name === 'Sunweave' ? 1 : name === 'Sunweave (Greater)' ? 2 : name === 'Sunweave (Major)' ? 3 : 0
}))

const armorCategory_ = (e: ContentEntry) => e.data.armor_category === 'Special' ? 'special' : armorCategory(e).toLowerCase()

function equippedArmorEntry(c: Character, entries: ContentEntry[]) {
  const worn = wornArmor(c, entries)
  return worn
    ? armorEntry(c, entries, worn.name, worn.id)
    : c.armors
      ? undefined
      : c.equipment
        .map((item) => byName(entries, 'armor', item.name))
        .filter((entry): entry is ContentEntry => !!entry)
        .sort((a, b) => num(b.data.ac) - num(a.data.ac))[0]
}

export function animalSkinBenefits(c: Character, entries: ContentEntry[]) {
  if (!c.raging || !activeFeatsNamed(c, 'Animal Skin').length) return undefined
  const armor = equippedArmorEntry(c, entries)
  if (armor ? armorCategory_(armor) !== 'unarmored' : !!wornArmor(c)) return undefined
  return { itemBonus: classFeatures(entries, c).some((feature) => feature.name === 'Greater Juggernaut') ? 3 : 2, dexCap: 3 }
}

export function armorProficiencyRank(c: Character, entries: ContentEntry[], armor?: ContentEntry) {
  const armorCategory = armor ? armorCategory_(armor) : 'unarmored'
  const categoryKey = armorCategory === 'unarmored' ? 'unarmored' : `${armorCategory}_armor`
  const klass = byName(entries, 'class', c.className)
  const proficiencyFields = [
    klass?.data[`${categoryKey}_proficiency`],
    klass?.data.armor_proficiency,
    klass?.data.armor_class_proficiency,
    klass?.data.ac_proficiency,
  ]
  let rank = armorCategory === 'special' ? 0 : proficiencyFields.reduce<number>((best, value) => Math.max(best, rankFromText(value)), 0)
  const featureRank = armorCategory === 'special' ? 0 : classFeatures(entries, c).reduce<number>((best, feature) => {
    const name = feature.name.toLowerCase()
    const applies = name.includes('armor expertise')
      || (armorCategory === 'unarmored' ? name.includes('unarmored') : name.includes(`${armorCategory} armor`))
    if (!applies) return best
    if (name.includes('legendary')) return Math.max(best, 4)
    if (name.includes('master')) return Math.max(best, 3)
    if (name.includes('expert')) return Math.max(best, 2)
    return best
  }, 0)
  const ranks = armorRanks(c, entries)
  rank = Math.max(rank, featureRank, num(armor?.data.min_proficiency),
    armor?.data.highest_armor_proficiency ? Math.max(...Object.values(ranks)) : 0,
    armor?.data.medium_proficiency ? ranks.Medium : 0,
    armorCategory === 'special' ? 0 : ranks[armorCategory === 'unarmored' ? 'Unarmored' : armorCategory === 'light' ? 'Light' : armorCategory === 'medium' ? 'Medium' : 'Heavy'])
  return rank
}

export function armorClassBreakdown(c: Character, entries: ContentEntry[]): TotalBreakdown {
  const form = activeBattleForm(c, entries)
  if (form?.source === 'Dragon Transformation' || form?.source === 'Animal Rage') return armorClassBreakdown(withoutBattleForm(c), entries)
  const lifeSaver = wornArmor(c, entries)
  const lifeSaverShield = !!lifeSaver && armorEntry(c, entries, lifeSaver.name, lifeSaver.id)?.data.named_armor_source === 'Life-Saver Mail'
    && additionalArmorActive(lifeSaver, 'Shielding Light')
  const raisedBoneShield = boneShieldActive(c) && c.boneShieldRaised ? 2 : 0
  const currentSpell = activeFeatsNamed(c, 'Current Spell').length && c.currentSpell ? 1 : 0
  const rallyingAnthem = isSpellActive(c, entries, 'Rallying Anthem') ? 1 : 0
  const clumsy = giantWeaponClumsy(c, entries)
  const condition = conditionPenalty(c, 'dex')
  const statusPenalty = Math.max(condition, clumsy)
  const ragePenalties: TotalPart[] = [
    ...(rallyingAnthem ? [{ label: 'Rallying Anthem (status)', value: rallyingAnthem }] : []),
    ...(statusPenalty ? [{ label: clumsy >= condition
      ? `${giantClumsySource(c, entries)}: clumsy (status)`
      : 'Conditions (status)', value: -statusPenalty }] : []),
    ...(c.raging && c.systems.includes('pf2e') && c.className !== 'Barbarian' && activeFeatsNamed(c, 'Barbarian Dedication').length
      ? [{ label: 'Barbarian Dedication: Rage', value: -1 }] : []),
    ...(c.raging && isFeatEffectActive(c, 'Desperate Wrath') ? [{ label: 'Desperate Wrath', value: -1 }] : []),
    ...(isThaumaturge(c) && c.thaumaturge?.exploitOffGuard
      || c.raging && isFeatEffectActive(c, 'Come and Get Me')
      ? [{ label: isThaumaturge(c) && c.thaumaturge?.exploitOffGuard
        ? 'Exploit Vulnerability: off-guard (circumstance)' : 'Come and Get Me: off-guard (circumstance)', value: -2 }] : []),
  ]
  const ragePenalty = ragePenalties.reduce((sum, part) => sum + part.value, 0)
  if (isFeatEffectActive(c, 'Verdant Metamorphosis')) {
    const shield = isSpellActive(c, entries, 'Shield') || lifeSaverShield ? 1 : 0
    const best = Math.max(shield, raisedBoneShield, currentSpell)
    return { total: 30 + best + ragePenalty, parts: [{ label: 'Verdant Rest', value: 30 }, ...ragePenalties,
      ...(best ? [{ label: [
        ...(raisedBoneShield === best ? ['Raise Bone Shield'] : []),
        ...(shield === best ? ['Shield cantrip'] : []),
        ...(currentSpell === best ? ['Current Spell'] : []),
      ].join(' / ') + ' (circumstance)', value: best }] : [])],
      notes: currentSpell ? [`Current Spell: AC ${30 + Math.max(best, 2) + ragePenalty} against ranged attacks; circumstance bonuses do not stack.`] : [] }
  }
  if (form) {
    const shield = isSpellActive(c, entries, 'Shield') || lifeSaverShield ? 1 : 0
    const best = Math.max(shield, raisedBoneShield, currentSpell)
    const result = { total: form.ac + best + ragePenalty, parts: [{ label: form.source, value: form.ac }, ...ragePenalties,
      ...(best ? [{ label: [
        ...(raisedBoneShield === best ? ['Raise Bone Shield'] : []),
        ...(shield === best ? ['Shield cantrip'] : []),
        ...(currentSpell === best ? ['Current Spell'] : []),
      ].join(' / ') + ' (circumstance)', value: best }] : [])],
      notes: currentSpell ? [`Current Spell: AC ${form.ac + Math.max(best, 2) + ragePenalty} against ranged attacks; circumstance bonuses do not stack.`] : [] }
    if (form.source === 'Creature Shape') {
      const normal = armorClassBreakdown(withoutBattleForm(c), entries)
      if (normal.total > result.total) return normal
    }
    return result
  }
  const mystic = mysticArmor(c, entries)
  const worn = mystic ? undefined : wornArmor(c, entries)
  const armor = mystic ? undefined : equippedArmorEntry(c, entries)
  const wispReleased = armor?.data.named_armor_source === 'Wisp Chain' && additionalArmorActive(worn, 'Slicing Links')
  const armorCategory = armor ? armorCategory_(armor) : 'unarmored'
  const rank = armorProficiencyRank(c, entries, armor)
  const dexterity = abilityMod(c.abilities.dex)
  const skin = animalSkinBenefits(c, entries)
  const drakeheart = mystic ? undefined : mutagenArmorClass(c, entries)
  const dexCap = Math.min(mystic ? 5 : skin?.dexCap ?? (armor ? num(armor.data.dex_cap) : Number.POSITIVE_INFINITY), drakeheart?.dexCap ?? Number.POSITIVE_INFINITY)
  const raised = shieldRaised(c) ? shieldAcBonus(c, entries) : 0
  const raisedCantrip = isSpellActive(c, entries, 'Shield') || lifeSaverShield ? 1 : 0
  const parry = parryBonus(c, entries)
  const candidates = [
    { label: 'Raised shield', value: raised },
    { label: 'Raised tome', value: c.systems.includes('pf2e') && activeFeatsNamed(c, 'Raise a Tome').length
      && isFeatEffectActive(c, 'Raise a Tome') ? 2 : 0 },
    { label: 'Raised dermal plating', value: hasDermalPlating(c)
      && c.dermalPlating?.raised && !c.dermalPlating.damaged ? 1 : 0 },
    { label: 'Raise Shield cantrip', value: raisedCantrip },
    { label: 'Raise Bone Shield', value: raisedBoneShield },
    { label: 'Parry', value: parry },
    { label: 'Current Spell', value: currentSpell },
    { label: 'Outwit Edge', value: outwitEdge(c, entries)?.ac ?? 0 },
  ].filter(candidate => candidate.value > 0)
  const best = Math.max(0, ...candidates.map(candidate => candidate.value))
  const parts: TotalPart[] = [
    { label: 'Base', value: 10 },
    { label: armor?.name ?? 'Armor', value: wispReleased ? 0 : num(armor?.data.ac) },
    { label: worn ? `${armorDisplayName({ name: worn.name }, armorEntry(c, entries, worn.name, worn.id))} potency` : 'Armor potency', value: wispReleased ? 0 : worn?.potency ?? 0 },
    ...(mystic ? [{ label: 'Mystic Armor (item)', value: mystic.ac }] : []),
    ...(skin ? [{ label: 'Animal Skin (item)', value: skin.itemBonus }] : []),
    ...(drakeheart && drakeheart.value > (wispReleased ? 0 : num(armor?.data.ac)) ? [{ label: `${drakeheart.source} (item)`, value: drakeheart.value - (wispReleased ? 0 : num(armor?.data.ac)) }] : []),
    { label: 'Dexterity', value: Math.min(dexterity, dexCap),
      note: Number.isFinite(dexCap) ? `Modifier ${signed(dexterity)}; cap ${signed(dexCap)}` : undefined },
    { label: 'Proficiency', value: proficiencyBonus(rank, c.level), note: `${RANKS[rank]} (${armorCategory})` },
  ]
  if (best) parts.push({ label: `${candidates.filter(candidate => candidate.value === best).map(candidate => candidate.label).join(' / ')} (circumstance)`, value: best })
  parts.push(...ragePenalties)
  const notes = candidates.length > 1 ? ['Circumstance bonuses do not stack: '
    + candidates.map(candidate => `${candidate.label} ${signed(candidate.value)}`).join(', ') + '.'] : []
  if (armor?.data.named_armor_source === 'Dragon Turtle Armor')
    notes.push(`${armor.name}: not off-guard from creatures flanking you; other causes of off-guard still apply.`)
  if (armor?.data.named_armor_source === 'Dragon Turtle Plate')
    notes.push(`${armor.name}: AC ${parts.reduce((sum, part) => sum + part.value, 0) + Math.max(0, 1 - best)} against an adjacent creature's triggering melee attack (+1 circumstance; circumstance bonuses do not stack).`)
  if (armor?.data.named_armor_source === 'Bismuth Armor')
    notes.push(`${armor.name}: Reflect Shine reaction grants +2 circumstance AC against the triggering magical attack; on a miss, caster is dazzled for 1 round. Once per hour; circumstance bonuses do not stack.`)
  if (armor?.data.named_armor_source === 'Holy Chain')
    notes.push(`${armor.name}: +1 circumstance AC against fiends; circumstance bonuses do not stack.`)
  if (armor?.data.named_armor_source === 'Rusting Carapace')
    notes.push(`${armor.name}: +1 circumstance AC against effects that rust you or your items.`)
  if (armor?.data.named_armor_source === 'Dragonplate') {
    const damage: Record<string, string> = { Arcane: 'force', Divine: 'spirit', Occult: 'mental', Primal: 'poison' }
    const type = damage[String(armor.data.named_armor_dragon_tradition)]
    if (type) notes.push(`${armor.name}: Dragonhide grants +1 circumstance AC against attacks and spells dealing ${type} damage; circumstance bonuses do not stack.`)
  }
  if (activeFeatsNamed(c, 'Hazard Finder').length)
    notes.push('Hazard Finder +1 circumstance against hazard attacks; circumstance bonuses do not stack.')
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Danger Awareness').length)
    notes.push('Danger Awareness +1 circumstance against attacks from traps and hidden, undetected, or unnoticed creatures; circumstance bonuses do not stack.')
  if (c.systems.includes('sf2e') && c.className === 'Operative' && activeFeatsNamed(c, 'Elusive Target').length)
    notes.push('Elusive Target: when a Strike targeting you fails, react to Step.')
  if (currentSpell) notes.push(`Current Spell: AC ${parts.reduce((sum, part) => sum + part.value, 0) + Math.max(0, 2 - best)} against ranged attacks; circumstance bonuses do not stack.`)
  if (c.systems.includes('pf2e') && isSpellActive(c, entries, 'Wild Winds Stance'))
    notes.push(`Wild Winds Stance: AC ${parts.reduce((sum, part) => sum + part.value, 0) + Math.max(0, 2 - best)} against ranged attacks (+2 circumstance; circumstance bonuses do not stack).`)
  const redCloak = worn && isInheritorPlate(worn.name) && worn.inheritorCloakRed
  if (worn && rank > 0 && (hasArmorEntrenchMelee(worn.name) && worn.entrenchMeleeActive || redCloak)) {
    const bonus = isImmortalBastion(worn.name) ? 2 : 1
    notes.push(`${redCloak ? RED_CLOAK_OF_THE_INHERITOR : 'Entrench Melee'}: AC ${parts.reduce((sum, part) => sum + part.value, 0) + Math.max(0, bonus - best)} against melee attacks (+${bonus} circumstance; circumstance bonuses do not stack).`)
  }
  notes.push(...hellknightSkillNotes(c, 'AC').map(benefit => `${benefit.name}: ${benefit.description} Circumstance bonuses do not stack.`))
  return { total: parts.reduce((sum, part) => sum + part.value, 0), parts, notes }
}

export const armorClass = (c: Character, entries: ContentEntry[]) => armorClassBreakdown(c, entries).total

// Imported equipment shows up as configurable gear until the player edits it
const DWARF_CLAN_PISTOL_ID = 'granted-weapon:dwarf:clan-pistol'
const DWARF_CLAN_DAGGER_ID = 'granted-weapon:dwarf:clan-dagger'
const ORC_KNUCKLE_DAGGER_ID = 'granted-weapon:orc:knuckle-dagger'
function orcKnuckleDaggerAvailable(c: Character, entries: ContentEntry[]) {
  if (!getSettings().orcKnuckleDagger || !c.systems.includes('pf2e')) return false
  const dromaar = c.heritage?.trim().toLowerCase() === 'dromaar'
    || characterHeritages(c, entries).some(heritage => heritage.name === 'Dromaar')
  return (c.ancestry?.trim().toLowerCase() === 'orc' || dromaar)
    && !(dromaar && isVindicator(c, entries) && c.deity?.trim().toLowerCase() === 'pharasma')
}

const iruxiAttackIds = new Set([VENOM_SPUR.id, IRUXI_CLAWS.id, IRUXI_FANGS.id, DHAMPIR_FANGS.id, IRUXI_TAIL.id, AUTOMATON_CLAW.id, AUTOMATON_PINCER.id, ...FIRST_WORLD_ARMAMENTS.map(entry => entry.id), ENERGY_BLAST.id, SKYFIRE_WING.id, FIRE_TALON.id, SHADOW_GRASP.id, WIND_CRASH.id, VITALITY_BLAST.id, DEVOURING_TENTACLE.id, CROWN_FANGS.id, FOREST_VINES.id, TENGU_BITE.id, TENGU_DOGFANG_BITE.id])
const fleshwarpAttackIds = new Set(FLESHWARP_LIVING_WEAPONS.map(entry => entry.id))
const nephilimAttackBase: ContentEntry = { ...FIST, systems: ['pf2e'],
  description: 'Bestial Manifestation grants this unarmed attack.',
  data: { ...FIST.data, url: 'https://2e.aonprd.com/Feats.aspx?ID=4548' } }
const nephilimAttacks: ContentEntry[] = [
  { ...nephilimAttackBase, id: 'pf2e:nephilim:claw', name: 'Claw',
    traits: ['Agile', 'Finesse', 'Unarmed', 'Versatile P'], data: { ...nephilimAttackBase.data, damage: '1d4 slashing' } },
  { ...nephilimAttackBase, id: 'pf2e:nephilim:hoof', name: 'Hoof',
    traits: ['Finesse', 'Unarmed'], data: { ...nephilimAttackBase.data, damage: '1d6 bludgeoning' } },
  { ...nephilimAttackBase, id: 'pf2e:nephilim:jaws', name: 'Teeth',
    traits: ['Finesse', 'Unarmed'], data: { ...nephilimAttackBase.data, damage: '1d6 piercing' } },
  { ...nephilimAttackBase, id: 'pf2e:nephilim:tail', name: 'Tail',
    traits: ['Agile', 'Finesse', 'Unarmed'], data: { ...nephilimAttackBase.data, damage: '1d4 bludgeoning' } },
]
const ysokiJaws: ContentEntry[] = [
  { ...FIST, id: 'sf2e:ysoki:jaws', name: 'Jaws', systems: ['sf2e'],
    traits: ['Agile', 'Finesse', 'Unarmed'], data: { ...FIST.data, damage: '1d4 piercing' } },
  { ...FIST, id: 'sf2e:ysoki:fierce-jaws', name: 'Jaws', systems: ['sf2e'],
    traits: ['Grapple', 'Unarmed'], data: { ...FIST.data, damage: '1d8 piercing' } },
]
const corpsefolkAttacks: ContentEntry[] = [
  { ...FIST, id: 'sf2e:corpsefolk:claw', name: 'Claw', systems: ['sf2e'],
    traits: ['Agile', 'Finesse', 'Unarmed'], description: 'Granted by Biting Corpsefolk.',
    data: { ...FIST.data, weapon_group: 'Brawling', damage: '1d6 slashing' } },
  { ...FIST, id: 'sf2e:corpsefolk:jaws', name: 'Jaws', systems: ['sf2e'],
    traits: ['Grapple', 'Unarmed'], description: 'Granted by Biting Corpsefolk.',
    data: { ...FIST.data, weapon_group: 'Brawling', damage: '1d6 piercing' } },
]
function creativeCombatWeaponTraits(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  if (!c.systems.includes('sf2e')) return []
  const isCreatedKnife = isCorpsefolkKnife(weapon.id) && weapon.creativeCombat
    && activeFeatsNamed(c, 'Partial Corpsefolk').length > 0
  const isBiting = corpsefolkAttacks.some(attack => attack.id === weapon.id
    && activeFeatsNamed(c, 'Biting Corpsefolk').some(feat => corpsefolkAttackName(feat.choice) === attack.name))
  const isNativeYsoki = ysokiJaws.some(attack => attack.id === weapon.id) && c.ancestry === 'Ysoki'
  const isAncestralFeatAttack = weapon.id === shirrenJaws.id && hasShirrenJaws(c, entries)
    || weapon.id === goblinJaws.id && hasGoblinJaws(c, entries)
    || weapon.id === ijtikriBodySlam.id && hasIjtikriBodySlam(c, entries)
    || veskAttacks.some(attack => attack.id === weapon.id
      && activeFeatsNamed(c, 'Brutal Anatomy').some(feat => feat.choice === attack.name))
    || pahtraAttacks.some(attack => attack.id === weapon.id
      && activeFeatsNamed(c, 'Predatory').some(feat => feat.choice?.toLowerCase().replace(/^claws$/, 'claw')
        === attack.name.toLowerCase().replace(/^claws$/, 'claw')))
  if (!isCreatedKnife && !isBiting && !isNativeYsoki && !isAncestralFeatAttack) return []
  return [...new Set(activeFeatsNamed(c, 'Creative Combat').flatMap(feat => creativeCombatTraits(feat.choice)))]
}
const shirrenJaws: ContentEntry = { ...FIST, id: 'sf2e:shirren:jaws', name: 'Jaws', systems: ['sf2e'],
  traits: ['Finesse', 'Unarmed'], description: 'Ancestral Unarmed Attack grants this jaws unarmed attack.',
  data: { ...FIST.data, damage: '1d6 piercing', url: 'https://2e.aonsrd.com/feats/2188-ancestral-unarmed-attack' } }
const graftAttacks: ContentEntry[] = [
  { ...FIST, id: 'pf2e:graft:slashing-claws', name: 'Claw (Slashing Claws)', systems: ['pf2e'],
    traits: ['Agile', 'Finesse', 'Unarmed'], data: { ...FIST.data, damage: '1d4 slashing', graft: 'Slashing Claws' } },
  { ...FIST, id: 'pf2e:graft:deadly-slashing-claws', name: 'Claws (Deadly Slashing Claws)', systems: ['pf2e'],
    traits: ['Agile', 'Finesse', 'Deadly d8', 'Unarmed'], data: { ...FIST.data, damage: '1d6 slashing', graft: 'Deadly Slashing Claws' } },
  { ...FIST, id: 'pf2e:graft:sharpened-canines', name: 'Jaws (Sharpened Canines)', systems: ['pf2e'],
    traits: ['Unarmed'], data: { ...FIST.data, damage: '1d6 piercing', graft: 'Sharpened Canines' } },
  { ...FIST, id: 'pf2e:graft:bleeding-canines', name: 'Jaws (Bleeding Canines)', systems: ['pf2e'],
    traits: ['Unarmed'], data: { ...FIST.data, damage: '1d8 piercing', graft: 'Bleeding Canines' } },
  { ...FIST, id: 'pf2e:graft:whip-tail', name: 'Tail (Whip Tail)', systems: ['pf2e'],
    traits: ['Unarmed'], data: { ...FIST.data, damage: '1d6 bludgeoning', graft: 'Whip Tail' } },
  { ...FIST, id: 'pf2e:graft:constricting-whip-tail', name: 'Tail (Constricting Whip Tail)', systems: ['pf2e'],
    traits: ['Unarmed'], data: { ...FIST.data, damage: '1d6 bludgeoning', graft: 'Constricting Whip Tail' } },
  { ...FIST, id: 'pf2e:graft:venom-glands', name: 'Poison Spray (Venom Glands)', systems: ['pf2e'],
    traits: ['Unarmed'], data: { ...FIST.data, weapon_group: '', weapon_type: 'Ranged', damage: '1d4 poison',
      range: 10, range_increment: 10, graft: 'Venom Glands' } },
  ...(['Sharpened Canines', 'Bleeding Canines'] as const).flatMap(graft => (['Tusks', 'Teeth', 'Fangs'] as const).map(name => ({
    ...FIST, id: `pf2e:graft:${graft.toLowerCase().replace(' ', '-')}:${name.toLowerCase()}`, name: `${name} (${graft})`, systems: ['pf2e'] as ContentEntry['systems'],
    traits: name === 'Tusks' ? ['Finesse', 'Unarmed'] : ['Unarmed'],
    data: { ...FIST.data, damage: graft === 'Bleeding Canines' ? '1d8 piercing' : '1d6 piercing', graftUpgrade: graft, replaces: name } }))),
  ...[['Claws', 'Agile', 'slashing', 'claws'], ['Jaws', '', 'piercing', 'jaws']].flatMap(([name, trait, type, key]) =>
    [0, 1, 2, 3].map(grade => ({ ...FIST, id: `pf2e:mutagen:bestial-${key}-${grade}`, name, systems: ['pf2e'],
      traits: [...(trait ? [trait] : []), 'Unarmed'],
      data: { ...FIST.data, damage: `${MUTAGENS['Bestial Mutagen'][key as 'claws' | 'jaws']![grade]} ${type}`, mutagen: 'Bestial Mutagen' } } as ContentEntry))),
  { ...FIST, id: 'sf2e:augmentation:claws', name: 'Claws', systems: ['sf2e'],
    traits: ['Agile', 'Finesse', 'Unarmed'], data: { ...FIST.data, weapon_group: 'Brawling', damage: '1d6 slashing', augmentation: 'Claws' } },
  ...[1, 2].map(number => ({ ...FIST, id: `sf2e:augmentation:bone-blade-twin-${number}`, name: `Bone Blade (${number})`, systems: ['sf2e'],
    traits: ['Agile', 'Finesse', 'Twin', 'Unarmed'], data: { ...FIST.data, weapon_group: 'Knife', damage: '1d6 piercing', augmentation: `Bone Blade twin ${number}` } } as ContentEntry)),
  { ...FIST, id: 'sf2e:augmentation:bone-blade', name: 'Bone Blade', systems: ['sf2e'],
    traits: ['Agile', 'Finesse', 'Unarmed'], data: { ...FIST.data, weapon_group: 'Knife', damage: '1d6 piercing', augmentation: 'Bone Blade' } },
  { ...FIST, id: 'sf2e:augmentation:laser-eye', name: 'Laser Eye', systems: ['sf2e'],
    traits: ['Agile', 'Concealable', 'Fire', 'Tech', 'Unarmed'],
    data: { ...FIST.data, weapon_group: 'Laser', weapon_type: 'Ranged', damage: '1d4 fire', range: 60, augmentation: 'Laser eye' } },
  { ...FIST, id: 'sf2e:augmentation:predator-teeth', name: 'Jaws', systems: ['sf2e'],
    traits: ['Grapple', 'Unarmed'], data: { ...FIST.data, weapon_group: 'Brawling', damage: '1d6 piercing', augmentation: 'Predator Teeth' } },
  { ...FIST, id: 'sf2e:augmentation:vampiric-teeth', name: 'Jaws', systems: ['sf2e'],
    traits: ['Agile', 'Finesse', 'Unarmed'], data: { ...FIST.data, weapon_group: 'Knife', damage: '1d4 piercing', augmentation: 'Vampiric Teeth' } },
  { ...FIST, id: 'sf2e:augmentation:hook-claws', name: 'Claws', systems: ['sf2e'],
    traits: ['Agile', 'Finesse', 'Unarmed'], data: { ...FIST.data, weapon_group: 'Brawling', damage: '1d6 slashing', augmentation: 'Hook Claws' } },
]
const goblinJaws: ContentEntry = { ...shirrenJaws, id: 'sf2e:goblin:jaws', name: 'Teeth',
  description: 'Ancestral Unarmed Attack grants a teeth unarmed attack.',
  data: { ...shirrenJaws.data, url: 'https://2e.aonsrd.com/feats/2246-ancestral-unarmed-attack' } }
function hasGoblinJaws(c: Character, entries: ContentEntry[]) {
  return c.systems.includes('sf2e') && activeFeatsNamed(c, 'Ancestral Unarmed Attack').some(feat => {
    const source = selectedFeatEntry(c, entries, feat.name, feat.sourceId)
    return (!feat.choice || /^(?:jaws?|teeth)$/i.test(feat.choice))
      && (source?.traits.some(trait => trait.toLowerCase() === 'goblin')
        || (!source || source.traits.some(trait => trait.toLowerCase() === 'ancestry')) && ancestryFeatTraits(c).includes('goblin'))
  })
}
function hasShirrenJaws(c: Character, entries: ContentEntry[]) {
  return c.systems.includes('sf2e') && activeFeatsNamed(c, 'Ancestral Unarmed Attack').some(feat => {
    const source = selectedFeatEntry(c, entries, feat.name, feat.sourceId)
    return (!feat.choice || /^jaws?$/i.test(feat.choice))
      && (source?.traits.some(trait => trait.toLowerCase() === 'shirren')
        || (!source || source.traits.some(trait => trait.toLowerCase() === 'ancestry')) && ancestryFeatTraits(c).includes('shirren'))
  })
}
const ijtikriBodySlam: ContentEntry = { ...FIST, id: 'sf2e:ijtikri:body-slam', name: 'Body Slam', systems: ['sf2e'],
  traits: ['Parry', 'Shove', 'Unarmed'], description: 'Ancestral Unarmed Attack grants this body slam unarmed attack.',
  data: { ...FIST.data, damage: '1d6 bludgeoning', url: 'https://2e.aonsrd.com/feats/2331-ancestral-unarmed-attack' } }
const mutantBioshock: ContentEntry = { ...FIST, id: 'sf2e:goblin:mutant-bioshock', name: 'Bioshock', systems: ['sf2e'],
  traits: ['Finesse', 'Nonlethal', 'Unarmed'], description: 'Granted by Mutantest Goblin (Bioelectricity).',
  data: { ...FIST.data, weapon_group: 'Shock', damage: '1d4 electricity' } }
const lashingLimb: ContentEntry = { ...FIST, id: 'sf2e:ijtikri:lashing-limb', name: 'Lashing Limb', systems: ['sf2e'],
  traits: ['Grapple', 'Unarmed'], description: 'Granted while All-Grabber Stance is active.',
  data: { ...FIST.data, damage: '3d6 bludgeoning', reach: 15, url: 'https://2e.aonsrd.com/feats/1507-all-grabber-stance' } }
function hasIjtikriBodySlam(c: Character, entries: ContentEntry[]) {
  return c.systems.includes('sf2e') && activeFeatsNamed(c, 'Ancestral Unarmed Attack').some(feat => {
    const source = selectedFeatEntry(c, entries, feat.name, feat.sourceId)
    return (!feat.choice || /^body slam$/i.test(feat.choice))
      && (source?.traits.some(trait => trait.toLowerCase() === 'ijtikri')
        || (!source || source.traits.some(trait => trait.toLowerCase() === 'ancestry')) && ancestryFeatTraits(c).includes('ijtikri'))
  })
}
export const ALTERATION_ARRAY_TRAITS = ['Finesse', 'Forceful', 'Razing', 'Shove', 'Trip'] as const
export const ENHANCED_ARRAY_TRAITS = ['Backswing', 'Grapple', 'Kickback'] as const
export const ENHANCED_ARRAY_SINGLE_TRAITS = ['Boost d8', 'Deadly d8', 'Reach'] as const
const naniteAttack: ContentEntry = { ...FIST, id: 'sf2e:nanocyte:nanite-attack', name: 'Nanite',
  systems: ['sf2e'], traits: ['Tech', 'Unarmed'], description: 'Alteration Array grants this unarmed attack for 1 minute.',
  data: { ...FIST.data, damage: '1d6 bludgeoning', url: 'https://2e.aonsrd.com/feats/2964-alteration-array' } }
export function alterationArrayTraits(c: Character) {
  const enhanced = activeFeatsNamed(c, 'Enhanced Nanite Armaments').length > 0
  const allowed: readonly string[] = enhanced ? [...ALTERATION_ARRAY_TRAITS, ...ENHANCED_ARRAY_TRAITS] : ALTERATION_ARRAY_TRAITS
  const selected = c.alterationArray?.traits ?? []
  if (enhanced && selected.length === 1 && (ENHANCED_ARRAY_SINGLE_TRAITS as readonly string[]).includes(selected[0])) return selected
  return selected.length === 2 && selected[0] !== selected[1] && selected.every(trait => allowed.includes(trait)) ? selected : []
}
function hasNaniteAttack(c: Character) {
  return c.systems.includes('sf2e') && !!activeFeatsNamed(c, 'Alteration Array').length
    && !!c.alterationArray?.active && alterationArrayTraits(c).length > 0
}
const veskAttacks: ContentEntry[] = [
  { ...FIST, id: 'sf2e:vesk:claw', name: 'Claw', systems: ['sf2e'],
    traits: ['Agile', 'Finesse', 'Unarmed', 'Vesk'], data: { ...FIST.data, damage: '1d6 slashing' } },
  { ...FIST, id: 'sf2e:vesk:jaws', name: 'Jaws', systems: ['sf2e'],
    traits: ['Grapple', 'Unarmed', 'Vesk'], data: { ...FIST.data, damage: '1d6 piercing' } },
  { ...FIST, id: 'sf2e:vesk:tail', name: 'Tail', systems: ['sf2e'],
    traits: ['Sweep', 'Trip', 'Unarmed', 'Vesk'], data: { ...FIST.data, damage: '1d6 bludgeoning' } },
]
export function isDuplicateVeskAttack(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  if (!c.systems.includes('sf2e') || c.ancestry !== 'Vesk') return false
  const name = weapon.name.trim().toLowerCase().replace(/^vesk\s+/, '').replace(/^claws$/, 'claw')
  const selected = activeFeatsNamed(c, 'Brutal Anatomy').some(feat => feat.choice?.toLowerCase() === name)
  const canonical = veskAttacks.find(entry => entry.name.toLowerCase() === name)
  if (!selected || !canonical || weapon.id === canonical.id) return false
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  return !entry || entry.data.granted_by_feat === 'Brutal Anatomy'
}
const solarianFlare: ContentEntry = {
  ...FIST, id: 'sf2e:solarian:flare', name: 'Solar Flare', systems: ['sf2e'],
  source: 'official', level: 1, traits: ['Attuned', 'Martial', 'Solarian'],
  data: { ...FIST.data, weapon_category: 'Martial', weapon_group: 'Brawling', weapon_type: 'Ranged',
    damage: '1d8 bludgeoning', hands: 0, range: 15, range_increment: 15 },
}
const solarianWeaponEntry = (twin = false): ContentEntry => ({
  ...FIST, id: twin ? 'sf2e:solarian:twin-weapon' : 'sf2e:solarian:solar-weapon',
  name: twin ? 'Twin Solar Weapon' : 'Solar Weapon', systems: ['sf2e'],
  source: 'official', level: 1, traits: ['Attuned', 'Martial', 'Solarian'],
  data: { ...FIST.data, weapon_category: 'Martial', weapon_group: 'Brawling', weapon_type: 'Melee',
    damage: '1d8 bludgeoning', hands: 1 },
})

export const SOLAR_WEAPON_TRAITS = ['Disarm', 'Free-Hand', 'Grapple', 'Nonlethal', 'Parry', 'Shove', 'Sweep', 'Trip',
  'Versatile B', 'Versatile P', 'Versatile S', 'Reach', 'Two-Hand d10'] as const
export function solarWeaponTraitBudget(c: Character) {
  if (c.className === 'Solarian') return 2
  return activeFeatsNamed(c, 'Solar Weapon Customization').length ? (c.level >= 6 ? 2 : 1) : 0
}
export function solarWeaponTraits(c: Character, twin = false) {
  const config = twin ? c.solarianTwinWeapon : c.solarianWeapon
  const allowed: readonly string[] = activeFeatsNamed(c, 'Twin Weapons').length
    ? [...SOLAR_WEAPON_TRAITS, 'Agile', 'Twin'] : SOLAR_WEAPON_TRAITS
  const damage = (config?.damageType ?? 'Bludgeoning')[0]
  let budget = solarWeaponTraitBudget(c)
  const result: string[] = []
  for (const trait of config?.traits ?? []) {
    const cost = trait === 'Reach' || trait === 'Two-Hand d10' ? 2 : 1
    if (!allowed.includes(trait) || result.includes(trait) || cost > budget
      || trait === `Versatile ${damage}` || trait.startsWith('Versatile ') && result.some(item => item.startsWith('Versatile '))) continue
    result.push(trait)
    budget -= cost
  }
  return result
}

const pahtraAttacks: ContentEntry[] = [
  { ...FIST, id: 'sf2e:pahtra:claw', name: 'Claws', systems: ['sf2e'],
    traits: ['Agile', 'Finesse', 'Pahtra', 'Unarmed'], data: { ...FIST.data, damage: '1d6 slashing' } },
  { ...FIST, id: 'sf2e:pahtra:jaws', name: 'Jaws', systems: ['sf2e'],
    traits: ['Finesse', 'Grapple', 'Pahtra', 'Unarmed'], data: { ...FIST.data, damage: '1d6 piercing' } },
]
const WITCH_BASE = { ...FIST, systems: ['pf2e' as const] }
const witchNails = (wild: boolean): ContentEntry => ({ ...WITCH_BASE, id: wild ? 'witch:nails:wild' : 'witch:nails', name: 'Nails',
  traits: ['Agile', 'Unarmed'], data: { ...FIST.data, damage: '1d6 slashing' },
  description: wild ? "If you hit the same enemy with two consecutive nails Strikes, that enemy takes additional slashing damage equal to half your level on the second Strike." : '' })
const witchJaws = (wild: boolean): ContentEntry => ({ ...WITCH_BASE, id: wild ? 'witch:jaws:wild' : 'witch:jaws', name: 'Teeth',
  traits: ['Unarmed'], data: { ...FIST.data, damage: '1d8 piercing' },
  description: wild ? 'A creature you critically hit with a teeth Strike must succeed at a Fortitude save against the higher of your class DC or spell DC or become sickened 1.' : '' })
const witchHair = (deadly: boolean, hexed: boolean, demon: boolean): ContentEntry => {
  const step = (deadly ? 1 : 0) + (demon ? 1 : 0)
  return { ...WITCH_BASE, id: `witch:hair:${+deadly}${+hexed}${+demon}`, name: 'Hair',
    traits: ['Agile', 'Disarm', 'Finesse', 'Trip', 'Unarmed', ...(deadly ? ['Grapple'] : []),
      ...(hexed ? ['Reach'] : []), ...(demon ? [hexed ? 'Sweep' : 'Reach', 'Versatile S'] : [])],
    data: { ...FIST.data, damage: `1d${4 + 2 * step} bludgeoning` },
    description: hexed || demon ? 'You can deliver hexes through your hair.' : '' }
}
const witchQuills: ContentEntry = { ...WITCH_BASE, id: 'witch:quills', name: 'Quills', traits: ['Unarmed'],
  data: { ...FIST.data, weapon_type: 'Ranged', weapon_group: 'Dart', damage: '1d4 piercing', range: 15 } }
const witchAttacks: ContentEntry[] = [witchNails(false), witchNails(true), witchJaws(false), witchJaws(true),
  ...[0, 1].flatMap(d => [0, 1].flatMap(h => [0, 1].map(m => witchHair(!!d, !!h, !!m)))), witchQuills]
const witchAttackIds = new Set(witchAttacks.map(entry => entry.id))
export const WITCH_ARMAMENTS = ['Eldritch Nails', 'Iron Teeth', 'Living Hair'] as const
function activeWitchAttacks(c: Character): ContentEntry[] {
  if (!c.systems.includes('pf2e')) return []
  const wild = activeFeatsNamed(c, "Wild Witch's Armaments").length > 0
  const choices = new Set(activeFeatsNamed(c, "Witch's Armaments").map(feat => feat.choice))
  const has = (name: string) => activeFeatsNamed(c, name).length > 0
  const find = (id: string) => witchAttacks.find(entry => entry.id === id)
  return [
    ...(choices.has('Eldritch Nails') ? [find(wild ? 'witch:nails:wild' : 'witch:nails')] : []),
    ...(choices.has('Iron Teeth') ? [find(wild ? 'witch:jaws:wild' : 'witch:jaws')] : []),
    ...(choices.has('Living Hair') ? [find(`witch:hair:${+has("Syu Tak-Nwa's Deadly Hair")}${+has("Syu Tak-Nwa's Hexed Locks")}${+has("Demon's Hair")}`),
      ...(wild ? [witchQuills] : [])] : []),
  ].filter((entry): entry is ContentEntry => !!entry)
}
const venomousVeskJaws: ContentEntry = { ...FIST, id: 'sf2e:vesk:venomous-jaws', name: 'Venomous Jaws',
  systems: ['sf2e'], traits: ['Grapple', 'Unarmed', 'Vesk'],
  data: { ...FIST.data, weapon_group: '', damage: '1d4 poison' } }
const bestialWeapons: ContentEntry[] = Object.entries(ANIMAL_INSTINCTS).flatMap(([animal, attacks]) => attacks.map(attack => ({
  ...FIST, id: bestialAttackId(animal, attack), name: attack.name,
  traits: [...attack.traits, 'Unarmed'],
  description: attack.name === 'Web' ? 'On a hit, the target takes a -10-foot circumstance penalty to Speeds for 1 round. A second hit while penalized immobilizes it until it Escapes against your class DC.' : '',
  data: { ...FIST.data, damage: attack.damage ?? '', weapon_type: attack.range ? 'Ranged' : 'Melee',
    ...(attack.range ? { range: attack.range } : {}) },
})))
const bestialWeapon = (id: string) => bestialWeapons.find(entry => entry.id === id)
const isBestialBite = (entry: ContentEntry) => /\b(?:jaws|teeth|fangs|mandibles)\b/i.test(entry.name)

function dwarfClanWeaponGrants(c: Character, entries: ContentEntry[]): OwnedWeapon[] {
  const nativeDwarf = c.systems.includes('pf2e') && c.ancestry?.trim().toLowerCase() === 'dwarf'
  const clanPistol = activeFeatsNamed(c, 'Clan Pistol').length > 0
  if (!nativeDwarf && !clanPistol) return []
  const attributes = tokens(byName(entries, 'class', c.className)?.data.attribute)
    .map(attribute => ABILITY_NAMES[attribute.toLowerCase()]).filter((ability): ability is Ability => !!ability)
  const selected = c.boosts?.class
  const keyAbility = attributes.length === 1 ? attributes[0] ?? 'str'
    : selected && attributes.includes(selected) ? selected
      : attributes.includes('str') ? 'str' : attributes[0] ?? 'str'
  return [
    ...(clanPistol ? [{ id: DWARF_CLAN_PISTOL_ID, name: CLAN_PISTOL.name, potency: 0, striking: 0, runes: [], material: 'Orichalcum', stowed: true }] : []),
    ...(nativeDwarf ? [{ id: DWARF_CLAN_DAGGER_ID,
      name: keyAbility === 'dex' ? CLAN_DAGGER_DEXTERITY.name : CLAN_DAGGER.name,
      potency: 0, striking: 0, runes: [], material: 'Orichalcum', stowed: true }] : []),
  ]
}

const dwarfClanWeaponGrantCache = new WeakMap<Character, WeakMap<ContentEntry[], OwnedWeapon[]>>()
function cachedDwarfClanWeaponGrants(c: Character, entries: ContentEntry[]) {
  let byEntries = dwarfClanWeaponGrantCache.get(c)
  if (!byEntries) dwarfClanWeaponGrantCache.set(c, byEntries = new WeakMap())
  let grants = byEntries.get(entries)
  if (!grants) byEntries.set(entries, grants = dwarfClanWeaponGrants(c, entries))
  return grants
}

const grantedWeaponCache = new WeakMap<ContentEntry[], { names: Set<string>; ids: Set<string> }>()
function grantedWeaponIndex(entries: ContentEntry[]) {
  let index = grantedWeaponCache.get(entries)
  if (!index) {
    const names = new Set<string>()
    const ids = new Set<string>()
    for (const entry of entries) {
      if (entry.kind === 'weapon' && (entry.data.granted_by_heritage || entry.data.granted_by_feat)) {
        names.add(entry.name)
        ids.add(entry.id)
      }
    }
    index = { names, ids }
    grantedWeaponCache.set(entries, index)
  }
  return index
}

export function isGrantedDwarfClanWeapon(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  return cachedDwarfClanWeaponGrants(c, entries).some(grant => grant.id === weapon.id)
}

export function clanDaggerFiligreeBonus(c: Character, entries: ContentEntry[]) {
  return c.level >= 5 && ownedWeapons(c, entries).some(weapon =>
    [CLAN_DAGGER.name, CLAN_DAGGER_DEXTERITY.name].includes(weapon.name)) ? c.level >= 11 ? 2 : 1 : 0
}

function carriedWeapons(c: Character, entries: ContentEntry[]): OwnedWeapon[] {
  return c.weapons ?? c.equipment
    .filter((g) => g.qty > 0 && weaponEntry(entries, g.name))
    .map((g) => ({ id: `eq-${g.name}`, name: g.name, potency: 0, striking: 0, runes: [] }))
}

export function withPharasmaDagger(c: Character, entries: ContentEntry[], weapons: OwnedWeapon[]) {
  const enabled = getSettings().pharasmaSpiralAthame && isVindicator(c, entries)
    && /^Pharasma$/i.test(c.deity?.trim() ?? '')
  const selected = weapons.findIndex(weapon => weapon.pharasmaDagger)
  const hasArtifact = weapons.some(weapon => !weapon.pharasmaDagger
    && weaponEntry(entries, weapon.name, weapon.id)?.data.named_weapon_source === 'Spiral Athame')
  const index = selected >= 0 ? selected : enabled && !hasArtifact
    ? weapons.findIndex(weapon => /^Dagger$/i.test(weapon.name)) : -1
  if (index < 0) return weapons
  const weapon = weapons[index]
  const upgraded = enabled && c.level >= 20 && !!weaponEntry(entries, 'Spiral Athame')
  if (!upgraded && !weapon.pharasmaDagger) return weapons
  return weapons.map((item, i) => i === index
    ? { ...item, name: upgraded ? 'Spiral Athame' : 'Dagger', pharasmaDagger: true }
    : item)
}

export function hasSpiralAthame(c: Character, entries: ContentEntry[], held = false) {
  return withPharasmaDagger(c, entries, carriedWeapons(c, entries)).some(weapon =>
    weaponEntry(entries, weapon.name, weapon.id)?.data.named_weapon_source === 'Spiral Athame'
    && (!held || weaponHeld(c, entries, weapon)))
}

export const weaponStackQuantity = (weapon: OwnedWeapon) =>
  typeof weapon.quantity === 'number' && Number.isSafeInteger(weapon.quantity) && weapon.quantity > 0
    ? Math.min(1000, weapon.quantity) : 1

function animalFeatureWeapon(entries: ContentEntry[], weapon: OwnedWeapon) {
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  if (entry && getSettings().animalFeatureTekkoKagi && entry.systems.includes('pf2e')
    && /^tekko-kagi$/i.test(namedWeaponBaseName(entry))) return 'Claws'
  if (!entry || weaponCategory(entry) !== 'Unarmed' || isRanged(entry)) return undefined
  if (/\bclaws?\b/i.test(weapon.name)) return 'Claws'
  if (/\b(?:jaws?|teeth|tusks?)\b/i.test(weapon.name)) return 'Jaws'
  return undefined
}

export function haftStrikerWeapons(c: Character, entries: ContentEntry[]) {
  if (c.level < 4 || !hasFeat(c, HAFT_STRIKER_WEAPON.name)) return []
  return carriedWeapons(c, entries).filter((weapon) => {
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    return !weapon.attachedTo && !!entry && !isRanged(entry)
      && (/^(hammer|spear|polearm)$/i.test(String(entry.data.weapon_group)) || /\bstaff\b/i.test(entry.name))
      && weaponHands(entries, weapon, c) === 2 && weaponHeld(c, entries, weapon)
  })
}

export function haftStrikerSource(c: Character, entries: ContentEntry[]) {
  if (c.activeStance !== HAFT_STRIKER_WEAPON.name || activeStance(c, entries)?.name !== HAFT_STRIKER_WEAPON.name) return undefined
  const weapons = haftStrikerWeapons(c, entries)
  return weapons.find((weapon) => weapon.id === c.haftStrikerWeaponId) ?? weapons[0]
}

function isBowStaff(entry: ContentEntry) {
  return entry.source === 'official' && /^Bow Staff(?: \((?:Melee|Ranged)\))?$/.test(entry.name)
}

export function weaponCanUseTwoHands(entry: ContentEntry): boolean {
  if (isBowStaff(entry)) return false
  return String(entry.data.hands).trim() === '1+'
    || String(entry.data.hands).trim() === '1 or 2'
    || String(entry.data.hands).trim() === '1'
      && [...entry.traits, ...tokens(entry.data.trait)].some(trait => /^two-hand\b/i.test(trait))
}

export function weaponHands(entries: ContentEntry[], weapon: OwnedWeapon, c?: Character): number | undefined {
  if (weapon.id === OVERSIZED_THROW.id || weapon.id === OFFENSIVE_DEFENSE_WEAPON_ID) return 0
  const base = withNamedWeaponState(weaponEntry(entries, weapon.name, weapon.id), weapon)
  const solar = weapon.id === 'sf2e:solarian:solar-weapon' || weapon.id === 'sf2e:solarian:twin-weapon'
  const original = c && base && solar ? { ...base, traits: [...base.traits, ...solarWeaponTraits(c, weapon.id === 'sf2e:solarian:twin-weapon')] } : base
  const entry = c ? weaponWithModifications(c, weapon, original) : original
  if (!entry) return undefined
  const plasmaCasterName = entry.name
    .replace(/^(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) /i, '')
    .replace(/^SLARP /i, '')
  if (c?.systems.includes('sf2e') && getSettings().plasmaCasterOneHanded && plasmaCasterName === 'Plasma Caster') return 1
  if (weaponCategory(entry) === 'Unarmed'
    || [...entry.traits, ...tokens(entry.data.trait)].some(trait => /^(?:unarmed|free[- ]hand)$/i.test(trait))) return 0
  if (String(entry.data.hands).trim() === '2' && c?.systems.includes('sf2e')
    && activeFeatsNamed(c, "Damoritosh's Grip").length > 0) return 1
  if (weaponCanUseTwoHands(entry) && weapon.handsHeld) return weapon.handsHeld
  if (String(entry.data.hands).trim() === '1 or 2') return 1
  const match = /^(0|[12]\+?)$/.exec(String(entry.data.hands ?? '').trim())
  return match ? Number(match[1].replace('+', '')) : undefined
}

export function hardpointWeaponEligible(c: Character, entries: ContentEntry[], weapon: OwnedWeapon): boolean {
  if (!activeFeatsNamed(c, 'Hardpoint').length || weapon.attachedTo) return false
  const entry = weaponEntry(entries, weapon.name)
  const bulk = entry?.data.bulk
  const maxBulk = activeFeatsNamed(c, 'Thresher Ko-1 Frame').length ? 1 : 0.1
  return !!entry && typeof bulk === 'number' && Number.isFinite(bulk) && bulk >= 0 && bulk <= maxBulk
    && weaponHands(entries, { ...weapon, handsHeld: 1 }, c) === 1
}

function hasUnholyPlateHorns(c: Character, entries: ContentEntry[]) {
  const armor = wornArmor(c, entries)
  return !!armor && c.systems.includes('pf2e')
    && (armorEntry(c, entries, armor.name, armor.id)?.data.named_armor_source === 'Unholy Plate'
      || /^(?:Unholy Plate|Unholy Full Plate)$/i.test(armor.name))
}

export function weaponHeld(c: Character, entries: ContentEntry[], weapon: OwnedWeapon): boolean {
  if (weapon.id === UNHOLY_PLATE_HORNS.id) return hasUnholyPlateHorns(c, entries)
  if (weapon.attachedTo) {
    const shield = shieldAttachmentSource(c, weapon)
    if (shield) return equippedOtherShield(c)?.id === shield.id
    const source = ownedWeapons(c, entries).find(candidate => candidate.id === weapon.attachedTo && !candidate.attachedTo)
    return !!source && weaponHeld(c, entries, source)
  }
  if (weapon.name === HAFT_STRIKER_WEAPON.name) {
    const source = haftStrikerSource(c, entries)
    return !!source && weaponHeld(c, entries, source) && weaponHands(entries, source, c) === 2
  }
  const legacyPouch = weapon.id === `eq-${weapon.name}` && c.equipment.some(item =>
    item.name === weapon.name && (item.cheekQty ?? 0) >= item.qty)
  return weaponHands(entries, weapon, c) === 0 || !weapon.stowed && !weapon.cheekStored && !legacyPouch
}

export function totalArmHands(c: Character) {
  const additionalArms = activeFeatsNamed(c, 'Additional Arms').length
  return 2 * (1 + Number(testSubjectAdaptation(c) === 'Extra Limbs') + Number(c.systems.includes('sf2e') && c.ancestry === 'Kasatha')
    + Number(mutantestMutation(c, 'Extra Limbs'))
    + (getSettings().singleAdditionalArms ? Math.min(1, additionalArms) : additionalArms))
}

export const ringCapacity = (c: Character) => totalArmHands(c) * 5

export function hasInvestedTrait(c: Character, entry?: ContentEntry) {
  return c.systems.includes('pf2e') && !!entry && !entry.deleted && entry.systems.includes('pf2e')
    && entry.traits.some(trait => trait.trim().toLowerCase() === 'invested')
}

export function investedEquipmentQuantity(c: Character, item: Character['equipment'][number], entry?: ContentEntry) {
  if (!hasInvestedTrait(c, entry)) return 0
  const group = equipmentGroupName(entry, item.name, item.group)
  return group === 'Tattoos' || group === 'Grafts' || WORN_EQUIPMENT_GROUPS.some(worn => worn === group)
    ? Math.max(0, item.qty - (item.cheekQty ?? 0)) : 0
}

export function investedArmor(c: Character, entries: ContentEntry[], armor: OwnedArmor) {
  const entry = armorEntry(c, entries, armor.name, armor.id)
  return c.systems.includes('pf2e') && armor.worn && (!entry || entry.systems.includes('pf2e'))
    && (hasInvestedTrait(c, entry) || armor.potency > 0 || armor.resilient > 0 || armor.runes.length > 0)
}

export function investedHandwraps(c: Character, entries: ContentEntry[]) {
  const wraps = effectiveHandwraps(c, entries)
  return c.systems.includes('pf2e') && !!wraps && wraps.kind !== 'hardlight'
    && (wraps.potency > 0 || wraps.striking > 0 || wraps.runes.length > 0)
}

const automaticGearCatalogs = new WeakMap<ContentEntry[], Map<string, ContentEntry>>()
function automaticGearCatalog(entries: ContentEntry[]) {
  let catalog = automaticGearCatalogs.get(entries)
  if (!catalog) {
    catalog = new Map()
    for (const entry of entries) if (!entry.deleted && (entry.kind === 'item' || entry.kind === 'class')) {
      for (const system of entry.systems) {
        const name = entry.kind === 'item' && isKillersBelt(entry.name) ? equipmentDisplayName(entry.name) : entry.name
        const key = `${system}\0${entry.kind}\0${name}`
        if (!catalog.has(key)) catalog.set(key, entry)
      }
    }
    automaticGearCatalogs.set(entries, catalog)
  }
  return catalog
}

export function automaticBackpack(c: Character, entries: ContentEntry[]) {
  if (!getSettings().automaticGear || !c.systems.includes('pf2e') || !c.className || c.level < 6
    || !automaticGearCatalog(entries).has(`pf2e\0class\0${c.className}`)) return undefined
  const vials = c.className === 'Alchemist' || investigatorMethodologies(c, entries).includes('Alchemical Sciences')
    || activeFeatsNamed(c, 'Alchemist Dedication').length > 0
  if (vials && c.level >= 20) return "Red Hand's Satchel"
  if (vials && c.level >= 11) return "Alchemist's Haversack"
  if (!vials && c.level >= 17) return "Voyager's Pack"
  if (c.level >= 6 && (ranksAt(c, entries).Thievery ?? 0) > 0) return "Vaultbreaker's Harness"
  return undefined
}

export function automaticBackpackIndex(c: Character, entries: ContentEntry[]) {
  const name = automaticBackpack(c, entries)
  return name ? c.equipment.findIndex(item => item.name === name && item.qty - (item.cheekQty ?? 0) > 0) : -1
}

export function automaticSkillItems(c: Character, entries: ContentEntry[]) {
  if (!getSettings().automaticGear || c.level < 4) return []
  const ranks = ranksAt(c, entries)
  const catalog = automaticGearCatalog(entries)
  const pathfinderClass = c.systems.includes('pf2e') && catalog.has(`pf2e\0class\0${c.className}`)
  const starfinderClass = c.systems.includes('sf2e') && catalog.has(`sf2e\0class\0${c.className}`)
  const items = [
    { family: 'Wildwood Ink', skill: 'Stealth', level: 4, grade: c.level >= 17 ? ' (Major)' : c.level >= 10 ? ' (Greater)' : '',
      group: 'Tattoos' as const, system: 'pf2e' as const, eligible: c.systems.includes('pf2e') },
    { family: 'Humbug Pocket', skill: 'Society', level: 9, grade: c.level >= 17 ? ' (Greater)' : '',
      group: 'Other Worn Items' as const, system: 'pf2e' as const, eligible: c.systems.includes('pf2e') },
    { family: 'Marvelous Medicines', skill: 'Medicine', level: 12, grade: c.level >= 18 ? ' (Greater)' : '',
      group: 'Toolkits' as const, system: 'pf2e' as const, eligible: c.systems.includes('pf2e') },
    { family: "Killer's Belt", skill: 'Intimidation', level: 4, grade: '', group: 'Belt' as const,
      system: 'pf2e' as const, eligible: c.systems.includes('pf2e') },
    { family: 'Tradecraft Tattoo', skill: 'Crafting', level: 9, grade: c.level >= 17 ? ' (Greater)' : '',
      group: 'Tattoos' as const, system: 'pf2e' as const, eligible: c.systems.includes('pf2e') },
    { family: "Messenger's Ring", skill: 'Diplomacy', level: 9, grade: c.level >= 17 ? ' (Greater)' : '',
      group: 'Rings' as const, system: 'pf2e' as const, eligible: c.systems.includes('pf2e') },
    { family: 'Ring of Maniacal Devices', skill: 'Thievery', level: 11, grade: c.level >= 18 ? ' (Greater)' : '',
      group: 'Rings' as const, system: 'pf2e' as const, eligible: c.systems.includes('pf2e') },
    { family: 'Empty Hand Marking', skill: 'Intimidation', level: 5, grade: c.level >= 17 ? ' (Greater)' : c.level >= 11 ? ' (Moderate)' : '',
      group: 'Tattoos' as const, system: 'pf2e' as const,
      eligible: c.ancestry === 'Orc' && activeFeatsNamed(c, 'Hold Mark').some(feat => feat.choice === 'Empty Hand') },
    { family: 'Instinct Crown', skill: '', level: 10, grade: '',
      group: 'Headwear' as const, system: 'pf2e' as const, eligible: pathfinderClass && c.className === 'Barbarian' },
    { family: 'Daredevil Boots', skill: 'Acrobatics', level: 10, grade: c.level >= 17 ? ' (Greater)' : '',
      group: 'Boots' as const, system: 'pf2e' as const, eligible: pathfinderClass },
    { family: 'Armbands of Athleticism', skill: 'Athletics', level: 9, grade: c.level >= 17 ? ' (Greater)' : '',
      group: 'Arms' as const, system: 'pf2e' as const, eligible: pathfinderClass },
    { family: 'Antigrav Harness', skill: 'Acrobatics', level: 6,
      grade: c.level >= 18 ? ' (Advanced)' : c.level >= 12 ? ' (Tactical)' : ' (Commercial)',
      group: 'Other Worn Items' as const, system: 'sf2e' as const, eligible: starfinderClass },
    { family: 'Ephemeral Exoskeleton', skill: 'Athletics', level: 17, grade: '',
      group: 'Other Worn Items' as const, system: 'sf2e' as const, eligible: starfinderClass },
  ]
  return items.flatMap(item => {
    if (!item.eligible || c.level < item.level || item.skill && !(ranks[item.skill] > 0)) return []
    const graded = catalog.get(`${item.system}\0item\0${item.family}${item.grade}`)
    const entry = graded ?? (item.family === 'Empty Hand Marking' ? catalog.get(`${item.system}\0item\0${item.family}`) : undefined)
    if (!entry) return []
    const name = entry.name
    const index = c.equipment.findIndex(gear => (item.family === "Killer's Belt" ? isKillersBelt(gear.name)
      : gear.name === item.family || ['Lesser', 'Moderate', 'Greater', 'Major', 'Commercial', 'Tactical', 'Advanced']
        .some(grade => gear.name === `${item.family} (${grade})`))
      && gear.qty - (gear.cheekQty ?? 0) > 0)
    return [{ ...item, name, entry, index }]
  })
}

export function freeTattooInvestments(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e') || !activeFeatsNamed(c, 'Tattooed Historian Dedication').length) return 0
  const feats = c.feats.filter(feat => featTakenLevel(feat) <= c.level
    && (['Tattooed Historian Dedication', 'Agent of All Holds', "Infused with Belkzen's Might", 'Inked Panoply',
      "Inscribed with Elders' Deeds", 'Wrath of the Hold'].includes(feat.name)
      || archetypesOf(selectedFeatEntry(c, entries, feat.name, feat.sourceId)).includes('Tattooed Historian')))
  return Math.floor(feats.length / 2)
}

export function historianEyeSlash(c: Character, entries: ContentEntry[]) {
  if (!getSettings().historianEyeSlash || !c.systems.includes('pf2e')
    || !activeFeatsNamed(c, 'Tattooed Historian Dedication').length) return undefined
  const grades = ['', ' (Greater)', ' (Major)', ' (True)']
  const index = c.equipment.findIndex(item => /^Eye Slash(?: \((?:Greater|Major|True)\))?$/.test(item.name)
    && item.qty - (item.cheekQty ?? 0) > 0)
  const savedGrade = index < 0 ? 0 : grades.findIndex(grade => c.equipment[index].name === `Eye Slash${grade}`)
  const grade = Math.max(savedGrade, c.level >= 17 ? 3 : c.level >= 9 ? 2 : c.level >= 4 ? 1 : 0)
  const name = `Eye Slash${grades[grade]}`
  return { name, index, bonus: grade, entry: byName(entries, 'item', name) }
}

export function tattooInvestmentDetails(c: Character, entries: ContentEntry[]) {
  const hasTattooedDedication = c.systems.includes('pf2e') && activeFeatsNamed(c, 'Tattooed Dedication').length > 0
  const hasHistorianDedication = c.systems.includes('pf2e') && activeFeatsNamed(c, 'Tattooed Historian Dedication').length > 0
  let capacity = freeTattooInvestments(c, entries)
  capacity += hasTattooedDedication ? 3 : Math.min(1, activeFeatsNamed(c, 'Tattooed Body').length)
  if (hasTattooedDedication || hasHistorianDedication) {
    for (const [name, level] of [
      ['Greater Tattooed Body', 4], ['Major Tattooed Body', 12], ['True Tattooed Body', 20],
    ] as const) {
      if (c.level < level || !activeFeatsNamed(c, name).length) break
      capacity++
    }
  }
  const isMagicalTattoo = (entry?: ContentEntry, group?: string) => !!entry
    && (group === 'Tattoos' || entry.traits.some(trait => /^tattoo$/i.test(trait)))
    && entry.traits.some(trait => /^(magical|arcane|divine|occult|primal|abjuration|conjuration|divination|enchantment|evocation|illusion|necromancy|transmutation)$/i.test(trait))
  const equipment = c.equipment.flatMap((item, index) => {
    const entry = byName(entries, 'item', item.name)
    const quantity = isMagicalTattoo(entry, equipmentGroupName(entry, item.name, item.group))
      ? investedEquipmentQuantity(c, item, entry) : 0
    return quantity > 0 ? [{ key: `equipment:${index}`, name: item.name, quantity }] : []
  })
  const skillItems = automaticSkillItems(c, entries).filter(item => hasInvestedTrait(c, item.entry) && (item.index < 0
    || !investedEquipmentQuantity(c, c.equipment[item.index], byName(entries, 'item', c.equipment[item.index].name))))
  const automatic = skillItems.filter(item => isMagicalTattoo(item.entry, item.group))
    .map(item => ({ key: `skill:${item.name}`, name: item.name, quantity: 1 }))
  const historian = c.systems.includes('pf2e') && activeFeatsNamed(c, 'Tattooed Historian Dedication').length > 0
  const storedSkin = c.equipment.some(item => item.name === 'Storied Skin'
    && investedEquipmentQuantity(c, item, byName(entries, 'item', item.name)) > 0)
  const grantedSkin = historian && !storedSkin
  if (grantedSkin) automatic.push({ key: 'storied-skin', name: 'Storied Skin', quantity: 1 })
  const eye = historianEyeSlash(c, entries)
  const grantedEye = !!eye && (eye.index < 0
    || !investedEquipmentQuantity(c, c.equipment[eye.index], byName(entries, 'item', c.equipment[eye.index].name)))
  if (grantedEye) automatic.push({ key: 'eye-slash', name: eye!.name, quantity: 1 })
  const emblem = selectedShoantiEmblem(c)
  const grantedEmblem = !!emblem && !c.equipment.some(item => item.name === emblem
    && investedEquipmentQuantity(c, item, byName(entries, 'item', item.name)) > 0)
  if (grantedEmblem) automatic.push({ key: 'shoanti-emblem', name: emblem!, quantity: 1 })
  const free = new Map<string, number>()
  let used = 0
  for (const tattoo of [...equipment, ...automatic].sort((a, b) => a.name.localeCompare(b.name) || a.key.localeCompare(b.key))) {
    const amount = Math.min(tattoo.quantity, capacity - used)
    if (amount > 0) free.set(tattoo.key, amount)
    used += amount
  }
  return { capacity, used, free, grantedSkin, grantedEye, grantedEmblem }
}

const DAILY_GRAFTS = ['Alluring Lantern', 'Bristling Spines', 'Camouflaging Chromatophores', 'Compound Eyes', 'Squid Ink Sac']
export const dailyGraftBase = (name: string) => {
  const base = name.replace(/\s*\((?:Lesser|Moderate|Greater)\)$/, '')
  return DAILY_GRAFTS.includes(base) ? base : undefined
}
export function bristlingSpinesStats(name: string) {
  const grade = /\((Lesser|Moderate|Greater)\)$/.exec(name)?.[1]
  return grade === 'Greater' ? { dice: 5, dc: 23 } : grade === 'Moderate' ? { dice: 2, dc: 18 } : { dice: 1, dc: 15 }
}
export function graftDailyUseCount(c: Character, name: string) {
  const base = dailyGraftBase(name)
  return base ? 1 + activeFeatsNamed(c, 'Finely Grown').filter(feat => feat.choice === base).length : 0
}

const DAILY_USE_WORDS: Record<string, number> = { once: 1, twice: 2, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 }
export function tattooDailyBase(entry: ContentEntry | undefined) {
  if (!entry || entry.kind !== 'item' || !entry.systems.includes('pf2e') || !entry.traits.some(trait => trait.toLowerCase() === 'tattoo')) return undefined
  const uses = dailyUses(entry)
  return uses ? gradedItemBase(entry) : undefined
}
function dailyUses(entry: ContentEntry) {
  const match = /\b(once|twice|(\d+|one|two|three|four|five|six)\s+times?)\s+per day\b/i.exec(`${entry.data.markdown ?? ''} ${entry.description}`)
  const word = (match?.[2] ?? match?.[1] ?? '').toLowerCase()
  return match ? DAILY_USE_WORDS[word] ?? (Number(word) || 1) : 0
}
export function tattooDailyUseCount(c: Character, entry: ContentEntry | undefined) {
  const base = tattooDailyBase(entry)
  if (!base || !entry) return 0
  const uses = dailyUses(entry) || 1
  return uses + activeFeatsNamed(c, 'Finely Inked').filter(feat => feat.choice === base).length
}

export function graftInvestmentDetails(c: Character, entries: ContentEntry[]) {
  const feats = [['Greater Grafted Body', 4], ['Major Grafted Body', 12], ['True Grafted Body', 20]] as const
  const dedicated = activeFeatsNamed(c, 'Grafted Dedication').length > 0
  let capacity = dedicated ? 0 : Math.min(1, activeFeatsNamed(c, 'Grafted Body').length)
  if (dedicated) {
    capacity += 3
    for (const [name, level] of feats) {
      if (c.level < level || !activeFeatsNamed(c, name).length) break
      capacity++
    }
  }
  const free = new Map<string, number>()
  let used = 0
  if (capacity) {
    const grafts = c.equipment.flatMap((item, index) => {
      const entry = byName(entries, 'item', item.name)
      const quantity = equipmentGroupName(entry, item.name, item.group) === 'Grafts'
        ? investedEquipmentQuantity(c, item, entry) : 0
      return quantity > 0 ? [{ key: `equipment:${index}`, name: item.name, quantity }] : []
    }).sort((a, b) => a.name.localeCompare(b.name) || a.key.localeCompare(b.key))
    for (const graft of grafts) {
      const amount = Math.min(graft.quantity, capacity - used)
      if (amount > 0) free.set(graft.key, amount)
      used += amount
    }
  }
  return { capacity, used, free }
}

export function investedItemLimit(c: Character) {
  if (!c.systems.includes('pf2e')) return 0
  if (activeFeatsNamed(c, "Thaumaturge's Investiture").length)
    return Math.min(20, 12 + 2 * Math.max(0, abilityMod(c.abilities.cha) - 3))
  return activeFeatsNamed(c, 'Incredible Investiture').length ? 12 : 10
}

export function investedItemCount(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e')) return 0
  const equipment = c.equipment.reduce((count, item) => count + investedEquipmentQuantity(c, item, byName(entries, 'item', item.name)), 0)
  const armor = ownedArmors(c, entries).filter(item => item.worn
    && (!item.id.startsWith('eq-') || c.equipment.some(gear => gear.name === item.name && gear.qty > 0))
    && investedArmor(c, entries, item)).length
  const weapons = ownedWeapons(c, entries).filter(weapon => weaponEquipped(c, entries, weapon)
    && hasInvestedTrait(c, weaponEntry(entries, weapon.name, weapon.id))).length
  const shield = equippedShield(c)
  const pack = automaticBackpack(c, entries)
  const packIndex = automaticBackpackIndex(c, entries)
  const packAlreadyCounted = packIndex >= 0
    && investedEquipmentQuantity(c, c.equipment[packIndex], byName(entries, 'item', pack)) > 0
  const skillItems = automaticSkillItems(c, entries).filter(item => hasInvestedTrait(c, item.entry) && (item.index < 0
    || !investedEquipmentQuantity(c, c.equipment[item.index], byName(entries, 'item', c.equipment[item.index].name))))
  const tattoos = tattooInvestmentDetails(c, entries)
  return equipment + Number(!!pack && !packAlreadyCounted) + skillItems.length
    + Number(tattoos.grantedSkin) + Number(tattoos.grantedEye) + Number(tattoos.grantedEmblem) + Number(companionEmpathyBracelets(c, entries).length > 0)
    + armor + Number(investedHandwraps(c, entries)) + weapons
    + Number(!!shield && hasInvestedTrait(c, shieldEntry(entries, shield.name))) - tattoos.used - graftInvestmentDetails(c, entries).used
}

function ownedItemBonus(c: Character, entries: ContentEntry[], bonuses: Record<string, number>) {
  return c.equipment.flatMap(item => {
    const entry = item.qty > 0 ? byName(entries, 'item', item.name) : undefined
    if (!entry || entry.deleted || !entry.systems.some(system => c.systems.includes(system))) return []
    const name = equipmentDisplayName(entry.name)
    const value = bonuses[name]
    return typeof value === 'number' ? [{ source: name, value }] : []
  }).sort((a, b) => b.value - a.value)[0]
}

function ownedGradedItemBonus(c: Character, entries: ContentEntry[], family: string, baseBonus = 1) {
  return ownedItemBonus(c, entries, { [family]: baseBonus, [`${family} (Greater)`]: baseBonus + 1, [`${family} (Major)`]: baseBonus + 2 })
}

export const voyagerPackBonus = (c: Character, entries: ContentEntry[]) =>
  automaticBackpack(c, entries) === "Voyager's Pack"
    ? { source: "Voyager's Pack", value: 3 } : ownedItemBonus(c, entries, { "Voyager's Pack": 3 })
export const killerBeltBonus = (c: Character, entries: ContentEntry[]) => {
  const automatic = automaticSkillItems(c, entries).some(item => item.family === "Killer's Belt")
  const owned = c.equipment.find(item => {
    const entry = item.qty > 0 && isKillersBelt(item.name) ? byName(entries, 'item', item.name) : undefined
    return !!entry && !entry.deleted && entry.systems.some(system => c.systems.includes(system))
  })
  return owned || automatic ? { source: "Killer's Belt", value: killersBeltGrade(c.level) } : undefined
}
export function activeCamouflageBonus(c: Character, entries: ContentEntry[]) {
  const armor = c.systems.includes('sf2e') ? wornArmor(c, entries) : undefined
  if (!armor) return undefined
  return armorUpgradeEntries(c, entries, armor).flatMap(entry => {
    const match = /^Active Camouflage(?: \((Commercial|Tactical|Advanced)\))?$/i.exec(entry.name)
    if (!match) return []
    const grade = match[1]?.toLowerCase()
    return [{ source: entry.name, value: grade === 'advanced' ? 3 : grade === 'tactical' ? 2 : 1 }]
  }).sort((a, b) => b.value - a.value)[0]
}
export const wildwoodInkBonus = (c: Character, entries: ContentEntry[]) => {
  const automatic = automaticSkillItems(c, entries).find(item => item.family === 'Wildwood Ink')
  if (!automatic) return ownedGradedItemBonus(c, entries, 'Wildwood Ink')
  const other = ownedGradedItemBonus({ ...c, equipment: c.equipment.filter((_, index) => index !== automatic.index) }, entries, 'Wildwood Ink')
  const value = c.level >= 17 ? 3 : c.level >= 10 ? 2 : 1
  return other && other.value > value ? other : { source: automatic.name, value }
}
export const tradecraftTattooBonus = (c: Character, entries: ContentEntry[]) => {
  const automatic = automaticSkillItems(c, entries).find(item => item.family === 'Tradecraft Tattoo')
  if (!automatic) return ownedGradedItemBonus(c, entries, 'Tradecraft Tattoo', 2)
  const other = ownedGradedItemBonus({ ...c, equipment: c.equipment.filter((_, index) => index !== automatic.index) }, entries, 'Tradecraft Tattoo', 2)
  const value = c.level >= 17 ? 3 : 2
  return other && other.value > value ? other : { source: automatic.name, value }
}
export function outwitEdge(c: Character, entries: ContentEntry[]) {
  if (!hasHuntPrey(c, entries) || c.className !== 'Ranger' || selectedSubclass(c, entries) !== 'Outwit' || !c.huntPreyActive) return undefined
  const worn = wornArmor(c, entries)
  const armor = worn && armorEntry(c, entries, worn.name, worn.id)
  const armorRank = armorRanks(c, entries)[(armor && armorCategory(armor)) || 'Unarmored'] ?? 0
  return { masterful: c.level >= 17, ac: c.level >= 17 && armorRank >= 3 ? 2 : 1 }
}
export const outwitSkillBonus = (c: Character, entries: ContentEntry[], rank: number) =>
  outwitEdge(c, entries) ? (c.level >= 17 && rank >= 3 ? 4 : 2) : 0
export const hunterArrowheadBonus = (c: Character, entries: ContentEntry[]) => ownedGradedItemBonus(c, entries, "Hunter's Arrowhead")
function automaticOrOwnedItemBonus(c: Character, entries: ContentEntry[], family: string, bonuses: Record<string, number>) {
  const automatic = automaticSkillItems(c, entries).find(item => item.family === family)
  const other = ownedItemBonus(automatic ? { ...c, equipment: c.equipment.filter((_, index) => index !== automatic.index) } : c, entries, bonuses)
  const value = automatic && bonuses[automatic.name]
  return automatic && value !== undefined && (!other || value >= other.value) ? { source: automatic.name, value } : other
}
export const daredevilBootsBonus = (c: Character, entries: ContentEntry[]) =>
  automaticOrOwnedItemBonus(c, entries, 'Daredevil Boots', { 'Daredevil Boots': 2, 'Daredevil Boots (Greater)': 3 })
export const armbandsOfAthleticismBonus = (c: Character, entries: ContentEntry[]) =>
  automaticOrOwnedItemBonus(c, entries, 'Armbands of Athleticism', { 'Armbands of Athleticism': 2, 'Armbands of Athleticism (Greater)': 3 })
export const messengersRingBonus = (c: Character, entries: ContentEntry[]) =>
  automaticOrOwnedItemBonus(c, entries, "Messenger's Ring", { "Messenger's Ring": 2, "Messenger's Ring (Greater)": 3 })
export const marvelousMedicinesBonus = (c: Character, entries: ContentEntry[]) => {
  const automatic = automaticSkillItems(c, entries).find(item => item.family === 'Marvelous Medicines')
  const bonuses = { 'Marvelous Medicines': 2, 'Marvelous Medicines (Greater)': 3 }
  if (!automatic) return ownedItemBonus(c, entries, bonuses)
  const other = ownedItemBonus({ ...c, equipment: c.equipment.filter((_, index) => index !== automatic.index) }, entries, bonuses)
  const value = c.level >= 18 ? 3 : 2
  return other && other.value > value ? other : { source: automatic.name, value }
}
export const maniacalDevicesBonus = (c: Character, entries: ContentEntry[]) =>
  automaticOrOwnedItemBonus(c, entries, 'Ring of Maniacal Devices',
    { 'Ring of Maniacal Devices': 2, 'Ring of Maniacal Devices (Greater)': 3 })
export const humbugPocketBonus = (c: Character, entries: ContentEntry[]) => {
  const automatic = automaticSkillItems(c, entries).find(item => item.family === 'Humbug Pocket')
  const bonuses = { 'Humbug Pocket': 2, 'Humbug Pocket (Greater)': 3 }
  if (!automatic) return ownedItemBonus(c, entries, bonuses)
  const other = ownedItemBonus({ ...c, equipment: c.equipment.filter((_, index) => index !== automatic.index) }, entries, bonuses)
  const value = c.level >= 17 ? 3 : 2
  return other && other.value > value ? other : { source: automatic.name, value }
}
export const geneticBackupBonus = (c: Character, entries: ContentEntry[]) =>
  ownedItemBonus(c, entries, { 'Genetic Backup': 2, 'Genetic Backup (Greater)': 3 })
export const antigravHarnessBonus = (c: Character, entries: ContentEntry[]) =>
  automaticOrOwnedItemBonus(c, entries, 'Antigrav Harness', {
    'Antigrav Harness': 1, 'Antigrav Harness (Commercial)': 1,
    'Antigrav Harness (Tactical)': 2, 'Antigrav Harness (Advanced)': 3,
  })
export const ephemeralExoskeletonBonus = (c: Character, entries: ContentEntry[]) =>
  automaticOrOwnedItemBonus(c, entries, 'Ephemeral Exoskeleton', { 'Ephemeral Exoskeleton': 3 })
export const programmersPlushieBonus = (c: Character, entries: ContentEntry[]) =>
  ownedItemBonus(c, entries, {
    "Programmer's Plushie": 1, "Programmer's Plushie (Commercial)": 1,
    "Programmer's Plushie (Tactical)": 2, "Programmer's Plushie (Advanced)": 3,
  })

export function artifactItemSkillBonus(c: Character, entries: ContentEntry[], skill: string) {
  if (!['Arcana', 'Crafting', 'Diplomacy'].includes(skill)) return undefined
  const carried = carriedWeapons(c, entries).some(weapon => weaponEntry(entries, weapon.name)?.data.named_weapon_source === 'Azlanti Diamond')
    || c.equipment.some(item => item.qty > 0 && item.name === 'Azlanti Diamond')
  return carried ? { source: 'Azlanti Diamond', value: c.level >= 17 ? 3 : c.level >= 9 ? 2 : 1 } : undefined
}

export function ringCount(c: Character, entries: ContentEntry[]) {
  return c.equipment.reduce((count, item) =>
    count + (item.group === 'Rings' || equipmentGroupName(byName(entries, 'item', item.name), item.name) === 'Rings' ? item.qty : 0), 0)
    + automaticSkillItems(c, entries).filter(item => item.group === 'Rings' && item.index < 0).length
}

export function totalHandCapacity(c: Character) {
  const arms = totalArmHands(c) - 2 * Number(mutantestMutation(c, 'Extra Limbs'))
  const tail = activeFeatsNamed(c, 'Prehensile Tail').length > 0
    || c.systems.includes('sf2e') && c.ancestry === 'Vesk' && c.heritage === 'Horizon Seeker Vesk'
  const limb = activeFeatsNamed(c, 'Prehensile Limbs').length > 0
  const wings = c.systems.includes('sf2e') && !!c.activeSpells?.includes('Skyfire Wings')
    && !!c.spells?.some(spell => spell.name === 'Skyfire Wings')
  return Math.max(0, arms - (wings ? 2 : 0)) + Number(tail) + Number(limb && !(tail && (ancestryFeatTraits(c).includes('ysoki')
    || c.ancestry === 'Vesk' && c.heritage === 'Horizon Seeker Vesk')))
}

export function weaponEquipped(c: Character, entries: ContentEntry[], weapon: OwnedWeapon): boolean {
  if (weapon.attachedTo) {
    const shield = shieldAttachmentSource(c, weapon)
    if (shield) return equippedOtherShield(c)?.id === shield.id
    const source = ownedWeapons(c, entries).find(candidate => candidate.id === weapon.attachedTo && !candidate.attachedTo)
    return !!source && weaponEquipped(c, entries, source)
  }
  if (weapon.name === HAFT_STRIKER_WEAPON.name) {
    const source = haftStrikerSource(c, entries)
    return !!source && weaponEquipped(c, entries, source) && weaponHands(entries, source, c) === 2
  }
  return weaponHeld(c, entries, weapon)
}

export function equippedWeaponHands(c: Character, entries: ContentEntry[]): number {
  const weapons = ownedWeapons(c, entries).reduce((total, weapon) => {
    if (weapon.attachedTo || weapon.name === HAFT_STRIKER_WEAPON.name
      || !weaponEquipped(c, entries, weapon)) return total
    return total + (weaponHands(entries, weapon, c) ?? 0)
  }, 0)
  const bombs = c.systems.includes('pf2e') ? c.equipment.filter(item => {
    if (!item.equipped || item.qty <= (item.cheekQty ?? 0)) return false
    const entry = byName(entries, 'item', item.name)
    return !!entry && !entry.deleted && entry.systems.includes('pf2e') && entry.traits.some(trait => /^bomb$/i.test(trait))
  }).length : 0
  return weapons + bombs
}
export function equippedHands(c: Character, entries: ContentEntry[]): number {
  const shield = equippedOtherShield(c)
  return thaumaturgeImplementHands(c) + equippedWeaponHands(c, entries) + Number(!!shield && !['granted-shield:chitinous', 'granted-shield:solarian'].includes(shield.id)
    && !isBucklerShield(shield.name) && !myrmidonPhaseShield(c, shield) && !shieldBraceInstalled(c, entries, shield))
}
export function canEquipShield(c: Character, entries: ContentEntry[], shield: OwnedShield): boolean {
  if (['granted-shield:chitinous', 'granted-shield:solarian'].includes(shield.id) || myrmidonPhaseShield(c, shield)) return true
  return (shieldBraceInstalled(c, entries, shield)
    || thaumaturgeImplementHands(c) + equippedWeaponHands(c, entries) + Number(!isBucklerShield(shield.name)) <= totalHandCapacity(c))
    && !ownedWeapons(c, entries).some(weapon => !weapon.attachedTo && weapon.name !== HAFT_STRIKER_WEAPON.name
      && weaponEquipped(c, entries, weapon) && weaponHands(entries, weapon, c) === undefined)
}

const canOversizedThrow = (c: Character, entries: ContentEntry[]) => {
  if (c.level < 4 || !c.raging || !activeFeatsNamed(c, 'Oversized Throw').length) return false
  const capacity = totalHandCapacity(c)
  const shield = equippedOtherShield(c)
  let occupiedHands = Number(!!shield && !['granted-shield:chitinous', 'granted-shield:solarian'].includes(shield.id)
    && !isBucklerShield(shield.name) && !myrmidonPhaseShield(c, shield))
  for (const weapon of c.weapons ?? []) {
    if (weapon.name === OVERSIZED_THROW.name || weapon.attachedTo || !weaponEquipped(c, entries, weapon)) continue
    const hands = weaponHands(entries, weapon, c)
    if (hands === undefined) return false
    const entry = weaponEntry(entries, weapon.name, weapon.id)
    const leavesHandFree = [...(entry?.traits ?? []), ...tokens(entry?.data.trait)].some(trait => /^free[- ]hand$/i.test(trait))
    occupiedHands += Math.max(0, hands - Number(leavesHandFree))
    if (occupiedHands >= capacity) return false
  }
  return occupiedHands < capacity
}
export const OFFENSIVE_DEFENSE_WEAPON_ID = 'sf2e:soldier:offensive-defense'
const OFFENSIVE_DEFENSE_GRADES = ['Commercial', 'Tactical', 'Advanced', 'Superior', 'Elite', 'Ultimate', 'Paragon']

function offensiveDefenseGrade(name: string, forceField: boolean) {
  const grade = forceField
    ? /^Force Field(?: \((Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon)\))?$/i.exec(name)?.[1]
    : /^(Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon)\b/i.exec(name)?.[1]
  return Math.max(0, OFFENSIVE_DEFENSE_GRADES.findIndex(value => value.toLowerCase() === (grade ?? 'Commercial').toLowerCase()))
}

export function offensiveDefenseAttack(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('sf2e') || c.className !== 'Soldier' || !activeFeatsNamed(c, 'Offensive Defense').length) return undefined
  const forceFields = ownedArmors(c, entries).filter(armor => armor.worn).flatMap(armor => {
    return armorUpgradeEntries(c, entries, armor).filter(entry => forceFieldStats(entry))
  })
  const shield = equippedShield(c)
  const shieldData = shield && shieldEntry(entries, shield.name)
  const hasTechShield = !!shieldData && !shieldData.deleted && shieldData.systems.includes('sf2e')
    && shieldData.traits.some(trait => /^tech$/i.test(trait))
  const grades = [
    ...forceFields.map(entry => offensiveDefenseGrade(entry.name, true)),
    ...(hasTechShield && shield ? [offensiveDefenseGrade(shield.name, false)] : []),
  ]
  if (!grades.length) return undefined
  const grade = Math.max(...grades)
  const tracking = grade >= 5 ? 3 : grade >= 3 ? 2 : 1
  const damageDice = grade >= 6 ? 4 : grade >= 4 ? 3 : 2
  const source = grade === 0 ? 'Commercial' : OFFENSIVE_DEFENSE_GRADES[grade]
  const entry: ContentEntry = {
    id: OFFENSIVE_DEFENSE_WEAPON_ID, kind: 'weapon', source: 'official', name: 'Concussive Blast',
    systems: ['sf2e'], level: 6, traits: ['Area 5-foot burst', 'Unwieldy', 'Tech', `Tracking +${tracking}`],
    description: `Two actions. Area Fire in a 5-foot burst, excluding yourself. Grade: ${source}.`,
    data: { actions: 'Two Actions', weapon_category: 'Martial', weapon_type: 'Melee', weapon_group: 'Shield',
      hands: 0, damage: `${damageDice}d10 bludgeoning`, weapon_tracking: tracking, upgrade_slots: 1 },
    effects: [], updatedAt: 0,
  }
  const weapon: OwnedWeapon = { id: OFFENSIVE_DEFENSE_WEAPON_ID, name: entry.name, potency: tracking, striking: 0, runes: [] }
  return { entry, weapon }
}

export const hasDeityWeaponGrant = (c: Character, entries: ContentEntry[] = []) => !!c.deity
  && (['Champion', 'Cleric'].includes(c.className ?? '') || isVindicator(c, entries)
    || rogueRackets(c, entries).includes('Avenger')
    || c.className === 'Ranger' && activeFeatsNamed(c, 'Vindicator Dedication').length > 0)

const sarenraeScimitarEligible = (c: Character, entries: ContentEntry[]) =>
  c.systems.includes('pf2e') && getSettings().sarenraeScimitar && c.deity === 'Sarenrae'
  && (c.className === 'Cleric' || rogueRackets(c, entries).includes('Avenger'))

export function deityWeapon(c: Character, entries: ContentEntry[]) {
  if (!hasDeityWeaponGrant(c, entries)) return undefined
  const carried = carriedWeapons(c, entries)
  if (sarenraeScimitarEligible(c, entries)) {
    const saved = carried.find(weapon => weapon.id === 'granted-weapon:sarenrae:scimitar' || weapon.sarenraeScimitar)
      ?? carried.find(weapon => /^(?:Scimitar|South Wind's Scorch Song)$/i.test(weapon.name))
    const name = c.level >= 10 ? "South Wind's Scorch Song" : 'Scimitar'
    const entry = weaponEntry(entries, name) ?? weaponEntry(entries, 'Scimitar')
    if (entry) return { entry, id: saved?.id ?? 'granted-weapon:sarenrae:scimitar' }
  }
  const gauntlet = armorGauntlet(c, entries)
  const previous = carried.find((weapon) => weapon.id.startsWith('deity-weapon:') && isFavoredWeapon(c, entries, weapon.name))
  const entry = (previous ? weaponEntry(entries, previous.name) : undefined)
    ?? carried.map((weapon) => weaponEntry(entries, weapon.name)).find((entry) => entry && isFavoredWeapon(c, entries, entry.name))
    ?? (gauntlet && isFavoredWeapon(c, entries, gauntlet.name) ? weaponEntry(entries, gauntlet.name) : undefined)
    ?? SUPPLEMENTAL_WEAPONS.find(entry => isAutomaticUnarmed(entry.name) && isFavoredWeapon(c, entries, entry.name))
  if (!entry) return undefined
  const id = gauntlet?.name === entry.name ? GAUNTLET.id : `deity-weapon:${entry.id}`
  const saved = carried.find((weapon) => weapon.id === id)
    ?? carried.find((weapon) => weapon.name === entry.name && !weapon.id.startsWith('deity-weapon:'))
  return { entry, id: saved?.id ?? id }
}

const grantedAttackCache = new WeakMap<ContentEntry[], {
  heritage: ContentEntry[]; feat: ContentEntry[]; importedNephilim: Set<string>; importedFadrim: Set<string>; legacyTusksJaws: Set<string>
  torchSpit: Set<ContentEntry>
}>()
function grantedAttackEntries(entries: ContentEntry[]) {
  let cached = grantedAttackCache.get(entries)
  if (!cached) {
    const weapons = entries.filter(entry => entry.kind === 'weapon' && !entry.deleted)
    const feat = weapons.filter(entry => typeof entry.data.granted_by_feat === 'string')
    const scaldingSpitIds = entries.filter(entry => entry.kind === 'feat' && entry.name === 'Scalding Spit'
      && entry.traits.some(trait => trait.toLowerCase() === 'goblin')).map(entry => `${entry.id}:attack:`)
    cached = {
      heritage: weapons.filter(entry => typeof entry.data.granted_by_heritage === 'string'),
      feat,
      importedNephilim: new Set(feat.filter(entry => entry.data.granted_by_feat === 'Bestial Manifestation').map(entry => entry.id)),
      importedFadrim: new Set(feat.filter(entry => entry.data.granted_by_feat === 'First World Armaments').map(entry => entry.id)),
      legacyTusksJaws: new Set(feat.filter(entry => entry.data.granted_by_feat === 'Tusks' && entry.name === 'Jaws').map(entry => entry.id)),
      torchSpit: new Set(feat.filter(entry => entry.data.granted_by_feat === 'Scalding Spit'
        && scaldingSpitIds.some(id => entry.id.startsWith(id)))),
    }
    grantedAttackCache.set(entries, cached)
  }
  return cached
}

export function ownedWeapons(c: Character, entries: ContentEntry[]): OwnedWeapon[] {
  const form = activeBattleForm(c, entries)
  if (form?.source === 'Animal Rage') return ownedWeapons(withoutBattleForm(c), entries)
    .filter(weapon => weaponCategory(weaponEntry(entries, weapon.name, weapon.id)) === 'Unarmed')
  if (form) return form.attacks.map(entry => ({ id: entry.id, name: entry.name, potency: 0, striking: 0, runes: [] }))
  const heritageAttacks = grantedAttackEntries(entries).heritage
  const activeGraftAttacks = c.systems.includes('pf2e') ? graftAttacks.filter(attack => attack.data.graft &&
    c.equipment.some(item => item.name === attack.data.graft && item.qty - (item.cheekQty ?? 0) > 0)
    && entries.some(entry => entry.kind === 'item' && entry.name === attack.data.graft && !entry.deleted && entry.systems.includes('pf2e')))
    : []
  const bestial = c.systems.includes('pf2e') ? mutagenDamage(c, entries) : undefined
  const mutagenAttacks = bestial ? graftAttacks.filter(attack => attack.data.mutagen && attack.id.endsWith(`-${bestial.grade}`)) : []
  const boneBlades = (c.augmentations ?? []).filter(item => augmentationFamily(item.name) === 'bone blade').length
  const augmentationAttacks = c.systems.includes('sf2e') ? (c.augmentations ?? []).flatMap((item, index, all) => {
    const family = augmentationFamily(item.name)
    const twin = family === 'bone blade' && boneBlades > 1
      ? `bone blade twin ${all.slice(0, index).filter(other => augmentationFamily(other.name) === family).length + 1}` : family
    return graftAttacks.filter(attack => String(attack.data.augmentation ?? '').toLowerCase() === twin)
  }) : []
  const selectedHeritages = new Set(characterHeritages(c, entries).map(heritage => heritage.name))
  const solarian = c.className === 'Solarian'
  const dedication = activeFeatsNamed(c, 'Solarian Dedication').length > 0
  const attunement = c.solarianAttunement ?? 'Graviton'
  const activeSolarian = c.systems.includes('sf2e') && (solarian || dedication) && attunement !== 'Unattuned'
  const weapons = [...withPharasmaDagger(c, entries, carriedWeapons(c, entries)).filter(weapon => weapon.id !== OFFENSIVE_DEFENSE_WEAPON_ID
    && (!isCorpsefolkCreatedWeapon(weapon.id) || c.systems.includes('sf2e') && activeFeatsNamed(c, 'Partial Corpsefolk').length > 0)
    && (weapon.id !== DWARF_CLAN_DAGGER_ID || c.systems.includes('pf2e') && c.ancestry?.trim().toLowerCase() === 'dwarf')
    && (weapon.id !== ORC_KNUCKLE_DAGGER_ID || orcKnuckleDaggerAvailable(c, entries))
    && weapon.attachedTo !== 'granted-shield:solarian'
    && !(weapon.attachedTo && c.shield?.id === weapon.attachedTo
      && (!shieldAllowsAttachments(c.shield) || isUnifiedLegionShield(c.shield.name)))
    && (!SOLARIAN_CRYSTAL_WEAPON_IDS.includes(weapon.id) || activeSolarian
      && (weapon.id !== 'sf2e:solarian:twin-weapon' || solarian && activeFeatsNamed(c, 'Twin Weapons').length > 0)
      && (weapon.id !== solarianFlare.id || solarian || activeFeatsNamed(c, 'Solar Flare').length > 0))
    && !isDuplicateVeskAttack(c, entries, weapon) && !heritageAttacks.some(entry => entry.id === weapon.id)
    && !graftAttacks.some(entry => entry.id === weapon.id))].map(weapon =>
      hasBuiltInReinforcedStock(weapon) ? { ...weapon, attachedWeapon: 'Reinforced Stock' as const } : weapon)
  if (sarenraeScimitarEligible(c, entries)) {
    const index = weapons.findIndex(weapon => weapon.id === 'granted-weapon:sarenrae:scimitar' || weapon.sarenraeScimitar)
    const selected = index >= 0 ? index : weapons.findIndex(weapon => /^(?:Scimitar|South Wind's Scorch Song)$/i.test(weapon.name))
    const target = c.level >= 10 && weaponEntry(entries, "South Wind's Scorch Song")
      ? "South Wind's Scorch Song" : 'Scimitar'
    if (selected >= 0) {
      if (weapons[selected].name === 'Scimitar' || weapons[selected].id === 'granted-weapon:sarenrae:scimitar'
        || weapons[selected].sarenraeScimitar)
        weapons[selected] = { ...weapons[selected], name: target, sarenraeScimitar: true }
    } else if (weaponEntry(entries, target)) {
      weapons.push({ id: 'granted-weapon:sarenrae:scimitar', name: target, potency: 0, striking: 0, runes: [], stowed: true })
    }
  }
  for (const entry of [...activeGraftAttacks, ...augmentationAttacks, ...mutagenAttacks]) {
    const saved = c.weapons?.find(weapon => weapon.id === entry.id)
    weapons.push(saved ? entry.id === 'pf2e:graft:deadly-slashing-claws' && saved.name === 'Claw (Deadly Slashing Claws)'
      ? { ...saved, name: entry.name } : saved
      : { id: entry.id, name: entry.name, potency: 0, striking: 0, runes: [] })
  }
  for (const entry of heritageAttacks.filter(entry => selectedHeritages.has(String(entry.data.granted_by_heritage))
    && entry.systems.some(system => c.systems.includes(system)))) {
    if (!weapons.some(weapon => weapon.id === entry.id)) {
      weapons.push({ id: entry.id, name: entry.name, potency: 0, striking: 0, runes: [] })
    }
  }
  const { feat: featAttacks, importedNephilim: importedNephilimAttacks, importedFadrim, legacyTusksJaws, torchSpit: torchSpitEntries } =
    grantedAttackEntries(entries)
  for (const entry of featAttacks) {
    if (legacyTusksJaws.has(entry.id) || importedNephilimAttacks.has(entry.id) || importedFadrim.has(entry.id)
      || entry.id.startsWith('feat-2518:attack:') || !entry.systems.some(system => c.systems.includes(system))) continue
    const featName = String(entry.data.granted_by_feat)
    const torchSpit = c.systems.includes('pf2e') && torchSpitEntries.has(entry)
    if (torchSpit && !isFeatEffectActive(c, 'Torch Goblin')) continue
    if (featName === 'Iruxi Armaments') continue
    if (featName === 'Billowing Wings') continue
    const selectedFeat = activeFeatsNamed(c, featName).find(feat =>
      !entry.data.granted_by_feat_choice
      || !feat.choice
      || feat.choice.toLowerCase().replace(/s$/, '') === String(entry.data.granted_by_feat_choice).toLowerCase().replace(/s$/, '')
      || feat.choice.toLowerCase() === entry.name.toLowerCase())
    if (!selectedFeat && !(torchSpit && getSettings().torchGoblinScaldingSpit)) continue
    if (!weapons.some(weapon => weapon.id === entry.id || weapon.name === entry.name)) {
      weapons.push({ id: entry.id, name: entry.name, potency: 0, striking: 0, runes: [] })
    }
  }
  if (activeSolarian) {
    const primaryConfig = c.solarianWeapon
    const primary = { ...solarianWeaponEntry(false),
      traits: ['Attuned', 'Martial', 'Solarian', ...(primaryConfig?.traits ?? [])],
      data: { ...solarianWeaponEntry(false).data,
        damage: `1d8 ${primaryConfig?.damageType?.toLowerCase() ?? 'bludgeoning'}`,
        weapon_group: primaryConfig?.weaponGroup ?? 'Brawling' } }
    if (!weapons.some(weapon => weapon.id === primary.id)) {
      weapons.push({ id: primary.id, name: primary.name, potency: 0, striking: 0, runes: [] })
    }
    if (solarian && activeFeatsNamed(c, 'Twin Weapons').length > 0) {
      const twinConfig = c.solarianTwinWeapon
      const twin = { ...solarianWeaponEntry(true),
        traits: ['Attuned', 'Martial', 'Solarian', ...solarWeaponTraits(c, true)],
        data: { ...solarianWeaponEntry(true).data,
          damage: `1d8 ${twinConfig?.damageType?.toLowerCase() ?? 'bludgeoning'}`,
          weapon_group: twinConfig?.weaponGroup ?? 'Brawling' } }
      if (!weapons.some(weapon => weapon.id === twin.id)) {
        weapons.push({ id: twin.id, name: twin.name, potency: 0, striking: 0, runes: [] })
      }
    }
    if (solarian || activeFeatsNamed(c, 'Solar Flare').length > 0) {
      const flare = attunement === 'Photon'
        ? { ...solarianFlare, data: { ...solarianFlare.data, damage: '1d6 fire', range: 30, range_increment: 30 } }
        : solarianFlare
      if (!weapons.some(weapon => weapon.id === flare.id)) {
        weapons.push({ id: flare.id, name: flare.name, potency: 0, striking: 0, runes: [] })
      }
    }
  }
  for (const grant of dwarfClanWeaponGrants(c, entries)) {
    const index = weapons.findIndex(weapon => weapon.id === grant.id || weapon.name === grant.name)
    if (index >= 0) {
      const saved = weapons[index]
      weapons[index] = { ...saved, ...grant, potency: saved.potency, striking: saved.striking, runes: saved.runes, stowed: saved.stowed,
        ...(saved.capacityLoaded !== undefined ? { capacityLoaded: saved.capacityLoaded } : {}) }
    } else weapons.push(grant)
  }
  if (orcKnuckleDaggerAvailable(c, entries) && !weapons.some(weapon => weapon.id === ORC_KNUCKLE_DAGGER_ID))
    weapons.push({ id: ORC_KNUCKLE_DAGGER_ID, name: 'Orc Knuckle Dagger',
      potency: 0, striking: 0, runes: [], stowed: true })
  const ironFists = c.feats.some((feat) => /^Iron Fists?$/i.test(feat.name) && featTakenLevel(feat) <= c.level)
  const tusks = c.feats.some((feat) => /^Tusks(?: \(Orc\))?$/i.test(feat.name))
  const haftStriker = !!haftStrikerSource(c, entries)
  const oversizedThrow = canOversizedThrow(c, entries)
  const gauntlet = armorGauntlet(c, entries)
  const unholyHorns = hasUnholyPlateHorns(c, entries)
  const favored = deityWeapon(c, entries)
  const features = activeAnimalFeatures(c, entries)
  const animalAttacks = [ANIMAL_FEATURE_CLAWS, ANIMAL_FEATURE_JAWS]
  const selectedAttacks = animalAttacks.filter((attack) => features.some((feature) => attack.name === `${feature} (Animal Feature)`))
  const shift = activeUntamedShiftEffects(c, entries)
  const untamedAttacks = [UNTAMED_CLAWS, UNTAMED_JAWS].filter(attack => shift.includes(attack === UNTAMED_CLAWS ? 'Claws' : 'Jaws'))
  const sparkAttacks = activeFeatsNamed(c, 'Spark Fist').length ? [SPARK_FIST] : []
  const cairnAttacks = cairnForm(c, entries) && !sparkAttacks.length ? [CAIRN_FIST] : []
  const bestialAttacks = c.raging && barbarianInstinct(c, entries) === 'animal' && c.barbarianAnimal
    ? bestialWeapons.filter(attack => attack.id.startsWith(`bestial:${c.barbarianAnimal}:`)) : []
  const iruxiAttacks = activeFeatsNamed(c, 'Iruxi Armaments').flatMap(feat =>
    feat.choice === 'Claws' ? [IRUXI_CLAWS] : feat.choice === 'Fangs' ? [IRUXI_FANGS]
      : feat.choice === 'Tail' ? [IRUXI_TAIL] : [])
  const dhampirAttacks = c.systems.includes('pf2e') && activeFeatsNamed(c, 'Fangs').length && !iruxiAttacks.some(attack => attack.id === IRUXI_FANGS.id) ? [DHAMPIR_FANGS] : []
  const automatonAttacks = c.systems.includes('pf2e') ? activeFeatsNamed(c, 'Automaton Armament').flatMap(feat =>
    feat.choice === 'Claw' ? [AUTOMATON_CLAW] : feat.choice === 'Pincer' ? [AUTOMATON_PINCER] : []) : []
  const fadrimAttacks = c.systems.includes('pf2e') ? activeFeatsNamed(c, 'First World Armaments').flatMap(feat =>
    FIRST_WORLD_ARMAMENTS.filter(entry => entry.name === feat.choice && (entry.name !== 'Jaws' || !tusks))) : []
  const fleshwarpAttacks = c.systems.includes('pf2e') ? activeFeatsNamed(c, 'Living Weapon')
    .filter(feat => feat.type === 'Ancestry Feat')
    .flatMap(feat => FLESHWARP_LIVING_WEAPONS.filter(entry => entry.name === feat.choice
      && (entry.name !== 'Spider Leg' || getSettings().spiderLegLivingWeapon))) : []
  const lamashtuAttacks = c.systems.includes('pf2e') && hasDivineIntercession(c, 'Lamashtu', 'minor-boon')
    ? LAMASHTU_MUTATIONS.filter(entry => entry.id === c.lamashtuMutation) : []
  const venomSpur = c.systems.includes('sf2e') && (c.augmentations ?? []).some(item => /^Venom Spur(?:\s*\([^)]*\))?$/i.test(item.name.trim()))
  const skyfireWings = c.systems.includes('sf2e') && isSpellActive(c, entries, 'Skyfire Wings') ? [SKYFIRE_WING] : []
  const fireTalons = c.systems.includes('pf2e') && c.activeStance === 'Rain of Embers Stance' && activeFeatsNamed(c, 'Rain of Embers Stance').length ? [FIRE_TALON] : []
  const stanceSpellAttacks = c.systems.includes('pf2e') ? [
    ...(isSpellActive(c, entries, 'Clinging Shadows Stance') ? [SHADOW_GRASP] : []),
    ...(isSpellActive(c, entries, 'Wild Winds Stance') ? [WIND_CRASH] : []),
    ...(isSpellActive(c, entries, 'Devouring Dark Form') ? [DEVOURING_TENTACLE] : []),
    ...(isSpellActive(c, entries, 'Crown of Prophets') ? [CROWN_FANGS] : []),
    ...(c.activeStance === "Forest's Heart" && activeFeatsNamed(c, "Forest's Heart").length
      && attunedApparitions(c).some(apparition => apparition.skills.some(skill => /^(?:Forest|Herbalism) Lore$/i.test(skill))) ? [FOREST_VINES] : []),
    ...(c.activeStance === 'Vitality-Manipulating Stance' && activeFeatsNamed(c, 'Vitality-Manipulating Stance').length ? [VITALITY_BLAST] : []),
  ] : []
  const energyBlasts = c.systems.includes('pf2e') && c.coreCannonActive && activeFeatsNamed(c, 'Core Cannon').length ? [ENERGY_BLAST] : []
  const nephilimSelected = c.systems.includes('pf2e') ? activeFeatsNamed(c, 'Bestial Manifestation').flatMap(feat =>
    nephilimAttacks.filter(entry => entry.name === (feat.choice === 'Jaws' ? 'Teeth' : feat.choice))) : []
  const corpsefolkSelected = c.systems.includes('sf2e') ? activeFeatsNamed(c, 'Biting Corpsefolk').flatMap(feat =>
    corpsefolkAttacks.filter(entry => entry.name === corpsefolkAttackName(feat.choice))) : []
  const nativeJaws = c.systems.includes('sf2e') && c.ancestry === 'Ysoki'
    ? [ysokiJaws[c.heritage === 'Fierce Ysoki' ? 1 : 0]] : []
  const shirrenAttacks = hasShirrenJaws(c, entries) ? [shirrenJaws] : []
  const goblinAttacks = hasGoblinJaws(c, entries) ? [goblinJaws] : []
  const mutantAttacks = mutantestMutation(c, 'Bioelectricity') ? [mutantBioshock] : []
  const ijtikriAttacks = hasIjtikriBodySlam(c, entries) ? [ijtikriBodySlam] : []
  const lashingAttacks = c.systems.includes('sf2e') && activeStance(c, entries)?.name === 'All-Grabber Stance' ? [lashingLimb] : []
  const naniteAttacks = hasNaniteAttack(c) ? [naniteAttack] : []
  const tenguBite = c.systems.includes('pf2e') && c.ancestry === 'Tengu'
    ? [activeFeatsNamed(c, 'Dogfang Bite').length ? TENGU_DOGFANG_BITE : TENGU_BITE] : []
  const brutalAttacks = activeFeatsNamed(c, 'Brutal Anatomy').flatMap(feat =>
    veskAttacks.filter(entry => entry.id === `sf2e:vesk:${String(feat.choice).toLowerCase()}`))
  const predatoryAttacks = c.systems.includes('sf2e') ? activeFeatsNamed(c, 'Predatory').flatMap(feat =>
    pahtraAttacks.filter(entry => entry.id === `sf2e:pahtra:${String(feat.choice).toLowerCase().replace(/^claws$/, 'claw')}`)) : []
  const witchSelected = activeWitchAttacks(c)
  const venomousJaws = c.systems.includes('sf2e') && c.ancestry === 'Vesk' && c.heritage === 'Fork-Tongued Vesk'
    ? [venomousVeskJaws] : []
  const cards = activeFeatsNamed(c, "Fane's Fourberie").length && c.activeStance === "Fane's Fourberie"
    ? PLAYING_CARD_WEAPONS.filter(card => !!byName(entries, 'weapon', card.base)) : []
  const fangsIds = new Set([DHAMPIR_FANGS.id, 'aon:pf2e:feat-5716:attack:fangs', ...featAttacks.filter(entry =>
    entry.name === 'Fangs' && entry.data.granted_by_feat === 'Fangs').map(entry => entry.id)])
  let seenFangs = false
  const available = weapons.filter((weapon) =>
    !legacyTusksJaws.has(weapon.id) && !importedNephilimAttacks.has(weapon.id) && !importedFadrim.has(weapon.id)
    && (!fangsIds.has(weapon.id) || c.systems.includes('pf2e') && activeFeatsNamed(c, 'Fangs').length > 0)
    && (!weapon.id.startsWith('supplemental:first-world-') || fadrimAttacks.some(entry => entry.id === weapon.id))
    && !weapon.id.startsWith('feat-2518:attack:')
    && (!nephilimAttacks.some(entry => entry.id === weapon.id) || nephilimSelected.some(entry => entry.id === weapon.id))
    && (!corpsefolkAttacks.some(entry => entry.id === weapon.id) || corpsefolkSelected.some(entry => entry.id === weapon.id))
    && (!fleshwarpAttackIds.has(weapon.id) || fleshwarpAttacks.some(entry => entry.id === weapon.id))
    && (!LAMASHTU_MUTATIONS.some(entry => entry.id === weapon.id) || lamashtuAttacks.some(entry => entry.id === weapon.id))
    && (weapon.name !== IRON_FIST.name || ironFists) && (weapon.name !== ORC_TUSKS.name || tusks)
    && (weapon.name !== CAIRN_FIST.name || cairnAttacks.length > 0)
    && (weapon.name !== SPARK_FIST.name || sparkAttacks.length > 0)
    && (weapon.id !== ENERGY_BLAST.id || energyBlasts.length > 0)
    && (weapon.id !== SKYFIRE_WING.id || skyfireWings.length > 0)
    && (weapon.id !== VENOM_SPUR.id || venomSpur)
    && (weapon.id !== FIRE_TALON.id || fireTalons.length > 0)
    && (![SHADOW_GRASP.id, WIND_CRASH.id, VITALITY_BLAST.id, DEVOURING_TENTACLE.id, CROWN_FANGS.id, FOREST_VINES.id].includes(weapon.id) || stanceSpellAttacks.some(entry => entry.id === weapon.id))
    && (!bestialWeapon(weapon.id) || bestialAttacks.some(attack => attack.id === weapon.id))
    && (!ysokiJaws.some(entry => entry.id === weapon.id) || nativeJaws.some(entry => entry.id === weapon.id))
    && (weapon.id !== shirrenJaws.id || shirrenAttacks.length > 0)
    && (weapon.id !== goblinJaws.id || goblinAttacks.length > 0)
    && (weapon.id !== mutantBioshock.id || mutantAttacks.length > 0)
    && (weapon.id !== ijtikriBodySlam.id || ijtikriAttacks.length > 0)
    && (weapon.id !== lashingLimb.id || lashingAttacks.length > 0)
    && (weapon.id !== naniteAttack.id || naniteAttacks.length > 0)
    && (!veskAttacks.some(entry => entry.id === weapon.id) || brutalAttacks.some(entry => entry.id === weapon.id))
    && (!pahtraAttacks.some(entry => entry.id === weapon.id) || predatoryAttacks.some(entry => entry.id === weapon.id))
    && (!witchAttackIds.has(weapon.id) || witchSelected.some(entry => entry.id === weapon.id))
    && (weapon.id !== venomousVeskJaws.id || venomousJaws.length > 0)
    && (![TENGU_BITE.id, TENGU_DOGFANG_BITE.id].includes(weapon.id) || tenguBite.some(entry => entry.id === weapon.id))
    && (weapon.name !== HAFT_STRIKER_WEAPON.name || haftStriker)
    && (weapon.id !== OVERSIZED_THROW.id || oversizedThrow)
    && (weapon.id !== GAUNTLET.id || !!gauntlet)
    && (weapon.id !== UNHOLY_PLATE_HORNS.id || unholyHorns)
    && (!PLAYING_CARD_WEAPONS.some(card => card.id === weapon.id) || cards.some(card => card.id === weapon.id))
    && (bestialWeapon(weapon.id) || ![...animalAttacks, UNTAMED_CLAWS, UNTAMED_JAWS].some((entry) => entry.name === weapon.name)
      || [...selectedAttacks, ...untamedAttacks].some((entry) => entry.name === weapon.name)))
    .map((weapon) => bestialWeapon(weapon.id) ? { ...weapon, name: bestialWeapon(weapon.id)!.name }
      : weapon.id === 'sf2e:pahtra:claw' && weapon.name !== 'Claws' ? { ...weapon, name: 'Claws' }
      : weapon.id === goblinJaws.id && weapon.name !== goblinJaws.name ? { ...weapon, name: goblinJaws.name }
      : ['witch:jaws', 'witch:jaws:wild'].includes(weapon.id) ? { ...weapon, name: 'Teeth' }
      : weapon.id === GAUNTLET.id && gauntlet && weapon.name !== gauntlet.name ? { ...weapon, name: gauntlet.name } : weapon)
    .filter(weapon => {
      if (!c.systems.includes('pf2e') || !activeFeatsNamed(c, 'Fangs').length || !fangsIds.has(weapon.id)) return true
      if (seenFangs) return false
      seenFangs = true
      return true
    })
  for (const entry of [...(ironFists ? [IRON_FIST] : []), ...(tusks ? [ORC_TUSKS] : []), ...iruxiAttacks, ...dhampirAttacks, ...automatonAttacks, ...fadrimAttacks, ...fleshwarpAttacks, ...lamashtuAttacks, ...(venomSpur ? [VENOM_SPUR] : []), ...energyBlasts, ...skyfireWings, ...fireTalons, ...stanceSpellAttacks, ...nephilimSelected, ...corpsefolkSelected, ...tenguBite, ...nativeJaws, ...shirrenAttacks, ...goblinAttacks, ...mutantAttacks, ...ijtikriAttacks, ...lashingAttacks, ...naniteAttacks, ...brutalAttacks, ...predatoryAttacks, ...witchSelected, ...venomousJaws,
    ...(haftStriker ? [HAFT_STRIKER_WEAPON] : []), ...(oversizedThrow ? [OVERSIZED_THROW] : []),
    ...untamedAttacks, ...cairnAttacks, ...sparkAttacks, ...bestialAttacks, ...(unholyHorns ? [UNHOLY_PLATE_HORNS] : []),
    ...(gauntlet ? [{ id: GAUNTLET.id, name: gauntlet.name }] : [])]) {
    if (!available.some((weapon) => entry.id === DHAMPIR_FANGS.id ? fangsIds.has(weapon.id)
      : entry.id === goblinJaws.id || entry.id === shirrenJaws.id || iruxiAttackIds.has(entry.id) || fleshwarpAttackIds.has(entry.id) || witchAttackIds.has(entry.id) || pahtraAttacks.some(attack => attack.id === entry.id)
      || nephilimAttacks.some(attack => attack.id === entry.id) || corpsefolkAttacks.some(attack => attack.id === entry.id) || bestialWeapon(entry.id) ? weapon.id === entry.id : weapon.name === entry.name)) {
      available.push({ id: entry.id, name: entry.name, potency: 0, striking: 0, runes: [] })
    }
  }
  const canines = c.systems.includes('pf2e') ? (['Bleeding Canines', 'Sharpened Canines'] as const).find(graft =>
    c.equipment.some(item => item.name === graft && item.qty - (item.cheekQty ?? 0) > 0)
    && entries.some(entry => entry.kind === 'item' && entry.name === graft && !entry.deleted && entry.systems.includes('pf2e'))) : undefined
  const naturalIndex = canines ? available.findIndex(weapon => /^(?:Tusks|Teeth|Fangs)$/i.test(weapon.name)
    && !weapon.id.startsWith('pf2e:graft:')) : -1
  if (canines && naturalIndex >= 0) {
    const natural = available[naturalIndex]
    const upgrade = graftAttacks.find(entry => entry.data.graftUpgrade === canines && entry.data.replaces === natural.name)
    if (upgrade) {
      const saved = c.weapons?.find(weapon => weapon.id === upgrade.id)
      available[naturalIndex] = saved ?? { ...natural, id: upgrade.id, name: upgrade.name }
      const jawsIndex = available.findIndex(weapon => weapon.id === graftAttacks.find(entry => entry.data.graft === canines)?.id)
      if (jawsIndex >= 0) available.splice(jawsIndex, 1)
    }
  }
  const tusksDie = damageDie(String(ORC_TUSKS.data.damage))
  if (tusksDie && bestialAttacks.some(entry => isBestialBite(entry)
    && (damageDie(String(entry.data.damage))?.size ?? 0) >= tusksDie.size)) {
    const index = available.findIndex(weapon => weapon.name === ORC_TUSKS.name)
    if (index >= 0) available.splice(index, 1)
  }
  for (const card of cards) if (!available.some(weapon => weapon.id === card.id)) {
    available.push({ id: card.id, name: card.name, potency: 0, striking: 0, runes: [] })
  }
  if (favored && weaponCategory(favored.entry) === 'Unarmed' && !available.some((weapon) => weapon.id === favored.id)) {
    available.push({ id: favored.id, name: favored.entry.name, potency: 0, striking: 0, runes: [] })
  }
  for (const entry of selectedAttacks) {
    const feature = entry === ANIMAL_FEATURE_CLAWS ? 'Claws' : 'Jaws'
    const existing = available.some(weapon => weapon.id !== entry.id && animalFeatureWeapon(entries, weapon) === feature)
      || feature === 'Jaws' && available.some(weapon => weapon.id === 'bestial:Bird:Beak')
    if (existing) {
      const index = available.findIndex(weapon => weapon.id === entry.id)
      if (index >= 0) available.splice(index, 1)
    } else if (!available.some(weapon => weapon.id === entry.id)) {
      available.push({ id: entry.id, name: entry.name, potency: 0, striking: 0, runes: [] })
    }
  }
  if (available.some(weapon => /\bclaws?\b/i.test(weapon.name)
    && weaponCategory(weaponEntry(entries, weapon.name, weapon.id)) === 'Unarmed')) {
    const index = available.findIndex(weapon => LAMASHTU_MUTATIONS.some(mutation => mutation.id === weapon.id))
    if (index >= 0) available.splice(index, 1)
  }
  for (const source of [...available]) {
    if (source.attachedWeapon && (hasBuiltInReinforcedStock(source) || canAttachWeapon(entries, source))) {
      available.push({ id: `attached:${source.id}`, name: source.attachedWeapon, attachedTo: source.id,
        potency: 0, striking: 0, runes: [] })
    }
  }
  for (const shield of ownedShields(c)) {
    if (shield.id === 'granted-shield:chitinous' || !shieldAllowsAttachments(shield)) continue
    const attachedWeapon = shieldAttachedWeapon(shield)
    if (shield) available.push({ ...(attachedWeapon ?? {
      id: `shield-bash:${shield.id}`, name: SHIELD_BASH.name, potency: 0, striking: 0, runes: [],
    }), attachedTo: shield.id })
  }
  if (available.some(weapon => /crimson claw/i.test(weapon.name))) {
    return available.filter(weapon => weapon.name !== FIST.name)
  }
  if (available.some((weapon) => /\bgauntlets?\b/i.test(weapon.name))) {
    return available.filter((weapon) => weapon.id === favored?.id || weapon.name !== FIST.name && weapon.name !== IRON_FIST.name)
  }
  if (available.some((weapon) => /\bbattlegloves?$/i.test(weapon.name))) {
    return available.filter((weapon) => weapon.name !== FIST.name)
  }
  const hasOtherUnarmed = available.some((weapon) => weapon.name !== FIST.name && weapon.name !== SPARK_FIST.name
    && weapon.id !== 'pf2e:graft:venom-glands'
    && weaponCategory(weaponEntry(entries, weapon.name, weapon.id)) === 'Unarmed')
  if (hasOtherUnarmed) return available.filter((weapon) => weapon.id === favored?.id || weapon.name !== FIST.name)
  if (!available.some((weapon) => weapon.name === FIST.name)) {
    available.push({ id: FIST.id, name: FIST.name, potency: 0, striking: 0, runes: [] })
  }
  return available
}

function selectedShieldCantrip(c: Character, entries: ContentEntry[]) {
  const slots = classSpellSlots(c)
  if (!slots || !(slots[0] > 0)) return false
  const saved = c.className === 'Witchwarper' ? c.spellcasting?.repertoire : c.spellcasting?.prepared
  if (!saved) return false
  const shield = spellsByName(entries, 'Shield').filter(entry => entry.systems.some(system => c.systems.includes(system))
    && entry.traits.some(trait => trait.toLowerCase() === 'cantrip'))
  if (!shield.length || !Object.values(saved).some(value => value === 'Shield' || shield.some(entry => entry.id === value))) return false
  const extraCantrip = familiarSpellBenefits(c, entries, slots).cantrip
  if (c.className === 'Witchwarper') {
    const options = witchwarperSpellOptions(c, shield, 0)
    return witchwarperRepertoireSlots(c, extraCantrip).some(slot => slot.rank === 0
      && options.some(entry => entry.id === slot.value || entry.name === slot.value))
  }
  if (isBloodragerCaster(c)) {
    const tradition = activeFeatsNamed(c, 'Bloodrager Dedication')[0]?.choice?.toLowerCase()
    return shield.some(entry => spellAccessGranted(c, entry)
      && String(entry.data.tradition ?? '').toLowerCase().split(/,\s*/).includes(tradition ?? '')
      && ['0:0', '0:1'].some((key, index) => {
        if (saved[key] !== entry.id && saved[key] !== entry.name) return false
        const other = saved[`0:${1 - index}`]
        if (!other) return true
        const otherEntry = entries.find(candidate => candidate.kind === 'spell' && !candidate.deleted
          && candidate.systems.some(system => c.systems.includes(system)) && (candidate.id === other || candidate.name === other))
        return !!otherEntry && otherEntry.name !== entry.name && spellResolution(otherEntry).attack
      }))
  }
  if (c.className !== 'Druid') return false
  const options = druidSpellList(c, shield).filter(entry => spellAccessGranted(c, entry))
  return Object.entries(saved).some(([key, value]) => {
    const match = /^0:(\d+)$/.exec(key)
    const validSlot = match ? Number(match[1]) < slots[0] : key === 'familiar-cantrip-connection' && extraCantrip
    return validSlot && options.some(entry => entry.id === value || entry.name === value)
  })
}

function selectedTailwind(c: Character, entries: ContentEntry[]) {
  if (!isWitchwarper(c) && c.className !== 'Druid') return false
  const tailwind = spellsByName(entries, 'Tailwind').filter(entry => entry.systems.some(system => c.systems.includes(system)))
  if (!tailwind.length) return false
  if (isWitchwarper(c)) return witchwarperRepertoireSlots(c).some(slot => slot.rank > 0
    && witchwarperSpellOptions(c, tailwind, slot.rank).some(entry => entry.id === slot.value || entry.name === slot.value || entry.name === slot.granted))
  if (c.className !== 'Druid') return false
  const slots = classSpellSlots(c)
  const options = druidSpellList(c, tailwind).filter(entry => spellAccessGranted(c, entry))
  return Object.entries(c.spellcasting?.prepared ?? {}).some(([key, value]) => {
    const match = /^(\d+):(\d+)$/.exec(key)
    if (!match) return false
    const rank = Number(match[1])
    return rank > 0 && Number(match[2]) < (slots?.[rank] ?? 0)
      && options.some(entry => entry.level <= rank && (entry.id === value || entry.name === value))
  })
}

const spellIndexCache = new WeakMap<ContentEntry[], { byId: Map<string, ContentEntry[]>; byName: Map<string, ContentEntry[]> }>()
function spellIndex(entries: ContentEntry[]) {
  let index = spellIndexCache.get(entries)
  if (!index) {
    index = { byId: new Map(), byName: new Map() }
    for (const entry of entries) {
      if (entry.kind !== 'spell' || entry.deleted) continue
      for (const [map, key] of [[index.byId, entry.id], [index.byName, entry.name]] as const) {
        const matches = map.get(key)
        if (matches) matches.push(entry)
        else map.set(key, [entry])
      }
    }
    spellIndexCache.set(entries, index)
  }
  return index
}
const spellsById = (entries: ContentEntry[], id: string) => spellIndex(entries).byId.get(id) ?? []
const spellsByName = (entries: ContentEntry[], name: string) => spellIndex(entries).byName.get(name) ?? []

export function knowsSpell(c: Character, entries: ContentEntry[], name: string) {
  if (c.spells?.some(spell => spell.name === name)) return true
  const warrior = c.className === 'Champion' ? activeFeatsNamed(c, 'Divine Warrior')[0]
    : c.className === 'Ranger' ? activeFeatsNamed(c, 'Primal Warrior')[0] : undefined
  const fixedWarriorSpell = warrior && classExtraSlots(c, entries).some(slot => slot.rank === 0 && slot.spell === name)
  const classSlotSpell = selectedClassSpellSlots(c, entries).some(({ value }) =>
    value === name || spellsById(entries, value).some(entry => entry.name === name
      && entry.systems.some(system => c.systems.includes(system))))
  return !!(classSlotSpell
    || fixedWarriorSpell
    || name === 'Shield' && selectedShieldCantrip(c, entries)
    || name === 'Tailwind' && selectedTailwind(c, entries)
    || necromancerGrantedDirgeSpells(c).includes(name)
    || witchLessonFamiliarSpells(c, entries).granted.some(spell => spell.name === name)
    || c.feats.some(feat => featTakenLevel(feat) <= c.level && hasWardenChoice(feat) && feat.choice === name)
    || grantedFeatSpells(c, entries).some(grant => grant.entry.name === name)
    || minorMagicSpells(c, entries).some(spell => spell.name === name)
    || focusSpells(c, entries).spells.some((spell) => spell.name === name)
    || spellReservoirInnateSpells(c, entries).some(spell => spell.name === name))
}

export function knownSpellNames(c: Character, entries: ContentEntry[]) {
  const selected = selectedClassSpellSlots(c, entries).map(({ value }) =>
    spellsById(entries, value).find(entry => entry.systems.some(system => c.systems.includes(system)))?.name ?? value)
  const warrior = c.className === 'Champion' ? activeFeatsNamed(c, 'Divine Warrior')[0]
    : c.className === 'Ranger' ? activeFeatsNamed(c, 'Primal Warrior')[0] : undefined
  const names = [
    ...(c.spells ?? []).map(spell => spell.name), ...selected,
    ...(warrior ? classExtraSlots(c, entries).flatMap(slot => slot.spell ? [slot.spell] : []) : []),
    ...(selectedShieldCantrip(c, entries) ? ['Shield'] : []),
    ...(selectedTailwind(c, entries) ? ['Tailwind'] : []),
    ...necromancerGrantedDirgeSpells(c),
    ...witchLessonFamiliarSpells(c, entries).granted.map(spell => spell.name),
    ...grantedWardenSpells(c, entries).map(spell => spell.name),
    ...grantedFeatSpells(c, entries).map(grant => grant.entry.name),
    ...minorMagicSpells(c, entries).map(spell => spell.name),
    ...focusSpells(c, entries).spells.map(spell => spell.name),
    ...itemSpellNames(c, entries),
    ...spellReservoirInnateSpells(c, entries).map(spell => spell.name),
  ]
  return new Set(names.flatMap(name => relatedSpellNames(spellName(entries, name))))
}

export function selectedGrantedSpellNames(c: Character, entries: ContentEntry[]) {
  const warrior = c.className === 'Champion' ? activeFeatsNamed(c, 'Divine Warrior')[0]
    : c.className === 'Ranger' ? activeFeatsNamed(c, 'Primal Warrior')[0] : undefined
  const names = [
    ...(warrior ? classExtraSlots(c, entries).flatMap(slot => slot.spell ? [slot.spell] : []) : []),
    ...necromancerGrantedDirgeSpells(c),
    ...grantedWardenSpells(c, entries).map(spell => spell.name),
    ...grantedFeatSpells(c, entries).map(grant => grant.entry.name),
    ...minorMagicSpells(c, entries).map(spell => spell.name),
    ...focusSpells(c, entries).spells.map(spell => spell.name),
    ...itemSpellNames(c, entries),
    ...spellReservoirInnateSpells(c, entries).map(spell => spell.name),
  ]
  return new Set(names.flatMap(name => relatedSpellNames(spellName(entries, name))))
}

function itemSpellNames(c: Character, entries: ContentEntry[]) {
  return memoForCharacter(c, entries, 'item-spell-names', '', () => itemSpells(c, entries).map(spell => spell.name))
}

function selectedClassSpellSlots(c: Character, entries: ContentEntry[]) {
  const automatic = classSpellSlots(c)
  const slots = classRepertoireRows(c) ?? automatic
    ?? (classSpellcasting(c, entries)?.traditions.length ? c.spellcasting?.slots : undefined)
  const adapted = c.systems.includes('pf2e') && activeFeatsNamed(c, 'Adapted Cantrip').length > 0
    && (slots?.[0] ?? c.spellcasting?.slots[0] ?? 0) > 0
  if (!slots || c.className === 'Champion' && activeFeatsNamed(c, 'Divine Warrior').length
    || c.className === 'Ranger' && activeFeatsNamed(c, 'Primal Warrior').length)
    return adapted && c.spellcasting?.prepared?.['adapted-cantrip']
    ? [{ rank: 0, value: c.spellcasting.prepared['adapted-cantrip'] }] : []
  const benefits = familiarSpellBenefits(c, entries, automatic ?? slots)
  const extras = classExtraSlots(c, entries)
  const values = isWitchwarper(c) ? c.spellcasting?.repertoire : c.spellcasting?.prepared
  return Object.entries(values ?? {}).flatMap(([key, value]) => {
    if (key === 'adapted-cantrip' && adapted)
      return [{ rank: 0, value }]
    if (key === 'adaptive-adept') {
      const rank = adaptiveAdeptSlotRank(c)
      const spell = [...spellsById(entries, value), ...spellsByName(entries, value)]
        .find(entry => entry.systems.some(system => c.systems.includes(system)))
      return rank === undefined ? [] : [{ rank: spell?.traits.some(trait => trait.toLowerCase() === 'cantrip') ? 0 : rank, value }]
    }
    if (key === 'familiar-cantrip-connection' && benefits.cantrip) return [{ rank: 0, value }]
    if (key === `familiar-spell-battery:${benefits.batteryRank}` && benefits.batteryRank !== undefined)
      return [{ rank: benefits.batteryRank, value }]
    const extra = extras.find(slot => slot.key === key)
    if (extra) return [{ rank: extra.rank, value }]
    const match = /^(\d+):(\d+)$/.exec(key)
    if (!match) return []
    const rank = Number(match[1])
    const index = Number(match[2])
    return index < (slots[rank] ?? 0) ? [{ rank, value }] : []
  })
}

export function adaptiveAdeptSlotRank(c: Character) {
  if (!c.systems.includes('pf2e') || !getSettings().adaptiveAdeptBonusSlot
    || !activeFeatsNamed(c, 'Adapted Cantrip').length || !activeFeatsNamed(c, 'Adaptive Adept').length) return undefined
  const slots = classSpellSlots(c) ?? c.spellcasting?.slots
  const rank = Math.max(0, ...Object.entries(slots ?? {}).filter(([value, count]) => Number(value) > 0 && count > 0)
    .map(([value]) => Number(value)))
  return rank >= 3 ? rank : undefined
}

export function dailySpellAvailableRank(c: Character, entries: ContentEntry[], name: string) {
  if (!c.systems.includes('pf2e')
    || !['Environmental Endurance', 'Mystic Armor', 'False Vitality', 'Tailwind'].includes(name)) return undefined
  return memoForCharacter(c, entries, 'daily-spell-rank', name, () => {
    const entry = spellsByName(entries, name).find(spell => spell.systems.includes('pf2e'))
    const duration = entry?.data.duration_text
    if (name === 'False Vitality') {
      if (typeof duration === 'string' && !/^8 hours?$/i.test(duration.trim())) return undefined
      if (typeof duration !== 'string' && typeof entry?.data.duration === 'number' && entry.data.duration !== 28800) return undefined
    } else if (name !== 'Tailwind' && typeof duration === 'string' && !/^until (?:your|the target's|the next) (?:next )?daily preparations/i.test(duration)) return undefined
    const ranks = [
      ...(c.spells ?? []).filter(spell => spell.name === name && (name !== 'Tailwind' || !spell.bookSlot))
        .map(spell => name === 'Tailwind' ? spell.rank : Math.max(spell.rank, Math.ceil(c.level / 2))),
      ...selectedClassSpellSlots(c, entries).filter(slot => slot.value === name || spellsById(entries, slot.value).some(spell => spell.name === name)).map(slot => slot.rank),
      ...grantedFeatSpells(c, entries).filter(grant => grant.entry.name === name).map(grant => grant.rank),
      ...itemSpells(c, entries).filter(spell => spell.name === name
        && (name === 'Mystic Armor' || name === 'False Vitality' || name === 'Tailwind' || /^Frost Furs(?: Hide Armor)?$/.test(spell.source.name))).map(spell => spell.rank),
      ...(name === 'Tailwind' && spellReservoirInnateSpells(c, entries).some(spell => spell.name === name)
        ? spellReservoirWeapons(c, entries).filter(weapon => c.spellReservoirs?.[weapon.id]?.spell === name)
          .map(weapon => spellReservoirRank(c, weapon)) : []),
    ].filter(rank => rank >= (name === 'Tailwind' ? 2 : entry?.level ?? (name === 'Environmental Endurance' ? 2 : 1)))
    return ranks.length ? Math.max(...ranks) : undefined
  })
}

export const dailySpellRank = (c: Character, entries: ContentEntry[], name: string) =>
  getSettings().dailySpellStatuses ? dailySpellAvailableRank(c, entries, name) : undefined

const explorationSpell = (name: string) => name === 'Speak with Plants' || name === 'Vanishing Tracks'
export const explorationSpellAvailable = (c: Character, entries: ContentEntry[], name: string) =>
  explorationSpell(name)
    && memoForCharacter(c, entries, 'exploration-spell', name, () => knownSpellNames(c, entries).has(name.toLowerCase()))
export const explorationSpellLocked = (c: Character, entries: ContentEntry[], name: string) =>
  getSettings().explorationSpellStatuses && explorationSpellAvailable(c, entries, name)

export const isSpellActive = (c: Character, entries: ContentEntry[], name: string) =>
  dailySpellRank(c, entries, name) !== undefined || explorationSpellLocked(c, entries, name)
    || !!c.activeSpells?.includes(name)
    && (knowsSpell(c, entries, name) || dailySpellAvailableRank(c, entries, name) !== undefined || explorationSpellAvailable(c, entries, name))

export function persistentSpellLocked(c: Character, name: string, entries?: ContentEntry[]) {
  return !!entries && (dailySpellRank(c, entries, name) !== undefined || explorationSpellLocked(c, entries, name))
    || c.systems.includes('pf2e') && !!c.activeSpells?.includes(name)
    && PERSISTENT_SPELLS.some(spell => spell.name === name && name !== 'Enlarge Companion' && c.level >= spell.level)
    && activeFeatsNamed(c, `Persistent ${name}`).length > 0
    && (name !== 'Animal Feature' || (c.animalFeatures ?? [c.animalFeature ?? 'Claws'])
      .some(feature => !['Claws', 'Jaws', 'Wings'].includes(feature)))
}

const skyfireDice = (c: Character) => { const rank = Math.ceil(c.level / 2); return rank >= 9 ? 4 : rank >= 7 ? 3 : rank >= 5 ? 2 : 1 }

export function dinosaurForm(c: Character, entries: ContentEntry[]) {
  return c.dinosaurForm && isSpellActive(c, entries, 'Dinosaur Form')
    ? dinosaurBattleForm(c.dinosaurForm.form, c.dinosaurForm.rank, c.level) : undefined
}

export function activeBattleForm(c: Character, entries: ContentEntry[]) {
  const swarmArmor = c.armors?.some(armor => armor.namedArmorActive?.includes('Snake Swarm'))
    ? ownedArmors(c, entries).find(armor => additionalArmorActive(armor, 'Snake Swarm')
      && armorEntry(c, entries, armor.name, armor.id)?.data.named_armor_source === 'Ouroboros Buckles') : undefined
  if (swarmArmor) return {
    name: 'Snake Swarm', source: 'Ouroboros Buckles', rank: 0, speed: 20, swimSpeed: 20, climbSpeed: 20,
    note: 'Weakness 5 to area and splash damage.', senses: ['Scent (imprecise) 30 feet'], size: 'Large',
    ac: 16 + c.level, temporaryHp: 0, attack: 0, damageBonus: 0, athletics: 0, attacks: [] as ContentEntry[],
  }
  if (c.raging && c.animalRageForm && c.barbarianAnimal && activeFeatsNamed(c, 'Animal Rage').length) {
    const form = animalBattleForm(c.barbarianAnimal === 'Wolf' ? 'Canine' : c.barbarianAnimal, 3, c.level)
    if (form) return { ...form, source: 'Animal Rage' }
  }
  if (c.raging && c.dragonTransformation && activeFeatsNamed(c, 'Dragon Transformation').length) {
    const form = dragonTransformationForm(c.dragonTransformation, c.level)
    if (form) return form
  }
  for (const name of [...c.activeSpells ?? []].reverse()) {
    if (name === 'Invoke the Leviathan' && c.systems.includes('sf2e') && activeFeatsNamed(c, name).length) {
      return leviathanBattleForm(c.level)
    } else if (name === 'Naknight Form' && c.systems.includes('sf2e') && activeFeatsNamed(c, name).length && c.naknightElement) {
      return naknightBattleForm(c.naknightElement, c.level)
    } else if (name === ANCESTRAL_AVATAR && wornArmor(c, entries) && isAncestralEmbrace(wornArmor(c, entries)?.name)) {
      return ancestralAvatarForm(c.level)
    } else if (name === 'Untamed Form' && isSpellActive(c, entries, name) && c.untamedForm
      && untamedFormOptions(c).some(option => option.name === c.untamedForm?.form)) {
      const ranks = untamedFormRanks(c)
      const rank = c.untamedForm.rank && ranks.includes(c.untamedForm.rank) ? c.untamedForm.rank : ranks[0]
      if (c.untamedForm.form === 'Pest Form' || c.untamedForm.form === 'Pest Form (Non-flying Insect)') {
        const form = pestBattleForm(rank, c.level, c.untamedForm.form === 'Pest Form' && !!c.untamedForm.pestFlying)
        if (form) return { ...form, source: 'Untamed Form' }
      } else if (c.untamedForm.form === 'Dinosaur Form' && c.untamedForm.shape) {
        const form = dinosaurBattleForm(c.untamedForm.shape, rank, c.level)
        if (form) return { ...form, source: 'Untamed Form' }
      } else if (c.untamedForm.form === 'Animal Form' && c.untamedForm.shape) {
        const form = animalBattleForm(c.untamedForm.shape, rank, c.level)
        if (form) return { ...form, source: 'Untamed Form' }
      } else if (c.untamedForm.form === 'Insect Form' && c.untamedForm.shape) {
        const form = insectBattleForm(c.untamedForm.shape, rank, c.level)
        if (form) return { ...form, source: 'Untamed Form' }
      }
    } else if (name === 'Pest Form' && c.pestForm) {
      if (c.pestForm.source === 'Form of the Bat') {
        const bat = c.systems.includes('pf2e') && activeFeatsNamed(c, 'Form of the Bat').length ? pestBattleForm(4, c.level, true) : undefined
        if (bat) return { ...bat, name: 'Bat', source: 'Form of the Bat' }
        continue
      }
      const ancestral = c.pestForm.source === 'Ancestral Pest'
      if (ancestral && (!c.systems.includes('sf2e') || !activeFeatsNamed(c, 'Ancestral Pest').length)) continue
      const swimming = ancestral && (["G'folian", 'Brenneri'].includes(c.ancestry ?? '')
        || c.ancestry === 'Entu Colony' && !!c.pestForm.swimming)
      const form = pestBattleForm(ancestral ? 1 : c.pestForm.rank, c.level, !ancestral && !!c.pestForm.flying,
        ancestral ? heritageLandSpeed(c, entries) : 0, swimming)
      if (form) return { ...form, name: ancestral && c.ancestry === 'Lashunta' ? 'Squox' : form.name, source: c.pestForm.source }
    } else if (name === 'Dinosaur Form') {
      const form = dinosaurForm(c, entries)
      if (form) return form
    } else if (name === 'Insect Form' && c.systems.includes('sf2e') && c.ancestry === 'Shirren' && c.creatureShape) {
      const grant = grantedFeatSpells(c, entries).find(item => item.source === 'Creature Shape' && item.entry.name === name)
      const form = grant && insectBattleForm('Ant', grant.rank, c.level)
      if (form) return { ...form, source: 'Creature Shape' }
    } else if (name === 'Animal Form') {
      const creatureShape = grantedFeatSpells(c, entries).find(grant => grant.source === 'Creature Shape' && grant.entry.name === name)
      if (creatureShape && c.creatureShape && c.systems.includes('sf2e')
        && (c.ancestry === 'Vesk' || c.ancestry === 'Lashunta' && ['Shotalashu', 'Squox'].includes(c.creatureShape.form))) {
        const form = animalBattleForm(c.creatureShape.form, c.creatureShape.rank, c.level)
        if (form) return { ...form, source: 'Creature Shape' }
      }
      const grant = grantedFeatSpells(c, entries).find(grant => grant.source === 'Ancestral Form' && grant.entry.name === name)
      if (grant) return crocodileBattleForm(grant.rank, c.level)
      const wolf = grantedFeatSpells(c, entries).find(grant => grant.source === 'Night Magic' && grant.entry.name === name)
      const wolfForm = wolf && animalBattleForm('Canine', wolf.rank, c.level)
      if (wolfForm) return { ...wolfForm, source: 'Night Magic' }
    }
  }
}

function withoutSnakeSwarm(c: Character) {
  return c.armors?.map(armor => ({ ...armor, namedArmorActive: armor.namedArmorActive?.filter(name => name !== 'Snake Swarm') }))
}

export const withoutBattleForm = (c: Character): Character =>
  ({ ...c, animalRageForm: false, dragonTransformation: undefined, activeSpells: c.activeSpells?.filter(name => !BATTLE_FORM_SPELLS.has(name)),
    armors: withoutSnakeSwarm(c) })

export function animalRageFormChange(c: Character, active: boolean): Partial<Character> {
  return { animalRageForm: active, ...(active ? { dragonTransformation: undefined, giantStature: undefined,
    armors: withoutSnakeSwarm(c),
    activeSpells: (c.activeSpells ?? []).filter(spell => !BATTLE_FORM_SPELLS.has(spell)),
    activeFeatEffects: (c.activeFeatEffects ?? []).filter(effect => effect !== 'Verdant Metamorphosis') } : {}) }
}

export function dragonTransformationChange(c: Character, name: string | undefined): Partial<Character> {
  return { dragonTransformation: name,
    ...(name ? { animalRageForm: false, giantStature: undefined, activeSpells: (c.activeSpells ?? []).filter(spell => !BATTLE_FORM_SPELLS.has(spell)),
      armors: withoutSnakeSwarm(c),
      activeFeatEffects: (c.activeFeatEffects ?? []).filter(effect => effect !== 'Verdant Metamorphosis') } : {}) }
}

export function untamedFormRanks(c: Character) {
  const maximum = Math.ceil(c.level / 2)
  return [...new Set([maximum, ...(activeFeatsNamed(c, 'Form Control').length ? [Math.max(1, maximum - 2)] : [])])]
}

export function untamedFormOptions(c: Character) {
  const ranks = untamedFormRanks(c)
  const castRank = c.untamedForm?.rank && ranks.includes(c.untamedForm.rank) ? c.untamedForm.rank : ranks[0]
  const has = (name: string) => activeFeatsNamed(c, name).length > 0
  const choices: Array<{ name: string; rank: number; available: boolean; duration?: NonNullable<Character['untamedForm']>['originalDuration'] }> = [
    { name: 'Pest Form', rank: 1, available: true, duration: '10 minutes' },
    { name: 'Pest Form (Non-flying Insect)', rank: 1, available: has('Insect Shape'), duration: '24 hours' },
    { name: 'Animal Form', rank: 2, available: true },
    { name: 'Humanoid Form', rank: 2, available: has('Anthropomorphic Shape') },
    { name: 'Insect Form', rank: 3, available: has('Insect Shape') },
    { name: 'Dinosaur Form', rank: 4, available: has('Ferocious Shape') },
    { name: 'Aerial Form (Bat or Bird)', rank: 4, available: has('Soaring Shape') },
    { name: 'Aerial Form (Wasp)', rank: 4, available: has('Soaring Shape') && has('Insect Shape') },
    { name: 'Aerial Form (Pterosaur)', rank: 4, available: has('Soaring Shape') && has('Ferocious Shape') },
    { name: 'Elemental Form', rank: 5, available: has('Elemental Shape') },
    { name: 'Plant Form', rank: 5, available: has('Plant Shape') },
    { name: 'Dragon Form', rank: 6, available: has('Dragon Shape') },
    { name: 'Monstrosity Form (Cave Worm or Sea Serpent)', rank: 8, available: has('Monstrosity Shape') },
    { name: 'Monstrosity Form (Phoenix)', rank: 8, available: has('Monstrosity Shape') && has('Soaring Shape') },
  ]
  return choices.filter(choice => choice.available && choice.rank <= castRank)
    .map(choice => ({ name: choice.name, duration: castRank < ranks[0]
      ? has('Perfect Form Control') ? 'unlimited' : choice.duration === '24 hours' ? '24 hours' : '1 hour'
      : choice.duration ?? '1 minute' }))
}

export function canChangeUntamedForm(c: Character, entries: ContentEntry[]) {
  return !!activeFeatsNamed(c, 'As Mutable as Nature').length
    && isSpellActive(c, entries, 'Untamed Form') && c.untamedForm?.originalDuration === '1 minute'
}

export const SWARM_TARGET_ID = 'swarm'

export function hasSwarmkeeperSwarm(c: Character) {
  return activeFeatsNamed(c, 'Swarmkeeper Dedication').length > 0
}

export function magicHideTarget(c: Character) {
  return c.magicHideCompanionId === SWARM_TARGET_ID && hasSwarmkeeperSwarm(c) ? SWARM_TARGET_ID
    : companionSpellTarget(c, c.magicHideCompanionId)
}

export function companionSpellTarget(c: Character, savedId?: string) {
  return c.companions?.find((companion) => companion.id === savedId)?.id ?? c.companions?.[0]?.id
}

export function protectCompanionTargets(c: Character) {
  const { familiar, wasp } = familiarSelection(c)
  const combinedFamiliars = combineWaspAndAquaticFamiliar(c)
  const combinedAlchemical = combineFamiliarAndPet(c)
  return [
    ...(c.companions ?? []).map(companion => ({ key: `companion:${companion.id}`, name: companion.name || companion.type,
      companionId: companion.id, familiar: undefined })),
    ...(hasSwarmkeeperSwarm(c) ? [{ key: `companion:${SWARM_TARGET_ID}`, name: 'Swarm',
      companionId: SWARM_TARGET_ID, familiar: undefined }] : []),
    ...(familiar ? [{ key: 'familiar:primary', name: c.familiar?.name || 'Familiar',
      companionId: undefined, familiar: 'primary' as const }] : []),
    ...(wasp && !combinedFamiliars ? [{ key: 'familiar:wasp', name: c.waspFamiliar?.name || 'Wasp Familiar',
      companionId: undefined, familiar: 'wasp' as const }] : []),
    ...(aquaticPetFamiliar(c) && !combinedFamiliars && !combinedAlchemical ? [{ key: 'familiar:aquatic', name: c.pet?.name || 'Aquatic Pet',
      companionId: undefined, familiar: 'aquatic' as const }] : []),
    ...(combinedFamiliars ? [{ key: 'familiar:combined', name: c.waspFamiliar?.name || 'Wasp Familiar',
      companionId: undefined, familiar: 'aquatic' as const }] : []),
  ]
}

export function protectCompanionTarget(c: Character, targets = protectCompanionTargets(c)) {
  const savedFamiliar = combineWaspAndAquaticFamiliar(c) && c.protectCompanionFamiliar === 'wasp'
    ? 'aquatic' : combineFamiliarAndPet(c) && c.protectCompanionFamiliar === 'aquatic'
      ? 'primary' : c.protectCompanionFamiliar
  return targets.find(target => savedFamiliar
    ? target.familiar === savedFamiliar : target.companionId !== undefined && target.companionId === c.protectCompanionId)
    ?? targets[0]
}

export function protectCompanionApplies(c: Character, entries: ContentEntry[],
  target?: { companionId?: string; familiar?: 'primary' | 'wasp' | 'aquatic' }) {
  if (!isSpellActive(c, entries, 'Protect Companion')) return false
  if (getSettings().protectCompanionAll) return true
  if (target?.companionId !== undefined) return target.companionId === SWARM_TARGET_ID ? hasSwarmkeeperSwarm(c)
    : !!c.companions?.some(companion => companion.id === target.companionId)
  const selected = protectCompanionTarget(c)
  return !!target && (target.companionId !== undefined && target.companionId === selected?.companionId
    || target.familiar !== undefined && target.familiar === selected?.familiar)
}

export function spellActiveChange(c: Character, name: string, active: boolean, entries?: ContentEntry[]): Pick<Character, 'activeSpells'> & Partial<Pick<Character, 'activeFeatEffects' | 'giantStature' | 'dragonTransformation' | 'animalRageForm' | 'creatureShape' | 'armors'>> {
  if (!active && persistentSpellLocked(c, name, entries)) return { activeSpells: c.activeSpells }
  return { activeSpells: [...(c.activeSpells ?? []).filter(spell => spell !== name
    && !(active && BATTLE_FORM_SPELLS.has(name) && BATTLE_FORM_SPELLS.has(spell))), ...(active ? [name] : [])],
  ...(active && BATTLE_FORM_SPELLS.has(name) ? { giantStature: undefined, dragonTransformation: undefined, animalRageForm: false,
    creatureShape: undefined, armors: withoutSnakeSwarm(c) } : {}),
  ...(active && (BATTLE_FORM_SPELLS.has(name) || name === 'Untamed Form')
    && isFeatEffectActive(c, 'Verdant Metamorphosis') ? featEffectChange(c, 'Verdant Metamorphosis', false) : {}) }
}

export const boneShieldActive = (c: Character) => !!c.activeSpells?.includes('Bone Shield')

export function boneShieldChange(c: Character, active: boolean): Partial<Character> {
  const change = spellActiveChange(c, 'Bone Shield', active)
  return { activeSpells: active ? change.activeSpells?.filter(spell => spell !== 'Shield') : change.activeSpells,
    boneShieldRaised: false }
}

export function spellRemovalChange(c: Character, name: string): Partial<Character> {
  return name === 'Bone Shield' ? boneShieldChange(c, false)
    : { activeSpells: c.activeSpells?.filter(spell => spell !== name) }
}

export function canopyCrawlerTarget(c: Character) {
  return c.level >= 3 && !!c.companions?.length ? 'Both' : 'Self'
}

export function canopyCrawlerAffects(c: Character, entries: ContentEntry[], companionId?: string) {
  if (c.level < 3 || !isSpellActive(c, entries, 'Canopy Crawler')) return false
  if (companionId === undefined) return true
  const companion = c.companions?.find(candidate => candidate.id === companionId)
  if (!companion || companion.type === 'Construct Companion') return false
  const entry = byName(entries, 'companion', companion.type)
  return !entry?.traits.some(trait => ['construct', 'eidolon'].includes(trait.toLowerCase()))
}

export function enlargeCompanionSize(c: Character, naturalSize?: string) {
  return c.level >= 7 && (naturalSize === 'Large' || c.enlargeCompanionSize !== 'Large') ? 'Huge' : 'Large'
}

export function isMagicHideActive(c: Character, entries: ContentEntry[], companionId?: string) {
  return isSpellActive(c, entries, 'Magic Hide')
    && (companionId === undefined || companionId === SWARM_TARGET_ID ? hasSwarmkeeperSwarm(c) || companionId === undefined
      : !!c.companions?.some(companion => companion.id === companionId))
}

export function magicHideChange(c: Character, active: boolean, companionId = magicHideTarget(c)): Partial<Character> {
  return {
    magicHideCompanionId: companionId,
    ...spellActiveChange(c, 'Magic Hide', active),
  }
}

export function activeAnimalFeatures(c: Character, entries: ContentEntry[]) {
  if (!isSpellActive(c, entries, 'Animal Feature')) return []
  const selected = activeFeatsNamed(c, 'Persistent Animal Feature').length
    ? c.animalFeatures ?? [c.animalFeature ?? 'Claws']
    : [c.animalFeature ?? c.animalFeatures?.[0] ?? 'Claws']
  return ANIMAL_FEATURES.filter((feature) => selected.includes(feature.name) && feature.rank <= Math.ceil(c.level / 2)
    && (feature.name !== 'Wings' || !getSettings().championFormNoFlight))
    .map((feature) => feature.name)
}

const UNTAMED_SHIFT_CHOICES = [
  { name: 'Claws', feat: 'Untamed Form' }, { name: 'Jaws', feat: 'Insect Shape' },
  { name: 'Elemental', feat: 'Elemental Shape' }, { name: 'Plant', feat: 'Plant Shape' }, { name: 'Wings', feat: 'Soaring Shape' },
] as const
export function untamedShiftChoices() {
  return getSettings().championFormNoFlight
    ? UNTAMED_SHIFT_CHOICES.filter(choice => choice.name !== 'Wings')
    : UNTAMED_SHIFT_CHOICES
}

export function activeUntamedShiftEffects(c: Character, entries: ContentEntry[]) {
  if (!isSpellActive(c, entries, 'Untamed Shift')) return []
  const max = c.level >= 19 ? 3 : c.level >= 11 ? 2 : 1
  const available = untamedShiftChoices().filter(choice => activeFeatsNamed(c, choice.feat).length).map(choice => choice.name)
  return [...new Set(c.untamedShiftEffects ?? [])].filter(choice => available.includes(choice)).slice(0, max)
}

export const isAutomaticUnarmed = (name: string) => name !== 'Claw' && ([FIST.name, IRON_FIST.name, CAIRN_FIST.name, SPARK_FIST.name, ORC_TUSKS.name, ANIMAL_FEATURE_CLAWS.name, ANIMAL_FEATURE_JAWS.name, UNTAMED_CLAWS.name, UNTAMED_JAWS.name].includes(name)
  || bestialWeapons.some(entry => entry.name === name) || [...graftAttacks.filter(entry => !entry.data.augmentation && !entry.data.mutagen), ...ysokiJaws, shirrenJaws, goblinJaws, mutantBioshock, ijtikriBodySlam, naniteAttack, ...veskAttacks, ...pahtraAttacks.filter(entry => entry.id !== 'sf2e:pahtra:claw'), ...witchAttacks, ...nephilimAttacks, venomousVeskJaws].some(entry => entry.name === name))
export const isGeneratedClaw = (id?: string) => !!id && ([...corpsefolkAttacks, ...veskAttacks, ...nephilimAttacks]
  .some(entry => entry.id === id && entry.name === 'Claw') || bestialWeapon(id)?.name === 'Claw')
export function dervishDanceApplies(c: Character, entries: ContentEntry[], weapon: OwnedWeapon, entry?: ContentEntry) {
  const base = entry && namedWeaponBaseName(entry)
  const size = activeBattleForm(c, entries)?.size ?? giantStatureSize(c, entries) ?? characterSize(c, entries)
  return c.systems.includes('pf2e') && c.deity === 'Sarenrae'
    && (c.className === 'Cleric' || c.level >= 2 && rogueRackets(c, entries).includes('Avenger'))
    && (activeFeatsNamed(c, 'Dervish Dance').length > 0 || activeFeatsNamed(c, 'Dervish Dance (Avenger)').length > 0)
    && /^scimitar$/i.test(base ?? '')
    && (!weapon.size || weapon.size.toLowerCase() === String(size).toLowerCase())
    && weaponHands(entries, weapon, c) === 1 && weaponHeld(c, entries, weapon)
    && !equippedShield(c) && equippedHands(c, entries) < totalHandCapacity(c)
}
export const PLAYING_CARD_WEAPONS = [
  { id: 'playing-card:dagger', name: 'Dagger (Playing Card)', base: 'Dagger' },
  { id: 'playing-card:dart', name: 'Dart (Playing Card)', base: 'Dart' },
] as const
export function hasBuiltInReinforcedStock(weapon: Pick<OwnedWeapon, 'name'>) {
  return /^Shobhad Longrifle(?: \((?:Pathfinder|Starfinder)\))?$/i.test(weapon.name)
}

export function canAttachWeapon(entries: ContentEntry[], weapon: OwnedWeapon) {
  const entry = weaponEntry(entries, weapon.name)
  return !!entry && !entry.traits.some(trait => /^combination$/i.test(trait.trim()))
    && /^(firearm|crossbow)$/i.test(String(entry.data.weapon_group ?? ''))
}
export const SHIELD_ATTACHED_WEAPONS = ['Shield Boss', 'Shield Pistol', 'Shield Spikes'] as const
export function shieldAttachmentOptions(shield: Pick<OwnedShield, 'name'>) {
  if (!shieldAllowsAttachments(shield) || isKlarShield(shield.name) || isUnifiedLegionShield(shield.name)) return []
  return SHIELD_ATTACHED_WEAPONS
}
function shieldAttachedWeapon(shield: OwnedShield) {
  const weapon = shield.attachedWeapon
  if (isUnifiedLegionShield(shield.name)) return {
    id: `shield-unified-boss:${shield.id}`, name: 'Shield Boss', potency: 0, striking: 0, runes: [],
  }
  if (isKlarShield(shield.name)) return weapon?.name === KLAR_BLADE.name ? weapon
    : { id: `shield-klar:${shield.id}`, name: KLAR_BLADE.name, potency: 0, striking: 0, runes: [] }
  return isScaleOfIgroonShield(shield.name) && weapon && !shieldAttachmentOptions(shield).some(name => name === weapon.name)
    ? undefined : weapon
}
export function shieldAttachmentSource(c: Character, weapon: OwnedWeapon) {
  return ownedShields(c).find(shield => {
    if (!shieldAllowsAttachments(shield)) return false
    const attached = shieldAttachedWeapon(shield)
    return shield.id === weapon.attachedTo && (attached?.id === weapon.id
      || !attached && weapon.id === `shield-bash:${shield.id}` && weapon.name === SHIELD_BASH.name)
  })
}
export const isLockedWeapon = (c: Character, name: string, entries: ContentEntry[] = [], id?: string) => id === 'sf2e:pahtra:claw' || isGeneratedClaw(id) || graftAttacks.some(entry => entry.id === id) || isAutomaticUnarmed(name)
  || id === UNHOLY_PLATE_HORNS.id
  || id === 'granted-weapon:sarenrae:scimitar' && sarenraeScimitarEligible(c, entries)
  || BATTLE_FORM_WEAPONS.some(entry => entry.name === name)
  || PLAYING_CARD_WEAPONS.some(card => card.name === name && activeFeatsNamed(c, "Fane's Fourberie").length > 0)
  || name === "Reaper's Lancet (Exquisite Sword Cane Sheath)"
    && c.weapons?.some(weapon => weapon.name === "Reaper's Lancet") === true
  || name === HAFT_STRIKER_WEAPON.name && !!haftStrikerSource(c, entries)
  || name === OVERSIZED_THROW.name && canOversizedThrow(c, entries)
  || ARMOR_GAUNTLETS.some((option) => option === name) && name === armorGauntlet(c, entries)?.name
  || !!id && iruxiAttackIds.has(id)
  || !!id && fleshwarpAttackIds.has(id)
  || id === lashingLimb.id
  || id === ORC_KNUCKLE_DAGGER_ID && orcKnuckleDaggerAvailable(c, entries)
  || (id ? grantedWeaponIndex(entries).ids.has(id) : grantedWeaponIndex(entries).names.has(name))
  || cachedDwarfClanWeaponGrants(c, entries).some(weapon => weapon.name === name && (!id || weapon.id === id))
const weaponEntryCache = new WeakMap<ContentEntry[], Map<string, ContentEntry | undefined>>()
export function isGauntletTypeWeapon(entry: ContentEntry | undefined, name = entry?.name ?? '') {
  return /\b(?:gauntlets?|tekko-kagi)\b/i.test(String(entry?.data.named_weapon_base ?? name))
}

export function weaponEntry(entries: ContentEntry[], name: string, id?: string): ContentEntry | undefined {
  let cached = weaponEntryCache.get(entries)
  if (!cached) weaponEntryCache.set(entries, cached = new Map())
  const key = `${id ?? ''}\0${name}`
  if (cached.has(key)) return cached.get(key)
  const entry = normalizedWeaponEntry(entries, name, id)
  cached.set(key, entry)
  return entry
}

function normalizedWeaponEntry(entries: ContentEntry[], name: string, id?: string) {
  let entry = resolveWeaponEntry(entries, name, id)
  if (entry && isBowStaff(entry) && String(entry.data.hands).trim() !== '2') {
    entry = { ...entry, data: { ...entry.data, hands: 2 } }
  }
  if (entry?.name === CLAN_PISTOL.name && (entry.source === 'official' || id === DWARF_CLAN_PISTOL_ID)
    && !entry.traits.some(trait => /^dwarf$/i.test(trait.trim()))) {
    entry = { ...entry, traits: [...entry.traits, 'Dwarf'] }
  }
  if (entry?.source === 'homebrew' && entry.data.url && (entry.traits.some(trait => /^(?:two-hand|deadly|fatal(?: aim)?)$/i.test(trait.trim()))
    || !entry.weaponModes && entry.traits.some(trait => /^modular\b/i.test(trait)))) {
    const source = entries.find(candidate => candidate.kind === 'weapon' && candidate.source === 'official'
      && !candidate.deleted && candidate.data.url === entry?.data.url)
    if (source) entry = { ...entry,
      ...(!entry.weaponModes && entry.traits.some(trait => /^modular\b/i.test(trait)) && source.weaponModes ? { weaponModes: source.weaponModes } : {}),
      traits: entry.traits.map(trait => {
        const parameter = /^(two-hand|deadly|fatal(?: aim)?)$/i.exec(trait.trim())?.[1]
        return parameter ? source.traits.find(value => new RegExp(`^${parameter}\\s+(?:1)?d(?:4|6|8|10|12)$`, 'i').test(value.trim())) ?? trait : trait
      }) }
  }
  if (entry?.systems.includes('sf2e') && typeof entry.data.upgrade_slots !== 'number'
    && (entry.data.raptorial_edge || /(?:^|\s)Phase Cutlass$/.test(entry.name))) {
    const grade = /^(Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) /i.exec(entry.name)?.[1]
    const grades = ['Commercial', 'Tactical', 'Advanced', 'Superior', 'Elite', 'Ultimate', 'Paragon']
    const index = Math.min(3, Math.max(0, grades.findIndex(value => value.toLowerCase() === grade?.toLowerCase())
      - (entry.data.raptorial_edge ? 3 : 0)))
    entry = { ...entry, data: { ...entry.data, upgrade_slots: index + 1 } }
  }
  if (entry?.systems.includes('sf2e') && typeof entry.data.upgrade_slots !== 'number' && /\bSLARP\b/i.test(entry.name))
    entry = { ...entry, data: { ...entry.data, upgrade_slots: 4 } }
  if (entry?.source === 'official' && entry.name === 'Reinforced Stock'
    && !entry.traits.some(trait => /^two-hand\s+d\d+$/i.test(trait.trim()))) {
    entry = { ...entry, traits: [...entry.traits.filter(trait => !/^two-hand$/i.test(trait.trim())), 'Two-Hand d8'] }
  }
  if (!entry || !entry.traits.some(trait => /^versatile$/i.test(trait.trim()))
    || entry.traits.some(trait => /^versatile\s+/i.test(trait.trim()))) return entry
  const primary = /(?:^|\s)(bludgeoning|piercing|slashing|[bps])$/i.exec(String(entry.data.damage ?? '').trim())?.[1]?.[0].toUpperCase()
  const types = String(entry.data.damage_type ?? '').split(',').map(type => type.trim().toLowerCase())
    .filter(type => /^(bludgeoning|piercing|slashing|b|p|s)$/.test(type)).map(type => type[0].toUpperCase())
  const alternate = [...new Set(types.filter(type => type !== primary))]
  if (!primary || !alternate.length) return entry
  return { ...entry, traits: entry.traits.map(trait => /^versatile$/i.test(trait.trim()) ? `Versatile ${alternate.join(', ')}` : trait) }
}

function resolveWeaponEntry(entries: ContentEntry[], name: string, id?: string): ContentEntry | undefined {
  if (id && isCorpsefolkKnife(id) || !id && name === CORPSEFOLK_KNIFE_NAME) {
    const knife = entries.find(entry => entry.kind === 'weapon' && !entry.deleted && entry.systems.includes('sf2e')
      && entry.name === 'Commercial Knife')
    return knife ? { ...knife, id: id ?? 'corpsefolk-knife:', name: CORPSEFOLK_KNIFE_NAME }
      : { ...FIST, id: id ?? 'corpsefolk-knife:', name: CORPSEFOLK_KNIFE_NAME, systems: ['sf2e'],
        traits: ['Agile', 'Analog', 'Finesse', 'Thrown 10 feet', 'Versatile S'],
        description: 'Created from your body by Partial Corpsefolk; it cannot be sold or used by others.',
        data: { ...FIST.data, weapon_category: 'Simple', weapon_group: 'Knife', weapon_type: 'Melee',
          hands: 1, damage: '1d4 piercing', thrown_range: 10, bulk: 0.1, upgrade_slots: 1 } }
  }
  if (id && isCorpsefolkDagger(id) || !id && name === CORPSEFOLK_DAGGER_NAME) {
    const dagger = entries.find(entry => entry.kind === 'weapon' && !entry.deleted && entry.systems.includes('pf2e')
      && entry.name === 'Dagger')
    return dagger ? { ...dagger, id: id ?? CORPSEFOLK_DAGGER_PREFIX, name: CORPSEFOLK_DAGGER_NAME }
      : { ...FIST, id: id ?? CORPSEFOLK_DAGGER_PREFIX, name: CORPSEFOLK_DAGGER_NAME, systems: ['pf2e'],
        traits: ['Agile', 'Finesse', 'Thrown 10 feet', 'Versatile S'],
        description: 'Created from your body by Partial Corpsefolk; it cannot be sold or used by others.',
        data: { ...FIST.data, weapon_category: 'Simple', weapon_group: 'Knife', weapon_type: 'Melee',
          hands: 1, damage: '1d4 piercing', thrown_range: 10, bulk: 0.1 } }
  }
  if (id === UNHOLY_PLATE_HORNS.id || name === UNHOLY_PLATE_HORNS.name) return UNHOLY_PLATE_HORNS
  if (name === KLAR_BLADE.name) return KLAR_BLADE
  name = name.replace(/\bLaser Focus Rifle$/, 'Focus Rifle').replace(/\bPlasma Sniper Rifle$/, 'Plasma Guide')
  if (id) id = id.replace('plasma-sniper-rifle', 'plasma-guide')
  if (id === solarianFlare.id || name === solarianFlare.name) return solarianFlare
  if (id === 'sf2e:solarian:solar-weapon' || name === 'Solar Weapon') return solarianWeaponEntry(false)
  if (id === 'sf2e:solarian:twin-weapon' || name === 'Twin Solar Weapon') return solarianWeaponEntry(true)
  if (id === naniteAttack.id || !id && name === naniteAttack.name) return naniteAttack
  if (id === lashingLimb.id || !id && name === lashingLimb.name) return lashingLimb
  const jaws = [...graftAttacks, ...ysokiJaws, shirrenJaws, goblinJaws, mutantBioshock, ijtikriBodySlam, ...veskAttacks, ...pahtraAttacks, ...witchAttacks, ...nephilimAttacks, ...corpsefolkAttacks, venomousVeskJaws].find(entry => id ? entry.id === id : entry.name === name && !entry.data.augmentation && !entry.data.mutagen)
  if (jaws) return jaws
  const bestial = id ? bestialWeapon(id) : bestialWeapons.find(entry => entry.name === name)
  if (bestial) return bestial
  const form = BATTLE_FORM_WEAPONS.find(entry => id ? entry.id === id : entry.name === name)
  if (form) return form
  const iruxi = id && iruxiAttackIds.has(id) ? SUPPLEMENTAL_WEAPONS.find(entry => entry.id === id) : undefined
  if (iruxi) return iruxi
  const fleshwarp = id && fleshwarpAttackIds.has(id) ? FLESHWARP_LIVING_WEAPONS.find(entry => entry.id === id) : undefined
  if (fleshwarp) return fleshwarp
  const mutation = id && LAMASHTU_MUTATIONS.find(entry => entry.id === id)
  if (mutation) return mutation
  const hammerMultipistol = name.startsWith('Hammer Multipistol')
    ? hammerMultipistolEntries(entries).find(entry => entry.name === name) : undefined
  if (hammerMultipistol) return hammerMultipistol
  const shobhad = /^Shobhad Longrifle \((Pathfinder|Starfinder)\)$/.exec(name)
  if (shobhad) {
    const system = shobhad[1] === 'Starfinder' ? 'sf2e' : 'pf2e'
    const variant = entries.find(entry => entry.kind === 'weapon' && !entry.deleted && entry.source === 'official' && entry.name === 'Shobhad Longrifle'
      && entry.systems.includes(system))
    return variant ? { ...variant, name } : undefined
  }
  const card = PLAYING_CARD_WEAPONS.find(option => option.name === name)
  const base = card && byName(entries, 'weapon', card.base)
  if (card && base) return { ...base, id: card.id, name: card.name }
  const namedWeapons = namedWeaponEntries(entries)
  const resolvedName = name === 'Shadowpiercer (Broad Spear)' ? 'Shadowpiercer (Broadspear)'
    : /^(?:Blood-Drinker|Bloodstride Blade|Crimson Bluff|Fleshrender) Sawtooth Saber$/.test(name)
      ? name.replace(/ Sawtooth Saber$/, '') : name
  const legacyNamedName = name === 'Wintershot' || /^Wintershot \((?:Shortbow|Longbow)\)$/.test(name)
    ? 'Wintershot (Artifact)' : name.replace(/\s+\([^()]+\)$/, '')
  const elementalGauntlet = /^(Scalding|Corroding|Freezing|Shocking) ((?:Bladed |Clawed |Spiked )?Gauntlet)$/.exec(name)
  return SUPPLEMENTAL_WEAPONS.find(entry => entry.name === name && (isAutomaticUnarmed(name) || name === HAFT_STRIKER_WEAPON.name))
    ?? byName(entries, 'weapon', name) ?? namedWeapons.find(entry => entry.name === resolvedName)
    ?? (elementalGauntlet ? namedWeapons.find(entry => entry.data.named_weapon_source === `${elementalGauntlet[1]} Gauntlet`
      && entry.data.named_weapon_base === elementalGauntlet[2] && !entry.data.named_weapon_resolver_only) : undefined)
    ?? namedWeapons.find(entry => entry.name === legacyNamedName)
    ?? namedWeapons.find(entry => entry.data.named_weapon_source === resolvedName && !entry.data.named_weapon_resolver_only)
    ?? SUPPLEMENTAL_WEAPONS.find(entry => entry.name === name)
    ?? [...ATTACHED_WEAPONS, SHIELD_BASH].find(entry => entry.name === name)
}

const namedWeaponCache = new WeakMap<ContentEntry[], ContentEntry[]>()
function namedWeaponEntries(entries: ContentEntry[]) {
  let weapons = namedWeaponCache.get(entries)
  if (!weapons) {
    weapons = makeNamedWeaponEntries(entries, propertyRunes(entries, 'Weapon'))
    namedWeaponCache.set(entries, weapons)
  }
  return weapons
}

function hammerMultipistolEntries(entries: ContentEntry[]) {
  const originals = entries.filter(entry => entry.kind === 'weapon' && !entry.deleted
    && /^Mace Multipistol \((?:Melee|Ranged)\)$/.test(entry.name))
  if (!originals.some(entry => entry.name.endsWith('(Melee)')) || !originals.some(entry => entry.name.endsWith('(Ranged)'))) return []
  return originals.map(entry => ({
    ...entry,
    id: `homebrew:hammer-multipistol-${entry.name.endsWith('(Melee)') ? 'melee' : 'ranged'}`,
    source: 'homebrew' as const,
    name: entry.name.replace(/^Mace Multipistol/, 'Hammer Multipistol'),
    description: entry.description.replace(/mace multipistol/gi, match =>
      /^[A-Z]/.test(match) ? 'Hammer Multipistol' : 'hammer multipistol'),
    data: { ...entry.data },
  }))
}
export function armorDisplayName(armor: Pick<OwnedArmor, 'name' | 'material'>, entry?: ContentEntry) {
  const grade = entry?.systems.includes('sf2e') ? String(entry.data.armor_grade ?? '') : ''
  const name = grade && armor.name.toLowerCase().startsWith(`${grade.toLowerCase()} `)
    ? armor.name.slice(grade.length + 1) : armor.name
  if (isNamedArmor(name)) return name
  const material = armor.material?.replace(/\s+\([^)]*\)$/, '')
  if (!material || name.toLowerCase().startsWith(material.toLowerCase())) return name
  const base = material === 'Grisantian Hide' ? name.replace(/^Hide(?:\s+|$)/i, '')
    : material === 'Duskwood' ? name.replace(/^(?:Wood|Wooden)(?:\s+|$)/i, '') : name
  return `${material} ${base}`.trim()
}

export function armorEntry(c: Character, entries: ContentEntry[], name: string, armorId?: string) {
  const variant = /^(.*Stormbreaker Armor) \((Cold|Fire)\)$/i.exec(name)
  const resolvedName = name === 'Ancestral Embrace' ? 'Ancestral Embrace Leather Armor'
    : name === 'Library Robes' ? 'Library Scroll Robes' : variant ? variant[1] : scalingAdditionalArmorName(scalingHideArmorName(name))
  const entry = characterArmorGrants(c, entries).find(entry => entry.name === resolvedName && (!armorId || entry.id === armorId))
    ?? byName(entries, 'armor', resolvedName)
    ?? namedArmorEntries(entries).find(entry => entry.name === resolvedName)
    ?? (resolvedName === HEAVY_HIDE_ARMOR.name ? HEAVY_HIDE_ARMOR : undefined)
  let scaled = scaleAdditionalArmor(scaleInheritorPlate(entry, c.level), c.level,
    entry && isScalingAdditionalArmor(entry.name) ? namedArmorEntries(entries) : [], name)
  const saved = scaled?.data.named_armor_source === 'Powered Full Plate'
    ? c.armors?.find(armor => armorId ? armor.id === armorId : additionalArmorName(armor.name) === resolvedName) : undefined
  if (scaled && saved && saved.namedArmorFuelBonus !== undefined && additionalArmorActive(saved, 'Activation 1'))
    scaled = { ...scaled, data: { ...scaled.data, strength: Math.max(0,
      num(scaled.data.strength) - (saved.namedArmorFuelBonus >= 3 ? 2 : 1)) } }
  if (scaled?.id !== INVENTOR_ARMOR_ID || !getSettings().inventorArmorScaling) return scaled
  const runes = inventorArmorRunes(c)
  const fortification = runes.some(rune => runeBaseName(rune) === 'Fortification')
  return { ...scaled, data: { ...scaled.data, automatic_property_runes: runes.join(';'),
    ...(fortification ? { bulk: num(scaled.data.bulk) + 1, strength: num(scaled.data.strength) + 1 } : {}) } }
}

export function inventorArmorRunes(c: Character) {
  if (!getSettings().inventorArmorScaling) return []
  const saved = c.armors?.find(armor => armor.id === INVENTOR_ARMOR_ID)
  const potency = Math.max(saved?.potency ?? 0, automaticArmorFundamentals(c.level).potency)
  const material = c.level >= 18 ? 'Orichalcum' : saved?.material
  const capacity = maxPropertyRunes(potency, material, armorModifications(c).some(mod => mod.name === 'Rune Capacity'))
  return [
    ...(c.level >= 5 ? [c.level >= 17 ? 'Moonweave (Major)' : c.level >= 13 ? 'Moonweave (Greater)' : 'Moonweave'] : []),
    ...(c.level >= 9 ? ['Portable'] : []),
    ...(c.level >= 7 ? [c.level >= 18 ? 'Sunweave (Major)' : c.level >= 11 ? 'Sunweave (Greater)' : 'Sunweave'] : []),
    ...(c.level >= 12 ? [c.level >= 18 ? 'Fortification (Greater)' : 'Fortification'] : []),
  ].slice(0, capacity)
}

function characterArmorGrants(c: Character, entries: ContentEntry[]) {
  return [...memoForCharacter(c, entries, 'characterArmorGrants', 'grants', () => computeCharacterArmorGrants(c, entries))]
}

function computeCharacterArmorGrants(c: Character, entries: ContentEntry[]) {
  const plateRanks = c.heritage === 'Bakuwa Lizardfolk' || activeFeatsNamed(c, 'Bony Plates').length
    ? armorRanks(c, entries) : undefined
  const grants = grantedArmorEntries(c, selectedSubclass(c, entries), plateRanks)
  if (activeFeatsNamed(c, 'Ardent Armiger').length) {
    const armor = armigerArmorEntry(c, plateRanks ?? armorRanks(c, entries))
    if (armor) grants.push(armor)
  }
  return grants
}

const namedArmorCache = new WeakMap<ContentEntry[], ContentEntry[]>()
function namedArmorEntries(entries: ContentEntry[]) {
  let armors = namedArmorCache.get(entries)
  if (!armors) {
    armors = makeNamedArmorEntries(entries, propertyRunes(entries, 'Armor'))
    namedArmorCache.set(entries, armors)
  }
  return armors
}

export function shieldEntry(entries: ContentEntry[], name: string) {
  return byName(entries, 'shield', name) ?? makeNamedShieldEntry(entries, name)
}

export function shieldBraceEligible(entries: ContentEntry[], armor: ContentEntry | undefined, shield: OwnedShield) {
  const shieldSource = shieldEntry(entries, shield.name)
  return !!armor?.traits.some(trait => trait.toLowerCase() === 'shield brace')
    && !!shieldSource?.traits.some(trait => ['compact', 'retractable'].includes(trait.toLowerCase()))
}

export function shieldBraceInstalled(c: Character, entries: ContentEntry[], shield: OwnedShield) {
  const armor = wornArmor(c, entries)
  return !!armor && armor.shieldBraceShieldId === shield.id
    && shieldBraceEligible(entries, armorEntry(c, entries, armor.name, armor.id), shield)
}

export function canRaiseShield(c: Character, entries: ContentEntry[], shield: OwnedShield) {
  return myrmidonPhaseShield(c, shield) || !shieldBraceInstalled(c, entries, shield) || equippedHands(c, entries) < totalHandCapacity(c)
}

export function ownedArmors(c: Character, entries: ContentEntry[]): OwnedArmor[] {
  const grants = characterArmorGrants(c, entries)
  const attached = grants.find(entry => entry.data.attached)
  const best = c.armors ? undefined : c.equipment
    .map((g) => armorEntry(c, entries, g.name))
    .filter((e): e is ContentEntry => !!e)
    .sort((a, b) => num(b.data.ac) + (namedArmorEnhancements(b)?.potency ?? 0)
      - num(a.data.ac) - (namedArmorEnhancements(a)?.potency ?? 0))[0]
  const saved = c.armors ?? c.equipment.flatMap((g) => {
    const entry = armorEntry(c, entries, g.name)
    return entry ? [{ id: `eq-${g.name}`, name: entry.name, potency: 0, resilient: 0, runes: [], worn: entry.name === best?.name }] : []
  })
  const ordinary = saved.filter(armor => !isGrantedArmor(armor.id))
    .map(armor => effectiveArmor(c, entries, canWearWithAttachedArmor(armor, attached) ? armor : { ...armor, worn: false }))
  const generated = grants.map(entry => {
    const existing = saved.find(armor => armor.id === entry.id)
    return effectiveArmor(c, entries, {
      potency: 0, resilient: 0, runes: [], ...existing, id: entry.id, name: entry.name,
      worn: entry.data.attached ? true : attached ? false : existing?.worn ?? !ordinary.some(armor => armor.worn),
    })
  })
  const result = [...generated, ...ordinary]
  if (!result.some(armor => armor.worn) && !result.some(armor => armor.strongholdWallActive)) {
    const first = result.findIndex(armor => canWearWithAttachedArmor(armor, attached))
    if (first >= 0) result[first] = { ...result[first], worn: true }
  }
  return result
}

export function isWoodArmor(entries: ContentEntry[], armor: OwnedArmor) {
  return tokens(byName(entries, 'armor', armor.name)?.data.armor_group).some((group) => group.toLowerCase() === 'wood')
}

const armorGradeCache = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
function armorGrades(entries: ContentEntry[], family: string) {
  let groups = armorGradeCache.get(entries)
  if (!groups) {
    groups = new Map()
    for (const entry of entries) {
      const key = entry.data.url
      if (entry.kind !== 'armor' || entry.deleted || !entry.systems.includes('sf2e')
        || !entry.data.armor_grade || typeof key !== 'string' || !key) continue
      const group = groups.get(key) ?? []
      group.push(entry)
      groups.set(key, group)
    }
    for (const group of groups.values()) group.sort((a, b) => b.level - a.level)
    armorGradeCache.set(entries, groups)
  }
  return groups.get(family) ?? []
}

function scaledMaterial(material: OwnedArmor['material'], level: number, equipment: 'Armor'): OwnedArmor['material']
function scaledMaterial(material: OwnedWeapon['material'], level: number, equipment: 'Weapon'): OwnedWeapon['material']
function scaledMaterial(material: OwnedWeapon['material'], level: number, equipment: 'Armor' | 'Weapon'): OwnedWeapon['material'] {
  const base = material?.replace(/\s*\([^)]+\)$/, '')
  if (base === 'Orichalcum') return 'Orichalcum'
  if (base === 'Duskwood') return level >= (equipment === 'Armor' ? 19 : 17) ? 'Duskwood (High-Grade)' : 'Duskwood (Standard-Grade)'
  if (base === 'Grisantian Hide') return level >= 19 ? 'Grisantian Hide (High-Grade)' : 'Grisantian Hide (Standard-Grade)'
  if (base === 'Peachwood') return level >= 18 ? 'Peachwood (High-Grade)' : 'Peachwood (Standard-Grade)'
  if (base === 'Cold Iron') return level >= 16 ? 'Cold Iron (High-Grade)' : level >= 10 ? 'Cold Iron (Standard-Grade)' : 'Cold Iron (Low-Grade)'
  return material
}

export function effectiveArmor(c: Character, entries: ContentEntry[], armor: OwnedArmor): OwnedArmor {
  const runes = upgradeRunes(entries, 'Armor', armor.runes, c.level)
  return effectiveArmorBase(c, entries, runes === armor.runes ? armor : { ...armor, runes })
}
export function automaticArmorOrichalcum(c: Character, entry?: ContentEntry) {
  const base = String(entry?.data.named_armor_base ?? entry?.name ?? '')
  return c.systems.includes('pf2e') && c.level >= 18
    && (base === 'Studded Leather Armor' && getSettings().studdedLeatherOrichalcum
      || base === 'Chain Shirt' && getSettings().chainShirtOrichalcum)
}
function effectiveArmorBase(c: Character, entries: ContentEntry[], armor: OwnedArmor): OwnedArmor {
  const source = armorEntry(c, entries, armor.name, armor.id)
  if (source?.systems.includes('sf2e')) {
    const family = source.data.url
    const improved = c.systems.includes('sf2e') && !isGrantedArmor(armor.id) && source.data.armor_grade
      && typeof family === 'string' ? armorGrades(entries, family)
        .find(candidate => candidate.level > source.level && candidate.level <= c.level) : undefined
    const legacyStormbreaker = /^(.*Stormbreaker Armor) \((?:Cold|Fire)\)$/i.exec(armor.name)
    return { ...armor, name: improved?.name ?? legacyStormbreaker?.[1] ?? armor.name,
      potency: 0, resilient: 0, runes: [] }
  }
  const grant = characterArmorGrants(c, entries).find(entry => entry.id === armor.id)
  if (grant) {
    const automatic = automaticArmorFundamentals(c.level, grant)
    const automaticRunes = automaticArmorPropertyRunes(source ?? grant)
    const runesAllowed = grant.data.runes_allowed !== false
    const fundamentalsAllowed = runesAllowed && !grant.systems.includes('sf2e')
    const inventorScaling = grant.id === INVENTOR_ARMOR_ID && getSettings().inventorArmorScaling
    const material = inventorScaling && c.level >= 18
      ? 'Orichalcum' : grant.data.fixed_material === 'Duskwood'
      ? scaledMaterial('Duskwood', c.level, 'Armor') : grant.data.fixed_material === 'Orichalcum' ? 'Orichalcum' : grant.data.attached ? undefined
      : scaledMaterial(armor.material, c.level, 'Armor')
    const potency = fundamentalsAllowed ? Math.max(armor.potency, automatic.potency) : 0
    const otherRunes = armor.runes.filter(rune => grant.id === BONY_PLATES_ID
      ? !BONY_PLATE_RUNE_FAMILIES.some(base => base === runeBaseName(rune))
      : !automaticRunes.some(automaticRune => runeBaseName(automaticRune) === runeBaseName(rune)))
    return { ...armor, name: grant.name, material,
      potency,
      resilient: fundamentalsAllowed ? Math.max(armor.resilient, automatic.resilient) : 0,
      runes: runesAllowed ? [...(inventorScaling ? otherRunes.slice(0, Math.max(0,
        maxPropertyRunes(potency, material, armorModifications(c).some(mod => mod.name === 'Rune Capacity')) - automaticRunes.length)) : otherRunes), ...automaticRunes] : [] }
  }
  const namedEntry = armorEntry(c, entries, armor.name, armor.id)
  const automaticOrichalcum = automaticArmorOrichalcum(c, namedEntry)
  const material = automaticOrichalcum
    ? 'Orichalcum' : scaledMaterial(isWoodArmor(entries, armor) ? 'Duskwood' : armor.material, c.level, 'Armor')
  const named = namedArmorEnhancements(namedEntry)
  if (named) {
    const families = scalingBastionRuneFamilies(armor.name)
    if (families.length) {
      if (isScalingHideArmor(armor.name) || isScalingGrisantianArmor(armor.name)) {
        const automatic = automaticArmorFundamentals(c.level, namedEntry)
        const potency = Math.max(armor.potency, named.potency, automatic.potency)
        const resilient = Math.max(armor.resilient, named.resilient, automatic.resilient)
        const fixedMaterial = automaticOrichalcum ? 'Orichalcum' : scaledMaterial('Grisantian Hide', c.level, 'Armor')
        const builtIn = named.runes
        const fixed = automaticArmorPropertyRunes(namedEntry)
        const remaining = Math.max(0, maxPropertyRunes(potency, fixedMaterial) - builtIn.length - fixed.length)
        const saved = armor.runes.filter(rune => !families.some(family => family === runeBaseName(rune))).slice(0, remaining)
        return { ...armor, name: isScalingHideArmor(armor.name) ? scalingHideArmorName(armor.name) : armor.name,
          material: fixedMaterial, potency, resilient,
          runes: [...new Set([...builtIn, ...saved, ...fixed])] }
      }
      if (isSlithermawBane(armor.name)) {
        const potency = Math.max(armor.potency, named.potency)
        const resilient = Math.max(armor.resilient, named.resilient)
        const builtIn = named.runes
        const fixed = automaticArmorPropertyRunes(namedEntry)
        const capacity = Math.min(maxPropertyRunes(potency, material), namedArmorRuneLimit(namedEntry) ?? Infinity)
        const remaining = Math.max(0, capacity - builtIn.length - fixed.length)
        const saved = armor.runes.filter(rune => ![...families, ...builtIn.map(runeBaseName)]
          .some(family => family === runeBaseName(rune))).slice(0, remaining)
        return { ...armor, material, potency, resilient, runes: [...new Set([...builtIn, ...saved, ...fixed])] }
      }
      const automatic = automaticArmorFundamentals(c.level, namedEntry)
      const automaticRunes = automaticArmorPropertyRunes(namedEntry)
        const fixedMaterial = isDragonhideFullPlate(armor.name) ? 'Dragonhide'
          : isBoneAccoutrements(armor.name) ? scaledMaterial('Grisantian Hide', c.level, 'Armor')
          : isHighhelmPlate(armor.name) ? 'Keep Stone' : isLibraryRobes(armor.name) || isSpecialBreastplate(armor.name) ? undefined : 'Orichalcum'
        const builtIn = isSpecialBreastplate(armor.name) ? named.runes : []
        const fixed = isSpecialBreastplate(armor.name)
          ? automaticRunes.slice(0, Math.max(0, maxPropertyRunes(automatic.potency, fixedMaterial) - builtIn.length)) : automaticRunes
        const remaining = Math.max(0, maxPropertyRunes(automatic.potency, fixedMaterial) - fixed.length - builtIn.length)
        return { ...armor, material: fixedMaterial, ...automatic,
        runes: [...new Set([...builtIn, ...armor.runes.filter(rune => !families.some(family => family === runeBaseName(rune)) && !builtIn.includes(rune)).slice(0, remaining), ...fixed])] }
    }
    const runes = [...new Set([...named.runes, ...armor.runes])]
    const runeLimit = namedArmorRuneLimit(namedEntry)
    if (namedEntry?.data.automatic_fundamentals === true) {
      const additionalPlate = ["Hero's Plate", 'Victory Plate', 'Plate of Yled'].includes(String(namedEntry.data.named_armor_source))
      return { ...armor, material: additionalPlate ? material : isScalingClothing(armor.name) ? armor.material : 'Orichalcum', ...automaticArmorFundamentals(c.level, namedEntry),
        runes: runeLimit === undefined ? runes : runes.slice(0, runeLimit) }
    }
    return { ...armor, material, potency: Math.max(armor.potency, named.potency),
      resilient: Math.max(armor.resilient, named.resilient), runes: runeLimit === undefined ? runes : runes.slice(0, runeLimit) }
  }
  return material === armor.material ? armor : { ...armor, material }
}

export function armorGauntlet(c: Character, entries: ContentEntry[]) {
  const armor = wornArmor(c, entries)
  if (armor?.id === INVENTOR_ARMOR_ID && getSettings().inventorArmorGauntlets) return { armor, name: 'Bladed Gauntlet', locked: true }
  return armor && ['Full Plate', 'Half Plate', 'Hellknight Plate', 'Splint Mail', 'Power Suit'].includes(armor.name)
    ? { armor, name: armor.gauntlet ?? GAUNTLET.name, locked: false } : undefined
}

// ---------- Weapons ----------

export const STRIKING_LABEL = ['', 'Striking', 'Greater Striking', 'Major Striking', 'Mythic Striking']
export const WEAPON_PROPERTY_RUNES = [
  'Ancestral Echoing', 'Anarchic', 'Axiomatic', 'Bane', 'Corrosive', 'Disarming', 'Disrupting', 'Flaming', 'Frost', 'Ghost Touch',
  'Grappling', 'Grievous', 'Holy', 'Hopeful', 'Impactful', 'Parrying', 'Poison', 'Quickstrike', 'Returning', 'Shifting', 'Shock', 'Shoving', 'Speed', 'Thundering', 'Throwing',
  'Unholy', 'Vorpal', 'Wounding',
]
export const ARMOR_PROPERTY_RUNES = [
  'Acid Resistant', 'Cold Resistant', 'Electricity Resistant', 'Fire Resistant', 'Fortification', 'Glamered',
  'Invisibility', 'Magnetic', 'Malleable', 'Ready', 'Shadow', 'Sinister Knight', 'Slick', 'Winged',
]
const ENERGY_TYPES = ['Acid', 'Cold', 'Electricity', 'Fire']
// Property runes come from the synced AoN content (all grades); the built-in lists are the fallback until it has loaded.
// Energy-Resistant needs a damage type chosen when crafted, so each type gets its own option.
// AoN names graded runes "Greater Moonweave"; show them as "Moonweave (Greater)"
export const runeName = (name: string) => /^(?:Lesser|Greater|Major|True)\s|\bself-sealing\b/i.test(name)
  ? name.replace(/^(Lesser|Greater|Major|True)\s+(.+)$/, '$2 ($1)').replace(/\bself-sealing\b/gi, 'Self-Sealing')
  : name
const runeContentCache = new WeakMap<ContentEntry[], {
  items: Map<string, ContentEntry>; weapons: Map<string, ContentEntry>
}>()
function runeContent(entries: ContentEntry[], name: string, kind?: 'Weapon') {
  let index = runeContentCache.get(entries)
  if (!index) {
    index = { items: new Map(), weapons: new Map() }
    for (const entry of entries) {
      if (entry.kind !== 'item') continue
      const name = runeName(entry.name)
      if (!index.items.has(name)) index.items.set(name, entry)
      if (entry.data.item_subcategory === 'Weapon Property Runes' && !index.weapons.has(name)) index.weapons.set(name, entry)
    }
    runeContentCache.set(entries, index)
  }
  return (kind === 'Weapon' ? index.weapons : index.items).get(runeName(name))
}
const GRADE_ORDER = ['', 'Lesser', 'Greater', 'Major', 'True']
const runeSort = (a: string, b: string) => {
  const grade = (n: string) => GRADE_ORDER.indexOf(/ \((\w+)\)(?=$|:)/.exec(n)?.[1] ?? '')
  return a.replace(/ \(\w+\)/, '').localeCompare(b.replace(/ \(\w+\)/, '')) || grade(a) - grade(b)
}
const propertyRuneCache = new WeakMap<ContentEntry[], Partial<Record<'Armor' | 'Weapon', { name: string; level?: number }[]>>>()
// Cached per catalog array; callers treat the result as read-only
export function propertyRunes(entries: ContentEntry[], kind: 'Armor' | 'Weapon'): { name: string; level?: number }[] {
  let byKind = propertyRuneCache.get(entries)
  if (!byKind) propertyRuneCache.set(entries, byKind = {})
  return byKind[kind] ??= computePropertyRunes(entries, kind)
}
function computePropertyRunes(entries: ContentEntry[], kind: 'Armor' | 'Weapon') {
  const names = new Map<string, number>()
  for (const entry of entries.filter((e) => e.kind === 'item' && e.data.item_subcategory === `${kind} Property Runes`)) {
    const name = runeName(entry.name)
    if (!names.has(name) || entry.level < names.get(name)!) names.set(name, entry.level)
  }
  if (!names.size) return (kind === 'Armor' ? ARMOR_PROPERTY_RUNES : WEAPON_PROPERTY_RUNES).map((name) => ({ name }))
  return [...names].flatMap(([name, level]) => {
    const m = /^Energy-Resistant( \(Greater\))?$/.exec(name)
    return (m ? ENERGY_TYPES.map((type) => `Energy-Resistant${m[1] ?? ''}: ${type}`) : [name])
      .map((option) => ({ name: option, level }))
  }).sort((a, b) => runeSort(a.name, b.name))
}

const runeGradeCache = new WeakMap<ContentEntry[], Partial<Record<'Armor' | 'Weapon', Map<string, { name: string; level: number }[]>>>>()
function runeGrades(entries: ContentEntry[], kind: 'Armor' | 'Weapon') {
  let byKind = runeGradeCache.get(entries)
  if (!byKind) runeGradeCache.set(entries, byKind = {})
  return byKind[kind] ??= (() => {
    const families = new Map<string, { name: string; level: number }[]>()
    for (const rune of propertyRunes(entries, kind)) {
      if (rune.level === undefined) continue
      const key = runeBaseName(rune.name)
      families.set(key, [...(families.get(key) ?? []), { name: rune.name, level: rune.level }])
    }
    for (const [key, grades] of families) {
      if (grades.length < 2) families.delete(key)
      else grades.sort((a, b) => a.level - b.level)
    }
    return families
  })()
}
// A rune is chosen by family (e.g. Flaming); it becomes the highest grade the character's level allows, never below the saved grade.
export function upgradeRune(entries: ContentEntry[], kind: 'Armor' | 'Weapon', rune: string, level: number) {
  const grades = runeGrades(entries, kind).get(runeBaseName(rune))
  if (!grades) return rune
  const saved = grades.findIndex(grade => grade.name === runeName(rune))
  const available = grades.reduce((best, grade, index) => grade.level <= level ? index : best, -1)
  return saved < 0 && available < 0 ? rune : grades[Math.max(saved, available)].name
}
export function upgradeRunes(entries: ContentEntry[], kind: 'Armor' | 'Weapon', runes: string[], level: number) {
  const upgraded = runes.map(rune => upgradeRune(entries, kind, rune, level))
  return upgraded.some((rune, index) => rune !== runes[index]) ? upgraded : runes
}
export function lowestRuneGrades<T extends { name: string }>(entries: ContentEntry[], kind: 'Armor' | 'Weapon', options: T[]) {
  const grades = runeGrades(entries, kind)
  return options.filter(option => {
    const family = grades.get(runeBaseName(option.name))
    return !family || family[0].name === option.name
  })
}

const FALLBACK_RUNE_USAGE: Record<string, string> = {
  Disarming: 'etched onto a melee weapon',
  Parrying: 'etched onto a melee weapon',
  Throwing: 'etched onto a melee weapon',
  Grappling: 'etched onto a melee weapon',
  Shoving: 'etched onto a melee weapon',
  Bloodthirsty: 'etched onto a piercing or slashing melee weapon',
  Serrating: 'etched onto a slashing melee weapon',
  Wounding: 'etched onto a piercing or slashing melee weapon',
  Keen: 'etched onto a piercing or slashing melee weapon',
  Returning: 'etched onto a thrown weapon',
  Shifting: 'etched onto a melee weapon',
  Vorpal: 'etched onto a slashing melee weapon',
  Speed: 'etched onto a melee weapon',
  Disrupting: 'etched onto a melee weapon',
  Holy: "etched onto a weapon that isn't unholy",
  Unholy: "etched into a weapon that isn't holy",
}

export const runeBaseName = (name: string) => runeName(name).replace(/ \((Lesser|Greater|Major|True)\)(?=:|$)/, '')

const weaponRuneDetailsCache = new WeakMap<ContentEntry[], WeakMap<ContentEntry, {
  traits: string[]; damage: string; ranged: boolean; unarmed: boolean
}>>()
function weaponRuneDetails(entries: ContentEntry[], entry: ContentEntry) {
  let byEntry = weaponRuneDetailsCache.get(entries)
  if (!byEntry) weaponRuneDetailsCache.set(entries, byEntry = new WeakMap())
  let details = byEntry.get(entry)
  if (!details) {
    const traits = entry.traits.map(trait => trait.toLowerCase())
    details = {
      traits,
      damage: `${weaponDamage(entry)} ${entry.data.damage_type ?? ''} ${traits.filter(trait => /^(versatile|modular)\b/.test(trait)).join(' ')}`.toLowerCase(),
      ranged: isRanged(entry), unarmed: weaponCategory(entry) === 'Unarmed',
    }
    byEntry.set(entry, details)
  }
  return details
}

const weaponRuneRequirementsCache = new WeakMap<ContentEntry[], Map<string, {
  name: string; melee: boolean; ranged: boolean; thrown: boolean; damageTypes: RegExp[]
  parry: boolean; monk: boolean; clanDagger: boolean; forbidden?: string; withoutDisrupting: boolean
}>>()
function weaponRuneRequirements(entries: ContentEntry[], rune: string) {
  let cache = weaponRuneRequirementsCache.get(entries)
  if (!cache) weaponRuneRequirementsCache.set(entries, cache = new Map())
  let requirements = cache.get(rune)
  if (!requirements) {
    const name = runeBaseName(rune)
    const content = runeContent(entries, rune, 'Weapon')
    const usage = String(content?.data.usage ?? FALLBACK_RUNE_USAGE[name] ?? 'etched onto a weapon').toLowerCase().replace(/\s+/g, ' ')
    requirements = {
      name, melee: /\bmelee\b/.test(usage), ranged: /\branged\b/.test(usage), thrown: /\bthrown\b/.test(usage),
      damageTypes: [...usage.matchAll(/\b(bludgeoning|piercing|slashing)\b/g)]
        .map(match => new RegExp(`\\b(?:${match[1]}|${match[1][0]})\\b`, 'i')),
      parry: /parry trait/.test(usage), monk: /monk trait/.test(usage), clanDagger: /clan dagger/.test(usage),
      forbidden: /isn't (unholy|holy)/.exec(usage)?.[1], withoutDisrupting: /without a disrupting rune/.test(usage),
    }
    cache.set(rune, requirements)
  }
  return requirements
}

export function weaponRuneApplies(entries: ContentEntry[], weapon: OwnedWeapon, rune: string) {
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  return weaponRuneAppliesToEntry(entries, weapon, rune, entry, entry && weaponRuneDetails(entries, entry))
}

export function weaponRuneActive(entries: ContentEntry[], weapon: OwnedWeapon, rune: string) {
  if (!weaponRuneApplies(entries, weapon, rune)) return false
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  if (!entry?.weaponModes?.length && !modularDamageModes(entry).length) return true
  const selected = weaponWithModularDamage(weapon, weaponWithMode(weapon, entry))
  const damage = `${selected && weaponDamage(selected)} ${selected?.data.damage_type ?? ''}`
  const { damageTypes } = weaponRuneRequirements(entries, rune)
  return !damageTypes.length || damageTypes.some(type => type.test(damage))
}

function weaponRuneAppliesToEntry(entries: ContentEntry[], weapon: OwnedWeapon, rune: string,
  entry: ContentEntry | undefined, details: ReturnType<typeof weaponRuneDetails> | undefined) {
  const traits = details?.traits ?? []
  const damage = details?.damage ?? ''
  const { name, melee, ranged, thrown, damageTypes, parry, monk, clanDagger, forbidden, withoutDisrupting } =
    weaponRuneRequirements(entries, rune)
  if ((name === 'Shifting' || name === 'Throwing') && details?.unarmed) return false
  if (name === 'Hooked' && /\bClawed Gauntlet$/.test(weapon.name)) return false
  if (melee && (!entry || details?.ranged)) return false
  if (ranged && !details?.ranged) return false
  if (thrown && !traits.some((trait) => /^thrown\b/.test(trait))
    && !(entry && !details?.ranged && !details?.unarmed
      && weapon.runes.some(existing => runeBaseName(existing) === 'Throwing'))) return false
  if (damageTypes.length && !damageTypes.some(type => type.test(damage))) return false
  if (parry && !traits.includes('parry')) return false
  if (monk && !traits.includes('monk')) return false
  if (clanDagger && entry?.name.toLowerCase() !== 'clan dagger') return false
  if (forbidden) {
    if (traits.includes(forbidden) || weapon.runes.some((existing) => runeBaseName(existing).toLowerCase() === forbidden)) return false
  }
  if (withoutDisrupting && weapon.runes.some((existing) => runeBaseName(existing) === 'Disrupting')) return false
  if (weapon.runes.some((existing) => {
    const existingEntry = runeContent(entries, existing)
    return String(existingEntry?.data.usage).toLowerCase().replace(/\s+/g, ' ').includes(`without a ${name.toLowerCase()} rune`)
  })) return false
  return true
}

const eligibleWeaponRuneCache = new WeakMap<ContentEntry[], Map<string, ReturnType<typeof propertyRunes>>>()
export function eligibleWeaponRunes(entries: ContentEntry[], weapon: OwnedWeapon) {
  let cache = eligibleWeaponRuneCache.get(entries)
  if (!cache) eligibleWeaponRuneCache.set(entries, cache = new Map())
  const key = JSON.stringify([weapon.id, weapon.name, weapon.runes])
  const cached = cache.get(key)
  if (cached) return [...cached]
  const forms = [...combinationForms(entries, weapon.name)]
  if (PLAYING_CARD_WEAPONS.some(card => card.id === weapon.id)) {
    forms.push(...PLAYING_CARD_WEAPONS.flatMap(card => {
      const entry = weaponEntry(entries, card.name)
      return entry ? [entry] : []
    }))
  }
  const variants = [weapon, ...forms.map(form => ({ ...weapon, name: form.name }))].map(variant => {
    const entry = weaponEntry(entries, variant.name, variant.id)
    return { weapon: variant, entry, details: entry && weaponRuneDetails(entries, entry) }
  })
  const selectedFamilies = new Set(weapon.runes.map(runeBaseName))
  const result = propertyRunes(entries, 'Weapon').filter(rune =>
    (!selectedFamilies.size || !selectedFamilies.has(runeBaseName(rune.name)))
    && variants.some(variant => weaponRuneAppliesToEntry(entries, variant.weapon, rune.name, variant.entry, variant.details)))
  if (cache.size >= 256) cache.delete(cache.keys().next().value!)
  cache.set(key, result)
  return [...result]
}

const handwrapRuneCache = new WeakMap<ContentEntry[], Map<string, ReturnType<typeof propertyRunes>>>()
export function handwrapRuneOptions(c: Character, entries: ContentEntry[]) {
  const unarmed = [
    ...SUPPLEMENTAL_WEAPONS.filter((entry) => weaponCategory(entry) === 'Unarmed')
      .map((entry) => ({ id: entry.id, name: entry.name, potency: 0, striking: 0, runes: [] })),
    ...ownedWeapons(c, entries).filter((weapon) => weaponCategory(weaponEntry(entries, weapon.name)) === 'Unarmed'),
  ]
  const handwrapRunes = effectiveHandwraps(c, entries)?.runes ?? []
  const key = JSON.stringify([unarmed.map(weapon => [weapon.id, weapon.name, weapon.runes]), handwrapRunes])
  let cache = handwrapRuneCache.get(entries)
  if (!cache) handwrapRuneCache.set(entries, cache = new Map())
  const cached = cache.get(key)
  if (cached) return cached
  const available = new Set(unarmed.flatMap((weapon) =>
    eligibleWeaponRunes(entries, { ...weapon, runes: handwrapRunes }).map((rune) => rune.name)))
  const result = propertyRunes(entries, 'Weapon')
    .filter((rune) => available.has(rune.name) && !['Impactful', 'Hooked'].includes(runeBaseName(rune.name)))
  cache.set(key, result)
  return result
}

export function canBeLivingWeapon(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  return weapon.id !== OVERSIZED_THROW.id && weapon.id !== GAUNTLET.id && weapon.name !== HAFT_STRIKER_WEAPON.name
    && !PLAYING_CARD_WEAPONS.some(card => card.id === weapon.id)
    && activeFeatsNamed(c, 'Living Weapon').some(feat => feat.type !== 'Ancestry Feat') && weaponCategory(entry) !== 'Unarmed'
    && !entry?.traits.some((trait) => /^free[- ]hand$/i.test(trait.trim()))
}

export const DEVOTED_BLESSINGS = ['Blessed Armament', 'Blessed Shield', 'Blessed Swiftness'] as const

export function championBlessing(c: Character) {
  return c.blessing ?? c.feats.find((feat) => feat.name === 'Blessing of the Devoted')?.choice
    ?? (hasFeat(c, 'Blessed Armament') ? 'Blessed Armament' : undefined)
}

export function championBlessings(c: Character) {
  if (c.className !== 'Champion' || c.level < 3) return []
  const second = c.level >= 8 && hasFeat(c, 'Second Blessing')
  const third = second && c.level >= 16 && hasFeat(c, 'Third Blessing')
  return [...new Set([championBlessing(c),
    ...(second ? [c.feats.find((feat) => feat.name === 'Second Blessing')?.choice] : []),
    ...(third ? [c.feats.find((feat) => feat.name === 'Third Blessing')?.choice] : []),
  ].filter((name): name is string => !!name && DEVOTED_BLESSINGS.some((blessing) => blessing === name)))]
}

export function isFavoredWeapon(c: Character, entries: ContentEntry[], name: string) {
  const favored = deityFavoredWeapons(c, entries).map(weapon => weapon.toLowerCase())
  if (!favored.length) return false
  const entry = weaponEntry(entries, name)
  const base = entry?.data.named_weapon ? namedWeaponBaseName(entry) : name
  return favored.includes(base.replace(/ \(Animal Feature\)$/, '')
    .replace(/^(Shobhad Longrifle) \((?:Pathfinder|Starfinder)\)$/, '$1').toLowerCase())
}

export function deityFavoredWeapons(c: Character, entries: ContentEntry[]) {
  const value = c.deity?.trim().toLowerCase() === 'calistria' && getSettings().calistriaScorpionWhip
    ? 'Scorpion Whip' : byName(entries, 'deity', c.deity)?.data.favored_weapon
  return tokens(value).flatMap(weapon => weapon.split(/\s+or\s+/i)).map(weapon => weapon.trim()).filter(Boolean)
}

export function emblazonWeaponBenefit(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  if (!c.systems.includes('pf2e') || !activeFeatsNamed(c, 'Emblazon Armament').length
    || !isFavoredWeapon(c, entries, weapon.name)) return undefined
  const favored = c.weapons?.filter(candidate => isFavoredWeapon(c, entries, candidate.name)) ?? []
  const first = favored.find(candidate => weaponHeld(c, entries, candidate)) ?? favored[0]
  if (first && first.id !== weapon.id) return undefined
  const energyFeat = activeFeatsNamed(c, 'Emblazon Energy')[0]
  if (!energyFeat) return { type: 'normal' as const }
  const types = ['Acid', 'Cold', 'Electricity', 'Fire', 'Sonic']
  const domainTypes = new Set(c.feats.flatMap(feat => featTakenLevel(feat) <= c.level && feat.choice && DOMAIN_FEATS.includes(feat.name)
    ? domainFeatSpells(c, entries, feat.name, feat.choice).flatMap(spell => spell.traits.filter(trait => types.includes(trait))) : []))
  const choice = energyFeat.choice ?? (domainTypes.size === 1 ? [...domainTypes][0] : 'Normal')
  if (!types.includes(choice)) return { type: 'normal' as const }
  return { type: 'energy' as const, energy: choice.toLowerCase(), die: domainTypes.has(choice) ? 6 : 4 }
}

function isDeadlySimplicityWeapon(c: Character, entries: ContentEntry[], entry?: ContentEntry) {
  if (!entry || !isFavoredWeapon(c, entries, entry.name)) return false
  const category = weaponCategory(entry)
  return category === 'Unarmed' || category === 'Simple' && weaponRanks(c, entries).Simple >= 1
}

const vindicatorDeadlySimplicityCache = new WeakMap<Character, WeakMap<ContentEntry[], boolean>>()
function vindicatorDeadlySimplicity(c: Character, entries: ContentEntry[]) {
  if (!isVindicator(c, entries) && !isBattleHarbinger(c, entries) || !c.deity) return false
  let cached = vindicatorDeadlySimplicityCache.get(c)
  if (!cached) {
    cached = new WeakMap()
    vindicatorDeadlySimplicityCache.set(c, cached)
  }
  const result = cached.get(entries)
  if (result !== undefined) return result
  const granted = [...entries, ...SUPPLEMENTAL_WEAPONS].some(entry => {
    if (entry.kind !== 'weapon' || entry.deleted || !entry.systems.includes('pf2e')
      || !isDeadlySimplicityWeapon(c, entries, entry)) return false
    const die = /(?:\d+)?d(\d+)/i.exec(String(entry.data.damage ?? ''))
    return !!die && Number(die[1]) < 6
  })
  cached.set(entries, granted)
  return granted
}

export function blessedArmamentTargets(c: Character, entries: ContentEntry[]) {
  const favored = ownedWeapons(c, entries).filter((weapon) => isFavoredWeapon(c, entries, weapon.name))
  const manufactured = favored.filter((weapon) => weapon.id !== OVERSIZED_THROW.id && weaponCategory(weaponEntry(entries, weapon.name)) !== 'Unarmed')
  const handwraps = effectiveHandwraps(c, entries)
  return [...manufactured, ...(handwraps && favored.some((weapon) => weaponCategory(weaponEntry(entries, weapon.name)) === 'Unarmed')
    ? [{ id: HANDWRAPS.id, name: HANDWRAPS.name, ...handwraps }] : [])]
}

export function blessedArmamentTarget(c: Character, entries: ContentEntry[]) {
  const targets = blessedArmamentTargets(c, entries)
  return targets.find((weapon) => weapon.id === c.blessedArmament?.weaponId) ?? targets[0]
}

export function deitySanctification(c: Character, entries: ContentEntry[]) {
  const deity = byName(entries, 'deity', c.deity)
  const options = tokens(deity?.data.sanctification).flatMap((value): NonNullable<Character['sanctification']>[] =>
    value.toLowerCase() === 'holy' ? ['Holy'] : value.toLowerCase() === 'unholy' ? ['Unholy'] : [])
  const required = deity?.data.sanctification_required === true && options.length === 1 ? options[0] : undefined
  const dedicationChoice = c.className === 'Cleric' || c.className === 'Champion' ? undefined
    : activeFeatsNamed(c, 'Cleric Dedication').find(feat => feat.choice && options.some(option => option === feat.choice))?.choice
  const selected = required ?? (c.sanctification && options.includes(c.sanctification) ? c.sanctification
    : options.find(option => option === dedicationChoice))
  return { options, required, selected }
}

function hasFavoredWeaponProgression(c: Character, entries: ContentEntry[]) {
  return isVindicator(c, entries) || rogueRackets(c, entries).includes('Avenger')
}

function withFavoredWeaponProgression(c: Character, entries: ContentEntry[], weapon: OwnedWeapon): OwnedWeapon {
  if (!hasFavoredWeaponProgression(c, entries) || !isFavoredWeapon(c, entries, weapon.name)) return weapon
  if (weaponEntry(entries, weapon.name, weapon.id)?.data.named_weapon_source === 'Spiral Athame') return weapon
  if (c.deity === 'Sarenrae' && rogueRackets(c, entries).includes('Avenger')
    && weapon.name === "South Wind's Scorch Song") return weapon
  const sanctification = deitySanctification(c, entries).selected
  if (!sanctification || c.level < 11) return weapon
  if (rogueRackets(c, entries).includes('Avenger')) return { ...weapon, material: 'Orichalcum' }
  const runes = weapon.runes.filter(rune => !['Astral', 'Holy', 'Unholy'].includes(runeBaseName(rune)))
  return { ...weapon, material: 'Orichalcum',
    runes: [...runes, sanctification, c.level >= 15 ? 'Astral (Greater)' : 'Astral'] }
}

export function blessedArmamentRuneOptions(c: Character, entries: ContentEntry[] = []) {
  const options = ['Fearsome', 'Ghost Touch', 'Returning', 'Shifting', 'Vitalizing']
  const radiant = c.level >= 10 && hasFeat(c, 'Radiant Armament')
  const sanctification = deitySanctification(c, entries).selected
  if (radiant) options.push('Astral', 'Brilliant', ...(sanctification ? [sanctification] : []))
  if (c.level >= 20 && hasFeat(c, 'Armament Paragon')) {
    options.push('Animated', 'Fearsome (Greater)', 'Grievous', 'Keen', 'Vitalizing (Greater)')
    if (radiant) options.push('Astral (Greater)', 'Brilliant (Greater)')
  }
  return options.sort((a, b) => a.localeCompare(b))
}

export function isBlessedArmament(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  if (weapon.id === OVERSIZED_THROW.id || !championBlessings(c).includes('Blessed Armament')
    || !isFavoredWeapon(c, entries, weapon.name)) return false
  const targetId = blessedArmamentTarget(c, entries)?.id ?? c.blessedArmament?.weaponId
  return targetId === weapon.id
    || !!effectiveHandwraps(c, entries) && targetId === HANDWRAPS.id && weaponCategory(weaponEntry(entries, weapon.name)) === 'Unarmed'
}

export function blessedArmamentRune(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  const rune = c.blessedArmament?.rune
  if (!rune || !isBlessedArmament(c, entries, weapon) || !blessedArmamentRuneOptions(c, entries).includes(runeName(rune))) return undefined
  if (weapon.runes.some((existing) => runeBaseName(existing) === runeBaseName(rune)) || !weaponRuneApplies(entries, weapon, rune)) return undefined
  return runeName(rune)
}

function withBlessedArmament(c: Character, entries: ContentEntry[], weapon: OwnedWeapon): OwnedWeapon {
  const rune = blessedArmamentRune(c, entries, weapon)
  return rune ? { ...weapon, runes: [...weapon.runes, rune] } : weapon
}

function withIruxiSpiritStrike(c: Character, weapon: OwnedWeapon): OwnedWeapon {
  return c.ancestry === 'Lizardfolk' && activeFeatsNamed(c, 'Iruxi Spirit Strike').length > 0
    && !weapon.runes.some(rune => runeBaseName(rune) === 'Astral')
    ? { ...weapon, runes: [...weapon.runes, c.level >= 15 ? 'Astral (Greater)' : 'Astral'] } : weapon
}

export function livingWeaponRunes(weapon: OwnedWeapon) {
  return [...weapon.runes.filter((rune) => runeName(rune) !== 'Shifting').slice(0, maxPropertyRunes(weapon.potency)), 'Shifting']
}

export function livingWeaponEnhancements(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  const source = c.livingWeaponEnhancements
    ?? carriedWeapons(c, entries).find((candidate) => candidate.livingWeapon && canBeLivingWeapon(c, entries, candidate))
    ?? weapon
  const automatic = activeFeatsNamed(c, 'Living Weapon').some(feat => feat.type !== 'Ancestry Feat') ? automaticWeaponFundamentals(c.level) : { potency: 0, striking: 0 }
  return { potency: Math.max(source.potency, automatic.potency), striking: Math.max(source.striking, automatic.striking), runes: source.runes }
}

export const automaticWeaponFundamentals = (level: number) => ({
  potency: [2, 10, 16].filter((at) => level >= at).length,
  striking: [4, 12, 19].filter((at) => level >= at).length,
})

export function automaticHardlightGrade(level: number): HardlightGrade {
  const automatic = automaticWeaponFundamentals(level)
  return (Object.keys(HARDLIGHT_GRADES) as HardlightGrade[]).reduce<HardlightGrade>((best, grade) => {
    const stats = HARDLIGHT_GRADES[grade]
    return stats.potency <= automatic.potency && stats.striking <= automatic.striking ? grade : best
  }, 'Commercial')
}

export function classHandwrapKind(c: Character, entries: ContentEntry[] = []): 'mighty' | 'hardlight' | undefined {
  if (!c.className) return undefined
  const klass = byName(entries, 'class', c.className)
  if (klass?.deleted) return undefined
  const systems = klass ? klass.systems.filter(system => c.systems.includes(system)) : c.systems
  return systems.length === 1 ? systems[0] === 'sf2e' ? 'hardlight' : 'mighty' : undefined
}

export function effectiveHandwraps(c: Character, entries: ContentEntry[] = []): Character['handwraps'] {
  const kind = classHandwrapKind(c, entries)
  const handwraps: Character['handwraps'] = c.handwraps ?? (kind
    ? { potency: 0, striking: 0, runes: [], kind: kind === 'hardlight' ? 'hardlight' : undefined }
    : undefined)
  if (!handwraps) return undefined
  if (handwraps.kind === 'hardlight') {
    const grades = Object.keys(HARDLIGHT_GRADES) as HardlightGrade[]
    const grade = grades[Math.max(grades.indexOf(handwraps.grade ?? 'Commercial'), grades.indexOf(automaticHardlightGrade(c.level)))]
    const { potency, striking } = HARDLIGHT_GRADES[grade]
    return { ...handwraps, grade, potency, striking }
  }
  const automatic = automaticWeaponFundamentals(c.level)
  const potency = Math.max(handwraps.potency, automatic.potency)
  const mutagenist = c.systems.includes('pf2e') && c.className === 'Alchemist' && c.level >= 1
    && selectedSubclass(c, entries) === 'Mutagenist'
  const free = [...(potency >= 2 ? ['Grappling'] : []), ...(potency >= 3
    ? [mutagenist ? c.level >= 15 ? 'Corrosive (Greater)' : 'Corrosive' : 'Shoving'] : [])]
  const runeLimit = maxPropertyRunes(potency, 'Orichalcum')
  const savedRunes = upgradeRunes(entries, 'Weapon', handwraps.runes, c.level)
  const runes = free.length
    ? [...free, ...savedRunes.filter(rune => !free.some(fixed => runeBaseName(fixed) === runeBaseName(rune))
      && !(mutagenist && potency >= 3 && runeBaseName(rune) === 'Shoving'))].slice(0, runeLimit)
    : savedRunes
  return { ...handwraps, material: 'Orichalcum', potency, striking: Math.max(handwraps.striking, automatic.striking), runes }
}

export function canBeVerdantWeapon(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  return weapon.id !== OVERSIZED_THROW.id && weapon.name !== HAFT_STRIKER_WEAPON.name
    && !PLAYING_CARD_WEAPONS.some(card => card.id === weapon.id)
    && weaponCategory(weaponEntry(entries, weapon.name)) !== 'Unarmed'
    && c.feats.some((feat) => featTakenLevel(feat) <= c.level && ['Verdant Weapon', 'Verdant Weapon Jousting'].includes(feat.name))
}

export function canBeOsteoArmament(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  if (!c.systems.includes('pf2e') || c.level < 4 || !activeFeatsNamed(c, 'Osteo Armaments').length
    || weapon.attachedTo || shieldAttachmentSource(c, weapon)
    || weapon.id === OVERSIZED_THROW.id || weapon.name === HAFT_STRIKER_WEAPON.name
    || PLAYING_CARD_WEAPONS.some(card => card.id === weapon.id)) return false
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  return !!entry && entry.systems.includes('pf2e') && weaponCategory(entry) !== 'Unarmed'
    && !usesWeaponUpgrades(entry) && weaponTraining(c, entries, weapon, entry).rank > 0
}

export function osteoArmamentRune(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  return weapon.osteoArmament && c.level >= 8 && canBeOsteoArmament(c, entries, weapon)
    ? c.level >= 15 || weapon.runes.some(rune => runeName(rune) === 'Decaying (Greater)') ? 'Decaying (Greater)' : 'Decaying'
    : undefined
}

export function barbarianInstinct(c: Character, entries: ContentEntry[]) {
  return c.className === 'Barbarian' && c.systems.includes('pf2e') && c.level >= 1
    ? selectedSubclass(c, entries)?.replace(/\s+Instinct$/i, '').trim().toLowerCase() : undefined
}

export const isGiantInstinct = (c: Character, entries: ContentEntry[]) => barbarianInstinct(c, entries) === 'giant'

export function elementalRageType(c: Character, entries: ContentEntry[]) {
  if (barbarianInstinct(c, entries) !== 'elemental' || !c.barbarianElement) return undefined
  const element = ELEMENTAL_INSTINCTS[c.barbarianElement]
  if (!element || !element.damage.some(damage => damage === c.elementalDamage)) return undefined
  const evolution = activeFeatsNamed(c, 'Elemental Evolution')[0]?.choice?.toLowerCase()
  return c.elementalUseEvolution && evolution && evolution !== c.elementalDamage
    && [...element.damage, element.evolution].some(damage => damage === evolution) ? evolution : c.elementalDamage
}

export function canUseGiantStature(c: Character, entries: ContentEntry[]) {
  const naturalSize = String(activeBattleForm(c, entries)?.size ?? characterSize(c, entries)).toLowerCase()
  return !!c.raging && !!activeFeatsNamed(c, "Giant's Stature").length && !activeFeatsNamed(c, "Jotun's Heart").length
    && ['tiny', 'small', 'medium'].includes(naturalSize)
}

export function giantStatureSize(c: Character, entries: ContentEntry[]) {
  if (!canUseGiantStature(c, entries) || isFeatEffectActive(c, 'Verdant Metamorphosis')) return undefined
  if (c.giantStature === 'Large') return 'Large'
  if (c.giantStature === 'Huge' && activeFeatsNamed(c, "Titan's Stature").length) return 'Huge'
  return undefined
}

export function giantStatureChange(c: Character, size: Character['giantStature']): Partial<Character> {
  return { giantStature: size, ...(size ? {
    dragonTransformation: undefined, animalRageForm: false,
    armors: withoutSnakeSwarm(c),
    activeSpells: (c.activeSpells ?? []).filter(spell => !BATTLE_FORM_SPELLS.has(spell)),
    activeFeatEffects: (c.activeFeatEffects ?? []).filter(effect => effect !== 'Verdant Metamorphosis'),
  } : {}) }
}

export function canBeGiantWeapon(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  const entry = weaponEntry(entries, weapon.name)
  return isGiantInstinct(c, entries) && !!entry && entry.systems.includes('pf2e')
    && !weapon.attachedTo && !shieldAttachmentSource(c, weapon) && !usesWeaponUpgrades(entry)
    && weapon.id !== OVERSIZED_THROW.id && weapon.name !== HAFT_STRIKER_WEAPON.name
    && !PLAYING_CARD_WEAPONS.some(card => card.id === weapon.id)
    && weaponCategory(entry) !== 'Unarmed'
    && !entry.traits.some(trait => /^free[- ]hand$/i.test(trait.trim()))
}

export function giantWeaponOptions(c: Character, entries: ContentEntry[]) {
  return ownedWeapons(withoutBattleForm(c), entries)
    .filter(weapon => canBeGiantWeapon(c, entries, weapon) && weaponEquipped(c, entries, weapon))
}

export function selectedGiantWeaponId(c: Character, entries: ContentEntry[]) {
  if (c.giantWeaponId) return c.giantWeaponId
  const options = giantWeaponOptions(c, entries)
  return options.length === 1 ? options[0].id : undefined
}

export const isGiantWeapon = (c: Character, entries: ContentEntry[], weapon: OwnedWeapon) =>
  canBeGiantWeapon(c, entries, weapon) && selectedGiantWeaponId(c, entries) === weapon.id

export function giantRageEnlargesWeapon(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  return getSettings().giantRageAllWeapons && !!c.raging && isGiantInstinct(c, entries)
    && !!entry && entry.systems.includes('pf2e') && weaponCategory(entry) !== 'Unarmed'
    && !entry.traits.some(trait => /^unarmed$/i.test(trait.trim()))
}

const countsAsGiantWeapon = (c: Character, entries: ContentEntry[], weapon: OwnedWeapon) =>
  isGiantWeapon(c, entries, weapon) || giantRageEnlargesWeapon(c, entries, weapon) || isGiantInstinct(c, entries)
    && weaponEntry(entries, weapon.name)?.data.named_weapon_source === 'Ridill'

export function enlargedChassisSize(c: Character, entries: ContentEntry[]) {
  if (!c.systems.includes('pf2e') || !activeFeatsNamed(c, 'Enlarged Chassis').length) return undefined
  return ['tiny', 'small', 'medium'].includes(String(characterSize(c, entries)).toLowerCase()) ? 'Large' : undefined
}

export function scionTransformationActive(c: Character) {
  return c.systems.includes('pf2e') && activeFeatsNamed(c, 'Scion Transformation').length > 0
}

export function giantClumsySource(c: Character, entries: ContentEntry[]) {
  if (giantStatureSize(c, entries)) return "Giant's Stature"
  if (scionTransformationActive(c)) return 'Scion Transformation'
  return enlargedChassisSize(c, entries) && !isGiantInstinct(c, entries) ? 'Enlarged Chassis' : 'Giant Instinct'
}

export function giantWeaponClumsy(c: Character, entries: ContentEntry[]) {
  return giantStatureSize(c, entries) || enlargedChassisSize(c, entries) || scionTransformationActive(c)
    || isGiantInstinct(c, entries) && ownedWeapons(c, entries).some(weapon =>
    countsAsGiantWeapon(c, entries, weapon) && weaponEquipped(c, entries, weapon)) ? 1 : 0
}

function giantWeaponSize(c: Character, entries: ContentEntry[]): NonNullable<OwnedWeapon['size']> {
  const size = String(giantStatureSize(c, entries) ?? characterSize(c, entries)).toLowerCase()
  return size === 'tiny' ? 'Small' : size === 'small' ? 'Medium' : size === 'large' ? 'Huge'
    : size === 'huge' || size === 'gargantuan' ? 'Gargantuan' : 'Large'
}

function rageDamageBonus(c: Character, entries: ContentEntry[], weapon: OwnedWeapon, traits: string[], ranged: boolean) {
  if (!c.raging || !c.systems.includes('pf2e') || c.level < 1
    || c.className !== 'Barbarian' && !activeFeatsNamed(c, 'Barbarian Dedication').length) return 0
  if (ranged && (!traits.some(trait => /^thrown\b/.test(trait))
    || !activeFeatsNamed(c, 'Raging Thrower').length)) return 0
  const instinct = barbarianInstinct(c, entries)
  const stage = c.level >= 15 ? 2 : c.level >= 7 ? 1 : 0
  const value = instinct === 'giant' && countsAsGiantWeapon(c, entries, weapon) ? [6, 10, 18][stage]
    : instinct === 'animal' && bestialWeapon(weapon.id) ? [2, 5, 12][stage]
    : instinct === 'dragon' && c.draconicRage && c.barbarianDragon && DRAGON_INSTINCTS[c.barbarianDragon] ? [4, 8, 16][stage]
    : instinct === 'elemental' && elementalRageType(c, entries) ? [4, 6, 12][stage]
    : (instinct === 'spirit' && c.spiritRage || instinct === 'superstition') ? [3, 7, 13][stage]
    : instinct === 'fury' ? [3, 7, 13][stage]
    : instinct === 'bloodrager' ? [2, 4, 8][stage] : 2
  return traits.includes('agile') ? Math.floor(value / 2) : value
}

export function thrashDamage(c: Character, entries: ContentEntry[]) {
  const rank = weaponRanks(c, entries).Unarmed
  const features = classFeatures(entries, c).map(feature => feature.name.toLowerCase())
  const specialization = rank >= 2 && (c.className === 'Barbarian' && c.level >= 7 || features.includes('weapon specialization'))
    ? rank * (c.className === 'Barbarian' && c.level >= 15 || features.includes('greater weapon specialization') ? 2 : 1) : 0
  const fist: OwnedWeapon = { id: FIST.id, name: FIST.name, potency: 0, striking: 0, runes: [] }
  return Math.max(0, abilityMod(c.abilities.str) + specialization + rageDamageBonus(c, entries, fist, [], false))
}

export function hasWeaponInnovation(c: Character, entries: ContentEntry[]) {
  return c.systems.includes('pf2e') && (c.className === 'Inventor' && selectedSubclass(c, entries) === 'Weapon'
    || activeFeatsNamed(c, 'Inventor Dedication').some(feat => feat.choice === 'Weapon')
    || c.className === 'Inventor' && ['Second Innovation', 'Third Innovation']
      .some(name => activeFeatsNamed(c, name).some(feat => feat.choice === 'Weapon')))
}

export function canBeWeaponInnovation(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  if (!hasWeaponInnovation(c, entries) || weapon.id === OVERSIZED_THROW.id || weapon.name === HAFT_STRIKER_WEAPON.name
    || PLAYING_CARD_WEAPONS.some(card => card.id === weapon.id)) return false
  const entry = weaponEntry(entries, weapon.name)
  if (!entry || entry.level !== 0 || !entry.systems.includes('pf2e') || weaponCategory(entry) === 'Unarmed') return false
  return contentAccessGranted(c, entry)
    || !!c.gearAccessOverrides?.includes(entry.id) || weaponAccessSources(c, entries, entry).length > 0
}

export function hasAutomaticWeaponFundamentals(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  return c.systems.includes('pf2e') && !!entry?.systems.includes('pf2e')
      && !entry.data.alchemical_bomb
      && weaponCategory(entry) !== 'Unarmed' && !usesWeaponUpgrades(entry)
      && !BATTLE_FORM_WEAPONS.some(form => form.id === weapon.id)
      && weapon.id !== OVERSIZED_THROW.id && weapon.name !== SHIELD_BASH.name
      && weapon.name !== HAFT_STRIKER_WEAPON.name
    || !!shieldAttachmentSource(c, weapon) && weapon.name !== SHIELD_BASH.name
    || ["Hunter's Dawn", "Clear Cutter's Hatchet", 'Fungicidal Hatchet', 'Bloody Fang', 'Blade of the Black Sovereign', ...ELEMENTAL_GAUNTLET_SOURCES].includes(String(weaponEntry(entries, weapon.name, weapon.id)?.data.named_weapon_source))
    || weapon.name === 'Bladed Gauntlet' && !!armorGauntlet(c, entries)?.locked
    || deityWeapon(c, entries)?.id === weapon.id
    || isGrantedDwarfClanWeapon(c, entries, weapon)
    || c.systems.includes('pf2e') && [CLAN_DAGGER.name, CLAN_DAGGER_DEXTERITY.name, CLAN_PISTOL.name].includes(weapon.name)
    || !!weapon.livingWeapon && canBeLivingWeapon(c, entries, weapon)
    || !!weapon.verdantWeapon && canBeVerdantWeapon(c, entries, weapon)
    || !!weapon.osteoArmament && canBeOsteoArmament(c, entries, weapon)
    || isGiantWeapon(c, entries, weapon)
    || !!weapon.inventorInnovation && canBeWeaponInnovation(c, entries, weapon)
    || PLAYING_CARD_WEAPONS.some(card => card.id === weapon.id) && activeFeatsNamed(c, "Fane's Fourberie").length > 0
}

export const SOLARIAN_CRYSTAL_WEAPON_IDS = ['sf2e:solarian:solar-weapon', 'sf2e:solarian:twin-weapon', 'sf2e:solarian:flare']
export const isSolarianCrystalWeapon = (weapon: { id: string }) => SOLARIAN_CRYSTAL_WEAPON_IDS.includes(weapon.id)

export function solarianOrbitalCrystals(c: Character, weapon?: OwnedWeapon) {
  if (c.solarianOrbitalCrystals) return c.solarianOrbitalCrystals
  return [...new Set([...(c.weapons ?? []).filter(isSolarianCrystalWeapon).flatMap(item => item.upgrades ?? []),
    ...(weapon?.upgrades ?? [])])]
}

// Core solarian crystals scale like weapon grades: Commercial, Tactical, then Advanced.
export function solarianCoreCrystals(level: number) {
  const grade = (levels: number[]) => ['Commercial', 'Tactical', 'Advanced'][levels.filter(at => level >= at).length - 1]
  const potency = [2, 10, 16].filter(at => level >= at).length
  const striking = [4, 12, 19].filter(at => level >= at).length
  return { potency, striking, potencyGrade: grade([2, 10, 16]), strikingGrade: grade([4, 12, 19]) }
}

export function augmentationUpgradeSlots(c: Character, entry?: ContentEntry) {
  const family = String(entry?.data.augmentation ?? '').toLowerCase().replace(/ twin \d$/, '')
  if (!family) return undefined
  const grades = ['commercial', 'tactical', 'advanced', 'superior']
  const twin = / twin ([12])$/.exec(String(entry?.data.augmentation ?? '').toLowerCase())
  const item = (c.augmentations ?? []).filter(candidate => augmentationFamily(candidate.name) === family)[twin ? Number(twin[1]) - 1 : 0]
  const grade = grades.findIndex(name => item?.name.toLowerCase().includes(`(${name})`))
  return Math.min(4, Math.max(0, grade) + 1)
}

export function usesWeaponUpgrades(entry?: ContentEntry) {
  return !!entry?.systems.includes('sf2e') && (entry.traits.some(trait => /^(?:tech|analog)$/i.test(trait.trim()))
    || !!entry.data.augmentation
    || typeof entry.data.upgrade_slots === 'number' && weaponCategory(entry) !== 'Unarmed'
    || /^Shobhad Longrifle(?: \(Starfinder\))?$/.test(entry.name))
}

export function raptorialEdgeImproved(c: Character, weapon: OwnedWeapon) {
  return !!weapon.raptorialImproved || getSettings().automaticSfWeaponUpgrades && c.level >= 15
}

function automaticUpgradeEntries(c: Character, entries: ContentEntry[], upgrades: string[]) {
  if (!getSettings().automaticSfWeaponUpgrades || !c.systems.includes('sf2e')) return []
  return upgrades.flatMap(base => {
    const gradePattern = new RegExp(` \\((?:${SF_UPGRADE_GRADES})\\)$`, 'i')
    const candidates = entries.filter(candidate => candidate.kind === 'item' && !candidate.deleted
      && candidate.systems.includes('sf2e') && candidate.data.item_subcategory === 'Weapon Upgrades'
      && (candidate.name === base || candidate.name.replace(gradePattern, '') === base)
      && candidate.level <= c.level)
      .sort((a, b) => b.level - a.level || Number(b.name.includes('(')) - Number(a.name.includes('(')))
    return candidates[0] ? [candidates[0]] : []
  })
}

export function automaticWeaponUpgrades(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  if (!entry) return []
  const name = entry.name.replace(/^(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) /i, '')
  const slarpPlasmaCaster = name.replace(/^SLARP /i, '') === 'Plasma Caster'
  const turretModule: Record<string, string> = {
    'Laser Beam': 'Flaming Module', Disintegrator: 'Acid Module', Thunderclap: 'Loudener',
    'Volt Thrower': 'Shock Module', 'Zero Emitter': 'Frost Module',
  }
  const turret = entry.id === 'mechanic:turret'
  const upgrades = turret ? [...(entry.data.turret_array === 'Plasma' ? ['Flaming Module', 'Shock Module', 'Glarecaster']
    : [turretModule[String(entry.data.turret_array)]].filter((module): module is string => !!module)), 'Boom Ripple']
    : entry.data.special_weapon_source === 'SLARP' || name === 'SLARP Rapid Laser Pistol' ? ["Smuggler's Grip", 'Flaming Module']
    : entry.data.special_weapon_source === 'Starday Night Special' ? ["Smuggler's Grip"]
    : ['Laser Rifle', 'Liminal Laser Rifle', 'Focus Rifle', 'Liminal Focus Rifle'].includes(name)
      ? ['Flaming Module', 'Glarecaster', "Sniper's Scope"]
    : name === 'Knife' ? ['Retrieval Boosters', "Smuggler's Grip", 'Fear Projector', 'Suppression Matrix']
    : name === 'Phase Cutlass' ? ["Smuggler's Grip", 'Entropic Destabilizer', 'Fear Projector', 'Suppression Matrix']
    : entry.data.special_weapon_source === 'Raptorial Edge' ? ["Smuggler's Grip", 'Fear Projector', 'Suppression Matrix']
    : name === 'Shuriken Drone' ? ['Retrieval Boosters']
    : name === 'Singing Spear' ? ['Retrieval Boosters', 'Loudener']
    : name === 'Battleglove' || name === 'Doshko' ? ['Suppression Matrix']
    : name === 'Crimson Claw' ? ['Flaming Module']
    : name === 'Shock Pad' || name === 'Shock Truncheon' ? ['Shock Module']
    : name === 'Plasma Sword' ? ['Flaming Module', 'Shock Module', 'Glarecaster']
    : name === 'Plasma Doshko' ? ['Flaming Module', 'Shock Module', 'Glarecaster', 'Suppression Matrix']
    : name === 'Plasma Array' ? ['Flaming Module', 'Shock Module', 'Glarecaster', 'Suppression Matrix']
    : name === 'Plasma Guide' || name === 'Liminal Plasma Guide' ? ['Flaming Module', 'Shock Module', 'Glarecaster', "Sniper's Scope"]
    : name === 'Plasma Caster' || slarpPlasmaCaster ? ["Smuggler's Grip", 'Flaming Module', 'Shock Module', 'Glarecaster']
    : name === 'Rotolaser' ? ['Flaming Module']
    : name === 'Pulse Gauntlet' ? ['Loudener']
    : /^Tail\s*Blade$/i.test(name) ? [c.className === 'Soldier' ? 'Suppression Matrix' : 'Wounding Module'] : []
  const automatic = automaticUpgradeEntries(c, entries, upgrades)
  const trimmed = name === 'Plasma Caster' || slarpPlasmaCaster || name === 'Plasma Guide' || name === 'Liminal Plasma Guide' || turret || name === 'Phase Cutlass' || !!entry.data.raptorial_edge
  if (!trimmed) return automatic
  const effective = effectiveWeapon(c, entries, weapon)
  const slots = weaponEntry(entries, effective.name, effective.id)?.data.upgrade_slots
  const saved = weapon.upgrades ?? []
  let remaining = typeof slots === 'number' ? Math.max(0, slots - (entry.data.raptorial_edge ? 1 : 0) - saved.length) : 0
  return automatic.filter(upgrade => {
    const base = upgrade.name.replace(/\s*\([^)]*\)$/, '')
    if (saved.some(id => entries.find(item => item.id === id)?.name.replace(/\s*\([^)]*\)$/, '') === base)) return true
    if (remaining <= 0) return false
    remaining--
    return true
  })
}

function mergeWeaponUpgrades(installed: ContentEntry[], automatic: ContentEntry[]) {
  for (const granted of automatic) {
    const base = granted.name.replace(/\s*\([^)]*\)$/, '')
    const index = installed.findIndex(item => item.name.replace(/\s*\([^)]*\)$/, '') === base)
    if (index < 0) installed.push(granted)
    else if (installed[index].level < granted.level) installed[index] = granted
  }
  return installed
}

export function installedHardlightUpgrades(c: Character, entries: ContentEntry[]) {
  const handwraps = effectiveHandwraps(c, entries)
  if (handwraps?.kind !== 'hardlight') return []
  const installed = (handwraps.upgrades ?? []).flatMap(id => {
    const upgrade = entries.find(candidate => candidate.id === id && !candidate.deleted && candidate.kind === 'item'
      && candidate.systems.includes('sf2e') && candidate.data.item_subcategory === 'Weapon Upgrades')
    return upgrade ? [upgrade] : []
  })
  const automatic = automaticUpgradeEntries(c, entries, ['Grappling Module', 'Shoving Module'])
  const slotNames = new Set([...installed, ...automatic].map(item => item.name.replace(/\s*\([^)]*\)$/, '')))
  const hasProtectionGrid = installed.some(item => item.name.replace(/\s*\([^)]*\)$/, '') === 'Protection Grid')
  const protectionGrid = (hasProtectionGrid || slotNames.size < HARDLIGHT_GRADES[handwraps.grade ?? 'Commercial'].upgrades)
    ? automaticUpgradeEntries(c, entries, ['Protection Grid']) : []
  return mergeWeaponUpgrades(installed, [...automatic, ...protectionGrid])
}

export function installedWeaponUpgrades(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  if (isSolarianCrystalWeapon(weapon)) {
    if (!c.systems.includes('sf2e')) return []
    const saved = solarianOrbitalCrystals(c, weapon)
    const capacity = solarianCoreCrystals(c.level).potency
    const installed = saved.flatMap(id => {
      const crystal = entries.find(candidate => candidate.id === id && !candidate.deleted && candidate.kind === 'item'
        && candidate.systems.includes('sf2e') && candidate.data.item_subcategory === 'Orbital Crystal')
      return crystal ? [crystal] : []
    }).slice(0, capacity)
    if (!getSettings().automaticSfWeaponUpgrades) return installed
    const attuned = c.solarianAttunement ?? 'Graviton'
    const names = ['Gluon', 'Quasar', ...(attuned === 'Photon' || attuned === 'Graviton' ? [attuned] : [])]
    let remaining = Math.max(0, capacity - saved.length)
    const automatic = names.flatMap(name => {
      const candidates = entries.filter(candidate => candidate.kind === 'item' && !candidate.deleted
        && candidate.systems.includes('sf2e') && candidate.data.item_subcategory === 'Orbital Crystal'
        && candidate.name.replace(/\s*\([^)]*\)$/, '') === name && candidate.level <= c.level)
        .sort((a, b) => b.level - a.level || Number(b.name.includes('(')) - Number(a.name.includes('(')))
      const crystal = candidates[0]
      if (!crystal) return []
      if (installed.some(item => item.name.replace(/\s*\([^)]*\)$/, '') === name)) return [crystal]
      if (!remaining) return []
      remaining--
      return [crystal]
    })
    return mergeWeaponUpgrades(installed, automatic)
  }
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  const unarmed = weaponCategory(entry) === 'Unarmed'
  if (unarmed && c.systems.includes('sf2e') && entry?.data.augmentation && !entry.data.mutagen) {
    const wraps = effectiveHandwraps(c, entries)
    const runes = wraps && wraps.kind !== 'hardlight' ? wraps.runes.map(runeName) : []
    const converted = [['Grappling', 'homebrew:grappling-module'], ['Shoving', 'homebrew:shoving-module']]
      .filter(([rune]) => runes.includes(rune))
      .flatMap(([, id]) => entries.filter(candidate => candidate.id === id && !candidate.deleted))
    const saved = (weapon.upgrades ?? []).flatMap(id => entries.filter(candidate => candidate.id === id && !candidate.deleted
      && candidate.kind === 'item' && candidate.data.item_subcategory === 'Weapon Upgrades'))
    const module = ({ 'laser eye': 'Flaming Module', 'venom spur': 'Radiation Module',
      'predator teeth': 'Wounding Module', 'vampiric teeth': 'Wounding Module', claws: 'Wounding Module', 'hook claws': 'Wounding Module',
      'bone blade': 'Wounding Module', 'bone blade twin 1': 'Wounding Module', 'bone blade twin 2': 'Wounding Module' } as Record<string, string>)[String(entry.data.augmentation).toLowerCase()]
    const laser = module && getSettings().automaticSfWeaponUpgrades
      ? entries.filter(candidate => candidate.kind === 'item' && !candidate.deleted && candidate.systems.includes('sf2e')
        && candidate.data.item_subcategory === 'Weapon Upgrades' && candidate.name.replace(/\s*\([^)]*\)$/, '') === module && candidate.level <= c.level)
        .sort((a, b) => b.level - a.level).slice(0, 1) : []
    const inherited = isRanged(entry) ? [] : installedHardlightUpgrades(c, entries).filter(upgrade =>
      /^(?:Grappling Module|Protection Grid|Shoving Module)$/.test(upgrade.name.replace(/\s*\([^)]*\)$/, '')))
    const merged = mergeWeaponUpgrades(saved, [...laser, ...(isRanged(entry) ? [] : converted), ...inherited])
    return String(entry.data.augmentation).toLowerCase() === 'venom spur'
      ? merged.slice(0, augmentationUpgradeSlots(c, entry)) : merged
  }
  if (unarmed) {
    const ysokiWounding = /^sf2e:ysoki:(?:fierce-)?jaws$/.test(weapon.id) && c.ancestry === 'Ysoki'
      ? automaticUpgradeEntries(c, entries, ['Wounding Module']) : []
    return mergeWeaponUpgrades(installedHardlightUpgrades(c, entries), ysokiWounding)
  }
  const corpsefolkInherited = isCorpsefolkKnife(weapon.id) && c.systems.includes('sf2e')
    && activeFeatsNamed(c, 'Partial Corpsefolk').length > 0 && weaponHeld(c, entries, weapon)
    ? installedHardlightUpgrades(c, entries) : []
  const inherited = isHardlightUpgradeInheritanceWeapon(entry)
    ? installedHardlightUpgrades(c, entries).filter(upgrade =>
      /^(?:Grappling Module|Protection Grid|Shoving Module)$/.test(upgrade.name.replace(/\s*\([^)]*\)$/, '')))
    : []
  const ids = usesWeaponUpgrades(entry) ? weapon.upgrades : undefined
  const installed = (ids ?? []).flatMap(id => {
    const upgrade = entries.find(candidate => candidate.id === id && !candidate.deleted && candidate.kind === 'item'
      && candidate.systems.includes('sf2e') && candidate.data.item_subcategory === 'Weapon Upgrades')
    return upgrade ? [upgrade] : []
  })
  return mergeWeaponUpgrades(installed, [...automaticWeaponUpgrades(c, entries, weapon), ...inherited, ...corpsefolkInherited])
}

const isBloodrager = (c: Character) => c.className === 'Barbarian'
  && (selectedClassArchetype(c)?.name === 'Bloodrager' || activeFeatsNamed(c, 'Bloodrager Dedication').length > 0)

export function scaleOfIgroonBoss(shield?: OwnedShield, weapon?: OwnedWeapon) {
  return getSettings().scaleIgroonBoss && !!shield && isScaleOfIgroonShield(shield.name)
    && /^shield boss$/i.test(weapon?.name ?? '')
}

export function scaleOfIgroonSpikes(shield?: OwnedShield, weapon?: OwnedWeapon) {
  return getSettings().scaleIgroonSpikes && !!shield && isScaleOfIgroonShield(shield.name)
    && /^shield spikes$/i.test(weapon?.name ?? '')
}

export function scaleOfIgroonWeaponRunes(c: Character, shield?: OwnedShield, weapon?: OwnedWeapon) {
  if (!shield || !isScaleOfIgroonShield(shield.name) || !weapon || weapon.name === SHIELD_BASH.name) return []
  if (scaleOfIgroonSpikes(shield, weapon)) return ['Bloodthirsty', 'Grievous', 'Shoving', 'Wounding']
  if (scaleOfIgroonName(shield.name) === SCALE_OF_IGROON_KLAR) return [
    ...(c.level >= 5 ? ['Cunning'] : []),
    ...(c.level >= 7 ? [isBloodrager(c) ? 'Shoving' : 'Wounding'] : []),
    ...(c.level >= 9 ? ['Grievous'] : []),
    ...(scaleOfIgroonBoss(shield, weapon) ? ['Shockwave'] : []),
    ...(c.level >= 16 ? ['Bloodthirsty'] : []),
  ]
  return ['Shoving', 'Grievous', ...(c.level >= 10 ? [c.level >= 17 ? 'Impactful (Greater)' : 'Impactful'] : []),
    ...(scaleOfIgroonBoss(shield, weapon) ? ['Shockwave'] : [])]
}
export function sanguineKlarWeaponRunes(c: Character, shield?: OwnedShield, weapon?: OwnedWeapon) {
  return shield && isSanguineKlar(shield.name) && weapon?.name === KLAR_BLADE.name
    ? [...(isBloodrager(c) ? ['Shoving'] : ['Wounding']), 'Bloodthirsty',
      ...(getSettings().sanguineKlarKeen ? ['Keen'] : [])] : []
}
export function unifiedLegionWeaponRunes(c: Character, shield?: OwnedShield, weapon?: OwnedWeapon) {
  if (!c.systems.includes('pf2e') || !isUnifiedLegionShield(shield?.name)
    || weapon?.name !== 'Shield Boss' || !getSettings().unifiedLegionEnhancements) return []
  return [
    ...(c.level >= 9 ? ['Grievous'] : []),
    ...(c.level >= 10 ? [c.level >= 17 ? 'Impactful (Greater)' : 'Impactful'] : []),
    ...(c.level >= 13 ? ['Shockwave'] : []),
    ...(c.level >= 4 ? ['Shoving'] : []),
  ]
}

export function clanPistolRunes(c: Character, weapon: OwnedWeapon) {
  if (weapon.id !== DWARF_CLAN_PISTOL_ID || !activeFeatsNamed(c, 'Clan Pistol').length) return []
  return [
    ...(c.level >= 9 ? [c.level >= 16 ? 'Ashen (Greater)' : 'Ashen'] : []),
    ...(c.level >= 8 ? [c.level >= 15 ? 'Flaming (Greater)' : 'Flaming'] : []),
    ...(c.level >= 10 ? [c.level >= 17 ? 'Impactful (Greater)' : 'Impactful'] : []),
    ...(c.level >= 20 ? ['Impossible'] : []),
  ]
}

export function explosiveDogslicerRunes(c: Character, weapon: OwnedWeapon) {
  if (!c.systems.includes('pf2e') || !/^Explosive Dogslicer(?: \((?:Melee|Ranged)\))?$/i.test(weapon.name)) return []
  return [
    ...(c.level >= 8 ? [c.level >= 15 ? 'Flaming (Greater)' : 'Flaming'] : []),
    ...(c.level >= 9 ? [c.level >= 16 ? 'Ashen (Greater)' : 'Ashen'] : []),
    ...(c.level >= 10 ? ['Grievous'] : []),
    ...(c.level >= 20 ? ['Impossible'] : []),
  ]
}

export function combinationWeaponScaling(c: Character, weapon: OwnedWeapon) {
  return c.systems.includes('pf2e') && getSettings().combinationWeaponScaling
    && /^(?:Mace Multipistol|Hammer Multipistol|Hammer Gun)(?: \((?:Melee|Ranged)\))?$/i.test(weapon.name)
}

export function combinationWeaponRunes(c: Character, weapon: OwnedWeapon, entries: ContentEntry[]) {
  if (!combinationWeaponScaling(c, weapon)) return []
  const potency = Math.max(weapon.potency, automaticWeaponFundamentals(c.level).potency)
  const innovation = weapon.inventorInnovation && canBeWeaponInnovation(c, entries, weapon)
  const material = c.level >= 18 || innovation ? 'Orichalcum' : weapon.material
  const runeCapacity = innovation && hasWeaponRuneCapacity(c, weapon, weaponEntry(entries, weapon.name, weapon.id))
  return [
    ...(c.level >= 8 ? [c.level >= 15 ? 'Flaming (Greater)' : 'Flaming'] : []),
    ...(c.level >= 9 ? [c.level >= 16 ? 'Ashen (Greater)' : 'Ashen'] : []),
    ...(c.level >= 9 ? ['Grievous'] : []),
    ...(c.level >= 20 ? ['Impossible'] : []),
  ].slice(0, maxPropertyRunes(potency, material, runeCapacity))
}

export function earthbreakerRunes(c: Character, weapon: OwnedWeapon) {
  if (!c.systems.includes('pf2e') || !getSettings().earthbreakerScaling || !/^earthbreaker$/i.test(weapon.name)) return []
  const potency = Math.max(weapon.potency, automaticWeaponFundamentals(c.level).potency)
  const material = c.level >= 18 ? 'Orichalcum' : weapon.material
  return [
    ...(c.level >= 3 ? [c.level >= 9 ? 'Crushing (Greater)' : 'Crushing'] : []),
    ...(c.level >= 9 ? ['Grievous'] : []),
    ...(c.level >= 10 ? [c.level >= 17 ? 'Impactful (Greater)' : 'Impactful'] : []),
    ...(c.level >= 13 ? ['Shockwave'] : []),
  ].slice(0, maxPropertyRunes(potency, material))
}

export function wristLauncherRunes(c: Character, weapon: OwnedWeapon) {
  if (!c.systems.includes('pf2e') || !getSettings().wristLauncherScaling || !/^wrist launcher$/i.test(weapon.name)) return []
  const potency = Math.max(weapon.potency, automaticWeaponFundamentals(c.level).potency)
  const material = c.level >= 18 ? 'Orichalcum' : weapon.material
  return [
    ...(c.level >= 8 ? [c.level >= 15 ? 'Poison (Greater)' : 'Poison'] : []),
    ...(c.level >= 9 ? ['Grievous'] : []),
    ...(c.level >= 10 ? [c.level >= 17 ? 'Impactful (Greater)' : 'Impactful'] : []),
    ...(c.level >= 20 ? ['Impossible'] : []),
  ].slice(0, maxPropertyRunes(potency, material))
}

export function trickyPickRunes(c: Character, weapon: OwnedWeapon) {
  return c.systems.includes('pf2e') && getSettings().trickyPickEnhancements && /^tricky pick$/i.test(weapon.name)
    ? ['Wounding', 'Keen', 'Bloodthirsty', 'Impactful'] : []
}

export function kukriRunes(c: Character, weapon: OwnedWeapon) {
  return c.systems.includes('pf2e') && getSettings().kukriEnhancements && /^kukri$/i.test(weapon.name)
    ? kukriEnhancementRunes(c.level) : []
}

export function scimitarRunes(c: Character, weapon: OwnedWeapon) {
  if (!c.systems.includes('pf2e') || !getSettings().scimitarScaling
    || !/^(?:Scimitar|South Wind's Scorch Song)$/i.test(weapon.name)) return []
  const potency = Math.max(weapon.potency, automaticWeaponFundamentals(c.level).potency)
  const material = c.level >= 18 ? 'Orichalcum' : weapon.material
  return [...(c.level >= 8 ? [c.level >= 15 ? 'Flaming (Greater)' : 'Flaming'] : []),
    ...(c.level >= 9 ? [c.level >= 16 ? 'Ashen (Greater)' : 'Ashen', 'Grievous'] : []),
    ...(c.level >= 10 ? ['Serrating'] : [])].slice(0, maxPropertyRunes(potency, material))
}

export function aldoriDuelingSwordRunes(c: Character, weapon: OwnedWeapon) {
  if (!c.systems.includes('pf2e') || !getSettings().aldoriDuelingSwordScaling || !/^aldori dueling sword$/i.test(weapon.name)) return []
  const potency = Math.max(weapon.potency, automaticWeaponFundamentals(c.level).potency)
  const material = c.level >= 18 ? 'Orichalcum' : weapon.material
  return [...(c.level >= 7 ? ['Wounding'] : []), ...(c.level >= 10 ? ['Serrating'] : []),
    ...(c.level >= 13 ? ['Keen'] : []), ...(c.level >= 16 ? ['Bloodthirsty'] : [])]
    .slice(0, maxPropertyRunes(potency, material))
}

export function automaticAxeScaling(c: Character, weapon: OwnedWeapon) {
  if (!c.systems.includes('pf2e')) return false
  const settings = getSettings()
  return /^orc necksplitter$/i.test(weapon.name) && settings.necksplitterScaling
    || /^butchering axe$/i.test(weapon.name) && settings.butcheringAxeScaling
}

export function automaticAxeRunes(c: Character, weapon: OwnedWeapon) {
  if (!automaticAxeScaling(c, weapon)) return []
  const potency = Math.max(weapon.potency, automaticWeaponFundamentals(c.level).potency)
  const material = c.level >= 18 ? 'Orichalcum' : weapon.material
  return [...(c.level >= 9 && /^butchering axe$/i.test(weapon.name) ? ['Grievous'] : []), ...(c.level >= 10 ? ['Serrating'] : []),
    ...(/^orc necksplitter$/i.test(weapon.name) && c.level >= 7 && !isBloodrager(c) ? ['Wounding'] : []),
    ...(c.level >= 13 ? ['Keen'] : []),
    ...(c.level >= 16 ? ['Bloodthirsty'] : [])]
    .slice(0, maxPropertyRunes(potency, material))
}

export function shieldSpikesWoundingRunes(c: Character, weapon: OwnedWeapon, shield?: OwnedShield) {
  if (!c.systems.includes('pf2e') || !getSettings().shieldSpikesWounding || c.level < 7
    || !/^shield spikes$/i.test(weapon.name) || isBloodrager(c)) return []
  const reserved = scaleOfIgroonWeaponRunes(c, shield, weapon)
  if (reserved.some(rune => runeBaseName(rune) === 'Wounding')) return []
  const material = shield ? isScaleOfIgroonShield(shield.name) ? 'Orichalcum' : shield.material?.name : weapon.material
  const potency = Math.max(weapon.potency, automaticWeaponFundamentals(c.level).potency)
  return maxPropertyRunes(potency, material) > reserved.length ? ['Wounding'] : []
}

export function orcKnuckleDaggerRunes(c: Character, weapon: OwnedWeapon) {
  if (!c.systems.includes('pf2e') || !getSettings().orcKnuckleDagger
    || !/^orc knuckle dagger$/i.test(weapon.name)) return []
  const potency = Math.max(weapon.potency, automaticWeaponFundamentals(c.level).potency)
  const capacity = maxPropertyRunes(potency, c.level >= 18 ? 'Orichalcum' : weapon.material)
  return [...(c.level >= 9 ? ['Grievous'] : []),
    ...(c.level >= 7 && capacity >= 2 && !isBloodrager(c) ? ['Wounding'] : []),
    ...(c.level >= 13 ? ['Keen'] : []),
    ...(c.level >= 16 ? ['Bloodthirsty'] : [])].slice(0, capacity)
}

const weaponGradeCache = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
export function weaponGradeFamily(entry?: ContentEntry) {
  const family = entry?.data.weapon_grade_family ?? entry?.data.url
  return typeof family === 'string' ? family : undefined
}

function isHardlightInheritanceWeapon(entry?: ContentEntry) {
  const baseName = entry?.name.replace(/^(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) /i, '')
  return ['Crimson Claw', 'Pulse Gauntlet', 'Battleglove', 'Shock Pad'].includes(baseName ?? '')
}

function isHardlightUpgradeInheritanceWeapon(entry?: ContentEntry) {
  const baseName = entry?.name.replace(/^(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) /i, '')
  return isHardlightInheritanceWeapon(entry) || /^Tail\s*Blade$/i.test(baseName ?? '')
}

function weaponGrades(entries: ContentEntry[], family: string) {
  let groups = weaponGradeCache.get(entries)
  if (!groups) {
    groups = new Map()
    for (const entry of entries) {
      const key = weaponGradeFamily(entry)
      if (entry.kind !== 'weapon' || entry.deleted || !usesWeaponUpgrades(entry) || !key) continue
      const group = groups.get(key) ?? []
      group.push(entry)
      groups.set(key, group)
    }
    for (const group of groups.values()) group.sort((a, b) => b.level - a.level)
    weaponGradeCache.set(entries, groups)
  }
  return groups.get(family) ?? []
}

export const hasLimitedGauntletRunes = (weapon: Pick<OwnedWeapon, 'name'>, entry?: ContentEntry) =>
  /\bclawed gauntlet\)?$/i.test(weapon.name)
  || ['Skeletal Claw', 'Scalding Gauntlet'].includes(String(entry?.data.named_weapon_source ?? ''))

export function effectiveWeapon(c: Character, entries: ContentEntry[], weapon: OwnedWeapon, inheritHandwrapRunes = true): OwnedWeapon {
  const runes = upgradeRunes(entries, 'Weapon', weapon.runes, c.level)
  const effective = effectiveWeaponBase(c, entries, runes === weapon.runes ? weapon : { ...weapon, runes }, inheritHandwrapRunes)
  return isCorpsefolkCreatedWeapon(weapon.id) ? { ...effective, material: undefined } : effective
}
function effectiveWeaponBase(c: Character, entries: ContentEntry[], weapon: OwnedWeapon, inheritHandwrapRunes = true): OwnedWeapon {
  const selectedMaterial = weapon.material
  if (weapon.id === UNHOLY_PLATE_HORNS.id) return { ...weapon, potency: 2, striking: 0, runes: [], material: undefined }
  if (BATTLE_FORM_WEAPONS.some(entry => entry.id === weapon.id))
    return { ...weapon, potency: 0, striking: 0, runes: [], material: undefined }
  if (isCorpsefolkCreatedWeapon(weapon.id) && activeFeatsNamed(c, 'Partial Corpsefolk').length > 0
    && weaponHeld(c, entries, weapon)) {
    const wraps = effectiveHandwraps(c, entries)
    if (wraps) weapon = { ...weapon, potency: Math.max(weapon.potency, wraps.potency),
      striking: Math.max(weapon.striking, wraps.striking),
      runes: [...new Set([...weapon.runes, ...(wraps.kind === 'hardlight' ? [] : wraps.runes)])] }
  }
  if (hasFavoredWeaponProgression(c, entries) && isFavoredWeapon(c, entries, weapon.name))
    weapon = { ...weapon, material: 'Orichalcum' }
  const shield = shieldAttachmentSource(c, weapon)
  if (shield) {
    const generated = shield.id === 'granted-shield:hardwood'
    const material = scaleOfIgroonName(shield.name) === SCALE_OF_IGROON_KLAR ? 'Bone'
      : isUnifiedLegionShield(shield.name)
        ? unifiedLegionMaterial()
      : isScaleOfIgroonShield(shield.name) && weapon.name !== SHIELD_BASH.name ? 'Orichalcum' : generated
      ? /High-Grade/.test(shield.name) ? 'Duskwood (High-Grade)' : 'Duskwood (Standard-Grade)'
      : shieldAllowsUpgrades(shield) && !isSanguineKlar(shield.name) ? shield.material?.name : undefined
    if (weapon.name === SHIELD_BASH.name) return { ...weapon, material, potency: 0, striking: 0, runes: [] }
    const automatic = automaticWeaponFundamentals(c.level)
    if (isUnifiedLegionShield(shield.name)) return withBlessedArmament(c, entries, {
      ...weapon, material,
      ...(getSettings().unifiedLegionEnhancements ? automatic : { potency: 3, striking: 3 }),
      runes: unifiedLegionWeaponRunes(c, shield, weapon),
    })
    const granted = [...scaleOfIgroonWeaponRunes(c, shield, weapon), ...shieldSpikesWoundingRunes(c, weapon, shield),
      ...sanguineKlarWeaponRunes(c, shield, weapon)]
    const savedRunes = weapon.runes.filter(rune => !granted.some(grant => runeBaseName(grant) === runeBaseName(rune))
      && !(isSanguineKlar(shield.name) && weapon.name === KLAR_BLADE.name && isBloodrager(c) && runeBaseName(rune) === 'Wounding'))
    const runes = [...(scaleOfIgroonBoss(shield, weapon) || scaleOfIgroonSpikes(shield, weapon)
      ? savedRunes.slice(0, Math.max(0, 4 - granted.length)) : savedRunes),
      ...granted.map(rune => rune === 'Impactful' && weapon.runes.some(saved => runeName(saved) === 'Impactful (Greater)')
        ? 'Impactful (Greater)' : rune)]
    return withBlessedArmament(c, entries, { ...weapon, material,
      potency: Math.max(weapon.potency, automatic.potency, isSanguineKlar(shield.name) ? shield.name.endsWith('(Greater)') ? 2 : 1 : 0),
      striking: Math.max(weapon.striking, automatic.striking, isSanguineKlar(shield.name) ? shield.name.endsWith('(Greater)') ? 2 : 1 : 0), runes })
  }
  if (weapon.attachedTo) {
    const source = ownedWeapons(c, entries).find(candidate => candidate.id === weapon.attachedTo && !candidate.attachedTo)
    if (source) {
      const base = effectiveWeapon(c, entries, source)
      return { ...weapon, potency: base.potency, striking: base.striking, material: base.material, runes: base.runes }
    }
  }
  if (weapon.id === OVERSIZED_THROW.id) return { ...weapon, potency: 0, striking: 0, runes: [], material: undefined }
  const clanGrant = dwarfClanWeaponGrants(c, entries).find(grant => grant.id === weapon.id)
  if (clanGrant) {
    const granted = clanPistolRunes(c, weapon)
    const runes = [...weapon.runes.filter(rune => !granted.some(grant => runeBaseName(grant) === runeBaseName(rune))),
      ...granted.map(rune => {
        const greater = weapon.runes.find(saved => runeBaseName(saved) === runeBaseName(rune) && /\(Greater\)$/.test(runeName(saved)))
        return greater ? runeName(greater) : rune
      })]
    weapon = { ...weapon, name: clanGrant.name, material: 'Orichalcum', runes }
  }
  const forms = combinationForms(entries, weapon.name)
  const form = forms.find(entry => entry.name.endsWith(`(${weapon.combinationForm})`))
  if (form) {
    const selectedForm = { ...weapon, name: form.name }
    weapon = { ...selectedForm, runes: selectedForm.runes.filter(rune => weaponRuneApplies(entries, selectedForm, rune)) }
  }
  let entry = weaponEntry(entries, weapon.name, weapon.id)
  const family = weaponGradeFamily(entry)
  if (!isCorpsefolkKnife(weapon.id) && c.systems.includes('sf2e') && usesWeaponUpgrades(entry) && weaponCategory(entry) !== 'Unarmed'
    && entry && family) {
    const current = entry
    const improved = weaponGrades(entries, family).find(candidate => candidate.level > current.level && candidate.level <= c.level)
    if (improved) {
      weapon = { ...weapon, name: improved.name }
      entry = improved
    }
  }
  if (c.systems.includes('sf2e') && entry?.data.augmentation && !entry.data.mutagen)
    weapon = { ...weapon, striking: Math.max(weapon.striking, (augmentationUpgradeSlots(c, entry) ?? 1) - 1) }
  const builtIn = namedWeaponEnhancements(withNamedWeaponState(entry, weapon, c.level, !!c.huntPreyActive))
  if (builtIn?.material) weapon = { ...weapon, material: builtIn.material }
  if (usesWeaponUpgrades(entry) && weaponCategory(entry) !== 'Unarmed') return isCorpsefolkKnife(weapon.id)
    ? { ...weapon, potency: Math.max(weapon.potency, Number(entry?.data.weapon_tracking ?? 0)) }
    : { ...weapon, potency: Number(entry?.data.weapon_tracking ?? 0), striking: 0, runes: [] }
  if (c.systems.includes('sf2e') && isSolarianCrystalWeapon(weapon)) {
    const core = solarianCoreCrystals(c.level)
    return { ...weapon, potency: core.potency, striking: core.striking, runes: [] }
  }
  const scaled = builtIn?.material && weapon.material === builtIn.material ? weapon.material : scaledMaterial(weapon.material, c.level, 'Weapon')
  if (scaled !== weapon.material) weapon = { ...weapon, material: scaled }
  const favored = deityWeapon(c, entries)?.id === weapon.id
  const automatic = automaticWeaponFundamentals(c.level)
  if (hasAutomaticWeaponFundamentals(c, entries, weapon)) weapon = { ...weapon,
    potency: Math.max(weapon.potency, automatic.potency),
    striking: Math.max(weapon.striking, automatic.striking),
  }
  if (c.systems.includes('pf2e') && entry?.id === 'homebrew:pathfinder-tailblade' && c.level >= 18)
    weapon = { ...weapon, material: 'Orichalcum' }
  if (c.systems.includes('pf2e') && /^Explosive Dogslicer(?: \((?:Melee|Ranged)\))?$/i.test(weapon.name)) {
    const granted = explosiveDogslicerRunes(c, weapon)
    const saved = weapon.runes.filter(rune => !granted.some(item => runeBaseName(item) === runeBaseName(rune)))
    const scaled = granted.map(rune => weapon.runes.find(existing =>
      runeBaseName(existing) === runeBaseName(rune) && /\(Greater\)$/i.test(runeName(existing))) ?? rune)
    weapon = { ...weapon, material: 'Orichalcum', runes: [...scaled, ...saved] }
  }
  if (combinationWeaponScaling(c, weapon)) {
    const granted = combinationWeaponRunes(c, weapon, entries)
    const saved = weapon.runes.filter(rune => !granted.some(item => runeBaseName(item) === runeBaseName(rune)))
    const scaled = granted.map(rune => weapon.runes.find(existing =>
      runeBaseName(existing) === runeBaseName(rune) && /\(Greater\)$/i.test(runeName(existing))) ?? rune)
    weapon = { ...weapon, material: c.level >= 18 ? 'Orichalcum' : weapon.material, runes: [...scaled, ...saved] }
  }
  if (c.systems.includes('pf2e') && getSettings().aldoriDuelingSwordScaling && /^aldori dueling sword$/i.test(weapon.name)) {
    const granted = aldoriDuelingSwordRunes(c, weapon)
    const saved = weapon.runes.filter(rune => !granted.some(item => runeBaseName(item) === runeBaseName(rune)))
    weapon = { ...weapon, material: c.level >= 18 ? 'Orichalcum' : weapon.material, runes: [...granted, ...saved] }
  }
  if (c.systems.includes('pf2e') && getSettings().earthbreakerScaling && /^earthbreaker$/i.test(weapon.name)) {
    const granted = earthbreakerRunes(c, weapon)
    const saved = weapon.runes.filter(rune => !granted.some(item => runeBaseName(item) === runeBaseName(rune)))
    const scaled = granted.map(rune => weapon.runes.find(existing =>
      runeBaseName(existing) === runeBaseName(rune) && /\(Greater\)$/i.test(runeName(existing))) ?? rune)
    weapon = { ...weapon, material: c.level >= 18 ? 'Orichalcum' : weapon.material, runes: [...scaled, ...saved] }
  }
  if (c.systems.includes('pf2e') && getSettings().wristLauncherScaling && /^wrist launcher$/i.test(weapon.name)) {
    const granted = wristLauncherRunes(c, weapon)
    const saved = weapon.runes.filter(rune => !granted.some(item => runeBaseName(item) === runeBaseName(rune)))
    const scaled = granted.map(rune => weapon.runes.find(existing =>
      runeBaseName(existing) === runeBaseName(rune) && /\(Greater\)$/i.test(runeName(existing))) ?? rune)
    weapon = { ...weapon, material: c.level >= 18 ? 'Orichalcum' : weapon.material, runes: [...scaled, ...saved] }
  }
  if (automaticAxeScaling(c, weapon)) {
    const granted = automaticAxeRunes(c, weapon)
    const saved = weapon.runes.filter(rune => !granted.some(item => runeBaseName(item) === runeBaseName(rune)))
    weapon = { ...weapon, material: c.level >= 18 ? 'Orichalcum' : weapon.material, runes: [...granted, ...saved] }
  }
  const trickyRunes = trickyPickRunes(c, weapon)
  if (trickyRunes.length) {
    const saved = weapon.runes.filter(rune => !trickyRunes.some(item => runeBaseName(item) === runeBaseName(rune)))
    const granted = trickyRunes.map(rune => weapon.runes.find(existing =>
      runeBaseName(existing) === runeBaseName(rune) && /\(Greater\)$/i.test(runeName(existing))) ?? rune)
    weapon = { ...weapon, material: 'Orichalcum', runes: [...granted, ...saved] }
  }
  if (c.systems.includes('pf2e') && getSettings().kukriEnhancements && /^kukri$/i.test(weapon.name)) {
    const granted = kukriRunes(c, weapon)
    const saved = weapon.runes.filter(rune => !granted.some(item => runeBaseName(item) === runeBaseName(rune)))
    weapon = { ...weapon, material: c.level >= 18 ? 'Orichalcum' : weapon.material, runes: [...granted, ...saved] }
  }
  if (c.systems.includes('pf2e') && getSettings().scimitarScaling
    && /^(?:Scimitar|South Wind's Scorch Song)$/i.test(weapon.name)) {
    const granted = scimitarRunes(c, weapon)
    const saved = weapon.runes.filter(rune => !granted.some(item => runeBaseName(item) === runeBaseName(rune)))
    const scaled = granted.map(rune => weapon.runes.find(existing =>
      runeBaseName(existing) === runeBaseName(rune) && /\(Greater\)$/i.test(runeName(existing))) ?? rune)
    weapon = { ...weapon, material: c.level >= 18 ? 'Orichalcum' : weapon.material, runes: [...scaled, ...saved] }
  }
  const spikesRunes = shieldSpikesWoundingRunes(c, weapon)
  if (spikesRunes.length) {
    weapon = { ...weapon, runes: [...spikesRunes, ...weapon.runes.filter(rune => runeBaseName(rune) !== 'Wounding')] }
  }
  if (c.systems.includes('pf2e') && getSettings().orcKnuckleDagger && /^orc knuckle dagger$/i.test(weapon.name)) {
    const granted = orcKnuckleDaggerRunes(c, weapon)
    const saved = weapon.runes.filter(rune => !granted.some(item => runeBaseName(item) === runeBaseName(rune)))
    weapon = { ...weapon, material: c.level >= 18 ? 'Orichalcum' : weapon.material, runes: [...granted, ...saved] }
  }
  if (PLAYING_CARD_WEAPONS.some(card => card.id === weapon.id) && activeFeatsNamed(c, "Fane's Fourberie").length) {
    const shared = c.playingCardEnhancements
    weapon = { ...weapon, potency: Math.max(weapon.potency, shared?.potency ?? 0),
      striking: Math.max(weapon.striking, shared?.striking ?? 0), runes: shared?.runes ?? weapon.runes, material: undefined }
  }
  const gauntlet = weapon.id === GAUNTLET.id || weapon.name === 'Bladed Gauntlet' ? armorGauntlet(c, entries) : undefined
  const plate = weapon.id === GAUNTLET.id || gauntlet?.locked ? gauntlet?.armor : undefined
  if (plate) weapon = { ...weapon, material: plate.material,
    potency: plate.id === INVENTOR_ARMOR_ID && getSettings().inventorArmorGauntlets ? Math.max(weapon.potency, plate.potency) : plate.potency,
    striking: plate.id === INVENTOR_ARMOR_ID && getSettings().inventorArmorGauntlets ? Math.max(weapon.striking, plate.resilient) : plate.resilient }
  const haft = weapon.name === HAFT_STRIKER_WEAPON.name ? haftStrikerSource(c, entries) : undefined
  if (haft) {
    const source = effectiveWeapon(c, entries, haft)
    const inherited = { ...weapon, livingWeapon: !!source.livingWeapon && canBeLivingWeapon(c, entries, haft),
      potency: source.potency, striking: source.striking, material: source.material,
      runes: source.runes.filter(rune => runeBaseName(rune) !== 'Throwing') }
    weapon = { ...inherited, runes: inherited.runes.filter((rune) => weaponRuneApplies(entries, inherited, rune)) }
  }
  if (weaponCategory(weaponEntry(entries, weapon.name)) !== 'Unarmed') {
    let enhanced = weapon
    const peachwood = scaledMaterial('Peachwood', c.level, 'Weapon')
    if (weapon.livingWeapon && canBeLivingWeapon(c, entries, weapon)) {
      const shared: OwnedWeapon = { ...weapon, ...livingWeaponEnhancements(c, entries, weapon), material: peachwood }
      enhanced = { ...shared, runes: livingWeaponRunes(shared).filter((rune) => weaponRuneApplies(entries, shared, rune)) }
    }
    if (weapon.verdantWeapon && canBeVerdantWeapon(c, entries, weapon)) {
      enhanced = { ...enhanced, material: peachwood }
    }
    if (weapon.inventorInnovation && canBeWeaponInnovation(c, entries, weapon)) enhanced = { ...enhanced, material: 'Orichalcum' }
    if (giantRageEnlargesWeapon(c, entries, weapon)) enhanced = { ...enhanced, size: 'Large' }
    if (isGiantWeapon(c, entries, weapon)) enhanced = { ...enhanced, size: giantWeaponSize(c, entries), material: builtIn?.material ?? 'Orichalcum' }
    if (plate) enhanced = { ...enhanced, material: plate.material, potency: weapon.potency, striking: weapon.striking }
    if (entry?.data.named_weapon_source === 'Stoneraiser Javelin' && getSettings().stoneraiserOrichalcum)
      enhanced = { ...enhanced, material: 'Orichalcum' }
    if (builtIn) enhanced = { ...enhanced, potency: Math.max(enhanced.potency, builtIn.potency),
      striking: Math.max(enhanced.striking, builtIn.striking), runes: [...new Set([...builtIn.runes,
        ...enhanced.runes.filter(rune => !(
          entry?.data.named_weapon_source === 'Shadowpiercer' && runeBaseName(rune) === 'Astral'
          || entry?.data.named_weapon_source === 'Scalding Gauntlet' && runeBaseName(rune) === 'Ashen'
          || entry?.data.named_weapon_source === 'Stoneraiser Javelin' && runeBaseName(rune) === 'Impactful'
          || entry?.data.named_weapon_source === 'Faultline Hammer' && getSettings().faultlineHammerEnhancements
            && ['Crushing', 'Grievous', 'Impactful', 'Shockwave'].includes(runeBaseName(rune))
        ) || !builtIn.runes.some(built => runeBaseName(built) === runeBaseName(rune)))])] }
    if (entry?.data.named_weapon_source === 'Serithtial' && builtIn) {
      enhanced = { ...enhanced, runes: builtIn.runes }
    }
    if (weapon.osteoArmament && canBeOsteoArmament(c, entries, weapon)) {
      const decaying = osteoArmamentRune(c, entries, weapon)
      enhanced = { ...enhanced, material: undefined, runes: decaying
        ? [...enhanced.runes.filter(rune => runeBaseName(rune) !== 'Decaying'
          && weaponRuneApplies(entries, { ...enhanced, runes: [decaying] }, rune)), decaying]
        : enhanced.runes }
    }
    if (entry?.data.named_weapon_source === "Hunter's Dawn") enhanced = { ...enhanced, material: builtIn?.material }
    if (entry?.data.named_weapon_source === 'Spiral Athame') enhanced = { ...enhanced, runes: enhanced.runes.slice(0, 3) }
    let result = withBlessedArmament(c, entries, withFavoredWeaponProgression(c, entries, weapon.id === GAUNTLET.id ? { ...enhanced,
      runes: enhanced.runes.filter((rune) => weaponRuneApplies(entries, enhanced, rune))
        .slice(0, Math.max(builtIn?.runes.length ?? 0, maxPropertyRunes(enhanced.potency, enhanced.material,
          hasWeaponRuneCapacity(c, weapon, weaponEntry(entries, weapon.name))))) } : enhanced))
    if (entry?.data.named_weapon_source === "Hunter's Anthem") result = { ...result, material: builtIn?.material }
    if (entry?.data.named_weapon_source === 'Mammoth Bow' && selectedMaterial
      && !builtIn?.material && !weapon.livingWeapon && !weapon.verdantWeapon && !weapon.inventorInnovation && !weapon.osteoArmament)
      result = { ...result, material: selectedMaterial }
    const limitedGauntletRunes = hasLimitedGauntletRunes(result, entry)
    const limit = limitedGauntletRunes ? Math.min(4, maxPropertyRunes(result.potency, result.material,
      hasWeaponRuneCapacity(c, weapon, entry))) : undefined
    const inheritsHandwrapRunes = entry?.id === 'homebrew:pathfinder-tailblade'
      || getSettings().gauntletHandwrapRunes && isGauntletTypeWeapon(entry, result.name)
    if (!inheritHandwrapRunes || !inheritsHandwrapRunes)
      return limit === undefined ? result : { ...result, runes: result.runes.slice(0, limit) }
    const handwraps = effectiveHandwraps(c, entries)
    if (!handwraps || handwraps.kind === 'hardlight')
      return limit === undefined ? result : { ...result, runes: result.runes.slice(0, limit) }
    const inherited = limitedGauntletRunes ? handwraps.runes.filter(rune =>
      !(entry?.data.named_weapon_source === 'Skeletal Claw' && runeBaseName(rune) === 'Keen')
      && weaponRuneApplies(entries, result, rune)) : []
    const fixed = limitedGauntletRunes ? result.runes.filter(rune =>
      builtIn?.runes.some(item => runeBaseName(item) === runeBaseName(rune))) : result.runes
    const runes = [...fixed]
    if (limitedGauntletRunes) {
      for (const rune of [...inherited, ...result.runes]) {
        if (!runes.some(existing => runeBaseName(existing) === runeBaseName(rune))
          && weaponRuneApplies(entries, { ...result, runes }, rune)) runes.push(rune)
      }
      return { ...result, runes: runes.slice(0, limit) }
    }
    for (const rune of handwraps.runes) {
      if (!(/^tekko-kagi$/i.test(entry ? namedWeaponBaseName(entry) : result.name) && runeBaseName(rune) === 'Keen')
        && !runes.some(existing => runeBaseName(existing) === runeBaseName(rune))
        && weaponRuneApplies(entries, { ...result, runes }, rune)) runes.push(rune)
    }
    return { ...result, runes }
  }
  const fundamentals = effectiveHandwraps(c, entries)
  const enhanced: OwnedWeapon = { ...weapon, material: fundamentals?.material,
    potency: Math.max(favored ? weapon.potency : 0, fundamentals?.potency ?? 0),
    striking: Math.max(favored ? weapon.striking : 0, fundamentals?.striking ?? 0),
    runes: fundamentals?.kind === 'hardlight' ? [] : fundamentals?.runes ?? [] }
  if (fundamentals?.kind === 'hardlight') return withIruxiSpiritStrike(c, enhanced)
  return withIruxiSpiritStrike(c, withBlessedArmament(c, entries,
    withFavoredWeaponProgression(c, entries,
      { ...enhanced, runes: enhanced.runes.filter((rune) => weaponRuneApplies(entries, enhanced, rune)) })))
}

export const maxPropertyRunes = (potency: number, material?: OwnedWeapon['material'], runeCapacity = false) => {
  const slots = Math.max(0, Math.min(4, potency))
  const materialBonus = slots > 0 && material === 'Orichalcum' ? 1 : 0
  const modificationBonus = slots > 0 && runeCapacity ? 1 : 0
  return Math.min(4 + Number(materialBonus > 0 && modificationBonus > 0), slots + materialBonus + modificationBonus)
}

const WEAPON_CATEGORIES = ['Simple', 'Martial', 'Advanced', 'Unarmed'] as const
export function weaponCategory(entry?: ContentEntry): (typeof WEAPON_CATEGORIES)[number] {
  const text = `${entry?.data.weapon_category ?? ''} ${entry?.data.weapon_type ?? ''} ${(entry?.traits ?? []).join(' ')}`.toLowerCase()
  return WEAPON_CATEGORIES.find((cat) => text.includes(cat.toLowerCase())) ?? 'Simple'
}
export const isRanged = (entry?: ContentEntry) => /ranged/i.test(String(entry?.data.weapon_type ?? '')) || num(entry?.data.range) > 0
export const supportsMeleeWeaponUpgrade = (entry?: ContentEntry) =>
  !!entry && (/^melee$/i.test(String(entry.data.weapon_type ?? '').trim()) || !isRanged(entry))

export const INVENTIVE_OFFENSIVE_TRAITS = ['Deadly d6', 'Disarm', 'Nonlethal', 'Shove', 'Trip',
  'Versatile B', 'Versatile P', 'Versatile S'] as const

export function inventiveOffensiveOptions(traits: string[]) {
  const existing = traits.map(trait => trait.trim().toLowerCase())
  return INVENTIVE_OFFENSIVE_TRAITS.filter(option => {
    const family = option.toLowerCase().split(' ')[0]
    return !existing.some(trait => trait === family || trait.startsWith(`${family} `))
  })
}

export function inventiveOffensiveChange(c: Character, entries: ContentEntry[]): Partial<Character> {
  if (!c.inventiveOffensive) return {}
  const weapon = ownedWeapons(c, entries).find(candidate => candidate.id === c.inventiveOffensive?.weaponId)
  if (!activeFeatsNamed(c, 'Inventive Offensive').length || !weapon || !weaponHeld(c, entries, weapon)
    || weapon.stowed || weapon.cheekStored) return { inventiveOffensive: undefined }
  if ((ranksAt(c, entries).Crafting ?? 0) < 4 && c.inventiveOffensive.traits.length > 1) {
    return { inventiveOffensive: { ...c.inventiveOffensive, traits: c.inventiveOffensive.traits.slice(0, 1) } }
  }
  return {}
}
export const weaponDamage = (entry?: ContentEntry) => {
  const damage = String(entry?.data.damage ?? '').trim()
  return /[a-z]$/i.test(damage) || !entry?.data.damage_type ? damage : `${damage} ${String(entry.data.damage_type).charAt(0).toUpperCase()}`
}

export function alloyedAttackMaterial(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  if (BATTLE_FORM_WEAPONS.some(entry => entry.id === weapon.id)) return undefined
  const entry = weaponEntry(entries, weapon.name)
  if (weaponCategory(entry) !== 'Unarmed' || isRanged(entry)) return undefined
  return alloyedAttackChoice(c)
}

export function armorCategory(entry?: ContentEntry): 'Light' | 'Medium' | 'Heavy' | 'Unarmored' {
  const text = `${entry?.data.armor_category ?? ''} ${(entry?.traits ?? []).join(' ')}`.toLowerCase()
  return (['Light', 'Medium', 'Heavy'] as const).find((cat) => new RegExp(`\\b${cat.toLowerCase()}\\b`).test(text)) ?? (/unarmored/.test(text) || !entry ? 'Unarmored' : 'Light')
}

function isFistWeapon(entry: ContentEntry | undefined, weapon: OwnedWeapon) {
  return !!entry && !isRanged(entry) && (weapon.id === GAUNTLET.id || ARMOR_GAUNTLETS.some(name => name === weapon.name)
    || /\bbattlegloves?$/i.test(entry.name))
}

export function sparkFistAppliesToGauntlet(c: Character, entry?: ContentEntry) {
  return getSettings().sparkFistGauntlets && !!activeFeatsNamed(c, 'Spark Fist').length
    && !!entry && !isRanged(entry) && /\bgauntlets?\b/i.test(entry.name)
}

function inheritedGauntletTraits(c: Character, entries: ContentEntry[]): readonly string[] {
  return memoForCharacter(c, entries, 'inheritedGauntletTraits', 'traits', () => {
    const activeCharacter = { ...c, feats: c.feats.filter(feat => featTakenLevel(feat) <= c.level) }
    const unarmed = [
      { id: FIST.id, name: FIST.name, potency: 0, striking: 0, runes: [] },
      ...ownedWeapons(activeCharacter, entries)
        .filter(weapon => weaponCategory(weaponEntry(entries, weapon.name, weapon.id)) === 'Unarmed'),
    ]
    return [...new Set(unarmed.flatMap(weapon => {
      return weaponAttack(activeCharacter, entries, weapon, { skipRocketFist: true }).traits
    }).filter(trait => !/^(?:(?:unarmed|free[- ]hand|nonlethal)$|boost(?:\s|$))/i.test(trait.trim())))]
  })
}

function isTailblade(entry?: ContentEntry) {
  return !!entry && (entry.systems.includes('sf2e') && /\btailblade\b/i.test(entry.name)
    || entry.id === 'homebrew:pathfinder-tailblade')
}

function damageDie(damage: string) {
  const match = /^(\d+)d(\d+)([+-]\d+)?\s+(\w+)/i.exec(damage)
  return match ? { size: Number(match[2]),
    type: match[4].toLowerCase() } : undefined
}

function isHandCoverWeapon(entry?: ContentEntry) {
  return !!entry && entry.systems.includes('sf2e') && /\b(?:pulse gauntlet|crimson claw)\b/i.test(entry.name)
}

export function lethalFistTekkoKagi(c: Character, entries: ContentEntry[]) {
  return getSettings().lethalFistTekkoKagi && c.systems.includes('pf2e')
    && (activeFeatsNamed(c, 'Iron Fists').length > 0 || activeFeatsNamed(c, 'Iron Fist').length > 0
      || isSpellActive(c, entries, 'Qi Form'))
}

function inheritedHandWeaponTraits(c: Character, entries: ContentEntry[], weapon: OwnedWeapon, anyClawDie = false) {
  if (!weaponEquipped(c, entries, weapon)) return []
  const handAttacks = ownedWeapons(c, entries).filter(candidate => /\b(?:fists?|claws?)\b/i.test(candidate.name)
    && weaponCategory(weaponEntry(entries, candidate.name, candidate.id)) === 'Unarmed')
  if (!handAttacks.some(attack => attack.id === FIST.id)) {
    handAttacks.push({ id: FIST.id, name: FIST.name, potency: 0, striking: 0, runes: [] })
  }
  const weaponDamage = damageDie(weaponAttack(c, entries, weapon, { skipHandInheritance: true }).damage)
  const traits: string[] = []
  for (const hand of handAttacks) {
    const attack = weaponAttack(c, entries, hand, { skipHandInheritance: true, skipRocketFist: true })
    traits.push(...attack.traits.filter(trait => !/^(?:(?:unarmed|free[- ]hand|nonlethal|vesk)$|boost(?:\s|$))/i.test(trait.trim())))
    const damage = damageDie(attack.damage)
    if (weaponDamage && damage && ['bludgeoning', 'b'].includes(damage.type) && damage.size >= weaponDamage.size) {
      traits.push('Versatile B')
    }
    if (weaponDamage && damage && ['slashing', 's'].includes(damage.type)
      && (damage.size >= weaponDamage.size || anyClawDie && /\bclaws?\b/i.test(hand.name))) {
      traits.push('Versatile S')
    }
  }
  return [...new Set(traits)]
}

export function crimsonClawUsesVersatileSlashing(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  if (!entry || !/crimson claw/i.test(entry.name)) return false
  const fire = entry.weaponModes?.find(mode => mode.damageType.toLowerCase() === 'fire')
  if (!fire || !entry.weaponModes?.some(mode => mode.damageType.toLowerCase() === 'slashing')) return false
  return inheritedHandWeaponTraits(c, entries, { ...weapon, weaponMode: fire.id })
    .some(trait => /^versatile s$/i.test(trait))
}

function inheritedFreeHandManeuvers(c: Character, entries: ContentEntry[], weapon: OwnedWeapon): readonly string[] {
  const entry = weaponEntry(entries, weapon.name, weapon.id)
  if (!entry || isRanged(entry) || !weaponEquipped(c, entries, weapon)
    || !entry.traits.some(trait => /^free[- ]hand$/i.test(trait.trim()))) return []
  return memoForCharacter(c, entries, 'inheritedFreeHandManeuvers', weapon.id, () => {
    const attacks = ownedWeapons(c, entries).filter(candidate => candidate.id !== weapon.id
      && weaponCategory(weaponEntry(entries, candidate.name, candidate.id)) === 'Unarmed')
    if (!attacks.some(attack => attack.id === FIST.id)) {
      attacks.push({ id: FIST.id, name: FIST.name, potency: 0, striking: 0, runes: [] })
    }
    return [...new Set(attacks.flatMap(attack => weaponEntry(entries, attack.name, attack.id)?.traits ?? [])
      .filter(trait => /^(?:grapple|parry|shove)$/i.test(trait.trim())))]
  })
}

export function tailbladeInheritance(c: Character, entries: ContentEntry[], weapon: OwnedWeapon) {
  const empty = { traits: [] as string[], replacedTailIds: [] as string[] }
  const blade = weaponEntry(entries, weapon.name, weapon.id)
  if (!isTailblade(blade) || !weaponEquipped(c, entries, weapon)) return empty
  const tails = ownedWeapons(c, entries).filter(tail => /\btail\b/i.test(tail.name)
    && weaponCategory(weaponEntry(entries, tail.name, tail.id)) === 'Unarmed')
  if (!tails.length) return empty
  const bladeDamage = damageDie(weaponAttack(c, entries, weapon, { skipTailbladeInheritance: true }).damage)
  const traits: string[] = []
  const replacedTailIds: string[] = []
  for (const tail of tails) {
    const attack = weaponAttack(c, entries, tail)
    traits.push(...attack.traits.filter(trait => !/^(?:unarmed|free[- ]hand)$/i.test(trait.trim())))
    const damage = damageDie(attack.damage)
    if (bladeDamage && damage && ['bludgeoning', 'b'].includes(damage.type) && damage.size >= bladeDamage.size) {
      traits.push('Versatile B')
      replacedTailIds.push(tail.id)
    }
  }
  return { traits: [...new Set(traits)], replacedTailIds }
}

export const canUseEmptyQuiver = (c: Character, entry: ContentEntry | undefined) => !!entry && c.systems.includes('pf2e')
  && c.activeStance === 'Empty Quiver Stance' && activeFeatsNamed(c, 'Empty Quiver Stance').length > 0
  && /^(?:bows?|crossbows?)$/i.test(String(entry.data.weapon_group ?? '').trim())

export const canUseStabbingShot = (c: Character, entry: ContentEntry | undefined) => !!entry && c.systems.includes('pf2e')
  && getSettings().stabbingShotStance && c.activeStance === 'Stabbing Shot Stance'
  && activeFeatsNamed(c, 'Stabbing Shot Stance').length > 0 && isRanged(entry)
  && /^(?:dart|crossbow|bow)$/i.test(String(entry.data.weapon_group ?? '').trim())

export function weaponAttack(c: Character, entries: ContentEntry[], w: OwnedWeapon, options: { thrown?: boolean; meleeBow?: boolean; stabbingShot?: boolean; skipTailbladeInheritance?: boolean; skipHandInheritance?: boolean; skipRocketFist?: boolean } = {}) {
  const upgrades = installedWeaponUpgrades(c, entries, w)
  w = effectiveWeapon(c, entries, w)
  const propulsiveShield = w.id === solarianFlare.id && c.systems.includes('sf2e')
    && activeFeatsNamed(c, 'Propulsive Shield').length > 0
    && equippedShield(c)?.id === 'granted-shield:solarian' && shieldRaised(c)
  if (combinationForms(entries, w.name).length || PLAYING_CARD_WEAPONS.some(card => card.id === w.id)) {
    w = { ...w, runes: w.runes.filter(rune => weaponRuneApplies(entries, w, rune)) }
  }
  let entry = withNamedWeaponState(weaponEntry(entries, w.name, w.id), w, c.level, !!c.huntPreyActive)
  const mutationVersatile = c.lamashtuMutation === 'supplemental:lamashtu-mutation-bludgeoning-agile' ? 'Versatile B'
    : c.lamashtuMutation === 'supplemental:lamashtu-mutation-piercing-agile' ? 'Versatile P' : undefined
  if (entry && c.systems.includes('pf2e') && hasDivineIntercession(c, 'Lamashtu', 'minor-boon')
    && mutationVersatile && weaponCategory(entry) === 'Unarmed' && /\bclaws?\b/i.test(w.name)
    && !entry.traits.some(trait => trait.trim().toLowerCase() === mutationVersatile.toLowerCase())) {
    entry = { ...entry, traits: [...entry.traits, mutationVersatile] }
  }
  if (entry) {
    const additions = creativeCombatWeaponTraits(c, entries, w)
      .filter(trait => !entry!.traits.some(existing => existing.toLowerCase() === trait.toLowerCase()))
    if (additions.length) entry = { ...entry, traits: [...entry.traits, ...new Set(additions)] }
  }
  if (entry && orcKnuckleDaggerAvailable(c, entries) && c.abilities.dex > c.abilities.str
    && /^orc knuckle dagger$/i.test(w.name)) {
    entry = { ...ORC_KNUCKLE_DAGGER_DEXTERITY, id: entry.id, name: w.name }
  }
  if (entry && w.id === naniteAttack.id && hasNaniteAttack(c)) {
    entry = { ...entry, traits: [...entry.traits, ...alterationArrayTraits(c)],
      data: { ...entry.data, damage: `1d6 ${(c.alterationArray?.damageType ?? 'Bludgeoning').toLowerCase()}` } }
  }
  if (entry && options.meleeBow && canUseEmptyQuiver(c, entry)) {
    entry = { ...entry, traits: ['Finesse', 'Two-Hand d8'],
      data: { ...entry.data, weapon_type: 'Melee', weapon_category: 'Martial', weapon_group: 'Club', damage: '1d4 bludgeoning',
        range: 0, thrown_range: 0 } }
  }
  if (entry && options.stabbingShot && canUseStabbingShot(c, entry)) {
    const bayonet = ATTACHED_WEAPONS.find(weapon => weapon.name === 'Bayonet')!
    entry = { ...entry, traits: [...bayonet.traits, 'Shove'],
      data: { ...entry.data, ...bayonet.data, range: 0, thrown_range: 0 } }
  }
  if (entry && isHardlightInheritanceWeapon(entry)) {
    const existingTraits = entry.traits
    const baseName = entry.name.replace(/^(?:Commercial|Tactical|Advanced|Superior|Elite|Ultimate|Paragon) /i, '')
    const inheritedTraits = ['Agile', 'Finesse', ...(baseName === 'Battleglove' ? [] : ['Versatile B'])]
    const inherited = inheritedTraits.filter(trait =>
      !existingTraits.some(existing => existing.toLowerCase() === trait.toLowerCase()))
    if (inherited.length) entry = { ...entry, traits: [...entry.traits, ...inherited] }
  }
  const bugBite = w.id === shirrenJaws.id && hasShirrenJaws(c, entries) && activeFeatsNamed(c, 'Bug Bite').length > 0
  if (entry && bugBite) entry = { ...entry, traits: entry.traits.filter(trait => trait.toLowerCase() !== 'finesse'),
    data: { ...entry.data, damage: '1d8 piercing' } }
  const bestial = !!bestialWeapon(w.id) && c.raging && barbarianInstinct(c, entries) === 'animal'
    && !!c.barbarianAnimal && w.id.startsWith(`bestial:${c.barbarianAnimal}:`)
  const brutality = c.animalisticBrutality
  if (entry && bestial && brutality?.attack === w.id && activeFeatsNamed(c, 'Animalistic Brutality').length
    && ANIMAL_BRUTALITY_TRAITS.some(trait => trait === brutality.trait)
    && !entry.traits.includes(brutality.trait)) entry = { ...entry, traits: [...entry.traits, brutality.trait] }
  if (entry && bestial && isBestialBite(entry)
    && c.feats.some(feat => /^Tusks(?: \(Orc\))?$/i.test(feat.name))
    && !entry.traits.some(trait => trait.toLowerCase() === 'finesse')) entry = { ...entry, traits: [...entry.traits, 'Finesse'] }
  const nephilimBrutality = !!entry && c.systems.includes('pf2e')
    && activeFeatsNamed(c, 'Bestial Brutality').length > 0
    && nephilimAttacks.some(attack => attack.id === w.id
      && activeFeatsNamed(c, 'Bestial Manifestation').some(feat => feat.choice === attack.name))
  if (entry && nephilimBrutality) entry = { ...entry, traits: [...entry.traits, 'Deadly d6'] }
  const form = activeBattleForm(c, entries)
  const formAttack = form?.attacks.find(entry => entry.id === w.id)
  if (formAttack) entry = formAttack
  const animalFeature = animalFeatureWeapon(entries, w)
  const animalFeatureActive = !!entry && !formAttack && !!animalFeature && activeAnimalFeatures(c, entries).includes(animalFeature)
  if (entry && animalFeature && animalFeatureActive) {
    const finesseJaws = animalFeature === 'Jaws' && (getSettings().animalFeatureFinesseJaws
      || c.feats.some(feat => /^Tusks(?: \(Orc\))?$/i.test(feat.name)))
    const spellAttack = animalFeature === 'Claws' ? ANIMAL_FEATURE_CLAWS : ANIMAL_FEATURE_JAWS
    if (finesseJaws && w.id === ANIMAL_FEATURE_JAWS.id) {
      entry = { ...entry, description: 'Animal Feature grants a finesse jaws unarmed attack dealing 1d6 piercing damage.',
        data: { ...entry.data, damage: '1d6 piercing' } }
    }
    const damage = String(entry.data.damage ?? '')
    const die = damageDie(damage)
    const minimum = animalFeature === 'Claws' || finesseJaws ? 6 : 8
    const existingTraits = new Set(entry.traits.map(trait => trait.toLowerCase()))
    entry = { ...entry,
      traits: [...entry.traits, ...[...spellAttack.traits, ...(finesseJaws ? ['Finesse'] : [])]
        .filter(trait => trait !== 'Unarmed' || weaponCategory(entry) === 'Unarmed')
        .filter(trait => !existingTraits.has(trait.toLowerCase()))],
      data: die && die.size < minimum
        ? { ...entry.data, damage: damage.replace(/^(\d+d)\d+/i, `$1${minimum}`) } : entry.data }
  }
  if (entry && !formAttack && /^tekko-kagi$/i.test(namedWeaponBaseName(entry))
    && lethalFistTekkoKagi(c, entries) && !entry.traits.some(trait => /^versatile\s+b$/i.test(trait.trim()))) {
    entry = { ...entry, traits: [...entry.traits, 'Versatile B'] }
  }
  const sparkFist = w.name === SPARK_FIST.name && activeFeatsNamed(c, 'Spark Fist').length > 0
  const cairn = w.name === CAIRN_FIST.name || sparkFist ? cairnForm(c, entries) : undefined
  if (cairn) {
    const fist = sparkFist ? SPARK_FIST : CAIRN_FIST
    entry = { ...fist, data: { ...fist.data, damage: `${cairn.dice}d6 bludgeoning` } }
  }
  if (entry && !cairn && !formAttack && c.systems.includes('pf2e') && c.level >= 1
    && (c.className === 'Monk' || activeFeatsNamed(c, 'Monk Dedication').length > 0)
    && [FIST.name, IRON_FIST.name, SPARK_FIST.name].includes(entry.name)
    && /^1d4 bludgeoning$/i.test(String(entry.data.damage ?? ''))) {
    entry = { ...entry, data: { ...entry.data, damage: '1d6 bludgeoning' } }
  }
  const arcaneFists = c.systems.includes('pf2e') && activeFeatsNamed(c, 'Arcane Fists').length > 0
  if (entry && !formAttack && arcaneFists && weaponCategory(entry) === 'Unarmed') {
    entry = { ...entry, traits: entry.traits.some(trait => /^arcane$/i.test(trait)) ? entry.traits : [...entry.traits, 'Arcane'],
      data: entry.name === FIST.name && /^1d4 bludgeoning$/i.test(String(entry.data.damage ?? ''))
        ? { ...entry.data, damage: '1d6 bludgeoning' } : entry.data }
  }
  if (entry && w.id === ENERGY_BLAST.id) entry = { ...entry, data: { ...entry.data, damage: c.level >= 20 ? '4d8 fire' : '3d8 fire' } }
  if (entry && w.id === SKYFIRE_WING.id) {
    const dice = skyfireDice(c)
    entry = { ...entry, data: { ...entry.data, damage: `${dice}d8 fire` } }
  }
  if (sparkFist && (activeFeatsNamed(c, 'Iron Fists').length || activeFeatsNamed(c, 'Iron Fist').length) && entry) {
    entry = { ...entry, traits: [...new Set([...entry.traits, 'Shove'])] }
  }
  if (entry && w.id === 'sf2e:solarian:solar-weapon') {
    const config = c.solarianWeapon
    entry = { ...entry, traits: [...new Set([...entry.traits, ...solarWeaponTraits(c)])],
      data: { ...entry.data, weapon_group: config?.weaponGroup ?? 'Brawling',
        damage: `1d8 ${config?.damageType?.toLowerCase() ?? 'bludgeoning'}` } }
  }
  if (entry && w.id === 'sf2e:solarian:twin-weapon') {
    const config = c.solarianTwinWeapon
    entry = { ...entry, traits: [...new Set([...entry.traits, ...solarWeaponTraits(c, true)])],
      data: { ...entry.data, weapon_group: config?.weaponGroup ?? 'Brawling',
        damage: `1d8 ${config?.damageType?.toLowerCase() ?? 'bludgeoning'}` } }
  }
  if (entry && w.id === solarianFlare.id) {
    const attunement = c.solarianAttunement ?? 'Graviton'
    const distant = activeFeatsNamed(c, 'Distant Flare').length > 0
    const rangeBoost = (distant ? 15 : 0) + (propulsiveShield ? 10 : 0)
    entry = attunement === 'Photon'
      ? { ...entry, data: { ...entry.data,
        damage: '1d6 fire',
        range: 30 + rangeBoost, range_increment: 30 + rangeBoost } }
      : attunement === 'Graviton'
        ? { ...entry, data: { ...entry.data,
          damage: '1d8 bludgeoning',
          range: 15 + rangeBoost, range_increment: 15 + rangeBoost } }
        : entry
  }
  if (w.id === OVERSIZED_THROW.id) {
    const specialization = classFeatures(entries, c).map((feature) => feature.name.toLowerCase())
    const simpleSpecialization = c.className === 'Barbarian' && c.level >= 7
      || weaponRanks(c, entries).Simple >= 2 && specialization.includes('weapon specialization')
    const greaterSpecialization = c.className === 'Barbarian' && c.level >= 15
      || weaponRanks(c, entries).Simple >= 2 && specialization.includes('greater weapon specialization')
    const dice = greaterSpecialization ? 3 : simpleSpecialization ? 2 : 1
    entry = { ...OVERSIZED_THROW, data: { ...OVERSIZED_THROW.data, damage: `${dice}d10 bludgeoning` } }
  }
  const fireMode = !options.skipHandInheritance && crimsonClawUsesVersatileSlashing(c, entries, w)
    ? entry?.weaponModes?.find(mode => mode.damageType.toLowerCase() === 'fire') : undefined
  entry = weaponWithMode(fireMode ? { ...w, weaponMode: fireMode.id } : w, entry)
  if (entry && /crimson claw/i.test(entry.name) && entry.traits.some(trait => /^analog$/i.test(trait))) {
    const clawDamages = ownedWeapons(c, entries).filter(weapon => weapon.id !== w.id && /\bclaws?\b/i.test(weapon.name))
      .map(weapon => damageDie(weaponAttack(c, entries, weapon, { skipHandInheritance: true }).damage))
      .filter((damage): damage is NonNullable<typeof damage> => !!damage)
    const highestClaw = clawDamages.sort((a, b) => b.size - a.size)[0]
    const current = damageDie(String(entry.data.damage ?? ''))
    if (highestClaw && current && highestClaw.size > current.size) {
      entry = { ...entry, data: { ...entry.data,
        damage: String(entry.data.damage).replace(/(\d+d)\d+/i, `$1${highestClaw.size}`) } }
    }
  }
  entry = weaponWithModifications(c, w, entry)
  entry = weaponWithModularDamage(w, entry)
  if (entry && weaponCategory(entry) !== 'Unarmed' && !entry.traits.some(trait => /^razing$/i.test(trait))
    && (c.weapons ?? []).some(weapon => weapon.faultlineActive
      && weaponEntry(entries, weapon.name, weapon.id)?.data.named_weapon_source === 'Faultline Hammer')) {
    entry = { ...entry, traits: [...entry.traits, 'Razing'], data: { ...entry.data, faultline_razing: true } }
  }
  if (entry && isTailblade(entry) && !options.skipTailbladeInheritance) {
    const inherited = tailbladeInheritance(c, entries, w).traits
    const existing = new Set(entry.traits.map(trait => trait.toLowerCase()))
    entry = { ...entry, traits: [...entry.traits, ...inherited.filter(trait => !existing.has(trait.toLowerCase()))] }
  }
  if (entry && isHandCoverWeapon(entry) && !options.skipHandInheritance) {
    const inherited = inheritedHandWeaponTraits(c, entries, w)
    const existing = new Set(entry.traits.map(trait => trait.toLowerCase()))
    entry = { ...entry, traits: [...entry.traits, ...inherited.filter(trait => !existing.has(trait.toLowerCase()))] }
  }
  if (entry && entry.systems.includes('sf2e') && /\b(?:shock pad|battlegloves?)$/i.test(entry.name) && !options.skipHandInheritance
    && inheritedHandWeaponTraits(c, entries, w, true).some(trait => /^versatile s$/i.test(trait))
    && !entry.traits.some(trait => /^versatile s$/i.test(trait))) {
    entry = { ...entry, traits: [...entry.traits, 'Versatile S'] }
  }
  if (entry && !options.skipHandInheritance) {
    const inherited = inheritedFreeHandManeuvers(c, entries, w)
    const existing = new Set(entry.traits.map(trait => trait.toLowerCase()))
    entry = { ...entry, traits: [...entry.traits, ...inherited.filter(trait => !existing.has(trait.toLowerCase()))] }
  }
  if (entry && hasDivineIntercession(c, 'Erastil', 'moderate-boon')
    && /\blongbow\b/i.test(namedWeaponBaseName(entry))) {
    entry = { ...entry, traits: entry.traits.map(trait => /^volley\b/i.test(trait) ? 'Volley (if beneficial)' : trait),
      data: { ...entry.data, range: num(entry.data.range) * 2 } }
  }
  if (entry && hasDivineIntercession(c, 'Gorum', 'moderate-boon')
    && /^(?:bastard sword|greatsword)$/i.test(namedWeaponBaseName(entry)) && !entry.traits.some(trait => /^forceful$/i.test(trait))) {
    entry = { ...entry, traits: [...entry.traits, 'Forceful'] }
  }
  const hydraulicFist = !!entry && /^(?:iron )?fists?$/i.test(entry.name) && !!activeFeatsNamed(c, 'Hydraulic Pistons').length
  const mechanicMods = c.className === 'Mechanic' && c.systems.includes('sf2e') && weaponCategory(entry) !== 'Unarmed'
    ? c.mechanicWeaponMods?.[w.id] : undefined
  const dervishDance = !!entry && !formAttack && !isRanged(entry) && dervishDanceApplies(c, entries, w, entry)
  if (entry && !isRanged(entry)) {
    const gauntlet = isFistWeapon(entry, w)
    const shield = getSettings().bucklerMeleeFinesse ? shieldAttachmentSource(c, w) : undefined
    const existingTraits = entry.traits.map(trait => trait.toLowerCase())
    const added = [
      ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Chew Through Wires').length
        && weaponCategory(entry) === 'Unarmed' && !isRanged(entry) ? ['Razing'] : []),
      ...(gauntlet ? inheritedGauntletTraits(c, entries).filter(trait => trait.toLowerCase() !== 'finesse') : []),
      ...(shield?.attachedWeapon && isBucklerShield(shield.name) ? ['Finesse'] : []),
      ...(dervishDance ? ['Finesse'] : []),
      ...(w.thunderDanceActive && weaponHeld(c, entries, w)
        && entry.data.named_weapon_source === 'Thundering Fury Dadao' ? ['Agile', 'Forceful'] : []),
      ...(w.name === KLAR_BLADE.name && thunderAndFangActive(c)
        && shieldAttachmentSource(c, w)?.id === equippedShield(c)?.id
        && !(c.className === 'Barbarian' && c.raging) ? ['Agile'] : []),
      ...(/\bgauntlets?\b/i.test(entry.name) && c.feats.some(feat => /^Iron Fists?$/i.test(feat.name)
        && featTakenLevel(feat) <= c.level) ? ['Shove'] : []),
      ...(hydraulicFist ? ['Boost d4', 'Tech'] : []),
    ].filter(trait => !existingTraits.includes(trait.toLowerCase()))
    if (added.length) entry = { ...entry, traits: [...entry.traits, ...added] }
  }
  const rocketFists = c.systems.includes('sf2e')
    ? (c.augmentations ?? []).flatMap(item => {
      const match = /^rocket fist(?:\s*\((commercial|tactical|advanced)\))?$/i.exec(item.name.trim())
      return match ? [match[1]?.toLowerCase() ?? 'commercial'] : []
    }) : []
  const rocketFistRange = Math.max(0, ...rocketFists.map(grade => grade === 'advanced' ? 60 : 30))
  const rocketFistFreeRetract = rocketFists.some(grade => grade === 'tactical' || grade === 'advanced')
  if (entry && rocketFistRange && !options.skipRocketFist && !formAttack && !isRanged(entry)
    && (weaponCategory(entry) === 'Unarmed' && /\bfists?$/i.test(entry.name)
      || getSettings().rocketFistHandWeapons && (isFistWeapon(entry, w) || isHandCoverWeapon(entry) || /\bgauntlets?\b/i.test(entry.name)))) {
    const currentRange = num(entry.data.thrown_range)
      || Number(entry.traits.map(trait => /^thrown\s+(\d+)/i.exec(trait.trim())?.[1]).find(Boolean) ?? 0)
    if (currentRange <= rocketFistRange) {
      const traits = entry.traits.filter(trait => !/^thrown\b/i.test(trait.trim())
        && !(options.thrown && rocketFistFreeRetract && /^tethered(?:\s|$)/i.test(trait.trim())))
      entry = { ...entry, traits: [...traits, `Thrown ${rocketFistRange} ft.`,
        ...(options.thrown && !traits.some(trait => /^tethered(?:\s|$)/i.test(trait.trim()))
          ? [rocketFistFreeRetract ? 'Tethered (Free Action)' : 'Tethered'] : [])],
        data: { ...entry.data, thrown_range: rocketFistRange } }
    }
  }
  if (entry && !isRanged(entry) && w.runes.some(rune => runeName(rune) === 'Throwing')
    && weaponRuneApplies(entries, w, 'Throwing')) {
    const hands = weaponHands(entries, w, c)
    const minimum = hands === 1 ? 20 : 10
    const currentRange = num(entry.data.thrown_range)
      || Number(entry.traits.map(trait => /^thrown\s+(\d+)/i.exec(trait.trim())?.[1]).find(Boolean) ?? 0)
    if (currentRange < minimum) entry = { ...entry,
      traits: [...entry.traits.filter(trait => !/^thrown\b/i.test(trait.trim())), `Thrown ${minimum} ft.`],
      data: { ...entry.data, thrown_range: minimum } }
  }
  if (entry && c.activeStance === 'Whirling Blade Stance' && activeFeatsNamed(c, 'Whirling Blade Stance').length
    && !isRanged(entry) && !entry.traits.some(trait => /^combination$/i.test(trait.trim())) && ['monk', 'finesse'].every(required => entry!.traits.some(trait => trait.trim().toLowerCase() === required))) {
    const currentRange = num(entry.data.thrown_range)
      || Number(entry.traits.map(trait => /^thrown\s+(\d+)/i.exec(trait.trim())?.[1]).find(Boolean) ?? 0)
    if (currentRange < 10) entry = { ...entry,
      traits: [...entry.traits.filter(trait => !/^thrown\b/i.test(trait.trim())), 'Thrown 10 ft.'],
      data: { ...entry.data, thrown_range: 10 } }
  }
  if (entry?.data.mutagen === 'Bestial Mutagen' && c.systems.includes('pf2e') && mutantPhysique(c)) {
    const damage = /^(\d+)d(\d+)(.*)$/.exec(String(entry.data.damage ?? ''))
    const stepped = damage ? [4, 6, 8, 10, 12].find(step => step > Number(damage[2])) : undefined
    entry = { ...entry, traits: [...entry.traits.filter(trait => !/^deadly\b/i.test(trait.trim())), 'Deadly d10'],
      data: { ...entry.data, ...(damage && stepped ? { damage: `${damage[1]}d${stepped}${damage[3]}` } : {}) } }
  }
  const deadlyDie = c.systems.includes('pf2e') ? Math.max(
    activeFeatsNamed(c, 'Golden Body').length ? 12 : 0,
    activeFeatsNamed(c, 'Deadly Strikes').length || activeFeatsNamed(c, 'Diamond Fists').length ? 10 : 0) : 0
  if (entry && deadlyDie && weaponCategory(entry) === 'Unarmed') {
    const diamond = activeFeatsNamed(c, 'Diamond Fists').length > 0
    const hasTrait = (pattern: RegExp) => entry!.traits.some(trait => pattern.test(trait.trim()))
    const currentDie = Math.max(0, ...entry.traits.map(trait => Number(/^deadly\s+d(\d+)$/i.exec(trait.trim())?.[1] ?? 0)))
    const stepDamage = diamond && (hasTrait(/^forceful$/i) || currentDie > 0)
    const damage = /^(\d+)d(\d+)(.*)$/.exec(String(entry.data.damage ?? ''))
    const stepped = stepDamage && damage ? [4, 6, 8, 10, 12].find(step => step > Number(damage[2])) : undefined
    const traits = entry.traits.filter(trait => !/^deadly\b/i.test(trait.trim()))
    entry = { ...entry,
      traits: [...(currentDie < deadlyDie ? traits : entry.traits), ...(currentDie < deadlyDie ? [`Deadly d${deadlyDie}`] : []),
        ...(diamond && !hasTrait(/^forceful$/i) ? ['Forceful'] : [])],
      data: stepped ? { ...entry.data, damage: `${damage![1]}d${stepped}${damage![3]}` } : entry.data }
  }
  if (entry && c.systems.includes('pf2e') && weaponCategory(entry) === 'Unarmed' && !isRanged(entry)
    && activeFeatsNamed(c, 'Effortless Reach').length && !entry.traits.some(trait => /^reach$/i.test(trait.trim())))
    entry = { ...entry, traits: [...entry.traits, 'Reach'] }
  if (entry && getSettings().freeHandFinesse && weaponCategory(entry) !== 'Unarmed'
    && entry.traits.some(trait => /^free[- ]hand$/i.test(trait.trim()))
    && !entry.traits.some(trait => /^finesse$/i.test(trait.trim()))) {
    entry = { ...entry, traits: [...entry.traits, 'Finesse'] }
  }
  if (entry) {
    const existingTraits = entry.traits.map(trait => trait.toLowerCase())
    const twinShooter = c.systems.includes('sf2e') && activeFeatsNamed(c, 'Twin Shooter').length > 0
      && operativeGun(entry) && weaponCategory(entry) === 'Simple'
      && ownedWeapons(c, entries).filter(weapon => {
        const candidate = weaponEntry(entries, weapon.name, weapon.id)
        return operativeGun(candidate) && weaponCategory(candidate) === 'Simple' && weaponEquipped(c, entries, weapon)
      }).length >= 2 && weaponEquipped(c, entries, w)
    const added = [
      ...(defensiveArmamentsParry(c, w, entry) || defensiveGunnerParry(c, entry)
        || warriorLegendParry(c, entries, entry)
        || upgrades.some(upgrade => /^Protection Grid(?:\s*\(|$)/i.test(upgrade.name)) ? ['Parry'] : []),
      ...(twinShooter ? ['Agile'] : []),
      ...(upgrades.some(upgrade => upgrade.name === 'Merciful') ? ['Nonlethal'] : []),
      ...(c.systems.includes('sf2e') && supportsMeleeWeaponUpgrade(entry) && upgrades.some(upgrade => upgrade.id === 'homebrew:grappling-module') ? ['Grapple'] : []),
      ...(c.systems.includes('sf2e') && supportsMeleeWeaponUpgrade(entry) && upgrades.some(upgrade => upgrade.id === 'homebrew:shoving-module') ? ['Shove'] : []),
      ...(mechanicMods?.incapacitant ? ['Nonlethal'] : []),
      ...(upgrades.some(upgrade => /^Smuggler's Grip(?:\s*\(|$)/i.test(upgrade.name)) ? ['Concealed'] : []),
    ].filter(trait => !existingTraits.includes(trait.toLowerCase()))
    if (added.length) entry = { ...entry, traits: [...entry.traits, ...added] }
  }
  if (entry && c.className === 'Barbarian' && c.raging && getSettings().barbarianIgnoreAgile
    && entry.traits.some(trait => /^agile$/i.test(trait.trim()))) {
    entry = { ...entry, traits: entry.traits.filter(trait => !/^agile$/i.test(trait.trim())) }
  }
  if (entry && !isRanged(entry) && weaponCategory(entry) !== 'Unarmed'
    && activeFeatsNamed(c, 'Inventive Offensive').length && c.inventiveOffensive?.weaponId === w.id
    && !w.stowed && !w.cheekStored && weaponHeld(c, entries, w)) {
    const runeTraits = w.runes.flatMap(rune => {
      const name = runeName(rune)
      return name === 'Disarming' ? ['Disarm'] : name === 'Shoving' ? ['Shove'] : name === 'Hooked' ? ['Trip'] : []
    })
    const options = inventiveOffensiveOptions([...entry.traits, ...runeTraits])
    const chosen: string[] = []
    const limit = (ranksAt(c, entries).Crafting ?? 0) >= 4 ? 2 : 1
    for (const trait of c.inventiveOffensive.traits) {
      if (chosen.length >= limit) break
      if (options.some(option => option === trait) && inventiveOffensiveOptions(chosen).some(option => option === trait)) chosen.push(trait)
    }
    if (chosen.length) entry = { ...entry, traits: [...entry.traits, ...chosen] }
  }
  const tethered = !!entry && entry.traits.some(trait => /^thrown\b/i.test(trait.trim())) && (
    !!w.livingWeapon && activeFeatsNamed(c, 'Tethered Living Weapon').length > 0 && canBeLivingWeapon(c, entries, w)
    || !!w.verdantWeapon && activeFeatsNamed(c, 'Tethered Verdant Weapon').length > 0 && canBeVerdantWeapon(c, entries, w)
    || !!w.osteoArmament && activeFeatsNamed(c, 'Tethered Osteo Weapon').length > 0 && canBeOsteoArmament(c, entries, w)
    || hasActiveFeatVariant(c, 'Tethered Favored Weapon') && isFavoredWeapon(c, entries, w.name))
  if (tethered && entry && !entry.traits.some(trait => /^tethered(?:\s|$)/i.test(trait.trim()))) {
    entry = { ...entry, traits: [...entry.traits, 'Tethered'] }
  }
  if (entry && entry.name.toLowerCase().includes('slarp') && entry.data.professional_skills) {
    const skillRanks = ranksAt(c, entries)
    const professionalSkills = String(entry.data.professional_skills).split(';').map(skill => skill.trim())
      .filter(skill => skillRankForName(skillRanks, skill) > 0)
    entry = {
      ...entry,
      traits: [...entry.traits.filter(trait => !/^professional\s*\(/i.test(trait)),
        ...(professionalSkills.length ? [`Professional (${professionalSkills.join(' or ')})`] : [])],
      description: entry.description.replace(/ using Geology Lore or Physical Science Lore/gi,
        professionalSkills.length ? ` using ${professionalSkills.join(' or ')}` : ''),
      data: { ...entry.data, professional_skills: professionalSkills.join(';') },
    }
  }
  const traits = (entry?.traits ?? []).map((t) => t.toLowerCase())
  const thrown = traits.some((t) => t.startsWith('thrown'))
  const ranged = isRanged(entry) || !!options.thrown && thrown
  const strongArm = (thrown || w.id === OVERSIZED_THROW.id) && activeFeatsNamed(c, 'Strong Arm').length > 0
  const thrownRange = num(entry?.data.thrown_range)
    || Number(traits.map(trait => /^thrown\s+(\d+)\s*(?:ft\.?|feet)?$/i.exec(trait)?.[1]).find(Boolean) ?? 0)
  const str = abilityMod(c.abilities.str)
  const dex = abilityMod(c.abilities.dex)
  const dexPenalty = Math.max(giantWeaponClumsy(c, entries), conditionPenalty(c, 'dex'))
  const deviseAStratagem = c.systems.includes('pf2e') && c.className === 'Investigator' && c.deviseAStratagemActive
    && !!entry && (isRanged(entry) || traits.includes('agile') || traits.includes('finesse')
      || namedWeaponBaseName(entry).toLowerCase() === 'sap')
  const ability: Ability = deviseAStratagem ? 'int' : ranged ? 'dex' : traits.includes('finesse')
    && dex - dexPenalty > str - conditionPenalty(c, 'str') ? 'dex' : 'str'
  const mod = abilityMod(c.abilities[ability])
  const clumsy = ability === 'dex' ? giantWeaponClumsy(c, entries) : 0
  const attackPenalty = Math.max(clumsy, conditionPenalty(c, ability))
  const divineAttackBonus = hasDivineIntercession(c, 'Iomedae', 'major-boon')
    && !!entry && /^longsword$/i.test(namedWeaponBaseName(entry)) && weaponHeld(c, entries, w) ? 2 : 0
  const firmwareLanguages = technomancerFirmwareLanguages(c, entries)
  const { category, rank, familiarity, martialExperience, proficiencySources } =
    weaponTraining(c, entries, w, entry, !!cairn, firmwareLanguages)
  const strikerWeapon = c.systems.includes('sf2e') && c.className === 'Operative' && hasOperativeStriker(c, entries)
    && !!entry && !ranged && (category === 'Unarmed' || weaponHands(entries, w, c) === 1)
    && (traits.includes('agile') || traits.includes('finesse'))
  const agile = traits.includes('agile')
  const agileGrace = agile && activeFeatsNamed(c, 'Agile Grace').length > 0
  const mapStep = agileGrace ? 3 : agile ? 4 : 5
  const flurry = c.className === 'Ranger' && (selectedSubclass(c, entries)?.replace(/ Edge$/, '') === 'Flurry'
    || activeFeatsNamed(c, 'Manifold Edge').some(feat => feat.choice === 'Flurry'))
  const flurryStep = (c.level >= 17 && rank >= 3 ? 2 : 3) - Number(agile)
  const prof = rank === 0 && martialExperience ? c.level : proficiencyBonus(rank, c.level)
  const m = /(\d+)d(\d+)\s*([A-Za-z]+)?/.exec(String(entry?.data.damage ?? ''))
  const damageType = m?.[3]?.toLowerCase()
  const physicalTypes = ['b', 'p', 's', 'bludgeoning', 'piercing', 'slashing']
  const energyTypes = ['a', 'c', 'e', 'f', 'so', 'acid', 'cold', 'electricity', 'fire', 'sonic']
  const chosenDamageType = mechanicMods?.damageType
  const modifiedDamageType = c.level >= 5 && chosenDamageType
    && (physicalTypes.includes(damageType ?? '') && physicalTypes.includes(chosenDamageType)
      || energyTypes.includes(damageType ?? '') && energyTypes.includes(chosenDamageType)) ? chosenDamageType : m?.[3]
  const dice = m ? w.id === ENERGY_BLAST.id || w.id === SKYFIRE_WING.id || entry?.data.mutagen ? +m[1] : Math.max(cairn || w.id === lashingLimb.id ? Math.max(+m[1], 1 + w.striking) : (+m[1]) * (1 + w.striking), num(entry?.data.named_weapon_damage_dice)) : 0
  const attachedSource = w.attachedTo
    ? ownedWeapons(c, entries).find(source => source.id === w.attachedTo && !source.attachedTo) : undefined
  const twoHandDie = weaponHands(entries, attachedSource ?? w, c) === 2
    ? traits.map(trait => /^two-hand\s+(?:1)?d(4|6|8|10|12)$/i.exec(trait.trim())?.[1]).find(Boolean) : undefined
  const baseDie = m ? Number(twoHandDie ?? m[2]) : 0
  const dieSteps = [4, 6, 8, 10, 12]
  const baseDamageDie = isDeadlySimplicityWeapon(c, entries, entry) && (hasFeat(c, 'Deadly Simplicity') || vindicatorDeadlySimplicity(c, entries))
    ? category === 'Unarmed' ? Math.max(baseDie, 6) : dieSteps.find((step) => step > baseDie) ?? baseDie
    : baseDie
  const mutated = !formAttack && c.systems.includes('pf2e') && activeFeatsNamed(c, 'Mutate Weapon').length > 0
    && FLESHWARP_LIVING_WEAPONS.some(weapon => weapon.id === w.id && activeFeatsNamed(c, 'Living Weapon')
      .some(feat => feat.type === 'Ancestry Feat' && feat.choice === weapon.name))
    ? c.mutateWeapon?.[w.id] : undefined
  const shieldWarfare = activeFeatsNamed(c, 'Shield Warfare').length > 0
    && (String(entry?.data.weapon_group ?? '').toLowerCase() === 'shield' || /^shield (?:bash|boss|spikes)$/i.test(entry?.name ?? ''))
  const die = mutated ? Math.max(baseDamageDie, dieSteps.find(step => step > baseDie) ?? baseDie)
    : shieldWarfare || bestial && c.level >= 7 ? dieSteps.find(step => step > baseDamageDie) ?? baseDamageDie : baseDamageDie
  const heart = activeFeatsNamed(c, "Jotun's Heart").length > 0
  const battleStance = activeStance(c, entries)?.name === "Jotun's Battle Stance"
  const hasReachTrait = traits.some(trait => /^reach(?:\s|$)/i.test(trait))
  const baseReach = num(entry?.data.reach) || (hasReachTrait ? 10 : 5)
  const normalReach = formAttack ? num(formAttack.data.reach) : ranged ? 0
    : form?.source === 'Animal Rage' && w.id === 'bestial:Frog:Tongue' ? 15
    : heart ? 10 + Math.max(0, baseReach - 5)
      + (battleStance && (category === 'Unarmed' ? w.name === 'Fist' : weaponHeld(c, entries, w)) ? 5 : 0)
    : battleStance && weaponHands(entries, w, c) === 2 && !hasReachTrait ? 10
    : c.raging && isFeatEffectActive(c, "Giant's Lunge") || mutated === 'reach' ? Math.max(10, baseReach) : baseReach
  const stature = giantStatureSize(c, entries)
  const scionTransformation = scionTransformationActive(c)
  const reach = normalReach + (normalReach > 0 && !formAttack
    ? stature === 'Huge' ? 10 : stature === 'Large' || !stature && (enlargedChassisSize(c, entries) || scionTransformation) ? 5 : 0 : 0)
    + (normalReach > 0 && !formAttack && hulkingCorpsefolkActive(c) ? 5 : 0)
    + (normalReach > 0 && !formAttack && category !== 'Unarmed'
    && isFeatEffectActive(c, 'Reckless Riding Lunge') && c.mountedCompanionId
    && c.companions?.some(companion => companion.id === c.mountedCompanionId) && weaponHeld(c, entries, w) ? 5 : 0)
  const thiefDexDamage = !ranged && traits.includes('finesse') && rogueRackets(c, entries).includes('Thief')
    && dex > str - conditionValue(c, 'enfeebled')
  const flat = w.id === OFFENSIVE_DEFENSE_WEAPON_ID ? 0 : !ranged || thrown ? thiefDexDamage ? dex : str
    : traits.includes('propulsive') ? str > 0 ? Math.floor(str / 2) : str : 0
  const strengthDamage = formAttack ? !ranged : !ranged ? !thiefDexDamage : thrown || traits.includes('propulsive')
  const damagePenalty = strengthDamage ? conditionValue(c, 'enfeebled') : 0
  const mechanicSpecialization = c.className === 'Mechanic' && c.systems.includes('sf2e') && c.level >= 7 && rank >= 2
    ? (c.level >= 15 ? 2 : 1) * rank : 0
  const barbarianSpecialization = c.className === 'Barbarian' && c.systems.includes('pf2e') && c.level >= 7 && rank >= 2
    ? (c.level >= 15 ? 2 : 1) * rank : 0
  const starfinderSpecialization = c.systems.includes('sf2e') && rank >= 2
    && (c.className === 'Soldier' && c.level >= 7 || c.className === 'Witchwarper' && c.level >= 13
      || c.className === 'Operative' && c.level >= 7)
    ? rank * (c.className === 'Operative' && c.level >= 15 ? 2 : 1) : 0
  const cairnSpecialization = cairn && rank >= 2
    ? classFeatures(entries, c).some(feature => /^greater weapon specialization$/i.test(feature.name)) ? rank * 2
      : classFeatures(entries, c).some(feature => /^weapon specialization$/i.test(feature.name)) ? rank : 0 : 0
  const thaumaturgeSpecialization = isThaumaturge(c) && c.level >= 7 && rank >= 2 ? rank * (c.level >= 15 ? 2 : 1) : 0
  const dragonFormAttack = !!formAttack && form?.source === 'Dragon Transformation'
  const rageDamage = formAttack && !dragonFormAttack ? 0 : rageDamageBonus(c, entries, w, traits, ranged)
  const dragonDamage = rageDamage && barbarianInstinct(c, entries) === 'dragon' && c.draconicRage && c.barbarianDragon
    ? DRAGON_INSTINCTS[c.barbarianDragon]?.damage : undefined
  const elementalDamage = rageDamage && c.raging ? elementalRageType(c, entries) : undefined
  const spiritDamage = rageDamage && c.raging && c.spiritRage && barbarianInstinct(c, entries) === 'spirit'
  const warriorLegendDamage = !formAttack && isWarriorOfLegend(c) && isWarriorLegendWeapon(entry)
    ? conditionValue(c, 'doomed') : 0
  const emblazon = !formAttack ? emblazonWeaponBenefit(c, entries, w) : undefined
  const battleBonus = embodimentOfBattleBonus(c, entries)
  const scorchBonus = !formAttack && entry?.data.named_weapon_source === "South Wind's Scorch Song"
    && movementSpeeds({ ...c, mountedCompanionId: undefined }, entries, { includeStatus: true })
      .some(movement => 'status' in movement && typeof movement.status === 'number' && movement.status > 0)
    ? Math.min(4, 1 + w.striking) : 0
  const regaliaBonus = regaliaDamageBonus(c, entries)
  const empowerment = !formAttack ? thaumaturgeEmpowerment(c, entries, w, dice) : 0
  const emblazonDamage = emblazon?.type === 'normal' && !battleBonus && !scorchBonus && !regaliaBonus ? 1 : 0
  const telluricDamage = c.systems.includes('pf2e') && !ranged && isFeatEffectActive(c, 'Telluric Power')
    && activeFeatsNamed(c, 'Telluric Power').length ? dice : 0
  const damageBonus = (formAttack && form ? (formAttack.data.form_damage_bonus === undefined ? form.damageBonus : num(formAttack.data.form_damage_bonus)) + (dragonFormAttack && !dragonDamage && !elementalDamage && !spiritDamage ? rageDamage : 0) : flat + Math.max(mechanicSpecialization, barbarianSpecialization, cairnSpecialization, starfinderSpecialization, thaumaturgeSpecialization) + (dragonDamage || elementalDamage || spiritDamage ? 0 : rageDamage)
    + (w.id === 'mechanic:turret' && c.subclass === 'Turret' && mechanicMods?.pinpointShot ? abilityMod(c.abilities.int) : 0)
  ) + (scionTransformation && !ranged ? 2 : 0) + warriorLegendDamage - damagePenalty + (propulsiveShield ? dice : 0) + telluricDamage
  + emblazonDamage
  const livingSource = w.name === HAFT_STRIKER_WEAPON.name ? haftStrikerSource(c, entries) : w
  const jousting = !ranged && num(entry?.data.hands) === 1 && (
    c.level >= 4 && hasActiveFeatVariant(c, 'Favored Weapon Jousting') && isFavoredWeapon(c, entries, livingSource?.name ?? w.name)
    || c.level >= 4 && hasFeat(c, 'Verdant Weapon Jousting') && !!livingSource?.verdantWeapon && canBeVerdantWeapon(c, entries, livingSource)
    || c.level >= 4 && activeFeatsNamed(c, 'Weapon Innovation Jousting').length > 0
      && !!livingSource?.inventorInnovation && canBeWeaponInnovation(c, entries, livingSource)
    || c.level >= 14 && (hasFeat(c, 'Living Weapon Joust') || hasFeat(c, 'Living Weapon Jousting')) && !!livingSource?.livingWeapon && canBeLivingWeapon(c, entries, livingSource))
  const pristineLivingWeapon = c.level >= 14
    && ['Pristine Living Weapon', 'Living Weapon', 'Wild Hunter Dedication'].every((name) => hasFeat(c, name))
    && !!livingSource?.livingWeapon && canBeLivingWeapon(c, entries, livingSource)
  const pristineWeapon = c.systems.includes('pf2e') && !!activeFeatsNamed(c, 'Pristine Weapon').length
    && !!livingSource?.verdantWeapon && canBeVerdantWeapon(c, entries, livingSource)
  const baseRange = options.thrown && thrown ? thrownRange : num(entry?.data.range)
  const range = ranged && baseRange > 0
    ? (baseRange + (strongArm ? 10 : 0) + (mechanicMods?.longRange ? boostingTheBasics(c) ? 60 : 30 : 0)) * (w.runes.some(rune => runeBaseName(rune).toLowerCase() === 'impossible') ? 2 : 1)
      * (activeFeatsNamed(c, 'Far Shot').length ? 2 : 1)
      * (w.id === solarianFlare.id && c.systems.includes('sf2e') && activeFeatsNamed(c, 'Homing Mote').length ? 3 : 1) : 0
  const style = soldierStyle(c)
  const areaTrait = entry?.traits.find(trait => /^area(?:\s|$)/i.test(trait))
  const automatic = traits.some(trait => /^automatic(?:\s|$)/i.test(trait))
  const closeQuarters = style?.name === 'Close Quarters' && !ranged && weaponHands(entries, w, c) === 2
  const classDC = isSoldier(c) ? classDifficultyClass(c, entries) : undefined
  const areaAttacks = classDC === undefined ? [] : [
    ...(areaTrait ? [{ name: 'Area Fire', shape: areaTrait.replace(/^area\s*/i, '') }] : []),
    ...(automatic ? [{ name: 'Auto-Fire', shape: `${style?.name === 'Action Hero' ? range : Math.floor(range / 2)}-foot cone` }] : []),
    ...(closeQuarters ? [{ name: 'Soldier feat area', shape: '5-foot burst' }] : []),
  ].map(area => ({ ...area, dc: classDC + (usesWeaponUpgrades(entry) ? w.potency : 0),
    note: `Area Fire and Auto-Fire take two actions; soldier feats use their listed action costs. Basic Reflex save. Failure${style?.name === 'Bombard' ? ' or success (not critical success)' : ''} suppresses enemies until your next turn (-1 circumstance to attacks, -10-foot status to Speeds).${
      !/\bgrenade\b/i.test(`${entry?.name} ${entry?.data.weapon_group ?? ''}`) ? " Primary Target: before the area attack, make a free Strike without increasing MAP; a hit changes that target's successful area save to failure." : ' Grenades and grenade launchers cannot use Primary Target.'}${
      style?.name === 'Bombard' ? ` Exclude up to ${Math.max(0, Math.floor(abilityMod(c.abilities.con) / 2))} allies.` : ''}${style ? ` ${style.description}` : ''}` }))
  const natural = withoutBattleForm(c)
  const thruneosaurusSupport = !ranged && (c.companions ?? []).reduce((dice, companion, index) =>
    companion.type === 'Thruneosaurus Rex' && companion.supportActive
      ? Math.max(dice, !!companionAdvancementFor(c, index).advanced ? 2 : 1) : dice, 0)
  const drakeSupport = !ranged && (c.companions ?? []).reduce((dice, companion, index) =>
    companion.type === 'Riding Drake' && companion.id === c.mountedCompanionId
      ? Math.max(dice, !!companionAdvancementFor(c, index).advanced ? 2 : 1) : dice, 0)
  const horseSupport = !ranged && dice > 0 ? c.companions?.find(companion =>
    companion.id === c.mountedCompanionId && isHorseCompanion(companion.type)) : undefined
  const horseJousting = jousting || traits.some(trait => /^jousting\b/i.test(trait))
  const supportDamage = [
    ...(thruneosaurusSupport ? [{ source: 'Thruneosaurus Support Benefit',
      value: `${thruneosaurusSupport}d6 persistent fire`, note: "Applies when the damaged target is in the thruneosaurus's reach, until the start of your next turn." }] : []),
    ...(drakeSupport ? [{ source: 'Riding Drake Support Benefit',
      value: `${drakeSupport}d4 fire`, note: "Applies while riding the drake when the target is in its reach, until the start of your next turn." }] : []),
    ...(horseSupport ? [{ source: `${horseSupport.type} Support Benefit`,
      value: `${dice * (horseJousting ? 3 : 2) - telluricDamage} (conditional)`,
      note: `Only if the mounted ${horseSupport.type.toLowerCase()} moved at least 10 feet on the action before this melee Strike. ${horseJousting ? 'Includes the jousting bonus; ' : ''}Circumstance bonuses do not stack.` }] : []),
  ]
  const poisonWeaponDice = c.poisonWeaponActive && !formAttack && (category !== 'Unarmed' || !ranged)
    && activeFeatsNamed(c, 'Poison Weapon').length
    ? activeFeatsNamed(c, 'Deadly Poison Weapon').length ? 4
      : activeFeatsNamed(c, 'Improved Poison Weapon').length ? 2 : 1
    : 0
  const desperateWrath = c.raging && isFeatEffectActive(c, 'Desperate Wrath') ? 2 : 0
  const ragingThrower = thrown && activeFeatsNamed(c, 'Raging Thrower').length > 0
  const devastator = classFeatures(entries, c).some(feature => feature.name === 'Devastator')
  const criticalDie = Number(traits.map(trait => /^fatal\s+d(4|6|8|10|12)$/i.exec(trait)?.[1]).find(Boolean) ?? die)
  const innerUpheaval = category === 'Unarmed' && isSpellActive(c, entries, 'Inner Upheaval')
  const innerTypes = ['force', 'spirit', 'vitality', 'void'] as const
  const elementalTypes = { air: 'electricity', earth: 'bludgeoning', fire: 'fire',
    metal: 'slashing', water: 'cold', wood: 'bludgeoning' } as const
  const selectedInnerType = c.innerUpheavalType ?? 'force'
  const innerElement = selectedInnerType in elementalTypes && activeFeatsNamed(c, 'Elemental Fist').length
    ? selectedInnerType as keyof typeof elementalTypes : undefined
  const innerDamageType = innerElement ? elementalTypes[innerElement]
    : innerTypes.find(type => type === selectedInnerType) ?? 'force'
  const naturalForForm = { ...natural, conditions: undefined, feats: natural.feats.filter(feat => feat.name !== 'Eternal Blessing'),
    armors: natural.armors?.map(armor => ({ ...armor, namedArmorActive: armor.namedArmorActive?.filter(name => name !== 'Personal Legend') })),
    activeSpells: natural.activeSpells?.filter(name => name !== 'Inner Upheaval') }
  const ownUnarmed: number = formAttack && form?.source !== ANCESTRAL_AVATAR ? Math.max(0, ...ownedWeapons(naturalForForm, entries)
    .filter(weapon => weaponCategory(weaponEntry(entries, weapon.name, weapon.id)) === 'Unarmed')
    .map((weapon): number => {
      const attack = weaponAttack(naturalForForm, entries, weapon)
      if (form?.source !== 'Naknight Form' && form?.source !== 'Invoke the Leviathan') return attack.attack - desperateWrath
      const ability = form.name === 'Metal' ? 'dex' : 'str'
      if (ability === 'dex' && attack.ability !== 'dex' && !attack.traits.some(trait => /^finesse$/i.test(trait))) return 0
      return attack.attack - desperateWrath + abilityMod(c.abilities[ability]) - attack.mod
    })) : 0
  const mutagenAttack = mutagenAttackModifiers(c, ranged, category === 'Unarmed', traits.some(trait => /^finesse$/i.test(trait)), ability === 'dex', entries)
  const mutagenItem = Math.max(0, mutagenAttack.item - w.potency)
  const ownAttack = mod + prof + w.potency - attackPenalty + divineAttackBonus + desperateWrath + mutagenItem - mutagenAttack.penalty
  const formAttackPenalty = conditionPenalty(c, form?.source === 'Naknight Form' && form.name === 'Metal' || ranged ? 'dex' : 'str')
  const untamedBonus = form?.source === 'Untamed Form' && ownUnarmed > form.attack ? 2 : 0
  const innerBonus = innerUpheaval ? formAttack && untamedBonus && ownUnarmed + untamedBonus > form!.attack + divineAttackBonus ? 0 : 1 : 0
  const innerExtra = Math.max(0, innerBonus - divineAttackBonus)
  const battleExtra = Math.max(0, battleBonus - Math.max(innerBonus, divineAttackBonus))
  const mutateExtra = mutated === 'attack' ? Math.max(0, 1 - Math.max(innerBonus, battleBonus, divineAttackBonus)) : 0
  const blessExtra = c.systems.includes('pf2e') && activeFeatsNamed(c, 'Eternal Blessing').length
    ? Math.max(0, 1 - Math.max(divineAttackBonus, innerBonus, battleBonus, mutateExtra,
      formAttack && form && ownUnarmed + untamedBonus > form.attack + divineAttackBonus ? untamedBonus : 0)) : 0
  const heroism = additionalArmorHeroism(c, wornArmor(c, entries) ?? null)
  const heroismExtra = Math.max(0, (heroism?.value ?? 0) - Math.max(divineAttackBonus, innerBonus, battleBonus,
    mutateExtra, blessExtra, formAttack && form && ownUnarmed + untamedBonus > form.attack + divineAttackBonus ? untamedBonus : 0))
  const attack: number = (formAttack && form ? Math.max(form.attack + divineAttackBonus, ownUnarmed + untamedBonus) + desperateWrath - formAttackPenalty : ownAttack) + innerExtra + battleExtra + mutateExtra + blessExtra + heroismExtra
  const photonCrystal = isSolarianCrystalWeapon(w) && (c.solarianAttunement ?? 'Graviton') === 'Photon'
    ? upgrades.filter(upgrade => /^photon(?:\s*\(|$)/i.test(upgrade.name)).sort((a, b) => b.level - a.level)[0] : undefined
  const gravitonCrystal = isSolarianCrystalWeapon(w) && (c.solarianAttunement ?? 'Graviton') === 'Graviton'
    ? upgrades.filter(upgrade => /^graviton(?:\s*\(|$)/i.test(upgrade.name)).sort((a, b) => b.level - a.level)[0] : undefined
  const gluonCrystal = isSolarianCrystalWeapon(w)
    ? upgrades.filter(upgrade => /^gluon(?:\s*\(|$)/i.test(upgrade.name)).sort((a, b) => b.level - a.level)[0] : undefined
  const energyMutagen = !ranged && (category !== 'Unarmed' || getSettings().energyMutagenUnarmed)
    ? activeEnergyMutagen(c, entries) : undefined
  return {
    entry,
    telluricDamage,
    emblazon, emblazonDamage,
    upgrades,
    pristineLivingWeapon,
    pristineWeapon,
    rageDamage,
    areaAttacks,
    additionalDamage: [...supportDamage,
      ...(empowerment ? [{ source: "Implement's Empowerment", value: String(empowerment),
        note: '2 additional damage per weapon damage die while holding an implement and only a single one-handed weapon, implements, or esoterica.' }] : []),
      ...(energyMutagen && !energyMutagen.benefitsEnded
        ? [{ source: energyMutagen.label, value: `${energyMutagen.damage} ${energyMutagen.type.toLowerCase()}`, note: '' }] : []),
      ...(c.systems.includes('pf2e') && traits.includes('tearing')
        ? [{ source: 'Tearing', value: `${w.striking >= 2 ? 2 : 1} persistent bleed`, note: '' }] : []),
      ...(w.id.startsWith('pf2e:graft:bleeding-canines') && dice > 0
        ? [{ source: 'Bleeding Canines', value: `${dice} persistent bleed (critical hit)`,
          note: 'On a critical hit, deal 1 persistent bleed damage per weapon damage die.' }] : []),
      ...(c.systems.includes('pf2e') && isFeatEffectActive(c, 'Torch Goblin') && !ranged && dice > 0
        ? [{ source: 'Torch Goblin', value: `${dice} fire`, note: '' }] : []),
      ...(regaliaBonus > Math.max(battleBonus, scorchBonus) ? [{ source: 'Regalia (status)', value: String(regaliaBonus), note: '' }] : []),
      ...(battleBonus && battleBonus >= Math.max(scorchBonus, regaliaBonus) ? [{ source: 'Embodiment of Battle (status)', value: `${battleBonus}`, note: '' }] : []),
      ...(scorchBonus > battleBonus && scorchBonus >= regaliaBonus ? [{ source: "South Wind's Scorch Song (status)", value: `${scorchBonus} fire`,
        note: 'Applies when the Strike deals fire damage.' }] : []),
      ...(innerUpheaval ? [{ source: 'Inner Upheaval',
        value: `${1 + Math.floor((Math.ceil(c.level / 2) - 1) / 4)}d6 ${innerDamageType}`,
        note: 'Applies only to the unarmed Strike or Flurry of Blows made as part of casting Inner Upheaval.' }] : []),
      ...(c.systems.includes('pf2e') && isSpellActive(c, entries, 'Qi Form') ? [{ source: 'Qi Form',
        value: `1d6 ${(['force', 'spirit', 'vitality', 'void'] as const).find(type => type === c.qiFormType) ?? 'force'}`,
        note: 'Applies to all your Strikes; weapons and unarmed attacks lose the nonlethal trait.' }] : []),
      ...(emblazon?.type === 'energy' ? [{ source: 'Emblazon Energy', value: `1d${emblazon.die} ${emblazon.energy}`,
        note: undefined }] : []),
      ...(c.aimActive && c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack
        && (ranged && !traits.some(trait => /^area(?:\s|$)/i.test(trait))
          || hasOperativeStriker(c, entries) && !ranged && (category === 'Unarmed' || weaponHands(entries, w, c) === 1)
            && traits.some(trait => /^(agile|finesse)$/i.test(trait)))
        ? [{ source: 'Aim', value: `${1 + [5, 11, 17].filter(level => c.level >= level).length}d${activeFeatsNamed(c, 'Devastating Aim').length ? 6 : 4} precision`,
          note: 'Against your mark within the weapon’s first range increment.' }] : []),
      ...(poisonWeaponDice ? [{ source: 'Poison Weapon', value: `${poisonWeaponDice}d4 poison`, note: undefined }] : []),
      ...(w.id !== 'mechanic:turret' && isFeatEffectActive(c, "Infused with Belkzen's Might") ? [{
        source: "Infused with Belkzen's Might",
        value: `${1 + Math.floor(c.feats.filter(feat => featTakenLevel(feat) <= c.level
          && (["Tattooed Historian Dedication", "Infused with Belkzen's Might"].includes(feat.name)
            || archetypesOf(selectedFeatEntry(c, entries, feat.name, feat.sourceId)).includes('Tattooed Historian'))).length / 2)} spirit`,
        note: 'Until the end of your next turn; expend one use of Storied Skin’s Living History.',
      }] : []),
      ...(w.id !== 'mechanic:turret' && hasDivineIntercession(c, 'Pharasma', 'moderate-boon') ? [{ source: 'Pharasma (Moderate Boon)',
        value: '1 vitality vs. undead', note: 'Applies to your Strikes against undead.' }] : []),
      ...(entry?.data.raptorial_edge ? [{ source: 'Raptorial Edge', value: '1d6 acid',
      note: `${upgrades.some(upgrade => upgrade.name === 'Merciful') ? 'Merciful suppresses persistent damage.' : `Critical hit: ${raptorialEdgeImproved(c, w) ? '2d10' : '1d10'} persistent acid damage.`}${raptorialEdgeImproved(c, w) ? ' Acid damage ignores acid resistance.' : ''}` }] : []),
      ...(dragonDamage ? [{ source: 'Draconic Rage', value: `${rageDamage} ${dragonDamage}`, note: 'Additional damage from Draconic Rage.' }] : []),
      ...(elementalDamage ? [{ source: 'Elemental Rage', value: `${rageDamage} ${elementalDamage}`, note: 'Additional damage from Elemental Rage.' }] : []), ...(formAttack ? [
      ...(formAttack.data.persistent_bleed && form
        ? [{ source: form.source, value: `${formAttack.data.persistent_bleed} persistent bleed`, note: 'Persistent bleed from the Deinonychus talon.' }] : []),
      ...(formAttack.data.persistent_poison && form
        ? [{ source: form.source, value: `${formAttack.data.persistent_poison} persistent poison`, note: 'Persistent poison from the battle form.' }] : []),
      ...(formAttack.data.extra_damage && form
        ? [{ source: form.source, value: String(formAttack.data.extra_damage), note: 'Additional damage from the battle form.' }] : []),
      ...(dragonFormAttack && spiritDamage ? [{ source: 'Spirit Rage', value: `${rageDamage} spirit`, note: 'The attack gains ghost touch while using Spirit Rage.' }] : []),
    ]
      : [...divineAttackDamage(c), ...namedWeaponDamage(entry),
      ...(dice > 0 && category !== 'Unarmed' && isSpellActive(c, entries, 'Gravity Weapon')
        ? [{ source: 'Gravity Weapon', value: `${dice * 2}`, note: '' }] : []),
      ...(spiritDamage ? [{ source: 'Spirit Rage', value: `${rageDamage} spirit`, note: 'The attack gains ghost touch while using Spirit Rage.' }] : []),
      ...(rageDamage > 0 && physicalTypes.includes(String(modifiedDamageType ?? '').toLowerCase())
        && barbarianInstinct(c, entries) === 'bloodrager'
        ? [{ source: 'Blood Rage', value: `${Math.floor(rageDamage / 2)} persistent bleed`, note: '' }] : []),
      ...(bestial && traits.includes('venomous') ? [{ source: 'Venomous', value: `${w.striking >= 2 ? 2 : 1} persistent poison`,
        note: 'Persistent poison from a venomous unarmed attack.' }] : []),
      ...(c.systems.includes('sf2e') && entry?.data.granted_by_feat === 'Shearing Beak' && entry.name === 'Beak'
        && activeFeatsNamed(c, 'Tetrodotoxic Beak').length ? [{ source: 'Tetrodotoxic Beak',
          value: `${dice >= 3 ? 2 : 1} persistent poison`,
          note: `Toxic Tear replaces this with ${dice}d4 persistent poison on a hit against a grabbed, helpless, prone, or restrained creature.` }] : []),
      ...(bugBite ? [{ source: 'Bug Bite', value: `${dice} persistent poison (critical hit)`,
        note: 'On a critical hit, deal 1 persistent poison damage per weapon damage die.' }] : []),
      ...(w.id === ENERGY_BLAST.id ? [{ source: 'Core Cannon', value: '3d6 force',
        note: 'Critical hit: 10 persistent fire damage. Striking and property runes have no effect.' }] : []),
      ...(w.id === VENOM_SPUR.id ? [{ source: 'Venom Spur', value: '1d4 persistent poison', note: '' }] : []),
      ...(w.id === SKYFIRE_WING.id ? [{ source: 'Skyfire Wings', value: `${2 * skyfireDice(c)} persistent electricity (critical hit)`,
        note: 'On a critical hit, the target takes persistent electricity damage.' }] : []),
      ...(sparkFist || !options.thrown && sparkFistAppliesToGauntlet(c, entry) ? [{ source: 'Spark Fist', value: `${dice} fire`,
        note: `Activate with one action, once per minute, until the end of your next turn. Each successful ${sparkFist ? 'fist' : 'gauntlet'} Strike also deals ${dice} fire damage to you.` }] : []),
      ...((w.id === 'sf2e:solarian:solar-weapon' || w.id === 'sf2e:solarian:twin-weapon')
        && (c.solarianAttunement ?? 'Graviton') === 'Photon'
        ? [{ source: 'Photon-Attuned', value: `${Math.ceil(c.level / 2)} fire`,
          note: 'A photon-attuned solar weapon adds fire damage equal to half your level, rounded up.' }] : []),
      ...(photonCrystal ? [{ source: photonCrystal.name, value: '1d6 fire',
        note: photonCrystal.level >= 14
          ? 'Photon attuned: critical hit forces DC 31 Fortitude or blinded for 2 rounds; fire damage ignores resistance.'
          : 'Photon attuned: critical hit forces DC 23 Fortitude or blinded for 1 round.' }] : []),
      ...(gravitonCrystal && modifiedDamageType ? [{ source: gravitonCrystal.name, value: `1d6 ${modifiedDamageType}`,
        note: gravitonCrystal.level >= 14
          ? 'Graviton attuned: critical hit forces DC 31 Fortitude or slowed 1 for 2 rounds; hitting an immobilized or suppressed creature forces DC 31 Fortitude or prone.'
          : 'Graviton attuned: critical hit forces DC 23 Fortitude or slowed 1 until the end of your next turn.' }] : []),
      ...(gluonCrystal ? [{ source: gluonCrystal.name,
        value: `1d${gluonCrystal.level >= 15 ? 10 : gluonCrystal.level >= 12 ? 8 : gluonCrystal.level >= 9 ? 6 : 4} persistent bleed`,
        note: 'On a critical hit, the target is clumsy 1 until it recovers from this bleed damage.' }] : []),
      ])],
    traits: [...new Set([...(innerUpheaval && innerElement ? [innerElement[0].toUpperCase() + innerElement.slice(1)] : []), ...(entry?.traits ?? []).filter(trait => !(hasOperativeSniper(c, entries) && isRanged(entry)
      && String(entry?.data.weapon_group ?? '').toLowerCase() === 'sniper'
      && /^(unwieldy|volley)(?:\s|$)/i.test(trait))),
      ...w.runes.map((rune) => runeName(rune)).filter((rune) => rune === 'Holy' || rune === 'Unholy'),
      ...(w.runes.some((rune) => runeName(rune) === 'Hooked') && !traits.includes('trip') ? ['Trip'] : []),
      ...(w.runes.some((rune) => runeName(rune) === 'Grappling') && weaponRuneApplies(entries, w, 'Grappling')
        && !traits.includes('grapple') ? ['Grapple'] : []),
      ...(w.runes.some((rune) => runeName(rune) === 'Disarming') && weaponRuneApplies(entries, w, 'Disarming')
        && !traits.includes('disarm') ? ['Disarm'] : []),
      ...(w.runes.some((rune) => runeName(rune) === 'Shoving') && weaponRuneApplies(entries, w, 'Shoving')
        && !traits.includes('shove') ? ['Shove'] : []),
      ...(w.runes.some((rune) => runeName(rune) === 'Parrying') && weaponRuneApplies(entries, w, 'Parrying')
        && !traits.includes('parry') ? ['Parry'] : []),
      ...(activeFeatsNamed(c, 'Raise Haft').length > 0 && weaponHands(entries, w, c) === 2
        && !traits.includes('parry') ? ['Parry'] : []),
      ...(jousting && !traits.some((trait) => /^jousting\b/.test(trait)) ? ['Jousting'] : [])])].sort((a, b) => a.localeCompare(b)),
    criticalSpecialization: !formAttack && w.id !== venomousVeskJaws.id && (nephilimBrutality || hydraulicFist || witchAttackIds.has(w.id) && w.id !== witchQuills.id || isBlessedArmament(c, entries, w) || !!familiarity?.criticalSpecialization
      || arcaneFists && c.level >= 5 && String(entry?.data.weapon_group ?? '').toLowerCase() === 'brawling'
      || c.systems.includes('pf2e') && rogueRackets(c, entries).includes('Avenger') && isFavoredWeapon(c, entries, w.name)
      || c.systems.includes('pf2e') && entry?.systems.includes('pf2e') && c.level >= 5
        && getSettings().unconventionalWeaponCriticalSpecialization && !!unconventionalWeapon(c, entries, entry)
      || c.systems.includes('sf2e') && c.className === 'Technomancer' && c.level >= 5
        && firmwareLanguages.has('DPS++') && traits.includes('tech') && ['Simple', 'Martial'].includes(category)
      || !!familiarity?.pirateCriticalSpecialization && rank >= 2
      || category === 'Unarmed' && activeFeatsNamed(c, 'Iruxi Unarmed Cunning').length > 0
      || c.level >= 5 && iruxiAttackIds.has(w.id) && activeFeatsNamed(c, 'Iruxi Armaments').length > 0
      || c.level >= 5 && veskAttacks.some(attack => attack.id === w.id) && activeFeatsNamed(c, 'Brutal Anatomy').length > 0
      || c.level >= 5 && pahtraAttacks.some(attack => attack.id === w.id) && activeFeatsNamed(c, 'Predatory').length > 0
      || c.systems.includes('sf2e') && c.level >= 5 && corpsefolkAttacks.some(attack => attack.id === w.id
        && activeFeatsNamed(c, 'Biting Corpsefolk').some(feat => corpsefolkAttackName(feat.choice) === attack.name))
      || c.systems.includes('sf2e') && entry?.data.granted_by_feat === 'Bone Shards'
        && activeFeatsNamed(c, 'Bone Shards').length > 0
      || c.level >= 5 && w.id === shirrenJaws.id && hasShirrenJaws(c, entries)
      || c.level >= 5 && w.id === goblinJaws.id && hasGoblinJaws(c, entries)
      || c.level >= 5 && w.id === ijtikriBodySlam.id && hasIjtikriBodySlam(c, entries)
      || c.level >= 7 && (w.id === 'sf2e:solarian:solar-weapon' || w.id === 'sf2e:solarian:twin-weapon' || w.id === solarianFlare.id)
      || c.systems.includes('sf2e') && c.className === 'Operative' && c.level >= 5 && rank >= 2
      || c.systems.includes('sf2e') && c.className === 'Mechanic' && c.level >= 5 && rank >= 2
      || isThaumaturge(c) && c.level >= 5 && thaumaturgeImplements(c).includes('Weapon') && c.thaumaturge?.weaponId === w.id
      || isSoldier(c) && c.level >= 5 && traits.some(trait => /^(?:area|automatic)(?:\s|$)/i.test(trait))),
    animalStrengthCritical: animalFeatureActive && activeFeatsNamed(c, 'Animal Strength').length > 0,
    propulsiveShield,
    criticalNote: w.id === venomousVeskJaws.id ? `${dice} persistent poison damage on a critical hit.`
      : formAttack?.data.critical_bleed ? `${formAttack.data.critical_bleed} persistent bleed on a critical hit.`
      : propulsiveShield && (c.solarianAttunement ?? 'Graviton') === 'Photon'
        ? '1d8 persistent fire damage on a critical hit.'
      : w.id === solarianFlare.id && (c.solarianAttunement ?? 'Graviton') === 'Photon'
        ? '1d6 persistent fire damage on a critical hit.'
      : w.id === solarianFlare.id && (c.solarianAttunement ?? 'Graviton') === 'Graviton'
        ? `Attempt to Trip the target as a free action, even without a free hand or adjacency.${propulsiveShield ? ' +2 circumstance bonus to the Trip attempt.' : ''}`
      : cairn ? `On a critical hit, Fortitude save against ${classDifficultyClass(c, entries) ?? 'your class DC'} or stunned 1 for 1 round.` : undefined,
    criticalNoteSource: w.id === venomousVeskJaws.id ? 'Venomous Jaws'
      : formAttack?.data.critical_bleed ? 'Dinosaur Form'
      : w.id === solarianFlare.id ? propulsiveShield
        ? (c.solarianAttunement ?? 'Graviton') === 'Photon' ? 'Propulsive Shield' : 'Solar Flare and Propulsive Shield'
        : 'Solar Flare'
      : cairn ? 'Cairn Form' : undefined,
    ability,
    mod,
    prof,
    rank,
    item: w.potency,
    attack,
    multipleAttackPenalties: [0, -mapStep, -2 * mapStep],
    huntedPreyMultipleAttackPenalties: flurry ? [0, -flurryStep, -2 * flurryStep] : undefined,
    breakdown: {
      total: attack,
      parts: formAttack && form ? [
        { label: form.source, value: form.attack },
        ...(formAttackPenalty ? [{ label: 'Conditions (status)', value: -formAttackPenalty }] : []),
        ...(divineAttackBonus ? [{ label: 'Iomedae (Major Boon) (status)', value: divineAttackBonus }] : []),
        ...(desperateWrath ? [{ label: 'Desperate Wrath (circumstance)', value: desperateWrath }] : []),
        ...(ownUnarmed + untamedBonus > form.attack + divineAttackBonus ? [{ label: 'Higher own unarmed attack modifier',
          value: ownUnarmed - form.attack - divineAttackBonus }] : []),
        ...(untamedBonus && ownUnarmed + untamedBonus > form.attack + divineAttackBonus
          ? [{ label: 'Untamed Form (status)', value: untamedBonus }] : []),
        ...(innerExtra ? [{ label: 'Inner Upheaval (status)', value: innerExtra }] : []),
        ...(battleExtra ? [{ label: 'Embodiment of Battle (status)', value: battleExtra }] : []),
        ...(blessExtra ? [{ label: 'Eternal Blessing (status)', value: blessExtra }] : []),
        ...(heroismExtra ? [{ label: `${heroism!.source} (status)`, value: heroismExtra }] : []),
      ] : [
        { label: ABILITY_LABEL[ability], value: mod, ...(deviseAStratagem ? { note: 'Devise a Stratagem' } : {}) },
        { label: 'Proficiency', value: prof, note: `${RANKS[rank]} (${proficiencySources.join(', ')})` },
        { label: 'Effective weapon potency (item)', value: w.potency },
        ...(mutagenItem ? [{ label: `${mutagenAttack.source} (item)`, value: mutagenItem }] : []),
        ...(mutagenAttack.penalty ? [{ label: `${mutagenAttack.penaltySource} (drawback)`, value: -mutagenAttack.penalty }] : []),
        ...(divineAttackBonus ? [{ label: 'Iomedae (Major Boon) (status)', value: divineAttackBonus }] : []),
        ...(innerExtra ? [{ label: 'Inner Upheaval (status)', value: innerExtra }] : []),
        ...(battleExtra ? [{ label: 'Embodiment of Battle (status)', value: battleExtra }] : []),
        ...(mutateExtra ? [{ label: 'Mutate Weapon (status)', value: mutateExtra }] : []),
        ...(blessExtra ? [{ label: 'Eternal Blessing (status)', value: blessExtra }] : []),
        ...(heroismExtra ? [{ label: `${heroism!.source} (status)`, value: heroismExtra }] : []),
        ...(desperateWrath ? [{ label: 'Desperate Wrath (circumstance)', value: desperateWrath }] : []),
        ...(attackPenalty ? [{ label: clumsy >= conditionPenalty(c, ability)
          ? `${giantClumsySource(c, entries)}: clumsy (status)`
          : 'Conditions (status)', value: -attackPenalty }] : []),
      ],
      notes: [
        `Multiple attack penalty: 0/${signed(-mapStep)}/${signed(-2 * mapStep)}${agileGrace ? ' (Agile Grace)' : agile ? ' (Agile)' : ''}.`,
        ...(arcaneFists && !formAttack && category === 'Unarmed' ? ['Arcane Fists: no penalty for making a lethal attack with this unarmed attack.'] : []),
        ...(w.id === solarianFlare.id && c.systems.includes('sf2e') && activeFeatsNamed(c, 'Homing Mote').length
          ? ['Homing Mote: ignore the target’s concealment and cover within the first range increment.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack
          && (ranged && !traits.some(trait => /^area(?:\s|$)/i.test(trait))
            || hasOperativeStriker(c, entries) && !ranged && (category === 'Unarmed' || weaponHands(entries, w, c) === 1)
              && traits.some(trait => /^(agile|finesse)$/i.test(trait)))
          ? [`Aim: against your mark${ranged ? activeFeatsNamed(c, 'Extreme Accuracy').length
              ? ' within the first four range increments' : activeFeatsNamed(c, 'Keep Them In Your Sights').length
                ? ' within the first or second range increment' : ' within the first range increment' : ''}, deal ${c.level >= 17 ? 4 : c.level >= 11 ? 3 : c.level >= 5 ? 2 : 1}d${activeFeatsNamed(c, 'Devastating Aim').length ? 6 : 4} precision damage and reduce its cover bonus to AC by ${c.level >= 17 ? 4 : c.level >= 11 ? 2 : 1}.`,
            ...(ranged && activeFeatsNamed(c, 'Extreme Accuracy').length ? ['Extreme Accuracy: ignore range penalties against your mark within four range increments.'] : []),
            ...(c.level >= 15 ? ['Critical Aim: the first successful Strike against your mark after Aiming each round applies critical specialization.'] : []),
            ...(c.level >= 17 ? ['Tactical Barrage: attacks against your mark use a multiple attack penalty of -3/-6 (-2/-4 with agile).'] : [])] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged && !areaTrait
          && activeFeatsNamed(c, 'Instinctive Aim').length
          ? ['Instinctive Aim (1 action): Interact to draw a ranged weapon or Switch Hands, then Aim.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged && !areaTrait
          && traits.some(trait => /^(analog|tech)$/i.test(trait)) && activeFeatsNamed(c, 'Mobile Aim').length
          ? ['Mobile Aim (1 action): Stride, then Aim with this gun.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged && !areaTrait
          && traits.some(trait => /^(analog|tech)$/i.test(trait)) && activeFeatsNamed(c, 'Weakening Shot').length
          ? ['Weakening Shot (2 actions): Aim, then Strike against your mark; on a hit, choose clumsy 1 or enfeebled 1 until the end of your next turn (2 on a critical hit).'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged
          && activeFeatsNamed(c, 'Peek').length
          ? ['Peek (1 action): make a ranged Strike, then Take Cover.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged && !areaTrait
          && traits.some(trait => /^(analog|tech)$/i.test(trait)) && activeFeatsNamed(c, 'Hampering Shot').length
          ? ['Hampering Shot (2 actions): Aim, then Strike against your mark; on a hit, it is off-guard until the end of your next turn.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged && !areaTrait
          && traits.some(trait => /^(analog|tech)$/i.test(trait)) && activeFeatsNamed(c, 'Disarming Shot').length
          ? ['Disarming Shot (2 actions): Aim, then Strike against your mark; on a hit, use the same attack roll against Reflex DC to Disarm. Counts as two attacks for MAP, but MAP increases only after this action.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged && !areaTrait
          && traits.some(trait => /^(analog|tech)$/i.test(trait)) && activeFeatsNamed(c, 'Toppling Shot').length
          ? ['Toppling Shot (2 actions): Aim, then Strike against your mark; on a hit, push it 5 feet and on a critical hit knock it prone. A collision deals bludgeoning damage equal to Aim damage to the target and object or creature struck.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged && !areaTrait
          && traits.some(trait => /^(analog|tech)$/i.test(trait)) && activeFeatsNamed(c, 'Impeding Shot').length
          ? ['Impeding Shot (2 actions): Aim, then Strike against your mark; on a hit, it is slowed 1 until the end of its next turn and, if flying, falls 10 feet.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged && !areaTrait
          && traits.some(trait => /^(analog|tech)$/i.test(trait)) && activeFeatsNamed(c, 'Muzzle Flash').length
          ? ['Muzzle Flash (2 actions): Aim, then Strike against your mark; on a hit within your first range increment, it is dazzled until the end of your next turn.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged && !areaTrait
          && traits.some(trait => /^(analog|tech)$/i.test(trait)) && activeFeatsNamed(c, 'Hair Trigger').length && weaponHeld(c, entries, w)
          ? ['Hair Trigger: react with a ranged Strike against the last creature you Aimed at since your last turn when it moves, uses a manipulate action, makes a ranged attack, or leaves a square during movement. The Strike ignores and does not increase MAP.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged
          && activeFeatsNamed(c, 'Opportune Retort').length
          ? ['Opportune Retort: when a creature critically fails a melee attack against you, react with a ranged Strike against it.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged
          && activeFeatsNamed(c, 'Tactical Swap').length
          ? ['Tactical Swap (1 action, once per round): after a ranged Strike misses or deals no damage, Switch Hands or Interact to swap weapons and Strike the same target with the new weapon.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && !formAttack && ranged
          && activeFeatsNamed(c, 'Twin Draw').length
          ? ['Twin Draw (1 action): with two free hands, draw up to two one-handed weapons and Aim.'] : []),
        ...(c.systems.includes('sf2e') && c.ancestry === 'Vesk' && activeFeatsNamed(c, 'Overcome Shame').length
          ? ['Overcome Shame: after a critical failure with a Strike, once per 10 minutes, reroll your next Strike before the end of your turn with the same weapon and target; roll twice and use the higher result. If it misses, you become off-guard until the end of your next turn.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && c.subclass === 'Ghost' && ranged
          ? ['Ghost: Aim as a free action against a target you are undetected by.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && c.subclass === 'Ghost'
          && c.level >= 9 && !formAttack
          ? ['Ghost Tap (free action): after a successful Strike against a target you were hidden from or undetected by, attempt Deception against its Will DC; on a success, become hidden from it, or undetected on a critical success.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && c.subclass === 'Infiltrator'
          && !formAttack
          ? ['Sabotage (1 action): target a detected tech creature or item within 15 feet with Computers; range increases to 30/45/60 feet at expert/master/legendary. A success glitches it for 2 rounds, a critical success for 1 minute; failure makes it immune until the end of your next turn, and critical failure for 10 minutes.',
            ...(c.level >= 9 ? ['Enhanced Exploit: critically hit a tech creature to Sabotage it as a free action; react to a tech creature or tech-weapon user critically failing a melee attack against you to Sabotage the triggering creature or weapon.'] : [])] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative'
          && strikerWeapon && !formAttack
          ? ['Reactive Step (reaction): when a creature within reach leaves a square during a move action, Step up to twice directly toward it.',
            ...(c.level >= 9 ? ['Overwhelming Strike (free action): when a Strike hits your mark and deals damage, choose enfeebled 1, off-guard, or suppressed until the end of your next turn; the target is then immune until the end of its next turn.'] : [])] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && activeFeatsNamed(c, 'Bloody Wounds').length
          ? [`Bloody Wounds: a critical hit against your mark deals ${c.level >= 17 ? 4 : c.level >= 11 ? 3 : c.level >= 5 ? 2 : 1} persistent bleed damage.`] : []),
        ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Overwhelming Assault').length
          ? [`Overwhelming Assault: attacks against suppressed targets use a multiple attack penalty of ${agile ? '-3/-6' : '-4/-8'}.`] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Mechanic' && activeFeatsNamed(c, 'Apocalyptic Explosions').length
          && (areaTrait || automatic) ? ['Apocalyptic Explosions: Area Fire and Auto-Fire areas are doubled.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Soldier' && automatic
          && activeFeatsNamed(c, 'Ammo Hoarder').length
          ? ['Ammo Hoarder: Auto-Fire expends ammunition equal to the number of targets in the area, not twice that number.'] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Soldier' && areaTrait
          && activeFeatsNamed(c, 'Run Hot').length
          ? ['Run Hot (3 actions): Area Fire twice, ignore unwieldy, and grant creatures in the second area +2 circumstance to saves; this weapon cannot be used until after your next turn or you take cold damage.'] : []),
        ...(c.systems.includes('sf2e') && activeFeatsNamed(c, 'Advantageous Assault').length && category !== 'Unarmed'
          ? [`Advantageous Assault: a Strike against a frightened or bleeding creature deals +${dice} circumstance damage.`] : []),
        ...(c.systems.includes('sf2e') && c.className === 'Operative' && c.subclass === 'Skirmisher' && ranged
          && weaponHands(entries, w, c) === 1
          ? ['Skirmisher: ranged Strikes with this weapon do not trigger reactions triggered by ranged attacks.',
            ...(c.level >= 9 ? [`Against an adjacent enemy, maximize the ${c.level >= 17 ? 'two lowest-rolled weapon damage dice' : 'lowest-rolled weapon damage die'}.`] : [])] : []),
        ...(hasOperativeSniper(c, entries, 9)
          && ranged && String(entry?.data.weapon_group ?? '').toLowerCase() === 'sniper'
          ? ['Sniper: your first failed ranged Strike against your mark does not count toward your multiple attack penalty; Reload this weapon as a free action once per turn.'] : []),
        ...(bestial && w.id === 'bestial:Spider:Web' ? [`Web deals no damage. On a hit, the target takes a -10-foot circumstance penalty to Speeds for 1 round; a second hit while penalized immobilizes it until it Escapes against ${classDifficultyClass(c, entries) ?? 'your class DC'}.`] : []),
        ...(rageDamage && barbarianInstinct(c, entries) === 'superstition' ? [`Superstitious Resilience: Rage damage is ${traits.includes('agile') ? Math.floor((c.level >= 15 ? 16 : c.level >= 7 ? 8 : 4) / 2) : c.level >= 15 ? 16 : c.level >= 7 ? 8 : 4} against creatures you witnessed Cast a Spell in the last hour.`] : []),
        ...(c.raging && activeFeatsNamed(c, 'Furious Finish').length
          ? ['Furious Finish: on a hit, add a circumstance damage bonus equal to the rounds remaining in Rage (maximum 10); after the Strike, Rage ends and you are fatigued until you rest for 10 minutes.'] : []),
        ...(c.raging && activeFeatsNamed(c, 'Perfect Clarity').length
          ? [`Perfect Clarity: reroll a failed or critically failed attack at ${signed(attack + Math.max(0, 2 - desperateWrath))} (+2 circumstance; circumstance bonuses do not stack), use the better result, then end Rage.`] : []),
        ...(c.systems.includes('pf2e') && ranged && category !== 'Unarmed' && activeFeatsNamed(c, "Hunter's Aim").length
          ? [`Hunter's Aim (2 actions): Strike hunted prey at ${signed(attack + Math.max(0, 2 - desperateWrath))} (+2 circumstance; circumstance bonuses do not stack); ignore its concealed condition and lesser cover.`] : []),
        ...(!ranged && activeFeatsNamed(c, 'Intimidating Strike').length
          ? ['Intimidating Strike: a damaging hit makes the target frightened 1, or frightened 2 on a critical hit.'] : []),
        ...(!ranged && activeFeatsNamed(c, 'Reactive Strike').length
          ? [`Reactive Strike: ${signed(attack)} against a creature within reach that uses a manipulate or move action, makes a ranged attack, or leaves a square during a move action. Ignore multiple attack penalty; this Strike does not increase it. A critical hit disrupts a triggering manipulate action.`] : []),
        ...(!ranged && activeFeatsNamed(c, 'Whirlwind Strike').length
          ? ['Whirlwind Strike: Strike each enemy within reach; all attacks count toward multiple attack penalty, but increase it only after all Strikes.'] : []),
        ...(!ranged && c.raging && activeFeatsNamed(c, 'Cleave').length
          ? [`Cleave: after a melee Strike reduces an enemy to 0 HP, Strike another enemy adjacent to it.${activeFeatsNamed(c, 'Great Cleave').length ? ' Great Cleave allows further Strikes against adjacent enemies while each Strike reduces its target to 0 HP.' : ''}`] : []),
        ...(!ranged && category === 'Unarmed' && c.raging && activeFeatsNamed(c, 'Meditate on This!').length
          ? [`Meditate on This!: until the start of your next turn after activating, a creature hit by an unarmed Strike or dealing adjacent piercing, slashing, or bleed damage to you attempts a Will save against ${classDifficultyClass(c, entries) ?? 'your class DC'}: success frightened 1, failure frightened 2, critical failure frightened 3 and fleeing until the end of its next turn. Each creature is immune for 1 minute.`] : []),
        ...((!ranged || ragingThrower) && criticalDie && activeFeatsNamed(c, 'Brutal Critical').length
          ? [`Brutal Critical: on a critical Strike, add 1d${criticalDie} damage and deal 2d${criticalDie} persistent bleed.`] : []),
        ...((!ranged || ragingThrower) && devastator
          ? ['Devastator: ignore up to 10 resistance to physical damage from this Strike.'] : []),
        ...(!ranged && c.raging && activeFeatsNamed(c, 'Shattering Blows').length
          ? [`Shattering Blows: melee Strike damage ignores the first ${devastator ? 10 : 5} Hardness of an object.`] : []),
        ...(!ranged && category === 'Unarmed' && ['b', 'bludgeoning'].includes((modifiedDamageType ?? '').toLowerCase())
          && activeFeatsNamed(c, 'Brutal Crush').length
          ? ['Brutal Crush: after a bludgeoning morph or polymorph unarmed Strike, hit the same target with a bludgeoning unarmed Strike to inflict stupefied 2 for 1 round, or 3 on a critical hit.'] : []),
        ...(!ranged && c.raging && activeFeatsNamed(c, 'Disarming Assault').length
          ? ['Disarming Assault: after this melee Strike hits, attempt to Disarm the target.'] : []),
        ...((!ranged || thrown) && c.raging && activeFeatsNamed(c, 'Follow-up Assault').length
          ? ['Follow-up Assault: after a missed melee Strike, Strike with the same weapon, adding backswing and forceful for that Strike.'] : []),
        ...(!ranged && activeFeatsNamed(c, 'Instinctive Strike').length
          ? ['Instinctive Strike: ignore the concealed or hidden flat check against an opponent detected using scent.'] : []),
        ...(c.raging && activeFeatsNamed(c, 'Knockback').length
          ? [`Knockback: after a successful Strike, push the target 5 feet and optionally follow.${activeFeatsNamed(c, 'Awesome Blow').length ? ' Awesome Blow can replace this with an Athletics check for Shove and Trip.' : ''}`] : []),
        ...(!ranged && c.raging && activeFeatsNamed(c, 'Furious Grab').length
          ? ['Furious Grab: after a successful Strike, grab the target if you have a free hand or used a grapple weapon.'] : []),
        ...(!ranged && category !== 'Unarmed' && ['b', 'bludgeoning'].includes((modifiedDamageType ?? '').toLowerCase())
          && activeFeatsNamed(c, 'Resounding Blow').length
          ? ['Resounding Blow: on a damaging hit, deafen the target until the start of your next turn, or for 1 minute on a critical hit.'] : []),
        ...(!ranged && c.raging && isFeatEffectActive(c, 'Come and Get Me') && activeFeatsNamed(c, 'Vengeful Strike').length
          ? ['Vengeful Strike: react to a successful attack against you with a melee Strike; a critical hit against you allows a free action instead.'] : []),
        ...(!ranged && c.raging && activeFeatsNamed(c, 'Furious Vengeance').length
          ? ['Furious Vengeance: react to a critical melee hit against you with a melee Strike against the attacker.'] : []),
        ...(ranged && ['p', 'piercing'].includes((modifiedDamageType ?? '').toLowerCase()) && c.raging
          && activeFeatsNamed(c, 'Penetrating Projectile').length
          ? ['Penetrating Projectile: make ranged Strikes against creatures in a 30-foot line, ignoring cover from creatures; roll damage once and increase multiple attack penalty after all Strikes.'] : []),
        ...(!ranged && category === 'Unarmed' && activeFeatsNamed(c, 'Rip and Tear').length
          ? [`Rip and Tear: after dealing piercing or slashing damage with a morph or polymorph unarmed Strike, a successful unarmed Strike against the same target that deals piercing or slashing damage adds ${c.level >= 12 ? 2 : 1}d6 persistent bleed.`] : []),
        ...(!ranged && c.raging && category !== 'Unarmed' && ['p', 'piercing'].includes((modifiedDamageType ?? '').toLowerCase())
          && activeFeatsNamed(c, 'Impaling Thrust').length
          ? [`Impaling Thrust: on a damaging hit, grab the target until it Escapes, you attack with this weapon again, or release it. When freed, it takes ${dice} persistent bleed.`] : []),
        ...(!ranged && c.raging && activeFeatsNamed(c, 'Vicious Evisceration').length
          ? ['Vicious Evisceration: on a damaging hit, the target becomes drained 1, or drained 2 on a critical hit.'] : []),
        ...(!ranged && activeFeatsNamed(c, 'Annihilating Swing').length
          ? ["Annihilating Swing: the Strike ignores the target's resistances. It can destroy objects or surfaces of Hardness 20 or less; magical targets require a rank 10 counteract check."] : []),
        ...(!ranged && c.raging && activeFeatsNamed(c, 'Mage Hunter').length
          ? ['Mage Hunter: on a damaging hit against a creature you have seen Cast a Spell, it becomes stupefied 1, or stupefied 2 on a critical hit, until the beginning of your next turn.'] : []),
        ...(!ranged && c.raging && activeFeatsNamed(c, 'Silencing Strike').length
          ? [`Silencing Strike: on a hit, the target attempts a Fortitude save against ${classDifficultyClass(c, entries) ?? 'your class DC'}; failure causes stunned 1 and a DC 11 flat check for linguistic actions and non-subtle spells; critical failure causes stunned 3 instead.`] : []),
        ...(!ranged && c.raging && activeFeatsNamed(c, 'Sunder Spell').length
          ? [`Sunder Spell: on a hit, use the attack roll to counteract one spell or magical effect at rank ${Math.ceil(c.level / 2)}. The target becomes immune to your Sunder Spell for 24 hours.${activeFeatsNamed(c, 'Sunder Enchantment').length ? ' Sunder Enchantment can instead suppress an eligible magic item for 10 minutes.' : ''}`] : []),
        ...(activeFeatsNamed(c, "Cavalier's Charge").length
          ? [`Cavalier's Charge: ${signed(attack + 1)} on the Strike while riding your mount, within reach or the first range increment (+1 circumstance; circumstance bonuses do not stack).`] : []),
        ...(activeFeatsNamed(c, 'Spirit Coffin').length
          ? ['Spirit Coffin: weapon and unarmed Strikes are magical against incorporeal creatures; if already magical, they gain ghost touch.'] : []),
      ],
    } satisfies TotalBreakdown,
    range,
    reach,
    thrownRange: !ranged && thrown && thrownRange > 0
      ? (thrownRange + (strongArm ? 10 : 0) + (mechanicMods?.longRange ? boostingTheBasics(c) ? 60 : 30 : 0)) * (w.runes.some(rune => runeBaseName(rune).toLowerCase() === 'impossible') ? 2 : 1) : 0,
    thrownRangeBonus: strongArm ? 10 : 0,
    damage: m ? `${dice}d${die}${damageBonus ? signed(damageBonus) : ''}${modifiedDamageType ? ` ${modifiedDamageType}` : ''}` : '',
  }
}

export const additionalSkillCount = (c: Character, entries: ContentEntry[]) =>
  Math.max(0, characterClassSkills(c, entries).additional
    + abilityMod(c.abilities.int) + trainedSkillFeatBonus(c, entries)
    + heritageSkillGrants(c, entries).filter(skill => c.heritage !== 'Akitonian Ysoki'
      && [...autoClassSkills(c, entries), ...backgroundSkills(byName(entries, 'background', c.background))]
        .includes(skill)).length
    + Number(isPioneerHuman(c) && [...autoClassSkills(c, entries), ...backgroundSkills(byName(entries, 'background', c.background))].includes('Survival')))
    + Number(isSkilledHuman(c) && !c.skilledHumanSkill)
    + (() => {
      const klass = characterClassSkills(c, entries)
      const classTraining = new Set([...klass.fixed, ...(c.classSkill && klass.choices.includes(c.classSkill) ? [c.classSkill] : [])])
      return backgroundSkills(byName(entries, 'background', c.background), c).filter(skill => classTraining.has(skill)).length
    })()
    + backgroundSkills(freeHeartBackground(c, entries), c).filter(skill => autoClassSkills(c, entries).includes(skill)).length
    + c.feats.reduce((total, feat, index) => {
      if (featTakenLevel(feat) > c.level) return total
      if (['Tattooed Historian Dedication', 'Captain Dedication'].includes(feat.name) && c.systems.includes('pf2e')) {
        return total + 1
      }
      if (feat.name === 'Rogue Dedication' && c.systems.includes('pf2e')) {
        return total + 1 + Number(rogueDedicationSkillOptions(c, entries, index, featTakenLevel(feat)).length === 0)
      }
      if (c.systems.includes('sf2e') && feat.name === 'Mutantest Goblin' && feat.choice === 'Chromatophores') {
        const choice = c.automaticFeatChoices?.[mutantestSkillChoiceKey(feat, index)]
        if (choice && mutantestSkillOptions(c, entries, index).includes(choice)) return total
        return total + Number(!!ancestrySkillBefore({ ...c, skillPicks: [] }, entries, index).Stealth)
      }
      const ancestry = ancestrySkillGrant(c, entries, feat.name)
      const warmask = feat.name === 'Orc Warmask' ? warmaskSource(c) : undefined
      const named = ancestry ? [ancestry.skill]
        : feat.name === 'Pick On Someone My Size' ? []
        : feat.name === 'Ancestral Skills' ? ancestralSkills(c, entries, [feat])
        : feat.name === 'Lizardfolk Lore' ? ['Survival', ...[lizardfolkLoreSelection(feat).skill].filter((skill): skill is string => !!skill)]
        : feat.name === 'Nephilim Lore' && c.systems.includes('pf2e') ? ['Religion', ...(['Diplomacy', 'Intimidation'].includes(feat.choice ?? '') ? [feat.choice!] : [])]
        : (feat.name === 'Dwarven Lore' ? undefined : ancestryLoreGrant(c, entries, feat.name)?.skills) ?? ANCESTRY_SKILL_ONLY_GRANTS[feat.name]
        ?? (feat.name === 'Dwarven Lore' ? ['Crafting', 'Religion']
        : feat.name === 'Clan Lore' ? CLAN_LORE_OPTIONS[feat.choice ?? '']?.skills ?? []
        : feat.name === 'Eye for Treasure' ? ['Crafting']
        : feat.name === 'Expressive Face' ? ['Diplomacy']
        : feat.name === "Officer's Medical Training" ? ['Medicine']
        : feat.name === 'Rat Retinal HUD' ? ['Computers']
        : feat.name === 'Hold Mark' && HOLD_MARK_SKILLS[feat.choice ?? ''] ? [HOLD_MARK_SKILLS[feat.choice!]]
        : feat.name === 'Quah Bond' && c.systems.includes('pf2e') && !feat.choice?.includes(' - ')
          && QUAH_BOND_SKILLS[feat.choice ?? ''] ? [QUAH_BOND_SKILLS[feat.choice!]]
        : feat.name === 'Bloodrager Dedication' && bloodragerSkill({ ...c, feats: [feat] }) ? [bloodragerSkill({ ...c, feats: [feat] })!]
        : warmask ? [warmask.skill] : [])
      if (!named.length) return total
      const ranks = ancestrySkillBefore({ ...c, skillPicks: [] }, entries, index)
      return total + named.filter(skill => (ranks[skill] ?? 0) > 0).length
    }, 0)
    + Number(testSubjectAdaptation(c) === 'Cybernetic Augmentation'
      && [...autoClassSkills(c, entries), ...backgroundSkills(byName(entries, 'background', c.background))].includes('Computers'))
    + (() => {
      if (c.className !== 'Champion' && !rogueRackets(c, entries).includes('Avenger')) return 0
      const deitySkills = [...new Set(tokens(byName(entries, 'deity', c.deity)?.data.skill))]
      const ranksWithoutDeity = ranksAt({ ...c, deity: undefined }, entries)
      return deitySkills.filter(skill => (ranksWithoutDeity[skill] ?? 0) > 0).length
    })()
    + (() => {
      const klass = characterClassSkills(c, entries)
      const prior = new Set([...klass.fixed, ...(c.classSkill && klass.choices.includes(c.classSkill) ? [c.classSkill] : []),
        ...backgroundSkills(byName(entries, 'background', c.background))])
      return subclassSkillGrants(c, entries).reduce((count, skill) => {
        const duplicate = prior.has(skill)
        prior.add(skill)
        return count + Number(duplicate)
      }, 0)
    })()

function trainedSkillFeatBonus(c: Character, entries: ContentEntry[]) {
  return c.feats.reduce((total, selected) => {
    if (featTakenLevel(selected) > c.level) return total
    if (selected.name === 'Skill Download' || selected.name === 'Consult the Stars'
      || selected.name === 'Tattooed Historian Dedication' || selected.name === 'Captain Dedication'
      || selected.name === 'Rogue Dedication' && c.systems.includes('pf2e')) return total
    if (selected.name === 'Natural Skill') return total + 2
    if (selected.name === "Officer's Education") return total + (activeFeatsNamed(c, selected.name).slice(0, 2).includes(selected) ? 2 : 0)
    if (selected.name === 'Ancestral Longevity') return total + 1
    const feat = selectedFeatEntry(c, entries, selected.name, selected.sourceId)
    const text = `${feat?.description ?? ''} ${String(feat?.data.skill ?? '')}`
    const grant = /(?:trained|become trained)\s+in\s+(one|two|three|four|1|2|3|4)\s+(?:additional\s+)?skills?\s+of\s+your\s+choice/i.exec(text)
    if (!grant) return total
    const counts: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, '1': 1, '2': 2, '3': 3, '4': 4 }
    return total + counts[grant[1].toLowerCase()]
  }, 0)
}

const baseSkillBudgetCaches = new WeakMap<ContentEntry[], {
  settings: ReturnType<typeof getSettings>
  values: Map<string, { trained: number; expert: number; master: number; legendary: number }>
  keyChars: number
}>()

function baseSkillRankBudget(c: Character, entries: ContentEntry[], history = c) {
  c = normalizePathfinderAgentSkills(normalizeLongevitySkills(c), entries)
  const { picture: _picture, updatedAt: _updatedAt, ...character } = c
  const { picture: _historyPicture, updatedAt: _historyUpdatedAt, ...historyCharacter } = history
  const key = JSON.stringify([character, historyCharacter])
  const settings = getSettings()
  let cache = baseSkillBudgetCaches.get(entries)
  if (!cache || cache.settings !== settings) {
    cache = { settings, values: new Map(), keyChars: 0 }
    baseSkillBudgetCaches.set(entries, cache)
  }
  const cached = cache.values.get(key)
  if (cached) {
    cache.values.delete(key)
    cache.values.set(key, cached)
    return { ...cached }
  }
  let effectivePicks = [...(c.skillPicks ?? [])]
  let currentRanks = effectivePicks.length ? ranksAt({ ...c, skillPicks: effectivePicks }, entries, 99, false) : {}
  for (const skill of c.skillPicks ?? []) {
    const candidate = effectivePicks.filter((_, i) => i !== effectivePicks.indexOf(skill))
    const candidateRanks = ranksAt({ ...c, skillPicks: candidate }, entries, 99, false)
    if (Object.entries(currentRanks).every(([name, rank]) => (candidateRanks[name] ?? 0) >= rank)) {
      effectivePicks = candidate
      currentRanks = candidateRanks
    }
  }
  const remaining = { trained: Math.max(0, additionalSkillCount(c, entries) - effectivePicks.length), expert: 0, master: 0, legendary: 0 }
  for (const token of skillIncreaseTokens(c, entries, history)) {
    const skill = c.skillIncreases?.[token.key]
    if (!skill || token.skills && !token.skills.includes(skill)) remaining[(['trained', 'expert', 'master', 'legendary'] as const)[token.rank - 1]]++
  }
  const maxKeyChars = 4 * 1024 * 1024
  if (key.length <= maxKeyChars) {
    while (cache.values.size && (cache.values.size >= 64 || cache.keyChars + key.length > maxKeyChars)) {
      const oldest = cache.values.keys().next().value!
      cache.values.delete(oldest)
      cache.keyChars -= oldest.length
    }
    cache.values.set(key, { ...remaining })
    cache.keyChars += key.length
  }
  return remaining
}

type SkillTokenUpgrade = NonNullable<Character['skillTokenUpgrades']>[number]
interface SkillToken {
  key: string
  rank: number
  level: number
  skills?: string[]
  fixed?: boolean
}

function skillIncreaseTokens(c: Character, entries: ContentEntry[], history = c): SkillToken[] {
  return [
    ...physicalTrainingBonusSlots(c, entries, history),
    ...(isSkilledHuman(c) && c.level >= 5 ? [{ key: 'skilled-human:5', rank: 2, level: 5 }] : []),
    ...(longevityExpertLevel(c) !== undefined ? [{ key: LONGEVITY_EXPERT_SLOT, rank: 2, level: longevityExpertLevel(c)! }] : []),
    ...officerEducationSlots(c).map(slot => ({ key: slot.key, rank: 2, level: slot.level })),
    ...skillMasterySlots(c).flatMap(slot => [
      { key: slot.expert, rank: 2, level: slot.level, fixed: true },
      { key: slot.master, rank: 3, level: slot.level, fixed: true },
    ]),
    ...pathfinderAgentExpertSlots(c).map(slot => ({ key: slot.key, rank: 2, level: slot.level })),
    ...augmentationSurgeonExpertSlots(c, entries).map(slot => ({ key: slot.key, rank: 2, level: slot.level })),
    ...greenwatchExpertSlots(c, entries, history).map(slot => ({ key: slot.key, rank: 2, level: slot.level })),
    ...scrapperExpertSlots(c, entries, history).map(slot => ({ key: slot.key, rank: 2, level: slot.level })),
    ...signiferExpertSlots(c).map(slot => ({ key: slot.key, rank: 2, level: slot.level, skills: slot.skills })),
    ...mechanicIngenuitySlots(c).map(slot => ({ key: slot.key, rank: rankCap(slot.level), level: slot.level, skills: ['Computers', 'Crafting'] })),
    ...backgroundLoreIncreaseSlots(c, entries).map(slot => ({ ...slot, rank: rankCap(slot.level) })),
    ...thaumaturgeSkillSlots(c).map(slot => ({ ...slot, rank: rankCap(slot.level) })),
    ...skillIncreaseLevels(c).map(level => ({ key: String(level), rank: rankCap(level), level })),
  ]
}

function unusedSkillTokens(c: Character, entries: ContentEntry[], history = c,
  budget = baseSkillRankBudget(c, entries, history)) {
  const tokens: SkillToken[] = Array.from({ length: budget.trained },
    (_, index) => ({ key: `trained:${index}`, rank: 1, level: 1 }))
  tokens.push(...skillIncreaseTokens(c, entries, history).filter(token => !c.skillIncreases?.[token.key]
    || token.skills && !token.skills.includes(c.skillIncreases[token.key])))
  return tokens
}

function takeSkillToken(tokens: SkillToken[], rank: number, preferHigher = false): string[] | undefined {
  const index = tokens.findIndex(token => token.rank === rank)
  if (index >= 0) return [tokens.splice(index, 1)[0].key]
  const higher = tokens.reduce((best, token, i) => token.rank > rank
    && (best < 0 || token.rank < tokens[best].rank) ? i : best, -1)
  if (higher >= 0 && preferHigher) {
    const token = tokens.splice(higher, 1)[0]
    tokens.push({ ...token, key: `${token.key}~0`, rank: token.rank - 1 },
      { ...token, key: `${token.key}~1`, rank: token.rank - 1 })
    return takeSkillToken(tokens, rank, true)
  }
  if (rank > 1) {
    const trial = tokens.filter(token => token.rank < rank)
    const first = takeSkillToken(trial, rank - 1)
    if (first) {
      const second = takeSkillToken(trial, rank - 1)
      if (second) {
        tokens.splice(0, tokens.length, ...tokens.filter(token => token.rank >= rank), ...trial)
        return [...first, ...second]
      }
    }
  }
  if (higher < 0) return undefined
  const token = tokens.splice(higher, 1)[0]
  const left = { ...token, key: `${token.key}~0`, rank: token.rank - 1 }
  const right = { ...token, key: `${token.key}~1`, rank: token.rank - 1 }
  tokens.push(left, right)
  return takeSkillToken(tokens, rank)
}

function splitSkillTokens(tokens: SkillToken[], paths: Iterable<string>): SkillToken[] {
  const keys = [...paths]
  const split = (token: SkillToken): SkillToken[] => token.rank > 1
    && keys.some(key => key.startsWith(`${token.key}~`))
    ? [0, 1].flatMap(branch => split({ ...token, key: `${token.key}~${branch}`, rank: token.rank - 1 }))
    : [token]
  return tokens.flatMap(split)
}

export function normalizeGrantedSkillSpending(c: Character, entries: ContentEntry[]): Character {
  const spending = [...Object.values(c.skillIncreases ?? {}), ...(c.skillTokenUpgrades ?? []).map(purchase => purchase.skill)]
  if (!spending.length) return c
  const free = ranksAt({ ...c, skillIncreases: {}, rankOverrides: undefined, skillTokenUpgrades: undefined }, entries)
  const skills = [...new Set(spending.filter(skill => (free[skill] ?? 0) >= 2))]
  const legendaryTokens = skillIncreaseTokens(c, entries).filter(token => token.rank === 4 && c.skillIncreases?.[token.key])
  if (!skills.length && !legendaryTokens.length) return c
  const historical = getSettings().planSkillPrerequisites ? [] : c.feats.flatMap(feat => {
    const level = featTakenLevel(feat)
    if (level > c.level) return []
    const source = selectedFeatEntry(c, entries, feat.name, feat.sourceId)
    return [...String(source?.data.prerequisite ?? '').matchAll(/\b(trained|expert|master|legendary)\s+(?:in|with)\s+([^.;]+)/gi)]
      .flatMap(match => skills.filter(skill => new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(match[2]))
        .map(skill => ({ level, skill, rank: RANKS.findIndex(rank => rank.toLowerCase() === match[1].toLowerCase()) })))
  })
  const spendingState = (character: Character) => character.skillTokenUpgrades?.length
    ? calculateSkillTokenState(character, entries) : { ranks: ranksAt(character, entries), active: [] }
  const physicalFeat = c.systems.includes('pf2e') ? activeFeatsNamed(c, 'Physical Training')
    .sort((a, b) => featTakenLevel(a) - featTakenLevel(b))[0] : undefined
  const priorPhysicalRanks = (character: Character) => {
    const level = featTakenLevel(physicalFeat!)
    return ranksAt({ ...character, level, feats: character.feats.filter(feat => feat.name !== 'Physical Training') }, entries, level + 1)
  }
  let next = c
  let state = spendingState(c)
  const accept = (candidate: Character, removed?: SkillTokenUpgrade) => {
    const surgeonKeys = new Set(augmentationSurgeonExpertSlots(candidate, entries).map(slot => slot.key))
    if (augmentationSurgeonExpertSlots(next, entries).some(slot => !surgeonKeys.has(slot.key))) return
    if (greenwatchExpertSlots(next, entries).length && !greenwatchExpertSlots(candidate, entries).length) return
    const scrapperKeys = new Set(scrapperExpertSlots(candidate, entries).map(slot => slot.key))
    if (scrapperExpertSlots(next, entries).some(slot => !scrapperKeys.has(slot.key))) return
    const after = spendingState(candidate)
    if (Object.entries(state.ranks).some(([skill, rank]) => (after.ranks[skill] ?? 0) < rank)
      || state.active.some(item => item.purchase !== removed && !after.active.some(other => other.purchase === item.purchase))) return
    if (physicalFeat) {
      const before = priorPhysicalRanks(next)
      const afterPhysical = priorPhysicalRanks(candidate)
      if (['Acrobatics', 'Athletics'].some(skill => (afterPhysical[skill] ?? 0) < (before[skill] ?? 0))) return
    }
    for (const requirement of historical) {
      const before = spendingState({ ...next, level: requirement.level }).ranks[requirement.skill] ?? 0
      if (before >= requirement.rank
        && (spendingState({ ...candidate, level: requirement.level }).ranks[requirement.skill] ?? 0) < requirement.rank) return
    }
    next = candidate
    state = after
  }
  for (const purchase of c.skillTokenUpgrades ?? []) {
    if ((free[purchase.skill] ?? 0) >= purchase.rank && state.active.some(item => item.purchase === purchase)) {
      accept({ ...next, skillTokenUpgrades: next.skillTokenUpgrades?.filter(item => item !== purchase) }, purchase)
    }
  }
  for (const token of skillIncreaseTokens(c, entries)) {
    const skill = next.skillIncreases?.[token.key]
    if (!skill || !skills.includes(skill)) continue
    const skillIncreases = { ...next.skillIncreases }
    delete skillIncreases[token.key]
    accept({ ...next, skillIncreases })
  }
  for (const token of legendaryTokens.reverse()) {
    const skill = next.skillIncreases?.[token.key]
    if (!skill || next.rankOverrides?.[skill] !== undefined) continue
    const skillIncreases = { ...next.skillIncreases }
    delete skillIncreases[token.key]
    const candidate = { ...next, skillIncreases }
    const before = spendingState({ ...next, level: token.level }).ranks[skill] ?? 0
    const after = spendingState({ ...candidate, level: token.level }).ranks[skill] ?? 0
    if (after >= before) accept(candidate)
  }
  return next
}

export function skillTokenState(c: Character, entries: ContentEntry[]) {
  return calculateSkillTokenState(normalizeGrantedSkillSpending(c, entries), entries)
}

function calculateSkillTokenState(c: Character, entries: ContentEntry[], initialTokens?: SkillToken[]) {
  const raw = { ...c, skillTokenUpgrades: undefined }
  const ranks = ranksAt(raw, entries)
  const available = initialTokens ?? unusedSkillTokens(raw, entries, c)
  const tokensByLevel = new Map<number, SkillToken[]>()
  const active: { purchase: SkillTokenUpgrade; index: number }[] = []
  const inactive: { purchase: SkillTokenUpgrade; index: number; reason: string }[] = []
  const used = new Set<string>()
  const spent = new Set<string>()
  const names = new Set(statDefs(c).filter(stat => stat.kind === 'skill').map(stat => stat.name))
  const enabled = getSettings().skillTokenConversion
  for (const { purchase, index } of (c.skillTokenUpgrades ?? []).map((purchase, index) => ({ purchase, index }))
    .sort((a, b) => a.purchase.level - b.purchase.level || a.purchase.rank - b.purchase.rank)) {
    let reason = !enabled ? 'House rule disabled; purchase preserved.'
      : !Number.isInteger(purchase.level) || purchase.level < 1 || ![1, 2, 3, 4].includes(purchase.rank)
        ? 'Invalid purchase level or rank.'
        : purchase.level > c.level ? `Available at level ${purchase.level}.`
          : purchase.level < (purchase.rank === 4 ? 15 : purchase.rank === 3 ? 7 : purchase.rank === 2 ? 3 : 1)
            ? 'Purchase is below the minimum proficiency level.'
            : !names.has(purchase.skill) && !/^.+ lore$/i.test(purchase.skill)
              ? 'Only skills and Lore can be upgraded.' : ''
    const atLevel = { ...raw, level: Math.min(c.level, purchase.level) }
    if (!reason) {
      const prior = Math.max(ranksAt(atLevel, entries)[purchase.skill] ?? 0,
        ...active.filter(item => item.purchase.skill === purchase.skill).map(item => item.purchase.rank))
      if (prior < purchase.rank - 1) reason = `Requires ${RANKS[purchase.rank - 1]} ${purchase.skill} first.`
    }
    let levelTokens = tokensByLevel.get(atLevel.level)
    if (!reason && !levelTokens) {
      levelTokens = atLevel.level === raw.level ? available : unusedSkillTokens(atLevel, entries, c)
      tokensByLevel.set(atLevel.level, levelTokens)
    }
    const sources = !reason ? splitSkillTokens(levelTokens!, [...spent, ...purchase.payment]).filter(token =>
      ![...spent].some(key => token.key === key || token.key.startsWith(`${key}~`))
      && (!token.skills || token.skills.includes(purchase.skill))) : []
    const payment = !reason && new Set(purchase.payment).size === purchase.payment.length
      ? takeSkillToken(sources.filter(token => purchase.payment.includes(token.key)), purchase.rank) : undefined
    if (!reason && (!payment || payment.length !== purchase.payment.length)) reason = 'Payment unavailable; refund or restore its unused skill choices.'
    if (reason) inactive.push({ purchase, index, reason })
    else {
      purchase.payment.forEach(key => { spent.add(key); used.add(key.split('~')[0]) })
      active.push({ purchase, index })
      ranks[purchase.skill] = Math.max(ranks[purchase.skill] ?? 0, purchase.rank)
    }
  }
  const split = splitSkillTokens(available, spent)
  return { active, inactive, used, ranks, split, available: split.filter(token =>
    ![...spent].some(key => token.key === key || token.key.startsWith(`${key}~`))) }
}

export function skillTokenPurchase(c: Character, entries: ContentEntry[], skill: string, target: number,
  convertOnly = false, state = skillTokenState(c, entries), canSpendAt?: (level: number) => boolean) {
  c = normalizeGrantedSkillSpending(c, entries)
  return skillTokenPurchaseFromState(c, skill, target, convertOnly, state, canSpendAt)
}

export function skillTokenPurchaseFromState(c: Character, skill: string, target: number,
  convertOnly: boolean, state: ReturnType<typeof skillTokenState>, canSpendAt?: (level: number) => boolean) {
  if (!getSettings().skillTokenConversion || !Number.isInteger(target)
    || target < 1 || target > (c.level >= 15 ? 4 : c.level >= 7 ? 3 : c.level >= 3 ? 2 : 1)) return undefined
  const current = state.ranks[skill] ?? 0
  if (current < 1 && target !== 1 || target <= current || !statDefs(c).some(stat => stat.kind === 'skill' && stat.name === skill)
    && !/^.+ lore$/i.test(skill)) return undefined
  const available = state.available.filter(token => (!token.skills || token.skills.includes(skill))
    && (!token.fixed || c.skillIncreases?.[skillMasteryOtherKey(token.key) ?? ''] !== skill
      && !state.active.some(item => item.purchase.skill === skill
        && item.purchase.payment.some(key => key.split('~')[0] === skillMasteryOtherKey(token.key))))
    && (token.key.startsWith('trained:') || !canSpendAt || canSpendAt(token.level)))
  const purchases: SkillTokenUpgrade[] = []
  for (const rank of [1, 2, 3, 4] as const) {
    if (rank <= current || rank > target) continue
    const eligible = available.filter(token => (!token.fixed || token.rank < rank) && (!convertOnly || token.rank < rank))
    const eligibleKeys = new Set(eligible.map(token => token.key))
    const payment = takeSkillToken(eligible, rank, !convertOnly)
    if (!payment) return undefined
    available.splice(0, available.length, ...available.filter(token => !eligibleKeys.has(token.key)), ...eligible)
    purchases.push({ skill, rank, level: c.level, payment })
  }
  return [...c.skillTokenUpgrades ?? [], ...purchases]
}

export function skillTokenPayment(payment: string[], c: Character, entries: ContentEntry[]) {
  const sources = splitSkillTokens(unusedSkillTokens({ ...c, skillTokenUpgrades: undefined }, entries, c), payment)
  return [1, 2, 3, 4].flatMap(rank => {
    const count = payment.filter(key => sources.some(token => token.key === key && token.rank === rank)).length
    return count ? [`${count} ${RANKS[rank]}`] : []
  }).join(' + ')
}

export function skillRankBudget(c: Character, entries: ContentEntry[], state?: ReturnType<typeof skillTokenState>) {
  c = normalizeGrantedSkillSpending(c, entries)
  const raw = { ...c, skillTokenUpgrades: undefined }
  const remaining = baseSkillRankBudget(raw, entries, c)
  if (!getSettings().skillTokenConversion || !c.skillTokenUpgrades?.length) return remaining
  const tokens = unusedSkillTokens(raw, entries, c, remaining)
  state ??= calculateSkillTokenState(c, entries, tokens)
  const keys = ['trained', 'expert', 'master', 'legendary'] as const
  for (const token of tokens) remaining[keys[token.rank - 1]]--
  for (const token of state.available) remaining[keys[token.rank - 1]]++
  return remaining
}

export function skillRankAllocations(c: Character, entries: ContentEntry[]) {
  c = normalizeGrantedSkillSpending(normalizeConditionalSkillChoices(normalizePathfinderAgentSkills(normalizeLongevitySkills(c), entries), entries), entries)
  const keys = ['trained', 'expert', 'master', 'legendary'] as const
  const state = getSettings().skillTokenConversion && c.skillTokenUpgrades?.length
    ? calculateSkillTokenState(c, entries) : undefined
  const remaining = skillRankBudget(c, entries, state)
  const total = { trained: additionalSkillCount(c, entries), expert: 0, master: 0, legendary: 0 }
  const backgroundTraining = backgroundSkillSlots(c, entries)
  total.trained += backgroundTraining.length
  remaining.trained += backgroundTraining.filter(slot => !slot.value).length
  const loreSlots = backgroundLoreSlots(c, entries)
  total.trained += loreSlots.length
  remaining.trained += loreSlots.filter(slot => !slot.value).length
  const loreFeats = chosenLoreFeats(c)
  total.trained += loreFeats.length
  remaining.trained += loreFeats.filter(({ feat }) => !feat.choice?.trim()).length
  const erudite = eruditeWarrior(c)
  if (erudite) {
    total.trained++
    remaining.trained += Number(!erudite.lore)
  }
  for (const token of skillIncreaseTokens(c, entries)) total[keys[token.rank - 1]]++
  if (getSettings().skillTokenConversion && c.skillTokenUpgrades?.length) {
    for (const token of unusedSkillTokens({ ...c, skillTokenUpgrades: undefined }, entries, c)) total[keys[token.rank - 1]]--
    for (const token of state!.split) total[keys[token.rank - 1]]++
  }
  for (const training of temporarySkillTrainings(c, entries)) {
    const key = keys[training.rank - 1]
    total[key]++
    if (!training.skill) remaining[key]++
  }
  return keys.map((key, index) => ({ rank: RANKS[index + 1], used: Math.max(0, total[key] - remaining[key]), total: total[key] }))
}

const eligibleSourceCache = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
const skillRequirementResultCache = new WeakMap<ContentEntry[], Map<string, Map<string, Map<number, string[]>>>>()
function skillRequirementSources(c: Character, entries: ContentEntry[]) {
  const cache = eligibleSourceCache.get(entries) ?? new Map<string, ContentEntry[]>()
  eligibleSourceCache.set(entries, cache)
  const { picture: _picture, updatedAt: _u, equipment: _e, armors: _a, weapons: _w, spentFocusPoints: _f, innateSpellUses: _i, itemSpellUses: _s,
    extraSlots: _x, skippedFeatSlots: _k, dismissedFeatSlots: _d, ...stable } = c
  const { feats: _feats, entryIds: _ids, ...withoutFeats } = stable
  const sources = new Map<string, ContentEntry>()
  for (const category of ['class', 'ancestry', 'archetype'] as const) {
    const key = JSON.stringify([category, category === 'archetype' ? stable : withoutFeats])
    let found = cache.get(key)
    if (!found) {
      found = eligibleFeats(entries, c, { category, level: c.level, key: `${category}:${c.level}:skill-requirements` },
        { includeUnmetPrerequisites: true, skillRankPrerequisitesOnly: true })
      if (cache.size >= 8) cache.delete(cache.keys().next().value!)
      cache.set(key, found)
    }
    for (const source of found) sources.set(source.id, source)
  }
  return [...sources.values()]
}

export function skillRankRequirements(c: Character, entries: ContentEntry[], skills: string[]) {
  const result = new Map<string, Map<number, string[]>>()
  if (!skills.length) return result
  const { picture: _picture, updatedAt: _u, equipment: _e, armors: _a, weapons: _w, spentFocusPoints: _f, innateSpellUses: _i, itemSpellUses: _s,
    extraSlots: _x, skippedFeatSlots: _k, dismissedFeatSlots: _d, ...stable } = c
  const cache = skillRequirementResultCache.get(entries) ?? new Map<string, Map<string, Map<number, string[]>>>()
  skillRequirementResultCache.set(entries, cache)
  const key = JSON.stringify([stable, skills])
  const cached = cache.get(key)
  if (cached) return cached
  const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const skillPattern = new RegExp(`\\b(?:${[...skills].sort((a, b) => b.length - a.length).map(escape).join('|')})\\b`, 'gi')
  const sources = new Map<string, ContentEntry>(skillRequirementSources(c, entries).map(source => [source.id, source]))
  const ancestryTraits = ancestryFeatTraits(c)
  const chirurgeon = alchemistFields(c, entries).includes('Chirurgeon')
  for (const feat of c.feats.filter(feat => featTakenLevel(feat) <= c.level)) {
    const category = feat.slot?.split(':')[0] ?? feat.type.replace(/ Feat$/, '').toLowerCase()
    if (!['class', 'ancestry', 'archetype', 'skill'].includes(category) || /\bdedication$/i.test(feat.name)) continue
    const selectedSources = featPrerequisiteSources(entries, { ...c, name: feat.name,
      entryIds: feat.sourceId ? [feat.sourceId] : c.entryIds, ancestryTraits,
      category })
    for (const source of selectedSources) {
      if (category !== 'skill' || source.traits.some(trait => /^archetype$/i.test(trait))) sources.set(source.id, source)
    }
  }
  for (const source of sources.values()) {
    const archetype = source.traits.some(trait => /^archetype$/i.test(trait))
    if (source.traits.some(trait => /^(?:general|dedication)$/i.test(trait)
      || /^skill$/i.test(trait) && !archetype) || /\bdedication$/i.test(source.name)) continue
    let text = String(source.data.prerequisite ?? '')
    if (['Surging Blood Magic', 'Exultant Blood Magic'].includes(source.name)) {
      const skill = bloodragerSkill(c)
      text = text.replace(/\b(master|legendary) in Arcana or Religion, depending on your chosen tradition\b/gi,
        (_, rank: string) => skill ? `${rank} in ${skill}` : '')
    }
    const survivalForCrafting = c.className === 'Ranger' && isSnarecrafterFeat(source)
    let noteText = survivalForCrafting ? text.replace(/\b((?:in|with)\s+)Crafting\b/gi, '$1Survival (or Crafting)') : text
    if (survivalForCrafting) text = text.replace(/\b((?:in|with)\s+)Crafting\b/gi, '$1Survival')
    if (chirurgeon) {
      noteText = noteText.replace(/\b((?:in|with)\s+)Medicine\b/gi, '$1Medicine or Crafting')
      text = text.replace(/\b((?:in|with)\s+)Medicine\b/gi, '$1Medicine or Crafting')
    }
    const clauses = text.matchAll(/\b(trained|expert|master|legendary)\s+(?:in|with)\s+([\s\S]*?)(?=\b(?:untrained|trained|expert|master|legendary)\s+(?:in|with)\s+|$)/gi)
    for (const clause of clauses) {
      const rank = RANKS.findIndex(rank => rank.toLowerCase() === clause[1].toLowerCase())
      for (const match of clause[2].matchAll(skillPattern)) {
        const skill = skills.find(skill => skill.toLowerCase() === match[0].toLowerCase())!
        const ranks = result.get(skill) ?? new Map<number, string[]>()
        const notes = ranks.get(rank) ?? []
        const note = `${source.name}: ${noteText}`
        if (!notes.includes(note)) notes.push(note)
        ranks.set(rank, notes)
        result.set(skill, ranks)
      }
    }
  }
  if (cache.size >= 8) cache.delete(cache.keys().next().value!)
  cache.set(key, result)
  return result
}

// ---------- Spells ----------

export const SPELL_TRADITIONS = ['Arcane', 'Divine', 'Occult', 'Primal']

// SF2e lists every grade of a base item ("Advanced Armored Coat", "Azimuth Laser Pistol, Tactical"); keep the bases
const GRADES = ['commercial', 'tactical', 'advanced', 'superior', 'elite', 'ultimate', 'paragon']
const normalName = (n: string) => n.toLowerCase().replace(/[(),]/g, ' ').replace(/\s+/g, ' ').trim()
export function baseItems(items: ContentEntry[]) {
  const names = new Set(items.map((e) => normalName(e.name)))
  return items.filter((e) => {
    const words = normalName(e.name).split(' ')
    const stripped = words.filter((w) => !GRADES.includes(w)).join(' ')
    return stripped === words.join(' ') || !stripped || !names.has(stripped)
  })
}

export function gearPickerEntries(entries: ContentEntry[], kind: 'weapon' | 'armor' | 'shield') {
  const seen = new Set<string>()
  // Saved gear resolves by name; picker Access and source must use that same first record.
  const pool = baseItems([...entries.filter(entry => entry.kind === kind && !entry.deleted && !entry.data.retired),
    ...(kind === 'armor' ? [...(getSettings().heavyHideArmor && entries.some(entry => entry.kind === 'armor'
      && !entry.deleted && entry.systems.includes('pf2e') && entry.name === 'Hide Armor') ? [HEAVY_HIDE_ARMOR] : []),
      ...namedArmorEntries(entries).filter(entry => !entry.data.named_armor_resolver_only && !['Rebounding Full Plate', 'Rebounding Bastion Plate', 'Breastplate of the Mountain', 'Breastplate of the Inheritor',
          'Highhelm Stronghold Breastplate', 'Immortal Breastplate', 'Incendiary Breastplate'].includes(entry.name))] : kind === 'shield'
      ? ['Scale of Igroon', SCALE_OF_IGROON_FORTRESS, SCALE_OF_IGROON_KLAR, 'Sanguine Klar', UNIFIED_LEGION_SHIELD].map(name => makeNamedShieldEntry(entries, name))
        .filter((entry): entry is ContentEntry => !!entry) : []),
    ...(kind === 'weapon' ? [...hammerMultipistolEntries(entries),
      ...namedWeaponEntries(entries).filter(entry => !entry.data.named_weapon_resolver_only
        && (entry.data.named_weapon_source !== 'Scalding Gauntlet' || entry.data.named_weapon_base === 'Spiked Gauntlet')
        && (getSettings().briarGreatsword || entry.data.named_weapon_source !== 'Briar' || entry.data.named_weapon_base !== 'Greatsword'))] : [])])
  return pool.map(entry => kind === 'weapon' && entry.name === 'Shobhad Longrifle' && entry.source === 'official'
    ? { ...entry, name: `Shobhad Longrifle (${entry.systems.includes('sf2e') ? 'Starfinder' : 'Pathfinder'})` } : entry).filter(entry => {
    if (kind === 'armor' && REMOVED_FULL_PLATE_NAMES.has(entry.name)) return false
    if (kind === 'weapon' && (entry.name === 'Clawed Gauntlet' || entry.data.named_weapon_base === 'Clawed Gauntlet')) return false
    if (kind === 'weapon' && (/^shadow\s*piercer\s*\(?broad\s*spear\)?$/i.test(entry.name)
      || isRetiredShadowpiercerDancerSpear(entry.name))) return false
    if (seen.has(entry.name)) return false
    seen.add(entry.name)
    return true
  })
}

const combinationCache = new WeakMap<ContentEntry[], Map<string, ContentEntry[]>>()
export function combinationForms(entries: ContentEntry[], name: string) {
  let index = combinationCache.get(entries)
  if (!index) {
    index = new Map()
    const groups = new Map<string, ContentEntry[]>()
    for (const entry of [...entries, ...hammerMultipistolEntries(entries), ...namedWeaponEntries(entries)]) {
      if (entry.kind !== 'weapon' || entry.deleted || !entry.traits.some(trait => trait.toLowerCase() === 'combination')) continue
      const match = /^(.*?) \((Melee|Ranged)\)$/.exec(entry.name)
      const url = String(entry.data.url ?? '')
      if (!match || !url) continue
      const key = `${match[1]}\0${url}\0${[...entry.systems].sort().join(',')}`
      const group = groups.get(key) ?? []
      group.push(entry)
      groups.set(key, group)
    }
    for (const group of groups.values()) {
      const melee = group.find(entry => entry.name.endsWith('(Melee)'))
      const ranged = group.find(entry => entry.name.endsWith('(Ranged)'))
      if (melee && ranged) {
        for (const entry of [melee, ranged]) if (!index.has(entry.name)) index.set(entry.name, [melee, ranged])
        if (melee.data.named_weapon_source && !index.has(String(melee.data.named_weapon_source))) index.set(String(melee.data.named_weapon_source), [melee, ranged])
      }
    }
    combinationCache.set(entries, index)
  }
  return index.get(name) ?? []
}

export function combinationName(entries: ContentEntry[], name: string) {
  return combinationForms(entries, name).length ? name.replace(/ \((?:Melee|Ranged)\)$/, '') : name
}

// Specific magic weapons/armor (Fractal Hook, ...) are not bases; AoN marks them by trait, subcategory or level above 0
export function isMagicItem(e: ContentEntry) {
  if (e.data.named_armor || e.data.named_shield) return true
  if (e.data.named_weapon) return true
  if (e.source === 'homebrew') return false
  const sub = String(e.data.item_subcategory ?? '')
  if (e.traits.some((t) => t.toLowerCase() === 'magical')) return true
  if (/specific|magic/i.test(sub)) return true
  // Base weapons/armor (Composite Longbow, ...) can carry a level but are still bases
  if (/base/i.test(sub)) return false
  return e.level > 0 && !e.systems.includes('sf2e') && !e.data.weapon_category && !e.data.armor_category
}

// ---------- Languages ----------

const titleCase = (v: string) => v.trim().replace(/\b\w/g, (ch) => ch.toUpperCase())

// [language, speakers or regions]
const CORE_LANGUAGES: Record<string, [string, string][]> = {
  Common: [
    ['Common', 'Humans, dwarves, elves, halflings, and other common ancestries'], ['Draconic', 'Dragons, reptilian humanoids'],
    ['Dwarven', 'Dwarves'], ['Elven', 'Elves, aiuvarins'], ['Fey', 'Fey, centaurs, plant and fungus creatures'],
    ['Gnomish', 'Gnomes'], ['Goblin', 'Goblins, hobgoblins, bugbears'], ['Halfling', 'Halflings'],
    ['Jotun', 'Giants, ogres, trolls, ettins, cyclopes'], ['Orcish', 'Orcs, dromaars'], ['Sakvroth', 'Subterranean civilizations, serpentfolk'],
  ],
  Uncommon: [
    ['Aklo', 'Evil fey, otherworldly monsters'], ['Chthonian', 'Demons'], ['Cyclops', 'Cyclopes'], ['Diabolic', 'Devils'],
    ['Empyrean', 'Angels and other celestials'], ['Kholo', 'The hyena-like kholos'], ['Necril', 'Ghouls, intelligent undead'],
    ['Petran', 'Earth elemental creatures'], ['Pyric', 'Fire elemental creatures'], ['Shadowtongue', 'Nidalese, Netherworld creatures'],
    ['Sussuran', 'Air elemental creatures, flying creatures'], ['Thalassic', 'Aquatic creatures, water elemental creatures'],
    ['Muan', 'Wood elemental creatures'], ['Talican', 'Metal elemental creatures'],
  ],
  Regional: [
    ['Hallit', 'Broken Lands, Eye of Dread, Saga Lands'], ['Iblydosi', 'Iblydos'], ['Kelish', 'Golden Road'],
    ['Mwangi', 'Mwangi Expanse, the Shackles, Thuvia, Vidrian'],
    ['Osiriani', 'Geb, Katapesh, Mana Wastes, Nex, Osirion, Rahadoum, Thuvia'],
    ['Shoanti', 'Hold of Belkzen, Varisia'], ['Skald', 'Irrisen, Lands of the Linnorm Kings'],
    ['Tien', 'Lands of the Linnorm Kings, Realm of the Mammoth Lords, Tian Xia'],
    ['Varisian', 'Brevoy, the Gravelands, Nidal, Nirmathas, Ustalav, Varisia'],
    ['Vudrani', 'Jalmeray, Katapesh, Nex, Vudra'],
  ],
}
export const LANGUAGE_CATEGORIES: Record<string, [string, string][]> = {
  ...CORE_LANGUAGES,
  Uncommon: [...CORE_LANGUAGES.Uncommon, ['Amurrun', 'Catfolk'], ['Anugobu', 'Anugobu'], ['Aquan', 'Water elementals'],
    ['Auran', 'Air elementals'], ['Ignan', 'Fire elementals'], ['Iruxi', 'Lizardfolk'], ['Kitsune', 'Kitsune'],
    ['Nagaji', 'Nagaji'], ['Terran', 'Earth elementals']],
  Secret: [['Wildsong', 'Druids']],
  Rare: [
    ['Anadi', 'Anadi'], ['Androffan', 'Androids'], ['Goloma', 'Goloma'], ['Grioth', 'Grioth'], ['Kovintal', 'Kovintus'],
    ['Mi-Go', 'Mi-Go'], ['Munavri', 'Munavri'], ['Rasu', 'Conrasu'], ['Samsaran', 'Samsaran'], ['Sasquatch', 'Sasquatch'],
    ['Shae', 'Shae'], ['Shisk', 'Shisk'], ['Shoony', 'Shoony'], ['Strix', 'Strix'], ['Surki', 'Surki'], ['Vanara', 'Vanara'],
    ['Vishkanyan', 'Vishkanya'], ['Yithian', 'Yithian'],
  ],
}
const RARITY_ORDER = ['Common', 'Uncommon', 'Secret', 'Rare']

const STARFINDER_LANGUAGES: Record<string, [string, string][]> = {
  Common: [
    ['Common', 'Humans, most citizens of the Pact Worlds'], ['Kasatha', 'Kasathas, inhabitants of Kasath or the Idari'],
    ['Pahtra', 'Pahtras'],
  ],
  Regional: [
    ['Akitonian', 'Akiton (shobhads, ysoki)'],
    ['Brethedan', 'Bretheda, Liavara, and their moons (barathus, kalos, maraquoi)'],
    ['Castrovelian', 'Castrovel (lashuntas and formians)'], ['Diasporan', 'Diaspora (sarcesians)'],
    ['Draconic', 'Triaxus (dragons, dragonkin, ryphorians)'], ['Eoxian', 'Eox (elebrians)'],
    ['Trinary', 'Aballon (anacites, androids)'], ['Vercite', 'Verces (verthani)'],
    ['Vesk', 'Pulonis, the Veskarium (pahtras, vesk)'],
  ],
  Uncommon: [
    ['Aklo', 'Evil fey, otherworldly monsters'], ['Chthonian', 'Demons'], ['Diabolic', 'Devils'],
    ['Empyrean', 'Angels'], ['Muan', 'Wood elemental creatures'], ['Necril', 'Undead'],
    ['Orcish', 'Orcs, dromaars'], ['Petran', 'Earth elemental creatures'], ['Pyric', 'Fire elemental creatures'],
    ['Shadowtongue', 'Netherworld creatures'], ['Sussuran', 'Air elemental creatures, flying creatures'],
    ['Talican', 'Metal elemental creatures'], ['Thalassic', 'Aquatic creatures, water elemental creatures'],
  ],
}

export function isCommonStarfinderRegionalLanguage(name: string, systems: GameSystem[]) {
  return systems.includes('sf2e') && STARFINDER_LANGUAGES.Regional.some(([language]) => language.toLowerCase() === name.toLowerCase())
}

export function languageGroups(entries: ContentEntry[], systems: GameSystem[] = ['pf2e']): Record<string, [string, string][]> {
  const synced = entries.filter((e) => e.kind === 'language' && !e.deleted)
  const defaults = synced.length ? CORE_LANGUAGES : LANGUAGE_CATEGORIES
  const groups: Record<string, [string, string][]> = Object.fromEntries(
    Object.entries(defaults).map(([category, languages]) => [category, [...languages]]))
  if (systems.includes('sf2e')) {
    for (const [category, languages] of Object.entries(STARFINDER_LANGUAGES)) {
      for (const [name, speakers] of languages) {
        const existingCategory = Object.keys(groups).find(group => groups[group].some(([value]) => value.toLowerCase() === name.toLowerCase()))
        if (!existingCategory) {
          ;(groups[category] ??= []).push([name, speakers])
          continue
        }
        const index = groups[existingCategory].findIndex(([value]) => value.toLowerCase() === name.toLowerCase())
        const previous = groups[existingCategory][index][1]
        const combined = systems.includes('pf2e') && previous !== speakers ? `${previous}; ${speakers}` : speakers
        if (existingCategory !== category && (!systems.includes('pf2e') || category === 'Regional')) {
          groups[existingCategory].splice(index, 1)
          ;(groups[category] ??= []).push([name, combined])
        } else groups[existingCategory][index] = [name, combined]
      }
    }
  }
  const seen = new Set(Object.values(groups).flat().map(([name]) => name.toLowerCase()))
  for (const e of synced) {
    const key = e.name.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    const listed = titleCase(String(e.data.rarity || e.traits.find((t) => RARITY_ORDER.includes(titleCase(t))) || 'Common'))
    // Wildsong is the only secret language; AoN's other "secret"-flagged ones are rare
    const rarity = key === 'wildsong' ? 'Secret' : listed === 'Secret' ? 'Rare' : listed
    const who = e.description.replace(/\.$/, '')
    ;(groups[rarity] ??= []).push([e.name, who])
  }
  for (const list of Object.values(groups)) list.sort((a, b) => a[0].localeCompare(b[0]))
  const order = ['Common', 'Regional', 'Uncommon', 'Secret', 'Rare']
  return Object.fromEntries(Object.entries(groups).sort(([a], [b]) => {
    const ai = order.indexOf(a), bi = order.indexOf(b)
    return (ai < 0 ? order.length : ai) - (bi < 0 ? order.length : bi) || a.localeCompare(b)
  }))
}
const languageNameCache = new WeakMap<ContentEntry[], Map<string, Set<string>>>()
function knownLanguages(entries: ContentEntry[], systems: GameSystem[]) {
  let bySystem = languageNameCache.get(entries)
  if (!bySystem) {
    bySystem = new Map()
    languageNameCache.set(entries, bySystem)
  }
  const key = `${systems.includes('pf2e')}:${systems.includes('sf2e')}`
  let names = bySystem.get(key)
  if (!names) {
    names = new Set(Object.values(languageGroups(entries, systems)).flat().map(([name]) => name.toLowerCase()))
    bySystem.set(key, names)
  }
  return names
}
// Languages a class always teaches
const CLASS_LANGUAGES: Record<string, string[]> = { Druid: ['Wildsong'] }

export function migrateAncestralLinguistics(c: Character): Partial<Character> | undefined {
  const legacy = activeFeatsNamed(c, 'Ancestral Linguistics').filter(feat => feat.choice?.trim())
  if (!legacy.length) return undefined
  const languages = [...new Map([...c.languages, ...legacy.map(feat => feat.choice!.trim())]
    .map(language => [language.toLowerCase(), language])).values()]
  return { languages, feats: c.feats.map(feat => legacy.includes(feat) ? { ...feat, choice: undefined } : feat) }
}

// Fixed languages (Common, ancestry, class) plus how many more the character may pick
export function languageAllowance(c: Character, entries: ContentEntry[]) {
  const ancestry = byName(entries, 'ancestry', c.ancestry)
  const known = knownLanguages(entries, c.systems)
  const fromAncestry = tokens(ancestry?.data.language).map(titleCase).filter((l) => known.has(l.toLowerCase()))
  const heritages = characterHeritages(c, entries)
  const heritageGrants = heritages.flatMap(heritage =>
    tokens(heritage.data.grants_languages).map(lang => ({ lang: titleCase(lang), source: heritage.name })))
    .filter(grant => known.has(grant.lang.toLowerCase()))
  const featGrants = c.feats.filter(f => !['Primal Warrior', 'Corpsefolk Lore'].includes(f.name) || featTakenLevel(f) <= c.level)
    .flatMap((f) => tokens(selectedFeatEntry(c, entries, f.name, f.sourceId)?.data.grants_languages).map((l) => ({ lang: titleCase(l), source: f.name })))
    .filter((g) => known.has(g.lang.toLowerCase()))
  if (c.systems.includes('sf2e') && activeFeatsNamed(c, 'Corpsefolk Lore').length
    && !featGrants.some(grant => grant.lang.toLowerCase() === 'necril' && grant.source === 'Corpsefolk Lore'))
    featGrants.push({ lang: 'Necril', source: 'Corpsefolk Lore' })
  const fromFeats = featGrants.map((g) => g.lang)
  const heritageSlots = heritages.flatMap(heritage =>
    (typeof heritage.data.grants_language_slots === 'string' ? heritage.data.grants_language_slots.split(';') : [])
    .map(grant => {
      const [level, count] = grant.split(':').map(Number)
      return { source: heritage.name, value: Number.isInteger(level) && level <= c.level && Number.isInteger(count) ? count : 0 }
    }))
  const multilingualGrantSources = [
    ...heritages.filter(heritage =>
    typeof heritage.data.grants_heritage_feats === 'string'
      && heritage.data.grants_heritage_feats.split(';').includes('Multilingual')).map(heritage => heritage.name),
    ...c.feats.filter(feat => featTakenLevel(feat) <= c.level
      && tokens(selectedFeatEntry(c, entries, feat.name, feat.sourceId)?.data.grants_feats).includes('Multilingual')).map(feat => feat.name),
  ]
  const selectedMultilingual = activeFeatsNamed(c, 'Multilingual').length
  const multilingualCount = Math.max(selectedMultilingual, multilingualGrantSources.length ? 1 : 0)
  const polyglotBonus = heritages.some(heritage => heritage.name === 'Polyglot Android')
    && multilingualCount > 0 ? 1 : 0
  const sources: Record<string, string> = Object.fromEntries([
    ...fromAncestry.map((l) => [l.toLowerCase(), `${c.ancestry} Ancestry`]),
    ...heritageGrants.map((grant) => [grant.lang.toLowerCase(), grant.source]),
    ...(c.className ? CLASS_LANGUAGES[c.className] ?? [] : []).map((l) => [l.toLowerCase(), `${c.className} Class`]),
    ...featGrants.map((g) => [g.lang.toLowerCase(), g.source]),
  ])
  const locked = [...new Set(['Common', ...fromAncestry, ...heritageGrants.map(grant => grant.lang),
    ...(c.className ? CLASS_LANGUAGES[c.className] ?? [] : []), ...fromFeats])]
  const society = ranksAt(c, entries).Society ?? 0
  const prodigy = !!activeFeatsNamed(c, 'Linguistic Prodigy').length
  const polyglot = c.systems.includes('pf2e') && !!activeFeatsNamed(c, 'Gnome Polyglot').length
  const commonOnlySlots = officerEducationSlots(c).length
  const coprocessorSlots = c.systems.includes('sf2e') ? (c.augmentations ?? []).flatMap(item => {
    const match = /^Linguistic Coprocessor(?:\s*\((Commercial|Tactical|Advanced|Superior)\))?$/i.exec(item.name.trim())
    return match ? [{ source: item.name, value: !match[1] || /^commercial$/i.test(match[1]) ? 1 : 2 }] : []
  }) : []
  const slotSources = [
    { source: 'Intelligence', value: Math.max(0, abilityMod(c.abilities.int)) },
    ...heritageSlots,
    ...coprocessorSlots,
    { source: multilingualGrantSources.length && !selectedMultilingual
      ? `Multilingual (${multilingualGrantSources.join(', ')})` : 'Multilingual', value: multilingualCount * 2 },
    { source: 'Society proficiency (Multilingual)', value: multilingualCount * (Number(society >= 3) + Number(society >= 4)) },
    { source: 'Linguistic Prodigy', value: prodigy ? 2 + multilingualCount : 0 },
    { source: 'Gnome Polyglot', value: polyglot ? 3 + multilingualCount : 0 },
    { source: 'Polyglot Android', value: polyglotBonus },
    { source: 'Ancestral Linguistics', value: activeFeatsNamed(c, 'Ancestral Linguistics').length },
    { source: "Officer's Education", value: commonOnlySlots },
  ].filter(item => item.value !== 0)
  return { locked, sources, commonOnlySlots, slotSources, slots: 1 + slotSources.reduce((total, item) => total + item.value, 0) }
}
